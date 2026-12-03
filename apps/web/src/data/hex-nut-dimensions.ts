/**
 * Catalogue Page 5, Table 3 — Provisional Hex Nut Dimensional Dataset
 *
 * Single source of truth transcribed verbatim from the third dimensional table
 * on page 5 of assets/brand/ufpl catalogue.pdf.
 *
 * Guardrails:
 * - No governing DIN/ISO standard code is printed on this table (do NOT display DIN 934 / ISO 4032).
 * - Preserve exact decimal precision from the printed PDF (e.g., e min with 2 decimal places).
 * - Do NOT invent thread tolerances, proof loads, or material compatibility.
 */

export type HexNutDiameterLabel =
  | "M3"
  | "M4"
  | "M5"
  | "M6"
  | "M8"
  | "M10"
  | "M12"
  | "M14"
  | "M16";

export interface HexNutDimensionRecord {
  diameter: HexNutDiameterLabel;
  /** Nominal internal thread diameter d (mm) */
  d: number;
  /** Thread pitch P (mm) */
  P: number;
  /** Width across flats s (mm) */
  s: number;
  /** Nut height m (mm) */
  m: number;
  /** Width across corners e, min (mm) */
  eMin: number;
  unit: "mm";
  source: "UFPL catalogue, page 5, third dimensional table";
  verificationStatus: "catalogue values transcribed; governing standard pending company confirmation";
}

export const HEX_NUT_DATASET_TITLE =
  "Catalogue Page 5, Table 3 — provisional Hex Nut reference" as const;

export const HEX_NUT_SOURCE_LABEL =
  "UFPL catalogue, page 5, third dimensional table" as const;

export const HEX_NUT_VERIFICATION_STATUS =
  "catalogue values transcribed; governing standard pending company confirmation" as const;

export const HEX_NUT_OMITTED_FIELDS_NOTE =
  "No governing dimensional standard code, thread class, or proof-load specification is printed on Catalogue Page 5 Table 3; final specifications are confirmed via technical enquiry." as const;

export const HEX_NUT_DIMENSIONS: readonly HexNutDimensionRecord[] = [
  {
    diameter: "M3",
    d: 3,
    P: 0.5,
    s: 5.5,
    m: 2.4,
    eMin: 6.01,
    unit: "mm",
    source: HEX_NUT_SOURCE_LABEL,
    verificationStatus: HEX_NUT_VERIFICATION_STATUS,
  },
  {
    diameter: "M4",
    d: 4,
    P: 0.7,
    s: 7,
    m: 3.2,
    eMin: 7.66,
    unit: "mm",
    source: HEX_NUT_SOURCE_LABEL,
    verificationStatus: HEX_NUT_VERIFICATION_STATUS,
  },
  {
    diameter: "M5",
    d: 5,
    P: 0.8,
    s: 8,
    m: 4,
    eMin: 8.79,
    unit: "mm",
    source: HEX_NUT_SOURCE_LABEL,
    verificationStatus: HEX_NUT_VERIFICATION_STATUS,
  },
  {
    diameter: "M6",
    d: 6,
    P: 1.0,
    s: 10,
    m: 5,
    eMin: 11.05,
    unit: "mm",
    source: HEX_NUT_SOURCE_LABEL,
    verificationStatus: HEX_NUT_VERIFICATION_STATUS,
  },
  {
    diameter: "M8",
    d: 8,
    P: 1.25,
    s: 13,
    m: 6.5,
    eMin: 14.38,
    unit: "mm",
    source: HEX_NUT_SOURCE_LABEL,
    verificationStatus: HEX_NUT_VERIFICATION_STATUS,
  },
  {
    diameter: "M10",
    d: 10,
    P: 1.5,
    s: 17,
    m: 8,
    eMin: 18.9,
    unit: "mm",
    source: HEX_NUT_SOURCE_LABEL,
    verificationStatus: HEX_NUT_VERIFICATION_STATUS,
  },
  {
    diameter: "M12",
    d: 12,
    P: 1.75,
    s: 19,
    m: 10,
    eMin: 21.1,
    unit: "mm",
    source: HEX_NUT_SOURCE_LABEL,
    verificationStatus: HEX_NUT_VERIFICATION_STATUS,
  },
  {
    diameter: "M14",
    d: 14,
    P: 2.0,
    s: 22,
    m: 11,
    eMin: 24.49,
    unit: "mm",
    source: HEX_NUT_SOURCE_LABEL,
    verificationStatus: HEX_NUT_VERIFICATION_STATUS,
  },
  {
    diameter: "M16",
    d: 16,
    P: 2.0,
    s: 24,
    m: 13,
    eMin: 26.75,
    unit: "mm",
    source: HEX_NUT_SOURCE_LABEL,
    verificationStatus: HEX_NUT_VERIFICATION_STATUS,
  },
] as const;

export const DEFAULT_HEX_NUT_DIAMETER: HexNutDiameterLabel = "M8";

export function getHexNutDimensionByDiameter(
  diameter: HexNutDiameterLabel
): HexNutDimensionRecord {
  const found = HEX_NUT_DIMENSIONS.find((item) => item.diameter === diameter);
  return found ?? HEX_NUT_DIMENSIONS[4]; // Fallback M8
}

export function formatHexNutPitchMm(value: number): string {
  return value === 1.25 || value === 1.75 ? value.toFixed(2) : value.toFixed(1);
}

export function formatHexNutFlatsOrHeightMm(value: number): string {
  return Number.isInteger(value) ? value.toString() : value.toFixed(1);
}

export function formatHexNutCornersMm(value: number): string {
  return value.toFixed(2);
}
