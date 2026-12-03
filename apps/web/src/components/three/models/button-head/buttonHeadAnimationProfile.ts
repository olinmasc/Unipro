import { type ProductAnimationProfile } from "../../animation/animation-types";

export const BUTTON_HEAD_ANIMATION_PROFILE: ProductAnimationProfile = {
  productId: "button-head-screws",
  isSinglePieceFastener: true,
  anatomyNote:
    "Sectional anatomical breakdown — a Button Head Screw is forged as a single solid fastener; zones separate coaxially to emphasise its low-profile domed head, recessed hex drive, and helical thread.",
  supportsExplodedView: true,
  sequenceDurationSec: 12.5,
  heroShot: {
    position: [3.85, 2.2, 3.8],
    target: [0, 0, 0],
  },
  explodedShot: {
    position: [4.85, 2.4, 3.95],
    target: [0, 0, -0.02],
  },
  macroShots: [
    {
      id: "macro-head",
      label: "Macro · Domed Button Profile",
      description:
        "Grazing close-up across the smooth low-profile domed head curvature (dk, k) and recessed internal hex socket (s, t).",
      position: [1.55, 1.05, 4.05],
      target: [0, 0.04, 2.0],
    },
    {
      id: "macro-detail",
      label: "Macro · Helical Thread Pitch",
      description:
        "Close-up sweep across the 60° helical thread ridges scaled by Catalogue Page 5 Table 2 pitch (P).",
      position: [2.2, 0.56, -0.25],
      target: [0, 0, -1.15],
    },
  ],
  parts: [
    {
      id: "head",
      label: "Domed Button Head & Drive",
      kind: "anatomical-zone",
      summary:
        "Smooth low-profile domed head (dk, max & k, max) with recessed internal hex drive (s, t) from Catalogue Page 5, Table 2 (M3–M12, M16; M14 absent).",
      relatedDimensions: ["dk", "k", "s", "t"],
      explodeOffset: [0, 0, 0.88],
      explodeRotationZ: 0,
      staggerWindow: [0.0, 0.72],
      macroShot: {
        position: [1.55, 1.05, 4.05],
        target: [0, 0.04, 2.0],
      },
    },
    {
      id: "shank",
      label: "Shank & Under-Head Fillet",
      kind: "anatomical-zone",
      summary:
        "Flat bearing under-head face, concave fillet transition, and cylindrical shank scaled to nominal diameter (d). Overall length is illustrative.",
      relatedDimensions: ["d"],
      explodeOffset: [0, 0, 0.16],
      explodeRotationZ: 0,
      staggerWindow: [0.08, 0.82],
      macroShot: {
        position: [2.4, 0.92, 1.45],
        target: [0, 0, 0.75],
      },
    },
    {
      id: "thread",
      label: "Helical Threaded Section",
      kind: "anatomical-zone",
      summary:
        "Continuous 60° helical thread driven by nominal diameter (d) and axial pitch (P) from Catalogue Page 5, Table 2. Thread length (b) is illustrative.",
      relatedDimensions: ["d", "P"],
      explodeOffset: [0, 0, -0.38],
      explodeRotationZ: 0.62,
      staggerWindow: [0.14, 0.9],
      macroShot: {
        position: [2.2, 0.56, -0.25],
        target: [0, 0, -1.15],
      },
    },
    {
      id: "tip",
      label: "Chamfered Tip",
      kind: "anatomical-zone",
      summary:
        "Illustrative lead-in chamfer aiding smooth mating alignment. Exact point tolerances are confirmed via enquiry.",
      relatedDimensions: [],
      explodeOffset: [0, 0, -0.96],
      explodeRotationZ: 0,
      staggerWindow: [0.22, 1.0],
      macroShot: {
        position: [1.95, 0.65, -2.0],
        target: [0, 0, -2.55],
      },
    },
  ],
};
