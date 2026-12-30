import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const gameArt = readFileSync(new URL("../public/assets/games-art.js", import.meta.url), "utf8");
const groups = readFileSync(new URL("../public/assets/groups-navigation.js", import.meta.url), "utf8");
const html = readFileSync(new URL("../public/index.html", import.meta.url), "utf8");
const sw = readFileSync(new URL("../public/sw.js", import.meta.url), "utf8");

test("home navigation contains exactly the six requested top-level sections", () => {
  for (const label of ["Chat", "Guriya", "Games and Art", "Deen", "My Corner", "Stories"]) assert.ok(groups.includes('label:"' + label + '"'));
  assert.match(groups, /count:groups\.length/);
  assert.ok(html.includes('/assets/groups-navigation.js'));
});

test("Games and Art routes to eight distinct offline play choices", () => {
  for (const action of ["memory","jigsaw","sort","word","sudoku","bubble","cooking","pet"]) assert.ok(gameArt.includes('card("' + action + '"'));
  assert.match(gameArt, /emmo_virtual_pet_v1/);
  assert.match(gameArt, /emmoJigsawFile/);
  assert.match(gameArt, /FLOWER/);
  assert.match(gameArt, /Mini Sudoku/);
});

test("recipes, mehndi, colouring and greeting cards use original local content", () => {
  for (const recipe of ["Fruit Chaat", "Veg Sandwich", "Banana Smoothie", "Dahi Chaat"]) assert.ok(gameArt.includes(recipe));
  assert.match(gameArt, /mehndiSvg/);
  assert.match(gameArt, /renderColourLessons/);
  assert.match(gameArt, /Greeting card banao/);
  assert.doesNotMatch(gameArt, /https?:\/\//);
});

test("no game or audio starts automatically; recipes use an explicitly started timer", () => {
  assert.ok(gameArt.includes('emmoRecipeStart").addEventListener("click",startRecipeTimer'));
  assert.doesNotMatch(gameArt, /autoplay|speechSynthesis|\.play\(\)/);
  assert.match(gameArt, /addEventListener\("click",\(\)=>tapTube/);
  assert.match(gameArt, /addEventListener\("click",\(\)=>tapWordLetter/);
});

test("all new games and art module are included in the offline service-worker shell", () => {
  assert.ok(sw.includes('"/assets/games-art.js"'));
  assert.match(sw, /const CACHE_NAME = "emmo-family-world-v[0-9]+-guriya-[^"]+";/);
});

test("cooking game is an interactive ingredient-choice game, separate from recipes", () => {
  assert.match(gameArt, /function renderCookingGame\(\)/);
  assert.match(gameArt, /data-cook-ingredient/);
  assert.match(gameArt, /emmoCookCheck/);
  assert.match(gameArt, /function renderRecipes\(\)/);
  assert.match(gameArt, /if\(target==="cooking"\)return renderCookingGame\(\)/);
});
