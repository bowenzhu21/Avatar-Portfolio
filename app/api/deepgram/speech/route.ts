import { avatarConfig } from "@/config/avatar";
import { phoneContacts } from "@/data/chatContacts";
import { checkSpeechRateLimit } from "@/lib/speech-rate-limit.server";

const MAX_SPEECH_CHARACTERS = 1_000;
const ALLOWED_VOICES = new Set<string>([
  avatarConfig.voiceId,
  ...phoneContacts.flatMap((contact) => contact.voiceId ? [contact.voiceId] : []),
]);

function speechError(message: string, status: number): Response {
  return Response.json(
    { error: message },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

export async function POST(request: Request) {
  const limited = checkSpeechRateLimit(request, "speech");
  if (limited) return limited;

  const payload: unknown = await request.json().catch(() => null);
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return speechError("A speech request is required.", 400);
  }

  const { text: rawText, voiceId: rawVoiceId } = payload as Record<string, unknown>;
  if (typeof rawText !== "string" || !rawText.trim()) {
    return speechError("Text is required for speech.", 400);
  }
  if (rawVoiceId !== undefined && typeof rawVoiceId !== "string") {
    return speechError("The selected voice is not available.", 400);
  }

  const text = rawText.trim();
  const voiceId = (rawVoiceId as string | undefined)?.trim() || avatarConfig.voiceId;
  if (text.length > MAX_SPEECH_CHARACTERS) {
    return speechError("Speech text is too long.", 400);
  }
  if (!ALLOWED_VOICES.has(voiceId)) {
    return speechError("The selected voice is not available.", 400);
  }

  const apiKey = process.env.DEEPGRAM_API_KEY?.trim();
  if (!apiKey) return speechError("Speech is temporarily unavailable.", 503);

  // Andromeda needs the full phonetic name; other voices use its normal spelling.
  // Normalize only the spoken text so chat messages keep the correct name.
  const speechText = voiceId === "aura-2-andromeda-en"
    ? text.replace(/\bBowen(?:\s+Zhu)?\b/gi, "Boh Wen Zhu")
    : text;

  try {
    const url = new URL("https://api.deepgram.com/v1/speak");
    url.searchParams.set("model", voiceId);
    url.searchParams.set("encoding", "mp3");

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
        Authorization: `Token ${apiKey}`,
      },
      body: JSON.stringify({ text: speechText }),
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      return speechError("Speech is temporarily unavailable.", response.status === 429 ? 429 : 502);
    }

    const audio = await response.arrayBuffer();
    if (!audio.byteLength) return speechError("Speech is temporarily unavailable.", 502);

    return new Response(audio, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return speechError("Speech is temporarily unavailable.", 502);
  }
}
