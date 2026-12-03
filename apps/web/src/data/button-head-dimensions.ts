/**
 * Catalogue Page 5, Table 2 — Provisional Button Head Screws Dimensional Dataset
 *
 * Single source of truth transcribed verbatim from the second dimensional table
 * on page 5 of assets/brand/ufpl catalogue.pdf.
 *
 * Guardrails:
 * - Do NOT label this dataset with any unconfirmed DIN/ISO standard code.
 * - M14 is ABSENT from the source table — do NOT fabricate an M14 row.
 * - Do NOT add values absent from the source table (no thread length b,
 *   no tolerances, no per-diameter length matrix).
 */

export type ButtonHeadDiameterLabel =
  | "M3"
  | "M4"
  | "M5"
  | "M6"
  | "M8"
  | "M10"
  | "M12"
  | "M16";

export interface ButtonHeadDimensionRecord {
  diameter: ButtonHeadDiameterLabel;
  /** Nominal thread diameter d (mm) */
  d: number;
  /** Thread pitch P (mm) */
  P: number;
  /** Domed head diameter dk, max (mm) */
  dkMax: number;
  /** Head height k, max (mm) */
  kMax: number;
  /** Internal hex socket size s (mm) */
  s: number;
  /** Minimum key engagement t (mm) */
  t: number;
  unit: "mm";
  source: "UFPL catalogue, page 5, second dimensional table";
  verificationStatus: "catalogue values transcribed; product-table mapping pending company confirmation";
}

export const BUTTON_HEAD_DATASET_TITLE =
  "Catalogue Page 5, Table 2 — provisional Button Head Screw reference" as const;

export const BUTTON_HEAD_SOURCE_LABEL =
  "UFPL catalogue, page 5, second dimensional table" as const;

export const BUTTON_HEAD_VERIFICATION_STATUS =
  "catalogue values transcribed; product-table mapping pending company confirmation" as const;

export const BUTTON_HEAD_OMITTED_FIELDS_NOTE =
  "M14 is not listed in Catalogue Page 5 Table 2 and is intentionally omitted. Thread length (b), tolerances, and per-diameter length schedules are confirmed via technical enquiry." as const;

export const BUTTON_HEAD_PLANT_ENVELOPE_NOTE =
  "Overall catalogue plant envelope: M3 × 8 to M16 × 150 (per-diameter standard length matrix not published in catalogue)." as const;

export const BUTTON_HEAD_LENGTH_AVAILABILITY_NOTICE =
  "Final size and length availability confirmed through enquiry." as const;

export const BUTTON_HEAD_DIMENSIONS: readonly ButtonHeadDimensionRecord[] = [
  {
    diameter: "M3",
    d: 3,
    P: 0.5,
    dkMax: 5.7,
    kMax: 1.65,
    s: 2,
    t: 1.04,
    unit: "mm",
    source: BUTTON_HEAD_SOURCE_LABEL,
    verificationStatus: BUTTON_HEAD_VERIFICATION_STATUS,
  },
  {
    diameter: "M4",
    d: 4,
    P: 0.7,
    dkMax: 7.6,
    kMax: 2.2,
    s: 2.5,
    t: 1.3,
    unit: "mm",
    source: BUTTON_HEAD_SOURCE_LABEL,
    verificationStatus: BUTTON_HEAD_VERIFICATION_STATUS,
  },
  {
    diameter: "M5",
    d: 5,
    P: 0.8,
    dkMax: 9.5,
    kMax: 2.75,
    s: 3,
    t: 1.56,
    unit: "mm",
    source: BUTTON_HEAD_SOURCE_LABEL,
    verificationStatus: BUTTON_HEAD_VERIFICATION_STATUS,
  },
  {
    diameter: "M6",
    d: 6,
    P: 1.0,
    dkMax: 10.5,
    kMax: 3.3,
    s: 4,
    t: 2.08,
    unit: "mm",
    source: BUTTON_HEAD_SOURCE_LABEL,
    verificationStatus: BUTTON_HEAD_VERIFICATION_STATUS,
  },
  {
    diameter: "M8",
    d: 8,
    P: 1.25,
    dkMax: 14,
    kMax: 4.4,
    s: 5,
    t: 2.6,
    unit: "mm",
    source: BUTTON_HEAD_SOURCE_LABEL,
    verificationStatus: BUTTON_HEAD_VERIFICATION_STATUS,
  },
  {
    diameter: "M10",
    d: 10,
    P: 1.5,
    dkMax: 17.5,
    kMax: 5.5,
    s: 6,
    t: 3.12,
    unit: "mm",
    source: BUTTON_HEAD_SOURCE_LABEL,
    verificationStatus: BUTTON_HEAD_VERIFICATION_STATUS,
  },
  {
    diameter: "M12",
    d: 12,
    P: 1.75,
    dkMax: 21,
    kMax: 6.6,
    s: 8,
    t: 4.16,
    unit: "mm",
    source: BUTTON_HEAD_SOURCE_LABEL,
    verificationStatus: BUTTON_HEAD_VERIFICATION_STATUS,
  },
  {
    diameter: "M16",
    d: 16,
    P: 2.0,
    dkMax: 28,
    kMax: 8.8,
    s: 10,
    t: 5.2,
    unit: "mm",
    source: BUTTON_HEAD_SOURCE_LABEL,
    verificationStatus: BUTTON_HEAD_VERIFICATION_STATUS,
  },
] as const;

export const DEFAULT_BUTTON_HEAD_DIAMETER: ButtonHeadDiameterLabel = "M8";

export function getButtonHeadDimensionByDiameter(
  diameter: ButtonHeadDiameterLabel
): ButtonHeadDimensionRecord {
  const found = BUTTON_HEAD_DIMENSIONS.find(
    (item) => item.diameter === diameter
  );
  return found ?? BUTTON_HEAD_DIMENSIONS[4]; // Fallback M8
}

export function formatButtonHeadPitchMm(value: number): string {
  return value === 1.25 || value === 1.75 ? value.toFixed(2) : value.toFixed(1);
}

export function formatButtonHeadMetricMm(value: number): string {
  return value.toString();
}
