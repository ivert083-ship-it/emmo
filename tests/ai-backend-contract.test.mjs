import test from "node:test";
import assert from "node:assert/strict";
import {generateChat,generateImage,testGeminiConnection,DEFAULT_TEXT_MODEL,DEFAULT_IMAGE_MODEL} from "../netlify/functions/_shared/gemini.mjs";
const ok=data=>new Response(JSON.stringify(data),{status:200,headers:{"Content-Type":"application/json"}});
const output=text=>({status:"completed",steps:[{type:"model_output",content:[{type:"text",text}]}]});
async function env(keys,fetcher,run){
 const p=process.env.GEMINI_API_KEY,b=process.env.GEMINI_API_KEY_BACKUP,old=globalThis.fetch;
 if(keys.primary===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=keys.primary;
 if(keys.backup===undefined)delete process.env.GEMINI_API_KEY_BACKUP;else process.env.GEMINI_API_KEY_BACKUP=keys.backup;
 globalThis.fetch=async(url,opts={})=>{
  if(String(url).includes("/models")) return new Response(JSON.stringify({models:[
    {name:"models/gemini-3.8-flash",baseModelId:"gemini-3.8-flash",supportedGenerationMethods:["generateContent"]},
    {name:"models/gemini-3.5-flash-lite",baseModelId:"gemini-3.5-flash-lite",supportedGenerationMethods:["generateContent"]},
    {name:"models/gemini-3.1-flash-lite",baseModelId:"gemini-3.1-flash-lite",supportedGenerationMethods:["generateContent"]},
    {name:"models/gemini-nano-banana-3",baseModelId:"gemini-nano-banana-3",supportedGenerationMethods:["generateContent"]},
    {name:"models/gemini-3.1-flash-lite-image",baseModelId:"gemini-3.1-flash-lite-image",supportedGenerationMethods:["generateContent"]}
  ]}),{status:200,headers:{"Content-Type":"application/json"}});
  return fetcher(url,opts);
};
 try{return await run()}finally{if(p===undefined)delete process.env.GEMINI_API_KEY;else process.env.GEMINI_API_KEY=p;if(b===undefined)delete process.env.GEMINI_API_KEY_BACKUP;else process.env.GEMINI_API_KEY_BACKUP=b;globalThis.fetch=old}
}
test("default models are current configured values",()=>{assert.equal(DEFAULT_TEXT_MODEL,"gemini-3.5-flash-lite");assert.equal(DEFAULT_IMAGE_MODEL,"gemini-nano-banana-3")});
test("provider connection test calls Google but never returns the credential",async()=>{
 await env({primary:"private-test-key"},async(url,opts)=>{assert.match(String(url),/generativelanguage\.googleapis\.com\/v1beta\/interactions/);assert.equal(opts.headers["x-goog-api-key"],"private-test-key");assert.equal(JSON.parse(opts.body).model,"gemini-3.5-flash-lite");return ok(output("Connected"))},async()=>{const result=await testGeminiConnection();assert.equal(result.ok,true);assert.equal(result.keyUsed,"primary");assert.equal(JSON.stringify(result).includes("private-test-key"),false)});
});
test("primary forbidden key falls back to secondary key",async()=>{
 const seen=[];await env({primary:"bad",backup:"backup-good"},async(_u,o)=>{seen.push(o.headers["x-goog-api-key"]);if(seen.length===1)return new Response(JSON.stringify({error:{message:"forbidden"}}),{status:403});return ok(output("backup"))},async()=>{const r=await testGeminiConnection();assert.equal(r.keyUsed,"backup");assert.deepEqual(seen,["bad","backup-good"])});
});
test("chat request is sent to Interactions API and response text extracted",async()=>{
 await env({primary:"chat-key"},async(_u,o)=>{const body=JSON.parse(o.body);assert.equal(body.model,DEFAULT_TEXT_MODEL);assert.equal(body.system_instruction,"You are EMMO.");return ok(output("Wa Alaikum Assalam"))},async()=>{const r=await generateChat({message:"Assalam",systemInstruction:"You are EMMO."});assert.equal(r.text,"Wa Alaikum Assalam")});
});
test("image output parses native output_image without legacy response_format",async()=>{
 await env({primary:"image-key"},async(_u,o)=>{const body=JSON.parse(o.body);assert.equal(body.model,DEFAULT_IMAGE_MODEL);assert.deepEqual(body.response_format,{type:"image"});return ok({status:"completed",output_image:{mime_type:"image/png",data:"A".repeat(180)}})},async()=>{const r=await generateImage({prompt:"pink flower"});assert.equal(r.image.mimeType,"image/png");assert.equal(r.image.data.length,180)});
});
test("missing keys produce clear setup error",async()=>{await env({},async()=>{throw new Error("Unexpected provider fetch")},async()=>{await assert.rejects(testGeminiConnection(),e=>e.status===503&&/not configured/i.test(e.message))})});
