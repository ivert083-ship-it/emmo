import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile } from "node:fs/promises";

const code = await readFile(new URL("../public/assets/offline-responses.js", import.meta.url), "utf8");
const sandbox = {
  window: {},
  document: { addEventListener() {} }
};
vm.runInNewContext(code, sandbox);
const vault = sandbox.window.EMMO_OFFLINE_RESPONSES;

test("offline reply vault provides more than 100,000 locally composed variations", () => {
  assert.ok(vault);
  assert.ok(vault.variantCount >= 100000);
  assert.ok(vault.categoryCount >= 7);
  assert.match(vault.description, /not a live AI model/i);
});

test("offline long replies are category-aware and substantial", () => {
  const fun = vault.build("Mujhe ek funny roast aur mazedar joke do", { sequence: 1, depth: "long" });
  const study = vault.build("Mujhe exam ke liye study plan aur maths practice chahiye", { sequence: 2, depth: "long" });
  const tech = vault.build("Vercel deployment ka API error debug karna hai", { sequence: 3, depth: "long" });
  for (const reply of [fun, study, tech]) {
    assert.ok(reply.length > 500, "long offline reply should have several useful sections");
    assert.ok(reply.split("\n\n").length >= 6, "long reply should be structured");
  }
  assert.match(fun, /joke|roast|funny|mazak|punchline/i);
  assert.match(study, /parhai|topic|practice|revision|study/i);
  assert.match(tech, /error|API|server|browser|debug/i);
});

test("offline picture failure uses only the simple child-facing message", async () => {
  const app = await readFile(new URL("../public/assets/app.js", import.meta.url), "utf8");
  assert.match(app, /Picture is not ready now\\. Try again soon\\./);
  const reply = vault.build("Meri picture banao", { sequence: 4, wantsImage: true, depth: "long" });
  assert.doesNotMatch(reply, /provider failed|AI service|quota|request failed|retry|model name/i);
});

test("offline Islamic guidance labels personal dua wording and avoids fake attribution", () => {
  const reply = vault.build("Allah se dua aur Islamic reminder do", { sequence: 5, depth: "long" });
  assert.match(reply, /offline|dua|Allah/i);
  assert.doesNotMatch(reply, /Sahih Hadith ke mutabiq yeh lafz/i);
});
