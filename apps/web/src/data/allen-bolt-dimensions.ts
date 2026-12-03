/**
 * Catalogue Table 2 — Provisional Allen Bolt Dimensional Dataset
 *
 * Single source of truth transcribed verbatim from the second dimensional table
 * on page 4 of assets/brand/ufpl catalogue.pdf.
 *
 * Guardrails:
 * - Do NOT label this dataset with any unconfirmed DIN/ISO standard code.
 * - Do NOT invent a Pitch (P) column — Page 4 Table 2 omits Pitch (P).
 * - Do NOT add values absent from the source table (no thread length b,
 *   no tolerances, no per-diameter length matrix).
 */

export type AllenBoltDiameterLabel =
  | "M3"
  | "M4"
  | "M5"
  | "M6"
  | "M8"
  | "M10"
  | "M12"
  | "M14"
  | "M16";

export interface AllenBoltDimensionRecord {
  diameter: AllenBoltDiameterLabel;
  /** Nominal thread diameter d (mm) */
  d: number;
  /** Head diameter dk, max (mm) */
  dkMax: number;
  /** Head height k, max (mm) */
  kMax: number;
  /** Internal hex socket size s (mm) */
  s: number;
  /** Minimum key engagement t (mm) */
  t: number;
  unit: "mm";
  source: "UFPL catalogue, page 4, second dimensional table";
  verificationStatus: "catalogue values transcribed; product-table mapping pending company confirmation";
}

export const ALLEN_BOLT_DATASET_TITLE =
  "Catalogue Table 2 — provisional Allen Bolt reference" as const;

export const ALLEN_BOLT_SOURCE_LABEL =
  "UFPL catalogue, page 4, second dimensional table" as const;

export const ALLEN_BOLT_VERIFICATION_STATUS =
  "catalogue values transcribed; product-table mapping pending company confirmation" as const;

export const ALLEN_BOLT_OMITTED_FIELDS_NOTE =
  "Thread pitch (P), thread length (b), tolerances, and per-diameter length schedules are not printed in this catalogue table and are confirmed via technical enquiry." as const;

export const ALLEN_BOLT_PLANT_ENVELOPE_NOTE =
  "Overall catalogue plant envelope: M3 × 8 to M16 × 150 (per-diameter standard length matrix not published in catalogue)." as const;

export const ALLEN_BOLT_LENGTH_AVAILABILITY_NOTICE =
  "Final size, thread pitch, and length availability confirmed through enquiry." as const;

export const ALLEN_BOLT_DIMENSIONS: readonly AllenBoltDimensionRecord[] = [
  {
    diameter: "M3",
    d: 3,
    dkMax: 5.5,
    kMax: 3,
    s: 2.5,
    t: 1.3,
    unit: "mm",
    source: ALLEN_BOLT_SOURCE_LABEL,
    verificationStatus: ALLEN_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M4",
    d: 4,
    dkMax: 7,
    kMax: 4,
    s: 3,
    t: 2,
    unit: "mm",
    source: ALLEN_BOLT_SOURCE_LABEL,
    verificationStatus: ALLEN_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M5",
    d: 5,
    dkMax: 8.5,
    kMax: 5,
    s: 4,
    t: 2.5,
    unit: "mm",
    source: ALLEN_BOLT_SOURCE_LABEL,
    verificationStatus: ALLEN_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M6",
    d: 6,
    dkMax: 10,
    kMax: 6,
    s: 5,
    t: 3,
    unit: "mm",
    source: ALLEN_BOLT_SOURCE_LABEL,
    verificationStatus: ALLEN_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M8",
    d: 8,
    dkMax: 13,
    kMax: 8,
    s: 6,
    t: 4,
    unit: "mm",
    source: ALLEN_BOLT_SOURCE_LABEL,
    verificationStatus: ALLEN_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M10",
    d: 10,
    dkMax: 16,
    kMax: 10,
    s: 8,
    t: 5,
    unit: "mm",
    source: ALLEN_BOLT_SOURCE_LABEL,
    verificationStatus: ALLEN_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M12",
    d: 12,
    dkMax: 18,
    kMax: 12,
    s: 10,
    t: 6,
    unit: "mm",
    source: ALLEN_BOLT_SOURCE_LABEL,
    verificationStatus: ALLEN_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M14",
    d: 14,
    dkMax: 21,
    kMax: 14,
    s: 12,
    t: 7,
    unit: "mm",
    source: ALLEN_BOLT_SOURCE_LABEL,
    verificationStatus: ALLEN_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M16",
    d: 16,
    dkMax: 24,
    kMax: 16,
    s: 14,
    t: 8,
    unit: "mm",
    source: ALLEN_BOLT_SOURCE_LABEL,
    verificationStatus: ALLEN_BOLT_VERIFICATION_STATUS,
  },
] as const;

export const DEFAULT_ALLEN_BOLT_DIAMETER: AllenBoltDiameterLabel = "M8";

export function getAllenBoltDimensionByDiameter(
  diameter: AllenBoltDiameterLabel
): AllenBoltDimensionRecord {
  const found = ALLEN_BOLT_DIMENSIONS.find((item) => item.diameter === diameter);
  return found ?? ALLEN_BOLT_DIMENSIONS[4]; // Fallback M8
}

/**
 * Formats catalogue measurements preserving exact printed decimal precision
 * from page 4 Table 2 of ufpl catalogue.pdf (e.g. 5.5, 7, 2.5, 1.3, 3).
 */
export function formatAllenDimensionMm(value: number): string {
  return Number.isInteger(value) ? value.toString() : value.toFixed(1);
}
