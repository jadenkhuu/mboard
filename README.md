# mboard

Turn brand assets and inspiration images into a structured moodboard bundle that a design AI (Claude, Gemini, Claude design, etc.) can read directly.

## What it does

Drop images + write a brief → mboard extracts a color palette, detects shape character and visual density, and bundles everything into a folder with:

- `moodboard.md` — human + AI-readable summary (paste straight into a chat)
- `moodboard.json` — structured data for programmatic consumers
- Original images, renamed by label
- Edge-map artifacts per image (visual structural skeletons)

Pure client-side, no AI API, no backend. Images never leave your browser.

## Run locally

```bash
npm install
npm run dev
```

## Build for deploy

```bash
npm run build
# dist/ is fully static — deploy to Vercel / Netlify / Cloudflare Pages
```

## Tests

```bash
npm test
```

## Roadmap

v2 (deferred): local app with a vision LLM for semantic mood descriptions, style tags, typography suggestions. See `../V2_DEFERRED_AI_VERSION.md` at the repo root.
