const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");
const ts = require("typescript");

const root = path.resolve(__dirname, "..");
const tick = () => new Promise(setImmediate);

function loadSource(file, globals = {}, imports = {}) {
  const module = { exports: {} };
  const source = ts.transpileModule(fs.readFileSync(path.join(root, file), "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  vm.runInNewContext(source, {
    module, exports: module.exports,
    require: (id) => imports[id] ?? require(id),
    DOMException, ...globals,
  }, { filename: file });
  return module.exports;
}

function audioHarness({ blocked = false } = {}) {
  const { usePortfolioStore } = loadSource("src/store/usePortfolioStore.ts", {}, {
    "@/data/spotify": { defaultSpotifyTrackId: "first-track" },
    "@/utils/phone": { derivePhoneScreen: () => ({ app: "home" }) },
  });
  const document = Object.assign(new EventTarget(), { hidden: false });
  const window = new EventTarget();
  let audioProps;
  const audio = {
    paused: true, attempts: 0, volume: 0, currentTime: 0, duration: 120,
    async play() {
      this.attempts++;
      if (blocked) throw new DOMException("Gesture required", "NotAllowedError");
      this.paused = false;
      audioProps.onPlay?.({ currentTarget: this });
    },
    pause() { this.paused = true; audioProps?.onPause?.({ currentTarget: this }); },
  };
  let effects = [], cleanups = [];
  const { BackgroundAudioPlayer } = loadSource("src/components/BackgroundAudioPlayer.tsx", {
    document, window,
  }, {
    react: {
      useRef: (current) => ({ current }),
      useEffect: (effect) => effects.push(effect),
    },
    "react/jsx-runtime": {
      jsx: (_, props) => { audioProps = props; props.ref.current = audio; return null; },
    },
    "@/data/spotify": { getSpotifyTrackById: () => ({ audioSrc: "/test.mp3" }) },
    "@/store/usePortfolioStore": { usePortfolioStore: (selector) => selector(usePortfolioStore.getState()) },
  });
  function render(patch = {}) {
    for (const cleanup of cleanups) cleanup?.();
    effects = [];
    usePortfolioStore.setState(patch);
    BackgroundAudioPlayer();
    cleanups = effects.map((effect) => effect());
  }
  return {
    audio, document, window, render,
    get state() { return usePortfolioStore.getState(); },
    allowPlayback() { blocked = false; },
    emit(event) { audioProps[event]?.({ currentTarget: audio }); },
    cleanup() { for (const cleanup of cleanups) cleanup?.(); },
  };
}

test("opening the portfolio attempts music playback at the configured quiet volume", async () => {
  const h = audioHarness();
  h.render();
  await tick();
  assert.equal(h.state.isSpotifyPaused, false);
  assert.equal(h.audio.attempts, 1);
  assert.equal(h.audio.paused, false);
  assert.ok(Math.abs(h.audio.volume - 0.08) < 0.000001);
  h.cleanup();
});

test("a mobile tap retries blocked autoplay, and manual pause prevents later retries", async () => {
  const h = audioHarness({ blocked: true });
  h.render();
  await tick();
  assert.equal(h.audio.paused, true);
  h.allowPlayback();
  h.window.dispatchEvent(new Event("pointerup"));
  await tick();
  assert.equal(h.audio.attempts, 2);
  assert.equal(h.audio.paused, false);

  h.render({ isSpotifyPaused: true });
  h.window.dispatchEvent(new Event("pointerup"));
  await tick();
  assert.equal(h.audio.attempts, 2);
  assert.equal(h.audio.paused, true);
  h.cleanup();
});

test("backgrounding pauses music and returning resumes only when music is enabled", async () => {
  const h = audioHarness();
  h.render();
  await tick();
  h.document.hidden = true;
  h.document.dispatchEvent(new Event("visibilitychange"));
  assert.equal(h.audio.paused, true);
  h.document.hidden = false;
  h.document.dispatchEvent(new Event("visibilitychange"));
  await tick();
  assert.equal(h.audio.paused, false);

  h.render({ isSpotifyPaused: true });
  h.document.dispatchEvent(new Event("visibilitychange"));
  await tick();
  assert.equal(h.audio.paused, true);
  h.cleanup();
});

test("voice interactions and phone calls pause music without losing the music preference", async () => {
  const h = audioHarness();
  h.render({ interactionPhase: "speaking" });
  await tick();
  assert.equal(h.audio.attempts, 0);
  h.render({ interactionPhase: "idle", phoneScreen: { app: "phone" } });
  await tick();
  assert.equal(h.audio.attempts, 0);
  h.render({ phoneScreen: { app: "home" } });
  await tick();
  assert.equal(h.audio.paused, false);
  assert.equal(h.state.isSpotifyPaused, false);
  h.cleanup();
});


test("the music UI receives actual media timing and playback state", async () => {
  const h = audioHarness();
  h.render();
  await tick();
  assert.equal(h.state.isSpotifyPlaying, true);
  h.audio.currentTime = 37.5;
  h.audio.duration = 111.2;
  h.emit("onTimeUpdate");
  assert.equal(h.state.spotifyCurrentTime, 37.5);
  assert.equal(h.state.spotifyDuration, 111.2);
  h.audio.pause();
  assert.equal(h.state.isSpotifyPlaying, false);
  h.audio.duration = Infinity;
  h.emit("onDurationChange");
  assert.equal(h.state.spotifyDuration, 0, "unavailable durations never reach the seek input");
  h.cleanup();
});

test("seeking controls the existing audio element and clamps to its duration", async () => {
  const h = audioHarness();
  h.render();
  await tick();
  h.emit("onLoadedMetadata");
  h.state.seekSpotify(42.5);
  h.render();
  assert.equal(h.audio.currentTime, 42.5);
  assert.equal(h.state.spotifyCurrentTime, 42.5);
  h.state.seekSpotify(900);
  h.render();
  assert.equal(h.audio.currentTime, 120);
  h.state.seekSpotify(-10);
  h.render();
  assert.equal(h.audio.currentTime, 0);
  h.state.seekSpotify(NaN);
  assert.equal(h.state.spotifySeekRequest.time, 0);
  h.cleanup();
});

test("changing tracks clears old timing and seek state without changing the default", async () => {
  const h = audioHarness();
  assert.equal(h.state.selectedSpotifyTrackId, "first-track");
  h.state.updateSpotifyPlayback({ currentTime: 40, duration: 120, playing: true });
  h.state.seekSpotify(60);
  h.state.setSelectedSpotifyTrackId("second-track");
  assert.equal(h.state.spotifyCurrentTime, 0);
  assert.equal(h.state.spotifyDuration, 0);
  assert.equal(h.state.spotifySeekRequest, null);
  assert.equal(h.state.isSpotifyPaused, false);
  assert.equal(h.state.isSpotifyPlaying, false);
  h.state.updateSpotifyPlayback({ currentTime: 75, duration: 120, playing: true, trackId: "first-track" });
  assert.equal(h.state.spotifyCurrentTime, 0, "late events from the previous track are ignored");
});

test("mute restores the previous volume and the slider can unmute", () => {
  const h = audioHarness();
  h.state.setPortfolioVolume(0.65);
  h.state.setPortfolioMuted(true);
  assert.equal(h.state.portfolioVolume, 0);
  assert.equal(h.state.isPortfolioMuted, true);
  h.state.setPortfolioMuted(false);
  assert.equal(h.state.portfolioVolume, 0.65);
  h.state.setPortfolioVolume(0);
  assert.equal(h.state.isPortfolioMuted, true);
  h.state.setPortfolioVolume(0.3);
  assert.equal(h.state.isPortfolioMuted, false);
  assert.equal(h.state.lastAudibleVolume, 0.3);
});
