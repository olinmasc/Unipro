import { type ProductAnimationProfile } from "../../animation/animation-types";

export const HEX_NUT_ANIMATION_PROFILE: ProductAnimationProfile = {
  productId: "hex-nuts",
  isSinglePieceFastener: true,
  anatomyNote:
    "Sectional cutaway inspection — a Hex Nut is manufactured as a single solid internally threaded component; the cutaway split separates purely to expose the internal bore thread (d, P).",
  supportsExplodedView: true,
  sequenceDurationSec: 12.0,
  heroShot: {
    position: [3.1, 1.85, 3.05],
    target: [0, 0, 0],
  },
  explodedShot: {
    position: [3.65, 2.05, 3.55],
    target: [0, 0, 0],
  },
  macroShots: [
    {
      id: "macro-head",
      label: "Macro · Internal Threaded Bore",
      description:
        "Tight macro inspection directly inside the exposed 60° internal helical thread bore driven by Catalogue Page 5 Table 3 (d, P).",
      position: [0.35, 0.45, 2.95],
      target: [0, 0, 0],
    },
    {
      id: "macro-detail",
      label: "Macro · Chamfered Hex Body",
      description:
        "Grazing detail view across the wrenching flats (s), across corners (e, min), height (m), and 30° turned chamfers.",
      position: [2.75, 1.35, 1.95],
      target: [0.35, 0, 0],
    },
  ],
  parts: [
    {
      id: "internal-thread",
      label: "Internal Threaded Bore",
      kind: "anatomical-zone",
      summary:
        "60° internal helical thread profile scaled to nominal diameter (d) and axial pitch (P) from Catalogue Page 5, Table 3. Governing standard pending confirmation.",
      relatedDimensions: ["d", "P"],
      explodeOffset: [0, 0, 0],
      explodeRotationZ: 0.75,
      staggerWindow: [0.05, 0.9],
      macroShot: {
        position: [0.35, 0.45, 2.95],
        target: [0, 0, 0],
      },
    },
    {
      id: "front-body",
      label: "Hexagonal Body (Cutaway Front)",
      kind: "anatomical-zone",
      summary:
        "Double-chamfered hexagonal wrenching body scaled to width across flats (s), height (m), and across corners (e, min) from Catalogue Page 5, Table 3.",
      relatedDimensions: ["s", "m", "e"],
      explodeOffset: [0.64, 0, 0],
      explodeRotationZ: 0,
      staggerWindow: [0.0, 0.85],
      macroShot: {
        position: [2.75, 1.35, 1.95],
        target: [0.45, 0, 0],
      },
    },
    {
      id: "rear-body",
      label: "Hexagonal Body (Cutaway Rear)",
      kind: "anatomical-zone",
      summary:
        "Opposing cutaway half revealing full cross-sectional wall thickness and symmetric bore lead-in chamfers on both bearing faces.",
      relatedDimensions: ["s", "m"],
      explodeOffset: [-0.64, 0, 0],
      explodeRotationZ: 0,
      staggerWindow: [0.0, 0.85],
      macroShot: {
        position: [-2.65, 1.35, 2.05],
        target: [-0.45, 0, 0],
      },
    },
  ],
};
