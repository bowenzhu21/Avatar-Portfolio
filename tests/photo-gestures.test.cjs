const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const ts = require("typescript");

const source = fs.readFileSync(path.resolve(__dirname, "../src/utils/photo-gestures.ts"), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
const gestures = {};
new Function("exports", compiled)(gestures);
const { resolvePhotoGestureAxis, resolvePhotoSwipe } = gestures;

test("taps and small touch jitter leave the photo in place", () => {
  assert.equal(resolvePhotoGestureAxis(3, 5, null), null);
  assert.equal(resolvePhotoSwipe(20, 10, null), null);
  assert.equal(resolvePhotoSwipe(8, 60, null), null);
});

test("horizontal swipes navigate without dismissing on a diagonal", () => {
  assert.equal(resolvePhotoSwipe(-90, 25, "x"), "next");
  assert.equal(resolvePhotoSwipe(90, 25, "x"), "previous");
  assert.equal(resolvePhotoSwipe(40, 130, "x"), null);
});

test("only a deliberate downward gesture dismisses the viewer", () => {
  assert.equal(resolvePhotoSwipe(12, 110, "y"), "dismiss");
  assert.equal(resolvePhotoSwipe(12, -110, "y"), null);
  assert.equal(resolvePhotoSwipe(90, 50, "y"), null);
  assert.equal(resolvePhotoSwipe(0, 100, null), "dismiss");
});

test("a gesture keeps its initial axis as the finger changes direction", () => {
  const horizontal = resolvePhotoGestureAxis(18, 4, null);
  assert.equal(resolvePhotoGestureAxis(20, 80, horizontal), "x");
  const vertical = resolvePhotoGestureAxis(2, 18, null);
  assert.equal(resolvePhotoGestureAxis(80, 20, vertical), "y");
});
