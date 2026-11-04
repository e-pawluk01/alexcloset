# Alex's Closet

A 16-bit lolita dress-up game for Alex, made from her real wardrobe.

- `app/` — the site: title screen with password (`/`), the game (`/closet`), and adding a piece (`/add`).
- `lib/game/engine.js` — the game itself, moved over from `prototype/index.html` (the approved look and feel).
- `lib/spec.mjs` — the doll's exact pixel measurements (192 × 288, double resolution) and where each kind of piece sits.
- `lib/pipeline.mjs` — turns Gemini's drawing into a pixel layer that fits the doll exactly.
- `supabase/schema.sql` — the tables. Run once in Supabase → SQL Editor. Changes after that are in `supabase/migrations/`.

## Setup

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and fill in:

- `OPENROUTER_API_KEY` — for Gemini
- `SITE_PASSWORD` — the title-screen password
- `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` — from Supabase → Project Settings → API

The same four go into Vercel's environment variables.

Each conversion is one Gemini call, about $0.07. The site refuses new ones once
a month's total reaches $1 (`lib/budget.ts`).

Gemini blocks the word "lolita", so prompts describe the clothes without it.

## Converting from the command line

```bash
npm run convert -- photo.jpg --slot dress
```

Slots: `dress`, `top`, `legs`, `shoes`, `head`, `bag`. One Gemini call (about $0.07).
Results land in `out/<photo name>/`: `item.png`, `preview.png` (the doll wearing it) and `log.json`.
Gemini's drawing is saved as `drawing.png`; add `--reuse` to re-process it for free after changing the clean-up code.

## Testing

```bash
npm run test:fit   # checks the clean-up and fitting code, no Gemini calls
npm run standins   # makes two stand-in photos in test/photos (about $0.14)
```

If the doll or her default wig changes in `lib/game/engine.js`, run `npm run export-doll` to refresh `assets/`.
