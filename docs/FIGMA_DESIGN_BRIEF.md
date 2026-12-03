# UNIPRO FASTENERS PVT. LTD. — FIGMA DESIGN BRIEF

**Version:** 1.0  
**Target Tools:** Figma (Variables, Auto Layout, Components, Interactive Prototyping)  
**Design References:** [DESIGN_SYSTEM.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/DESIGN_SYSTEM.md), [WEBSITE_SITEMAP.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/WEBSITE_SITEMAP.md), [HOMEPAGE_WIREFRAME.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/HOMEPAGE_WIREFRAME.md), [ufpl catalogue.pdf](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/assets/brand/ufpl%20catalogue.pdf)

---

## 1. File Organization & Page Structure in Figma

Organize the Figma file into clean, numbered pages so engineering handoff is unambiguous:

1. `00 — Cover & Brief` (Project metadata, brand positioning, asset verification checklist)
2. `01 — Foundations & Variables` (Colour variables, typography styles, 8px spacing tokens, grids, icons)
3. `02 — Core Components` (Navigation, buttons, inputs, spec tables, product cards, 3D viewer chrome, modals)
4. `03 — Public Web (Desktop 1440px)` (Homepage, Products Catalogue, Product Detail Page, Capabilities, Materials, Industries, About, RFQ, Contact)
5. `04 — Public Web (Tablet 768px & Mobile 390px)` (Responsive key flows: Homepage, Catalogue, Product Detail, Mobile Drawer, Chatbot)
6. `05 — Unipro Assist Chatbot` (Collapsed trigger, expanded desktop drawer, mobile fullscreen sheet, structured response states)
7. `06 — Admin Dashboard (Desktop 1440px)` (Login, Overview, RFQ Inbox & Detail, Product & Spec Table Editor, Media/3D Manager, Internal Reference)
8. `07 — Prototype Flows` (Annotated interaction flows ready for stakeholder review)

---

## 2. Frame & Grid Specifications

### 2.1 Desktop Frame Specifications
- **Frame Width:** `1440px`
- **Viewport Fold Guide:** `900px` horizontal guide (ensure Hero headline, value statement, visual frame, primary CTAs, and top edge of Spec Strip fit cleanly above `900px`).
- **Layout Grid (Public Web):**
  - Type: `Columns`, Count: `12`, Type: `Stretch` (inside `1312px` content width) or `Centered` (`max-width: 1360px` / `margin: 64px`)
  - Margin: `64px` left & right (`1312px` grid area)
  - Gutter: `24px`
- **Layout Grid (Admin Dashboard):**
  - Frame: `1440px × 900px` minimum height
  - Fixed Left Sidebar: `248px` (`#242522` Charcoal)
  - Fluid Main Workspace: `1192px` (`32px` padding, `12`-col inner grid with `24px` gutter)

### 2.2 Tablet & Mobile Specifications
- **Tablet Frame:** `768px` width (`900px` fold guide)
  - Layout Grid: `8 Columns`, Margin: `32px`, Gutter: `24px`
  - Navigation: `72px` header with Logo + Search + `Request Quote` + Hamburger Drawer trigger
- **Mobile Frame:** `390px` width (`844px` iPhone 14/15 reference fold guide)
  - Layout Grid: `4 Columns`, Margin: `16px`, Gutter: `16px`
  - Navigation: `64px` sticky header (Logo `32px` height + Search icon + Hamburger trigger; `Request Quote` moves inside drawer + sticky bottom/hero CTA)
  - Touch Targets: Minimum `44px × 44px` on every interactive element.

---

## 3. Design System Instructions for Figma Setup

### 3.1 Figma Variables
Create three variable collections matching [DESIGN_SYSTEM.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/DESIGN_SYSTEM.md):
- **`Brand Colours`:** `bg/canvas (#F5F3EE)`, `text/primary (#242522)`, `accent/orange (#E87532)`, `secondary/steel-grey (#A8AAA5)`, `surface/white (#FFFFFF)`.
- **`Semantic UI Colours`:** `surface/subtle (#ECE9E2)`, `surface/dark (#242522)`, `border/hairline (#D8D7D2)`, `border/strong (#A8AAA5)`, `text/secondary (#575953)`, `accent/hover (#D46322)`, `accent/text-accessible (#B84E12)`, `accent/tint (#FDF2EB)`, plus Status tokens (`success #2D6A4F`, `warning #9C6214`, `error #B42318`).
- **`Spacing & Radius`:** `space/4`, `space/8`, `space/16`, `space/24`, `space/32`, `space/48`, `space/64`, `space/96`, `radius/sm (2px)`, `radius/md (4px)`.

### 3.2 Typography Styles
- Load **Google Fonts: `Manrope`** (`600`, `700`) and **`Inter`** (`400`, `500`, `600`). *(Optionally include `Sora 600` for display metric tests, keeping `Manrope` as primary).*
- Enable OpenType **Tabular Numbers (`tnum`)** and **Lining Figures (`lnum`)** on all table cell, metric, and form number text styles.

### 3.3 Mandatory Guardrails for Designers
- **Logo Integrity:** Place the extracted `UF Monogram` (`assets/brand/unipro-logo.png`, `248 × 139 px` temporary raster) strictly unedited—do not trace, redraw, recolour, or upscale beyond clean proportions. On dark surfaces (`#242522` Footer), place inside a crisp `#F5F3EE` / `#FFFFFF` badge container until a high-resolution transparent original is supplied.
- **No Generic AI Aesthetics:** Reject pill-heavy pastel cards, blurred gradient blobs, glassmorphic overlays, neon glows, and unprompted decorative icons.
- **Authentic Data Only:** Populate spec tables exclusively with verified DIN/ISO numbers from `ufpl catalogue.pdf` Pages 3–6. For products without supplied photo/dimensional tables yet, use a clean `#ECE9E2` technical schematic placeholder labeled `Approved Asset Pending` rather than stock or AI-generated fastener renders.

---

## 4. Component Requirements (Variants & Auto Layout)

Build all core components using **Figma Auto Layout** and **Component Properties**:

1. **`Button`**
   - Variants: `Primary (#E87532 / #242522 text)`, `Secondary (#242522 / #F5F3EE text)`, `Outline (1px #A8AAA5)`, `Editorial Link (Text + Arrow)`
   - Sizes: `sm (36px)`, `md (44px)`, `lg (52px)`
   - States: `Default`, `Hover`, `Focus (2px #E87532 ring)`, `Disabled`
2. **`TopNavbar` & `ProductsMegaMenu`**
   - Desktop (`1440px`), Tablet (`768px`), Mobile (`390px`)
   - Mega-menu open state showing 4-column category groups + `Request Quote` CTA.
3. **`FormInput` / `Select` / `FileDropzone`**
   - States: `Default`, `Focused`, `Filled`, `Error (#B42318)`
   - Dropzone component showing empty drag state vs. attached CAD/PDF file chip.
4. **`ProductCard`**
   - Variants: `Grid Card` (`#FFFFFF`, `1px #D8D7D2`, `4:3` image frame, DIN/ISO badge, Title, Size Range `M3–M16`, Grade compatibility tags, `View Specs` + `+ Quote` trigger) and `Compact List Row` (for table/index view).
   - States: `Default`, `Hover` (`#242522` border + `2px #E87532` top bar).
5. **`SpecTable` (Header, Row, Sticky Column Cell)**
   - Header (`#242522` bg, `#F5F3EE` text, `2px #E87532` bottom border), alternating `#FFFFFF` / `#F5F3EE` rows, `Hover (#FDF2EB)` row variant, paired `TechnicalSchematicFrame` slot.
6. **`Interactive3DViewerFrame` (Initial Prototype: Hex Bolt Only)**
   - Light (`#FFFFFF`) & Dark (`#242522`) stage variants, `360°` orbit/zoom hint, camera preset toolbar (`Iso`, `Head / Flats`, `Side Profile`, `Thread Detail`, `Reset`), verified **Diameter (`M3–M16`)** selector (updating `d`, `P`, `k`, `s` from Catalogue Page 4 Table 1), **Illustrative Length Preview (`8–150 mm` envelope, explicitly marked enquiry-confirmable)**, toggleable **Technical Dimension Annotations** (verified `d`, `P`, `k`, `s` + illustrative `L` only), **Thread Visualization** mode, and `2D Drawing` fallback tab. *(Other Phase 1 products use verified 2D technical drawings / photo placeholders rather than 3D renders.)*
7. **`GradeBadge` & `StatusBadge`**
   - Sharp `2px` radius rectangular badges (never `9999px` generic pills) for grades (`SS 304`, `SS 316`, `8.8`, `10.9`, `12.9`) and admin RFQ statuses (`New`, `Reviewing`, `Quoted`, `Closed`).

---

## 5. Key Page & Module Layout Specifications

### 5.1 Homepage Layout (`1440px` / `768px` / `390px`)
Follow the final approved layout in [HOMEPAGE_DESIGN_SPEC.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/HOMEPAGE_DESIGN_SPEC.md):
- **Navigation (`72px`):** Temporary `unipro-logo.png` (`248 × 139 px` `UF Monogram`), 5 top links, `⌘K` search, `Request Quote` CTA.
- **Hero (`7 / 5` split):** `56px` Manrope headline (`Precision. Reliability. Engineering.`), concise subcopy, dual CTAs, `5`-col verified photo / Hex Bolt 3D preview entry frame, anchored by a `4`-cell hairline Spec Strip (`M3 × 8 – M16 × 150` overall envelope, Multi-Stage Cold Forging, SS/HT Focus Grades, Custom CNC).
- **Product Showcase (Phase 1 8-Family Grid + Interactive Hex Bolt 3D & Verified Spec Preview):**
  - Part A: Clean `4 × 2` (`8`-card) grid showcasing the **8 prioritized Phase 1 product families** (`Hex Bolts`, `Allen Bolts`, `CSK Bolts`, `Button Head Screws`, `Grub Screws`, `Hex Nuts`, `Washers`, `Studs`), showing `Grade & availability confirmed via RFQ` (no unverified stock badges or confirmed standard-to-table claims).
  - Part B: `6 / 6` Interactive Split featuring the **Hex Bolt 3D Prototype** (360° rotation, zoom, verified diameter `M3–M16`, illustrative length preview, verified dimension annotations, thread visualization) on the left and the 5 verified Page 4–5 tables on the right (with unlabelled table-to-standard mappings visibly marked *pending verification*).
- **Manufacturing Capabilities (`#242522` dark):** `5 / 7` split with real machinery photography + 4 capability rows distinguishing catalogue-stated equipment from **"Available heat treatments and surface finishes"**.
- **Materials & Grades:** 3-tab metallurgical comparison table (`SS 304 vs 316`, `8.8 / 10.9 / 12.9`, `Specialty Alloys`) + general 21-grade index strip + compatibility confirmation note.
- **Industries Served:** `3`-col numbered hairline ledger (`01`–`15`).
- **Company Introduction (`5 / 7` split):** Heritage since `2000`, `AVS Fasteners` sub-brand note, Vasai East facility, and verification-gated snapshot strip.
- **Enquiry Section (`5 / 7` split):** Vasai East contact info (marked operational validity pending confirmation) + `#FFFFFF` quick RFQ/drawing upload panel with separated Material and Surface Finish selectors.
- **Footer (`#242522` dark):** `#F5F3EE` logo badge (`unipro-logo.png`), `4`-col structured directory + address (pending confirmation) + AVS Fasteners attribution.

### 5.2 Product Catalogue Layout (`/products`)
- **Top Header Band:** Page title (`Product Catalogue`), concise scope note (`8 Core Fastener Families · Cold-Forged & Precision Manufactured`), active search bar (`Search by product name, DIN/ISO code, or thread size...`), and Grid/Index view toggle + active filter count.
- **Main Content (`3 / 9` Desktop Split; Drawer Filter on Tablet/Mobile):**
  - **Left Sticky Filter Rail (`3 cols`, `280px–300px`):** Accordion filter groups on `#FFFFFF` with `1px #D8D7D2` border:
    1. Phase 1 Families (`Hex Bolts`, `Allen Bolts`, `CSK Bolts`, `Button Head Screws`, `Grub Screws`, `Hex Nuts`, `Washers`, `Studs`) + Progressive Phase 2 toggle
    2. Standard (`DIN 933`, `DIN 912`, `DIN 7991`, `ISO 7380`, `DIN 915`)
    3. Thread Diameter (`M3`–`M16`)
    4. Material Grade (`SS 304`, `SS 316`, `8.8`, `10.9`, `12.9`, `MS`, `Specialty Alloys`)
    5. Thread Form (`Metric`, `BSW/BSF`, `UNC/UNF`)
    6. Surface Finish (`Natural`, `Blackodised`, `Dacromet`, `HDG`, `Zinc Flake`, etc.)
  - **Right Product Area (`9 cols`):** Active filter chips row (`Clear all`) + `3`-column `ProductCard` grid (`2`-col tablet, `1`-col mobile) + bottom progressive-catalogue & custom-drawing banner (`Need another DIN/ISO category or custom drawing part? Upload your engineering drawing →`).
  - **Floating Quote Tray (when ≥1 item added):** Compact bottom bar showing `N items selected for quote` + `Proceed to RFQ →`.

### 5.3 Product Detail Page Layout (`/products/[category]/[slug]`)
- **Breadcrumb Bar:** `Home / Products / [Category] / [Product Name]`
- **Above-the-Fold Split (`6 / 6` Desktop, Stacked Mobile):**
  - **Left Column (Sticky Media Stage):**
    - For **Hex Bolt**: `[ 3D Prototype ]` `[ Studio Photos ]` `[ 2D Drawing ]` (interactive 360° orbit, zoom, verified diameter `M3–M16`, illustrative length preview, verified dimension annotations `d, P, k, s`, thread visualization).
    - For **Other Phase 1 Products**: `[ 2D Technical Drawing ]` `[ Studio Photos / Schematic ]` (no fabricated 3D models at this stage).
    - Main `4:3` stage (`#FFFFFF`, `1px #A8AAA5` border) + thumbnail strip below.
  - **Right Column (Configuration & Technical Summary):**
    - Product Name + Category Standard Note (*standard-to-table mappings visibly marked pending verification where unconfirmed*) + Short engineering summary + `Grade & availability confirmed via RFQ` notice (never raw stock counts or unverified availability claims).
    - **Quote Configuration Panel (`#FFFFFF`, `1px #A8AAA5`):** Thread Size dropdown (`M3`–`M16`), Requested Length input (*enquiry-confirmable*), **Material / Grade** dropdown (independent selector), **Surface Finish** dropdown (independent selector, with note *"Compatibility varies by product & base material"*), Quantity field, and full-width `Add to Quote Request` (`#E87532`) + `Request Immediate Quote` (`#242522`).
- **Below-the-Fold Technical Sections:**
  - **Dimensional Specifications (`8 cols` Table + `4 cols` Dimension Legend Drawing):** Verified Page 4–5 table (`M3–M16`, noting `M14` omitted on Button Head table) with table-to-standard mapping labeled *pending verification*; clean `Specification details available on technical inquiry / RFQ` panel for Grub Screws, Washers, and Studs.
  - **Available Materials, Heat Treatments & Surface Finishes Grid:** Clean structured lists referencing `/materials` and noting per-product compatibility confirmation.
  - **Related Fasteners Row:** `3` complementary items (e.g., for `Hex Bolt DIN 933` → `Hex Nut`, `Plain Washers`, `Spring Washers`).

### 5.4 Private Admin Dashboard Layout (`1440px`)
Clean operational UI sharing the same Unipro typography (`Manrope` + `Inter`) and neutral tokens, optimised for data density:
- **Left Fixed Sidebar (`248px`, `#242522` Charcoal):**
  - UF Monogram + `UNIPRO ADMIN` label
  - Navigation groups: `Overview`, `RFQs (with unread badge)`, `Inquiries`, `Products & Specs`, `Categories`, `Materials & Finishes`, `Media & 3D Assets`, `Stock Reference (Internal)`, `Unipro Assist`, `Settings`.
  - Bottom signed-in staff profile + `Sign Out`.
- **Top Operational Bar (`64px`, `#FFFFFF`, `1px #D8D7D2` bottom border):** Breadcrumb title + Global Admin Search + `+ Add Product` quick action.
- **Key Admin Screens to Design in Figma:**
  1. **Overview Dashboard:** 4 clean KPI tiles (`Open RFQs`, `Pending Inquiries`, `Published Products`, `Missing Spec/3D Assets`), Recent RFQs table, and Quick Action links.
  2. **RFQ Inbox & Detail View:** Split or table + slide-over/page view showing Buyer Details, Requested Line Items, embedded **Engineering Drawing Preview** (`PDF`/image viewer + download), Status dropdown (`New → Reviewing → Quoted → Closed`), and Internal Notes log.
  3. **Product & Spec Table Editor:** Form tabs (`General Info`, `Dimensional Spec Table`, `Grades & Finishes`, `Photos & 3D .glb Model`) allowing row-by-row editing of `M3–M16` dimensions and instant `Draft / Published` toggle.

### 5.5 Unipro Assist Chatbot Layout
Design both desktop and mobile states without obstructing main CTAs:
- **Collapsed Trigger (All Public Pages):** Fixed `bottom: 24px; right: 24px` rectangular industrial button (`border-radius: 2px`, `#242522` bg, `#F5F3EE` text, `#E87532` 4px left accent stripe, chat/engineering icon + `Unipro Assist` label).
- **Desktop Expanded Drawer (`400px × 580px`, `max-height: calc(100vh - 96px)`):**
  - `#FFFFFF` container, `1px solid #242522`, `--shadow-modal`.
  - Header (`#242522`): `Unipro Assist` title + subtle `Catalogue & Engineering Assistant` subtitle + Minimize/Close buttons.
  - Message Feed (`#F5F3EE` subtle chat canvas):
    - Welcome card with 3 quick-start engineering prompts (`Compare SS 304 vs SS 316`, `DIN 912 M8 dimensions`, `Upload drawing for custom quote`).
    - Assistant bubbles (`#FFFFFF`, `1px #D8D7D2`) supporting structured mini spec tables, grade badges, and direct clickable links (`View Hex Bolt DIN 933 →`, `Open RFQ Form →`).
    - User bubbles (`#242522` fill, `#F5F3EE` text).
  - Footer Composer: `44px` input + `#E87532` Send icon button + micro disclaimer (`Retrieved from verified Unipro backend catalogue & availability tools. No pricing or raw stock figures; confirm custom specs via RFQ.`).
- **Mobile Expanded Sheet (`390px`):** Fullscreen modal overlay (`100vw × 100dvh`) with sticky header and keyboard-safe bottom input bar.

---

## 6. Interactive Prototype Requirements

Connect the following clickable flows in Figma Prototype mode (`Smart Animate`, `150ms–220ms Ease Out` — zero bouncy springs):

1. **Navigation & Search Flow:**
   - Hover/click `Products` in Navbar → opens `ProductsMegaMenu` → click `Hex Bolts DIN 933` or `Allen Bolts DIN 912` → routes to Product Detail Page.
   - Click Search icon (`⌘K`) → opens Search Overlay → click suggested `SS 316` or `DIN 933`.
2. **Homepage Interactive Controls:**
   - Interact with the **Hex Bolt 3D Prototype** (switch verified diameter `M3–M16` updating `d, P, k, s`, scrub illustrative length preview, toggle verified dimension annotations & thread view) and switch across the 5 verified Page 4–5 tables.
   - Switch between `SS 304 vs 316`, `8.8 / 10.9 / 12.9`, and `Specialty Alloys` tabs in Materials & Grades.
3. **Catalogue-to-RFQ Conversion Flow:**
   - On `/products`, filter Phase 1 families → click `Hex Bolts` → open Product Detail Page → select `M8`, requested length `40 mm (Confirmable)`, Material `SS 316`, Finish `Natural Finish` (independent selectors) → click `Add to Quote Request` → show Floating Quote Tray → navigate to `/rfq` with line item pre-filled + test `Upload Drawing` state.
4. **Mobile Responsive Flow:**
   - Open Hamburger Menu Drawer on `390px` frame → expand `Products` accordion → tap `Request Quote`.
5. **Unipro Assist Chatbot Flow:**
   - Click `Unipro Assist` trigger → open drawer → tap quick prompt (`Compare SS 304 vs SS 316` or `Check Hex Bolt DIN 933 M8 dimensions`) → view structured verified tool response → click `Request Quote` CTA inside response.
6. **Admin RFQ Triage Flow:**
   - Navigate from Admin Overview → click an `RFQ` row → open RFQ Detail with drawing preview → change status badge from `New` to `Quoted`.
