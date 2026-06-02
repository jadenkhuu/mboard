# mboard — Design Spec

**Status:** v1 design, approved
**Date:** 2026-06-02
**Scope:** v1 only. v2 (AI-enhanced) is parked — see `V2_DEFERRED_AI_VERSION.md` in the project root.

---

## 1. Purpose

mboard turns a handful of brand assets and inspiration images into a structured "cheatsheet" optimized for a downstream design AI (Claude, Claude design, Gemini, OpenDesign, etc.) to produce website mockups from.

The output is a self-contained bundle: the original images, a `moodboard.md`, and a `moodboard.json`, plus edge-map artifacts. The bundle is intended to be dragged straight into a design-AI chat.

**Primary user:** Jaden, working on personal/client design projects. v1 is also hostable for friends to try.

**Primary consumer of the output:** a multimodal AI, not a human reader. The spec optimizes for that.

---

## 2. v1 scope at a glance

| Decision | Choice |
|----------|--------|
| Form factor | Hosted webapp, pure client-side (no backend) |
| Hosting | Free static deploy (Vercel / Netlify / Cloudflare Pages) |
| Stack | Vite + React + TypeScript + Tailwind |
| Image processing | In-browser via Canvas API + minimal custom code |
| AI usage | **None.** v1 is pure algorithm. v2 adds AI. |
| Inputs | PNG / JPG / WebP images + required brief + optional per-image labels |
| Output | Live preview screen + zip download + copy MD / JSON |
| Aesthetic | Soft modern — warm gradient bg, rounded corners, Inter sans, pill buttons |

---

## 3. User flow

A single-page wizard. State-driven view switching, no routing.

```
┌──────────────────┐    ┌──────────────────┐    ┌──────────────────┐
│ 1. Drop & brief  │ →  │ 2. Label images  │ →  │ 3. Result        │
│  drop zone       │    │  thumbnail grid  │    │  palette + thumbs│
│  brief textarea  │    │  per-image label │    │  vibe summary    │
│  Continue        │    │  Generate        │    │  Download / Copy │
└──────────────────┘    └──────────────────┘    └──────────────────┘
        ↑                       ↑                       ↓
        └───── back ────────────┴───── state preserved ─┘
```

**Step 1 — Drop & describe**
- Drop zone accepts PNG / JPG / WebP. Click-to-browse fallback.
- Brief textarea (required, min 10 chars).
- "Continue" enabled once at least 1 image is present and brief meets minimum.

**Step 2 — Label images**
- Grid of thumbnails of dropped images.
- Each thumbnail has a dropdown pill: preset options + "Custom…" for free-text.
- Preset roles: `Brand logo`, `Color palette source`, `Typography sample`, `Design style reference`, `Subject / product photo`, `Layout reference`, `Texture / pattern`, `Inspiration / general vibe`.
- Step is fully skippable; unlabeled images get `label: null` in output.
- "Generate moodboard" runs processing.

**Step 3 — Result preview**
- Header: first 60 chars of the brief as a title (truncated with ellipsis) + image count + color count.
- Body: thumbnail row, palette pills, vibe summary (one short sentence), per-image feel lines.
- Actions: `Download .zip`, `Copy markdown`, `Copy JSON`.
- Back arrow returns to step 2 with state preserved.

**Empty / first-load state:** step 1 with friendly intro line and example brief placeholder text.

---

## 4. Aesthetic

Soft modern direction:

- Background: `linear-gradient(180deg, #fef9f3 0%, #fef3eb 100%)`
- Surfaces: `#fef9f3` with `box-shadow: 0 6px 20px rgba(140,90,50,0.08)`
- Borders: `#f0e3d0`
- Text primary: `#2a2118`, secondary: `#998878`, labels: `#5a4a38`
- Accent: warm orange gradient `linear-gradient(135deg, #ffb88c, #ff8a5b)` for the brand mark and primary CTAs
- Typography: Inter (sans, via system stack `-apple-system, 'Inter', system-ui`), no serif
- Radius: `10px` for cards / inputs, `12px–16px` for screens, `999px` for buttons / pills
- Buttons: solid dark (`#2a2118` on `#fef9f3`), ghost (transparent + `#d4b896` border)
- Spacing: generous; cards breathe

These are the visual tokens used in the mockup. The implementation should lock them as Tailwind theme extensions so they stay consistent.

---

## 5. Architecture

Single-page React app, no router, no backend.

```
mboard/
├── index.html
├── vite.config.ts
├── package.json
├── tailwind.config.ts
├── tsconfig.json
├── src/
│   ├── main.tsx                  # entry
│   ├── App.tsx                   # top-level state machine (upload → tag → result)
│   ├── components/
│   │   ├── DropZone.tsx
│   │   ├── BriefInput.tsx
│   │   ├── TagGrid.tsx           # per-image label dropdown + custom text
│   │   ├── ResultPreview.tsx     # palette, thumbs, vibe summary, action buttons
│   │   └── ui/                   # primitives: Button, Pill, Card
│   ├── processing/
│   │   ├── palette.ts            # k-means / median-cut → hex[] with role assignment
│   │   ├── fingerprint.ts        # raw numeric profile (internal, not output)
│   │   ├── edgeMap.ts            # Sobel filter → PNG dataURL per image
│   │   ├── shapeCharacter.ts     # straight vs curve edge ratio
│   │   ├── synthesize.ts         # combines per-image profiles → broad descriptors
│   │   └── pipeline.ts           # orchestrates everything, returns Moodboard
│   ├── output/
│   │   ├── toMarkdown.ts         # Moodboard → moodboard.md string
│   │   ├── toJson.ts             # Moodboard → moodboard.json string
│   │   └── toZip.ts              # bundles images, edge maps, md, json → Blob
│   ├── types.ts                  # Moodboard, ImageProfile, etc.
│   └── styles.css                # Tailwind directives
└── public/
```

**Module boundaries:**
- `components/` knows the DOM and React. Calls into `processing/pipeline.ts` and `output/`.
- `processing/` is pure functions on `ImageData` / `Uint8ClampedArray`. No DOM. Fully testable.
- `output/` takes a fully-resolved `Moodboard` object and serializes it.

**State management:** plain React (`useState` / `useReducer` in `App.tsx`). The app is small enough that a store would be overkill. The reducer holds: `step`, `images: ImageInput[]`, `brief: string`, `result?: Moodboard`.

---

## 6. Processing pipeline

```
File[]
  → load each to HTMLImageElement / ImageBitmap
  → draw to offscreen canvas (downscale to max 2000px on long side)
  → per image:
       palette(canvas)        → { primary, secondary, accent, background, text, all[] }
       fingerprint(canvas)    → { brightness, contrast, saturation, temperature,
                                   edgeDensity, complexity }       (internal only)
       edgeMap(canvas)        → PNG dataURL
       shapeCharacter(canvas) → { straightRatio, curveRatio }
  →
ImageProfile[]  + brief + labels
  → synthesize() → overall {
       palette (merged across images, roles re-assigned),
       vibe { temperature, tone, shape_language, visual_density, descriptors[] }
     }
  →
Moodboard object
  → toMarkdown / toJson / toZip
```

**Libraries:**
- Custom k-means for palette (~30 lines, no dep, full control over color count). Could swap to `colorthief` later.
- Plain Canvas API for fingerprint stats. No image-processing library required.
- Custom Sobel filter for edge maps (~40 lines).
- `jszip` for the download bundle.
- `file-saver` for triggering download.

**Threshold tuning** in `synthesize.ts`:
- `temperature`: warm if avg color temp > 0.55, cool if < 0.45, neutral otherwise.
- `tone`: dark / mid-dark / mid / mid-light / light from average brightness buckets.
- `visual_density`: low / moderate / high from edge density buckets.
- `shape_language`: organic if curve ratio > 0.6, geometric if straight ratio > 0.6, mixed otherwise.

These constants live at the top of `synthesize.ts` so they can be re-tuned with real images.

---

## 7. Output schema

### `moodboard.json`

```json
{
  "version": "1",
  "generated_at": "2026-06-02T14:23:00Z",
  "brief": "Modern coffee shop, premium feel, mobile-first",
  "palette": {
    "primary":    "#8a6d52",
    "secondary":  "#c8a890",
    "accent":     "#ffd4a8",
    "background": "#fef9f3",
    "text":       "#2a1f15",
    "all": ["#fef9f3", "#ffd4a8", "#c8a890", "#8a6d52", "#2a1f15"]
  },
  "vibe": {
    "temperature": "warm",
    "tone": "light, muted",
    "shape_language": "organic",
    "visual_density": "moderate",
    "descriptors": ["warm", "organic", "soft", "premium-leaning"]
  },
  "images": [
    {
      "filename": "01-brand-logo.jpg",
      "label": "Brand logo",
      "label_source": "preset",
      "edge_map": "01-brand-logo-edges.png",
      "colors": ["#8a6d52", "#fef9f3"],
      "feel": "light, organic"
    }
  ]
}
```

### `moodboard.md`

```markdown
# Moodboard

**Brief:** Modern coffee shop, premium feel, mobile-first

## Vibe
Warm, organic, soft, premium-leaning. Light tone with moderate visual density and curved shape language.

## Palette
- **Primary:** `#8a6d52`
- **Secondary:** `#c8a890`
- **Accent:** `#ffd4a8`
- **Background:** `#fef9f3`
- **Text:** `#2a1f15`

## Source images
### 01-brand-logo.jpg — Brand logo
Light, organic feel · key colors `#8a6d52` `#fef9f3` · edge map: `01-brand-logo-edges.png`

### 02-color-palette.jpg — Color palette
Muted, warm · key colors `#c8a890` `#8a6d52` · edge map: `02-color-palette-edges.png`
```

### Zip bundle layout

```
moodboard.zip
├── moodboard.md
├── moodboard.json
└── images/
    ├── 01-brand-logo.jpg            (original, renamed)
    ├── 01-brand-logo-edges.png      (edge map)
    ├── 02-color-palette.jpg
    ├── 02-color-palette-edges.png
    └── ...
```

**Filename convention:** `NN-<slug>.<ext>` where `NN` is the 1-indexed upload order and `<slug>` is the kebab-cased label (preset or custom). Unlabeled images use `NN-image.<ext>`. Edge maps append `-edges.png`. Original extension is preserved for source images.

**Design intent:**
- No raw numeric fingerprint values in the output. All metrics collapse to category words ("warm", "organic", "light"). Numbers stay internal.
- Palette uses semantic role keys (`primary` / `secondary` / `accent` / `background` / `text`) so a downstream AI can map directly to design tokens without guessing.
- v1 schema is intentionally a **subset** of the planned v2 schema. v2 will add `images[].description`, `images[].style_tags`, `vibe.typography_suggestions` — all as new optional fields, so v2-aware consumers can also read v1 output unchanged.

---

## 8. Edge cases & error handling

### Input limits & validation
- **Formats:** PNG, JPG, WebP. HEIC / GIF / SVG rejected with per-file error chip.
- **Image count:** min 1, soft recommendation 3-12, hard max 20.
- **File size:** soft limit 10 MB per image (warning chip), hard limit 25 MB (rejected).
- **Brief:** required, min 10 chars. Inline validation under textarea.
- **Per-image label:** optional. Unlabeled → `label: null, label_source: "none"`.

### Failure modes
- **Corrupt / unreadable image:** rejected at drop time with per-file error. Other images still process.
- **Browser too old (no Canvas / `createImageBitmap`):** full-page message recommending a modern browser.
- **Single-image processing failure:** captured, that image dropped from output, notice shown on result screen. Other images still produce a moodboard.
- **All images fail:** return to step 2 with error banner.
- **Memory pressure:** downscale to max 2000px on the longest side for analysis. Originals preserved in the bundle; only analysis runs on the downscaled copy.

### Privacy
- Everything is in-browser. Images never leave the user's machine.
- No localStorage, cookies, or analytics in v1. Refresh = clean slate.

---

## 9. Testing strategy

- **Unit tests** for `processing/` — pure functions on canvas pixel data, easy to test with fixture images.
  - palette extraction returns expected hex codes for a known input
  - color-temperature classification crosses thresholds correctly
  - shape-character ratio behaves correctly on geometric vs organic fixtures
  - edge map output is a valid PNG of expected dimensions
- **Unit tests** for `output/` — given a fixture `Moodboard` object, assert the markdown and JSON serializers produce expected strings.
- **No formal UI tests** for v1. Vitest + jsdom covers the above. Manual browser smoke check covers the wizard.

---

## 10. Out of scope (v1)

The following are intentionally deferred:

- AI / LLM-based descriptions, mood synthesis, typography suggestions, style tags → **deferred to v2** (`V2_DEFERRED_AI_VERSION.md`)
- Save / load / library of past moodboards
- Share links (would require a backend)
- Account system, auth
- Visual composed-moodboard PNG (collage artifact). Possible v1.x add-on.
- Typography file uploads / font preview
- Multi-language UI
- Mobile-optimized UI (desktop-first; tablet should still look fine)

---

## 11. Future work hand-off

When ready to start v2: read `V2_DEFERRED_AI_VERSION.md`. The v1 output schema is a strict subset of the planned v2 schema, so the migration adds fields without breaking existing consumers.
