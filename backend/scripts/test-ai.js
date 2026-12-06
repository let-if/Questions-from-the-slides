import "dotenv/config";
import { completeText } from "../src/config/ai.js";

try {
  const text = await completeText({
    system: "Reply with JSON only.",
    user: 'Return exactly: {"ok": true}',
  });
  console.log("✅ AI works. Answer:", text);
} catch (err) {
  console.log("❌ Failed:", err.message);
}