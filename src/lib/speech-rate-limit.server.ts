import "server-only";

const WINDOW_MS = 60_000;
const MAX_CLIENTS = 1_000;
const REQUEST_LIMITS = { speech: 30, token: 10 } as const;

type SpeechRequestKind = keyof typeof REQUEST_LIMITS;
type RateLimitWindow = { count: number; expiresAt: number };

// Best-effort protection per server instance, not a shared account budget.
// Production IP headers must be supplied/overwritten by the hosting proxy.
const windows = new Map<string, RateLimitWindow>();

function rateLimited(retryAfterSeconds: number): Response {
  return Response.json(
    { error: "Please wait a moment before trying voice again." },
    {
      status: 429,
      headers: {
        "Cache-Control": "no-store",
        "Retry-After": String(retryAfterSeconds),
      },
    },
  );
}

export function checkSpeechRateLimit(
  request: Request,
  kind: SpeechRequestKind,
): Response | null {
  const now = Date.now();

  for (const [key, window] of windows) {
    if (window.expiresAt <= now) windows.delete(key);
  }

  const address = (
    request.headers.get("x-real-ip") ||
    request.headers.get("x-forwarded-for") ||
    "anonymous"
  ).split(",")[0].trim().slice(0, 128);
  const key = `${kind}:${address || "anonymous"}`;
  const current = windows.get(key);

  if (current) {
    if (current.count >= REQUEST_LIMITS[kind]) {
      return rateLimited(Math.max(1, Math.ceil((current.expiresAt - now) / 1_000)));
    }
    current.count += 1;
  } else {
    if (windows.size >= MAX_CLIENTS) return rateLimited(60);
    windows.set(key, { count: 1, expiresAt: now + WINDOW_MS });
  }

  return null;
}
