# DECISIONS

- TypeScript 5.9.3 (latest 5.x) pinned for Next.js 16.5.3 compatibility instead of TypeScript 7.x
- @types/node 26.6.12 pinned for Vitest 5.1.2 peer dependency (requires ^22.0.0 or >=24.0.0)
- All Section 15 env vars optional in getEnv() with defaults so builds and tests do not need real .env values
- Layout uses Inter font via next/font instead of default Geist, per Section 22 design direction
- Home page is a static "PlacePrep, coming soon" page with indigo-600 primary and slate neutrals, per Section 22 colors
