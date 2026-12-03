import { CSK_BOLT_DIMENSIONS, CSK_BOLT_SOURCE_LABEL, formatCskHeadMetricMm, formatCskKeyEngagementMm, formatCskPitchMm, formatCskSocketMm } from "@/data/csk-bolt-dimensions";
import { ALLEN_BOLT_DIMENSIONS, ALLEN_BOLT_SOURCE_LABEL, formatAllenDimensionMm } from "@/data/allen-bolt-dimensions";
import { BUTTON_HEAD_DIMENSIONS, BUTTON_HEAD_OMITTED_FIELDS_NOTE, BUTTON_HEAD_SOURCE_LABEL, formatButtonHeadMetricMm, formatButtonHeadPitchMm } from "@/data/button-head-dimensions";
import { HEX_BOLT_DIMENSIONS, HEX_BOLT_SOURCE_LABEL, LENGTH_AVAILABILITY_NOTICE, OVERALL_PLANT_ENVELOPE_NOTE, formatAcrossFlatsMm, formatHeadHeightMm, formatPitchMm } from "@/data/hex-bolt-dimensions";
import { HEX_NUT_DIMENSIONS, HEX_NUT_SOURCE_LABEL, formatHexNutCornersMm, formatHexNutFlatsOrHeightMm, formatHexNutPitchMm } from "@/data/hex-nut-dimensions";
import { PHASE_ONE_PRODUCT_FAMILIES, type ProductFamilyId, type ProductFamilyItem } from "@/data/product-families";

export const UNIPRO_COMPANY_FACTS = {
  legalName: "Unipro Fasteners Pvt. Ltd.",
  established: "2000",
  formerly: "AVS Fasteners",
  tagline: "Precision. Reliability. Engineering.",
  plantEnvelope: "M3 x 8 to M16 x 150",
  address:
    "Gala 5 & 6, Ambaji Industrial Estate, Patel Wadi, Range Office, Vasai East, Maharashtra, 401208, IN",
  phones: ["+91 93236 18548", "+91 93236 18547"],
  email: "ufplalways@gmail.com",
  toolingCapabilities: [
    "Cold forging and thread rolling machinery",
    "Dedicated in-house tool room for Carbide Die Management",
    "Equipped finishing and Quality Control (QC) departments",
    "Partial forged - CNC finished hybrid manufacturing for custom parts",
    "Custom components manufactured to customer engineering drawings",
  ],
  materials: [
    "Stainless Steel SS 304",
    "Stainless Steel SS 316",
    "SS 302 CHQ / SS 409 / SS 410",
    "High Tensile 8.8 / 10.9 / 12.9",
    "Mild Steel (MS)",
    "Super Duplex / Monel / Inconel / Titanium",
  ],
  treatments: [
    "Solution Annealing",
    "Through Hardening",
    "Case Hardening",
    "Vacuum Hardening",
  ],
  finishes: [
    "Natural Finish",
    "Oil Finish",
    "Blackodised",
    "Trivalent Blue",
    "Trivalent Yellow",
    "Olive Green",
    "Dacromet Coated",
    "Electro Polished",
    "Zinc Black",
    "Hot Dip Galvanized",
    "GI Plating",
    "Zinc Flake",
    "ENP",
  ],
  industries: [
    "Oil & Gas",
    "Construction Infra",
    "Automobile",
    "Fabrication",
    "Aerospace",
    "Solar Energy Infra",
    "Electrical & Electronics",
    "Pharmaceutical Infra",
    "Home Equipment",
    "Wind Energy Infra",
    "Railways",
    "Medical Equipment",
    "Industrial Equipment",
    "Ship Building",
    "All Walks of Engineering",
  ],
  verificationRules: [
    "3D fastener models and card previews show illustrative geometry and are not to scale.",
    "Standard mappings marked 'Mapping Pending Confirmation' (DIN 933 Table 1, DIN 912 Table 2, DIN 7991 CSK Table 1, ISO 7380 Button Head Table 2) are provisional until approved by Unipro Engineering.",
    "Hex Nuts use transcribed Table 3 data where no governing DIN/ISO code appears in the source table.",
    "Per-diameter length availability within the M3 x 8 to M16 x 150 envelope is confirmed on quotation request.",
    "Button Head Screws Table 2 explicitly omits M14.",
    "No live unit pricing, stock quantities, MOQ, tolerances, delivery schedules, or ISO/IATF certifications are published on this website.",
  ],
} as const;

export interface NormalizedDimensionSummary {
  diameter: string;
  lines: string[];
  sourceNote: string;
}

export function lookupFamilyDimension(
  familyId: ProductFamilyId,
  diameterQuery: string
): NormalizedDimensionSummary | null {
  const normalized = diameterQuery.trim().toUpperCase();

  if (familyId === "hex-bolts") {
    const row = HEX_BOLT_DIMENSIONS.find((r) => r.diameter === normalized);
    if (!row) return null;
    return {
      diameter: row.diameter,
      lines: [
        `Nominal diameter d: ${row.d} mm`,
        `Thread pitch P: ${formatPitchMm(row.P)} mm`,
        `Max head height k: ${formatHeadHeightMm(row.k)} mm`,
        `Max across flats s: ${formatAcrossFlatsMm(row.s)} mm`,
      ],
      sourceNote: `${HEX_BOLT_SOURCE_LABEL} (DIN 933 mapping pending company confirmation).`,
    };
  }

  if (familyId === "allen-bolts") {
    const row = ALLEN_BOLT_DIMENSIONS.find((r) => r.diameter === normalized);
    if (!row) return null;
    return {
      diameter: row.diameter,
      lines: [
        `Nominal diameter d: ${row.d} mm`,
        `Max head diameter dk: ${formatAllenDimensionMm(row.dkMax)} mm`,
        `Max head height k: ${formatAllenDimensionMm(row.kMax)} mm`,
        `Hex socket s: ${formatAllenDimensionMm(row.s)} mm`,
        `Min key engagement t: ${formatAllenDimensionMm(row.t)} mm`,
      ],
      sourceNote: `${ALLEN_BOLT_SOURCE_LABEL} (Pitch P not printed in Table 2; DIN 912 mapping pending confirmation).`,
    };
  }

  if (familyId === "csk-bolts") {
    const row = CSK_BOLT_DIMENSIONS.find((r) => r.diameter === normalized);
    if (!row) return null;
    return {
      diameter: row.diameter,
      lines: [
        `Nominal diameter d: ${row.d} mm`,
        `Thread pitch P: ${formatCskPitchMm(row.P)} mm`,
        `Max head diameter dk: ${formatCskHeadMetricMm(row.dkMax)} mm`,
        `Max head height k: ${formatCskHeadMetricMm(row.kMax)} mm`,
        `Hex socket s: ${formatCskSocketMm(row.s)} mm`,
        `Min key engagement t: ${formatCskKeyEngagementMm(row.t)} mm`,
      ],
      sourceNote: `${CSK_BOLT_SOURCE_LABEL} (DIN 7991 mapping pending company confirmation).`,
    };
  }

  if (familyId === "button-head-screws") {
    const row = BUTTON_HEAD_DIMENSIONS.find((r) => r.diameter === normalized);
    if (!row) return null;
    return {
      diameter: row.diameter,
      lines: [
        `Nominal diameter d: ${row.d} mm`,
        `Thread pitch P: ${formatButtonHeadPitchMm(row.P)} mm`,
        `Max head diameter dk: ${formatButtonHeadMetricMm(row.dkMax)} mm`,
        `Max head height k: ${formatButtonHeadMetricMm(row.kMax)} mm`,
        `Hex socket s: ${formatButtonHeadMetricMm(row.s)} mm`,
        `Min key engagement t: ${formatButtonHeadMetricMm(row.t)} mm`,
      ],
      sourceNote: `${BUTTON_HEAD_SOURCE_LABEL} (${BUTTON_HEAD_OMITTED_FIELDS_NOTE}).`,
    };
  }

  if (familyId === "hex-nuts") {
    const row = HEX_NUT_DIMENSIONS.find((r) => r.diameter === normalized);
    if (!row) return null;
    return {
      diameter: row.diameter,
      lines: [
        `Nominal diameter d: ${row.d} mm`,
        `Thread pitch P: ${formatHexNutPitchMm(row.P)} mm`,
        `Max across flats s: ${formatHexNutFlatsOrHeightMm(row.s)} mm`,
        `Max nut height m: ${formatHexNutFlatsOrHeightMm(row.m)} mm`,
        `Min across corners e: ${formatHexNutCornersMm(row.eMin)} mm`,
      ],
      sourceNote: `${HEX_NUT_SOURCE_LABEL} (no governing DIN/ISO code printed in extract).`,
    };
  }

  return null;
}

export function getSupportedDiametersForFamily(
  familyId: ProductFamilyId
): string[] {
  switch (familyId) {
    case "hex-bolts":
      return HEX_BOLT_DIMENSIONS.map((r) => r.diameter);
    case "allen-bolts":
      return ALLEN_BOLT_DIMENSIONS.map((r) => r.diameter);
    case "csk-bolts":
      return CSK_BOLT_DIMENSIONS.map((r) => r.diameter);
    case "button-head-screws":
      return BUTTON_HEAD_DIMENSIONS.map((r) => r.diameter);
    case "hex-nuts":
      return HEX_NUT_DIMENSIONS.map((r) => r.diameter);
    default:
      return [];
  }
}

export function getFamilyItem(id: ProductFamilyId): ProductFamilyItem {
  return (
    PHASE_ONE_PRODUCT_FAMILIES.find((item) => item.id === id) ??
    PHASE_ONE_PRODUCT_FAMILIES[0]
  );
}

/**
 * Compact verified system prompt context injected strictly on the server when
 * GEMINI_API_KEY is configured in .env.local.
 */
export function buildServerSystemPrompt(): string {
  const familyDigest = PHASE_ONE_PRODUCT_FAMILIES.map((f) => {
    const dias = getSupportedDiametersForFamily(f.id);
    return `- ${f.name} (${f.route}) [${f.catalogueLabel}]: ${f.summary} | Spec status: ${f.specStatus}${dias.length ? ` | Diameters: ${dias.join(", ")}` : ""}`;
  }).join("\n");

  return [
    `You are Unipro Assist, the engineering desk assistant on the official Unipro Fasteners Pvt. Ltd. website.`,
    `Tone: professional, concise, engineering-minded. No emojis, no casual filler, no ungrounded claims.`,
    ``,
    `COMPANY FACTS (VERIFIED):`,
    `- Legal name: ${UNIPRO_COMPANY_FACTS.legalName} (Est. ${UNIPRO_COMPANY_FACTS.established}, formerly ${UNIPRO_COMPANY_FACTS.formerly}).`,
    `- Tagline: ${UNIPRO_COMPANY_FACTS.tagline}`,
    `- Overall cold-forging envelope: ${UNIPRO_COMPANY_FACTS.plantEnvelope} (${OVERALL_PLANT_ENVELOPE_NOTE} ${LENGTH_AVAILABILITY_NOTICE})`,
    `- Plant address: ${UNIPRO_COMPANY_FACTS.address}`,
    `- Phone: ${UNIPRO_COMPANY_FACTS.phones.join(" / ")}`,
    `- Email: ${UNIPRO_COMPANY_FACTS.email}`,
    ``,
    `PHASE 1 PRODUCT FAMILIES (8 CORE FAMILIES):`,
    familyDigest,
    ``,
    `MATERIALS & FINISHES (VERIFIED):`,
    `- Base materials: ${UNIPRO_COMPANY_FACTS.materials.join("; ")}`,
    `- Treatments: ${UNIPRO_COMPANY_FACTS.treatments.join("; ")}`,
    `- Surface finishes: ${UNIPRO_COMPANY_FACTS.finishes.join("; ")}`,
    `- Industries served: ${UNIPRO_COMPANY_FACTS.industries.join("; ")}`,
    ``,
    `STRICT NON-NEGOTIABLE GUARDRAILS:`,
    ...UNIPRO_COMPANY_FACTS.verificationRules.map((rule) => `- ${rule}`),
    `- If the user asks about prices, stock counts, MOQ, tolerances, delivery times, unverified certifications, or standards not listed here, state plainly that this information is not published on the website and direct them to the Quotation Desk (#enquiry) or ${UNIPRO_COMPANY_FACTS.email} / ${UNIPRO_COMPANY_FACTS.phones[0]}.`,
    `- Keep replies focused and under 120 words unless listing dimensional specifications.`,
  ].join("\n");
}
