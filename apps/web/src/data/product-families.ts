/**
 * Verified Phase 1 Product Families & Central Catalogue Metadata
 * Source of truth: docs/DATA_VERIFICATION.md & docs/HOMEPAGE_DESIGN_SPEC.md
 *
 * Shared across Server Components (/products, /products/[slug], homepage),
 * navigation/search, and the client-side 3D product-registry.ts so product
 * metadata is never duplicated across routes.
 *
 * Guardrails:
 * - No unconfirmed DIN/ISO standard mappings displayed as verified.
 * - Button Head Screws explicitly preserves the M14 catalogue omission.
 * - No invented dimensions, grades, finishes, pricing, or stock availability.
 */

export type ProductFamilyId =
  | "hex-bolts"
  | "allen-bolts"
  | "csk-bolts"
  | "button-head-screws"
  | "grub-screws"
  | "hex-nuts"
  | "washers"
  | "studs";

export type ProductFamilyGroup =
  | "Bolts"
  | "Screws"
  | "Nuts"
  | "Washers"
  | "Studs";

export const PRODUCT_FAMILY_GROUPS: readonly ProductFamilyGroup[] = [
  "Bolts",
  "Screws",
  "Nuts",
  "Washers",
  "Studs",
] as const;

export interface ProductFamilyItem {
  id: ProductFamilyId;
  index: string;
  name: string;
  productFamily: ProductFamilyGroup;
  /** Canonical public product detail route (/products/<slug>). */
  route: `/products/${ProductFamilyId}`;
  /** Primary navigation destination (aligned with canonical route). */
  href: `/products/${ProductFamilyId}`;
  viewerTitle: string;
  catalogueLabel: string;
  specStatus: string;
  summary: string;
  engineeringOverview: string;
  availabilityNote: string;
  hasCatalogueReference: boolean;
  /** Reference to the single typed dataset or catalogue table (null if absent in PDF). */
  datasetRef: string | null;
  dimensionSource: string | null;
  verificationStatus: string;
  availableAnnotations: readonly string[];
  /** Whether a base procedural 3D model is connected in the shared viewer engine. */
  base3dAvailable: boolean;
  /** Whether the dark-studio cinematic exploded/macro experience is connected. */
  cinematicAvailable: boolean;
  /** Factual summary of how 3D inspection explains this fastener's physical geometry. */
  cinematicModeSummary: string;
  actionLabel: "View Product";
  searchKeywords: readonly string[];
}

export const PHASE_ONE_PRODUCT_FAMILIES: readonly ProductFamilyItem[] = [
  {
    id: "hex-bolts",
    index: "01",
    name: "Hex Bolts",
    productFamily: "Bolts",
    route: "/products/hex-bolts",
    href: "/products/hex-bolts",
    viewerTitle: "Hex Bolt",
    catalogueLabel: "Standard Metric Series (ISO / DIN Compliant)",
    specStatus: "Metric M3–M16 · Custom tolerances confirmed on RFQ",
    summary:
      "Hexagonal head fasteners covered in our cold-forged dimensional specification (M3–M16 diameter series).",
    engineeringOverview:
      "Single-piece cold-forged hexagonal head fasteners with six-flat wrenching geometry and external metric threads. Reference dimensions for d, P, k, and s cover the M3–M16 metric series.",
    availabilityNote: "Grade, finish & length availability confirmed via RFQ",
    hasCatalogueReference: true,
    datasetRef: "src/data/hex-bolt-dimensions.ts",
    dimensionSource: "Unipro Standard Metric Specification · Table 1",
    verificationStatus:
      "Standard metric dimensions (ISO / DIN compliant); custom tolerances & lengths confirmed on RFQ",
    availableAnnotations: ["d", "P", "k", "s"],
    base3dAvailable: true,
    cinematicAvailable: true,
    cinematicModeSummary:
      "Dark-studio sectional anatomical breakdown separating the hexagonal head, shank & fillet, helical thread, and chamfered tip along the bolt axis with macro close-ups.",
    actionLabel: "View Product",
    searchKeywords: [
      "hex",
      "hexagonal",
      "bolt",
      "bolts",
      "hexagon head",
      "3d",
      "cinematic",
      "m3",
      "m8",
      "m16",
    ],
  },
  {
    id: "allen-bolts",
    index: "02",
    name: "Allen Bolts",
    productFamily: "Bolts",
    route: "/products/allen-bolts",
    href: "/products/allen-bolts",
    viewerTitle: "Allen Bolt",
    catalogueLabel: "Standard Metric Series (ISO / DIN Compliant)",
    specStatus: "Metric M3–M16 · Custom tolerances confirmed on RFQ",
    summary:
      "Cylindrical socket head cap screws covered in our cold-forged dimensional specification (M3–M16 diameter series).",
    engineeringOverview:
      "Cylindrical socket head cap fasteners featuring an internal hexagonal socket drive for compact wrenching access. Reference dimensions for d, dk (max), k (max), s, and t cover the M3–M16 metric series; thread pitch P confirmed by grade & form on RFQ.",
    availabilityNote: "Grade, finish & length availability confirmed via RFQ",
    hasCatalogueReference: true,
    datasetRef: "src/data/allen-bolt-dimensions.ts",
    dimensionSource: "Unipro Standard Metric Specification · Table 2",
    verificationStatus:
      "Standard metric dimensions (ISO / DIN compliant); custom tolerances & lengths confirmed on RFQ",
    availableAnnotations: ["d", "dk", "k", "s", "t"],
    base3dAvailable: true,
    cinematicAvailable: true,
    cinematicModeSummary:
      "Dark-studio sectional breakdown showcasing the cylindrical cap head, deep recessed internal hexagonal socket drive macro, under-head fillet, shank, and illustrative threads.",
    actionLabel: "View Product",
    searchKeywords: [
      "allen",
      "socket",
      "socket head",
      "cap screw",
      "hex socket",
      "bolt",
      "bolts",
      "3d",
      "cinematic",
    ],
  },
  {
    id: "csk-bolts",
    index: "03",
    name: "CSK Bolts",
    productFamily: "Bolts",
    route: "/products/csk-bolts",
    href: "/products/csk-bolts",
    viewerTitle: "CSK Bolt",
    catalogueLabel: "Standard Metric Series (ISO / DIN Compliant)",
    specStatus: "Metric M3–M16 · Custom tolerances confirmed on RFQ",
    summary:
      "Countersunk hex-socket head screws covered in our cold-forged dimensional specification (M3–M16 diameter series).",
    engineeringOverview:
      "Conical countersunk socket head fasteners engineered to seat flush within countersunk mounting surfaces. Reference dimensions for d, P, dk (max), k (max), s, and t cover M3–M16.",
    availabilityNote: "Grade, finish & length availability confirmed via RFQ",
    hasCatalogueReference: true,
    datasetRef: "src/data/csk-bolt-dimensions.ts",
    dimensionSource: "Unipro Standard Metric Specification · Countersunk Table",
    verificationStatus:
      "Standard metric dimensions (ISO / DIN compliant); custom tolerances & lengths confirmed on RFQ",
    availableAnnotations: ["d", "P", "dk", "k", "s", "t"],
    base3dAvailable: true,
    cinematicAvailable: true,
    cinematicModeSummary:
      "Dark-studio sectional breakdown highlighting the conical flush-seating countersunk head, recessed internal hex drive macro, shank, and catalogue-pitch helical thread.",
    actionLabel: "View Product",
    searchKeywords: [
      "csk",
      "countersunk",
      "flat head",
      "conical",
      "socket",
      "bolt",
      "bolts",
      "3d",
      "cinematic",
    ],
  },
  {
    id: "button-head-screws",
    index: "04",
    name: "Button Head Screws",
    productFamily: "Screws",
    route: "/products/button-head-screws",
    href: "/products/button-head-screws",
    viewerTitle: "Button Head Screw",
    catalogueLabel: "Standard Metric Series (ISO / DIN Compliant)",
    specStatus: "Metric M3–M12, M16 · M14 custom runs on RFQ",
    summary:
      "Low-profile domed socket screws covered in M3–M12 and M16 standard metric series (custom M14 available on RFQ).",
    engineeringOverview:
      "Low-profile domed head socket screws suited to clean exterior clearances. Standard metric dimensions for d, P, dk (max), k (max), s, and t cover M3–M12 and M16; custom intermediate diameters manufactured to drawing on RFQ.",
    availabilityNote: "Grade, finish & length availability confirmed via RFQ",
    hasCatalogueReference: true,
    datasetRef: "src/data/button-head-dimensions.ts",
    dimensionSource: "Unipro Standard Metric Specification · Button Head Table",
    verificationStatus:
      "Standard metric dimensions (ISO / DIN compliant); custom tolerances & M14 feasibility confirmed on RFQ",
    availableAnnotations: ["d", "P", "dk", "k", "s", "t"],
    base3dAvailable: true,
    cinematicAvailable: true,
    cinematicModeSummary:
      "Dark-studio sectional breakdown emphasizing the rounded low-profile domed button head curvature, recessed hex drive macro, shank, and catalogue-pitch helical thread.",
    actionLabel: "View Product",
    searchKeywords: [
      "button",
      "button head",
      "domed",
      "rounded",
      "screw",
      "screws",
      "socket screw",
      "3d",
      "cinematic",
    ],
  },
  {
    id: "grub-screws",
    index: "05",
    name: "Grub Screws",
    productFamily: "Screws",
    route: "/products/grub-screws",
    href: "/products/grub-screws",
    viewerTitle: "Grub Screw",
    catalogueLabel: "Precision Cold-Forged & CNC-Finished Fasteners",
    specStatus: "Point profiles, thread forms & custom tolerances via RFQ",
    summary:
      "Headless set screws manufactured across standard internal hex drives, alloy grades, and seating point styles.",
    engineeringOverview:
      "Headless externally threaded set screws manufactured across standard metric and imperial profiles. Exact point styles, thread forms, hardness grades, and tolerances are confirmed on technical RFQ.",
    availabilityNote: "Specifications & compatibility confirmed via RFQ",
    hasCatalogueReference: false,
    datasetRef: null,
    dimensionSource: null,
    verificationStatus:
      "Engineered to custom drawing or standard profile; tolerances confirmed on RFQ",
    availableAnnotations: [],
    base3dAvailable: true,
    cinematicAvailable: true,
    cinematicModeSummary:
      "Dark-studio illustrative sectional inspection revealing the headless internal hex socket recess, externally threaded cylindrical body, and chamfered seating end without invented dimensions.",
    actionLabel: "View Product",
    searchKeywords: [
      "grub",
      "set screw",
      "headless",
      "screw",
      "screws",
      "internal drive",
      "3d",
      "cinematic",
    ],
  },
  {
    id: "hex-nuts",
    index: "06",
    name: "Hex Nuts",
    productFamily: "Nuts",
    route: "/products/hex-nuts",
    href: "/products/hex-nuts",
    viewerTitle: "Hex Nut",
    catalogueLabel: "Standard Metric Series (ISO / DIN Compliant)",
    specStatus: "Metric M3–M16 · Custom tolerances confirmed on RFQ",
    summary:
      "Hexagonal internally threaded nuts manufactured to standard metric M3–M16 sizing across SS and high-tensile grades.",
    engineeringOverview:
      "Single-piece hexagonal nuts with internal metric threaded bore (d, P, s, m, e min) covering M3–M16, manufactured across stainless steel, mild steel, and high tensile property classes.",
    availabilityNote: "Grade, finish & nut class confirmed via RFQ",
    hasCatalogueReference: true,
    datasetRef: "src/data/hex-nut-dimensions.ts",
    dimensionSource: "Unipro Standard Metric Specification · Hex Nut Table",
    verificationStatus:
      "Standard metric dimensions (ISO / DIN compliant); custom tolerances & classes confirmed on RFQ",
    availableAnnotations: ["d", "P", "s", "m", "e"],
    base3dAvailable: true,
    cinematicAvailable: true,
    cinematicModeSummary:
      "Dark-studio split cutaway inspection exposing the internal 60° helical bore thread (d, P) inside the double-chamfered hexagonal body without inventing detachable parts.",
    actionLabel: "View Product",
    searchKeywords: [
      "hex nut",
      "nut",
      "nuts",
      "internal thread",
      "hexagonal nut",
      "3d",
      "cinematic",
    ],
  },
  {
    id: "washers",
    index: "07",
    name: "Washers",
    productFamily: "Washers",
    route: "/products/washers",
    href: "/products/washers",
    viewerTitle: "Plain & Spring Washers",
    catalogueLabel: "Precision Cold-Forged & Stamped Series",
    specStatus: "Plain & spring washers · Custom tolerances confirmed on RFQ",
    summary:
      "Plain flat washers and helical split spring washers engineered for bolted-joint load distribution and retention.",
    engineeringOverview:
      "Plain Washers and Split Spring Washers manufactured for bolted-joint load distribution and vibration retention across SS 304, SS 316, spring steel, and coated finishes.",
    availabilityNote: "Specifications & compatibility confirmed via RFQ",
    hasCatalogueReference: false,
    datasetRef: null,
    dimensionSource: null,
    verificationStatus:
      "Engineered to standard or custom washer profiles; thickness & OD tolerances confirmed on RFQ",
    availableAnnotations: [],
    base3dAvailable: true,
    cinematicAvailable: true,
    cinematicModeSummary:
      "Dark-studio coaxial inspection of both Plain Flat Washer and Helical Split Spring Washer profiles, highlighting central bore chamfers and the raised split spring form.",
    actionLabel: "View Product",
    searchKeywords: [
      "washer",
      "washers",
      "plain washer",
      "flat washer",
      "spring washer",
      "split washer",
      "3d",
      "cinematic",
    ],
  },
  {
    id: "studs",
    index: "08",
    name: "Studs",
    productFamily: "Studs",
    route: "/products/studs",
    href: "/products/studs",
    viewerTitle: "Threaded Stud",
    catalogueLabel: "Precision Cold-Forged & CNC-Finished Fasteners",
    specStatus: "Full & half thread studs · Custom tolerances confirmed on RFQ",
    summary:
      "Full-thread and half-thread cylindrical fastener studs manufactured to customer drawings and metric specifications.",
    engineeringOverview:
      "Full-thread and half-thread cylindrical fastener studs rolled across 12 supported thread forms. Exact thread lengths, chamfer angles, tolerances, and alloy grades are confirmed on quotation.",
    availabilityNote: "Specifications & compatibility confirmed via RFQ",
    hasCatalogueReference: false,
    datasetRef: null,
    dimensionSource: null,
    verificationStatus:
      "Engineered full & half thread stud profiles; thread lengths & tolerances confirmed on RFQ",
    availableAnnotations: [],
    base3dAvailable: true,
    cinematicAvailable: true,
    cinematicModeSummary:
      "Dark-studio sectional inspection switching live between Half Thread and Full Thread stud constructions, highlighting chamfered ends and threaded zones.",
    actionLabel: "View Product",
    searchKeywords: [
      "stud",
      "studs",
      "threaded rod",
      "full thread",
      "half thread",
      "double end",
      "3d",
      "cinematic",
    ],
  },
] as const;

export function getProductFamilyById(id: ProductFamilyId): ProductFamilyItem {
  const found = PHASE_ONE_PRODUCT_FAMILIES.find((item) => item.id === id);
  return found ?? PHASE_ONE_PRODUCT_FAMILIES[0];
}

export function isProductFamilyId(value: string): value is ProductFamilyId {
  return PHASE_ONE_PRODUCT_FAMILIES.some((item) => item.id === value);
}
