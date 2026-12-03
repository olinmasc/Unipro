import { type ProductAnimationProfile } from "../../animation/animation-types";

export const STUD_ANIMATION_PROFILE: ProductAnimationProfile = {
  productId: "studs",
  isSinglePieceFastener: true,
  anatomyNote:
    "Illustrative sectional breakdown — Studs are single-piece headless threaded bars (available in Full Thread and Half Thread forms; exact diameters, lengths, and thread runouts confirmed via enquiry).",
  supportsExplodedView: true,
  sequenceDurationSec: 12.0,
  heroShot: {
    position: [3.7, 2.05, 3.6],
    target: [0, 0, 0],
  },
  explodedShot: {
    position: [4.65, 2.25, 3.85],
    target: [0, 0, 0],
  },
  macroShots: [
    {
      id: "macro-head",
      label: "Macro · Primary Threaded End",
      description:
        "Close-up across the chamfered lead-in tip and rolled external thread crests on the primary stud end.",
      position: [1.85, 0.72, 2.85],
      target: [0, 0, 1.55],
    },
    {
      id: "macro-detail",
      label: "Macro · Central Body & Transition",
      description:
        "Grazing detail sweep across the central cylindrical shank (Half Thread) or continuous thread zone (Full Thread).",
      position: [2.2, 0.6, 0.35],
      target: [0, 0, 0],
    },
  ],
  parts: [
    {
      id: "end-a",
      label: "Primary Threaded End",
      kind: "anatomical-zone",
      summary:
        "Externally threaded stud end with illustrative chamfered lead-in for mating nut or tapped housing engagement.",
      relatedDimensions: [],
      explodeOffset: [0, 0, 0.78],
      explodeRotationZ: 0.55,
      staggerWindow: [0.0, 0.8],
      macroShot: {
        position: [1.85, 0.72, 2.85],
        target: [0, 0, 1.55],
      },
    },
    {
      id: "center",
      label: "Central Body Zone",
      kind: "anatomical-zone",
      summary:
        "Smooth unthreaded center shank in Half Thread configuration or continuous external thread in Full Thread configuration (illustrative geometry).",
      relatedDimensions: [],
      explodeOffset: [0, 0, 0],
      explodeRotationZ: 0,
      staggerWindow: [0.1, 0.9],
      macroShot: {
        position: [2.2, 0.6, 0.35],
        target: [0, 0, 0],
      },
    },
    {
      id: "end-b",
      label: "Opposing Threaded End",
      kind: "anatomical-zone",
      summary:
        "Opposing threaded end and chamfered tip; exact stud end thread lengths and tolerances are confirmed via technical enquiry.",
      relatedDimensions: [],
      explodeOffset: [0, 0, -0.78],
      explodeRotationZ: -0.55,
      staggerWindow: [0.18, 1.0],
      macroShot: {
        position: [1.85, 0.72, -2.1],
        target: [0, 0, -1.65],
      },
    },
  ],
};
