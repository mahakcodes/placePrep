# PlacePrep: Project Spec + AI Builder Prompt (v4)

> **How this file works**
>
> - Save it in the repo as `docs/SPEC.md`. It is the single source of truth.
> - **Part A** = rules the AI builder must follow. Short. Read it every session.
> - **Part B** = the full spec. Do NOT read all of it. Read only the sections the current phase needs (see the Phase Read Map, Section 28).
> - Sections 22 to 28 are additions made for building locally on a Mac in VS Code with a free, token-limited AI agent (Kilo Code).

## Copy-paste session prompts (the human pastes these into the editor)

**First session:**

> Read `docs/SPEC.md` Part A, then only the Part B sections listed for Phase 1 in the Phase Read Map (Section 28). Create `AGENTS.md` (copy of Part A rules), `PROGRESS.md` (template in Section 27), `.gitignore`, `.env.example`. Build Phase 1 only, following the token rules. Stop when Phase 1 acceptance criteria pass and print the HUMAN TODO list.

**Every later session:**

> Read `AGENTS.md` and `PROGRESS.md` only. Continue with the next unfinished phase, reading only its sections from `docs/SPEC.md` per the Phase Read Map. Same rules. Stop at the phase boundary and print the HUMAN TODO list.

---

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

---

# PART B: FULL SPEC

## PlacePrep: AI-Assisted Interview Prep Tracker (spec body)

> A spaced-repetition DSA tracker with analytics, RAG-powered notes search, and a human-in-the-loop study-planning agent. Built on a $0 stack.

---

## 0. Note

The builder rules are in Part A above and replace the old Section 0. See the Phase Read Map (Section 28) for what to read per phase.

---

## 1. Product overview

**Problem:** Students solving DSA problems forget solutions within weeks, have no visibility into their weak topics, and have no consistent revision system.

**Solution:** PlacePrep lets a student log each problem they solve (with their own pattern notes), tells them exactly what to revise today using spaced repetition, shows analytics on their weak areas, lets them search and question their own notes with AI, and generates an approvable weekly study plan.

**Target users:** B.Tech students preparing for internships and placements (initial users: classmates and juniors).

**Success criteria (resume-facing):**

- Deployed live at $0 with a public demo that works with one click and no login.
- 30+ real users.
- Tested SM-2 scheduler (high coverage on that module).
- Dashboard p95 latency measured at 10k+ rows per user.
- RAG retrieval accuracy measured on a labelled evaluation set (hit@1, hit@3, MRR).
- AI features degrade gracefully under free-tier rate limits.

---

## 2. Non-goals (do NOT build)

- No LeetCode scraping or unofficial APIs (fragile). Only the public Codeforces API, as an optional import.
- No code editor or code execution.
- No model training or custom ML.
- No payments, subscriptions, or admin panel.
- No native mobile app (responsive web only; PWA is optional).
- No LangChain, LlamaIndex, or agent frameworks. Call the LLM API directly.
- No Redis or any paid service.

---

## 3. Tech stack (all free tier)

| Layer            | Choice                                                                        | Notes                                                                                                       |
| ---------------- | ----------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Framework        | **Next.js (App Router) + TypeScript**                                         | Single codebase for UI and API                                                                              |
| Styling          | **Tailwind CSS** (+ optional shadcn/ui)                                       |                                                                                                             |
| Charts           | **Recharts**                                                                  | Radar/bar charts. Heatmap is a custom SVG/CSS grid component                                                |
| Database         | **Neon Postgres (free)** + **pgvector**                                       | Enable with `CREATE EXTENSION IF NOT EXISTS vector;`                                                        |
| ORM / migrations | **Drizzle ORM** + drizzle-kit                                                 | Use raw SQL for vector and full-text queries                                                                |
| DB driver        | `@neondatabase/serverless`                                                    |                                                                                                             |
| Auth             | **Auth.js (next-auth v5)**, JWT sessions                                      | Google provider + Credentials provider (demo user only)                                                     |
| Validation       | **Zod**                                                                       | All API inputs and all LLM outputs                                                                          |
| LLM + embeddings | **Google Gemini API (free tier)** via official SDK                            | Model names come from env vars. Verify current model names and free limits in Google's docs before building |
| Email (optional) | **Resend** (free tier)                                                        | Weekly digest                                                                                               |
| Scheduled jobs   | **GitHub Actions cron** calling protected `/api/cron/*` routes                | Vercel Hobby cron is limited, so use GitHub Actions as the primary scheduler                                |
| Testing          | **Vitest** (unit + integration). No Playwright (manual smoke testing instead) |                                                                                                             |
| CI               | **GitHub Actions**                                                            | lint, typecheck, test, build                                                                                |
| Hosting          | **Vercel Hobby** (app) + **Neon** (DB)                                        |                                                                                                             |

**Do not use:** Render free Postgres (expires after ~30 days), Supabase free (pauses when idle), any paid tier.

> Free-tier limits change. Before building, verify current limits for Neon, Vercel, Gemini, and Resend on their official pages.

---

## 4. Architecture

```
Browser (React, Next.js client components)
   |
   v
Vercel: Next.js App Router
   |-- Server components / server actions  (reads for pages)
   |-- Route handlers /api/*               (JSON API, Zod-validated)
   |-- /api/cron/*                         (secret-protected, called by GitHub Actions)
   |
   |-- Neon Postgres + pgvector            (all data, embeddings, usage counters)
   |-- Gemini API                          (tagging, embeddings, answers, agent)
   |-- Resend (optional)                   (weekly digest)
   |-- Codeforces public API (optional)    (import)
```

**Layering rule (keep business logic pure and testable):**

- `src/lib/domain/*`: pure functions (SM-2, weakness score, streaks, heatmap). No DB, no network, no `Date.now()` calls (accept `now` as a parameter).
- `src/lib/db/*`: schema and queries.
- `src/lib/ai/*`: LLM client, prompts, retrieval, agent. Wrapped behind interfaces so tests can mock them.
- `src/app/api/*`: thin route handlers: authenticate, validate, call lib, return JSON.

---

## 5. Folder structure

```
placeprep/
  README.md
  docs/
    DECISIONS.md
    ARCHITECTURE.md         (diagram + design decisions)
    EVAL.md                 (RAG evaluation results table)
    PERF.md                 (EXPLAIN ANALYZE before/after)
  drizzle/                  (generated migrations)
  scripts/
    seed-demo.ts            (deterministic demo data)
    seed-perf.ts            (10k-50k rows for performance tests)
    embed-demo.ts           (precompute demo embeddings -> fixtures)
    eval/rag-eval.ts        (evaluation harness)
    eval/eval-set.json      (labelled questions)
  fixtures/
    demo-problems.json
    demo-embeddings.json
  src/
    app/
      (marketing)/page.tsx            landing + "Try Demo" button
      login/page.tsx
      dashboard/page.tsx              Revise Today + stats
      problems/page.tsx               list, filters
      problems/new/page.tsx
      problems/[id]/page.tsx
      review/page.tsx                 review session mode
      analytics/page.tsx
      ask/page.tsx                    RAG
      coach/page.tsx                  agent + plan approval
      settings/page.tsx
      u/[username]/page.tsx           public profile (no auth)
      api/...                         (see Section 8)
    lib/
      domain/
        sm2.ts                        [HUMAN-OWNED]
        weakness.ts                   [HUMAN-OWNED]
        streak.ts
        heatmap.ts
      db/
        schema.ts                     [HUMAN-OWNED]
        client.ts
        queries/*.ts
      ai/
        gemini.ts                     (client wrapper, retries, backoff)
        tagging.ts
        chunking.ts                   [HUMAN-OWNED]
        retrieval.ts                  [HUMAN-OWNED]
        answer.ts
        agent/
          loop.ts                     [HUMAN-OWNED]
          tools.ts
          schemas.ts
        limits.ts                     (per-user quotas)
      auth.ts
      env.ts                          (Zod-validated env)
    components/...
  tests/
    unit/
    integration/
  .github/workflows/
    ci.yml
    cron-demo-reset.yml
    cron-digest.yml
```

---

## 6. Database schema [HUMAN-OWNED]

Implement with Drizzle migrations. This SQL is the reference. Use `timestamptz` for instants and `date` for schedule days.

```sql
CREATE EXTENSION IF NOT EXISTS vector;

-- Users (Auth.js JWT mode, so we keep our own user table)
CREATE TABLE users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text UNIQUE NOT NULL,
  name          text,
  image         text,
  username      text UNIQUE,                    -- for /u/[username]
  is_public     boolean NOT NULL DEFAULT false, -- public profile toggle
  show_notes_publicly boolean NOT NULL DEFAULT false,
  timezone      text NOT NULL DEFAULT 'Asia/Kolkata',
  weekly_goal   int  NOT NULL DEFAULT 10,       -- problems per week
  codeforces_handle text,
  digest_enabled boolean NOT NULL DEFAULT false,
  ai_enabled    boolean NOT NULL DEFAULT false,  -- opt-in; demo user is seeded true (Section 25)
  is_demo       boolean NOT NULL DEFAULT false,
  created_at    timestamptz NOT NULL DEFAULT now()
);

-- Canonical topics (seeded, fixed list)
CREATE TABLE topics (
  id   serial PRIMARY KEY,
  slug text UNIQUE NOT NULL,   -- e.g. 'sliding-window'
  name text NOT NULL
);

-- A logged problem (one row per problem per user) + its SM-2 state
CREATE TABLE problems (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title           text NOT NULL,
  url             text,
  platform        text NOT NULL DEFAULT 'leetcode',   -- leetcode|codeforces|codechef|gfg|other
  difficulty      text NOT NULL CHECK (difficulty IN ('easy','medium','hard')),
  solved_on       date NOT NULL,
  time_taken_min  int  CHECK (time_taken_min >= 0),
  hints_used      boolean NOT NULL DEFAULT false,
  solved          boolean NOT NULL DEFAULT true,      -- false = attempted, could not solve
  pattern_summary text,                               -- one-line "this was X because Y"
  notes           text,
  -- SM-2 state
  ease_factor     real NOT NULL DEFAULT 2.5,
  interval_days   int  NOT NULL DEFAULT 0,
  repetitions     int  NOT NULL DEFAULT 0,
  next_review_on  date NOT NULL,
  last_reviewed_on date,
  external_id     text,                               -- e.g. codeforces '1700A', for dedupe
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, platform, external_id)
);

CREATE TABLE problem_topics (
  problem_id uuid NOT NULL REFERENCES problems(id) ON DELETE CASCADE,
  topic_id   int  NOT NULL REFERENCES topics(id),
  PRIMARY KEY (problem_id, topic_id)
);

-- Every review event (history for analytics + SM-2 audit)
CREATE TABLE reviews (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  problem_id      uuid NOT NULL REFERENCES problems(id) ON DELETE CASCADE,
  user_id         uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reviewed_on     date NOT NULL,
  quality         smallint NOT NULL CHECK (quality BETWEEN 0 AND 5),
  ease_before     real NOT NULL,
  ease_after      real NOT NULL,
  interval_before int  NOT NULL,
  interval_after  int  NOT NULL,
  was_overdue_days int NOT NULL DEFAULT 0,
  created_at      timestamptz NOT NULL DEFAULT now()
);

-- RAG chunks
CREATE TABLE note_chunks (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  problem_id  uuid NOT NULL REFERENCES problems(id) ON DELETE CASCADE,
  chunk_index int  NOT NULL,
  content     text NOT NULL,
  embedding   vector(768),           -- dimension must match EMBEDDING_DIM env
  tsv         tsvector GENERATED ALWAYS AS (to_tsvector('english', content)) STORED,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (problem_id, chunk_index)
);

-- AI quota tracking
CREATE TABLE ai_usage (
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  day     date NOT NULL,
  feature text NOT NULL,             -- 'tag'|'ask'|'coach'|'embed'
  count   int  NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, day, feature)
);

-- Approved study plans from the agent
CREATE TABLE study_plans (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status     text NOT NULL CHECK (status IN ('proposed','approved','rejected')),
  week_start date NOT NULL,
  plan       jsonb NOT NULL,         -- validated against PlanSchema (Section 11.3)
  created_at timestamptz NOT NULL DEFAULT now(),
  decided_at timestamptz
);

-- Indexes (these are part of the performance story; measure before/after)
CREATE INDEX idx_problems_user_next_review ON problems (user_id, next_review_on);
CREATE INDEX idx_problems_user_solved_on   ON problems (user_id, solved_on DESC);
CREATE INDEX idx_reviews_user_date         ON reviews  (user_id, reviewed_on);
CREATE INDEX idx_problem_topics_topic      ON problem_topics (topic_id, problem_id);
CREATE INDEX idx_chunks_user               ON note_chunks (user_id);
CREATE INDEX idx_chunks_embedding ON note_chunks USING hnsw (embedding vector_cosine_ops);
CREATE INDEX idx_chunks_tsv       ON note_chunks USING gin (tsv);
```

**Seed topics (canonical list, the only values the LLM may output):**
`arrays, strings, hashing, two-pointers, sliding-window, binary-search, linked-list, stack-queue, recursion-backtracking, trees, bst, heap-priority-queue, graphs, bfs-dfs, shortest-path, union-find, greedy, dynamic-programming, bit-manipulation, math, sorting, prefix-sum, intervals, trie, sql`

---

## 7. Core domain logic

### 7.1 SM-2 scheduler [HUMAN-OWNED] (`src/lib/domain/sm2.ts`)

Pure function, no I/O:

```ts
export type Sm2State = {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
};
export type Sm2Result = Sm2State & { nextReviewOn: string /* YYYY-MM-DD */ };

export function reviewSm2(
  state: Sm2State,
  quality: 0 | 1 | 2 | 3 | 4 | 5,
  today: string /* YYYY-MM-DD in user's tz */,
  opts?: { overdueDays?: number }
): Sm2Result;
```

**UI quality mapping (4 buttons):** Forgot = 1, Hard = 3, Good = 4, Easy = 5.

**Algorithm:**

1. If `quality < 3`: `repetitions = 0`, `intervalDays = 1`. (Ease factor still updated below.)
2. Else:
   - `repetitions == 0` -> `intervalDays = 1`
   - `repetitions == 1` -> `intervalDays = 6`
   - otherwise -> `intervalDays = round(previousInterval * easeFactor)`
   - `repetitions += 1`
3. Ease factor update (always): `EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))`, then clamp to `[1.3, 3.0]`.
4. **Overdue handling:** if the review is overdue (`overdueDays > 0`) and `quality >= 4`, add `floor(overdueDays * 0.5)` days to the new interval (recalled despite a long gap means it's stronger than scheduled). Do not penalize the user for being late if they recalled it.
5. Cap `intervalDays` at 180.
6. `nextReviewOn = today + intervalDays`.

**Initial state when a problem is first logged:**

- Solved, no hints, within typical time -> `ease=2.5, interval=1, reps=1, next=today+1`
- Solved with hints -> `ease=2.3, interval=1, reps=0, next=today+1`
- Not solved -> `ease=2.1, interval=1, reps=0, next=today+1`

**Required unit tests (minimum):**

- Forgot resets repetitions to 0 and interval to 1
- Interval sequence for repeated "Good": 1, 6, then multiplied by EF
- EF never drops below 1.3 or exceeds 3.0
- Interval never exceeds 180
- Overdue + Easy gives a longer interval than on-time + Easy
- Overdue + Forgot gets no bonus
- Date arithmetic across month and year boundaries
- Determinism: same input always gives same output

### 7.2 Topic weakness score [HUMAN-OWNED] (`src/lib/domain/weakness.ts`)

For each topic with at least 3 logged problems, compute a score in `[0, 1]` (higher = weaker):

```
weakness = 0.40 * failureRate        // share of problems unsolved OR with last review quality < 3
         + 0.25 * hintRate           // share of problems solved with hints
         + 0.20 * slowRate           // share of problems with time_taken > 1.5x the median for that difficulty
         + 0.15 * staleness          // min(1, daysSinceLastActivityInTopic / 30)
```

Topics with fewer than 3 problems return `{ status: 'insufficient-data' }` and are shown as "Not enough data".
The weights are constants in one place and documented. Tests must cover empty input, a single topic, ties, and the insufficient-data case.

### 7.3 Streak and heatmap (`streak.ts`, `heatmap.ts`)

- **Activity day** = any day with at least one problem logged or one review done, in the **user's timezone**.
- **Current streak** = consecutive activity days ending today (or yesterday, so the streak is not lost before the user has had a chance to practice today).
- **Longest streak** = max consecutive run.
- **Heatmap** = for the last 365 days, activity count per day, bucketed to levels 0-4.
- Tests: timezone boundary (11:30 PM IST), gap days, empty history, today with no activity.

---

## 8. API specification

All routes: authenticate via session (except public profile and cron), validate input with Zod, return JSON `{ data }` or `{ error: { code, message } }`. Use proper HTTP status codes. Scope every query by session `user_id`.

### Problems

| Method | Route                                                | Purpose                                                                                    |
| ------ | ---------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| POST   | `/api/problems`                                      | Create a problem (+ topics, initial SM-2 state). Triggers async chunk+embed if notes exist |
| GET    | `/api/problems?topic=&difficulty=&q=&cursor=&limit=` | List with filters and cursor pagination                                                    |
| GET    | `/api/problems/:id`                                  | Detail, including review history                                                           |
| PATCH  | `/api/problems/:id`                                  | Edit. Re-embed if notes changed                                                            |
| DELETE | `/api/problems/:id`                                  | Delete (cascade)                                                                           |

### Reviews

| Method | Route              | Purpose                                                                                                  |
| ------ | ------------------ | -------------------------------------------------------------------------------------------------------- |
| GET    | `/api/reviews/due` | Problems with `next_review_on <= today` (user's tz), oldest first                                        |
| POST   | `/api/reviews`     | Body `{ problemId, quality }`. Runs `reviewSm2`, updates problem, inserts review row, in one transaction |

### Analytics

| Method | Route                               | Purpose                                   |
| ------ | ----------------------------------- | ----------------------------------------- |
| GET    | `/api/analytics/summary`            | Totals, solved this week vs goal, streaks |
| GET    | `/api/analytics/topics`             | Per-topic counts + weakness scores        |
| GET    | `/api/analytics/heatmap`            | 365-day activity                          |
| GET    | `/api/analytics/time-by-difficulty` | Avg and median solve time                 |

### Profile

| Method | Route                   | Purpose                                                                                                             |
| ------ | ----------------------- | ------------------------------------------------------------------------------------------------------------------- |
| PATCH  | `/api/me`               | Update username, timezone, weekly goal, privacy toggles, digest toggle                                              |
| GET    | `/api/public/:username` | Public stats (no auth). 404 if the profile is not public. Never exposes email or notes unless `show_notes_publicly` |

### Integrations

| Method | Route                                 | Purpose                                                                                                                                                                                                           |
| ------ | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| POST   | `/api/integrations/codeforces/import` | Fetch recent accepted submissions for the saved handle from Codeforces' public API, dedupe by `(platform, external_id)`, create problems. Handle 429/timeouts with retry + backoff. Cap to the last 50 per import |

### AI (see Section 11)

| Method | Route                              | Purpose                                 |
| ------ | ---------------------------------- | --------------------------------------- |
| POST   | `/api/ai/tag-suggest`              | Suggest topics + difficulty             |
| POST   | `/api/ai/ask`                      | RAG question over the user's notes      |
| POST   | `/api/ai/coach`                    | Run the agent, return a _proposed_ plan |
| POST   | `/api/ai/coach/plans/:id/decision` | Body `{ decision: 'approve'             | 'reject' }` |

### Cron (header `Authorization: Bearer ${CRON_SECRET}`)

| Method | Route                  | Purpose                                                    |
| ------ | ---------------------- | ---------------------------------------------------------- |
| POST   | `/api/cron/demo-reset` | Wipe and reseed the demo user from fixtures (no API calls) |
| POST   | `/api/cron/digest`     | Send weekly digest to users with `digest_enabled`          |

---

## 9. Pages and UX

| Route            | Description                                                                                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`              | Landing page: one-line pitch, screenshot/GIF, **"Try Demo (no login)"** button, "Sign in with Google"                                                                                |
| `/dashboard`     | **Revise Today** list (top), weekly goal progress, streak, mini heatmap, weakest 3 topics with "practice next"                                                                       |
| `/review`        | Focused session: show one problem at a time (title, link, pattern summary hidden until reveal), four buttons: Forgot / Hard / Good / Easy. Shows the next due date after each answer |
| `/problems`      | Table with filters (topic, difficulty, search). Link to add                                                                                                                          |
| `/problems/new`  | Form with fields from Section 6. "Suggest tags" button (AI). Notes in a textarea                                                                                                     |
| `/problems/[id]` | Detail, review history timeline, edit/delete                                                                                                                                         |
| `/analytics`     | Topic radar/bar chart, full 365-day heatmap, time-by-difficulty, weakness table                                                                                                      |
| `/ask`           | Chat-style box: ask about your notes. Answers show cited problems as links. Shows "not found in your notes" when appropriate                                                         |
| `/coach`         | "Plan my week" button -> shows proposed plan -> **Approve / Reject**. Approved plan appears as a weekly checklist                                                                    |
| `/settings`      | Username, timezone, goal, public profile toggle, notes-public toggle, Codeforces handle + import button, digest toggle                                                               |
| `/u/[username]`  | Public, no auth: stats, heatmap, topic chart, difficulty split                                                                                                                       |

**UX requirements:**

- Responsive (mobile first). Keyboard accessible. Visible focus states. Sufficient colour contrast.
- Loading skeletons and empty states on every data view.
- Dark mode (optional).
- Clear, friendly error messages. A global error boundary.
- Every AI feature shows a loading state, a quota-remaining hint, and a fallback message on failure.

---

## 10. Authentication and demo mode

**Auth.js config:**

- Providers: **Google** (real users) and **Credentials** (used only for the demo user, no password form, triggered by a server-side "Try Demo" action that signs in the seeded demo user by fixed id).
- JWT session strategy. Session carries `userId`, `isDemo`.
- On first Google sign-in, create the `users` row. Generate a unique `username` suggestion from the name.
- Middleware protects every route except `/`, `/login`, `/u/*`, `/api/public/*`, `/api/cron/*` (cron has its own secret check).

**Demo mode requirements:**

- One click on **"Try Demo"** -> lands on `/dashboard` with realistic data. No signup, no email.
- Demo data (generated by `scripts/seed-demo.ts`, deterministic with a seeded RNG): about 70 problems over the last 120 days, spread across 12+ topics with varied strength, notes on most problems, an existing review history, a visible heatmap and streak, several problems due today.
- **Precomputed embeddings** for demo notes are stored in `fixtures/demo-embeddings.json`, so resetting the demo never calls the LLM API.
- Demo user can write data (to feel real) but has **lower AI quotas** (Section 11.5), cannot change email/username, and cannot enable the digest.
- Nightly reset via `/api/cron/demo-reset`.
- A banner on every page for the demo: "You're in demo mode. Data resets nightly. Sign in to track your own."

---

## 11. AI features

General rules for all AI code:

- All LLM calls go through `src/lib/ai/gemini.ts`, which implements: timeout, retry with exponential backoff and jitter on 429/5xx, and a typed error `AiUnavailableError`. Callers catch it and show a graceful message.
- **All LLM output is untrusted.** Parse with Zod; on failure retry once with a repair prompt; then fall back.
- **User notes are untrusted input** (prompt injection). Put them in clearly delimited blocks, tell the model to treat them as data, and never give the model write-capable tools.
- Model names and embedding dimension come from env vars. No hardcoded model strings in logic.

### 11.1 Smart tag suggestion (`tagging.ts`)

- Input: title, optional notes/pattern summary.
- Output (Zod-validated JSON): `{ topics: TopicSlug[1..3], difficulty: 'easy'|'medium'|'hard', confidence: number }`.
- `TopicSlug` is an enum of the canonical topics in Section 6. Anything outside the enum is dropped.
- UI shows suggestions as editable chips. The user always confirms. Nothing is auto-saved.
- Tests: valid JSON, extra fields, out-of-enum topics, malformed JSON (retry then fallback), empty notes.

### 11.2 RAG over notes: "Ask your notes"

**Ingestion (on create/update of a problem with notes):**

1. Build a document: `"{title} | topics: {topics} | pattern: {pattern_summary}\n{notes}"`.
2. Chunk with `chunking.ts` [HUMAN-OWNED]. Configurable strategy so it can be evaluated:
   - **Strategy A:** one chunk per problem.
   - **Strategy B:** fixed-size chunks (about 200 tokens, 40 overlap), each prefixed with title and topics.
3. Embed chunks **in batches** (many chunks per API request; use the batch embedding endpoint if the SDK offers it) to save the free-tier request cap, with the output dimension set to `EMBEDDING_DIM` (768) and the document task type. Store in `note_chunks` with `vector(EMBEDDING_DIM)`.
4. Run ingestion AFTER the response is sent using Next.js `after()` (from `next/server`) or the platform's `waitUntil`; check the current Next.js docs for the exact API in the installed version. A plain un-awaited promise is NOT reliable on Vercel serverless (the function can freeze after responding). Add a retry path: problems whose chunks are missing or stale are re-embedded on next edit and by a lightweight pending-embeddings check on `/ask`. Never fail the save.

**Retrieval (`retrieval.ts` [HUMAN-OWNED]):**

- Embed the query (query task type).
- Strategy 1 **vector only**: top-k by cosine distance, filtered by `user_id`.
- Strategy 2 **hybrid**: vector top-20 + full-text (`tsv @@ plainto_tsquery`) top-20, merged with **Reciprocal Rank Fusion** (`score = sum(1 / (60 + rank))`), return top-k (default 5).
- Always filter by `user_id` in SQL.

**Answer generation (`answer.ts`):**

- Prompt contains only the retrieved chunks, each labelled with its problem id and title.
- Output must cite problem ids. The server **verifies every cited id exists in the retrieved set**; uncited or invalid citations are removed.
- **Abstain rule:** if the best retrieval score is below a threshold (tunable, documented), or the model says it cannot answer from the chunks, return "I couldn't find that in your notes." Do not guess.
- Response shape: `{ answer: string, citations: { problemId, title }[], abstained: boolean }`.

**Evaluation harness (`scripts/eval/rag-eval.ts` [HUMAN-OWNED]):**

- `eval-set.json`: 30 to 50 questions, each with `expectedProblemIds` (ground truth), built against a fixed eval dataset (the demo data works).
- Metrics: **hit@1, hit@3, MRR**, plus **abstention accuracy** (questions that have no answer must abstain).
- Compare: chunk strategy A vs B, vector vs hybrid. Output a markdown table into `docs/EVAL.md`.
- The script must run with one command: `npm run eval`.

### 11.3 Study Coach agent (tool calling + human approval)

**Tools (all read-only except the final proposal, which is just data returned to the server):**

| Tool                            | Returns                                             |
| ------------------------------- | --------------------------------------------------- |
| `get_due_reviews({ limit })`    | Problems due or overdue                             |
| `get_weak_topics({ limit })`    | Topics ranked by weakness score                     |
| `get_recent_activity({ days })` | Problems logged and reviews done                    |
| `get_topic_coverage()`          | Count per topic (to find untouched topics)          |
| `propose_plan(plan)`            | Final step. Validates the plan against `PlanSchema` |

**Plan schema (Zod):**

```ts
PlanSchema = {
  weekStart: 'YYYY-MM-DD',
  summary: string (<= 400 chars),
  days: Array<{                      // exactly 7
    date: 'YYYY-MM-DD',
    tasks: Array<{
      type: 'review' | 'new-problems' | 'revise-notes',
      problemId?: uuid,              // required for 'review'; must belong to the user
      topic?: TopicSlug,             // required for 'new-problems'
      count?: number,                // 1..5
      reason: string (<= 160 chars)
    }>                                // max 4 tasks per day
  }>
}
```

**Agent loop (`loop.ts` [HUMAN-OWNED]):**

- Max **6 iterations**. Hard timeout. If the limit is hit without `propose_plan`, return a graceful failure.
- Tool arguments are validated with Zod before execution. Unknown tool names are rejected.
- Every tool implementation scopes by the session `user_id`, which is injected server-side and never taken from model output.
- After `propose_plan`, the server **re-validates**: all `problemId`s exist and belong to the user, dates are within the week, task counts are sane.
- Save as `study_plans` with `status='proposed'`. **Nothing else is changed.** The user must Approve or Reject on `/coach`. Only approval changes the status to `approved`.
- Log each step (tool called, duration) to the server console for debugging, never including note contents.

**Tests:** mock the LLM and assert: loop terminates, invalid tool args are rejected, a plan referencing another user's problem is rejected, the iteration cap works, approval is required.

### 11.4 Optional later: weekly digest

Resend email with: due count, streak, weakest topic, weekly goal progress. Sent by the `/api/cron/digest` route. Opt-in only, with an unsubscribe link in each email.

### 11.5 Quotas and cost protection (`limits.ts`)

**Free-tier reality (checked in Google AI Studio, Dec 2026):** the text model allows 15 requests/min and **500 requests/day for the whole project (all users combined)**; the embedding model allows 100 requests/min and **1,000 requests/day for the whole project**. Daily limits reset at midnight **Pacific time**.

| Feature                   | Normal user / day | Demo user / day |
| ------------------------- | ----------------- | --------------- |
| tag-suggest               | 10                | 3               |
| ask                       | 5                 | 2               |
| coach                     | 1                 | 1               |
| embed (ingestion), chunks | 60                | 0 (precomputed) |

**Global caps (protect the shared project quota):**

- Add table `ai_usage_global (day date, feature text, count int, PRIMARY KEY (day, feature))`. The day is computed in `America/Los_Angeles` to match Google's reset.
- Text-model calls (tag, ask, every agent step, answer generation) are capped at **400/day total**. Embedding requests are capped at **800/day total**. Check and increment atomically before every upstream call.
- When a global cap is hit, return HTTP 429 with "AI is busy today, try again tomorrow" and never call the API.
- Keep under **10 requests/min** to the text model (queue or delay), since the limit is 15/min.
- Every individual agent step counts as one text call, so `coach` is limited to 1/day per user.

- Enforced in Postgres via `ai_usage` using an atomic `INSERT ... ON CONFLICT DO UPDATE ... RETURNING count`.
- Exceeding a quota returns HTTP 429 with a friendly message and the reset time.
- Add a short-lived in-memory cache for identical `ask` queries (same user + same query) as a best-effort optimization.
- A global circuit breaker: after repeated upstream 429s, skip calls for 60 seconds and return the fallback message.

---

## 12. Codeforces import (optional)

- Use only Codeforces' public API for user submissions (`user.status`). No API key needed.
- Keep only verdict `OK`. Map rating -> difficulty (e.g. <=1200 easy, <=1700 medium, otherwise hard). Map problem tags -> canonical topics with a small static mapping table.
- Dedupe by `(user_id, 'codeforces', external_id)`.
- Handle: invalid handle, empty history, rate limiting, timeouts. Show a summary: "Imported N, skipped M duplicates".
- Never block the UI: run the import with a progress state.

---

## 13. Security and privacy checklist

- Every query filtered by session `user_id`. Add an integration test that user A cannot read, edit, or delete user B's problems, chunks, plans.
- Zod validation on every request body and query string.
- Parameterized queries only (no string-concatenated SQL).
- Cron routes verify `CRON_SECRET` with a constant-time comparison.
- Rate limit the public profile route and the demo login (simple per-IP counter in the database or edge middleware).
- Never log note contents, emails, tokens, or API keys.
- Public profile exposes only opted-in data. Notes are private by default.
- Security headers (via `next.config`): CSP (reasonable), `X-Content-Type-Options`, `Referrer-Policy`.
- Provide account deletion in settings (cascade delete all user data).
- Secrets only in Vercel/GitHub secrets, `.env.local` is git-ignored, `.env.example` is committed.

---

## 14. Testing and CI

**Unit tests (Vitest), must pass in CI:**

- `sm2` (list in 7.1), `weakness`, `streak`, `heatmap`
- Zod schemas for tagging, plan, and API inputs
- Chunking (boundaries, overlap, empty notes)
- RRF merge function
- Quota logic

**Integration tests** (against a Neon _branch_ or a local Postgres with pgvector):

- Create problem -> due list -> review -> next date updated, in one transaction
- Authorization isolation between two users
- Cursor pagination correctness
- Cron routes reject missing/invalid secrets
- Codeforces import dedupe (with a mocked HTTP layer)
- Agent loop with a mocked LLM

**Target:** at least 90% line coverage on `src/lib/domain/*`; overall coverage reported, not enforced.

**CI (`.github/workflows/ci.yml`):** on every push and PR: install, lint, typecheck, unit tests, build. Integration tests run if a test DB URL secret exists.

---

## 15. Environment variables (`.env.example`)

```
# Database
DATABASE_URL=                  # Neon pooled connection string
DATABASE_URL_UNPOOLED=         # for migrations

# Auth
AUTH_SECRET=
AUTH_GOOGLE_ID=
AUTH_GOOGLE_SECRET=
AUTH_URL=                      # production URL

# LLM
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.5-flash-lite          # free tier: 15 RPM, 500 RPD (verify in AI Studio > Rate Limit)
GEMINI_EMBEDDING_MODEL=gemini-embedding-001  # free tier: 100 RPM, 1,000 RPD
EMBEDDING_DIM=768              # must match the vector(768) column

# Cron / jobs
CRON_SECRET=
DEMO_USER_ID=                  # fixed uuid of the demo user

# Email (optional)
RESEND_API_KEY=
DIGEST_FROM_EMAIL=
```

`src/lib/env.ts` validates all of these with Zod at startup and fails fast with a clear message.

---

## 16. Deployment (all free)

1. **Neon:** create a project, run `CREATE EXTENSION vector;`, copy pooled and unpooled connection strings.
2. **Google Cloud Console:** create OAuth credentials; add the Vercel production URL and `http://localhost:3000` as authorized redirect URIs for Auth.js.
3. **Gemini:** create an API key in Google AI Studio.
4. **Vercel:** import the GitHub repo, add all env vars, deploy. Run migrations with `drizzle-kit migrate` (locally or in a CI step) against `DATABASE_URL_UNPOOLED`.
5. **Seed:** run `seed-demo` once to create the demo user and data; set `DEMO_USER_ID`.
6. **GitHub Actions cron:** add repository secrets `APP_URL` and `CRON_SECRET`. Workflows:
   - `cron-demo-reset.yml`: nightly, `curl -X POST $APP_URL/api/cron/demo-reset -H "Authorization: Bearer $CRON_SECRET"`
   - `cron-digest.yml`: weekly, same pattern for `/api/cron/digest`
7. **Smoke test** production: demo login, add a problem, review it, ask a question, run the coach.

---

## 17. Build phases and acceptance criteria

### Phase 1: Foundation (Week 1)

- Next.js + TypeScript + Tailwind scaffold, ESLint, Prettier, Vitest, CI running
- Neon + Drizzle schema and migrations, topics seeded
- Auth.js with Google; protected routes; `users` row creation
- Problem CRUD (API + `/problems`, `/problems/new`, `/problems/[id]`)
- **Done when:** a signed-in user can add, edit, delete, filter, and paginate problems; CI is green; deployed to Vercel.

### Phase 2: Spaced repetition (Week 2) [HUMAN-OWNED]

- `sm2.ts` with full unit tests
- Initial state on problem creation
- `/api/reviews/due`, `/api/reviews` (transactional), `/review` session page, Revise Today on `/dashboard`
- **Done when:** all SM-2 tests pass; reviewing updates the schedule and writes a `reviews` row; a problem reviewed as Good three times follows the 1 -> 6 -> ~15 day pattern.

### Phase 3: Analytics (Week 3)

- `weakness.ts`, `streak.ts`, `heatmap.ts` with tests
- Analytics endpoints, `/analytics` page, dashboard summary widgets
- Public profile `/u/[username]` and privacy toggles
- **Done when:** charts render from real data; timezone-edge tests pass; public profile works while logged out and respects privacy.

### Phase 4: Demo mode, performance, polish (Week 4)

- `seed-demo.ts`, precomputed fixtures, "Try Demo" button, banner, nightly reset workflow
- `seed-perf.ts` (10k and 50k rows); capture `EXPLAIN ANALYZE` before/after indexes in `docs/PERF.md`; measure dashboard p95
- README with GIF, screenshots, architecture diagram
- **Done when:** a stranger can reach a populated dashboard in one click; PERF.md contains real numbers; README complete. **Share with 20 to 30 classmates now.**

### Phase 5: Tag suggestion + Codeforces import (Week 5)

- `gemini.ts` wrapper with retry/backoff and typed errors
- Tagging feature with Zod validation and fallbacks
- Quota system (`limits.ts`, `ai_usage`)
- Codeforces import (optional)
- **Done when:** malformed LLM output never breaks the UI; quotas return 429 with a friendly message; tagging tests pass.

### Phase 6: RAG (Week 6) [HUMAN-OWNED]

- Chunking (strategies A and B), embedding ingestion, pgvector retrieval, hybrid RRF
- Answer generation with citation verification and abstention
- `/ask` page
- `eval-set.json` (30 to 50 questions) and `npm run eval`
- **Done when:** `docs/EVAL.md` has a table comparing at least 3 configurations on hit@1, hit@3, MRR, and abstention accuracy; every shown citation is verified to exist; no cross-user retrieval (tested).

### Phase 7: Study Coach agent (Week 7) [HUMAN-OWNED]

- Tools, agent loop with iteration cap, plan schema, server-side re-validation
- `/coach` page with Approve/Reject and weekly checklist
- **Done when:** all agent tests pass with a mocked LLM; a proposed plan changes nothing until approved; plans referencing foreign or invalid problems are rejected.

### Phase 8: Final polish (Week 8, optional)

- Weekly digest email, dark mode, PWA manifest, accessibility audit, Lighthouse pass
- Final README, `docs/ARCHITECTURE.md` with a design-decisions section (why Postgres + pgvector, why RRF, why the agent is human-approved, why GitHub Actions for cron)

---

## 18. README requirements

The README must contain:

1. One-line pitch + live link + **"Try Demo (no login)"** link
2. Demo GIF and 3 to 4 screenshots
3. Feature list
4. Architecture diagram
5. Tech stack table
6. Key engineering decisions (short): SM-2 choices, weakness score formula, chunking and hybrid retrieval, human-in-the-loop agent, quota design
7. **Results:** dashboard p95 at 10k rows, RAG evaluation table, test coverage
8. Local setup instructions (env vars, migrations, seed, run, test, eval)
9. Known limitations (be honest: free-tier rate limits, no LeetCode import)

---

## 19. Interview prep: questions this project should let you answer

- Walk me through how your scheduler decides the next review date. What happens if a user misses a week?
- Why did you design the weakness score this way? How would you validate it?
- How did you measure your RAG accuracy? What did hybrid search change, and why?
- What happens if the model cites a problem that doesn't exist? What if the notes contain a malicious instruction?
- How do you stop the agent from making a bad change? Why is the plan human-approved?
- Why pgvector instead of a dedicated vector DB? What are the trade-offs?
- How do you handle free-tier API limits and failures?
- How do you guarantee one user can never see another user's data?
- What indexes did you add, and how did you measure their effect?

---

## 20. Resume bullet templates (fill in only after measuring)

- Built **PlacePrep**, a spaced-repetition interview-prep platform (Next.js, TypeScript, PostgreSQL/pgvector), used by **N** students; SM-2 scheduler with **X%** unit-test coverage.
- Implemented RAG search over user notes with hybrid retrieval (vector + full-text, RRF); improved top-3 hit rate from **A%** to **B%** on a **N**-question evaluation set; answers cite verified sources and abstain when unsure.
- Designed a tool-calling study-planning agent with schema-validated output, iteration caps, and human approval before any plan is saved.
- Reduced dashboard query time from **X ms** to **Y ms** at 50k rows via composite indexing; deployed on a $0 stack with CI/CD and scheduled jobs.

---

## 21. Definition of done (whole project)

- [ ] Live on Vercel + Neon at $0
- [ ] "Try Demo" works in one click and resets nightly
- [ ] CI green; domain logic coverage at or above 90%
- [ ] PERF.md and EVAL.md contain real measured numbers
- [ ] README complete with GIF, screenshots, diagram, results
- [ ] 30+ real users have signed in
- [ ] No secrets in the repo; `.env.example` present
- [ ] You can explain every **[HUMAN-OWNED]** file without looking at it

---

## 22. Design direction (final: warm neutral, black, one teal for data)

Calm, editorial, neutral. Colour comes only from data and imagery, never from decoration. No gradients, no glass or blur, no shadows, no emoji, no rounded corners.

**Tokens.** Define once in `src/app/globals.css` as CSS variables, and expose them to Tailwind v4 through `@theme` as `--color-*` names. Pages and components use **token class names only** (`bg-background`, `text-foreground`, `border-hairline`, ...). Raw hex values or palette classes such as `indigo-600` or `slate-50` anywhere in `src/` are a defect.

| Token                | Value                                                 | Use                                           |
| -------------------- | ----------------------------------------------------- | --------------------------------------------- |
| `background`         | `#edece7`                                             | page                                          |
| `surface`            | `#e4e3df`                                             | cards, alternate bands                        |
| `hairline`           | `#cecdc9`                                             | 1px borders                                   |
| `foreground`         | `#000000`                                             | primary text                                  |
| `foreground-2`       | `#272726`                                             | secondary text                                |
| `foreground-3`       | `#444443`                                             | muted text                                    |
| `inverse`            | `#141314`                                             | inverted bands                                |
| `inverse-foreground` | `#fcfcfd`                                             | text on inverse                               |
| `primary`            | `#141414`                                             | primary button fill                           |
| `primary-foreground` | `#fcfcfd`                                             | primary button label                          |
| `accent`             | `#0d5c63`                                             | **data only**: charts, progress bars, heatmap |
| `heat-0` to `heat-4` | `#d6d5d0`, `#b7d0d2`, `#7fb0b5`, `#3f8087`, `#0d5c63` | activity heatmap and chart tints              |

`accent` is never used for backgrounds, panels, body text, or buttons. Focus rings use `foreground` (2px outline, 2px offset). Every cell and chart mark also carries a text label or tooltip, so meaning never depends on colour alone. Verify contrast: text pairs at least 4.5:1, chart marks at least 3:1 against their ground (teal `#0d5c63` on `#edece7` is roughly 6.5:1 by hand calculation, re-check in the browser).

**Type.** One family, **Host Grotesk**, loaded with `next/font/google` (weights 400 and 500 only). If it is not available there, use Geist and log it in `docs/DECISIONS.md`. App sizes: page title 28px, section heading 20px, body 16px, small 13px. Numbers use `tabular-nums`. The large landing-page headline (about 6.6 times body size) is used only on the landing page.

**Shape.** Corners are 0px everywhere (`--radius: 0`). Buttons and inputs are square. Borders are 1px `hairline`. Cards are flat `surface` fills, inset, with no shadow.

**Buttons.** Primary: `primary` fill, `primary-foreground` label. Secondary: 1px `primary` border, transparent fill. Ghost: text only with an underline on hover. One primary button per view.

**Layout.** Page container up to 1376px with a 24px margin on both sides. Section spacing regular, alternating `background` and `surface` bands where it helps grouping. No divider lines between bands.

**Charts and heatmap.** One hue only (the teal ramp), neutral greys for secondary series. No rainbow palettes.

**Dark mode.** None for now (light only). It can be added later by swapping token values.

**Dashboard layout (desktop):**

```
[ Top nav: Logo | Dashboard | Problems | Analytics | Ask | Coach | Settings | avatar ]
[ Revise Today (list, "Start review" button)  |  Streak + weekly goal ]
[ Mini heatmap (last 12 weeks)                |  Weakest 3 topics   ]
```

**Review page:** one centered card. Title and link, a "Show pattern" reveal button, then four buttons in a row: Forgot / Hard / Good / Easy, each showing the next interval (for example "Good, 6d"). Progress "3 of 12" at the top.

**Mobile:** single column, primary actions at the bottom, sticky review buttons.

**Landing page:** built later (Phase 4) from `docs/LANDING_PROMPT.md`, once real screenshots exist.

## 23. Local development rules (macOS, VS Code, Kilo Code)

- Development happens locally (Node 24, git). The database is always the **remote Neon URL**. No Docker, no local Postgres.
- Real secrets live only in `.env.local` (git-ignored). **The agent must never open, read, print, or edit `.env*` files.** If the tool supports an ignore file (for example `.kilocodeignore`), add `.env*` to it.
- During development set `AI_MOCK=true` and leave `GEMINI_API_KEY` empty. The human adds the real key only when testing the real AI features (Phases 5 to 7).
- Google login works locally at `http://localhost:3000` (redirect URI `http://localhost:3000/api/auth/callback/google`). The Credentials demo login is also available for development.
- Run migrations with `drizzle-kit migrate` using `DATABASE_URL_UNPOOLED`.
- Integration tests use `TEST_DATABASE_URL` (a separate Neon branch). If it is missing, skip them with a clear message.
- Cron routes cannot be scheduled locally. Provide a `curl` example in `docs/DECISIONS.md` for manual testing.
- Playwright is not used. Smoke testing is manual (HUMAN TODO).
- The free agent models are weaker and every request carries large tool overhead, so keep tasks **small and precise**: one chunk of work per request, with exact file names and acceptance criteria.

## 24. Versions and documentation rule

Before installing anything, check the **current stable version and docs** for Next.js, Auth.js, Drizzle, Zod, Tailwind, Recharts, Vitest, and the Gemini SDK. Pin exact versions in `package.json`. If an API in this spec differs from the current docs (for example `after()`, Auth.js config, or Gemini model names), **follow the docs** and log the change in `docs/DECISIONS.md`. Never copy outdated patterns from memory.

## 25. Privacy and data notice

- Notes sent to AI features go to Google's Gemini API. The free tier's data-use terms may differ from paid tiers, so the human must read the current terms.
- `users.ai_enabled` defaults to **false (opt-in)** for real users; the demo user is seeded with true. When false, no user content is ever sent to the LLM, and AI pages show an "AI is off" message with an enable button.
- Show this notice where the user turns AI on, and in the README: "AI features send your problem titles and notes to Google's Gemini API on the free tier. Google may use this content to improve its products and human reviewers may read it. Do not put personal or sensitive information in your notes. You can turn AI off at any time."
- State on the landing page and README that the app is for users **18 and older**.
- Account deletion cascades all data (already in Section 13).

## 26. Repo and git workflow

- Repo name: `placeprep`, **public**, default branch `main`, MIT license, created by the human **before** the first session (see the human checklist).
- Required files by the end of Phase 1: `README.md` (stub), `.gitignore`, `.env.example`, `AGENTS.md`, `PROGRESS.md`, `docs/SPEC.md`, `docs/DECISIONS.md`, `.github/workflows/ci.yml`.
- Required by the end of Phase 4: cron workflows, full README, screenshots folder `docs/img/`.
- Small, frequent commits (A6). One tag per finished phase.
- Never commit `.env`, API keys, or database URLs. If one is committed by mistake, tell the human to rotate it immediately.

## 27. PROGRESS.md template (keep under 40 lines, update every chunk)

```
# PROGRESS
Current phase: <n>
Status: <not started | in progress | done>

## Done
- <phase/feature, one line each>

## In progress / next
- <one to three bullets>

## Decisions that affect later work
- <one line each>

## HUMAN TODO (open)
[ ] ...
```

## 28. Phase Read Map (read ONLY these sections per phase, to save tokens)

| Phase                     | Read these Part B sections                                                                                                          |
| ------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| 1 Foundation              | 1 (skim), 2, 3, 4, 5, 6 (users, topics, problems, problem_topics, indexes), 8 (Problems), 9, 10 (auth only), 13, 15, 22, 23, 24, 26 |
| 2 Spaced repetition       | 6 (reviews), 7.1, 8 (Reviews), 9 (dashboard, review)                                                                                |
| 3 Analytics               | 7.2, 7.3, 8 (Analytics, Profile), 9 (analytics, public profile), 22                                                                 |
| 4 Demo, perf, polish      | 10 (demo), 14, 16, 18, 26                                                                                                           |
| 5 Tagging, quotas, import | 6 (ai_usage), 11 (general), 11.1, 11.5, 12, 25                                                                                      |
| 6 RAG                     | 6 (note_chunks), 11.2, 14                                                                                                           |
| 7 Agent                   | 6 (study_plans), 11.3, 14                                                                                                           |
| 8 Polish                  | 11.4, 18, 19, 20, 21                                                                                                                |
