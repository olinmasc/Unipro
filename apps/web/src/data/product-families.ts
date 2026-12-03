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
    viewerTitle: "Provisional Hex Bolt",
    catalogueLabel: "Catalogue dimensional reference available",
    specStatus: "Reference dimensions (M3–M16) · Mapping pending verification",
    summary:
      "Hexagonal head fasteners covered in the catalogue dimensional reference (M3–M16 diameter series).",
    engineeringOverview:
      "Single-piece cold-forged hexagonal head fasteners with six-flat wrenching geometry and external metric threads. Proportional reference dimensions for d, P, k, and s (M3–M16) are transcribed from Catalogue Page 4, Table 1.",
    availabilityNote: "Grade, finish & length availability confirmed via RFQ",
    hasCatalogueReference: true,
    datasetRef: "src/data/hex-bolt-dimensions.ts",
    dimensionSource: "UFPL catalogue, page 4, first dimensional table",
    verificationStatus:
      "catalogue values transcribed; product-table mapping pending company confirmation",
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
    viewerTitle: "Provisional Allen Bolt",
    catalogueLabel: "Catalogue dimensional reference available",
    specStatus: "Reference dimensions (M3–M16) · Mapping pending verification",
    summary:
      "Cylindrical socket head cap screws covered in the catalogue dimensional reference (M3–M16 diameter series).",
    engineeringOverview:
      "Cylindrical socket head cap fasteners featuring an internal hexagonal socket drive for compact wrenching access. Reference dimensions for d, dk (max), k (max), s, and t (M3–M16) are transcribed from Catalogue Page 4, Table 2; thread pitch (P) is not printed in this table.",
    availabilityNote: "Grade, finish & length availability confirmed via RFQ",
    hasCatalogueReference: true,
    datasetRef: "src/data/allen-bolt-dimensions.ts",
    dimensionSource: "UFPL catalogue, page 4, second dimensional table",
    verificationStatus:
      "catalogue values transcribed; product-table mapping pending company confirmation",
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
    viewerTitle: "Provisional CSK Bolt",
    catalogueLabel: "Catalogue dimensional reference available",
    specStatus: "Reference dimensions (M3–M16) · Mapping pending verification",
    summary:
      "Countersunk hex-socket head screws covered in the catalogue dimensional reference (M3–M16 diameter series).",
    engineeringOverview:
      "Conical countersunk socket head fasteners engineered to seat flush within countersunk mounting surfaces. Reference dimensions for d, P, dk (max), k (max), s, and t (M3–M16) are transcribed from Catalogue Page 5, Table 1.",
    availabilityNote: "Grade, finish & length availability confirmed via RFQ",
    hasCatalogueReference: true,
    datasetRef: "src/data/csk-bolt-dimensions.ts",
    dimensionSource: "UFPL catalogue, page 5, first dimensional table",
    verificationStatus:
      "catalogue values transcribed; product-table mapping pending company confirmation",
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
    viewerTitle: "Provisional Button Head Screw",
    catalogueLabel: "Catalogue dimensional reference available",
    specStatus: "Reference dimensions (M3–M12, M16; M14 N/A) · Mapping pending",
    summary:
      "Low-profile domed socket screws with catalogue reference data for M3–M12 and M16 (M14 not listed in catalogue).",
    engineeringOverview:
      "Low-profile domed head socket screws suited to smooth exterior clearances. Reference dimensions for d, P, dk (max), k (max), s, and t are transcribed from Catalogue Page 5, Table 2 for M3–M12 and M16 (M14 is absent from the source table and is not fabricated).",
    availabilityNote: "Grade, finish & length availability confirmed via RFQ",
    hasCatalogueReference: true,
    datasetRef: "src/data/button-head-dimensions.ts",
    dimensionSource:
      "UFPL catalogue, page 5, second dimensional table (M3–M12, M16; M14 not listed)",
    verificationStatus:
      "catalogue values transcribed; product-table mapping pending company confirmation",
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
    viewerTitle: "Illustrative Grub Screw",
    catalogueLabel: "Specifications available through technical enquiry",
    specStatus: "Confirm dimensions, thread form & grade via RFQ",
    summary:
      "Headless set screws listed in the company catalogue; dimensional details and point types confirmed upon enquiry.",
    engineeringOverview:
      "Headless externally threaded set screws listed in the Phase 1 product categories. No dimensional table appears in the supplied catalogue; exact dimensions, thread forms, and point profiles are confirmed through technical enquiry.",
    availabilityNote: "Specifications & compatibility confirmed via RFQ",
    hasCatalogueReference: false,
    datasetRef: null,
    dimensionSource: null,
    verificationStatus:
      "illustrative headless geometry only; no catalogue dimensional table — confirm specifications via technical enquiry",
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
    viewerTitle: "Provisional Hex Nut",
    catalogueLabel: "Catalogue dimensional reference available",
    specStatus: "Reference dimensions (M3–M16) · Standard pending verification",
    summary:
      "Hexagonal internally threaded nuts covered in the catalogue dimensional reference (M3–M16 diameter series).",
    engineeringOverview:
      "Single-piece hexagonal nuts with an internal threaded bore covering the M3–M16 diameter range in Catalogue Page 5, Table 3 (d, P, s, m, e min). Governing dimensional standard codes are not printed on the source table and remain pending confirmation.",
    availabilityNote: "Grade, finish & governing standard confirmed via RFQ",
    hasCatalogueReference: true,
    datasetRef: "src/data/hex-nut-dimensions.ts",
    dimensionSource: "UFPL catalogue, page 5, third dimensional table",
    verificationStatus:
      "catalogue values transcribed; governing standard pending company confirmation",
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
    viewerTitle: "Illustrative Plain & Spring Washers",
    catalogueLabel: "Specifications available through technical enquiry",
    specStatus: "Plain & spring washers · Confirm specifications via RFQ",
    summary:
      "Plain washers and spring washers listed in the company catalogue; dimensional specifications confirmed on enquiry.",
    engineeringOverview:
      "Plain Washers and Spring Washers listed on Catalogue Page 4 for load distribution and bolted-joint retention. Dimensional tables and standard codes are not published in the supplied PDF and are confirmed via technical enquiry.",
    availabilityNote: "Specifications & compatibility confirmed via RFQ",
    hasCatalogueReference: false,
    datasetRef: null,
    dimensionSource: null,
    verificationStatus:
      "illustrative Plain & Spring Washer geometry only; confirm dimensions & standards via technical enquiry",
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
    viewerTitle: "Illustrative Threaded Stud",
    catalogueLabel: "Specifications available through technical enquiry",
    specStatus: "Full & half thread studs · Confirm specifications via RFQ",
    summary:
      "Full and half thread studs listed in the company catalogue; thread lengths and tolerances confirmed upon enquiry.",
    engineeringOverview:
      "Full-thread and half-thread cylindrical fastener studs listed on Catalogue Page 4. Exact thread lengths, end chamfers, tolerances, and grade availability are confirmed through technical enquiry.",
    availabilityNote: "Specifications & compatibility confirmed via RFQ",
    hasCatalogueReference: false,
    datasetRef: null,
    dimensionSource: null,
    verificationStatus:
      "illustrative Full & Half Thread Stud geometry only; confirm thread lengths & tolerances via technical enquiry",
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
