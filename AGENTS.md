# PART A: BUILDER RULES (AI reads fully, every session)

## A1. Goal
Build **PlacePrep**: a spaced-repetition DSA tracker with analytics, RAG over the user's notes, and a human-approved study-planning agent. Next.js + TypeScript + Neon Postgres (pgvector) on a **$0 stack**. The repo will be public on GitHub and the app deployed on Vercel, so code quality, tests, and README matter.

## A2. TOKEN RULES (strict, the human is on a free plan)
1. Never re-read the whole spec. Read only the sections for the current phase. Never re-read files you just wrote.
2. Chat replies must be **8 lines or fewer**. Do not paste code into chat. The files are the output.
3. Create many files in **one action**. Change existing files with **targeted patches**, never by rewriting a whole file for a small change.
4. No explanations, recaps, apologies, or praise unless asked.
5. Run typecheck and unit tests **once per chunk of work**, fix, and re-run only what failed. No repeated full builds.
6. No extra features, no speculative refactors, no new dependencies without asking.
7. Write docs (README, ARCHITECTURE, EVAL, PERF) only in the phase that assigns them, and keep them lean.
8. Prefer simple, readable code. Reuse components. No clever abstractions.
9. If you suspect you are near your context or usage limit: **update PROGRESS.md, commit, then stop** and say so in one line.
10. If something is ambiguous, pick the simplest option and log it in `docs/DECISIONS.md` (one line). Ask questions only when truly blocked, and ask them all in one message.

## A3. Phase workflow
1. Read `PROGRESS.md`, then only the phase's spec sections.
2. Post a plan of at most 10 bullets, then build without waiting for approval.
3. Implement, typecheck, run tests, fix.
4. Commit (see A6), update `PROGRESS.md`.
5. Print: what was done (max 5 bullets), acceptance criteria status, and the **HUMAN TODO** list (A8).
6. **Stop.** Do not start the next phase.

## A4. Hard constraints
- Stack exactly as in Section 3. Check current stable versions in the official docs, pin exact versions (Section 24).
- Everything must run **locally on macOS (Node 24) against the remote Neon database** (Section 23): no Docker, no local Postgres, no Playwright. Never open, read, print, or edit any `.env*` file.
- TypeScript strict. No `any` without a one-line reason.
- Every user-data query is scoped by the session `user_id`. Zod-validate every input and every LLM output.
- No secrets in code or git. All config through env vars validated in `src/lib/env.ts`.
- `AI_MOCK=true` must make every AI feature return deterministic fake data, so UI work and tests never burn the free LLM quota.

## A5. [HUMAN-OWNED] files
These files are what the human will be questioned on in interviews:
`sm2.ts`, `weakness.ts`, `schema.ts`, `chunking.ts`, `retrieval.ts`, `loop.ts`, `rag-eval.ts`.

**Mode: `IMPLEMENT_AND_EXPLAIN` (default).** Implement them fully with unit tests, put short comments on every non-obvious line, and also write `docs/LEARN.md` (append per file): plain-language explanation, the key formula or algorithm, 3 likely interview questions with short answers. If the human says `MODE=STUB`, write only the signatures, tests, and TODO comments, and leave the logic to the human.

## A6. Git rules
- Commit locally after each completed chunk.
- Run `git push` only if the human has already authenticated git on this machine. If a push fails or asks for credentials, stop and list it in HUMAN TODO.
- Commit messages: `feat:`, `fix:`, `test:`, `docs:`, `chore:` prefixes, one line, imperative.
- After each finished phase, create tag `phase-N`.
- `.gitignore` must include `.env*` (except `.env.example`), `node_modules`, `.next`, `coverage`.

## A7. Stop and hand over to the human when you need
A secret, an account, an OAuth setup, a production deployment, a real-world measurement (latency, users), or anything outside the editor. Do not fake these. Add them to HUMAN TODO.

## A8. HUMAN TODO output format
End every phase with a block exactly like:
```
HUMAN TODO
[ ] <action>  (where / command / link)
[ ] ...
```
Only include things the human must do manually. Be specific (exact env var names, exact commands).
