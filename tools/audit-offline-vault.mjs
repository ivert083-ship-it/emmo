import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import vm from "node:vm";
import { createHash } from "node:crypto";
import { performance } from "node:perf_hooks";

const path = new URL("../public/assets/offline-responses.js", import.meta.url);
const source = readFileSync(path, "utf8");
const before = process.memoryUsage().heapUsed;
const sandbox = { window: {}, document: { addEventListener() {} }, console };
vm.runInNewContext(source, sandbox, { filename: "offline-responses.js" });
const after = process.memoryUsage().heapUsed;
const engine = sandbox.window.EMMO_OFFLINE_RESPONSES;
const appSource = readFileSync(new URL("../public/assets/app.js", import.meta.url), "utf8");
const rawBytes = Buffer.byteLength(source);
const gzipBytes = gzipSync(source, { level: 9 }).byteLength;
const combinedRawBytes = rawBytes + Buffer.byteLength(appSource);
const combinedGzipBytes = gzipSync(Buffer.concat([Buffer.from(source), Buffer.from(appSource)]), { level: 9 }).byteLength;
const enumerationTargets = Object.fromEntries(engine.topicNames.map(topic => [topic, topic === "funny" ? 500001 : 100001]));
const enumeration = {};
for (const [topic, target] of Object.entries(enumerationTargets)) {
  const hashes = new Set();
  let generated = 0;
  for (const output of engine.enumerate(topic, target)) {
    hashes.add(createHash("sha256").update(output.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim()).digest("hex"));
    generated++;
  }
  enumeration[topic] = { generated, distinct: hashes.size, target, passed: generated >= target && hashes.size >= target };
}
const sampleSize = 20000;
const outputs = [];
const started = performance.now();
for (let i = 0; i < sampleSize; i++) outputs.push(engine.build("tell me a funny joke please", { sequence: i, depth: "short" }));
const unique = new Set(outputs);
let repeatedInWindow = 0;
for (let i = 0; i < outputs.length; i++) {
  const prior = outputs.slice(Math.max(0, i - 30), i);
  if (prior.includes(outputs[i])) repeatedInWindow++;
}
console.log(JSON.stringify({
  rawBytes, gzipBytes, appShellRawBytes: Buffer.byteLength(appSource), appShellGzipBytes: gzipSync(appSource, { level: 9 }).byteLength, combinedRawBytes, combinedGzipBytes, bankCategoryCount: engine.categoryCount,
  combinatorialVariantCount: engine.variantCount,
  exhaustiveGrammarEnumeration: enumeration,
  allRequestedThresholdsPassed: Object.values(enumeration).every(item => item.passed),
  sampled: sampleSize, uniqueSampleOutputs: unique.size,
  duplicateRate: Number(((sampleSize - unique.size) / sampleSize).toFixed(6)),
  repeatRateWithin30: Number((repeatedInWindow / sampleSize).toFixed(6)),
  heapDeltaBytesAfterModuleEvaluation: Math.max(0, after - before),
  sampleDurationMs: Number((performance.now() - started).toFixed(1)),
  note: "Variant count is a combinatorial upper bound, not stored replies or proof of grammatical distinctness."
}, null, 2));
if (!Object.values(enumeration).every(item => item.passed)) process.exitCode = 1;
