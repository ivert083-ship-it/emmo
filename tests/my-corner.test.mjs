import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("../public/assets/my-corner.js", import.meta.url), "utf8");

test("My Corner stores its private records locally and encrypts them", () => {
  assert.match(source, /indexedDB\.open\(DB_NAME/);
  assert.match(source, /PBKDF2/);
  assert.match(source, /iterations:210000/);
  assert.match(source, /AES-GCM/);
  assert.match(source, /crypto\.subtle\.encrypt/);
  assert.match(source, /crypto\.subtle\.decrypt/);
  assert.doesNotMatch(source, /localStorage\.setItem|fetch\(/);
  assert.match(source, /localStorage\.getItem\("emmo_memories"/);
  assert.match(source, /migrateLegacyMemories/);
  assert.match(source, /hideLegacyMemoryUI/);
});

test("My Corner includes the requested private features and encrypted backup", () => {
  for (const label of ["Meri Diary", "Aaj ka Mood", "To-do aur Reminders", "Birthday Countdown", "Ahmad ke Khat", "Memory Box", "Good-things Jar"]) {
    assert.ok(source.includes(label), "missing " + label);
  }
  assert.match(source, /photoData\(file\)/);
  assert.match(source, /openOn<=today\(\)/);
  assert.match(source, /exportBackup/);
  assert.match(source, /restoreBackup/);
});

test("reminders require an explicit permission action and only check saved due tasks", () => {
  const click = source.indexOf('emmoAllowNotifications").addEventListener("click"');
  const request = source.indexOf("Notification.requestPermission()");
  assert.ok(click >= 0 && request > click);
  assert.match(source, /!t\.done&&t\.when&&!t\.notified/);
});
