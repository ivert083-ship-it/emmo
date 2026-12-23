# Offline Reply Vault measurement

Run `npm run offline:audit` to measure the exact source bytes and gzip level-9 estimate for `offline-responses.js`, the app shell, module-evaluation heap delta, and deterministic samples from the seven current prompt-routing topics.

The audit exercises the public `EMMO_OFFLINE_RESPONSES.build()` API actually exposed by the current application. It does not expect an exhaustive grammar enumerator, topic enumeration API, or hundreds of thousands of unique replies; those APIs are not exposed by the current module. The output sample is not a stored corpus, and the theoretical `variantCount` is a combinatorial upper bound, not proof of grammatical or factual uniqueness.

The report samples 500 sequences for each prompt route: general, funny, emotion, study, tech, game and Islamic. It normalizes output text before counting unique replies per topic and reports repeat frequency within a rolling 30-reply window. Values are generated at audit time rather than copied into this document so they cannot silently become stale.

The Offline Reply Vault is a local phrase-bank composer and prompt-aware fallback, not a local LLM. It cannot verify live facts, provider status, current schedules, or deployment state. Islamic wording must remain source-aware and should not invent Qur'an or Hadith attributions. Image generation remains online-only.

The audit measures one Node.js process. Its heap result is not a general browser-memory guarantee, and its gzip figure is an estimate rather than the actual response encoding delivered by a host/CDN.
