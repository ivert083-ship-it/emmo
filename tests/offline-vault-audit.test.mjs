import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path, root), "utf8");

test("offline vault audit measures the current build API without claiming exhaustive enumeration", async () => {
  const audit = await read("tools/audit-offline-vault.mjs");
  const source = await read("public/assets/offline-responses.js");
  assert.match(audit, /EMMO_OFFLINE_RESPONSES/);
  assert.match(audit, /engine\.build\(/);
  assert.match(audit, /samplePerTopic = 500/);
  assert.match(source, /variantCount:/);
  assert.doesNotMatch(audit, /engine\.topicNames|engine\.enumerate\(/);
  assert.match(audit, /not exhaustive grammar enumeration/);
});

test("offline vault measurement documents its real boundaries", async () => {
  const doc = await read("docs/OFFLINE_VAULT.md");
  assert.match(doc, /not a local LLM/);
  assert.match(doc, /combinatorial upper bound/);
  assert.match(doc, /not proof of grammatical or factual uniqueness/);
});
