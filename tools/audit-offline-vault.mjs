import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import vm from "node:vm";
import { createHash } from "node:crypto";
import { performance } from "node:perf_hooks";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
const source = read("../public/assets/offline-responses.js");
const appSource = read("../public/assets/app.js");
const before = process.memoryUsage().heapUsed;
const sandbox = { window: {}, document: { addEventListener() {} }, console };
vm.runInNewContext(source, sandbox, { filename: "offline-responses.js" });
const engine = sandbox.window.EMMO_OFFLINE_RESPONSES;
if (!engine || typeof engine.build !== "function") {
  throw new Error("Offline response module did not expose its build() API.");
}
const after = process.memoryUsage().heapUsed;

const topics = [
  { name: "general", prompt: "help me plan my day" },
  { name: "funny", prompt: "tell me a funny joke" },
  { name: "emotion", prompt: "I feel sad and lonely" },
  { name: "study", prompt: "help me study for my exam" },
  { name: "tech", prompt: "help me debug my website code" },
  { name: "game", prompt: "give me a gaming tip" },
  { name: "islamic", prompt: "please share an Islamic dua" }
];
const samplePerTopic = 500;
const normalize = value => String(value).normalize("NFKC").toLowerCase()
  .replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();
const sampleStarted = performance.now();
const topicReports = [];
const allHashes = new Set();
let totalOutputs = 0;
let repeatedWithin30 = 0;
for (const topic of topics) {
  const topicHashes = new Set();
  const recent = new Set();
  const recentQueue = [];
  for (let sequence = 0; sequence < samplePerTopic; sequence += 1) {
    const output = engine.build(topic.prompt, { sequence, depth: "short" });
    if (!output || !String(output).trim()) throw new Error("Offline builder returned an empty reply for " + topic.name);
    const digest = createHash("sha256").update(normalize(output)).digest("hex");
    topicHashes.add(digest);
    allHashes.add(topic.name + ":" + digest);
    if (recent.has(digest)) repeatedWithin30 += 1;
    recent.add(digest);
    recentQueue.push(digest);
    if (recentQueue.length > 30) recent.delete(recentQueue.shift());
    totalOutputs += 1;
  }
  topicReports.push({
    topic: topic.name,
    sampled: samplePerTopic,
    uniqueNormalizedReplies: topicHashes.size,
    duplicateRate: Number(((samplePerTopic - topicHashes.size) / samplePerTopic).toFixed(4))
  });
}
const sampleDurationMs = Number((performance.now() - sampleStarted).toFixed(1));
const rawBytes = Buffer.byteLength(source);
const gzipBytes = gzipSync(source, { level: 9 }).byteLength;
const appRawBytes = Buffer.byteLength(appSource);
const appGzipBytes = gzipSync(appSource, { level: 9 }).byteLength;
const report = {
  status: "MEASURED",
  sampleDefinition: "Deterministic build() output samples from the seven current prompt-routing topics; this is not exhaustive grammar enumeration.",
  rawBytes,
  gzipBytes,
  appShellRawBytes: appRawBytes,
  appShellGzipBytes: appGzipBytes,
  combinedRawBytes: rawBytes + appRawBytes,
  combinedGzipBytes: gzipBytes + appGzipBytes,
  categoryCount: engine.categoryCount,
  layoutCount: engine.layoutCount,
  combinatorialVariantCount: engine.variantCount,
  topics: topicReports,
  totalOutputs,
  totalUniqueTopicReplyHashes: allHashes.size,
  repeatRateWithin30: Number((repeatedWithin30 / totalOutputs).toFixed(4)),
  heapDeltaBytesAfterModuleEvaluation: Math.max(0, after - before),
  sampleDurationMs,
  note: "Variant count is a combinatorial upper bound, not a count of stored replies or proof of grammatical distinctness. The sample measures only the current build() API."
};
console.log(JSON.stringify(report, null, 2));
