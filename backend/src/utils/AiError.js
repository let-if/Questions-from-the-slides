// message is safe to show to the user
export class AiError extends Error {
  constructor(message, { retryable = false, retryAfterMs = 0 } = {}) {
    super(message);
    this.name = "AiError";
    this.retryable = retryable;
    this.retryAfterMs = retryAfterMs;
  }
}