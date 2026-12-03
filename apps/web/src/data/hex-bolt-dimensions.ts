/**
 * Catalogue Table 1 — Provisional Hex Bolt Dimensional Dataset
 *
 * Single source of truth transcribed verbatim from the first dimensional table
 * on page 4 of assets/brand/ufpl catalogue.pdf.
 *
 * Guardrails:
 * - Do NOT label this dataset with any unconfirmed DIN/ISO standard code.
 * - Do NOT add values absent from the source table (no thread length b,
 *   no across-corners e, no tolerances, no per-diameter length matrix).
 */

export type HexBoltDiameterLabel =
  | "M3"
  | "M4"
  | "M5"
  | "M6"
  | "M8"
  | "M10"
  | "M12"
  | "M14"
  | "M16";

export interface HexBoltDimensionRecord {
  diameter: HexBoltDiameterLabel;
  /** Nominal thread diameter (mm) */
  d: number;
  /** Thread pitch (mm) */
  P: number;
  /** Head height (mm) */
  k: number;
  /** Width across flats (mm) */
  s: number;
  unit: "mm";
  source: "UFPL catalogue, page 4, first dimensional table";
  verificationStatus: "catalogue values transcribed; product-table mapping pending company confirmation";
}

export const HEX_BOLT_DATASET_TITLE =
  "Catalogue Table 1 — provisional Hex Bolt reference" as const;

export const HEX_BOLT_SOURCE_LABEL =
  "UFPL catalogue, page 4, first dimensional table" as const;

export const HEX_BOLT_VERIFICATION_STATUS =
  "catalogue values transcribed; product-table mapping pending company confirmation" as const;

export const OVERALL_PLANT_ENVELOPE_NOTE =
  "Overall catalogue plant envelope: M3 × 8 to M16 × 150 (per-diameter standard length matrix not published in catalogue)." as const;

export const LENGTH_AVAILABILITY_NOTICE =
  "Final size and length availability confirmed through enquiry." as const;

export const HEX_BOLT_DIMENSIONS: readonly HexBoltDimensionRecord[] = [
  {
    diameter: "M3",
    d: 3,
    P: 0.5,
    k: 2.0,
    s: 5.5,
    unit: "mm",
    source: HEX_BOLT_SOURCE_LABEL,
    verificationStatus: HEX_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M4",
    d: 4,
    P: 0.7,
    k: 2.8,
    s: 7,
    unit: "mm",
    source: HEX_BOLT_SOURCE_LABEL,
    verificationStatus: HEX_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M5",
    d: 5,
    P: 0.8,
    k: 3.5,
    s: 8,
    unit: "mm",
    source: HEX_BOLT_SOURCE_LABEL,
    verificationStatus: HEX_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M6",
    d: 6,
    P: 1.0,
    k: 4.0,
    s: 10,
    unit: "mm",
    source: HEX_BOLT_SOURCE_LABEL,
    verificationStatus: HEX_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M8",
    d: 8,
    P: 1.25,
    k: 5.3,
    s: 13,
    unit: "mm",
    source: HEX_BOLT_SOURCE_LABEL,
    verificationStatus: HEX_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M10",
    d: 10,
    P: 1.5,
    k: 6.4,
    s: 17,
    unit: "mm",
    source: HEX_BOLT_SOURCE_LABEL,
    verificationStatus: HEX_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M12",
    d: 12,
    P: 1.75,
    k: 7.5,
    s: 19,
    unit: "mm",
    source: HEX_BOLT_SOURCE_LABEL,
    verificationStatus: HEX_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M14",
    d: 14,
    P: 2.0,
    k: 8.8,
    s: 22,
    unit: "mm",
    source: HEX_BOLT_SOURCE_LABEL,
    verificationStatus: HEX_BOLT_VERIFICATION_STATUS,
  },
  {
    diameter: "M16",
    d: 16,
    P: 2.0,
    k: 10.0,
    s: 24,
    unit: "mm",
    source: HEX_BOLT_SOURCE_LABEL,
    verificationStatus: HEX_BOLT_VERIFICATION_STATUS,
  },
] as const;

export const DEFAULT_HEX_BOLT_DIAMETER: HexBoltDiameterLabel = "M8";

export function getHexBoltDimensionByDiameter(
  diameter: HexBoltDiameterLabel
): HexBoltDimensionRecord {
  const found = HEX_BOLT_DIMENSIONS.find((item) => item.diameter === diameter);
  return found ?? HEX_BOLT_DIMENSIONS[4]; // Fallback M8
}

/**
 * Formats catalogue numbers preserving the printed decimal precision
 * from page 4 of ufpl catalogue.pdf (e.g. 2.0, 1.25, 5.5, 7).
 */
export function formatPitchMm(value: number): string {
  return value === 1.25 || value === 1.75 ? value.toFixed(2) : value.toFixed(1);
}

export function formatHeadHeightMm(value: number): string {
  return value.toFixed(1);
}

export function formatAcrossFlatsMm(value: number): string {
  return Number.isInteger(value) ? value.toString() : value.toFixed(1);
}
