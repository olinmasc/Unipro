# UNIPRO FASTENERS PVT. LTD. — FINAL HOMEPAGE DESIGN SPECIFICATION

**Version:** 1.1 (Final Design Review Corrections Applied)  
**Status:** Pending Final Approval Prior to UI Implementation  
**Design & Data Sources:** [DESIGN_SYSTEM.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/DESIGN_SYSTEM.md), [DATA_VERIFICATION.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/DATA_VERIFICATION.md), [WEBSITE_SITEMAP.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/WEBSITE_SITEMAP.md), [ufpl catalogue.pdf](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/assets/brand/ufpl%20catalogue.pdf)

---

## Pre-Implementation Guardrails Applied

1. **Temporary Logo Asset (`assets/brand/unipro-logo.png`):** Uses the valid `248 × 139 px` black `UF Monogram` PNG extracted from the supplied workbook (`unipro-logo.jpg` is empty). **Do not redraw, trace, or recolour.** Treat as a temporary raster asset at crisp native/contained sizing until a high-resolution transparent original is supplied.
2. **Phase 1 Catalogue Scope:** Prioritizes the **8 approved initial families** (*Hex Bolts, Allen Bolts, CSK Bolts, Button Head Screws, Grub Screws, Hex Nuts, Washers, Studs*), with progressive Phase 2 categories referenced separately.
3. **Single Hex Bolt 3D Prototype & Verified Boundaries:** Interactive 3D visualization is scoped exclusively to **one Hex Bolt**. Diameter configurations (`M3–M16`) pull verified dimensions (`d`, `P`, `k`, `s`) from Catalogue Page 4 Table 1. Length configuration is explicitly labeled **illustrative preview / enquiry-confirmable** (never implying every diameter supports every length between `8 mm` and `150 mm`, and never inventing thread length `b` or unprinted tolerances).
4. **Standards Verification Alignment:** Unlabelled dimensional tables on Catalogue Pages 4–5 are **not** presented as confirmed DIN/ISO mappings; any standard mapping awaiting confirmation (`DIN 933`, `DIN 912`, `DIN 7991`, `ISO 7380`, Hex Nut governing standard) is visibly marked **Standard mapping pending verification** per [DATA_VERIFICATION.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/DATA_VERIFICATION.md).
5. **Material vs. Finish Separation & Grade Compatibility:** Material/Grade selection (`SS 304`, `SS 316`, `8.8`, `10.9`, `12.9`, etc.) is strictly separated from Surface Finish selection (`Blackodised`, `GI Plating`, `Dacromet Coated`, etc.). Product-to-grade and material-to-finish compatibility are marked **Subject to company confirmation / Confirm via RFQ**.
6. **In-House vs. Offered Processes:** Manufacturing capabilities distinguish catalogue-stated equipment/departments from **"Available heat treatments and surface finishes"** until in-house vs. outsourced execution is confirmed.
7. **Inventory, Availability & Contact Confirmation:** Zero internal stock quantities or unverified public availability statuses are shown. Catalogue-sourced contact details are included provisionally and flagged for operational verification before production launch.

---

## Page Architecture Summary (Desktop `1440px`)

| Order | Section | Background Surface | Grid Split | Primary Objective |
| :--- | :--- | :--- | :--- | :--- |
| 01 | Navigation | `#F5F3EE` (sticky) | Full-width (`1360px` inner) | Brand mark, Phase 1 catalogue access, search, and RFQ CTA |
| 02 | Hero Section | `#F5F3EE` | `7 / 5` Split + 4-Cell Spec Strip | Establish manufacturing positioning & launch Hex Bolt 3D / RFQ |
| 03 | Product Showcase | `#F5F3EE` | `4 × 2` Grid + `6 / 6` 3D/Spec Stage | Present 8 core families + interactive Hex Bolt 3D & verified tables |
| 04 | Manufacturing Capabilities | `#242522` (Charcoal) | `5 / 7` Split | Present stated cold-forge/CNC equipment & available finishes/treatments |
| 05 | Materials & Grades | `#F5F3EE` | `12`-Col Tabbed Matrix | Present verified metallurgical comparison tables & general grade list |
| 06 | Industries Served | `#F5F3EE` | `3`-Col Numbered Ledger | List all 15 catalogue-linked industrial sectors cleanly |
| 07 | Company Introduction | `#F5F3EE` | `5 / 7` Split + Snapshot Strip | Ground heritage (`Est. 2000`, `AVS Fasteners`) & verification-gated stats |
| 08 | Enquiry Section | `#F5F3EE` | `5 / 7` Split (`#FFFFFF` form) | Capture standard RFQs, drawing uploads & direct contact (pending validation) |
| 09 | Footer | `#242522` (Charcoal) | `4`-Col Structured Directory | Provide navigation, Vasai East details (pending confirmation) & attribution |
| — | Unipro Assist (Global) | `#242522` / `#FFFFFF` | Fixed bottom-right trigger | Controlled backend-tool Q&A without stock/price/spec fabrication |

---

## 1. Navigation

- **Layout:** Sticky top bar (`72px` height desktop, `64px` mobile), `#F5F3EE` surface, `1px solid #D8D7D2` bottom hairline, `1360px` max inner container (`64px` horizontal padding at `1440px`).
- **Left Slot — Extracted Logo (`assets/brand/unipro-logo.png`):**
  - Renders `assets/brand/unipro-logo.png` (`248 × 139 px`, preserved `1.78:1` aspect ratio) at `34px–36px` height on desktop (`28px–32px` on mobile) alongside `UNIPRO FASTENERS` text label if needed, with minimum `18px` clear space.
  - Because `unipro-logo.png` is a temporary low-resolution `248 × 139 px` raster asset, avoid upscaling beyond `1×` native display width (`248px`) until a high-resolution transparent original is supplied.
- **Center Slot — Primary Links (`14px` Inter `500`, `24px` gap):**
  - `Products` (opens Mega-Menu highlighting the **8 Phase 1 Families** on the left and a subtle `Progressive Phase 2 & Custom CNC` column on the right)
  - `Capabilities` (dropdown: *Manufacturing Capabilities*, *Materials & Grades*, *Quality & Engineering*)
  - `Industries` (`/industries`)
  - `About` (`/about`)
  - `Contact` (`/contact`)
- **Right Slot:**
  - Search Icon Button (`40px × 40px`, `⌘K` shortcut)
  - Primary Action Button: `Request Quote` (`#E87532` fill, `#242522` `600` bold text, `44px` height, `2px` radius)
- **Active & Focus States:** Active route displays a flush `2px` `#E87532` bottom bar; keyboard focus uses `2px solid #E87532` (`offset: 2px`).

---

## 2. Hero Section

- **Layout:** `7 / 5` asymmetric split (`padding-top: 64px`, `padding-bottom: 48px`, `32px` gutter) anchored at the bottom by a `4`-column hairline-divided specification strip (`border-top: 1px solid #242522`, `border-bottom: 1px solid #D8D7D2`).
- **Left Column (`7 cols`):**
  - Eyebrow (`12px` Inter `600`, uppercase `+0.08em`): `INDUSTRIAL FASTENERS MANUFACTURING · EST. 2000`
  - `<h1>` (`56px / 64px` Manrope `700`, `#242522`): `Precision. Reliability. Engineering.`
  - Lead Copy (`20px / 32px` Inter `400`, `#575953`, max `54ch`):  
    `Manufacturers of stainless steel and high tensile fasteners using multi-stage high-speed cold-forge technology, alongside custom components built to customer engineering drawings.`
  - Action Row (`16px` gap):
    - Primary CTA: `Explore Core Products` (`#242522` Charcoal fill, `#F5F3EE` text, `52px` height)
    - Secondary CTA: `Request a Quotation` (`#E87532` Industrial Orange fill, `#242522` bold text, `52px` height)
- **Right Column (`5 cols`):**
  - Clean `#FFFFFF` framed visual stage (`aspect-ratio: 4 / 3`, `1px solid #A8AAA5`, `2px` radius).
  - Displays verified macro industrial fastener photography (once clean high-res originals are supplied; technical blueprint placeholder otherwise) with a discrete bottom-left action chip: `Inspect Hex Bolt 3D Prototype →` (smooth-scrolls to Section 3 Part B).
- **Grounded Spec Strip (`4 equal columns`, `1px solid #D8D7D2` vertical rules):**
  1. `PLANT ENVELOPE` → `M3 × 8 to M16 × 150 (overall range)`
  2. `CORE TECHNOLOGY` → `Multi-Stage High-Speed Cold Forging`
  3. `CORE FOCUS GRADES` → `SS 304 / SS 316 · 8.8 / 10.9 / 12.9 / MS`
  4. `CUSTOM WORK` → `Partial Forged – CNC Finished`
  *(Catalogue-stated `2 Million Pieces/Day` is withheld from the hero strip until confirmed under `DATA_VERIFICATION.md`.)*

---

## 3. Product Showcase (8 Phase 1 Families + Hex Bolt 3D Prototype)

Structured in **two connected sub-blocks** (`padding-block: 80px` total):

### Part A — Phase 1 Product Families Grid (`01 / CORE PRODUCT RANGE`)
- **Header:** Section index + `Eight Core Fastener Families` (`32px` Manrope `600`) + right-aligned link `View Full Catalogue & Progressive Categories →` (`/products`).
- **Grid:** `4 columns × 2 rows` on desktop (`24px` gap) displaying the **8 prioritized families** on `#FFFFFF` cards (`1px solid #D8D7D2`, `2px` radius):
  1. **Hex Bolts** (Catalogue category: `Hex Bolts DIN 933` · *3D Prototype + Verified Spec Table — standard mapping pending confirmation*)
  2. **Allen Bolts** (Catalogue category: `Allen Bolts DIN 912` · *Verified Spec Table — standard mapping pending confirmation*)
  3. **CSK Bolts** (Catalogue category: `Allen CSK DIN 7991` · *Verified Spec Table — standard mapping pending confirmation*)
  4. **Button Head Screws** (Catalogue category: `Button Head ISO 7380` · *Verified Spec Table `M3–M12, M16` — standard mapping pending confirmation*)
  5. **Grub Screws** (Catalogue category: `Grub Screw DIN 915` · *Specs via Technical Request*)
  6. **Hex Nuts** (Catalogue category: `Hex Nut` · *Verified Spec Table — governing DIN/ISO code pending confirmation*)
  7. **Washers** (Catalogue categories: `Plain Washers`, `Spring Washers` · *Specs via Technical Request*)
  8. **Studs** (Catalogue category: `Full / Half Thread Studs` · *Specs via Technical Request*)
- **Card Anatomy:** `4:3` image slot (clean technical schematic placeholder until verified product photography is supplied), family title, subtle verification/scope caption (`Grade & availability confirmed via RFQ` — never exposing stock counts or implying all grades/finishes apply), and `View Details →` link.
- **Footer Strip:** Subtle `1px` bordered bar below the 8 cards: *"Additional catalogue categories (Flange Bolts, Nylock Nuts, Self-Tapping Screws, Security Fasteners, Clinch/Weld Studs, and Multi-Axis CNC Components) are available progressively via the full catalogue or custom drawing RFQ."*

### Part B — Interactive Hex Bolt 3D Prototype & Verified Spec Inspector (`6 / 6` Split)
- **Left Column (`6 cols`) — Interactive Hex Bolt 3D Prototype:**
  - `#FFFFFF` inspection stage (`min-height: 460px`, `1px solid #A8AAA5`) with Light (`#FFFFFF`) / Dark (`#242522`) stage toggle.
  - **Supported Interactive Controls:**
    1. **360° Orbit Rotation & Zoom:** Pointer drag, scroll/pinch zoom, plus preset angle buttons (`Iso`, `Hex Head`, `Side Profile`, `Thread Detail`, `Reset`).
    2. **Verified Diameter Selector (`d`):** Segmented buttons for `M3, M4, M5, M6, M8, M10, M12, M14, M16`. Selecting a diameter updates the 3D bolt head/shank proportions using **verified Page 4 Table 1 dimensions (`d`, `P`, `k`, `s`)** and highlights the matching row in the adjacent table.
    3. **Illustrative Length Preview (`L`):** Slider/stepped selector clearly labeled **`Illustrative Length Preview (Verify exact diameter/length combinations & thread length via RFQ)`**. Does **not** imply every diameter supports every length from `8 mm` to `150 mm`, and does **not** fabricate thread length (`b`) metrics.
    4. **Technical Dimension Annotations Toggle:** On/off toggle rendering clean 3D callout labels strictly for verified table parameters: `d` (Thread Diameter), `P` (Pitch), `k` (Head Height), and `s` (Across Flats) in `mm`, plus `L (Illustrative Preview)`.
    5. **Thread Visualization Toggle:** Switches between solid metallic thread geometry (`Visual Appearance Preview` — separated cleanly from material grade & finish procurement selection) and wireframe/thread-profile view.
- **Right Column (`6 cols`) — Live Verified Dimension Table Preview:**
  - Displays the verified Page 4 `Hex Head` dimensional table by default with a clear status caption: *`Catalogue Page 4 Table 1 · DIN 933 mapping pending company confirmation`*, highlighting the row matching the 3D configurator diameter (`d`, `P`, `k`, `s`).
  - Clean tabs allow inspecting the other 4 verified Page 4–5 tables (`Allen Head — DIN 912 pending confirmation`, `Countersunk — DIN 7991 pending confirmation`, `Button Head — ISO 7380 pending confirmation (M14 N/A)`, `Hex Nut — standard code pending confirmation`).
  - Bottom action bar: `Open Hex Bolt Page` (`/products/hex-bolts`) + `Request Quote for Configured Diameter` (`#E87532` CTA).

---

## 4. Manufacturing Capabilities

- **Surface & Layout:** Full-bleed dark Charcoal band (`#242522` background, `#F5F3EE` text, `padding-block: 96px`) divided `5 / 7` inside the `1360px` container.
- **Left Column (`5 cols`):**
  - Eyebrow: `02 / MANUFACTURING & CAPABILITIES`
  - Heading (`32px` Manrope `600`): `Multi-stage cold forging, precision thread rolling, and CNC finishing.`
  - Authentic manufacturing equipment photograph frame (`1px solid #3C3E39`, original high-res asset or clean pending frame — avoiding watermarked PDF crops).
  - Editorial Link: `Explore Full Capabilities & Machinery →` (`/capabilities`)
- **Right Column (`7 cols`) — 4 Numbered Capability Rows (`1px solid #3C3E39` dividers):**
  1. `01 / Stated Cold Forging & Thread Rolling Equipment` — Multi-Stage High Speed Cold Forge Machine (`M3 to M16`) and High Speed Thread Rolling Machine (`M3 to M16`), supporting 12 Metric/Imperial/Self-Tapping thread systems (`55° BSW`, `60° UNC/UNF`, cutting & forming points).
  2. `02 / Tooling, Carbide Die Management & QC Departments` — Certified imported & Indian forging and threading tools, fully equipped tool room for Carbide Die Management, and dedicated finishing & QC departments (per Catalogue Page 7).
  3. `03 / Custom Drawings & Partial Forged – CNC Finished` — Fasteners manufactured to customer-specific engineering drawings, alongside multi-axis CNC jobs (`Knobs`, `Edge Grips`, `Knurled Inserts`, `Dowel Pins`, `Mould Inserts`).
  4. `04 / Available Heat Treatments & Surface Finishes` — Expandable accordion presenting the **available heat treatments** (`Solution Annealing`, `Through Hardening`, `Case Hardening`, `Vacuum Hardening`) and **available surface finishes** (`Natural Finish`, `Oil Finish`, `Blackodised`, `Trivalent Blue`, `Trivalent Yellow`, `Olive Green`, `Dacromet Coated`, `Electro Polished`, `Zinc Black`, `Hot Dip Galvanized`, `GI Plating`, `Zinc Flake`, `ENP`), explicitly noting that in-house vs. partner execution and product-specific compatibility are confirmed on enquiry.

---

## 5. Materials & Grades

- **Layout:** `12`-column block on `#F5F3EE` (`padding-block: 80px`). Header row + 3-tab selector + `#FFFFFF` tabular comparison matrix (`1px solid #A8AAA5`) + general grades index strip + explicit compatibility note.
- **Interactive Comparison Tabs (Exact Data from Catalogue Page 3):**
  1. **Stainless Steel (`SS 304 vs. SS 316`):** Composition, Corrosion resistance, Pitting & crevice corrosion, Relative cost.
  2. **High Tensile (`8.8 / 10.9 / 12.9`):** Min. tensile strength (`800 / 1000 / 1200 MPa`), Min. yield strength (`~640 / ~900 / ~1080 MPa`), Hardness (`HRC`), Typical steel, Typical use.
  3. **Specialty Alloys (`Super Duplex / Monel / Inconel / Titanium / Aluminium`):** Main composition, Tensile strength, Max service temperature, Seawater/chloride resistance, Acid resistance, Relative cost, Typical use.
- **General Catalogue Grades Strip & Compatibility Guardrail:**
  - Clean rectangular `2px` tags listing the remaining catalogue-stated grades (`SS 304 Cu2`, `SS 302 CHQ`, `SS 409`, `SS 410`, `High UTS Stainless Steel`, `Grade 4.6`, `MS`, `Grade 5`, `Grade 8`, `Property Class B7`, `B8`, `B8M`, `Brass & Copper`).
  - Explicit sub-caption directly beneath the matrix: *"Material grades and surface finishes are specified independently. Not every grade or finish combination applies to every fastener family or size—compatibility is confirmed per product on enquiry."*

---

## 6. Industries Served

- **Layout:** `12`-column editorial ledger (`padding-block: 80px`) with top `1px solid #242522` rule and `3` equal columns (`5` rows per column) separated by `1px solid #D8D7D2` horizontal rules.
- **Content (All 15 Verified Linked Industries from Catalogue Page 8):**
  - `01 Oil & Gas` · `02 Construction Infra` · `03 Automobile` · `04 Fabrication` · `05 Aerospace`
  - `06 Solar Energy Infra` · `07 Electrical & Electronics` · `08 Pharmaceutical Infra` · `09 Home Equipment` · `10 Wind Energy Infra`
  - `11 Railways` · `12 Medical Equipment` · `13 Industrial Equipment` · `14 Ship Building` · `15 All Walks of Engineering`
- **Interactions:** Row hover reveals `#FDF2EB` background tint, `#E87532` `2px` left accent bar, and `+4px` arrow shift; clicking navigates to `/industries#[slug]`.

---

## 7. Company Introduction

- **Layout:** Asymmetric `5 / 7` editorial split (`padding-block: 80px`, `border-top: 1px solid #D8D7D2`).
- **Left Column (`5 cols`, Sticky `top: 96px`):**
  - Eyebrow: `04 / ABOUT UNIPRO FASTENERS`
  - Heading (`32px` Manrope `600`): `Established in 2000. Precision cold forging from Vasai East.`
  - Link: `Read Full Company Profile →` (`/about`)
- **Right Column (`7 cols`):**
  - Concise two-paragraph verified corporate narrative (`max-width: 62ch`): Established in `2000`, formerly known as `AVS Fasteners` (sub-brand/heritage), manufacturing Stainless Steel and High Tensile fasteners using multi-stage high-speed cold forging, plus customer-drawing custom fasteners.
  - **Verified Snapshot Grid (`#FFFFFF`, `1px solid #A8AAA5`, 4 cells):**
    - `2000` — Year Established (Formerly AVS Fasteners)
    - `M3 × 8 – M16 × 150` — Overall Plant Envelope
    - `8 Core Families` — Phase 1 Launch Catalogue (+ Progressive Range)
    - `Vasai East, IN` — Manufacturing & Tool Room Location
    *(Publication Gate Note: Catalogue-stated `2 Million Pieces/Day` and `250+ Projects Annually` remain withheld from public display until confirmed under `DATA_VERIFICATION.md`.)*

---

## 8. Enquiry Section

- **Layout:** `5 / 7` split (`padding-block: 96px`, `border-top: 1px solid #242522`).
- **Left Column (`5 cols`):**
  - Eyebrow: `05 / REQUEST A QUOTATION`
  - Heading (`32px` Manrope `600`): `Submit a standard RFQ or send engineering drawings.`
  - Direct Contact Card (`#ECE9E2`, `1px solid #D8D7D2`, `24px` padding):
    - *Catalogue-Sourced Details (Operational Validity Pending Pre-Launch Confirmation):*
    - Quotes & Inquiries: `+91 93236 18548`
    - Plant Desk: `+91 93236 18547`
    - Email: `ufplalways@gmail.com`
    - Address: `Gala 5 & 6, Ambaji Ind. Estate, Patel Wadi, Range Office, Vasai East, MH 401208`
- **Right Column (`7 cols`, `#FFFFFF` Panel, `1px solid #A8AAA5`, `32px` padding):**
  - Compact Quick-RFQ Form with **separated fields**:
    - `Name *`, `Company Name *`, `Email *`, `Phone *`
    - `Product Family & Size *` (e.g., Hex Bolt `M8 × 40`), `Material / Grade (Optional)` (dropdown), `Surface Finish (Optional)` (independent dropdown, with helper note *"Material & finish availability confirmed upon technical review"*), `Estimated Quantity *`
    - `Engineering Drawing Dropzone` (`PDF, STEP, IGES, DWG, DXF, PNG/JPG`)
  - Primary Submit Button: `Submit Quotation Request` (`#E87532` fill, `#242522` bold text, `48px` height) + secondary text link `Need multi-item line builder? Open Full RFQ Page →` (`/rfq`).

---

## 9. Footer

- **Layout:** Full-bleed `#242522` Charcoal footer (`#F5F3EE` text, `1px solid #3C3E39` dividers, `padding-top: 64px`, `padding-bottom: 32px`).
- **Top Identity Row:**
  - `assets/brand/unipro-logo.png` placed inside a crisp `#F5F3EE` / `#FFFFFF` logo badge container (`padding: 8px 12px`, `2px` radius) to preserve contrast for the black `UF` mark without altering or recolouring the image file, paired with `UNIPRO FASTENERS PVT. LTD.` and `Manufacturers of Stainless Steel and High Tensile Fasteners`.
- **Middle 4-Column Directory:**
  1. **Core Products (Phase 1):** Hex Bolts, Allen Bolts, CSK Bolts, Button Head Screws, Grub Screws, Hex Nuts, Washers, Studs
  2. **Engineering & Capabilities:** Cold Forging (`M3–M16`), Materials & Grades, Thread Specifications, Available Treatments & Finishes, Quality & Tool Room
  3. **Company & Support:** About Unipro, Industries Served, Request a Quotation, Contact
  4. **Head Office & Plant (Pending Pre-Launch Verification):** Gala 5 & 6, Ambaji Industrial Estate, Patel Wadi, Range Office, Vasai East, Maharashtra, 401208, IN · `+91 93236 18548` / `+91 93236 18547` · `ufplalways@gmail.com` *(Legacy `www.avsfast.com` omitted/flagged pending domain confirmation)*
- **Bottom Legal Bar:** `© Unipro Fasteners Pvt. Ltd. (Formerly AVS Fasteners)` | `Est. 2000 · Vasai East, Maharashtra, India`

---

## 10. Responsive Mobile & Tablet Layout (`768px` & `390px`)

| Section | Tablet (`768px` · 8-Col Grid) | Mobile (`390px` · 4-Col Grid) |
| :--- | :--- | :--- |
| **Navigation** | `72px` bar: `unipro-logo.png` (`32px` height) + Search + `Request Quote` + Drawer toggle. | `64px` bar: `unipro-logo.png` (`28px` height) + Search icon + Drawer toggle (`44px`). Fullscreen drawer includes accordion menus + sticky bottom `Request Quote` & confirmed phone CTA. |
| **Hero** | `8`-col stack or `5/3` split; Spec Strip becomes `2 × 2` grid. | Stacked single column: Eyebrow → `36px` `<h1>` → subcopy → full-width stacked CTAs (`48px` height) → visual frame (`4:3`) → `2 × 2` Spec Strip. |
| **Product Showcase (8 Families)** | `2`-column grid (`4` rows × `2` cards). | Single-column (`1` card/row) with `16px` gutter and `44px` tap targets. |
| **Hex Bolt 3D Prototype & Table** | Stacked: `3D Stage` (`400px` height) above full-width Spec Table. | Stacked: `3D Stage` (`320px` height, scroll-lock orbit toggle so page scrolling isn't trapped), scrollable `M3–M16` verified diameter bar, clearly labeled `Illustrative Length Preview` slider, and `Spec Table` below with `position: sticky; left: 0` on `Thread (d)`. |
| **Manufacturing Capabilities** | Stacked `5/7` becomes full-width heading + photo above 4 capability rows. | Vertical stack (`48px` padding); 4 capability rows become clean tap-to-expand accordions (`44px+` headers) separating stated equipment from available treatments & finishes. |
| **Materials & Grades** | Horizontal scrollable tab bar + table with sticky first property column. | Segmented/scrollable tabs + table with sticky `Property` column (`120px` width) and horizontal scroll cue; general grades & compatibility note wrap cleanly below. |
| **Industries Served** | `2` columns (`8` + `7` items). | Single vertical hairline list (`15` compact `48px` rows) with clean index numbers (`01`–`15`). |
| **Company Intro** | Stacked heading + narrative + `2 × 2` snapshot grid. | Single column stack; `2 × 2` compact snapshot grid. |
| **Enquiry Section** | Stacked: Direct contact block above full-width `#FFFFFF` form. | Single column stack; separated Material & Finish dropdowns (`44px` min-height), 1 field per row, `48px` dropzone & submit button. |
| **Footer** | `2 × 2` column grid with `#F5F3EE` logo badge. | Stacked collapsible accordion sections (`Products`, `Engineering`, `Company`) + permanently visible `Head Office & Plant` contact block (pending confirmation). |
| **Unipro Assist** | Bottom-right floating trigger (`400px` drawer when open). | Compact bottom-right floating button (`24px` margin, clear of footer links); opens **fullscreen (`100vw × 100dvh`)** sheet retrieving verified info via controlled backend tools only. |
