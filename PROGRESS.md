# PROGRESS
Current phase: 1
Status: in progress

## Done
- Scaffold Next.js App Router with TypeScript (strict), Tailwind, ESLint, src/ directory, @/* import alias
- Added Prettier and Vitest with one trivial passing test
- npm scripts: dev, build, lint, typecheck, test
- src/lib/env.ts with lazy Zod validation via getEnv() (all vars optional with defaults)
- Home page "PlacePrep, coming soon" with Inter font and Section 22 colors (indigo-600, slate neutrals)
- .github/workflows/ci.yml with lint, typecheck, test, build on push/PR (Node 24, AI_MOCK=true)

## In progress / next
- Drizzle schema and migrations, topics seeded
- Auth.js with Google; protected routes; users row creation
- Problem CRUD (API + /problems, /problems/new, /problems/[id])

## Decisions that affect later work
- TypeScript 5.9.3 (latest 5.x) for Next.js 16 compatibility instead of TypeScript 7.x
- @types/node 26.6.12 for Vitest 5 peer dependency (requires >=24.0.0)
- All env vars optional with defaults so builds/tests work without real .env values

- Cleanup: removed invalid vercel.json and unused public SVGs, renamed vitest.config.ts to vitest.config.mts, fixed AI_MOCK parsing (only "true"/"1") with resetEnvCache(), pinned @types/node 24.19.5
- Theme foundation: design tokens as CSS variables + @theme in globals.css (--radius: 0, no dark mode), Host Grotesk 400/500 via next/font/google replacing Inter, token-check page using only token classes, turbopack.root set in next.config.ts
[ ] Create Neon project and set DATABASE_URL / DATABASE_URL_UNPOOLED
[ ] Add Google OAuth credentials (AUTH_GOOGLE_ID, AUTH_GOOGLE_SECRET)
[ ] Add Gemini API key (GEMINI_API_KEY)
[ ] Deploy to Vercel and add all env vars
