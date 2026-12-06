import { env } from "./env.js";
import { AiError } from "../utils/AiError.js";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const MAX_ATTEMPTS = 3;

export const isAiConfigured = () =>
  Boolean(env.ai.apiKey) && ["gemini", "claude"].includes(env.ai.provider);

// ---------- global throttle (free tiers allow only a few requests per minute) ----------
let lastCallAt = 0;
let chain = Promise.resolve();

function throttle() {
  const run = chain.then(async () => {
    const wait = lastCallAt + env.ai.minIntervalMs - Date.now();
    if (wait > 0) await sleep(wait);
    lastCallAt = Date.now();
  });
  chain = run.catch(() => {});
  return run;
}

// ---------- providers ----------
async function callGemini({ system, user }) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${env.ai.model}:generateContent`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": env.ai.apiKey },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: env.ai.maxOutputTokens,
        responseMimeType: "application/json",
      },
    }),
    signal: AbortSignal.timeout(120000),
  });
  return { res, extract: (data) => data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "" };
}

async function callClaude({ system, user }) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": env.ai.apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: env.ai.model,
      max_tokens: env.ai.maxOutputTokens,
      system,
      messages: [{ role: "user", content: user }],
    }),
    signal: AbortSignal.timeout(120000),
  });
  return {
    res,
    extract: (data) => data.content?.filter((b) => b.type === "text").map((b) => b.text).join("") ?? "",
  };
}

// ---------- error mapping ----------
function retryDelayMs(res, bodyText) {
  const header = Number(res.headers.get("retry-after"));
  if (header > 0) return header * 1000;
  const m = /"retryDelay"\s*:\s*"(\d+(?:\.\d+)?)s"/.exec(bodyText);
  return m ? Math.ceil(Number(m[1]) * 1000) : 0;
}

async function toAiError(res) {
  const body = await res.text().catch(() => "");
  console.error(`AI provider error ${res.status}:`, body.slice(0, 500));

  if (res.status === 429) {
    if (/PerDay|per day|daily/i.test(body)) {
      return new AiError("The AI service has reached its daily limit. Please try again tomorrow.");
    }
    return new AiError("The AI service is busy. Please try again in a minute.", {
      retryable: true,
      retryAfterMs: retryDelayMs(res, body),
    });
  }
  if (res.status >= 500) {
    return new AiError("The AI service is temporarily unavailable.", { retryable: true });
  }
  // 400 / 401 / 403 / 404: our configuration is wrong; details are in the server log
  return new AiError("The AI service is not available right now. Please try again later.");
}

// ---------- public function ----------
/** Sends one prompt and returns the model's raw text. Retries on 429 / 5xx. */
export async function completeText({ system, user }) {
  if (!isAiConfigured()) throw new AiError("The AI service is not configured.");

  let lastError;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    await throttle();
    try {
      const { res, extract } =
        env.ai.provider === "claude"
          ? await callClaude({ system, user })
          : await callGemini({ system, user });

      if (!res.ok) throw await toAiError(res);

      const text = extract(await res.json()).trim();
      if (!text) throw new AiError("The AI returned an empty answer. Please try again.", { retryable: true });
      return text;
    } catch (err) {
      const e =
        err instanceof AiError
          ? err
          : new AiError("Could not reach the AI service. Check the server's internet connection.", { retryable: true });
      if (!(err instanceof AiError)) console.error("AI request failed:", err);

      lastError = e;
      if (!e.retryable || attempt === MAX_ATTEMPTS) break;
      await sleep(e.retryAfterMs || 4000 * 2 ** (attempt - 1)); // 4s, 8s
    }
  }
  throw lastError;
}