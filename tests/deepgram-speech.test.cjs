const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const voices = [
  "aura-2-apollo-en",
  "aura-2-andromeda-en",
  "aura-2-delia-en",
  "aura-2-helena-en",
  "aura-2-thalia-en",
];

// Execute the real handlers with isolated clocks, environment, and HTTP mocks.
// No provider requests or credentials are needed for these regression checks.
function harness({ fetchImpl, apiKey = "test-server-secret" } = {}) {
  let now = 1_000;
  const calls = [];
  const modules = new Map();
  const env = { NEXT_PUBLIC_APP_URL: "https://portfolio.example" };
  if (apiKey !== null) env.DEEPGRAM_API_KEY = apiKey;
  class Clock extends Date { static now() { return now; } }

  function load(file) {
    const filename = path.resolve(root, file);
    if (modules.has(filename)) return modules.get(filename).exports;
    const module = { exports: {} };
    modules.set(filename, module);
    const source = ts.transpileModule(fs.readFileSync(filename, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
    }).outputText;
    vm.runInNewContext(source, {
      module,
      exports: module.exports,
      require(specifier) {
        if (specifier === "server-only") return {};
        if (specifier.startsWith("@/")) return load(`src/${specifier.slice(2)}.ts`);
        throw new Error(`Unexpected test import: ${specifier}`);
      },
      process: { env },
      Date: Clock,
      Request,
      Response,
      URL,
      AbortSignal,
      fetch: async (url, options) => {
        calls.push({ url: new URL(url), options });
        return fetchImpl
          ? fetchImpl(url, options)
          : new Response(new Uint8Array([73, 68, 51]), { headers: { "Content-Type": "audio/mpeg" } });
      },
    }, { filename });
    return module.exports;
  }

  return {
    post: load("app/api/deepgram/speech/route.ts").POST,
    limit: load("src/lib/speech-rate-limit.server.ts").checkSpeechRateLimit,
    serverEnv: () => load("src/config/env.server.ts").getServerEnv(),
    calls,
    advance: (milliseconds) => { now += milliseconds; },
  };
}

function request(body, ip = "192.0.2.1") {
  return new Request("https://portfolio.example/api/deepgram/speech", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-real-ip": ip },
    body: JSON.stringify(body),
  });
}

test("all five selected voices produce MP3 through the server-side Deepgram request", async () => {
  const h = harness();
  for (const voiceId of voices) {
    const response = await h.post(request({ text: "  Hello there.  ", voiceId }));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("content-type"), "audio/mpeg");
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.deepEqual(Array.from(new Uint8Array(await response.arrayBuffer())), [73, 68, 51]);
    const call = h.calls.at(-1);
    assert.equal(call.url.origin + call.url.pathname, "https://api.deepgram.com/v1/speak");
    assert.equal(call.url.searchParams.get("model"), voiceId);
    assert.equal(call.url.searchParams.get("encoding"), "mp3");
    assert.equal(call.options.headers.Authorization, "Token test-server-secret");
    assert.deepEqual(JSON.parse(call.options.body), { text: "Hello there." });
  }
});

test("omitting a voice selects Bowen's Apollo voice", async () => {
  const h = harness();
  assert.equal((await h.post(request({ text: "Hello." }))).status, 200);
  assert.equal(h.calls[0].url.searchParams.get("model"), "aura-2-apollo-en");
});

test("only Andromeda gets the name pronunciation hint, preserving handles and other words", async () => {
  const h = harness();
  const text = "Bowen's portfolio is at bowenzhu.ca. Ask BOWEN about his work from home. Bowen Zhu built it.";
  for (const voiceId of voices) {
    assert.equal((await h.post(request({ text, voiceId }))).status, 200);
    const expected = voiceId === "aura-2-andromeda-en"
      ? "Boh Wen Zhu's portfolio is at bowenzhu.ca. Ask Boh Wen Zhu about his work from home. Boh Wen Zhu built it."
      : text;
    assert.equal(JSON.parse(h.calls.at(-1).options.body).text, expected);
  }
});

test("invalid payloads and unapproved voices are rejected before billable requests", async () => {
  const h = harness();
  for (const body of [null, [], {}, { text: 1 }, { text: {} }, { text: " " },
    { text: "Hello", voiceId: {} }, { text: "Hello", voiceId: null },
    { text: "Hello", voiceId: "aura-2-zeus-en" }, { text: "x".repeat(1001) }]) {
    assert.equal((await h.post(request(body))).status, 400);
  }
  const malformed = new Request("https://portfolio.example/api/deepgram/speech", { method: "POST", body: "{" });
  assert.equal((await h.post(malformed)).status, 400);
  assert.equal(h.calls.length, 0);
});

test("missing credentials fail safely while text features need no ElevenLabs key", async () => {
  const h = harness({ apiKey: null });
  const response = await h.post(request({ text: "Hello" }));
  assert.equal(response.status, 503);
  assert.equal(h.calls.length, 0);
  assert.equal(h.serverEnv().NEXT_PUBLIC_APP_URL, "https://portfolio.example");
  assert.equal("ELEVENLABS_API_KEY" in h.serverEnv(), false);
});

test("upstream errors and exception details never echo server secrets", async () => {
  for (const [status, expected] of [[401, 502], [403, 502], [429, 429], [500, 502]]) {
    const h = harness({ fetchImpl: async () => Response.json({ error: "test-server-secret" }, { status }) });
    const response = await h.post(request({ text: "Hello" }));
    assert.equal(response.status, expected);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.doesNotMatch(await response.text(), /test-server-secret/);
  }
  const h = harness({ fetchImpl: async () => { throw new Error("test-server-secret"); } });
  const response = await h.post(request({ text: "Hello" }));
  assert.equal(response.status, 502);
  assert.doesNotMatch(await response.text(), /test-server-secret/);
});

test("empty provider audio fails so clients can use their existing fallback", async () => {
  const h = harness({ fetchImpl: async () => new Response(null) });
  assert.equal((await h.post(request({ text: "Hello" }))).status, 502);
});

test("rate limits separate speech, token, and client windows and expire", () => {
  const h = harness();
  const client = request({});
  for (let i = 0; i < 30; i++) assert.equal(h.limit(client, "speech"), null);
  const limited = h.limit(client, "speech");
  assert.equal(limited.status, 429);
  assert.equal(limited.headers.get("retry-after"), "60");
  assert.equal(limited.headers.get("cache-control"), "no-store");
  for (let i = 0; i < 10; i++) assert.equal(h.limit(client, "token"), null);
  assert.equal(h.limit(client, "token").status, 429);
  assert.equal(h.limit(request({}, "192.0.2.2"), "speech"), null);
  h.advance(59_000);
  assert.equal(h.limit(client, "speech").headers.get("retry-after"), "1");
  h.advance(1_000);
  assert.equal(h.limit(client, "speech"), null);
  assert.equal(h.limit(client, "token"), null);
});

test("full client tracking does not grow unbounded and recovers after expiry", () => {
  const h = harness();
  for (let i = 0; i < 1000; i++) assert.equal(h.limit(request({}, `client-${i}`), "speech"), null);
  assert.equal(h.limit(request({}, "new-client"), "speech").status, 429);
  h.advance(60_000);
  assert.equal(h.limit(request({}, "new-client"), "speech"), null);
});

test("route-level throttling stops requests before they reach Deepgram", async () => {
  const h = harness();
  for (let i = 0; i < 30; i++) assert.equal((await h.post(request({ text: "Hello" }))).status, 200);
  assert.equal((await h.post(request({ text: "Hello" }))).status, 429);
  assert.equal(h.calls.length, 30);
});
