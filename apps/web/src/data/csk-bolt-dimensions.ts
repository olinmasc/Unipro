/**
 * Catalogue Page 5, Table 1 — Provisional CSK Bolt Dimensional Dataset
 *
 * Single source of truth transcribed verbatim from the first dimensional table
 * on page 5 of assets/brand/ufpl catalogue.pdf.
 *
 * Guardrails:
 * - Do NOT label this dataset with any unconfirmed DIN/ISO standard code.
 * - Do NOT add values absent from the source table (no thread length b,
 *   no countersink angle tolerances, no per-diameter length matrix).
 */

export type CskBoltDiameterLabel =
  | "M3"
  | "M4"
  | "M5"
  | "M6"
  | "M8"
  | "M10"
  | "M12"
  | "M14"
  | "M16";

export interface CskBoltDimensionRecord {
  diameter: CskBoltDiameterLabel;
  /** Nominal thread diameter d (mm) */
  d: number;
  /** Thread pitch P (mm) */
  P: number;
  /** Head diameter dk, max (mm) */
  dkMax: number;
  /** Head height k, max (mm) */
  kMax: number;
  /** Internal hex socket size s (mm) */
  s: number;
  /** Minimum key engagement t (mm) */
  t: number;
  unit: "mm";
  source: "UFPL catalogue, page 5, first dimensional table";
  verificationStatus: "catalogue values transcribed; product-table mapping pending company confirmation";
}

export const CSK_BOLT_DATASET_TITLE =
  "Catalogue Page 5, Table 1 — provisional CSK Bolt reference" as const;

export const CSK_BOLT_SOURCE_LABEL =
  "UFPL catalogue, page 5, first dimensional table" as const;

export const CSK_BOLT_VERIFICATION_STATUS =
  "catalogue values transcribed; product-table mapping pending company confirmation" as const;

export const CSK_BOLT_OMITTED_FIELDS_NOTE =
  "Thread length (b), tolerances, and per-diameter length schedules are not printed in this catalogue table and are confirmed via technical enquiry." as const;

export const CSK_BOLT_PLANT_ENVELOPE_NOTE =
  "Overall catalogue plant envelope: M3 × 8 to M16 × 150 (per-diameter standard length matrix not published in catalogue)." as const;

export const CSK_BOLT_LENGTH_AVAILABILITY_NOTICE =
  "Final size and length availability confirmed through enquiry." as const;

export const CSK_BOLT_DIMENSIONS: readonly CskBoltDimensionRecord[] = [
  {
    diameter: "M3",
    d: 3,
    P: 0.5,
    dkMax: 6.72,
    kMax: 1.86,
    s: 2,
    t: 1.1,
    unit: "mm",
    source: CSK_BOLT_SOURCE_LABEL,
    verificationStatus: CSK_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M4",
    d: 4,
    P: 0.7,
    dkMax: 8.96,
    kMax: 2.48,
    s: 2.5,
    t: 1.5,
    unit: "mm",
    source: CSK_BOLT_SOURCE_LABEL,
    verificationStatus: CSK_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M5",
    d: 5,
    P: 0.8,
    dkMax: 11.2,
    kMax: 3.1,
    s: 3,
    t: 1.9,
    unit: "mm",
    source: CSK_BOLT_SOURCE_LABEL,
    verificationStatus: CSK_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M6",
    d: 6,
    P: 1.0,
    dkMax: 13.44,
    kMax: 3.72,
    s: 4,
    t: 2.2,
    unit: "mm",
    source: CSK_BOLT_SOURCE_LABEL,
    verificationStatus: CSK_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M8",
    d: 8,
    P: 1.25,
    dkMax: 17.92,
    kMax: 4.96,
    s: 5,
    t: 3.0,
    unit: "mm",
    source: CSK_BOLT_SOURCE_LABEL,
    verificationStatus: CSK_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M10",
    d: 10,
    P: 1.5,
    dkMax: 22.4,
    kMax: 6.2,
    s: 6,
    t: 3.6,
    unit: "mm",
    source: CSK_BOLT_SOURCE_LABEL,
    verificationStatus: CSK_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M12",
    d: 12,
    P: 1.75,
    dkMax: 26.88,
    kMax: 7.44,
    s: 8,
    t: 4.3,
    unit: "mm",
    source: CSK_BOLT_SOURCE_LABEL,
    verificationStatus: CSK_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M14",
    d: 14,
    P: 2.0,
    dkMax: 30.8,
    kMax: 8.4,
    s: 10,
    t: 4.5,
    unit: "mm",
    source: CSK_BOLT_SOURCE_LABEL,
    verificationStatus: CSK_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M16",
    d: 16,
    P: 2.0,
    dkMax: 33.6,
    kMax: 8.8,
    s: 10,
    t: 4.8,
    unit: "mm",
    source: CSK_BOLT_SOURCE_LABEL,
    verificationStatus: CSK_BOLT_VERIFICATION_STATUS,
  },
] as const;

export const DEFAULT_CSK_BOLT_DIAMETER: CskBoltDiameterLabel = "M8";

export function getCskBoltDimensionByDiameter(
  diameter: CskBoltDiameterLabel
): CskBoltDimensionRecord {
  const found = CSK_BOLT_DIMENSIONS.find((item) => item.diameter === diameter);
  return found ?? CSK_BOLT_DIMENSIONS[4]; // Fallback M8
}

/**
 * Formats catalogue numbers preserving the exact printed decimal precision
 * from page 5 Table 1 of ufpl catalogue.pdf.
 */
export function formatCskPitchMm(value: number): string {
  return value === 1.25 || value === 1.75 ? value.toFixed(2) : value.toFixed(1);
}

export function formatCskSocketMm(value: number): string {
  return Number.isInteger(value) ? value.toString() : value.toFixed(1);
}

export function formatCskKeyEngagementMm(value: number): string {
  return value.toFixed(1);
}

export function formatCskHeadMetricMm(value: number): string {
  return value.toString();
}
