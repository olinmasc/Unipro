# UNIPRO FASTENERS PVT. LTD. — DESIGN SYSTEM

**Version:** 1.0  
**Source of Truth:** [BRAND_GUIDELINES.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/BRAND_GUIDELINES.md), [DESIGN_GUIDELINES.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/DESIGN_GUIDELINES.md), and [ufpl catalogue.pdf](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/assets/brand/ufpl%20catalogue.pdf)  
**Brand Positioning:** *"Precision. Reliability. Engineering."*

---

## 1. Design Philosophy & Architectural Principles

Unipro Fasteners Pvt. Ltd. (established 2000, formerly AVS Fasteners) manufactures stainless steel and high-tensile industrial fasteners via multi-stage high-speed cold forging. The digital design language reflects the physical reality of precision metalworking:

1. **Editorial Precision over Generic SaaS:** Layouts use structured Swiss/editorial grids, crisp `1px` hairline dividers, generous whitespace, and asymmetric content columns rather than repetitive card grids or promotional banners.
2. **Surface Discipline:** Warm Off-white (`#F5F3EE`) acts as the architectural canvas; pure White (`#FFFFFF`) is reserved for product cutouts, engineering schematics, specification tables, and focused data panels.
3. **Functional Ornamentation Only:** Zero decorative gradients, zero glassmorphism, zero neon glows, and zero floating abstract shapes. Every rule, shade, and motion cue communicates hierarchy, measurement, or interactivity.
4. **Data-First Credibility:** Technical tables (DIN/ISO dimensions, material grades, thread specs) are first-class UI citizens with `tabular-nums`, explicit units (`mm`, `MPa`, `HRC`, `°C`), and mobile horizontal scroll cues.

---

## 2. Colour System & Tokens

### 2.1 Core Brand Palette (From `BRAND_GUIDELINES.md`)

| Token | Name | HEX | RGB | Primary Role |
| :--- | :--- | :--- | :--- | :--- |
| `--color-bg-canvas` | Warm Off-white | `#F5F3EE` | `245, 243, 238` | Primary page background across public web pages |
| `--color-text-primary` | Charcoal | `#242522` | `36, 37, 34` | Primary typography, structural rules, dark editorial sections, high-contrast buttons |
| `--color-accent-primary` | Industrial Orange | `#E87532` | `232, 117, 50` | Primary actions, active indicators, selected states, key engineering callouts |
| `--color-secondary-grey` | Steel Grey | `#A8AAA5` | `168, 170, 165` | Secondary metadata, dividers, inactive borders, muted technical labels |
| `--color-surface-white` | Pure White | `#FFFFFF` | `255, 255, 255` | Product photography frames, spec sheets, form surfaces, modal/drawer surfaces |

### 2.2 Extended Neutral & Functional UI Tokens

Derived strictly from the core brand colours to support borders, hover states, accessibility contrast, and admin status indicators without introducing off-brand decorative palettes:

| Token | HEX | Derivation / Relationship | Usage |
| :--- | :--- | :--- | :--- |
| `--color-surface-subtle` | `#ECE9E2` | 4% darkened Warm Off-white | Alternating table rows, subtle panel fills, secondary button hover |
| `--color-surface-elevated` | `#FFFFFF` | Pure White | Cards, specification tables, drawers, chatbot panel, admin data panels |
| `--color-surface-dark` | `#242522` | Charcoal | Footer, dark technical capability bands, 3D viewer dark-stage toggle |
| `--color-surface-dark-elevated` | `#2F302C` | Lightened Charcoal | Footer cards, dark-band table headers, dark-mode hover states |
| `--color-border-hairline` | `#D8D7D2` | Lightened Steel Grey (40% tint toward canvas) | `1px` editorial section rules, table cell borders, subtle card edges |
| `--color-border-strong` | `#A8AAA5` | Steel Grey | Input borders, interactive card borders, active grid dividers |
| `--color-border-dark` | `#3C3E39` | Charcoal-grey | Dividers on `#242522` dark surfaces |
| `--color-text-secondary` | `#575953` | Darkened Steel Grey | Body secondary copy, table captions, breadcrumb links (contrast ~6.3:1 on `#F5F3EE`) |
| `--color-text-muted` | `#6E706A` | Darkened Steel Grey | Form placeholders, disabled labels, metadata (contrast ~4.6:1 on `#FFFFFF` / ~4.2:1 on `#F5F3EE` — use only for ≥14px bold or secondary labels; prefer `#575953` for small copy) |
| `--color-text-on-dark` | `#F5F3EE` | Warm Off-white | Primary text on `#242522` surfaces |
| `--color-accent-hover` | `#D46322` | 10% darkened Industrial Orange | Hover state for Industrial Orange solid buttons & active borders |
| `--color-accent-text-accessible` | `#B84E12` | Deepened Industrial Orange | Small text links & inline text highlights on `#F5F3EE` / `#FFFFFF` (achieves ≥4.5:1 WCAG AA contrast) |
| `--color-accent-tint` | `#FDF2EB` | 8% Industrial Orange on White | Active filter chip background, selected table row highlight |

### 2.3 Semantic Status Tokens (Forms, RFQ & Admin Dashboard)

Used strictly for validation, RFQ status badges, and system feedback—never as decorative page accents:

| Token | HEX | Background Tint | Usage |
| :--- | :--- | :--- | :--- |
| `--color-status-success` | `#2D6A4F` | `#EBF5F0` | Validated input, RFQ submitted, published product status |
| `--color-status-warning` | `#9C6214` | `#FBF4E8` | Pending review, incomplete product spec warning |
| `--color-status-error` | `#B42318` | `#FEF3F2` | Form validation error, missing CAD/drawing upload, failed request |
| `--color-status-info` | `#334E68` | `#EEF3F7` | Technical note, system notification, in-progress RFQ |

### 2.4 Contrast & Accessibility Audit Notes

- **Important Contrast Rule for `#E87532` (Industrial Orange):**
  - `#E87532` with `#FFFFFF` text yields ~`3.01:1` contrast—acceptable **only** for large bold text (`≥ 18.67px bold` or `≥ 24px regular`) and UI icons/borders, **not** for 14px–16px button labels.
  - **Approved Solution for Primary CTA Buttons:** Either pair `#E87532` background with `#242522` Charcoal bold text (`5.13:1` contrast, WCAG AA pass), OR use `#242522` Charcoal background with `#FFFFFF` text as the primary high-contrast button and reserve `#E87532` for the left/leading industrial accent bar, active state border, or `#C25315` darkened-orange CTA fill (`4.52:1` with `#FFFFFF`). In this system, **Primary CTA buttons use `#E87532` with `#242522` bold text** (or `#242522` fill with `#FFFFFF` text and `#E87532` hover/indicator), ensuring every button label exceeds `4.5:1`.
- **Important Contrast Rule for `#A8AAA5` (Steel Grey):**
  - `#A8AAA5` on `#F5F3EE` has ~`2.05:1` contrast. Therefore, `#A8AAA5` must **never** be used for readable body text or small labels; use it strictly for borders, hairline dividers, decorative rules, and disabled/inactive icon strokes. Use `--color-text-secondary` (`#575953`) for secondary text.

---

## 3. Typography Scale & Heading Hierarchy

### 3.1 Font Families

Per `BRAND_GUIDELINES.md`:
- **Primary Display & Headings:** `Manrope` (`600 SemiBold`, `700 Bold`) — geometric precision with clean industrial proportions.
- **Alternative Display Accent (Optional / Technical Callouts):** `Sora` (`600 SemiBold`) — may be paired selectively for oversized metric counters (e.g., `2M+`, `250+`, `M3–M16`) if desired, or unified under `Manrope` for stricter restraint. *Default recommendation: use `Manrope` across all headings and metrics for maximum architectural cohesion, keeping `Sora` documented as the approved secondary display family.*
- **Body, Tables & UI Controls:** `Inter` (`400 Regular`, `500 Medium`, `600 SemiBold`) — optimised for high-density engineering specifications and small table numerals.
- **Numeric & CAD Code Styling:** `Inter` with `font-variant-numeric: tabular-nums lining-nums` for all dimension tables, tolerances, grades, phone numbers, and RFQ reference IDs.

```css
--font-heading: 'Manrope', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
--font-display-alt: 'Sora', 'Manrope', sans-serif;
--font-body: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
```

### 3.2 Modular Type Scale (Desktop / Mobile Responsive)

Base root font size: `16px` (`1rem`). All line-heights align cleanly to the `4px`/`8px` vertical rhythm.

| Style Token | Element / Role | Font | Weight | Desktop Size / Line-Height | Mobile Size / Line-Height | Tracking |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `--type-display-xl` | Hero Headline (`h1` Homepage) | Manrope | 700 | `56px` / `64px` (`3.5rem`) | `36px` / `44px` (`2.25rem`) | `-0.025em` |
| `--type-h1` | Page Title (`h1` Interior Pages) | Manrope | 700 | `44px` / `52px` (`2.75rem`) | `32px` / `40px` (`2rem`) | `-0.02em` |
| `--type-h2` | Section Heading (`h2`) | Manrope | 600 | `32px` / `40px` (`2rem`) | `24px` / `32px` (`1.5rem`) | `-0.015em` |
| `--type-h3` | Subsection / Category Group (`h3`) | Manrope | 600 | `24px` / `32px` (`1.5rem`) | `20px` / `28px` (`1.25rem`) | `-0.01em` |
| `--type-h4` | Card / Product Name / Spec Title (`h4`) | Manrope | 600 | `18px` / `24px` (`1.125rem`) | `18px` / `24px` (`1.125rem`) | `-0.005em` |
| `--type-lead` | Editorial Intro / Standfirst | Inter | 400 | `20px` / `32px` (`1.25rem`) | `18px` / `28px` (`1.125rem`) | `0em` |
| `--type-body` | Standard Body Copy | Inter | 400 | `16px` / `24px` (`1rem`) | `16px` / `24px` (`1rem`) | `0em` |
| `--type-body-sm` | Secondary Descriptions, Table Cells | Inter | 400 / 500 | `14px` / `20px` (`0.875rem`) | `14px` / `20px` (`0.875rem`) | `0em` |
| `--type-caption` | Technical Labels, Units, Breadcrumbs | Inter | 500 | `12px` / `16px` (`0.75rem`) | `12px` / `16px` (`0.75rem`) | `+0.02em` |
| `--type-eyebrow` | Section Index / Overline (`01 — CAPABILITIES`) | Inter | 600 | `12px` / `16px` (`0.75rem`) | `11px` / `16px` (`0.6875rem`) | `+0.08em` (Uppercase) |
| `--type-metric` | Large Engineering Stat (`2M+`, `M3–M16`) | Manrope | 700 | `48px` / `52px` (`3rem`) | `36px` / `40px` (`2.25rem`) | `-0.02em` |

### 3.3 Heading Hierarchy Rules

- **Strict Single `<h1>` per Page:** Reserved exclusively for the primary page identity.
- **No Skipped Levels:** Always descend `h1 → h2 → h3 → h4`. Visual styling uses utility classes/tokens independently of semantic HTML level when needed.
- **Readable Measure:** Editorial prose paragraphs are constrained to `60ch–68ch` (`max-width: 640px`) for comfortable scanning.
- **Section Eyebrow Convention:** Editorial sections open with a monospace-feeling index label (`01 / OVERVIEW`, `02 / PRODUCT RANGE`) in `--type-eyebrow` paired with a `1px` top border, reinforcing an engineering blueprint aesthetic without bloated banner titles.

---

## 4. Spacing System (8px Base Unit)

All layout spacing, margins, padding, and gaps derive from an **8px base grid** (with a single `4px` half-step strictly for micro-alignments inside inputs, badges, and dense specification tables).

| Token | Value | Rem | Typical Application |
| :--- | :--- | :--- | :--- |
| `--space-0-5` | `4px` | `0.25rem` | Icon-to-label tight gap, badge vertical padding, table cell micro-gap |
| `--space-1` | `8px` | `0.5rem` | Inline element spacing, small form label bottom margin, compact grid gap |
| `--space-2` | `16px` | `1rem` | Standard component inner padding, stacked input gap, mobile grid gutter |
| `--space-3` | `24px` | `1.5rem` | Card padding, desktop column gutter, subsection vertical gap |
| `--space-4` | `32px` | `2rem` | Large card padding, form group separation, table-to-heading gap |
| `--space-6` | `48px` | `3rem` | Editorial block separation, mobile section vertical padding |
| `--space-8` | `64px` | `4rem` | Tablet section vertical padding, major split-layout gap |
| `--space-12` | `96px` | `6rem` | Desktop section vertical padding (`padding-block: 96px`) |
| `--space-15` | `120px` | `7.5rem` | Hero vertical breathing room, major page-band transitions on wide screens |

---

## 5. Layout Grids & Responsive Breakpoints

### 5.1 Breakpoints

| Breakpoint Token | Viewport Width | Target Devices | Columns | Gutter | Outer Margin |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `xs` / `mobile` | `320px – 767px` (Reference: `390px`) | Smartphones | `4` | `16px` | `16px` (`20px` at `≥ 390px`) |
| `md` / `tablet` | `768px – 1023px` (Reference: `768px`) | Tablets (Portrait) | `8` | `24px` | `32px` |
| `lg` / `laptop` | `1024px – 1279px` | Tablets (Landscape), Small Laptops | `12` | `24px` | `40px` |
| `xl` / `desktop` | `1280px – 1439px` (Reference: `1440px` frame) | Standard Desktops | `12` | `24px` | `64px` (or centered `max-width: 1280px`–`1320px`) |
| `2xl` / `wide` | `≥ 1440px` | Wide Monitors | `12` | `32px` | Auto-centered (`max-width: 1360px`) |

### 5.2 Container & Editorial Grid Rules

- **Max Content Width:** `1360px` (`max-width` container) with `64px` side padding on `1440px` viewports (`1312px` active content grid).
- **Full-Bleed Bands:** Dark editorial sections (`#242522`), hairline top-to-bottom section rules, and full-width imagery span `100vw`, while inner text/tables lock strictly to the `1360px` container grid.
- **Approved Editorial Grid Splits (Desktop 12-Col):**
  - **Asymmetric Intro Split:** `5 cols` (sticky section title + index) / `7 cols` (narrative + metrics).
  - **Hero Split:** `7 cols` (headline, positioning, dual CTA, core spec bar) / `5 cols` (macro product/machinery visual or 3D preview frame).
  - **Product Detail Split:** `6 cols` (sticky 3D viewer / gallery) / `6 cols` (specifications, DIN tables, RFQ action).
  - **Catalogue Layout:** `3 cols` (sticky technical filter rail) / `9 cols` (product grid — `3 cards/row` on desktop, `2/row` on tablet, `1/row` or `2/row` compact on mobile).
- **Admin Dashboard Grid:** Fluid `100%` viewport with fixed `248px` left navigation rail (collapsible to `64px` icon rail) and `12`-column fluid workspace (`24px` gutters).

---

## 6. Navigation Styles

### 6.1 Primary Top Navigation (Public Website)

- **Height:** `72px` desktop (`64px` mobile), sticky at top with `1px solid --color-border-hairline` bottom border.
- **Background:** `--color-bg-canvas` (`#F5F3EE`) at `96%` opacity with subtle backdrop solidness (no blurry neon glassmorphism; clean solid/near-opaque `#F5F3EE` transitions to `#FFFFFF` border emphasis on scroll).
- **Left Slot:** Official Unipro Fasteners logo mark (`UF Monogram` via `assets/brand/unipro-logo.png`, `248 × 139 px` temporary raster extracted from supplied workbook; `unipro-logo.jpg` is empty). Preserve exact `1.78:1` aspect ratio (`34px–36px` height desktop / `28px–32px` mobile, minimum clear space = `0.5×` logo height). **Do not redraw or recolour**; keep contained within a light `#F5F3EE` / `#FFFFFF` surface (including a crisp light badge container when placed on the `#242522` dark footer) until a high-resolution transparent original is supplied.
- **Center Slot (Desktop ≥ 1024px):** Horizontal single-row links (`14px` Inter `500 Medium`, `--color-text-primary`, `24px` gap):
  1. `Products` (triggers structured category mega-menu)
  2. `Capabilities` (links/dropdown to Manufacturing, Materials & Grades, Quality)
  3. `Industries`
  4. `About`
  5. `Contact`
- **Right Slot:**
  - Quick Search Icon Button (`⌘K` / `/` product & DIN code search modal)
  - Primary Action Button: `Request Quote` (`#E87532` fill, `#242522` `600 SemiBold` text, `40px` height)
- **Active State:** `2px` bottom indicator bar in `#E87532` aligned flush to the bottom of the `72px` navbar.

### 6.2 Products Mega-Menu (Desktop)

- Full-width clean panel (`#FFFFFF`, `1px` bottom border `#A8AAA5`, subtle elevation `--shadow-panel`).
- **4-Column Architecture:**
  - Col 1–3: Grouped product categories (e.g., *Bolts & Socket Screws*, *Nuts & Washers*, *Studs, Specialty & Custom CNC*) — concise text links with DIN/ISO codes in `--color-text-secondary`.
  - Col 4: Quick links to *Materials & Grades*, *Thread Specifications*, and *Custom Drawing Manufacturing* + direct `Browse All 30+ Categories →` link.

### 6.3 Mobile Navigation Drawer (`< 1024px`)

- Full-height slide-over drawer (`100vw` max `400px` on tablet, `100vw` on mobile) on `#F5F3EE`.
- Accordion expand/collapse for `Products` (showing category groups without overwhelming scroll) and `Capabilities`.
- Fixed bottom utility bar inside drawer with `Request Quote` full-width CTA and clickable phone (`+91 93236 18548`).

### 6.4 Breadcrumbs

- Shown on all Category, Product Detail, Material, and Capability sub-pages.
- Format: `Home / Products / Bolts & Screws / Hex Bolts DIN 933` (`12px` Inter `500`, `/` separator in `#A8AAA5`, current item in `#242522`).

---

## 7. Button Styles

All buttons use `2px` sharp industrial corner radius (`border-radius: 2px`), `Inter 600 SemiBold`, zero uppercase shouting (sentence case or title case), and minimum `44px` touch target height on primary/mobile actions.

| Variant | Background | Text Colour | Border | Hover State | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Primary (Industrial Action)** | `#E87532` | `#242522` | `1px solid #E87532` | Background `#D46322`, subtle `1px` border `#B84E12` | Main conversion CTAs (`Request Quote`, `Submit RFQ`, `Add to Quote List`) |
| **Secondary (Charcoal Solid)** | `#242522` | `#F5F3EE` | `1px solid #242522` | Background `#383A35` | High-authority secondary actions (`Explore Catalogue`, `Download Spec Sheet`) |
| **Outline / Technical Ghost** | `transparent` | `#242522` | `1px solid #A8AAA5` | Border `#242522`, background `#ECE9E2` | Secondary filters, `View 3D Model`, `Compare Grades` |
| **Dark-Surface Primary** | `#E87532` | `#242522` | `none` | Background `#F08A4E` | Primary actions inside dark `#242522` sections & footer |
| **Text / Editorial Link** | `transparent` | `#242522` (`#B84E12` on hover) | Bottom `1px solid #E87532` (or arrow shift `4px`) | Arrow icon translates `+4px` right, underline thickens | `View full specifications →`, `Explore capability →` |
| **Icon / Utility Button** | `#FFFFFF` / `transparent` | `#242522` | `1px solid #D8D7D2` | Border `#242522`, bg `#ECE9E2` | 3D viewer controls, search trigger, modal close (`40px × 40px` min, `44px` on mobile) |

**Sizes:**
- `sm`: Height `36px`, padding `0 16px`, font `13px` (inline table actions, admin filters).
- `md` (Default): Height `44px`, padding `0 24px`, font `14px`.
- `lg`: Height `52px`, padding `0 32px`, font `15px` (hero CTAs, form submit).

---

## 8. Form Elements

Forms (RFQ / Contact / Custom Drawing Upload / Admin CRUD) prioritize clarity, zero ambiguity, and industrial reliability:

- **Input Geometry:** Height `44px` (`textarea` min-height `120px`), `border-radius: 2px`, `#FFFFFF` background, `1px solid #A8AAA5` border.
- **Labels:** Always visible above the field (never placeholder-only labels), `13px` Inter `600`, `#242522`, `8px` bottom margin. Required fields marked with a clean `#B84E12` asterisk `*`.
- **Focus State:** `border-color: #242522` + `2px` outer focus ring `#E87532` (`outline: 2px solid #E87532; outline-offset: 2px`).
- **Error State:** `border-color: #B42318`, inline error message below input in `12px` `#B42318` with small alert icon (`role="alert"`).
- **Select / Dropdowns:** Custom styled native select or accessible listbox with `1px` hairline menu border, `#ECE9E2` row hover, `#FDF2EB` selected indicator.
- **Technical Drawing / CAD File Dropzone (RFQ Page):**
  - Dashed `1px` border (`#A8AAA5`), `#FFFFFF` background, `24px` padding.
  - Explicitly states accepted formats (`PDF, STEP, IGES, DWG, DXF, PNG/JPG`) and max file size.
  - Displays uploaded filename, file size, and remove button cleanly on a `#ECE9E2` row.
- **Multi-Item Quote Builder Controls:** Clean inline quantity/size/grade repeater rows inside RFQ form so buyers can specify e.g. *Product + Thread Size (M3–M16) + Grade (SS 304 / SS 316 / 8.8 / 10.9 / 12.9) + Finish + Quantity*.

---

## 9. Product Specification Tables

Specification tables are a signature feature of Unipro Fasteners (matching Pages 3–5 of `ufpl catalogue.pdf`):

- **Container:** `#FFFFFF` surface, `1px solid #A8AAA5` outer border, `border-radius: 2px`.
- **Header Row:**
  - Background `#242522` (Charcoal), text `#F5F3EE`, `13px` Inter `600`, padding `12px 16px`, bottom border `2px solid #E87532` (reinforces industrial precision).
  - Unit labels `(mm)`, `(MPa)`, `(HRC)` clearly shown in parentheses on column headers in `#A8AAA5` / `#D8D7D2`.
- **Body Rows:**
  - Alternating `#FFFFFF` and `#F5F3EE` (or `#ECE9E2` subtle tint) with `1px solid #D8D7D2` horizontal hairlines.
  - All numeric cells use `tabular-nums`, right-aligned or cleanly center-aligned per column consistency; first identifier column (`Thread (d)` e.g., `M3`, `M4`... `M16`) left-aligned and bold (`Inter 600`).
  - Interactive row hover: `#FDF2EB` subtle highlight so engineers can trace wide rows effortlessly across columns.
- **Paired Engineering Drawing Column:** Where technical line drawings exist (as in catalogue pages 4–5), place the vector/diagram schematic adjacent to the table on desktop (`8 cols table / 4 cols schematic`) or directly above the table on mobile so symbols (`d`, `P`, `k`, `s`, `dk`, `t`, `m`, `e`) map visually to table headers.
- **Mobile Responsiveness:** First column (`Thread (d)` or `Property`) is `position: sticky; left: 0` with a subtle right-edge divider shadow when horizontally scrolled, preventing loss of row context on `390px` screens.

---

## 10. Product Image Treatments

Per `BRAND_GUIDELINES.md` and `DESIGN_GUIDELINES.md`:
- **Product Cutouts (Catalogue Cards & Detail Gallery):**
  - Clean studio photography on pure `#FFFFFF` background (`aspect-ratio: 4/3` or `1/1`), `1px solid #D8D7D2` frame border, zero artificial drop shadows or glowing halos.
  - Consistent object framing (`padding: 16px` internal breathing room around fastener silhouette).
  - Hover state on cards: subtle `1.03x` image scale inside `overflow: hidden` container + border darkens from `#D8D7D2` to `#242522`.
- **Manufacturing & Macro Thread Photography:**
  - Full-bleed or grid-aligned real industrial photography (cold forging dies, thread rolling machines, metallic steel threads).
  - Maintain natural steel/metallic colour fidelity—never apply heavy orange or neon colour filters over machinery or fastener photos.
  - When text overlays dark industrial photography (only where necessary, such as section headers), use a clean subtle bottom scrim `linear-gradient(to top, rgba(36,37,34,0.78), transparent)`—never full-card muddy tints.
- **Missing Asset Policy:** Where approved product photography is not yet supplied for a category, display a clean technical blueprint/schematic placeholder card (`#ECE9E2` background, `1px` border, DIN/ISO identifier + `Technical Drawing / Photo Pending` label) rather than fake AI-generated imagery.

---

## 11. Iconography

- **UI Icon Style:** Precision `1.5px` stroke outline icons (e.g., Lucide Icons), square/crisp geometric terminals, `20px` default (`16px` inline, `24px` feature blocks).
- **Custom Fastener & Engineering Icons:**
  - Minimalist `1.5px` stroke monochrome SVGs in `#242522` (with optional `#E87532` key feature highlight, such as thread pitch angle `55°` / `60°`, hex socket profile, or Torx drive).
  - Never use 3D glossy emojis or gradient-filled SaaS icons.

---

## 12. Borders & Elevation (Shadows)

Unipro relies on **structural borders** rather than drop shadows:

- **Primary Elevation Mechanism:** `1px solid --color-border-hairline` (`#D8D7D2`) or `--color-border-strong` (`#A8AAA5`).
- **Corner Radius Scale:**
  - Buttons, Inputs, Badges, Spec Tables, Cards: `2px` (`--radius-sm`) — crisp machined edge.
  - Modals, Mega-Menu, Chatbot Panel: `4px` (`--radius-md`).
  - Status Dots / Radio Buttons / Pills (only for small live status dots or filter chips): `9999px` (or `2px` rectangular industrial tags—prefer `2px` tags for material grades like `SS 316`, `10.9` to avoid generic rounded-pill clutter).
- **Shadows (Strictly Reserved for Floating Layers Only):**
  - `--shadow-none`: Cards, tables, sections (`none`).
  - `--shadow-overlay`: Mega-menu, dropdowns, tooltips (`0 8px 24px rgba(36, 37, 34, 0.08)`).
  - `--shadow-modal`: Search command palette, RFQ confirmation modal, Unipro Assist chatbot drawer (`0 16px 40px rgba(36, 37, 34, 0.14)`).

---

## 13. Hover & Focus States

- **Keyboard Focus (`:focus-visible`):** Universal `2px solid #E87532` with `2px` offset (`outline-offset: 2px`) on light surfaces, or `2px solid #F5F3EE` on `#E87532` buttons so focus is always unmistakable.
- **Interactive Cards (Product / Category / Industry):**
  - Default: `#FFFFFF` bg, `1px solid #D8D7D2`.
  - Hover: Border shifts to `#242522`, top or left `2px` `#E87532` accent bar reveals cleanly, title colour holds `#242522`, action arrow shifts `+4px` horizontally.
- **Table Rows:** Subtle `#FDF2EB` row highlight on hover; no layout shift.
- **3D Viewer Controls:** High-contrast button group with active toggle state filled `#242522` text `#F5F3EE` and `#E87532` indicator dot.

---

## 14. Animation Principles

Every animation must serve spatial orientation or user feedback:

- **Timing & Easing:**
  - Micro-interactions (buttons, border transitions, arrow shifts): `150ms cubic-bezier(0.2, 0, 0, 1)`
  - Panel/Accordion/Mega-menu transitions: `220ms cubic-bezier(0.2, 0, 0, 1)`
  - Purposeful Scroll Reveals (editorial sections, stat counters): `450ms cubic-bezier(0.16, 1, 0.3, 1)` with subtle `12px` vertical translation (`translateY(12px) → 0`) triggered once on viewport entry.
- **Prohibited Motion:** No continuous pulsing blobs, no infinite bouncing scroll arrows, no parallax gimmicks that hurt scroll performance, no multi-second entrance delays.
- **3D Fastener Viewer Motion (Initial Hex Bolt Prototype):** Smooth damped `360°` orbit rotation (`enableDamping: true`), zoom, verified diameter (`M3–M16` from Catalogue Page 4 Table 1) and illustrative length preview (`8–150 mm` overall plant envelope — explicitly labeled enquiry-confirmable, never implying every diameter supports every length), toggleable technical dimension annotations for verified values (`d`, `P`, `k`, `s`) plus illustrative `L`, and clear thread visualization. Optional slow idle turntable (`0.3 rad/s`) pauses immediately on user pointer interaction or when `prefers-reduced-motion` is enabled.
- **Reduced Motion:** Wrap scroll animations and turntable rotation in `@media (prefers-reduced-motion: reduce)` to snap instantly with zero motion discomfort.

---

## 15. Accessibility Guidelines (WCAG 2.1 Level AA)

1. **Contrast Enforcement:** Minimum `4.5:1` for body/small text and `3:1` for large headings, UI borders, and icons. Never place `#FFFFFF` text on `#E87532` for small buttons; never use `#A8AAA5` for readable text.
2. **Semantic Landmarks & Tables:** Proper `<header>`, `<nav>`, `<main>`, `<footer>`, `<caption>`, `<th scope="col">`, and `<th scope="row">` on all DIN/ISO and Material comparison tables so screen readers announce exact thread-to-dimension pairs (e.g., *"M8, Pitch P: 1.25 mm"*).
3. **Keyboard Operability:**
   - Full `Tab` / `Shift+Tab` / `Escape` support across Mega-menu, Search modal, Filters, and Unipro Assist chatbot.
   - Skip-to-main-content link visible on first `Tab`.
   - 3D Product Viewer includes accessible keyboard controls (`Arrow` keys to rotate, `+`/`-` to zoom, `R` to reset camera) plus a fallback static technical drawing/photo view.
4. **Form Accessibility:** Programmatic `<label for="...">`, `aria-describedby` for unit hints and error messages, `aria-live="polite"` on RFQ submission and quote list updates.
5. **Touch Targets:** Minimum `44px × 44px` interactive area on all mobile buttons, links, filter checkboxes, and drawer triggers.
