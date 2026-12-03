# UNIPRO FASTENERS PVT. LTD. — WEBSITE SITEMAP & INFORMATION ARCHITECTURE

**Version:** 1.1 (Refined Scope)  
**Source of Truth:** [ufpl catalogue.pdf](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/assets/brand/ufpl%20catalogue.pdf), [BRAND_GUIDELINES.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/BRAND_GUIDELINES.md), [DESIGN_GUIDELINES.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/DESIGN_GUIDELINES.md), [DATA_VERIFICATION.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/DATA_VERIFICATION.md)

---

## 1. Information Architecture Overview

The digital platform is structured into **two strictly separated environments**:
1. **Public B2B Engineering & Catalogue Website** (`/`): Designed for procurement officers, mechanical engineers, OEM buyers, and industrial contractors evaluating Unipro Fasteners' manufacturing capacity, DIN/ISO product specifications, material grades, and custom drawing capabilities.
2. **Private Admin Dashboard** (`/admin`): Authenticated internal management console for managing product catalogue records, specification tables, 3D assets, customer RFQs, and Unipro Assist knowledge sources. *(Strictly `noindex`, role-gated, never exposes raw internal spreadsheet stock counts to the public site.)*

---

## 2. Public Website Visual Hierarchy

```text
Unipro Fasteners Public Site (/)
├── 01. Homepage (/)
├── 02. About Unipro (/about)
├── 03. Products Catalogue (/products)
│   ├── 04. Product Categories (/products/[category-slug])
│   │   ├── Phase 1 Priority Families (Hex Bolts, Allen Bolts, CSK Bolts, Button Head, Grub Screws, Hex Nuts, Washers, Studs)
│   │   └── Phase 2 Progressive Expansion (Flange/Heavy Bolts, Security/Torx, Self-Tapping, Clinch/Weld, CNC & Custom)
│   └── 05. Individual Product Pages (/products/[category-slug]/[product-slug])
│       └── 06. Interactive 3D Hex Bolt Prototype (DIN 933 — Embedded Stage + Configurator)
├── 07. Manufacturing Capabilities (/capabilities)
├── 08. Materials & Grades (/materials)
├── 09. Industries Served (/industries)
├── 10. Quality & Engineering (/quality)
├── 11. Request a Quotation (/rfq)
├── 12. Contact (/contact)
└── 13. Unipro Assist Chatbot (Global Persistent Assistant Layer)
```

---

## 3. Detailed Public Section Specifications

### 1. Homepage (`/`)
- **Purpose:** Establish immediate industrial credibility, communicate Unipro's cold-forging engineering since 2000, showcase the **8 Phase 1 product families**, highlight verified materials and capabilities, and route engineers to product specs or quotation.
- **Key Content Blocks:** Navigation, Editorial Hero, Product Showcase (8 prioritized families + Hex Bolt 3D preview), Manufacturing Capabilities, Materials & Grades, Industries Served, Company Introduction, Enquiry Section, and Footer. *(Final refined design spec in [HOMEPAGE_DESIGN_SPEC.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/HOMEPAGE_DESIGN_SPEC.md); initial structural wireframe in [HOMEPAGE_WIREFRAME.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/HOMEPAGE_WIREFRAME.md).)*

### 2. About Unipro (`/about`)
- **Purpose:** Tell the verified corporate story of Unipro Fasteners Pvt. Ltd. without marketing exaggeration.
- **Content:**
  - Corporate heritage: Established in **2000**; formerly known as **AVS Fasteners** (positioned clearly as legacy/sub-brand while Unipro Fasteners Pvt. Ltd. is the primary brand identity).
  - Core focus: Manufacturers of Stainless Steel (`SS 304`, `SS 316`, `SS 302 CHQ`, `SS 409`, `SS 410`) and High Tensile (`8.8`, `10.9`, `12.9`, `MS`) fasteners.
  - Scale & Operations: Multi-stage high-speed cold forging (`M3 × 8` to `M16 × 150`), with catalogue-stated capacity (`2 million pieces/day`) and project volume (`250+ projects completed annually`) gated by formal pre-publication sign-off in [DATA_VERIFICATION.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/DATA_VERIFICATION.md).
  - Vasai East manufacturing base overview and leadership/operations ethos (*"Precision. Reliability. Engineering."*).

### 3. Products (`/products`)
- **Purpose:** Searchable and filterable product catalogue launching with **8 prioritized Phase 1 fastener families** and structured to expand progressively to the remaining catalogue categories and custom CNC parts.
- **Phase 1 Launch Scope (8 Prioritized Product Families):**
  1. **Hex Bolts** (`Hex Bolts DIN 933` — verified dimensions `M3–M16` + 3D Hex Bolt prototype)
  2. **Allen Bolts** (`Allen Bolts DIN 912` — verified dimensions `M3–M16`)
  3. **CSK Bolts** (`Allen CSK DIN 7991` — verified dimensions `M3–M16`)
  4. **Button Head Screws** (`Button Head ISO 7380` — verified dimensions `M3–M12, M16`; `M14` not listed in PDF)
  5. **Grub Screws** (`Grub Screw DIN 915` — category & standard supported; dimensions via technical inquiry)
  6. **Hex Nuts** (`Hex Nut` — verified dimensions `M3–M16`)
  7. **Washers** (`Plain Washers`, `Spring Washers` — category supported; dimensions via technical inquiry)
  8. **Studs** (`Full / Half Thread Studs` — category supported; dimensions via technical inquiry)
- **Progressive Expansion (Phase 2):** Remaining 21 fastener categories from Catalogue Page 4 (`Flange Bolts`, `Nylock Nuts`, `Self-Tapping Screws`, `Security Fasteners`, `Clinch/Weld Studs`, `Torx` drives, etc.) plus `Other Components` from Page 7 (`Multi-axis CNC jobs`, `Knobs`, `Edge Grips`, `Knurled Inserts`, `Dowel Pins`, `Mould Inserts`) added progressively once specs/imagery are verified.
- **Features:**
  - Live keyword & DIN/ISO standard search (e.g., `DIN 933`, `DIN 912`, `DIN 7991`, `ISO 7380`, `DIN 915`).
  - Faceted filter rail: Product Family, Standard (`DIN` / `ISO`), Thread Size (`M3`–`M16`), Material Compatibility (`SS 304`, `SS 316`, `8.8`, `10.9`, `12.9`, `Specialty Alloys`), Thread Type (`Metric`, `BSW`, `UNC`, `UNF`), and Finish.
  - Direct toggle between grid view and compact technical index view.
  - Persistent "Add to Quote List" quick-action on product cards for multi-item RFQs.

### 4. Product Categories (`/products/[category-slug]`)
- **Purpose:** Structured landing pages for each prioritized product family (and progressive Phase 2 families) so procurement teams and search engines reach clean family-level overviews without unverified filler pages.
- **Phase 1 Category Routes:**
  - `/products/hex-bolts`
  - `/products/allen-bolts`
  - `/products/csk-bolts`
  - `/products/button-head-screws`
  - `/products/grub-screws`
  - `/products/hex-nuts`
  - `/products/washers`
  - `/products/studs`
- **Phase 2 Progressive Routes (Planned Taxonomy):**
  - `/products/flange-collar-heavy-bolts`, `/products/self-tapping-machine-screws`, `/products/security-torx-fasteners`, `/products/clinch-weld-fasteners`, `/products/bent-bolts-drive-chains`, `/products/cnc-custom-components`.

### 5. Individual Product Pages (`/products/[category-slug]/[product-slug]`)
- **Purpose:** Technical single source of truth for engineers verifying dimensional fit, grade availability, and quoting exact part configurations.
- **Page Structure:**
  - Breadcrumb trail + Product Title + DIN/ISO reference badge.
  - **Left Column (Sticky on Desktop):** Interactive 3D Viewer (enabled for the **Hex Bolt DIN 933** initial prototype) + High-resolution Studio Photo Gallery (or verified schematic placeholder where photos are pending) + 2D Technical Line Drawing Schematic (showing `d`, `P`, `k`, `s`, `dk`, `t`, `m`, `e` callouts where provided in catalogue).
  - **Right Column:**
    - Overview & overall plant size envelope (`M3`–`M16`, overall lengths `8–150 mm`; exact diameter-to-length combinations confirmable via RFQ).
    - Separated Configuration Selectors: Thread Size (`M3–M16`), Requested Length, **Material / Grade** (independent selector), and **Surface Finish** (independent selector)—explicitly noting that product-to-grade and material-to-finish compatibility are subject to company confirmation and confirmed via RFQ.
    - **Dimensional Specification Table** (verified catalogue tables from Pages 4–5 with standard-to-table mappings visibly marked *pending confirmation*; and *"Specification details available on technical inquiry / RFQ"* for Grub Screws, Washers, and Studs).
    - Available Materials, Heat Treatments & Surface Finishes summary tags (marked as compatibility confirmable per product).
    - Primary CTA: `Add to Quote Request` / `Request Quote for This Part`.

### 6. Interactive 3D Product Viewer (Initial Prototype: Hex Bolt Only)
- **Purpose:** Deliver one high-precision, engineering-grade interactive 3D prototype centered on a **Hex Bolt** (`Hex Bolts DIN 933` category — Page 4 Table 1 standard mapping pending confirmation) before considering 3D expansion across other categories.
- **Prototype Capabilities (Hex Bolt Only):**
  - **360-Degree Rotation & Zoom:** Smooth damped orbit rotation (`360°` horizontal & vertical inspection) and precision zoom/pan with `Iso`, `Head / Flats`, `Side Profile`, and `Thread Detail` camera presets plus keyboard controls (`Arrow` keys, `+`/`-`, `R` reset).
  - **Diameter Configuration (`d`):** Switch between catalogue-verified diameters `M3, M4, M5, M6, M8, M10, M12, M14, M16`—dynamically updating Pitch (`P`), Head height (`k`), and Across-flats (`s`) strictly from Catalogue Page 4 Table 1.
  - **Length Configuration (`L` — Illustrative Preview):** Parametric visual length preview (`8 mm – 150 mm` overall plant envelope) explicitly labeled as **illustrative / enquiry-confirmable**. Does **not** imply every diameter supports every length, and does **not** fabricate thread length (`b`) or shank tolerances.
  - **Technical Dimension Annotations:** Toggleable 3D callout labels displaying verified table values (`d`, `P`, `k`, `s`) in `mm` plus `L (Illustrative Preview)`.
  - **Thread Visualization:** Clean helical thread geometry or high-resolution normal/displacement thread rendering with optional wireframe/section inspection mode.
- **Scope Guardrail:** Do not build or fabricate 3D models for every catalogue item at this stage. Other Phase 1 products display their verified 2D engineering schematic (where available) and approved photography / schematic placeholder.

### 7. Manufacturing Capabilities (`/capabilities`)
- **Purpose:** Showcase Unipro's catalogue-stated production equipment, tooling & QC departments, custom CNC capabilities, and available treatments/finishes—clearly distinguishing stated plant equipment from services whose in-house vs. outsourced execution requires confirmation.
- **Content (Verified from Catalogue Page 7):**
  - **Cold Forging Infrastructure:** Multi-Stage High-Speed Cold Forge Machines (`M3` to `M16`); catalogue-stated **2 million pieces/day** capacity published only after formal sign-off per [DATA_VERIFICATION.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/DATA_VERIFICATION.md).
  - **Thread Rolling:** High-Speed Thread Rolling Machines (`M3` to `M16`) supporting Metric, Imperial (`BSW`, `BSF`, `BSP`, `UNC`, `UNF`, `NPT`, `BA`), Double Helix, and Self-Tapping point geometries (`Type BT, F, 23, 25, A, B, AB, High-Low`).
  - **Tooling, Die Management & QC:** Certified Imported & Indian forging and threading tools; fully equipped tool room for **Carbide Die Management**; dedicated finishing and QC departments.
  - **Custom & Secondary Machining:** Multi-axis CNC jobs; partial forged – CNC finished parts manufactured to customer-specific engineering drawings; Knobs, Edge Grips, Knurled Inserts, Dowel Pins, and Mould Inserts.
  - **Available Heat Treatments & Surface Finishes (In-House vs. Partner Execution Pending Confirmation):**
    - *Available Heat Treatments:* Solution Annealing, Through Hardening, Case Hardening, Vacuum Hardening.
    - *Available Surface Finishes:* Natural Finish, Oil Finish, Blackodised, Trivalent Blue, Trivalent Yellow, Olive Green, Dacromet Coated, Electro Polished, Zinc Black, Hot Dip Galvanized, GI Plating, Zinc Flake, ENP.

### 8. Materials & Grades (`/materials`)
- **Purpose:** Serve as an engineering reference guide helping buyers select the exact alloy or property class for corrosion, temperature, and load requirements.
- **Content (Verified from Catalogue Pages 2–3):**
  - **Complete 21-Grade Directory:** Stainless Steels (`SS 304`, `SS 316`, `SS 304 Cu2`, `SS 302` / `SS 302 CHQ`, `SS 409`, `SS 410`, `High UTS Stainless Steel`), High Tensile & Carbon Steels (`8.8`, `10.9`, `12.9`, `Grade 4.6`, `MS`, `Grade 5`, `Grade 8`), ASTM Property Classes (`B7`, `B8`, `B8M`), and Exotic / Non-Ferrous Alloys (`Duplex / Super Duplex`, `Monel / Inconel`, `Titanium`, `Aluminium`, `Brass & Copper`).
  - **Interactive Comparison Tables (Exact Catalogue Data):**
    1. *SS 304 vs. SS 316* (Composition, Corrosion resistance, Pitting/crevice resistance, Relative cost).
    2. *High Tensile 8.8 vs. 10.9 vs. 12.9* (Min. tensile strength `800 / 1000 / 1200 MPa`, Min. yield strength, Approximate hardness `HRC`, Typical steel, Typical use).
    3. *Specialty Alloys Matrix* (`Super Duplex S32750/S32760`, `Monel 400/K-500`, `Inconel 625/718`, `Titanium Gr 2/Gr 5`, `Aluminium 6061-T6/7075-T6` across composition, tensile strength, max service temperature, seawater/chloride resistance, acid resistance, relative cost, typical use).

### 9. Industries Served (`/industries`)
- **Purpose:** Connect Unipro's fastener and alloy portfolio to real industrial operating environments.
- **Content (All 15 Verified Linked Industries from Catalogue Page 8):**
  - Oil & Gas, Construction Infra, Automobile, Fabrication, Aerospace, Solar Energy Infra, Electrical & Electronics, Pharmaceutical Infra, Home Equipment, Wind Energy Infra, Railways, Medical Equipment, Industrial Equipment, Ship Building, and All Walks of Engineering.
  - Each industry block maps relevant material grades & fastener families (e.g., *Ship Building / Offshore → SS 316, Super Duplex, Monel*; *Automobile / Gearboxes → High Tensile 8.8 / 10.9 / 12.9, Flange Bolts, Nylock Nuts*) and links directly to filtered `/products` views.

### 10. Quality & Engineering (`/quality`)
- **Purpose:** Communicate technical rigor, dimensional standards, and thread geometry accuracy.
- **Content:**
  - Dedicated finishing and QC departments (verified from catalogue).
  - Certified Imported & Indian forging and threading tooling + Carbide Die Management tool room.
  - **Thread & Mating Reference Library (Catalogue Page 6):**
    - `55°` BSW vs `60°` UNC thread angle visual schematics.
    - Unified National Coarse (UNC) vs Unified National Fine (UNF) external thread comparison.
    - Thread Cutting Points (`Type BT`, `Type F`, `Type 23`, `Type 25`) vs Thread Forming Points (`Type A`, `Type B`, `Type AB`, `High-Low`).
    - Complete list of 12 supported thread/mating systems.
  - Customer Drawing & Co-Engineering workflow (`Inquiry → Drawing Review → Carbide Tooling / Cold Forge + CNC → QC → Dispatch`).
  - *Verification Flag:* Placeholder slot reserved for verified ISO/quality certification numbers once formally supplied.

### 11. Request a Quotation (`/rfq`)
- **Purpose:** Primary B2B conversion hub supporting both standard DIN/ISO part lists and custom drawing uploads.
- **Features:**
  - **Pre-populated Quote Basket:** Automatically lists items added from Product Detail / Catalogue pages.
  - **Manual Line-Item Builder:** Product Category, Thread Size (`M3`–`M16` or Inch), Length, **Material / Grade** (independent selector), **Surface Finish** (independent selector), Heat Treatment, Estimated Quantity—explicitly noting that grade/finish/length compatibility is confirmed upon technical review.
  - **Custom Engineering Drawing Upload:** Drag-and-drop for `PDF / DWG / DXF / STEP / IGES` with notes field.
  - **Company & Contact Fields:** Name, Company Name, Email, Phone/WhatsApp, Delivery Location, Target Timeline.
  - **Direct Escalation Sidebar:** Catalogue-sourced Quotes & Inquiries phone (`+91 93236 18548`) and email (`ufplalways@gmail.com`) — *operational validity subject to pre-launch confirmation*.

### 12. Contact (`/contact`)
- **Purpose:** Clear, accessible communication channels and plant location details.
- **Content (Catalogue-Sourced from Page 8 — Operational Validity Pending Company Confirmation):**
  - **Head Office & Manufacturing Unit:** Gala 5 & 6, Ambaji Industrial Estate, Patel Wadi, Range Office, Vasai East, Maharashtra, 401208, IN.
  - **Phone Lines:** `+91 93236 18548`, `+91 93236 18547`.
  - **Quotes & Inquiries:** `+91 93236 18548`.
  - **Email:** `ufplalways@gmail.com`.
  - Quick General Enquiry form + location link (only after confirming current plant address & active contact channels).

### 13. Unipro Assist Chatbot (Global Layer & Controlled Backend Architecture)
- **Purpose:** Provide instant, verified technical and product-availability assistance via a discrete bottom-right trigger (`Unipro Assist`) across public pages.
- **Controlled Backend Tool Architecture (Strict Separation):**
  - The chatbot operates strictly through server-side **controlled backend tools** rather than ungrounded LLM memory or direct access to internal Excel spreadsheets (`StkGrpSum.xlsx`):
    1. `search_public_products`: Queries verified Phase 1 / published catalogue records (categories, DIN/ISO codes, supported size ranges).
    2. `get_verified_specifications`: Returns exact verified dimensional tables (`ufpl catalogue.pdf` pp.4–5) and material/grade comparisons (p.3).
    3. `check_public_availability`: Queries only **confirmed public capability/availability policies** (never exposing raw internal Excel stock quantities, batch counts, or unconfirmed per-product/grade stock claims; defaults to `Confirm Availability & Grade Compatibility via RFQ` unless explicitly verified).
    4. `create_rfq_handoff`: Pre-populates `/rfq` query parameters when a buyer is ready to request a formal quotation.
- **Strict Guardrails:**
  - Must **never** invent stock counts, unit pricing, lead times, quality certifications (e.g., ISO/IATF), or missing product dimensions.
  - When queried data is classified as `Not currently available` or `Requires company confirmation` in [DATA_VERIFICATION.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/DATA_VERIFICATION.md), the assistant states clearly that the detail must be confirmed with the Unipro engineering/sales desk (`+91 93236 18548` / `/rfq`).

---

## 4. Global Navigation & Footer Placement

| Link / Action | Top Navbar | Mega-Menu | Footer |
| :--- | :--- | :--- | :--- |
| Homepage (`/`) | Logo link | — | Logo / Home |
| Products (`/products`) | Primary link + trigger | Full category matrix | Quick links |
| Manufacturing Capabilities (`/capabilities`) | Under `Capabilities` | Direct link | Capabilities column |
| Materials & Grades (`/materials`) | Under `Capabilities` | Direct link | Capabilities column |
| Quality & Engineering (`/quality`) | Under `Capabilities` | Direct link | Capabilities column |
| Industries Served (`/industries`) | Primary link | — | Company column |
| About Unipro (`/about`) | Primary link | — | Company column |
| Contact (`/contact`) | Primary link | — | Contact column |
| Request Quote (`/rfq`) | Primary `#E87532` CTA | Bottom CTA | Footer CTA + phone |
| Search (`⌘K`) | Utility icon button | — | — |
| Unipro Assist | — | — | Floating bottom-right launcher |

---

## 5. Private Admin Dashboard Sitemap (`/admin`)

The Admin Dashboard is a separate, authenticated web application shell (`noindex, nofollow`, role-based login). It manages the public website data and customer leads while keeping internal data (such as internal stock references or `StkGrpSum.xlsx` inventory records) strictly private.

```text
Unipro Admin Portal (/admin)
├── /admin/login                      # Staff authentication (Email/Password + Session)
├── /admin/dashboard                  # Overview: New RFQs, Contact Inquiries, Content Status
├── /admin/rfqs                       # Quotation Requests Inbox (Status, Assign, Export, Notes)
│   └── /admin/rfqs/[id]              # Detailed RFQ + Attached Engineering Drawings Preview
├── /admin/inquiries                  # General Contact Messages Inbox
├── /admin/products                   # Master Product Catalogue Manager (30+ Categories)
│   ├── /admin/products/new           # Create Product + Assign Category, Standard, Grades
│   └── /admin/products/[id]          # Edit Product, Dimensional Spec Table, Images, 3D (.glb)
├── /admin/categories                 # Product Category Taxonomy & Display Order
├── /admin/materials                  # Grades, Finishes, Heat Treatments & Property Tables
├── /admin/media                      # Verified Photography, Technical Drawings & 3D Asset Library
├── /admin/inventory-reference        # PRIVATE Internal Stock Group Reference (Never Public)
├── /admin/assistant                  # Unipro Assist Knowledge Base, FAQ Snippets & Chat Logs
└── /admin/settings                   # Company Contact Details, Admin Users & Audit Log
```

### Key Admin Module Responsibilities
1. **RFQ & Inquiry Management:** Filter RFQs by status (`New`, `Reviewing`, `Quoted`, `Closed`), inspect uploaded customer CAD/PDF engineering drawings, record internal estimator notes, and track response SLAs.
2. **Product & Spec Table Editor:** Inline structured table editor for DIN/ISO dimensions (`Thread d`, `Pitch P`, `Head height k`, `Across flats s`, etc.) with validation so zero unverified specs go live.
3. **3D & Media Asset Manager:** Upload and preview `.glb`/`.gltf` 3D fastener models, assign studio cutout images, and link 2D engineering schematics.
4. **Private Inventory Reference & Controlled Public Policy Mapping:** Allows internal staff to cross-reference stock group codes securely inside `/admin` without exposing raw Excel stock quantities or unverified public availability badges to the public website or public chatbot tools.
5. **Unipro Assist Governance:** Review anonymized buyer questions, audit controlled backend tool responses, and maintain verified knowledge entries anchored strictly to [DATA_VERIFICATION.md](file:///Users/olinmascarenhas/Desktop/unipro-fasteners/docs/DATA_VERIFICATION.md).
