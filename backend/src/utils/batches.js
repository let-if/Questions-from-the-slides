// splits slide chunks into groups that fit one AI request
export function buildBatches(chunks, maxChars) {
  const batches = [];
  let cur = { chunks: [], chars: 0 };

  for (const c of chunks) {
    const text = c.text.slice(0, maxChars);
    const len = text.length + 20;
    if (cur.chunks.length && cur.chars + len > maxChars) {
      batches.push(cur);
      cur = { chunks: [], chars: 0 };
    }
    cur.chunks.push({ slideNumber: c.slideNumber, text });
    cur.chars += len;
  }
  if (cur.chunks.length) batches.push(cur);
  return batches;
}

export const slidesToText = (batch) =>
  batch.chunks.map((c) => `[Slide ${c.slideNumber}]\n${c.text}`).join("\n\n");

// the AI sometimes wraps JSON in markdown fences or adds text around it
export function parseJson(text) {
  const t = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = t.indexOf("{");
  const end = t.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON object found");
  return JSON.parse(t.slice(start, end + 1));
}