// Keep automated tests deterministic and prevent build-time tests from using real
// production credentials or shared rate-limit storage. Individual tests that
// need mock credentials/storage set their own values explicitly.
process.env.NODE_ENV = "test";
process.env.VERCEL_ENV = "preview";
delete process.env.NETLIFY;
delete process.env.CONTEXT;
delete process.env.RENDER;

for (const name of [
  "GEMINI_API_KEY",
  "GEMINI_API_KEY_BACKUP",
  "GEMINI_API_KEY_3",
  "GEMINI_API_KEY_4",
  "GEMINI_API_KEYS",
  "CLOUDFLARE_API_TOKEN",
  "CLOUDFLARE_ACCOUNT_ID",
  "UPSTASH_REDIS_REST_URL",
  "UPSTASH_REDIS_REST_TOKEN",
  "OPENAI_API_KEY",
  "FAL_KEY"
]) {
  delete process.env[name];
}
