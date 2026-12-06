// import { ParseError } from "./ParseError.js";
// import { AiError } from "./AiError.js";

// export function toUserMessage(err) {
//   if (err instanceof ParseError || err instanceof AiError) return err.message;
//   if (err?.name === "PasswordException") {
//     return "This PDF is password protected. Remove the password and upload it again.";
//   }
//   console.error("Processing failed:", err);
//   return "We could not process this file. Please try again.";
// }
import { ParseError } from "./ParseError.js";
import { AiError } from "./AiError.js";

export function toUserMessage(err) {
  if (err instanceof ParseError || err instanceof AiError) return err.message;
  if (err?.name === "PasswordException") {
    return "This PDF is password protected. Remove the password and upload it again.";
  }
  if (err?.code === "ENOENT") {
    return "The uploaded file is no longer stored on the server. Please upload it again.";
  }
  console.error("Processing failed:", err);
  return "We could not process this file. Please try again.";
}