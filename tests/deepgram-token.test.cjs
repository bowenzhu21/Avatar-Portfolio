const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const serverKey = "private-server-key-must-not-reach-the-browser";
const request = () => new Request("https://portfolio.example/api/deepgram/realtime-token", { method: "POST" });

function loadHandler({ fetch, apiKey = serverKey, limit = () => null }) {
  const module = { exports: {} };
  const filename = "app/api/deepgram/realtime-token/route.ts";
  const compiled = ts.transpileModule(fs.readFileSync(path.join(root, filename), "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  vm.runInNewContext(compiled, {
    module, exports: module.exports,
    require: (id) => id === "@/lib/speech-rate-limit.server"
      ? { checkSpeechRateLimit: limit }
      : require(id),
    process: { env: { DEEPGRAM_API_KEY: apiKey } },
    fetch, AbortSignal,
  }, { filename });
  return module.exports.POST;
}

async function assertSafeFailure(handler, expectedStatus) {
  const response = await handler(request());
  const body = await response.text();
  assert.equal(response.status, expectedStatus);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.equal(body.includes(serverKey), false);
  const result = JSON.parse(body);
  assert.equal(typeof result.error, "string");
  assert.equal("token" in result, false);
  assert.equal("authMode" in result, false);
}

test("issues only the short-lived token and prevents caching", async () => {
  let upstream;
  const handler = loadHandler({ fetch: async (url, init) => {
    upstream = { url, init };
    return Response.json({ access_token: "short-lived-bearer-token", expires_in: 60 });
  } });
  const response = await handler(request());
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("cache-control"), "no-store");
  assert.deepEqual(await response.json(), { token: "short-lived-bearer-token", expiresIn: 60 });
  assert.equal(upstream.url, "https://api.deepgram.com/v1/auth/grant");
  assert.equal(upstream.init.headers.Authorization, `Token ${serverKey}`);
  assert.deepEqual(JSON.parse(upstream.init.body), { ttl_seconds: 60 });
  assert.equal(upstream.init.cache, "no-store");
  assert.ok(upstream.init.signal instanceof AbortSignal);
});

test("permission errors never return the server key or provider error", async () => {
  const handler = loadHandler({ fetch: async () => Response.json({
    err_msg: `Insufficient permissions for ${serverKey}`,
  }, { status: 403 }) });
  await assertSafeFailure(handler, 503);
});

test("upstream rate limiting is propagated without sensitive provider data", async () => {
  const handler = loadHandler({ fetch: async () => Response.json({ err_msg: serverKey }, { status: 429 }) });
  await assertSafeFailure(handler, 429);
});

test("network errors cannot leak secrets from exception messages", async () => {
  const handler = loadHandler({ fetch: async () => { throw new Error(serverKey); } });
  await assertSafeFailure(handler, 502);
});

test("missing configuration fails before calling Deepgram", async () => {
  const handler = loadHandler({ apiKey: "", fetch: async () => { throw new Error("must not call upstream"); } });
  await assertSafeFailure(handler, 503);
});

test("invalid, non-expiring, and accidentally echoed server credentials are rejected", async () => {
  const invalidPayloads = [
    null,
    { access_token: "", expires_in: 60 },
    { access_token: 123, expires_in: 60 },
    { access_token: serverKey, expires_in: 60 },
    { access_token: "temporary", expires_in: null },
    { access_token: "temporary", expires_in: "60" },
    { access_token: "temporary", expires_in: 0 },
    { access_token: "temporary", expires_in: -1 },
    { access_token: "temporary", expires_in: 3600 },
  ];
  for (const payload of invalidPayloads) {
    const handler = loadHandler({ fetch: async () => Response.json(payload) });
    await assertSafeFailure(handler, 502);
  }
  const malformed = loadHandler({ fetch: async () => new Response("not JSON") });
  await assertSafeFailure(malformed, 502);
});

test("a local rate limit prevents token minting", async () => {
  let fetched = false;
  const handler = loadHandler({
    fetch: async () => { fetched = true; throw new Error("must not call upstream"); },
    limit: (req, kind) => {
      assert.equal(req.method, "POST");
      assert.equal(kind, "token");
      return Response.json({ error: "Try again shortly." }, { status: 429, headers: { "Cache-Control": "no-store" } });
    },
  });
  await assertSafeFailure(handler, 429);
  assert.equal(fetched, false);
});
