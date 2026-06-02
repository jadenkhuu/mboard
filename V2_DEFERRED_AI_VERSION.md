# mboard — v2 Deferred: AI-Enhanced Version

This is a hand-off note describing the **v2 direction** for mboard that has been intentionally deferred. v1 is being built first as an algorithm-only hosted webapp.

---

## Context

mboard is a moodboard generator. The user drops in a handful of images (PNG/JPG) plus an optional short brief, and gets a structured output that can be fed directly to a design AI (Claude / Claude design / Gemini / OpenDesign etc.) to generate website mockups.

The output's primary consumer is an **AI**, not a human. The goal is to simplify the process of gathering brand assets, color palettes, typography cues, design style, and brand identity into one AI-readable package.

---

## v1 (current build) — Algorithm-only hosted webapp

- Hosted webapp, runs in the browser
- No AI API calls — pure algorithm
- Free to host, friends can try it
- Likely pure client-side (Canvas/WASM image processing, no backend)
- Outputs: color palette (hex codes), source images, user's brief, basic image metadata

**What v1 can do well:**

- Extract exact color palette (k-means / median-cut on pixel data) — this is the one thing AIs are bad at, so it's high value
- Package images + palette + brief into a clean folder/zip the user can hand to a design AI
- Basic algorithmic image stats (brightness, contrast, dominant hue per image)

**What v1 cannot do:**

- Per-image semantic descriptions ("moody product photography, premium feel")
- Overall mood / vibe synthesis
- Style tag inference (brutalist, minimal, editorial, etc.)
- Typography suggestions matching the vibe

The downstream design AI handles all of the semantic stuff itself — it's multimodal, it can look at the images and read the brief. mboard's job in v1 is to do the **deterministic** heavy lifting and package everything cleanly.

---

## v2 (deferred) — Local app with vision AI

The natural next step is to add a vision LLM into the pipeline so mboard can pre-compute the semantic layer instead of leaving it entirely to the downstream AI.

### Why v2 is useful

Even though downstream design AIs are multimodal, having mboard pre-synthesize the vibe means:

1. The output is self-describing — opening `moodboard.md` in a text editor tells you what the moodboard "is" without needing to look at the images.
2. The downstream AI gets a clear distilled prompt to work from, reducing prompt drift across runs.
3. You can hand the output to non-multimodal tools or text-only contexts (e.g., a markdown brief for a developer / designer).

### Form factor

Likely a local desktop app (Tauri preferred over Electron for size) OR a local web app run via `npm dev`. The reason for going local: API keys need to live somewhere safe and per-user. Hosting it publicly would mean either burning the user's budget on strangers or adding auth + billing, both of which break the "personal cheatsheet tool" spirit.

### Backend additions

- **Vision LLM call per image** (Claude Haiku, Gemini Flash, or similar cheap multimodal model)
- Prompt template that returns structured JSON: `{description, style_tags, mood_keywords, dominant_subject}`
- Synthesizer call that takes all per-image results + user's brief and produces overall `{vibe, brand_keywords, typography_suggestions, design_style_tags}`
- Cost: roughly $0.01–0.05 per moodboard generation
- Time: a few seconds (parallelize the per-image calls)

### What changes in the output

The `moodboard.md` / `moodboard.json` gains:

- Per-image semantic block: AI-generated description, style tags, mood
- Top-level synthesis: overall vibe, brand keywords, suggested typography directions, design style classification
- The structured palette + image references from v1 stay exactly as they are

### Migration path

v1's output schema should be a **subset** of v2's output schema. That way an AI consumer that knows how to read v2 output can also read v1 output — the v2-only fields just won't be present. Design v1's JSON schema with this in mind: use clear optional fields, don't break the structure when adding the semantic layer later.

---

## How to pick this back up

When ready to build v2:

1. Re-read this file.
2. Look at the v1 codebase in `/home/jaden/code/claude/mboard` to understand the existing structure.
3. Decide form factor: desktop (Tauri) vs local web app. Tauri if you want native feel; local web app if you want to share the codebase with v1.
4. Add API key management (env var or settings UI, never committed).
5. Add the vision LLM client + prompt templates.
6. Extend the output schema with the semantic fields described above.
7. Keep v1's algorithmic palette extraction — it's still the most precise way to get hex codes.

There's also a corresponding entry in Claude's memory system (`project_mboard.md`) that points at this file.
