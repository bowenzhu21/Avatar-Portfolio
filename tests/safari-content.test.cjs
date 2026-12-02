const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const ts = require("typescript");

const source = fs.readFileSync(path.join(__dirname, "../src/utils/safari-content.ts"), "utf8");
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;
const loaded = { exports: {} };
new Function("exports", "require", "module", compiled)(loaded.exports, require, loaded);
const { parseSafariContent } = loaded.exports;

test("reader snapshot headings do not absorb the following paragraph", () => {
  assert.deepEqual(parseSafariContent("# Page Snapshot\nExample Domain provides a sample page.\nUse it in documentation.\n\nAnother paragraph."), [
    { type: "heading", content: "Page Snapshot" },
    { type: "paragraph", content: "Example Domain provides a sample page.\nUse it in documentation." },
    { type: "paragraph", content: "Another paragraph." },
  ]);
});

test("headings and adjacent bullet groups remain distinct without blank lines", () => {
  assert.deepEqual(parseSafariContent("## Highlights\r\n- First result\r\n* Second result\r\n• Third result\r\nClosing paragraph.\r\n### Next steps\r\n- Read the source"), [
    { type: "heading", content: "Highlights" },
    { type: "list", items: ["First result", "Second result", "Third result"] },
    { type: "paragraph", content: "Closing paragraph." },
    { type: "heading", content: "Next steps" },
    { type: "list", items: ["Read the source"] },
  ]);
});
