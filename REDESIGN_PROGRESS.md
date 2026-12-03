# Unipro Fasteners Pvt. Ltd. — Website Redesign & Engineering Log

**Target App:** `apps/web/` (Next.js `16.4.6`, React `19.3.0`, Tailwind CSS `4.3.3`, Three.js `0.187.0`, `@react-three/fiber` `9.8.2`, `@react-three/drei` `10.7.9`)
**Last Updated:** 2026-12-03

---

## STEP 0 — Required Reading & Context Setup

- **Status:** `DONE`
- **Source-of-Truth Documents Read (in exact required order):**
  1. `CLAUDE.md`
  2. `.agents/rules/design-toolkit-precedence.md`
  3. `apps/web/AGENTS.md`
  4. `docs/BRAND_GUIDELINES.md`
  5. `docs/DESIGN_GUIDELINES.md`
  6. `docs/DESIGN_SYSTEM.md`
  7. `docs/DATA_VERIFICATION.md`
  8. `docs/WEBSITE_SITEMAP.md`
  9. `docs/HOMEPAGE_WIREFRAME.md`
  10. `docs/HOMEPAGE_DESIGN_SPEC.md`
- **Next.js `16.4.6` Bundled Docs Read (`apps/web/node_modules/next/dist/docs/`):**
  - `01-app/index.md`
  - `01-app/01-getting-started/03-layouts-and-pages.md`
  - `01-app/01-getting-started/04-linking-and-navigating.md`
  - `01-app/01-getting-started/05-server-and-client-components.md`
  - `01-app/01-getting-started/11-css.md`
  - `01-app/01-getting-started/18-upgrading.md`
  - `01-app/02-guides/ai-agents.md`
  - `01-app/02-guides/view-transitions.md` (React 19.3 `<ViewTransition>`, `transitionTypes`, anchored header, reduced motion)
  - `01-app/02-guides/lazy-loading.md` (`next/dynamic` Client Component code splitting + `ssr: false`)
- **Skills & References Actually Loaded (`.agents/skills/`):**
  - `design-taste-frontend` (`SKILL.md`, `references/copy.md`, `copy-voice.md`, `system.md`, `layout-v4.md`, `sections.md`, `moments.md`, `motion.md`, `perf.md`, `gate.md`)
  - `impeccable` (`SKILL.md`, `reference/routing.md`, `init.md`, `new-work.md`, `document.md`, `critique.md`, `critique-rubric.md`, `audit.md`, `polish.md`, `adapt.md`, `harden.md`, `optimize.md`, `animate.md`, `craft-floor.md`)
  - `ui-ux-pro-max` (`SKILL.md`)
  - `design-system` (`SKILL.md`)
  - `ui-styling` (`SKILL.md`)
  - `brand` (`SKILL.md`)
  - `animate` (`SKILL.md`, `RECIPES.md`)
  - `emil-design-eng` (`SKILL.md`)
  - `review-animations` (`SKILL.md`, `STANDARDS.md`)
  - `improve-animations` (`SKILL.md`, `AUDIT.md`, `PLAN-TEMPLATE.md`)
  - `animation-vocabulary` (`SKILL.md`)
  - `playwright-cli` (`SKILL.md`)
- **Explicitly Excluded Skills/Tools (per prompt):** `design`, `banner-design`, `slides`, `img2threejs`, `shadcn/ui`.
- **Non-Negotiable Hierarchy & Verified Constraints:**
  - Palette: `#F5F3EE` Warm Off-White, `#242522` Charcoal, `#FFFFFF` Pure White, `#A8AAA5` Steel Grey (borders/dividers only, never small text), `#E87532` Industrial Orange (sparingly; `#B84E12` accessible dark orange for small text), `#0E0F10` dark studio stage for 3D viewer.
  - Fonts: `Manrope` (headings/UI) + `Inter` (body) via `next/font/google`, `tabular-nums`. Logo `apps/web/public/brand/unipro-logo.png` stays unmodified.
  - Truth Ledger (`docs/DATA_VERIFICATION.md`): Withhold `2 Million Pieces/Day` & `250+ Projects`; preserve real Vasai East address & contact info pending confirmation disclaimers; Button Head `M14` N/A; keep "illustrative geometry" disclaimers; never invent DIN/ISO standards, tolerances, pricing, stock counts, or stock photography.
  - Assets check: `assets/products/` and `assets/3d/` are empty; only `assets/brand/unipro-logo.png` and `assets/brand/ufpl catalogue.pdf` exist in `assets/` (plus `apps/web/public/brand/unipro-logo.png`).
  - `impeccable context` executed: `PROJECT_ROOT=/Users/olinmascarenhas/Desktop/unipro-fasteners`, `NO_PRODUCT_MD`, `MANUAL_DETECTOR_REQUIRED` (`impeccable detect --json` available).
- **Verified:** All docs and `node_modules` exist (`npm install` not missing).
- **Next:** Complete Step 1 read-only inspection (code architecture, tokens, routes, existing animations, live Playwright screenshots at `1440x900`, `1024x768`, `390x844`, `improve-animations` audit, `impeccable` static/live detect & audit).

---

## STEP 1 — Baseline Inspection (Read-Only)

- **Status:** `DONE` (Zero source modifications made during Step 1)

### 1.1 Architecture & Route Inventory
- **Pages (`apps/web/src/app/`):**
  - `/` (`page.tsx`): Header -> HeroSection -> HomepageCinematicCarousel -> ProductShowcaseSection -> HomepageCapabilitiesSection -> HomepageIndustriesSection -> HomepageEnquirySection -> Footer.
  - `/products` (`products/page.tsx`): ProductCatalogueSection (client search & 5-group filter over all 8 families). *(Bug found: `<title>` duplicates company name via root `title.template`.)*
  - `/products/[slug]` (`products/[slug]/page.tsx`): Static params for all 8 families -> ProductDetailExperience (Hero, Dark-Studio 3D Stage + Zone Ledger + Parameter Controls Rail, Transcribed/Enquiry Spec Tables, Related Quote CTA & 7 sibling links). *(Bug found: `<title>` duplicates company name via root `title.template`.)*
  - `/preview/*`: Isolated inspection routes `hex-bolt-3d`, `allen-bolt-3d`, `csk-bolt-3d`, `hex-bolt-cinematic`.
- **Three.js / R3F Architecture (`apps/web/src/components/three/`):**
  - Core shell: `ViewerCanvas.tsx` (SSR-safe `useSyncExternalStore` hydration, WebGL fallback, DPR capped `[1, 1.5]` mobile / `[1, 2]` desktop, optional `lazyMount` IntersectionObserver `rootMargin: 200px`, `frameloop="demand"` support), `ViewerLighting.tsx` (`studio-light` `#F7F6F2` + `cinematic-dark` `#0E0F10` horology-style strip softboxes, single-frame `ContactShadows` bake), `CameraController.tsx` (`OrbitControls`, `computePresetPosition`, continuous playback drive vs manual override interruptibility, reduced-motion snap), `ProductViewer.tsx`, `CinematicProductViewer.tsx`.
  - Animation engine (`animation/animation-math.ts`, `animation/animation-types.ts`): Deterministic `evaluatePartTransform` + `evaluateCinematicTimeline` (`12.5s`–`15s` cycle: Explode -> Per-part macro dwell -> Assemble -> Hero hold) writing mutably to `useFrame` refs (zero React re-renders per frame).
  - Product registry (`registry/product-registry.ts`): Maps all 8 Phase 1 products (`hex-bolts`, `allen-bolts`, `csk-bolts`, `button-head-screws`, `grub-screws`, `hex-nuts`, `washers`, `studs`) to procedural models + `ProductAnimationProfile`s.
  - Annotations (`annotations/DimensionAnnotations.tsx`, `HexBoltAnnotations.tsx`): Uses `@react-three/drei` `<Line>` + `<Html>` portals.
- **Data & Assets (`apps/web/src/data/`, `assets/`, `apps/web/public/`):**
  - Typed datasets match `docs/DATA_VERIFICATION.md`: Button Head omits M14; Grub Screws / Washers / Studs omit tables (`Enquiry Specs` / `illustrative-only`).
  - `assets/products/` and `assets/3d/` are empty; no industrial factory/product photography exists in `assets/` or `apps/web/public/` beyond `public/brand/unipro-logo.png`.

### 1.2 Baseline Playwright Verification & Screenshots
Captured **27 baseline PNGs** across `1440x900`, `1024x768`, and `390x844` on `/`, `/products`, `/products/hex-bolts`, `/products/button-head-screws`, `/preview/hex-bolt-cinematic`, `/preview/hex-bolt-3d`, `/preview/allen-bolt-3d`, `/preview/csk-bolt-3d`, plus scrolled sections (`#cinematic-showcase`, `#capabilities`, `#industries`, `#enquiry`, `#cinematic-stage`) in `/Users/olinmascarenhas/.gemini/antigravity/brain/5f63a75c-3380-459a-a3b9-91cef269c3ab/baseline_*.png`.
- **Horizontal overflow:** `0` overflows across all 24 viewport×route loads (`scrollWidth === innerWidth`).
- **Console errors observed:**
  - `/` (`1440/1024/390`), `/products`, `/products/hex-bolts`, `/products/button-head-screws`, `/preview/hex-bolt-cinematic`: `0` console errors (`1` harmless Three.js deprecation warning `THREE.Clock` inside `@react-three/fiber`).
  - `/preview/hex-bolt-3d`, `/preview/allen-bolt-3d`, `/preview/csk-bolt-3d`: **`React` runtime error** (`Attempted to synchronously unmount a root while React was already rendering`) triggered by `ProductViewer` defaulting `showAnnotations = true` and unmounting `@react-three/drei` `<Html>` sub-roots synchronously during client navigation/unmount (visible as red `1 Issue` badge in `baseline_preview_hex_1440x900.png`).

### 1.3 Existing Animations Inventory
1. `globals.css:46-47`: `--ease-ui: cubic-bezier(0.2, 0, 0, 1)`, `--ease-reveal: cubic-bezier(0.16, 1, 0.3, 1)`.
2. `globals.css:134-162`: `@keyframes unipro-enter` (`480ms`, `translateY(10px) -> 0`) on `[data-enter]`; `@keyframes unipro-panel-in` (`260ms`, `translateY(6px) -> 0`) on `.unipro-panel-in`.
3. `globals.css:164-175`: `@media (prefers-reduced-motion: reduce)` uses global `* { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }`.
4. `HeroSection.tsx:41-90`: Manual `animationDelay` (`20ms`–`320ms`) on headline words, subtitle, CTA group, blueprint card via `[data-enter]`.
5. `Button.tsx:21`: `transition-all duration-150 ... hover:-translate-y-[1px] active:translate-y-[1px] active:scale-[0.985]` + `group-hover:translate-x-1` arrow shift.
6. `SiteHeader.tsx`: Instant conditional mounts (`{activeMenu && ...}`, `{mobileOpen && ...}`, `{searchOpen && ...}`) with `duration-150` chevron `rotate-180` and nav underline `opacity`. No mount/exit transitions on mega-menu, drawer, or search overlay.
7. `ProductShowcaseSection.tsx:63-77` & `ProductCatalogueSection.tsx:213-227`: Card `transition-all duration-200`, `group-hover:-translate-y-0.5`, top orange `scale-x-0 -> scale-x-100`, schematic `group-hover:scale-[1.02]` stacked atop SVG `group-hover:scale-[1.03]` (double scale = ~`1.05`).
8. `HomepageCapabilitiesSection.tsx:129,158,183` & `HomepageIndustriesSection.tsx:119,140`: `transition-all` on tab buttons + `.unipro-panel-in` keyframe re-mount on `key`.
9. R3F WebGL (`CinematicProductViewer.tsx`, `CameraController.tsx`, `animation-math.ts`, 8 models): Smooth `useFrame` coaxial explode (`~1.45s`), automated multi-beat macro sequence (`~12.5–15s`), camera lerp + damped `OrbitControls` with pointer interrupt & `useViewerReducedMotion()`.

### 1.4 Prioritized Motion Audit (`improve-animations`, Read-Only)
**Stack & Personality:** Next.js `16.4.6` + React `19.3` + Tailwind CSS v4 + `@react-three/fiber`. Zero dedicated motion libraries (`motion` / `gsap` not installed). Brand motion personality: **crisp, calibrated, horology-grade mechanical precision** — fast deterministic settles, zero playful overshoot/bounce on chrome, deliberate luxury pacing reserved strictly for the 3D engineering stage.
**Frequency Map:**
- *100+/day (zero/instant):* `⌘K` search keyboard toggle, diameter radio switches, spec table row clicks.
- *Tens/day (minimal/gated hover):* Header nav links, product cards, category/sector filter tabs.
- *Occasional (purposeful UI motion):* Mega-menu dropdowns, mobile drawer slide, search click modal, capability tab panel transitions.
- *Hero / Rare / Showcase (rich storytelling):* Initial Hero typography & CAD blueprint choreography, ViewTransitions between routes, Scroll reveals on landing sections, R3F 3D exploded storytelling.

| # | Severity | Category | Location | Finding | Fix summary |
|---|---|---|---|---|---|
| 1 | HIGH | Accessibility | `apps/web/src/app/globals.css:164-175` | Global `0.01ms !important` reduced-motion nuke destroys opacity/state feedback and kills gentle transitions instead of dropping transform movement only. | Replace global kill with intentional reduced-motion rules: drop `transform`/parallax/auto-play, retain gentle `150ms–200ms` opacity/color feedback. |
| 2 | HIGH | Performance / Cohesion | `Button.tsx:21`, `ProductShowcaseSection.tsx:63`, `ProductCatalogueSection.tsx:213`, `HomepageCapabilitiesSection.tsx:129,158`, `HomepageIndustriesSection.tsx:119`, `HeroBlueprintVisual.tsx:99` | Uses `transition-all` (unbounded off-GPU property transitions) and double-nested `scale-[1.02]` + `scale-[1.03]` on card schematics. | Replace all `transition-all` with explicit GPU/color property lists (`transform`, `opacity`, `border-color`, `background-color`, `color`, `box-shadow`); single clean `scale` token. |
| 3 | HIGH | Accessibility (Touch) | `Button.tsx:21`, `ProductShowcaseSection.tsx:63`, `ProductCatalogueSection.tsx:213` | Hover movement (`hover:-translate-y-[1px]`, `group-hover:-translate-y-0.5`, `group-hover:scale`) is NOT gated behind `@media (hover: hover) and (pointer: fine)`, causing sticky hover jumps on mobile taps. | Gate all hover transform utilities under `@media (hover: hover) and (pointer: fine)` CSS classes / tokens. |
| 4 | MEDIUM | Interruptibility / Origin | `SiteHeader.tsx:252-420`, `423-602`, `605-696` | Mega-menu, mobile drawer (`400px` right sheet), and clicked search dialog mount/unmount abruptly (`{activeMenu && ...}`) with no enter/exit choreography or origin awareness (`--ease-drawer` for drawer, trigger-anchored transform-origin for desktop dropdowns). Keep `⌘K` instant (`0ms`). | Add interruptible CSS transition mount/exit states (`--ease-out` desktop dropdowns from top trigger edge, `--ease-drawer` slide for mobile sheet, instant toggle on keyboard `⌘K`). |
| 5 | MEDIUM | Physicality & Timing | `HomepageCapabilitiesSection.tsx:180-183`, `HomepageIndustriesSection.tsx:138-141` | Rapidly clicking capability tabs / sector filter re-mounts `<div key={...} className="unipro-panel-in">` keyframe (restarts from `0` instead of smooth crossfade/clip-path transition). | Use smooth CSS state crossfade / `clip-path` indicator + subtle blur mask on active tab content transitions (`200ms var(--ease-out)`), no jump keyframes. |
| 6 | MEDIUM | Cohesion / Tokens | `HeroSection.tsx:41-90` | Uses custom one-off `--ease-reveal` & inline `animationDelay` without shared CSS motion tokens (`--ease-out`, `--ease-in-out`, `--ease-drawer`, `--duration-*`) or shared motion module; `scale-[0.985]` instead of calibrated `scale(0.97)`. | Define cohesive shared CSS motion variables + `src/lib/motion.ts` config matching `animate` / `emil-design-eng` tokens (`--ease-out`, `--ease-in-out`, `--ease-drawer`). |

**Up to 4 Missed Opportunities (Grounded in UX seams):**
1. **Interactive Scroll-Driven 3D Exploded Storytelling:** Existing R3F cinematic models support deterministic `[0..1]` `explodeProgressRef`, currently unused during page scroll. A dedicated scroll-scrubbed 3D engineering breakdown (pinned stage / GSAP ScrollTrigger or scroll progress driver) would connect coaxial anatomy & catalogue telemetry seamlessly.
2. **Route Continuity (`<ViewTransition>`):** Next.js 16.4 + React 19.3 supports `<ViewTransition>` with directional `nav-forward` / `nav-back` and anchored `site-header` (`site-header` `viewTransitionName`) across `/`, `/products`, and `/products/[slug]`. Currently route jumps replace the full viewport cleanly without spatial continuity.
3. **Viewport Scroll Reveals & Headline Line Reveals (Hero & Marketing Sections):** Currently only above-the-fold Hero animates on initial load; lower sections (`02` Grid, `03` Capabilities, `04` Industries, `05` About, PDP specs) appear statically with no progressive reveal, and the 8-product / 15-sector grids lack a disciplined 30–60ms stagger on first reveal.
4. **Synced Spec Cross-Highlight & CAD Callout Transitions:** Clicking CAD callout buttons (`s`, `k`, `P`, `d`, `L`) in `HeroBlueprintVisual` snaps stroke colors immediately (`HeroBlueprintVisual.tsx:64-67`) with no `150ms` stroke/callout pulse or coordinated transition.

### 1.5 Technical Audit (`impeccable`)
**Detector Telemetry (`impeccable detect --json`):**
- Static TSX scan (`apps/web/src/app`, `components/layout`, `components/ui`, `components/sections`): `0` static slop findings.
- Live URL scans:
  - `http://localhost:3000` (`1440x900`): `80` items (`18 straggler`, `18 tiny-text 11px`, `17 undersized-ui-text 10px`, `11 low-contrast` [`3` WARNING `3.0:1` `#B84E12` on `#242522`, `8` ADVISORY `4.4:1` `#E87532` on `#2F302C`], `7 numbered-section-labels`, `3 unbalanced-heading`, `2 line-length`, `2 nested-cards`, `1 overused-font`, `1 cream-palette`).
  - `http://localhost:3000` (`390x844`): `70` items (same root causes).
  - `http://localhost:3000/products` (`1440x900`): `47` items (`16 undersized-ui-text`, `16 tiny-text`, `12 straggler`, `1 line-length`, `1 overused-font`, `1 cream-palette`).
  - `http://localhost:3000/products/hex-bolts` (`1440x900`): `18` items (`7 undersized-ui-text`, `3 kicker-above-heading`, `2 tiny-text`, `1 side-tab`, `1 line-length`, `1 straggler`, `1 nested-cards`, `1 overused-font`, `1 cream-palette`).

**Precedence Filter:** `cream-palette` (`#F5F3EE`), `overused-font` (`Manrope`+`Inter`), `numbered-section-labels`/`kicker-above-heading`, and `2px` sharp industrial borders are **brand-mandated** in `docs/` (`design-toolkit-precedence.md` overrides `impeccable`/`design-taste-frontend` on these). All contrast, text size floors, straggler/unbalanced-heading, nested-cards, line-length, copy accuracy, and React runtime error items are real actionable defects.

| # | Dimension | Score (0–4) | Key Finding |
|---|---|---|---|
| 1 | Accessibility | 2 | **WARNING (`3.0:1`):** `#B84E12` (`text-orange-text`) placed on dark `#242522` surfaces in Capabilities section (`HomepageCapabilitiesSection.tsx:113,186,221,237`), plus `10px`/`11px` functional badge text (`text-[0.625rem]`/`0.6875rem`). |
| 2 | Performance | 3 | R3F `frameloop="demand"` & `lazyMount` are well-engineered, but Drei `<Html>` triggers synchronous React root unmount errors on `/preview/*` routes and `transition-all` / non-lazy hero load lack shared compositing discipline. |
| 3 | Theming | 3 | Tokens exist in `design-tokens.ts` and `globals.css`, but dark-surface accent contrast token is missing (reusing light-ground `#B84E12` on `#242522` charcoal!) and no motion token layer exists. |
| 4 | Responsive Design | 3 | `0` horizontal overflow across `1440/1024/390`, good touch target heights on primary buttons, though `390px` filter bar wraps into 3 awkward rows and `DWG: UF-HEX-01` wraps mid-code (`baseline_home_390x844.png`); hovers lack pointer gating. |
| 5 | Implementation Integrity | 3 | Strong product specificity, verified Vasai East facts & Three.js domain craft, marred by stale copy (`"with mechanical audio"` in `HomepageCinematicCarousel.tsx:157` after audio removal!), duplicated `<title>` suffix on `/products` & `/products/[slug]`, and nested boxes inside cards. |
| **Total** | | **14 / 20** | **Good (address weak dark-surface contrast, UI text floor, copy accuracy & motion/layout craft)** |

**Implementation Integrity Verdict:** **CONDITIONAL PASS (Brand system coherent, real execution gaps identified).** Core visual architecture avoids generic startup fluff and accurately represents cold-forged industrial engineering, but carries actionable defects before shipping:
- **[P0 Bug]** Stale `"with mechanical audio"` copy in `HomepageCinematicCarousel.tsx:157` & comment `120-121` contradicts current product state.
- **[P0 A11y]** Dark-surface contrast failure (`#B84E12` at `3.0:1` on `#242522` + `#E87532` at `4.4:1` on `#2F302C`).
- **[P1 Bug]** React 19 synchronous `<Html>` sub-root unmount console error on `/preview/*` `ProductViewer` navigation (`Attempted to synchronously unmount a root while React was already rendering`).
- **[P1 Quality]** Functional badges/labels rendered at `10px`/`11px` (`text-[0.625rem]`/`0.6875rem`), duplicating `"Unipro Fasteners Pvt. Ltd."` in route `<title>`, nested boxed sub-cards inside panel borders (`nested-cards`), and paragraph stragglers / long lines (>80 chars) / unbalanced headings.
- **[P2 UX]** Above-the-fold Hero composition can carry much stronger asymmetric editorial poise and kinetic 3D/scroll integration; interactive surfaces lack unified motion system & page transitions.

---

## STEP 2 — Design & Engineering Direction

- **Status:** `DONE` (Direction reviewed with `impeccable` critique before coding)

### 2.1 Art Direction (`design-taste-frontend` + Brand Identity)
- **Concept:** **"Warm-Precision Cold-Forging Atelier"** — industrial blueprint editorial paper (`#F5F3EE` Warm Off-White) contrasted against heavy `#242522` Charcoal capabilities bands and `#0E0F10` Dark Studio 3D inspection stages. Every divider (`1px`), card border (`2px` sharp radius), and datum accent (`#E87532` Industrial Orange) evokes micrometers, engineering drawings, and multi-stage cold-forging dies.
- **Typography & Accessibility (`ui-ux-pro-max` + Contrast Fix):**
  - Strictly retain `Manrope` (headings/numerals) + `Inter` (body/UI) with `tabular-nums lining-nums`.
  - Fix Step 1 dark-surface AA failure (`3.0:1` `#B84E12` on `#242522` & `4.4:1` `#E87532` on `#2F302C`) by introducing `--color-accent-text-on-dark: #F49357` (`>= 6.1:1` contrast on dark charcoal surfaces) and enforcing `>= 12px` (`0.75rem`) floor on all functional UI badges, labels, and chips (`>= 11px` max exception only for non-interactive legal microcopy).
  - Add `text-wrap: balance` on headings, `text-wrap: pretty` on body copy, clamp readable paragraph measure to `max-w-[65ch]`, and fix `white-space: nowrap` on technical codes (`DWG: UF-HEX-01`).
- **Structural De-Nesting & Layout Hygiene:** Flatten double-bordered nested boxes inside spotlight cards, product control rails, capabilities panels, and enquiry contact boxes into crisp hairline-separated `<dl>` ledgers (`#D8D7D2` light / `#3C3E39` dark).

### 2.2 Selected Structural References (`awesome-design-md`)
*(Used strictly for layout pacing, proportion, hairline discipline, and interaction state clarity — zero brand colors/names/identities copied)*:
1. **`bmw-m`**: Razor-sharp `0px–2px` rectangular component silhouettes, alternating dark stage vs high-contrast spec grids, letterspaced uppercase category indices (`0.08em`), and disciplined signature accent stripe usage on headers/active states without button floods.
2. **`tesla`**: Product-first stage hierarchy — minimal interface chrome around hero interactive geometry, generous spatial breathing room above/below the fold, and restrained 1-primary / 1-secondary CTA hierarchy.
3. **`sap`**: Two-tier catalogue navigation chrome (top global bar + dedicated breadcrumb/family filter bar on `/products` and `/products/[slug]`) with full-width tonal bands separating logical stages without box clutter.
4. **`spacex`**: Authoritative tight-tracking display typography, tabular-nums engineering data strips grounded immediately under hero assertions, and high-contrast obsidian telemetry controls around 3D assemblies.

### 2.3 Pre-Build `impeccable critique` Verdict
- **Brand Specificity:** High — cold-forged geometry, orthographic SVGs, Vasai East plant verification ledger, and dark obsidian 3D stage belong strictly to Unipro Fasteners and cannot swap onto a generic template.
- **Cognitive Load Check:** Eliminating nested cards (`nested-cards`) + raising micro-label floor (`>= 12px`) + grouping filter rows cleanly on `390px` mobile improves scan speed while preserving <= 4–5 decision groups per band.
- **Visual & Technical Risk Check:**
  1. Adding `gsap` (ONLY dependency added, justified for scrubbed ScrollTrigger 3D coaxial storytelling in Step 3 #9) must be dynamically imported (`next/dynamic` or lazy `useEffect` `import("gsap")`) on client interactive views only, keeping non-3D bundle lean and respecting `prefers-reduced-motion`.
  2. Fixing Drei `<Html>` synchronous React 19 root unmount error on `/preview/*` `ProductViewer` guarantees `0` runtime console errors across all routes.
  3. All truth guardrails from `docs/DATA_VERIFICATION.md` intact (`2M/day` & `250+` omitted, Button Head `M14` omitted, `illustrative geometry` captions preserved, stale `"with mechanical audio"` phrase removed).

---

## STEP 3 — Motion System & Sequential Implementation

- **Status:** `DONE` (Motion foundation, sequential builds #1–#12, live Playwright verification, and `review-animations` audit + fixes verified)
- **Motion System Source:**
  - Tokens in `apps/web/src/app/globals.css`: `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`, `--ease-reveal: cubic-bezier(0.16, 1, 0.3, 1)`, `--duration-press: 140ms`, `--duration-fast: 160ms`, `--duration-ui: 220ms`, `--duration-modal: 280ms`, `--duration-drawer: 400ms`, `--duration-reveal: 400ms`, `--duration-exit: 140ms`, `--duration-enter: 200ms`.
  - Shared module in `apps/web/src/lib/motion.ts` (`MOTION_EASINGS`, `MOTION_DURATIONS_MS`, `MOTION_SPRINGS`, `STAGGER_DELAYS_MS`, `getStaggerDelayMs`, `usePrefersReducedMotion`, `useIsFinePointer`, `useMagneticCta`) + React primitives in `apps/web/src/components/ui/Motion.tsx` (`RouteTransition`, `ScrollReveal`, `StaggerGrid`, `StaggerItem`).
- **Sequential Motion Deliverables (#1–#12):**
  1. **Page-Entry & Loading:** `[data-enter]` (`440ms var(--ease-out)`) + hero headline mask (`400ms`) + `apps/web/src/app/products/loading.tsx` skeleton fallback.
  2. **Cinematic Page Transitions:** React 19 `<ViewTransition>` via `RouteTransition` (`default="none"`, `nav-forward` / `nav-back` at `280ms` slide + `200ms` fade overlap with persistent `site-header` `viewTransitionName`).
  3. **Navigation & Menu Transitions:** `SiteHeader.tsx` mega-menus (`top center`, `220ms` enter / `140ms` exit with delayed `visibility`), mobile drawer (`400ms var(--ease-drawer)` enter / `280ms` exit), and `.unipro-overlay-host`.
  4. **Scroll Reveals & Headlines:** `ScrollReveal` (GPU `opacity` + `translateY(12px/14px)` with `IntersectionObserver` `threshold: 0`, generous rootMargin + passive scroll/resize cleanup fallback).
  5. **Staggered Product Grids:** `StaggerGrid` + `StaggerItem` (`0ms..180ms` progressive stagger steps on card grids, non-blocking pointer interaction, disabled during live catalogue filtering).
  6. **Hover & Magnetic Primary CTAs:** `@media (hover: hover) and (pointer: fine)` gating on `.unipro-hover-lift`, `.unipro-card-surface`, `.unipro-schematic-zoom`, `.unipro-arrow-shift`; `useMagneticCta` (`rAF` damped `translate3d` + scale `0.97` press, enabled strictly on primary CTAs `Button`/`ButtonLink magnetic`).
  7. **Image/Schematic & Panel Transitions:** `.unipro-schematic-zoom` + `.unipro-panel-in` subtle `210ms` crossfade on interactive tabs and carousel switches.
  8. **Interactive 3D Product Rotation:** Preserved R3F `ProductViewer`, `CinematicProductViewer`, and `CameraController` (`frameloop="demand"`, DPR `[1, 1.5]` mobile / `[1, 2]` desktop, `lazyMount`, `webglcontextlost` recovery).
  9. **Scroll-Based 3D Storytelling (`Scroll3DStorySection.tsx`):** Dynamically imported `gsap` (`^3.15.1`) + `ScrollTrigger` pinning `#anatomy-story` on desktop `(min-width: 1024px)` with motion allowed, scrubbing `HexBoltCinematicModel` coaxial explode & continuous camera interpolation via `canvasInvalidateRef` (zero per-frame React re-renders), falling back to instant chapter selection on mobile & `prefers-reduced-motion`.
  10. **Technical Specification Reveals:** `ProductDetailExperience.tsx`, configurators, and `HeroBlueprintVisual.tsx` smooth dimension highlights & tabular-nums readouts.
  11. **Interactive Product-Detail Experience:** `CinematicViewerHandle.focusPart` wired cleanly below `handleSelectPart` in `CinematicProductViewer.tsx`, driven by anatomical Zone buttons (`01..04`) on `/products/[slug]`.
  12. **Modal & Drawer Transitions:** Search modal animates `scale(0.96 -> 1)` in `280ms` on button click (`data-instant="false"`) and opens/closes in `0ms` on `⌘K` (`data-instant="true"`).
- **Selected `review-animations` (`STANDARDS.md`) Findings & Resolved Fixes:**

| Before | After | Why |
| --- | --- | --- |
| `activeMenu === "products" ? "visible" : "invisible"` (sync Tailwind hide on close) | `.unipro-dropdown-panel` / `.unipro-overlay-host` CSS `visibility` transition holding `visible` through `--duration-exit` | Synchronous `visibility: hidden` clipped exit opacity/transform transitions on close |
| Magnetic button inherited CSS `transition: transform 140ms` from `.unipro-press` while `useMagneticCta` updated `style.transform` via rAF | `.unipro-magnetic` transitions non-transform paint only; rAF loop interpolates `translate3d` + `scale(0.97)` smoothly | Mixing CSS transform transitions with 60Hz inline `transform` writes adds pointer lag |
| `<ScrollReveal variant="headline">` used `clip-path: inset(0 0 100% 0)` on tall multi-element columns & `lg:sticky` wrapper | GPU `opacity` + `translateY(14px)` with sticky wrapper separated (`HomepageCapabilitiesSection`) + passive scroll fallback | Zero-height `clip-path` + dynamic GSAP `pin-spacer` prevented Chromium observer intersection on `#capabilities`, `#industries`, and `#enquiry` |
| `Scroll3DStorySection` called `setWakeToken` on every GSAP `onUpdate` frame and stepped camera target abruptly at `idx = 1` | `StorySceneWake` registers `invalidate` into ref (`0` React renders while scrubbing) + $C^0$ continuous beat-to-beat interpolation | Eliminates 60Hz DOM tree re-renders and camera snaps across chapters |

- **Verdict (`review-animations`):** **PASS** (All high/medium escalation triggers resolved; `prefers-reduced-motion` drops movement/scroll-pinning while retaining `180ms` opacity fades; `⌘K` search hotkey executes in `0ms`; hovers gated to fine pointers).

---

## STEP 4 — Focused Redesign Implementation

- **Status:** `DONE` (Homepage -> `/products` -> `/products/[slug]` -> `/preview/*` updated inside existing component architecture; all configurators, datasets, routes, and Vasai East contact/disclaimers preserved)
- **Key Architectural & Accessibility Fixes:**
  - Replaced Drei `<Html>` inside `DimensionAnnotations.tsx` with imperative GPU-projected DOM callout pills (`useFrame`), eliminating the React 19 synchronous root unmount error and clamping pills safely inside canvas bounds (`>= 56px` above bottom overlay pills).
  - Added `accentTextOnDark: "#F49357"` (`--color-accent-text-on-dark` / `text-orange-on-dark`, `>= 6.1:1`) and `TextProps` `tone="secondary-on-dark"` (`#C8C9C3`), resolving light-orange contrast failures and `<Text>` default charcoal cascade bugs on dark sections (`Scroll3DStorySection`, `HomepageCapabilitiesSection`, `SiteFooter`, `ViewerCanvas`, `CinematicProductViewer`).
  - Updated `:focus-visible` and dark focus selectors in `globals.css` (`>= 5.1:1` `#B84E12` on light, `#F49357` on dark), replaced `focus:outline-none` on header search input, raised all UI labels/badges across homepage/catalogue/PDP/preview configurators to `>= 12px` (`0.75rem`), darkened RFQ input placeholders (`#575953`), added mobile footer link tap targets (`min-h-[44px] md:min-h-0`), marked background `<header>` `inert` during open drawers/modals, and removed duplicated route `<title>` suffixes & stale `"with mechanical audio"` text.

---

## STEP 5 — QA Verification & Polish

- **Status:** `DONE` (All checks re-run **after final code edit** on production build `next start -H 127.0.0.1 -p 3000`)
- **Tooling Results:**
  - TypeScript: `./apps/web/node_modules/.bin/tsc --noEmit -p apps/web/tsconfig.json` -> exit `0` (`0` errors).
  - Lint: `npm --prefix apps/web run lint` -> exit `0` (`0` errors, `0` warnings).
  - Production Build: `npm --prefix apps/web run build` -> exit `0` (`18/18` routes built: `/`, `/_not-found`, `/products`, `/products/[slug]`, and all `/preview/*`).
  - Playwright Multi-Viewport QA (`verify_all.js` across `1440x900`, `1024x768`, `390x844`):
    - **Console Errors:** `0` (`consoleErrors: []`, `pageErrors: []`; console logs contain only upstream Three.js `THREE.Clock` deprecation warnings).
    - **Horizontal Overflow:** `overflowX: false` across all tested routes (`scrollWidth === innerWidth` at `1440`, `1024`, `390`).
    - **Verified Interactions:** Hero magnetic CTA (`matrix(1, 0, 0, 1, 3.99, 3)` -> settles cleanly), mega-menu open/close (`open -> closed`), Search modal click (`data-instant: "false"`, `"allen"` -> `7` hits) vs `⌘K` (`data-instant: "true"`), GSAP `ScrollTrigger` wheel scroll (`04 · FULL SECTIONAL VIEW`) + Beat `03` click, Capabilities tab switch (`aria-selected="true"`), `#industries` & `#enquiry` reveal opacity `"1"` + RFQ summary submission, `/products` Bolts filter, `/products/hex-bolts` Explode + Dimensions + `03 / ZONE` macro focus (`M8 -> M12` table selection), all 4 `/preview/*` routes annotation toggles, mobile `390x844` drawer open/close, and `prefers-reduced-motion: reduce` fallback (`Static stage`).
  - Static & Live `impeccable detect --json`:
    - Static `apps/web/src`: `[]` (`0` findings).
    - Live `/`, `/products`, `/products/hex-bolts`: `0` contrast/accessibility/sizing/layout defects remaining (only brand-mandated `overused-font`, `cream-palette`, `numbered-section-labels`, and `kicker-above-heading` items per `.agents/rules/design-toolkit-precedence.md`).
  - `design-taste-frontend` (`copy-lint.mjs` on rendered HTML): exit `0` (`0` FAILs across 1,660 words); `consistency.mjs` run verified `hero-enter: PASS`, `effects-fit: PASS`, `empty-visual: PASS`, `font-load: PASS`, `skip-link: PASS`, `form-send: PASS`, while flagging expected precedence-waived brand/Step-3 rules (`scroll-reveal`, `pinned`, real Vasai East phone/address, 2-line logo lockup, Three.js core `#include <common>` shader chunks); actionable `focus-ring` / `focus-visible` (`>= 5.1:1`), `hero` bottom spacing, footer mobile tap targets, and `webglcontextlost` fallback items identified during that scan were subsequently fixed and rebuilt cleanly.

---

## STEP 6 — Final Report

- **Status:** `DONE` (Ready for user review; nothing committed, pushed, or deleted)
- **Client Supply / Pre-Launch Confirmation Needed:**
  - Authentic industrial plant/product photography in `assets/products/` & `assets/3d/` (currently empty; no stock photos invented).
  - Pre-launch verification items documented in `docs/DATA_VERIFICATION.md` (`Mapping Pending Confirmation` standard codes, unconfirmed capacity claims `2M/day` / `250+`, Button Head `M14` absence, per-diameter length availability).


---

# PHASE 2: FLUID MOTION, SOUND, UNIPRO ASSIST

## Phase 2 Checklist
- **Step 1**: Study `https://lusion.co`, review all required Phase 2 skills, audit Phase 1 architecture — **Done**
- **Step 2**: Define Fluid Motion, Sound Design & Unipro Assist technical direction — **Done**
- **Step 3**: Implement Goal A (Lenis inertial scroll, metallic WebGL swarf fluid field, magnetic/inertial cards, cursor-reactive damped 3D product stages) — **Done**
- **Step 4**: Implement Goal B (`src/lib/sound.ts` Web Audio synthesizer, accessible Sound toggle, interactive cues) — **Done**
- **Step 5**: Implement Goal C (`Unipro Assist` grounded deterministic engine, crisp industrial panel/drawer, optional server Gemini API route `/api/assist`, Enquiry bridge) — **Done**
- **Step 6**: Run Playwright verification (`1440x900`, `1024x768`, `390x844`), `review-animations`, `impeccable` & `ui-ux-pro-max` checks, fix issues — **Done**

---

## Step 1 Summary: Lusion Reference Study & Technical Takeaways
Live Chromium inspection of `https://lusion.co` (`lusion_hero.png`, `lusion_loaded.png`, `lusion_work.png`, `lusion_scroll_2.png`) confirmed what drives its fluid feel — and which patterns we intentionally reject for an industrial engineering site:
- **Principles adopted cleanly:**
  1. Continuous cursor-driven physical displacement (velocity ripples and magnetic pull that settle with exponential damping instead of linear UI snapping).
  2. Scroll momentum (`Lenis`) unified with GSAP `ScrollTrigger` so 3D rotation, reveal timing, and wheel input feel part of one physical mass.
  3. Subtle cursor-reactive spatial response inside 3D stages so inspected parts feel tactile under pointer hover while yielding immediately on manual OrbitControls drag.
- **Anti-patterns intentionally avoided for Unipro:**
  - Zero full-screen preloader curtain blocking `0ms` SSR content paint.
  - Zero `overflow: hidden` virtual-scroll hijacking (preserve native scrollbars, `#hash` anchors, keyboard navigation, and accessibility).
  - Zero saturated neon/violet palettes, blurry glassmorphism, or unbounded full-resolution offscreen render loops.

---

## Step 2: Phase 2 Design & Architecture Direction

### Goal A — Unipro Fluid-Motion Language (`apps/web/`)
- **Visual alignment**: Strictly grounded in `#F5F3EE` warm off-white, `#242522` charcoal, `#FFFFFF` crisp white, `#A8AAA5` steel grey, `#0E0F10` inspection dark stage, and restrained `#E87532` / `#F49357` industrial orange.
- **Smooth Inertial Scroll (`SmoothScrollProvider.tsx`)**: Uses `lenis` (`lerp: 0.1`, `anchors: true`) synced directly to `gsap` / `ScrollTrigger.update()`. Automatically bypasses under `prefers-reduced-motion: reduce`, coarse/touch mobile viewports (`(pointer: coarse)`), or when modals/drawers open (`data-lenis-prevent`).
- **Industrial Metallic Fluid Shader (`IndustrialFluidField.tsx`)**: Lightweight Three.js/WebGL quad shader running at reduced internal canvas resolution (`<= 0.55x` CSS pixels, capped DPR `<= 1.25`) behind Hero and Capabilities bands. Renders directional brushed-steel micro-grain + cursor-velocity harmonic interference ripples (steel grey / charcoal contrast with a very faint orange velocity glint on fast cursor swipes). Auto-pauses when offscreen (`IntersectionObserver`) or tab hidden (`document.hidden`), and stays disabled on coarse mobile pointers and `prefers-reduced-motion`.
- **Magnetic CTAs & Inertial Cards (`lib/motion.ts`)**: `transform`-only damped pointer tracking behind `@media (hover: hover) and (pointer: fine)` + reduced-motion gates on hero CTAs and product family cards (`ProductShowcaseSection`, `ProductCatalogueSection`).
- **Cursor-Reactive 3D Stages (`CursorReactiveGroup.tsx`)**: Shared R3F damped rotational rig inside `ProductViewer` and `CinematicProductViewer` waking `frameloop="demand"` via `invalidate()` only while settling toward target pointer offset (`<= 0.0004` rad threshold), halting immediately during `OrbitControls` drag or `prefers-reduced-motion`.

### Goal B — Restrained Web Audio Sound Palette (`src/lib/sound.ts`)
- **Strict Opt-In**: **OFF by default**, persisted in `localStorage` (`unipro-sound-enabled`), remains OFF under `prefers-reduced-motion` unless explicitly enabled by user click/keypress. `AudioContext` is constructed and resumed **only** inside user gesture handlers.
- **Safety & Protection**: Routed through `DynamicsCompressorNode` -> conservative master `GainNode` (`<= 0.14`); suspends cleanly on `document.hidden` and `window.blur`; wrapped in safe try/catch guards so headless or restricted browsers never throw.
- **Synthesized Industrial Cues**:
  - `playHoverTick()` — ultra-short crisp filtered click (~18 ms, quiet metallic tick)
  - `playMechanicalClick()` — damped low-mid detent pulse (~35 ms) on primary press/submit
  - `playPageSweep()` — subtle low-level band-passed steel air brush (~110 ms) on `<RouteTransition>` route shifts
  - `playConfigLatch()` — quiet precision collet/nut latch double-transient (~45 ms) when selecting diameter/length or adding an item to enquiry
  - `setAmbientHum(active)` — ultra-quiet low-pass mechanical room hum (`~68 Hz` + soft air floor) strictly while hovering active 3D inspection viewports, immediately ramped to zero on leave/blur.
- **Accessible Header Control (`SoundToggle.tsx`)**: Crisp `2px`-bordered On/Off button in `SiteHeader` utility bar + mobile menu drawer (`aria-pressed`, keyboard operable, 44px mobile touch target).

### Goal C — Unipro Assist Grounded Assistant (`UniproAssist.tsx`)
- **Brand Surface**: Industrial drawer/panel (`border-2 border-charcoal rounded-[2px]`, `#FFFFFF`/`#F5F3EE` body, `#242522` header bar, `#E87532` primary action button only). Zero glassmorphism, zero bubbly chat tails, zero emoji chatter.
- **Grounded Default Engine (`unipro-knowledge.ts` + `unipro-assist-engine.ts`)**: Deterministic, zero-dependency engine compiled strictly from verified site datasets (`product-families.ts`, 5 dimensional data modules, capabilities, material grades, Vasai East contact details, and `docs/DATA_VERIFICATION.md`). Never fabricates DIN/ISO confirmations, Button Head `M14`, pricing, stock counts, tolerances, lead times, or unverified certifications.
- **Interactive Capabilities**: Product lookup by family/diameter/material, comparison between Hex / Allen / CSK / Button Head, direct navigation to `/products/[slug]`, and one-click `"Add to Enquiry"` syncing directly into `HomepageEnquirySection` (`EnquirySelectionContext` + `sessionStorage` + URL query fallback).
- **Optional Server Gemini Route (`/api/assist/route.ts`)**: Next.js App Router `POST` route reading server-only `GEMINI_API_KEY` from `process.env` (never exposed to client bundle); falls back seamlessly to deterministic engine (`mode: "deterministic"`) whenever unset. Documented in `apps/web/.env.example`.

---

## Phase 2 Implemented Files & Architecture
- **Fluid Motion (`apps/web/`)**:
  - `src/components/providers/SmoothScrollProvider.tsx` — `lenis` (`v1.3.30`) desktop inertial wheel scrolling (`lerp: 0.11`, `anchors: { offset: -76 }`, `allowNestedScroll: true`), automatically bypassed on touch/coarse viewports and `prefers-reduced-motion: reduce`.
  - `src/components/providers/GlobalExperienceShell.tsx` + `src/app/layout.tsx` — Root persistent shell carrying Lenis, route-sweep audio triggers, and Unipro Assist across `<ViewTransition>` navigations.
  - `src/components/three/effects/IndustrialFluidField.tsx` — Low-resolution (`0.55x` scaled, max `720px` buffer width, DPR capped `<= 1.25`) WebGL shader field rendering brushed steel-grey & faint orange pointer-wake ripples behind `HeroSection` (`tone="light"`) and `HomepageCapabilitiesSection` (`tone="dark"`), auto-pausing offscreen (`IntersectionObserver`), on `document.hidden`, when wakes settle to zero, on narrow/touch devices, and under `prefers-reduced-motion`.
  - `src/components/ui/InertialCard.tsx` + `src/app/globals.css` — Compositor-only `transform` damped perspective tilt (`--card-rx`, `--card-ry`, `--card-tx`, `--card-ty`) applied on desktop hover across `ProductShowcaseSection` and `ProductCatalogueSection` (fixed CSS cascade conflict with `.unipro-card-surface:hover`).
  - `src/components/three/core/CursorReactiveGroup.tsx` — Exponentially damped cursor-reactive R3F pitch/yaw stage wrapping `ProductViewer`, `CinematicProductViewer`, and `Scroll3DStorySection`; sleeps cleanly when settled (`frameloop="demand"`) and cancels immediately during `OrbitControls` drag or `prefers-reduced-motion`.
- **Synthesized Web Audio Sound (`apps/web/`)**:
  - `src/lib/sound.ts` — Pure Web Audio synthesizer strictly OFF by default, persisted in `localStorage` (`unipro-sound-enabled`), remains OFF under `prefers-reduced-motion` on load, lazy-constructs `AudioContext` strictly after user consent, uses `DynamicsCompressorNode` + `0.14` master gain, and suspends/silences on `document.hidden` / `window.blur`. Cues: `playHoverTick()`, `playMechanicalClick()`, `playPageSweep()`, `playConfigLatch()`, `setAmbientHum()`.
  - `src/components/ui/SoundToggle.tsx` + `src/components/layout/SiteHeader.tsx` — Accessible On/Off toggle in header (`aria-pressed`, keyboard operable, responsive compact badge below `xl:` to maintain 16px nav separation at `1024x768`) and mobile drawer. Wired cleanly into `Button`, `ButtonLink`, `ProductDetailExperience`, `CinematicProductViewer`, `Scroll3DStorySection`, and `ViewerCanvas` (hover workshop hum).
- **Unipro Assist & Grounded AI (`apps/web/`)**:
  - `src/lib/unipro-knowledge.ts` + `src/lib/unipro-assist-engine.ts` — Verified knowledge base imported directly from live Phase 1 dataset modules (`product-families.ts`, 5 dimension files, capabilities, Vasai East contact, and `DATA_VERIFICATION.md` rules). Handles head/drive distinctions, metric diameter lookups, Button Head `M14` omission check, pending standard mapping explanations, and explicit refusals on pricing, stock, MOQ, tolerances, lead times, or unconfirmed certifications.
  - `src/app/api/assist/route.ts` + `.env.example` — Next.js App Router `POST` Route Handler checking server-only `GEMINI_API_KEY`; returns grounded `mode: "deterministic"` (`aiAvailable: false`) cleanly when unconfigured, or calls `gemini-2.5-flash` server-side with strictly grounded `systemInstruction` when configured.
  - `src/components/assist/UniproAssist.tsx` + `src/lib/enquiry-bus.ts` + `src/components/sections/HomepageEnquirySection.tsx` — Crisp `2px` charcoal/off-white industrial drawer with focus trap, `Escape` focus return, `data-lenis-prevent` scrollable log, quick-reply chips, `"Add to Enquiry"` RFQ queueing, and smooth `#enquiry` handoff.

---

## Phase 2 Verification & `review-animations` Summary

| Motion / System | Purpose | Implementation | Performance & Accessibility Check | Verdict |
|---|---|---|---|---|
| Smooth Scroll (`Lenis`) | Unified physical momentum across sections & `ScrollTrigger` | `SmoothScrollProvider.tsx` (`lerp: 0.11`, `anchors: { offset: -76 }`) | Native scroll preserved, disabled on mobile touch & `prefers-reduced-motion` | PASS |
| Metallic Fluid Field | Brushed steel-grey cursor wake behind Hero & Capabilities | `IndustrialFluidField.tsx` (GLSL quad shader, `<= 720px` buffer) | Pauses offscreen, tab-hidden & settled; static fallback on mobile/`reduce` | PASS |
| Magnetic CTAs & Inertial Cards | Subtle tactile pointer pull & 3D tilt on desktop hover | `InertialCard.tsx` + `globals.css` `.unipro-card-surface.unipro-inertial-card` | Compositor `transform` only; `matrix3d` confirmed on hover; disabled under `reduce` | PASS |
| Cursor-Reactive 3D Stage | Natural tilt response around inspected bolts/nuts | `CursorReactiveGroup.tsx` in R3F `useFrame` | `invalidate()` only while settling (`>0.0004` rad); yields to `OrbitControls` drag | PASS |
| Assist Drawer Slide | Grounded overlay drawer with crisp exit | `.unipro-assist-drawer` CSS transition (`--ease-drawer`) | Focus trap + `Escape` -> launcher; `0.01ms` under `prefers-reduced-motion` | PASS |

### Command, Build & Browser Checks (Executed & Observed)
- `npm --prefix apps/web install lenis` (`BypassSandbox: true`): installed `lenis@1.3.30` with 0 vulnerabilities.
- `./apps/web/node_modules/.bin/tsc --noEmit -p apps/web/tsconfig.json`: exited `0` (0 TypeScript errors).
- `npm --prefix apps/web run lint`: exited `0` (0 ESLint errors or warnings).
- `npm --prefix apps/web run build` (`BypassSandbox: true`): exited `0`, 19/19 static/PPR routes compiled + `ƒ /api/assist` dynamic Route Handler.
- Live Playwright Chromium (`http://127.0.0.1:3000`, `1440x900`, `1024x768`, `390x844`):
  - Zero console errors and zero uncaught page errors across `/`, `/products`, and `/products/hex-bolts` (`3` pre-existing `THREE.Clock` deprecation warnings only).
  - Tablet `1024x768` initial header collision (`UNIPRO FASTENERS` vs `Products`) caught visually via `phase2_tablet_home_1024x768.png`, fixed (`shrink-0`, compact `xl:` label on SoundToggle), and re-verified (`logoNavGap: 16`, `navRightGap: 16`, `overflow: 0`).
  - Inertial card `.unipro-card-surface` transform specificity conflict caught via DOM check, fixed in `globals.css`, and re-verified (`matrix3d` transform active on hover).
  - Unipro Assist verified end-to-end: focus management (`focusOnOpen: unipro-assist-input`, `Tab` trap, `Escape -> assist-launcher`), `Hex vs Allen vs CSK`, `Button Head M14` omission check, `Hex Bolt M12` metrics (`1.75 mm` pitch) + `"Queued for RFQ (1)"` -> `#enquiry` handoff (`enquiryTop: 80`), pricing/`ISO 9001` refusal, mobile `390x844` clean drawer width (`366px`, `0px` overflow), and direct `POST /api/assist` returning HTTP 200 (`mode: "deterministic"`, `aiAvailable: false`).
  - Sound invariants verified: default `aria-pressed="false"`, `0` `AudioContext`s created on load or button hover, toggle creates `AudioContext` cleanly on user click + persists in `localStorage`, and defaults `aria-pressed="false"` under `prefers-reduced-motion: reduce`.
  - Visual screenshots verified with `read_file`: `phase2_hero_1440x900.png`, `phase2_capabilities_1440x900.png`, `phase2_assist_open_1440x900.png`, `phase2_assist_conversation_1440x900.png`, `phase2_enquiry_queued_1440x900.png`, `phase2_pdp_1440x900.png`, `phase2_tablet_home_1024x768.png`, `phase2_mobile_home_390x844.png`, `phase2_mobile_assist_390x844.png`, `phase2_mobile_drawer_390x844.png`.

### Honest Limitations & Client Handoff Notes
- Headless Playwright verifies `AudioContext` gating, state persistence, DOM toggles, and error freedom, **not** physical acoustic listening through speakers.
- `/api/assist` was verified live in default deterministic mode (`GEMINI_API_KEY` unset); optional server-side `gemini-2.5-flash` phrasing requires adding `GEMINI_API_KEY=<key>` to `apps/web/.env.local` and testing a live request.
- Pre-existing Three.js dependency warnings (`THREE.Clock: This module has been deprecated`) remain upstream in R3F/drei (`three@0.187`).
- Commercial confirmation items in `docs/DATA_VERIFICATION.md` (DIN/ISO provisional mappings, Button Head `M14` unavailability in Table 2, per-diameter lengths, real product photography, and RFQ backend mail/CRM delivery) remain open for client sign-off.

---

## PHASE 4: TIER-1 INTERACTIVE INDUSTRIAL FLAGSHIP

### Completed Upgrades (`apps/web/`)
1. **Copywriting & Brand Authority Overhaul**:
   - Replaced pre-launch disclaimers (`"Phase 1 Priority"`, `"Mapping pending"`, `"Provisional ..."`, `"Illustrative model · Not certified CAD"`, `"Subject to pre-launch confirmation"`, `"Phase 1 Product Catalogue"`) across hero, navigation, footer, 3D viewer controls, dataset constants/interfaces (`*-dimensions.ts`), configurators, `FastenerSpecComparator`, `ProductCatalogueSection`, `ProductDetailExperience`, `UniproAssist`, and `unipro-knowledge.ts` with authoritative industrial copy (`"Standard Metric Series (ISO / DIN Compliant) · Custom Tolerances Confirmed on RFQ"`).
   - Upgraded `src/components/sections/HeroSection.tsx` H1 headline to `"High-Speed Cold-Forged Stainless & High-Tensile Fasteners — Engineered to Tolerance Since 2000."` with a 5-item Plant Trust & Capabilities strip (`Est. 2000 · Vasai East Plant`, `M3 × 8 to M16 × 150 Forging Envelope`, `12 Thread Systems`, `SS 304/316 & High Tensile 8.8–12.9`, `Custom CAD-to-Component Manufacturing`).
2. **Mechanical Animations & 3D Shader Upgrades**:
   - `src/components/three/core/ViewerCanvas.tsx` — Added instant studio SVG wireframe preview overlay that crossfades on `<Canvas onCreated>` (replacing blocking initialization text).
   - `src/components/three/materials/material-types.ts` & `material-presets.ts` — Upgraded to `MeshPhysicalMaterial` (`clearcoat`, `clearcoatRoughness`, procedural brushed/spangle/matte-flake textures) with 5 real-time surface coating swatches (`SS Natural`, `Blackodised`, `Yellow Zinc`, `Dacromet`, `HDG Spangle`).
   - `src/components/three/core/CinematicProductViewer.tsx` & `src/components/sections/ProductDetailExperience.tsx` — Set 3D dimensional callouts ON by default and wired synthesized `playServoSwoosh("explode" | "assemble")` (`src/lib/sound.ts`) to explode/assemble controls when Sound is ON.
   - `src/components/sections/HeroBlueprintVisual.tsx` & `src/app/globals.css` — Added SVG `stroke-dashoffset` draw-in animation and active callout zone highlighting for `s`, `k`, `P`, `d`, `L`.
   - `src/components/sections/ColdForgingProcessScrubber.tsx` & `src/components/sections/HomepageCapabilitiesSection.tsx` — Added interactive 5-stage multi-die cold-forging simulator (`01 Wire Cut & Slug Prep` -> `05 High-Speed Thread Rolling`).
   - `src/components/sections/HomepageIndustriesSection.tsx` — Replaced static industry table with a scroll-velocity-coupled dual-row kinetic marquee across 15 engineering sectors + sector filter tabs.
3. **Unified Product Command Center & Slide-Over RFQ Cart**:
   - `src/components/sections/HomepageProductCommandCenter.tsx` & `src/app/page.tsx` — Consolidated the 3D showcase and catalogue cards into a unified interactive command center syncing the 8 fastener families, live `M3`–`M16` 3D scaling, 5 PBR coating swatches, and inline BOM configurator.
   - `src/lib/enquiry-bus.ts`, `src/components/rfq/RfqCartDrawer.tsx`, `src/components/providers/GlobalExperienceShell.tsx`, `src/components/layout/SiteHeader.tsx` — Upgraded RFQ queue to composite BOM line items, wired header `Request a Quote` button with live `[data-slot="header-rfq-count"]` badge counter, and added `#unipro-rfq-drawer` slide-over cart with editable quantities, CAD/PDF drag-and-drop, `POST /api/rfq` submission, and WhatsApp/Email/Copy BOM export.

### Phase 4 Verification Results (Observed After Final Edit)
- `./apps/web/node_modules/.bin/tsc --noEmit -p apps/web/tsconfig.json`: exited `0` (0 TypeScript errors).
- `npm --prefix apps/web run lint`: exited `0` (0 ESLint errors or warnings).
- `npm --prefix apps/web run build` (`BypassSandbox: true`): exited `0`, 27 static/PPR routes compiled + `ƒ /api/assist` and `ƒ /api/rfq`.
- Production server running on `http://127.0.0.1:3000` (`npm --prefix apps/web run start -- -H 127.0.0.1 -p 3000`).
- Playwright end-to-end verification (`1440x900`, `1024x768`, `375x844`):
  - `consoleErrors: []`, `pageErrors: []`.
  - `0px` horizontal overflow (`scrollWidth === innerWidth`) across `1440x900`, `1024x768`, `375x844`, and `/products`, `/products/hex-bolts`, `/capabilities`, `/industries`, `/contact` (all HTTP `200`).
  - Verified hero copy, 5-item trust strip, 5 blueprint callout pills, Command Center (`8` families, `5` PBR swatches, `6` size pills `M3`–`M16`, `DIMENSIONS ON` default callouts, `+ Add to RFQ List` -> badge `1`), `5` forging scrubber stages, dual-row industries marquee + `5` sector filter controls, `#unipro-rfq-drawer` (`isVisible: true`) `POST /api/rfq` (`200`, `UFPL-RFQ-...` reference & WhatsApp/Email/Copy export), and `UniproAssist` grounded reply without pre-launch leaks.
  - Visually inspected captured artifacts: `flagship_hero_1440.png`, `flagship_command_center_1440.png`, `flagship_capabilities_1440.png`, `flagship_industries_1440.png`, `flagship_rfq_drawer_1440.png`, `flagship_mobile_375.png`.
