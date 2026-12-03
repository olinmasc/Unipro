# Unipro Fasteners — Claude Code project instructions

Read `.agents/rules/design-toolkit-precedence.md` first. It is the precedence order for every design skill here.
Source of truth (never overridden by any skill): `docs/BRAND_GUIDELINES.md`, `docs/DESIGN_GUIDELINES.md`,
`docs/DESIGN_SYSTEM.md`, `docs/DATA_VERIFICATION.md`, `docs/WEBSITE_SITEMAP.md`, `docs/HOMEPAGE_WIREFRAME.md`.
Next.js app: `apps/web` (read `apps/web/AGENTS.md`; this Next.js version has breaking changes).

## Which skill, when
| Need | Skill |
|---|---|
| Art direction, section pacing, typography, whitespace | `design-taste-frontend` |
| Critique, audit, polish, adapt, harden | `impeccable` |
| Design-system / UX / a11y / stack lookups | `ui-ux-pro-max` (`python3 .agents/skills/ui-ux-pro-max/scripts/search.py "<q>" --domain ux`) |
| Structural references only (never copy brand) | `.agents/design-references/awesome-design-md/design-md/<brand>/DESIGN.md` |
| Build new motion | `animate` (+ `emil-design-eng` for interaction polish) |
| Audit existing motion (read-only plan) | `improve-animations` |
| Approve motion work | `review-animations` |
| Name an effect | `animation-vocabulary` |
| Real-browser verification, screenshots 1440x900 / 1024x768 / 390x844 | `playwright-cli` |
| Product image -> procedural Three.js experiments | `img2threejs` (global install; sketches only, never CAD-accurate; keep existing R3F architecture in `apps/web/src/components/three/`) |

## Animation rules
CSS or Motion first; GSAP only for scroll choreography that needs it; no new animation library without asking.
Animate transform/opacity only, respect `prefers-reduced-motion`, keep motion interruptible, no long delays.
Per major animation: purpose -> technique -> timing/easing -> implement -> Playwright test -> `review-animations`.

## Ground rules
No redesign or functional change without explicit approval. Do not overwrite the brand docs. Ask before destructive changes.
Do not claim something works until verified in a running browser.
