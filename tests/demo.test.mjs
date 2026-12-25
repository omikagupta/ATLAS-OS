import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  searchNotes,
  answerPrompt,
  createPlan,
  profiles,
  parseTasks,
} from "../assets/logic.js";
test("search returns relevant sample notes", () => {
  assert.equal(searchNotes("routing")[0].id, "routing");
  assert.equal(searchNotes("zzzzz").length, 0);
  assert.equal(searchNotes("").length, 4);
});
test("assistant labels sample response", () => {
  assert.match(answerPrompt("privacy"), /^Sample response:/);
  assert.match(answerPrompt("zzzzz"), /No matching/);
  assert.match(answerPrompt(""), /Enter/);
});
test("planner is bounded and profiles documented", () => {
  assert.equal(createPlan("Review a project").length, 4);
  assert.deepEqual(createPlan("unknown"), []);
  assert.equal(Object.keys(profiles).length, 3);
});
test("task storage handles invalid content", () => {
  assert.deepEqual(parseTasks("broken"), []);
  assert.deepEqual(
    parseTasks('[null,2,{"id":"a","name":"test","done":false}]'),
    [{ id: "a", name: "test", done: false }],
  );
});
test("all routes and links are defined", async () => {
  for (const route of [
    "",
    "features/",
    "architecture/",
    "docs/",
    "about/",
    "workspace/",
  ]) {
    let html = await readFile(route + "index.html", "utf8");
    assert.match(html, /<title>/);
    assert.match(html, /ATLAS — public demonstration · Omika Gupta/);
    for (const m of html.matchAll(/href="(\/[a-z-]*\/?)(?:#[a-z-]+)?"/g)) {
      const path = m[1].slice(1) + "index.html";
      await readFile(path, "utf8");
    }
  }
});
test("browser modules do not request external tools", async () => {
  for (const file of ["logic", "workspace"]) {
    const src = await readFile("assets/" + file + ".js", "utf8");
    assert.doesNotMatch(
      src,
      /fetch\(|XMLHttpRequest|WebSocket|eval\(|innerHTML/,
    );
  }
});
