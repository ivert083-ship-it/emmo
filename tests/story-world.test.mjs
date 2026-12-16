import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const source=await readFile(new URL("../public/assets/story-world.js",import.meta.url),"utf8");
const html=await readFile(new URL("../public/index.html",import.meta.url),"utf8");
const css=await readFile(new URL("../public/assets/styles.css",import.meta.url),"utf8");

test("Udaas Dil and Kahani Ghar generate long-form eight-chapter original stories",()=>{
  const sandbox={window:{},document:{addEventListener(){}},navigator:{},console};
  vm.runInNewContext(source,sandbox);
  const api=sandbox.window.EMMO_STORY_WORLD;
  assert.equal(api.sadCount,1000);
  assert.equal(api.storyCount,10000);
  for(const story of [api.makeSad(0),api.makeSad(999),api.makeStory(0),api.makeStory(9999)]){
    assert.equal(story.chapters.length,8);
    assert.ok(story.chapters.every(ch=>ch.paragraphs.length===4));
    assert.ok(story.chapters.every(ch=>ch.paragraphs.every(p=>p.length>100)));
    assert.equal(story.body.length,8);
  }
});

test("story reader, chapter navigation and mobile reading styles are present",()=>{
  for(const id of ["storiesTab","storyType","storyCategory","storySearch","storyResults","storyReader","storyReaderBody","storyRandom","storyNext","storyCopy"])assert.ok(html.includes('id="'+id+'"'),id);
  assert.ok(html.includes("story-world.js"));
  assert.ok(css.includes(".story-chapter"));
  assert.ok(css.includes("@media(max-width:720px)"));
});
