import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const source = readFileSync(new URL("../public/assets/offline-responses.js", import.meta.url), "utf8");
const sandbox = { window: {}, document: { addEventListener() {} } };
vm.runInNewContext(source, sandbox);
const vault = sandbox.window.EMMO_OFFLINE_RESPONSES;

test("offline intent detector classifies 60 labelled English and Roman Urdu samples", () => {
  const samples = {
    greeting: ["hello", "hey there", "assalam o alaikum", "salam Emmo", "good morning"],
    thanks: ["thank you", "thanks a lot", "shukriya", "jazakallah", "thnx for help"],
    joke: ["tell me a joke", "make me laugh", "roast me kindly", "koi funny baat sunao", "share a meme"],
    emotion: ["I feel sad", "main udaas hoon", "dil pareshan hai", "I have anxiety", "bohat tension hai"],
    study: ["help with study", "parhai kaise karun", "exam tomorrow", "explain this formula", "science homework"],
    tech: ["my website has a bug", "API error", "Vercel deploy failed", "SQL database issue", "phone wifi problem"],
    game: ["help with this game", "snake game score", "Tetris level", "arcade tips", "game kaise khelo"],
    islamic: ["write a dua", "Allah ka zikr", "help with namaz", "Quran reflection", "tell me about sunnah"],
    recipe: ["give me a biryani recipe", "how to cook chai", "food ingredients", "recipe for dinner", "khana banana"],
    travel: ["plan a trip", "hotel for travel", "flight options", "safar tips", "tour destination"],
    howto: ["how to make a plan", "kaise start karun", "steps to learn", "tareeqa batao", "guide me through this"],
    yesno: ["should I do this", "yes or no", "kya main apply karun", "karoon ya nahi", "is this theek hai"]
  };
  let count = 0;
  for (const [intent, phrases] of Object.entries(samples)) {
    for (const phrase of phrases) {
      assert.equal(vault.detectIntent(phrase), intent, phrase);
      count++;
    }
  }
  assert.equal(count, 60);
});

test("20,000 offline outputs are sampled and duplicate/window repeat rates are reported", () => {
  const outputs = [];
  for (let i = 0; i < 20000; i++) {
    outputs.push(vault.build("tell me a funny joke please", { sequence: i, depth: "short" }));
  }
  const unique = new Set(outputs);
  let windowRepeats = 0;
  for (let i = 0; i < outputs.length; i++) {
    if (outputs.slice(Math.max(0, i - 30), i).includes(outputs[i])) windowRepeats++;
  }
  const duplicateRate = (outputs.length - unique.size) / outputs.length;
  const repeatRate = windowRepeats / outputs.length;
  console.log("OFFLINE_VAULT_SAMPLE", JSON.stringify({
    sampled: outputs.length, unique: unique.size,
    duplicateRate: Number(duplicateRate.toFixed(6)),
    repeatRateWithin30: Number(repeatRate.toFixed(6))
  }));
  assert.ok(outputs.every(value => typeof value === "string" && value.length > 0));
  assert.equal(windowRepeats, 0, "no complete reply should repeat inside a 30-message window");
  assert.ok(duplicateRate < 1);
});

test("offline image requests never claim an image was generated", () => {
  const result = vault.build("make me an image of a cat", { wantsImage: true, sequence: 5 });
  assert.match(result, /Offline mode mein main actual image render ya edit nahi kar sakti/);
});
