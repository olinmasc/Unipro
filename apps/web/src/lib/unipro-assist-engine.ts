import {
  PHASE_ONE_PRODUCT_FAMILIES,
  type ProductFamilyId,
} from "@/data/product-families";
import {
  UNIPRO_COMPANY_FACTS,
  getFamilyItem,
  getSupportedDiametersForFamily,
  lookupFamilyDimension,
} from "./unipro-knowledge";

export interface AssistAction {
  type: "link" | "enquiry" | "prompt";
  label: string;
  href?: string;
  productId?: ProductFamilyId;
  productLabel?: string;
  diameter?: string;
  note?: string;
  prompt?: string;
}

export interface AssistResponse {
  id: string;
  reply: string;
  note?: string;
  actions: AssistAction[];
  quickReplies: string[];
  mode: "deterministic" | "gemini";
}

const DEFAULT_QUICK_REPLIES = [
  "Hex vs Allen vs CSK",
  "Hex Bolt M12",
  "Button Head M14",
  "Materials & finishes",
  "Contact Vasai plant",
];

function makeId(): string {
  return `assist-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function detectProductFamily(query: string): ProductFamilyId | null {
  const q = query.toLowerCase();
  if (/(button\s*head|domed|iso\s*7380)/.test(q)) return "button-head-screws";
  if (/(allen|socket\s*cap|socket\s*head|din\s*912)/.test(q)) return "allen-bolts";
  if (/(csk|countersunk|counter\s*sunk|flat\s*head|din\s*7991)/.test(q)) return "csk-bolts";
  if (/(grub|set\s*screw|din\s*915)/.test(q)) return "grub-screws";
  if (/(hex\s*nut|nuts?\b)/.test(q)) return "hex-nuts";
  if (/(washer|plain\s*washer|spring\s*washer)/.test(q)) return "washers";
  if (/(stud|threaded\s*bar|half\s*thread|full\s*thread)/.test(q)) return "studs";
  if (/(hex\s*bolt|hexagonal\s*bolt|hex\b|din\s*933)/.test(q)) return "hex-bolts";
  return null;
}

function extractDiameter(query: string): string | null {
  const match = query.toUpperCase().match(/\bM(3|4|5|6|8|10|12|14|16|18|20|22|24|30)\b/);
  return match ? `M${match[1]}` : null;
}

function buildEnquiryHref(productId: ProductFamilyId, diameter?: string): string {
  const params = new URLSearchParams();
  params.set("product", productId);
  if (diameter) {
    params.set("diameter", diameter);
  }
  return `/?${params.toString()}#enquiry`;
}

/**
 * Grounded deterministic engineering assistant engine.
 * Answers strictly from verified Phase 1 site catalogue datasets,
 * Plant capabilities, and DATA_VERIFICATION.md rules.
 */
export function answerWithDeterministicEngine(rawInput: string): AssistResponse {
  const input = rawInput.trim();
  const q = input.toLowerCase();

  const familyId = detectProductFamily(q);
  const diameter = extractDiameter(input);

  // 1. Strict non-verified claims guardrail (pricing, stock, lead time, tolerances, unconfirmed certs/claims)
  if (
    /(price|pricing|cost|rate|rupee|inr|\$|quote\s*amount|moq|minimum\s*order|stock|inventory|available\s*qty|in\s*stock|ready\s*stock|lead\s*time|delivery|shipping|dispatch|tolerance|grade\s*class|6g|6h|iso\s*9001|iso\s*14001|iatf|certificate|certifications|2\s*million|250\+|million\s*per\s*day)/.test(
      q
    )
  ) {
    return {
      id: makeId(),
      mode: "deterministic",
      reply:
        "Unipro Fasteners does not publish unit pricing, live stock quantities, MOQ, thread tolerances, lead times, or ISO/IATF certifications on this website. All commercial and batch feasibility details are confirmed directly on quotation review.",
      note: `Contact Engineering Desk: ${UNIPRO_COMPANY_FACTS.phones[0]} · ${UNIPRO_COMPANY_FACTS.email}`,
      actions: [
        {
          type: "enquiry",
          label: familyId
            ? `Queue ${getFamilyItem(familyId).name} for RFQ`
            : "Queue General RFQ",
          productId: familyId ?? "hex-bolts",
          productLabel: familyId ? getFamilyItem(familyId).name : "Hex Bolts",
          diameter: diameter ?? undefined,
          note: "Customer requested pricing / stock / delivery confirmation.",
        },
        {
          type: "link",
          label: "Open Quotation Desk",
          href: familyId
            ? buildEnquiryHref(familyId, diameter ?? undefined)
            : "/#enquiry",
        },
      ],
      quickReplies: ["Hex Bolt M12", "Materials & finishes", "Contact Vasai plant"],
    };
  }

  // 2. Provisional DIN / ISO Mapping Verification Questions
  if (/(mapping|pending\s*confirmation|\bdin\b|\biso\b|\bbs\b|\basme\b|\bastm\b)/.test(q)) {
    return {
      id: makeId(),
      mode: "deterministic",
      reply:
        "Catalogue PDF standard associations remain marked 'Mapping Pending Confirmation': Table 1 (Hex Bolts -> DIN 933), Table 2 (Allen Bolts -> DIN 912), CSK Table 1 (-> DIN 7991), and Button Head Table 2 (-> ISO 7380). Grub Screws appear under the DIN 915 category reference without an inline table, and Hex Nuts Table 3 has no governing code printed in the source extract.",
      note: "Final governing standard compliance is confirmed against customer drawing or RFQ.",
      actions: [
        { type: "link", label: "Explore All 8 Products", href: "/products" },
        { type: "link", label: "Confirm Standard via RFQ", href: "/#enquiry" },
      ],
      quickReplies: ["Hex vs Allen vs CSK", "Button Head M14", "Materials & finishes"],
    };
  }

  // 3. Fastener Comparison / Difference Questions (Hex vs Allen vs CSK vs Button)
  if (
    /(difference|compare|vs\b|versus|explain\s+head|what\s+is\s+(a\s+)?(hex|allen|csk|button))/.test(
      q
    ) &&
    !diameter
  ) {
    return {
      id: makeId(),
      mode: "deterministic",
      reply:
        "Phase 1 head and drive distinctions from the catalogue: (1) Hex Bolts feature a six-sided external head driven by an external spanner/wrench across flats (s); (2) Allen Bolts (Socket Cap) have a compact cylindrical head with an internal hex socket (s) suited for tight clearances and axial torque; (3) CSK Bolts have a flat-top 90° countersunk head designed to sit flush inside a countersunk hole; (4) Button Head Screws have a low-profile domed head with an internal hex key drive for exposed assemblies.",
      note: "Hex Bolts, Allen Bolts, CSK Bolts, Button Head Screws, and Hex Nuts include interactive 3D inspection.",
      actions: [
        { type: "link", label: "Inspect Hex Bolts", href: "/products/hex-bolts" },
        { type: "link", label: "Inspect Allen Bolts", href: "/products/allen-bolts" },
        { type: "link", label: "Inspect CSK Bolts", href: "/products/csk-bolts" },
      ],
      quickReplies: ["Hex Bolt M12", "Button Head M14", "Hex Nuts overview"],
    };
  }

  // 4. Specific Product Family + Optional Diameter Lookup
  if (familyId) {
    const family = getFamilyItem(familyId);
    const supported = getSupportedDiametersForFamily(familyId);

    // Special verified rule: Button Head Screws explicitly omit M14
    if (familyId === "button-head-screws" && diameter === "M14") {
      return {
        id: makeId(),
        mode: "deterministic",
        reply:
          "Button Head Screws Table 2 explicitly omits M14. Verified Button Head diameters in the source table are M3, M4, M5, M6, M8, M10, M12, and M16. Contact Unipro Engineering to check custom drawing or cold-forging feasibility if M14 is required.",
        note: "ISO 7380 mapping remains pending company confirmation.",
        actions: [
          {
            type: "link",
            label: "Inspect Button Head 3D",
            href: "/products/button-head-screws",
          },
          {
            type: "enquiry",
            label: "Enquire About M14 Custom Run",
            productId: "button-head-screws",
            productLabel: family.name,
            diameter: "M14 (Verify Feasibility)",
            note: "Checked via Unipro Assist — Button Head M14 absent from Table 2; confirm feasibility.",
          },
        ],
        quickReplies: ["Button Head M12", "Hex Bolt M12", "Open Quotation Desk"],
      };
    }

    // Specific diameter matched against transcribed tables
    if (diameter && supported.length > 0) {
      const record = lookupFamilyDimension(familyId, diameter);
      if (record) {
        return {
          id: makeId(),
          mode: "deterministic",
          reply: `${family.name} — Verified ${record.diameter} table values: ${record.lines.join(" | ")}. Length availability within ${UNIPRO_COMPANY_FACTS.plantEnvelope} is confirmed per diameter on quotation review.`,
          note: `${record.sourceNote} Visual 3D previews show illustrative geometry.`,
          actions: [
            {
              type: "link",
              label: `Open ${family.name} (${record.diameter})`,
              href: `${family.route}?diameter=${encodeURIComponent(record.diameter)}`,
            },
            {
              type: "enquiry",
              label: `Add ${family.name} ${record.diameter} to Enquiry`,
              productId: family.id,
              productLabel: family.name,
              diameter: record.diameter,
              note: `Selected ${record.diameter} (${record.lines[1] ?? ""}) via Unipro Assist.`,
            },
          ],
          quickReplies: ["Hex vs Allen vs CSK", "Materials & finishes", "Contact Vasai plant"],
        };
      }

      return {
        id: makeId(),
        mode: "deterministic",
        reply: `${diameter} is not listed in the verified source table for ${family.name}. Verified ${family.name} diameters on this site are: ${supported.join(", ")}. You can still raise a custom engineering enquiry for drawing review.`,
        actions: [
          {
            type: "link",
            label: `View ${family.name} Table`,
            href: family.route,
          },
          {
            type: "enquiry",
            label: `Request ${diameter} Feasibility`,
            productId: family.id,
            productLabel: family.name,
            diameter,
          },
        ],
        quickReplies: [`${family.name} sizes`, "Custom drawings", "Contact Vasai plant"],
      };
    }

    // General family overview (including families without inline dimension tables: Grub, Washers, Studs)
    const sizeText =
      supported.length > 0
        ? `Verified table diameters: ${supported.join(", ")}.`
        : "No itemized dimensional table is transcribed in Phase 1; variants and lengths are confirmed on RFQ.";

    return {
      id: makeId(),
      mode: "deterministic",
      reply: `${family.name} (${family.catalogueLabel}): ${family.engineeringOverview} ${sizeText}`,
      note: `${family.specStatus}. ${family.availabilityNote}`,
      actions: [
        {
          type: "link",
          label: family.cinematicAvailable
            ? `Inspect ${family.name} in 3D`
            : `View ${family.name}`,
          href: family.route,
        },
        {
          type: "enquiry",
          label: `Add ${family.name} to Enquiry`,
          productId: family.id,
          productLabel: family.name,
          diameter: supported.includes("M8") ? "M8" : undefined,
        },
      ],
      quickReplies:
        supported.length > 0
          ? [`${family.name} ${supported.includes("M12") ? "M12" : supported[0]}`, "Materials & finishes", "Contact Vasai plant"]
          : ["Materials & finishes", "Custom drawings", "Contact Vasai plant"],
    };
  }

  // 5. Diameter search across ALL Phase 1 families (e.g. "What do you make in M10?")
  if (diameter) {
    const matches = PHASE_ONE_PRODUCT_FAMILIES.map((f) => {
      const supported = getSupportedDiametersForFamily(f.id);
      if (!supported.length) return null;
      return supported.includes(diameter) ? f : null;
    }).filter((item): item is NonNullable<typeof item> => Boolean(item));

    if (matches.length > 0) {
      return {
        id: makeId(),
        mode: "deterministic",
        reply: `${diameter} appears in the transcribed Phase 1 specification tables for: ${matches.map((m) => m.name).join(", ")}. Grub Screws, Washers (Plain & Spring), and Studs are also manufactured by Unipro with specific sizing confirmed on quotation.`,
        actions: [
          ...matches.slice(0, 2).map((m) => ({
            type: "link" as const,
            label: `${m.name} (${diameter})`,
            href: `${m.route}?diameter=${encodeURIComponent(diameter)}`,
          })),
          {
            type: "enquiry",
            label: `Enquire for ${diameter}`,
            productId: matches[0].id,
            productLabel: matches[0].name,
            diameter,
          },
        ],
        quickReplies: [
          `${matches[0].name} ${diameter}`,
          "Materials & finishes",
          "Hex vs Allen vs CSK",
        ],
      };
    }

    return {
      id: makeId(),
      mode: "deterministic",
      reply: `${diameter} does not appear in the verified Phase 1 metric dimension tables (our documented overall cold-forging envelope is ${UNIPRO_COMPANY_FACTS.plantEnvelope}). Submit an engineering drawing or enquiry for custom feasibility review.`,
      actions: [
        { type: "link", label: "Explore All Products", href: "/products" },
        { type: "link", label: "Open Quotation Desk", href: "/#enquiry" },
      ],
      quickReplies: ["Hex Bolt M12", "Custom drawings", "Contact Vasai plant"],
    };
  }

  // 6. Materials, Heat Treatments & Surface Finishes
  if (
    /(material|stainless|ss\s*304|ss\s*316|high\s*tensile|8\.8|10\.9|12\.9|alloy|monel|inconel|duplex|titanium|finish|coating|zinc|blackodised|trivalent|dacromet|galvanized|enp|heat\s*treat|annealing)/.test(
      q
    )
  ) {
    return {
      id: makeId(),
      mode: "deterministic",
      reply: `Verified base materials listed by Unipro: ${UNIPRO_COMPANY_FACTS.materials.join(", ")}. Heat treatments: ${UNIPRO_COMPANY_FACTS.treatments.join(", ")}. Surface finishes: ${UNIPRO_COMPANY_FACTS.finishes.join(", ")}. Exact material-finish compatibility is verified per fastener family during quotation review.`,
      actions: [
        { type: "link", label: "View Capabilities Ledger", href: "/#materials" },
        { type: "link", label: "Request Material Quotation", href: "/#enquiry" },
      ],
      quickReplies: ["Hex Bolt M12", "Custom drawings", "Industries served"],
    };
  }

  // 7. Capabilities, Tool Room, Custom Drawings, Industries
  if (
    /(capabilit|forging|cold\s*forg|cnc|tool\s*room|carbide|custom|drawing|sample|industr|aerospace|oil|automotive|automobile|solar|wind|rail|pharma|medical)/.test(
      q
    )
  ) {
    return {
      id: makeId(),
      mode: "deterministic",
      reply: `Unipro Fasteners (Est. 2000, formerly AVS Fasteners) operates cold forging, thread rolling, an in-house Carbide Die Management tool room, finishing & QC departments, and partial forged – CNC finished production in Vasai East. Industries listed: ${UNIPRO_COMPANY_FACTS.industries.slice(0, 8).join(", ")}, and more. Custom fasteners are manufactured directly to customer engineering drawings.`,
      actions: [
        { type: "link", label: "View Plant Capabilities", href: "/#capabilities" },
        { type: "link", label: "Submit Custom Drawing RFQ", href: "/#enquiry" },
      ],
      quickReplies: ["Materials & finishes", "Contact Vasai plant", "Explore All 8 Products"],
    };
  }

  // 8. Contact Details / Plant Address / RFQ Desk / Catalog PDF browse
  if (
    /(pdf|download\s*catalogue|brochure|contact|address|location|vasai|phone|call|whatsapp|email|mail|rfq|quote|quotation|catalogue|catalog|products|family|list|all\s*8)/.test(
      q
    )
  ) {
    return {
      id: makeId(),
      mode: "deterministic",
      reply: `Unipro Fasteners Pvt. Ltd. — Plant Address: ${UNIPRO_COMPANY_FACTS.address}. Direct Engineering Desk: ${UNIPRO_COMPANY_FACTS.phones.join(" / ")} (WhatsApp supported on +91 93236 18548) · ${UNIPRO_COMPANY_FACTS.email}. Phase 1 covers 8 core fastener families: ${PHASE_ONE_PRODUCT_FAMILIES.map((f) => f.name).join(", ")}. You can also download the official Catalogue PDF or upload custom drawings on the Contact & RFQ Desk.`,
      actions: [
        { type: "link", label: "Contact & Upload Drawing", href: "/contact" },
        { type: "link", label: "Compare Specs Side-by-Side", href: "/products#spec-comparator" },
      ],
      quickReplies: ["Hex Bolt M12", "Button Head M14", "Hex vs Allen vs CSK"],
    };
  }

  // 9. Greeting or unclear/unmatched query — never fabricate
  if (/^(hi|hello|hey|good\s*(morning|afternoon|evening)|namaste)\b/.test(q)) {
    return {
      id: makeId(),
      mode: "deterministic",
      reply:
        "Welcome to Unipro Assist. I answer strictly from Unipro Fasteners' verified Phase 1 catalogue and plant data. Ask about fastener families, transcribed M3–M24 dimensions, Hex vs Allen vs CSK differences, materials/finishes, or prepare an RFQ item.",
      actions: [
        { type: "link", label: "Browse 8 Fastener Families", href: "/products" },
        { type: "link", label: "Open Quotation Desk", href: "/#enquiry" },
      ],
      quickReplies: DEFAULT_QUICK_REPLIES,
    };
  }

  return {
    id: makeId(),
    mode: "deterministic",
    reply:
      "I do not have verified website data matching that specific query. I can look up the 8 Phase 1 fastener families, transcribed metric dimensions, head/drive differences, approved materials & finishes, or connect you directly with our Vasai East engineering desk.",
    note: `Direct desk: ${UNIPRO_COMPANY_FACTS.phones[0]} · ${UNIPRO_COMPANY_FACTS.email}`,
    actions: [
      { type: "link", label: "Browse All 8 Products", href: "/products" },
      { type: "link", label: "Open Quotation Desk", href: "/#enquiry" },
    ],
    quickReplies: DEFAULT_QUICK_REPLIES,
  };
}
