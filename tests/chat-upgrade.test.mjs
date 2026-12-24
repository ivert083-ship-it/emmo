import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";

const dataSource = readFileSync(new URL("../public/assets/talk-vault-data.js", import.meta.url), "utf8");
const chatSource = readFileSync(new URL("../public/assets/chat-enhancements.js", import.meta.url), "utf8");
const sandbox = { window: {} };
runInNewContext(dataSource, sandbox);
const vault = sandbox.window.EMMO_TALK_VAULT_DATA;

test("offline talk vault contains at least 300 original family-safe entries", () => {
  assert.ok(sandbox.window.EMMO_TALK_VAULT_COUNT >= 300);
  assert.ok(vault.jokes.length >= 75);
  assert.ok(vault.riddles.length >= 75);
  assert.ok(vault.would.length >= 75);
  assert.ok(vault.kind.length >= 75);
});

test("offline talk cards are unique within each category and riddles have answers", () => {
  for (const [name, entries] of Object.entries(vault)) {
    const normalized = entries.map(value => JSON.stringify(value).toLowerCase());
    assert.equal(new Set(normalized).size, entries.length, name + " contains duplicate entries");
  }
  for (const item of vault.riddles) {
    assert.ok(item.q.trim().length > 8);
    assert.ok(item.a.trim().length > 0);
  }
});

test("Chat adds all eight one-tap topics, five mini-games and explicit reply actions", () => {
  for (const topic of ["cheer", "joke", "riddle", "story", "advice", "recipe", "study", "dua"]) {
    assert.ok(chatSource.includes('data-topic="' + topic + '"'), "missing topic " + topic);
  }
  for (const game of ["would", "twenty", "chain", "emoji", "roast"]) {
    assert.ok(chatSource.includes('data-game="' + game + '"'), "missing game " + game);
  }
  for (const feature of ["speechSynthesis.speak", "navigator.share", "clipboard.writeText", "Favourite replies"]) {
    assert.ok(chatSource.includes(feature), "missing reply action " + feature);
  }
});

test("speech is only started from the user's explicit Hear button", () => {
  const hearClick = chatSource.indexOf('hear.addEventListener("click"');
  const speakCall = chatSource.indexOf("window.speechSynthesis.speak(utterance)");
  assert.ok(hearClick >= 0 && speakCall > hearClick);
  assert.equal((chatSource.match(/speechSynthesis\.speak\(/g) || []).length, 1);
});
