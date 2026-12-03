---
trigger: always_on
---

# Unipro Fasteners — Frontend Design & Testing Toolkit Precedence

This workspace has multiple design and browser-testing skills installed under `.agents/skills/` and `.agents/design-references/`. To prevent conflicting instructions, follow this strict hierarchy:

## 1. Non-Negotiable Source of Truth (Always Wins)
1. `docs/BRAND_GUIDELINES.md` — Unipro Fasteners identity, `#F5F3EE` Warm Off-White, `#242522` Charcoal, `#E87532` Industrial Orange, `#A8AAA5` Steel Grey, `Manrope` + `Inter`, and unmodified `unipro-logo.png`.
2. `docs/DESIGN_GUIDELINES.md` & `docs/DESIGN_SYSTEM.md` — Industrial editorial layout, 8px spacing rhythm, crisp `2px` borders, and dark-studio `#0E0F10` 3D inspection stage.
3. `docs/DATA_VERIFICATION.md` — Never invent DIN/ISO standard codes, dimensions, tolerances, stock counts, pricing, or unconfirmed marketing claims. Preserve real Vasai East contact details and explicit illustrative geometry disclaimers.

### Explicit Overrides of External Skill Defaults
- **Overrides `design-taste-frontend`:** Ignore its `.example` contact/address rule (Unipro uses verified Vasai East plant details), ignore its no-caption rule where `DATA_VERIFICATION.md` requires illustrative disclaimers, and ignore its no-carousel/no-3D restrictions for Unipro's interactive 3D fastener showcase.
- **Overrides `awesome-design-md`:** Never copy another company's palette, brand name, or identity from `.agents/design-references/awesome-design-md/`. Use those `DESIGN.md` files strictly as structural, spacing, and interaction-state references.

## 2. Clear Role Assignment (Do Not Stack Blindly)
- **`design-taste-frontend`**: Visual art direction, whitespace, section pacing, typographic contrast, and subtle micro-interactions.
- **`impeccable`**: Critique (`critique`), technical/a11y/responsive audit (`audit`), final polish (`polish`), and device adaptation (`adapt`, `harden`, `optimize`).
- **`ui-ux-pro-max`**: Targeted UX/a11y queries (`python3 .agents/skills/ui-ux-pro-max/scripts/search.py "<query>" --domain ux`) and Next.js / React / Tailwind implementation checks (`--stack nextjs`, `--stack react`, `--stack html-tailwind`).
- **`playwright-cli`**: Real browser verification, screenshots across viewports (`1440x900`, `1024x768`, `390x844`), navigation, and interaction testing.

## 3. 3D Architecture Rule
- Preserve the existing Three.js / React Three Fiber architecture under `apps/web/src/components/three/`. Do not replace it with external executables or black-box meshes.
