# UNIPRO FASTENERS PVT. LTD. — HOMEPAGE WIREFRAME SPECIFICATION

**Version:** 1.0 (Initial Exploratory Wireframe — Superseded by `HOMEPAGE_DESIGN_SPEC.md`)  
**Authoritative Spec:** See [HOMEPAGE_DESIGN_SPEC.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/HOMEPAGE_DESIGN_SPEC.md) and [DATA_VERIFICATION.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/DATA_VERIFICATION.md) for the corrected Phase 1 scope (8 initial product families, single Hex Bolt 3D prototype with illustrative length preview, `assets/brand/unipro-logo.png`, separated Material/Finish selectors, pending standard mappings, and contact/claim verification gates).  
**Canvas:** `#F5F3EE` (Warm Off-white) | **Grid:** 12-Col Desktop (`1360px` max container), 8-Col Tablet, 4-Col Mobile  
**Design Approach:** Editorial Industrial Catalogue — asymmetric layouts, hairline structural rules (`1px solid #D8D7D2` / `#A8AAA5`), real fastener photography, and high-density technical tables. No generic SaaS hero gradients, floating shapes, or rounded testimonial carousels.

---

## Page Flow Overview

```text
01. Top Navigation (Sticky 72px)
02. Editorial Hero (7/5 Split + Grounded Spec Bar)
03. Company Introduction (5/7 Asymmetric Editorial + Heritage Note)
04. Product Category Showcase (Index Rail + 3-Col Clean Grid across 6 Core Families)
05. Featured Products (Interactive 3D / Studio Preview + Live Spec Snippet)
06. Manufacturing Capabilities (Dark Charcoal Band #242522 — Forging, Threading, CNC & Finishes)
07. Materials & Grades (Interactive Grade Comparison Switcher: SS / High Tensile / Specialty)
08. Industries Served (Editorial 3-Col Structured Index of 15 Verified Sectors)
09. Company Statistics (4-Column Tabular Hairline Strip — Verified Catalogue Metrics)
10. Enquiry & Custom Drawing Section (Split Direct RFQ / Drawing Upload / Direct Plant Contact)
11. Footer (Dark Charcoal #242522 — Structured 4-Col Utility + Plant Address + AVS Sub-Brand Note)
```

---

## Section 1: Navigation (`72px` Sticky Header)

```text
+---------------------------------------------------------------------------------------------------+
| [UF LOGO]             Products v    Capabilities v    Industries    About    Contact   [Q] [Quote]|
+---------------------------------------------------------------------------------------------------+
```

- **Purpose:** Instant orientation for engineers and procurement buyers; one-click access to the Product Catalogue, technical capabilities, search, and quotation.
- **Layout:** Full-bleed sticky header (`72px` desktop, `64px` mobile) on `#F5F3EE` with `1px solid #D8D7D2` bottom hairline. Content locked to `1360px` container. Left: UF Monogram logo (`36px` height). Center: 5 concise links (`24px` gap). Right: Search icon trigger (`⌘K`) + Primary `#E87532` CTA button (`Request Quote` in `#242522` bold text).
- **Content:** `Products` (mega-menu), `Capabilities` (dropdown: Manufacturing, Materials & Grades, Quality & Engineering), `Industries`, `About`, `Contact`.
- **Interactions:**
  - Hovering/clicking `Products` opens a clean full-width `#FFFFFF` mega-menu grouping the 30+ catalogue categories with DIN/ISO codes and a direct link to `/products`.
  - Pressing `⌘K` or clicking the search icon opens an instant search palette filtering categories, DIN/ISO numbers, and grades.
  - Below `1024px`, center links collapse into a full-height slide-over drawer with accordions and a sticky bottom `Request Quote` + Click-to-Call bar.

---

## Section 2: Hero Section (Asymmetric Split + Technical Spec Strip)

```text
+---------------------------------------------------------------------------------------------------+
|  INDUSTRIAL FASTENERS MANUFACTURING · EST. 2000                                                   |
|                                                                                                   |
|  [7 COLS: EDITORIAL COPY]                               [5 COLS: VISUAL FRAME]                    |
|  Precision. Reliability.                                +---------------------------------------+ |
|  Engineering.                                           |                                       | |
|                                                         |  High-res real photography of         | |
|  Cold-forged Stainless Steel (SS 304, SS 316) and       |  precision stainless steel &          | |
|  High Tensile (8.8, 10.9, 12.9) fasteners               |  socket/hex fasteners on clean        | |
|  manufactured from M3 to M16 at 2M+ pieces/day.         |  machined steel / studio surface      | |
|                                                         |  (1px #A8AAA5 frame, 2px radius)      | |
|  [Explore Catalogue ->]   [Request Quote]               |  [Interactive 3D Preview Badge]       | |
|                                                         +---------------------------------------+ |
+---------------------------------------------------------------------------------------------------+
|  SIZE RANGE: M3 × 8 – M16 × 150  |  CAPACITY: 2M PCS / DAY  |  TECHNOLOGY: MULTI-STAGE COLD FORGE |
+---------------------------------------------------------------------------------------------------+
```

- **Purpose:** Immediately establish what Unipro manufactures, at what scale and tolerance range, without vague slogans or stock SaaS illustrations.
- **Layout:** `12`-column asymmetric split (`7 cols` left typography / `5 cols` right photography frame, `gap: 32px`, `padding-top: 64px`, `padding-bottom: 48px` on `#F5F3EE`), anchored by a full-container `1px` top-and-bottom bordered specification strip. Mobile stacks `visual frame` below headline & primary CTAs.
- **Content:**
  - Eyebrow: `UNIPRO FASTENERS PVT. LTD. · EST. 2000`
  - `<h1>` (`--type-display-xl`, `56px` Manrope 700): `Precision. Reliability. Engineering.`
  - Sub-headline (`--type-lead`, max `54ch`): Concise statement covering Stainless Steel (`SS 304`, `SS 316`), High Tensile (`8.8`, `10.9`, `12.9`), multi-stage high-speed cold forging, and custom engineering-drawing parts.
  - Primary CTA: `Explore Product Catalogue` (`#242522` Charcoal solid button) + Secondary CTA: `Request a Quote` (`#E87532` Industrial Orange solid button).
  - Visual Frame: Authentic macro industrial photography of precision fasteners (from verified Unipro photography) with an optional small corner tag linking to an interactive 3D fastener preview.
  - Grounded Spec Strip (3–4 cells divided by `1px` vertical rules): `Size Range: M3 × 8 to M16 × 150` | `Daily Capacity: 2 Million Pieces` | `Core Grades: SS 304 / 316 · 8.8 / 10.9 / 12.9` | `Customisation: Customer Drawings (Cold Forge + CNC)`.
- **Interactions:**
  - Subtle `12px` upward settle on initial load (`450ms`, skipped if `prefers-reduced-motion`).
  - Clicking the visual frame's `Inspect in 3D` trigger opens an interactive 3D fastener preview modal or scrolls smoothly to the Featured Products 3D stage.

---

## Section 3: Company Introduction (`01 / COMPANY PROFILE`)

```text
+---------------------------------------------------------------------------------------------------+
|  01 / ABOUT UNIPRO                                                                                |
|---------------------------------------------------------------------------------------------------|
|  [5 COLS: STICKY SECTION HEADER]        [7 COLS: EDITORIAL NARRATIVE + SNAPSHOT]                  |
|                                                                                                   |
|  Twenty-five years of                   Unipro Fasteners Pvt. Ltd. (formerly AVS Fasteners)       |
|  high-speed cold forging                was established in 2000. Operating from Vasai East,       |
|  in Vasai East.                         Maharashtra, we manufacture stainless steel and high      |
|                                         tensile fasteners using multi-stage cold-forge tech...    |
|  [Read Company Story ->]                                                                          |
|                                         +-------------------------------------------------------+ |
|                                         |  Legacy Sub-Brand: AVS Fasteners                      | |
|                                         |  Custom Work: Partial Forged – CNC Finished           | |
|                                         |  Tooling: In-House Carbide Die Management Tool Room   | |
|                                         +-------------------------------------------------------+ |
+---------------------------------------------------------------------------------------------------+
```

- **Purpose:** Ground Unipro's heritage, geographic reality, and engineering credibility early in the page.
- **Layout:** Asymmetric `5 / 7` column split (`padding-block: 80px`). Left column uses a sticky heading + editorial link (`top: 96px`). Right column presents crisp two-paragraph editorial copy (`max-width: 62ch`) followed by a `1px` bordered 3-row technical summary block (`#FFFFFF` background).
- **Content:** Verified facts from `BRAND_GUIDELINES.md` and `ufpl catalogue.pdf`: Est. 2000, formerly AVS Fasteners (explicitly noted as sub-brand), SS 304/316 + 8.8/10.9/12.9/MS range, Vasai East manufacturing facility, and customer-drawing customization.
- **Interactions:** `Read Company Profile →` editorial text link navigates to `/about` with a `4px` arrow shift on hover.

---

## Section 4: Product Category Showcase (`02 / PRODUCT RANGE`)

```text
+---------------------------------------------------------------------------------------------------+
|  02 / PRODUCT CATEGORIES                                                  [View All 30+ Categories]|
|---------------------------------------------------------------------------------------------------|
|  [ Hex & Heavy Bolts ]   [ Socket & Drive ]   [ Nuts & Washers ]   [ Studs & Specialty ]  [ CNC ] |
+---------------------------------------------------------------------------------------------------+
|  +---------------------------+  +---------------------------+  +---------------------------+      |
|  | [Studio Cutout on #FFF]   |  | [Studio Cutout on #FFF]   |  | [Studio Cutout on #FFF]   |      |
|  |                           |  |                           |  |                           |      |
|  | DIN 933                   |  | DIN 912                   |  | DIN 7991                  |      |
|  | Hex Bolts                 |  | Allen Bolts (Socket Cap)  |  | Allen CSK Screws          |      |
|  | M3 – M16 · SS / HT        |  | M3 – M16 · SS / HT        |  | M3 – M16 · SS / HT        |      |
|  | View Specs ->             |  | View Specs ->             |  | View Specs ->             |      |
|  +---------------------------+  +---------------------------+  +---------------------------+      |
|  +---------------------------+  +---------------------------+  +---------------------------+      |
|  | ISO 7380 Button Head      |  | Hex Nut                   |  | Flange Bolts & Nuts       |      |
|  +---------------------------+  +---------------------------+  +---------------------------+      |
+---------------------------------------------------------------------------------------------------+
```

- **Purpose:** Present Unipro's 30+ product categories clearly without dumping 30 identical cards onto the homepage.
- **Layout:** Section header with top `1px` rule and right-aligned `View All Categories →` link. Below it: clean horizontal category-family filter tabs (`5` families + `All Core`) followed by a `3-column` architectural grid (`2 cols` tablet, `1 col` mobile, `24px` gap) displaying 6 representative categories per tab on `#FFFFFF` cards with `1px solid #D8D7D2` borders (`2px` radius).
- **Content:** Drawn strictly from Catalogue Page 4:
  - *Hex & Heavy Bolts:* Hex Bolts DIN 933, Heavy Hex Bolts, Flange Bolts, Collar Bolts, Carriage Bolts, Dome Bolts, Shoulder Bolts
  - *Socket & Drive Screws:* Allen Bolts DIN 912, Allen CSK DIN 7991, Button Head ISO 7380, Grub Screw DIN 915, Torx Socket Cap Screw, Torx Drive CSK
  - *Nuts & Washers:* Hex Nut, Flange Nut, Lock Nut, Nylock Nuts, Plain Washers, Spring Washers
  - *Studs, Bent & Security:* Full / Half Thread Studs, S / T / U / V Bolts, Security Fasteners, Clinch Stud / Clinch Nut / Weld Stud, Self-Tapping / Self-Drilling / Tri-Lobular Screws, Machine Screws, Machine Drive Chains
  - *CNC & Custom:* Multi-axis CNC jobs, Knobs, Edge Grips, Knurled Inserts, Dowel Pins, Mould Inserts
- **Interactions:**
  - Clicking category tabs dynamically swaps the 6 displayed category cards smoothly (`150ms` cross-fade) with an accessible `tablist` pattern.
  - Card hover: `1px` border shifts from `#D8D7D2` to `#242522`, top `2px` `#E87532` indicator bar appears, image zooms subtly (`1.03x`).
  - Clicking any card routes to `/products/[category-slug]`.

---

## Section 5: Featured Products & Interactive Spec Preview (`03 / PRECISION IN DETAIL`)

```text
+---------------------------------------------------------------------------------------------------+
|  03 / FEATURED SPECIFICATIONS                                                                     |
|---------------------------------------------------------------------------------------------------|
|  [6 COLS: INTERACTIVE 3D / PHOTO STAGE]         [6 COLS: SELECTOR + LIVE DIN TABLE PREVIEW]       |
|  +-----------------------------------------+    Select Fastener:                                  |
|  |                                         |    [Hex Bolt DIN 933] [Allen DIN 912] [CSK DIN 7991] |
|  |      Interactive 3D Fastener Model      |    [Button ISO 7380]  [Hex Nut]                      |
|  |      (Orbit / Zoom / Material Finish)   |                                                      |
|  |                                         |    Thread(d) | Pitch(P) | Head(k) | Across Flats(s)  |
|  |  [SS 316] [Blackodised] [Zinc Yellow]   |    M3        | 0.5      | 2.0     | 5.5              |
|  |  [Iso] [Top] [Side]        [Reset 3D]   |    M4        | 0.7      | 2.8     | 7                |
|  +-----------------------------------------+    M5        | 0.8      | 3.5     | 8                |
|                                                 M6        | 1.0      | 4.0     | 10               |
|                                                 M8        | 1.25     | 5.3     | 13               |
|                                                 ... M10–M16                                       |
|                                                 [Open Full Product Page ->]   [Add to Quote]      |
+---------------------------------------------------------------------------------------------------+
```

- **Purpose:** Demonstrate Unipro's interactive 3D engineering inspection and verified dimensional tables right on the homepage—turning the site from a static brochure into an engineering utility.
- **Layout:** `6 / 6` column split (`padding-block: 96px`). Left column is a square/4:3 `#FFFFFF` stage (`1px solid #A8AAA5`) housing the interactive 3D fastener viewer (with graceful fallback to the verified technical schematic + studio photo). Right column houses 5 quick-switch tabs corresponding to the **5 verified dimensional tables in the catalogue** (`Hex Bolt DIN 933`, `Allen Bolt DIN 912`, `Allen CSK DIN 7991`, `Button Head ISO 7380`, `Hex Nut`) plus a compact preview of rows `M3–M8` (expandable to `M16`) and direct links to the full product page.
- **Content:** 100% real dimensional data from Catalogue Pages 4–5 (`d`, `P`, `k`, `s`, `dk`, `t`, `m`, `e`).
- **Interactions:**
  - Switching fastener tabs updates both the 3D model/schematic on the left and the dimensional table on the right.
  - Inside the 3D stage: pointer drag to orbit, scroll/pinch to zoom, finish material pills (`SS 304/316`, `Blackodised`, `Zinc Yellow`), camera preset buttons (`Iso`, `Top`, `Side`), and keyboard arrow support.

---

## Section 6: Manufacturing Capabilities (`04 / MANUFACTURING & TOOLING`)

```text
+---------------------------------------------------------------------------------------------------+
|  [DARK CHARCOAL BAND: #242522 BACKGROUND · #F5F3EE TEXT]                                          |
|  04 / MANUFACTURING CAPABILITIES                                                                  |
|---------------------------------------------------------------------------------------------------|
|  [5 COLS: EDITORIAL + INFRASTRUCTURE PHOTO]     [7 COLS: 4-BLOCK CAPABILITY MATRIX]               |
|  Multi-stage cold forging                       01 / Cold Forging & Thread Rolling                |
|  meets precision CNC finishing.                 Multi-stage cold forge & thread roll M3–M16.      |
|                                                 ------------------------------------------------- |
|  +----------------------------------------+     02 / In-House Carbide Tool Room                   |
|  | Real Photo: Multi-Stage Cold Forge     |     Certified imported/Indian tooling & die mgmt.     |
|  | Machine / Thread Rolling Equipment     |     ------------------------------------------------- |
|  | (From Catalogue Page 7)                |     03 / Custom & Partial Forged – CNC Finished       |
|  +----------------------------------------+     Manufactured strictly to customer drawings.       |
|                                                 ------------------------------------------------- |
|  [Explore Full Capabilities ->]                 04 / Heat Treatment & 13 Surface Finishes         |
|                                                 Solution annealing, Dacromet, Zinc Flake, ENP...  |
+---------------------------------------------------------------------------------------------------+
```

- **Purpose:** Break visual monotony with a high-authority dark `#242522` editorial band highlighting Unipro's core industrial machinery, tooling discipline, and secondary finishing processes.
- **Layout:** Full-bleed `#242522` band (`padding-block: 96px`). Inner `1360px` grid split `5 / 7`: Left displays section heading, authentic machinery photography (Catalogue Page 7 cold-forging & thread-rolling equipment), and CTA; Right lists 4 numbered capability rows separated by `1px solid #3C3E39` dividers.
- **Content:** Verified items from Catalogue Page 7:
  - Multi-Stage High Speed Cold Forge Machine (`M3` to `M16`) & High Speed Thread Rolling Machine (`M3` to `M16`).
  - Certified Imported & Indian forging/threading tools + Fully equipped tool room for Carbide Die Management + Finishing & QC departments.
  - Custom Fasteners (Customer engineering drawings, Partial Forged – CNC Finished) & Other Components (Multi-axis CNC jobs, Knobs, Edge Grips, Knurled Inserts, Dowel Pins, Mould Inserts).
  - Heat Treatments (`Solution Annealing`, `Through Hardening`, `Case Hardening`, `Vacuum Hardening`) & Finishes (`Natural`, `Oil`, `Blackodised`, `Trivalent Blue/Yellow`, `Olive Green`, `Dacromet`, `Electro Polished`, `Zinc Black`, `HDG`, `GI Plating`, `Zinc Flake`, `ENP`).
- **Interactions:** Each capability row expands inline (accordion) or links directly to `/capabilities#[section]` to show the full finish/heat-treatment tags without cluttering the homepage.

---

## Section 7: Materials & Grades (`05 / METALLURGY & GRADES`)

```text
+---------------------------------------------------------------------------------------------------+
|  05 / MATERIALS & GRADES                                                  [Full Grades Reference ->]|
|---------------------------------------------------------------------------------------------------|
|  [ Stainless Steel (SS 304 vs SS 316) ]   [ High Tensile (8.8 / 10.9 / 12.9) ]   [ Specialty Alloys ]
+---------------------------------------------------------------------------------------------------+
|  PROPERTY                 | SS 304                        | SS 316                                |
|---------------------------|-------------------------------|---------------------------------------|
|  Composition              | ~18% Cr, 8% Ni                | ~16-18% Cr, 10-14% Ni, 2-3% Mo        |
|  Corrosion Resistance     | Normal atm., fresh water...   | Superior against chlorides & acids    |
|  Pitting & Crevice        | Prone in chloride env.        | Much more resistant (molybdenum)      |
|  Relative Cost            | Lower                         | ~40–60% higher                        |
+---------------------------------------------------------------------------------------------------+
|  Also manufactured in: SS 304 Cu2 · SS 302 CHQ · SS 409 · SS 410 · B7 / B8 / B8M · MS · Brass ... |
+---------------------------------------------------------------------------------------------------+
```

- **Purpose:** Give engineers immediate access to verified metallurgical comparison data to choose the right grade before requesting a quote.
- **Layout:** Full-container `12`-column editorial block on `#F5F3EE`. Header row + 3 clean interactive comparison tabs + `#FFFFFF` structured specification comparison table (`1px solid #A8AAA5`) + compact bottom ribbon listing all 21 grades manufactured.
- **Content:** Exact data from Catalogue Pages 2–3:
  - Tab 1: **SS 304 vs. SS 316**
  - Tab 2: **High Tensile 8.8 / 10.9 / 12.9** (800 / 1000 / 1200 MPa tensile, yield, HRC hardness, typical steel, typical use)
  - Tab 3: **Specialty Alloys** (`Super Duplex S32750/S32760`, `Monel 400/K-500`, `Inconel 625/718`, `Titanium Gr 2/Gr 5`, `Aluminium 6061-T6/7075-T6`)
  - Bottom tag strip listing the remaining catalogue grades (`SS 304 Cu2`, `SS 302`, `SS 409`, `SS 410`, `Grade 4.6`, `Grade 5`, `Grade 8`, `High UTS SS`, `B7`, `B8`, `B8M`, `Brass & Copper`, `MS`).
- **Interactions:** Tab switching updates the comparison table immediately (`aria-selected` tab pattern). Clicking any grade tag routes to `/products?grade=[grade]` or `/materials#[grade]`.

---

## Section 8: Industries Served (`06 / LINKED INDUSTRIES`)

```text
+---------------------------------------------------------------------------------------------------+
|  06 / INDUSTRIES SERVED                                                                           |
|  Engineered fastening solutions across fifteen core industrial sectors.                           |
|---------------------------------------------------------------------------------------------------|
|  01  Oil & Gas               ->  |  06  Solar Energy Infra       ->  |  11  Railways              |
|  02  Construction Infra      ->  |  07  Electrical & Electronics ->  |  12  Medical Equipment     |
|  03  Automobile              ->  |  08  Pharmaceutical Infra     ->  |  13  Industrial Equipment  |
|  04  Fabrication             ->  |  09  Home Equipment           ->  |  14  Ship Building         |
|  05  Aerospace               ->  |  10  Wind Energy Infra        ->  |  15  All Walks of Engg.    |
+---------------------------------------------------------------------------------------------------+
```

- **Purpose:** Show breadth of industrial application cleanly without 15 bloated stock-photo cards.
- **Layout:** `3`-column structured typographic ledger (`5` rows per column on desktop, `2` cols tablet, `1` col mobile) separated by `1px solid #D8D7D2` horizontal hairlines (`padding-block: 80px`). Each row has an index number (`01`–`15`) in `#575953`, sector name in `#242522` Manrope `600`, and subtle right arrow.
- **Content:** All 15 exact Linked Industries from Catalogue Page 8.
- **Interactions:** Hovering a row highlights it with a `#FDF2EB` subtle tint, shifts the `#E87532` left bar / arrow `+4px`, and optionally displays a compact tooltip/preview of typical grades used (or clicking navigates to `/industries#[slug]`).

---

## Section 9: Company Statistics (`07 / SCALE & CAPACITY`)

```text
+---------------------------------------------------------------------------------------------------+
|  2000                    |  2 Million              |  M3 × 8 – M16 × 150     |  250+               |
|  Year Established        |  Pieces / Day Capacity  |  Cold Forged Size Range |  Projects Annually  |
+---------------------------------------------------------------------------------------------------+
```

- **Purpose:** Provide an unmistakable, verifiable quantitative summary of Unipro's operational scale.
- **Layout:** Horizontal 4-column hairline-divided strip (`border-top: 1px solid #242522; border-bottom: 1px solid #242522`, `2 × 2` grid on tablet/mobile) with generous vertical padding (`48px` per cell).
- **Content (Strictly Catalogue-Verified Snapshot):**
  1. `2000` — Year Established (Formerly AVS Fasteners)
  2. `2M` — Pieces Daily Capacity (Multi-Stage Cold Forging)
  3. `M3–M16` — Diameter Range (`M3 × 8` to `M16 × 150`)
  4. `250+` — Projects Completed Annually
- **Interactions:** Static clarity by default; optional smooth count-up on first scroll entry (`450ms`, skipped under `prefers-reduced-motion`). No fake metrics or unverifiable client counts.

---

## Section 10: Enquiry & Custom Drawing Section (`08 / REQUEST A QUOTATION`)

```text
+---------------------------------------------------------------------------------------------------+
|  08 / ENQUIRY & QUOTATION                                                                         |
|---------------------------------------------------------------------------------------------------|
|  [5 COLS: DIRECT PLANT CONTACT & GUIDANCE]      [7 COLS: COMPACT RFQ / DRAWING FORM ON #FFFFFF]   |
|                                                                                                   |
|  Need standard DIN fasteners or                 Name *                    Company Name *          |
|  custom drawing manufacturing?                  [______________________]  [_____________________] |
|                                                 Email *                   Phone *                 |
|  Direct Quotes & Inquiries:                     [______________________]  [_____________________] |
|  +91 93236 18548                                Product / Grade / Size Summary *                  |
|  +91 93236 18547                                [_______________________________________________] |
|  ufplalways@gmail.com                           Attach Engineering Drawing (PDF/DWG/STEP) [Upload]|
|                                                 [ Submit Quotation Request ]   [Open Full RFQ ->] |
+---------------------------------------------------------------------------------------------------+
```

- **Purpose:** Convert engineering and procurement visitors directly from the homepage without forcing extra navigation clicks, while offering a path to the full multi-item `/rfq` builder.
- **Layout:** Asymmetric `5 / 7` split (`padding-block: 96px`). Left: Editorial prompt + verified Vasai East contact details (`+91 93236 18548`, `+91 93236 18547`, `ufplalways@gmail.com`). Right: `#FFFFFF` crisp form panel (`1px solid #A8AAA5`, `32px` padding).
- **Content:** Compact 5-field inquiry form + optional drawing attachment dropzone + `Submit Quotation Request` (`#E87532` fill, `#242522` bold text) + secondary link `Need multiple line items? Open Full RFQ Builder →`.
- **Interactions:** Real-time inline validation, file format check (`PDF, STEP, IGES, DWG, DXF, JPG, PNG`), loading state, and accessible confirmation banner with reference ID.

---

## Section 11: Footer (`#242522` Charcoal Foundation)

```text
+---------------------------------------------------------------------------------------------------+
|  [UF LOGO]                                                                                        |
|  UNIPRO FASTENERS PVT. LTD.                                                                       |
|  Manufacturers of Stainless Steel & High Tensile Fasteners                                        |
|---------------------------------------------------------------------------------------------------|
|  PRODUCTS             |  ENGINEERING            |  COMPANY             |  HEAD OFFICE & PLANT     |
|  Hex & Heavy Bolts    |  Cold Forging (M3-M16)  |  About Unipro        |  Gala 5 & 6, Ambaji Ind. |
|  Socket Cap & CSK     |  Materials & Grades     |  Industries Served   |  Estate, Patel Wadi,     |
|  Nuts & Washers       |  Thread Specifications  |  Request a Quote     |  Range Office, Vasai E., |
|  Studs & Specialty    |  Heat Treat & Finishes  |  Contact             |  Maharashtra 401208, IN  |
|  CNC & Custom Parts   |  Quality & Tool Room    |                      |  +91 93236 18548 / 547   |
|                       |                         |                      |  ufplalways@gmail.com    |
|---------------------------------------------------------------------------------------------------|
|  © Unipro Fasteners Pvt. Ltd. (Formerly AVS Fasteners)         Est. 2000 · Vasai East, India      |
+---------------------------------------------------------------------------------------------------+
```

- **Purpose:** Provide complete corporate contact accuracy, deep navigation across technical pages, and clear brand attribution.
- **Layout:** Full-bleed `#242522` Charcoal footer with `#F5F3EE` text, `1px solid #3C3E39` internal rules, 4 equal columns on desktop (`2 × 2` tablet, stacked accordion/list mobile).
- **Content:** Exact verified address (`Gala 5 & 6, Ambaji Industrial Estate, Patel Wadi, Range Office, Vasai East, Maharashtra, 401208, IN`), both phone numbers, `ufplalways@gmail.com`, and sub-brand attribution (`Formerly AVS Fasteners`). *(Note: Verify whether legacy `www.avsfast.com` will redirect or be retired before listing in footer.)*
- **Interactions:** Clickable `tel:` and `mailto:` links; subtle `#E87532` hover underline on navigation links; persistent `Unipro Assist` chat launcher sits cleanly `24px` above bottom-right edge without overlapping footer contact info.
