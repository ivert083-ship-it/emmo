# Offline Reply Vault audit

## Scope and measured assets

Run `node tools/audit-offline-vault.mjs` from the repository root to measure the current branch. The script reports the exact UTF-8 source bytes, gzip level-9 bytes, module-evaluation heap delta, declared combinatorial count, and a 20,000-output sample. Values are intentionally generated at audit time rather than copied into this document, so they cannot silently become stale.

Current source inventory at the time this audit was authored:

| Asset | Purpose | What its count means |
|---|---|---|
| `public/assets/offline-responses.js` | Local phrase-bank composer | Stores phrase strings and composes answers at runtime; it does not contain hundreds of thousands of serialized complete replies. |
| `public/assets/response-library.js` | Prompt/playbook guidance | 25 domains × 50 workflows × 4 depths = 5,000 generated instruction records. These are not 5,000 factual answers. |
| `public/assets/app.js` | Chat orchestration | Calls `/api/chat` for AI responses and calls the offline composer for offline/failure fallback. |

The offline composer has seven topic banks: funny, Islamic, study, tech, emotion, game, and general. Greeting/thanks/yes-no and other intent classes are routed through those banks or short direct responses. Recipe and travel currently route to general guidance; they do not have dedicated domain-specific answer banks.

## Stored entries versus combinations

The old `VARIANT_COUNT` is calculated by multiplying the lengths of the phrase arrays for each topic bank and summing those products. That is a theoretical combination count. It is not a count of stored replies, and it does not prove every combination is grammatical or unique after text normalization. The response library's 5,000 playbooks are also generated instruction objects, not a prewritten answer corpus.

The audit script samples 20,000 outputs and reports observed duplicate and 30-message-window repeat rates. Sampling is evidence about that sample only; it is not exhaustive enumeration of the complete output space.

## Memory

The module keeps phrase banks in JavaScript memory and a bounded recent-reply history. The audit script reports the heap delta observed during module evaluation in the current Node runtime. This is a runtime measurement, not a universal browser memory guarantee; browser engine, heap state, and lazy-loading behavior change the result.

## Loading and service worker

The module is currently referenced by the app shell and listed in `public/sw.js`. It is therefore part of the service-worker shell cache rather than a separately fetched compressed corpus. Browser transport compression is controlled by the host/CDN; the audit's gzip value is an offline gzip-level-9 estimate of the source file, not a claim about the exact deployed transfer size.

## Mode routing

- **Funny/roast/banter:** `offline-responses.js` funny bank; roast must remain affectionate and non-cruel.
- **Islamic/dua:** Islamic bank. Do not fabricate Qur'an or Hadith wording or references; use only verified text already present in the app or clearly label a personal supplication.
- **Study:** study bank; syllabus, dates, and exam details are not live-verified offline.
- **Tech/problem:** tech bank; no live repository, deployment, provider, or server status can be inferred offline.
- **Emotion:** emotion bank; supportive guidance only, not therapy or emergency response.
- **Game:** game bank; generic help only unless local game state is explicitly available.
- **General:** general bank. Recipe, travel, and how-to currently fall back here and need dedicated banks for strong relevance.
- **Online playbooks:** `response-library.js` is loaded for prompt guidance and is not the offline reply corpus.

## Known gaps / acceptance status

This audit does **not** claim 500,000 genuinely distinct funny answers or 100,000 distinct answers per other mode. The current count is combinatorial and the current bank does not meet the requested proof standard. A grammar generator with exhaustive collision checks and a measured 20,000-output quality test is still required before those thresholds can be claimed.

The connectivity state machine in `app.js` now uses browser online/offline events and a bounded `/api/health` probe. Offline messages bypass the AI request; restored connectivity is checked without reloading, and the last offline text answer offers **Ask AI again**. Image generation remains online-only and explicitly says no image was generated while offline.
