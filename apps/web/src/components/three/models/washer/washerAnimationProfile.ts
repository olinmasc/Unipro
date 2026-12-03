import { type ProductAnimationProfile } from "../../animation/animation-types";

export const WASHER_ANIMATION_PROFILE: ProductAnimationProfile = {
  productId: "washers",
  isSinglePieceFastener: true,
  anatomyNote:
    "Illustrative coaxial pairing of both catalogue washer types — Plain Flat Washer and Helical Split Spring Washer (no dimensional table in PDF; sizes confirmed via enquiry).",
  supportsExplodedView: true,
  sequenceDurationSec: 12.0,
  heroShot: {
    position: [3.15, 1.9, 3.1],
    target: [0, 0, 0],
  },
  explodedShot: {
    position: [3.75, 2.05, 3.45],
    target: [0, 0, 0],
  },
  macroShots: [
    {
      id: "macro-head",
      label: "Macro · Plain Washer Bearing Face",
      description:
        "Grazing close-up across the flat bearing face, central bore chamfer, and outer edge profile of the Plain Washer.",
      position: [1.65, 1.15, 2.95],
      target: [0, 0.06, 0.85],
    },
    {
      id: "macro-detail",
      label: "Macro · Helical Split Spring Form",
      description:
        "Tight detail close-up showing the raised axial deflection and machined cut edges of the Helical Split Spring Washer.",
      position: [2.15, 1.25, 0.55],
      target: [0.55, 0.45, -0.82],
    },
  ],
  parts: [
    {
      id: "plain-washer",
      label: "Plain Flat Washer",
      kind: "structural-component",
      summary:
        "Single-piece annular flat load-distribution washer with chamfered inner bore and outer rim (illustrative geometry; dimensions confirmed via technical enquiry).",
      relatedDimensions: [],
      explodeOffset: [0, 0, 0.62],
      explodeRotationZ: 0,
      staggerWindow: [0.0, 0.8],
      macroShot: {
        position: [1.65, 1.15, 2.95],
        target: [0, 0.06, 0.85],
      },
    },
    {
      id: "spring-washer",
      label: "Helical Split Spring Washer",
      kind: "structural-component",
      summary:
        "Single-piece rectangular-section helical split lock washer with visible axial spring deflection and opposing lock edges (illustrative geometry; dimensions confirmed via enquiry).",
      relatedDimensions: [],
      explodeOffset: [0, 0, -0.62],
      explodeRotationZ: 0.28,
      staggerWindow: [0.12, 0.95],
      macroShot: {
        position: [2.15, 1.25, 0.55],
        target: [0.55, 0.45, -0.82],
      },
    },
  ],
};
