// One shared window per server process, including rejected form submissions.
const maxAttempts = 30;
const windowMs = 60_000;
let resetsAt = 0;
let attempts = 0;

export function retryAfterSeconds(): number {
  const now = Date.now();
  if (now >= resetsAt) {
    resetsAt = now + windowMs;
    attempts = 0;
  }

  if (attempts >= maxAttempts) return Math.ceil((resetsAt - now) / 1000);
  attempts++;
  return 0;
}
