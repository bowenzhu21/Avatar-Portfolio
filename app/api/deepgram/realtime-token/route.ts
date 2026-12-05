import { NextResponse } from "next/server";
import { checkSpeechRateLimit } from "@/lib/speech-rate-limit.server";

const TOKEN_TTL_SECONDS = 60;
const UNAVAILABLE_MESSAGE = "Voice input is unavailable. Please try again or type your question.";
const NO_STORE_HEADERS = { "Cache-Control": "no-store" };

function unavailable(status: number) {
  return NextResponse.json(
    { error: UNAVAILABLE_MESSAGE },
    { status, headers: NO_STORE_HEADERS },
  );
}

export async function POST(request: Request) {
  const limited = checkSpeechRateLimit(request, "token");
  if (limited) return limited;

  const apiKey = process.env.DEEPGRAM_API_KEY?.trim();

  if (!apiKey) {
    return unavailable(503);
  }

  try {
    const response = await fetch("https://api.deepgram.com/v1/auth/grant", {
      method: "POST",
      headers: {
        Authorization: `Token ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ttl_seconds: TOKEN_TTL_SECONDS,
      }),
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });

    if (!response.ok) {
      // Never fall back to sending the server API key to the browser.
      return unavailable(response.status === 429 ? 429 : 503);
    }

    const payload = (await response.json().catch(() => null)) as
      | {
          access_token?: unknown;
          expires_in?: unknown;
        }
      | null;
    const token = typeof payload?.access_token === "string" ? payload.access_token.trim() : "";
    const expiresIn = payload?.expires_in;

    if (
      !token || token === apiKey ||
      typeof expiresIn !== "number" || !Number.isFinite(expiresIn) ||
      expiresIn <= 0 || expiresIn > TOKEN_TTL_SECONDS
    ) {
      return unavailable(502);
    }

    return NextResponse.json(
      { token, expiresIn },
      { headers: NO_STORE_HEADERS },
    );
  } catch {
    return unavailable(502);
  }
}
