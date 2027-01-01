# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm run dev` — Astro dev server (HMR)
- `npm run build` — static production build to `dist/`
- `npm run preview` — serve the built site locally
- `npm run typecheck` — `astro check` (TS + `.astro` type checking; run this to validate, there is no separate test suite)

There is no linter, test runner, or CI config in the repo. `npm run typecheck` is the only verification gate. Don't run it while `npm run dev` is up: both write `node_modules/.vite`, and the dev server then fails to load the 3D scene until restarted.

## Stack & conventions

- **Astro 6**, static output (`output: 'static'`), TypeScript `strict` (extends `astro/tsconfigs/strict`).
- Import alias: **`@/*` → `./src/*`** (e.g. `import { who } from '@/content'`). Use it everywhere instead of relative paths.
- CSS is minified with **lightningcss**, images via **sharp**; `@astrojs/sitemap` generates the sitemap. `site` is `https://yonathan-raviv.dev`.
- The whole site is a **single page** (`src/pages/index.astro`) — there is no router. A blog is planned (see `TASKS.md`) but not built.

## Architecture

### Content / presentation split
All copy and structured data live in `src/content/*.ts` and are re-exported from `src/content/index.ts`; shared shapes are in `src/content/_types.ts`. Section components (`src/components/*.astro`) import their data from `@/content` and contain **only markup + scoped styles** — never hardcode copy in a component. To change text, projects, roles, skills, socials, or SEO, edit the content file, not the component.

### The HeroScene rig system (the core of this project)
A single persistent full-viewport Three.js canvas (`#stage`) travels through every section as the user scrolls — the same 3D "mask" model repositions, rescales, relights, and rotates per section, then swaps to a katana in `How` that descends and embeds in `Contact`.

- `src/components/HeroScene/index.astro` — mounts `#stage` and **lazy-loads** the scene: it only dynamic-imports `HeroScene.ts` when the stage scrolls into view, and **not at all** under `prefers-reduced-motion`. Three.js code-splits into its own chunk this way.
- `src/components/HeroScene/HeroScene.ts` — owns all Three.js setup (lights, GLB loading via tree-shaken `GLTFLoader` + `MeshoptDecoder`) and the single per-frame `animate()` loop. It does **not** define poses.
- `src/components/HeroScene/scene/rigs/<section>.ts` — each section's mask pose and lighting as `SectionRig` (`start`, optional `end`, `holdStart`, `arriveAt`, `transitionOut`, `via` for arcs between sections), with **separate desktop and mobile variants**. Every knob is documented on `Rig` in `types.ts`. Tune visuals here.
- `src/components/HeroScene/scene/turn.ts` — the mask's rotation: one continuous turn to the viewer's right, straight when leaving Hero and straight again before Where. Don't add per-section yaw, pitch or roll changes; mask sections use `faceLens()` for pitch.
- `src/components/HeroScene/scene/katana.ts` — the katana's model prep and its whole scroll choreography (enter → travel → lean, draw back, strike). Its pose is a pure function of scroll; only the impact runs on time. Stage it with `KATANA_DESKTOP` / `KATANA_MOBILE`.
- `src/components/HeroScene/scene/environment.ts` — procedural studio softboxes used as `scene.environment`. Both models are metal, so this does most of the lighting work.
- `src/components/HeroScene/scene/mask-material.ts` — the mask's cyberpunk layer: neon in the cracks (`neon` in the rigs) and the hologram scan front that builds it in the opening.
- `src/components/HeroScene/scene/post.ts` — MSAA + bloom + glitch (tearing + RGB split) + tone mapping on a transparent canvas; trigger bursts with `glitch()` in `HeroScene.ts`. `embers.ts`, `sparks.ts`, `glow.ts` are the particle and halo effects.
- `src/components/HeroScene/scene/layout.ts` — cached section offsets and the sticky release point (`anchor`), re-measured only when the page resizes. `PLANT_LINE` is where the blade meets the Contact cards.
- `src/components/HeroScene/scene/rigs/index.ts` — assembles `SECTION_RIGS_DESKTOP` / `SECTION_RIGS_MOBILE` keyed by `SectionKey`.
- `src/components/HeroScene/scene/section-probe.ts` — reads scroll position, finds the active section, computes within-section progress (`start`→`end`) and the cross-section blend, and returns the **target** `Rig`.
- `src/components/HeroScene/scene/rig-math.ts` — `lerpRig` / `cloneRig`.
- `src/components/HeroScene/scene/types.ts` — `Rig` / `SectionRig` interfaces, model URLs, and `SECTION_KEYS`.

Each frame, `HeroScene.ts` damps the current rig toward the probe's target rig (`RIG_FOLLOW`; use `damp` from `scene/easing.ts`, never a fixed per-frame lerp), then applies it to the mask and lights. Beam positions are offsets from the current subject. The mask → katana swap happens while the opaque Where section covers the canvas, so Where must stay opaque and at least one viewport tall; rendering pauses while it is covered. In Contact the sticky canvas releases at `anchor` and scrolls with the page.

Gotcha: three.js lights can't be limited to one mesh with `layers`; a light outside the camera's layers is never rendered at all.

> **Critical coupling:** `SECTION_KEYS` in `types.ts`, the keys in `rigs/index.ts`, and the DOM `id`s on each `<section>` (and the order in `index.astro`) must all stay in sync — the probe does `document.getElementById(key)`. Adding/renaming/reordering a section means updating all of these plus adding desktop+mobile rig files.

### Guides (`/guides`)
Visual one-pagers built on one format: each idea shown **without** it, then **with** it. `draft: true` hides a guide in production; the nav link appears once one is published.
- `src/content/guides/<slug>.yaml` — all copy. `kind: glossary` items need a `diagram`; `kind: prompts` items highlight phrases with `**…**`. The schema in `content.config.ts` caps text lengths so slides fit.
- `src/components/guides/diagrams.ts` — one `draw(id, t, on)` per diagram, used for both the looping page animation and the slide still (`STILL`). A new term needs an entry in `DIAGRAM_IDS`, `STILL` and `draw`.
- `kind: scenes` (`game-look`) — for people building games with AI: each term starts from the `problem` they see, then the word, then a prompt that works for any game (problem, word, limits). A sticky live WebGL stage sits beside a scrolling list; the divider follows the pointer. `SceneFinder.astro` + `src/lib/scene-search.ts` turn a plain-language problem into a term; add `keywords` for words people would type. `SceneGuide.astro` is the markup, `src/lib/scene-stage.ts` the interaction, `src/lib/scene-renderer.ts` the WebGL, `scenes.frag` all the scenes in one shader (compiled once per term via `#define`s in `scenes.ts`).
- `src/components/guides/GuideSlides.astro` — the 4:5 slides, rendered at the dev-only route `/guides/<slug>/slides`.
- `npm run guides:export <slug>` — writes PNGs + PDF to the git-ignored `exports/guides/<slug>/`; fails if text overflows a slide.

### Client-side behavior
`src/layouts/Base.astro` wraps the page and mounts four vanilla-TS modules from `src/lib/` on every load:
- `smooth-scroll.ts` — Lenis smooth scrolling + anchor interception (no section snapping).
- `reveal.ts` — word-splitting, scramble-on-hover text, IntersectionObserver scroll reveals, and the Who-section cursor "spotlight" (`data-quote-reveal` exposes `--qx`/`--qy`).
- `cursor.ts` — custom dot + trailing ring cursor; the ring grows on hover targets and switches to a large "reveal" ring over `[data-cursor="reveal"]`. **Only active under `(hover: hover) and (pointer: fine)`** and disabled for reduced motion.
- `active-nav.ts` — scroll-spy highlighting the current section's nav link.

`prefers-reduced-motion` is respected throughout: the 3D scene never loads, cursor effects are off, and reveal animations snap straight to their visible state.

### Styles & assets
- `src/styles/tokens.css` — design tokens / CSS custom properties (e.g. `--accent`, read by `HeroScene.ts` to color lights). `fonts.css` and `global.css` hold the rest.
- 3D models live in `public/models/` (`hero.compressed.glb`, `cyberpunk_katana.glb`); referenced by the `*_URL` constants in `types.ts`.
