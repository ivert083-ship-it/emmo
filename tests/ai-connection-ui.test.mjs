import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const root=new URL("../",import.meta.url),read=p=>readFile(new URL(p,root),"utf8");

test("AI Settings connection test calls protected deep diagnostics and renders checklist",async()=>{
 const [app,html,api,fn,docs]=await Promise.all([
  read("public/assets/app.js"),
  read("public/index.html"),
  read("api/health.mjs"),
  read("netlify/functions/health.mjs"),
  read("docs/AI_DIAGNOSTICS.md")
 ]);
 assert.match(html,/onclick="testAIConnection\(\)"/);
 assert.match(html,/id="aiDiagnosticsSecret"/);
 assert.match(html,/id="aiDiagnosticsChecklist"/);
 assert.match(html,/Connection test/);
 assert.match(app,/\/api\/health\?deep=1&secret=/);
 assert.match(app,/summary\.textWorks/);
 assert.match(app,/summary\.imageWorks/);
 assert.match(app,/Last error:/);
 assert.match(api,/netlify\/functions\/health\.mjs/);
 assert.match(fn,/runGeminiDiagnostics/);
 assert.match(docs,/AI_DIAGNOSTICS_SECRET/);
});
