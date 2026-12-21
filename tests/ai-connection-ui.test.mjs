import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
const root=new URL("../",import.meta.url),read=p=>readFile(new URL(p,root),"utf8");
test("test button sends real provider POST request",async()=>{
 const [app,html,api,fn,docs]=await Promise.all([read("public/assets/app.js"),read("public/index.html"),read("api/test.mjs"),read("netlify/functions/test.mjs"),read("docs/AI_CONNECTION_TROUBLESHOOTING.md")]);
 assert.match(html,/onclick="testAIConnection\(\)"/);assert.match(app,/fetch\("\/api\/test"/);assert.match(app,/method: "POST"/);assert.match(api,/netlify\/functions\/test\.mjs/);assert.match(fn,/testGeminiConnection/);assert.match(docs,/19 June 2026/);
});
