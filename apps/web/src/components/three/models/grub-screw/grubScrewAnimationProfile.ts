import { type ProductAnimationProfile } from "../../animation/animation-types";

export const GRUB_SCREW_ANIMATION_PROFILE: ProductAnimationProfile = {
  productId: "grub-screws",
  isSinglePieceFastener: true,
  anatomyNote:
    "Illustrative sectional breakdown — a Grub Screw is a single-piece headless fastener. No dimensional table appears in the catalogue; dimensions and point types are confirmed via technical enquiry.",
  supportsExplodedView: true,
  sequenceDurationSec: 12.0,
  heroShot: {
    position: [3.35, 1.95, 3.25],
    target: [0, 0, 0],
  },
  explodedShot: {
    position: [4.25, 2.15, 3.45],
    target: [0, 0, 0],
  },
  macroShots: [
    {
      id: "macro-head",
      label: "Macro · Internal Hex Drive",
      description:
        "Front-angled macro inspection into the headless internal hexagonal socket recess.",
      position: [1.15, 0.82, 3.45],
      target: [0, 0, 1.55],
    },
    {
      id: "macro-detail",
      label: "Macro · Threaded Body & Point",
      description:
        "Grazing sweep across the illustrative full-body external thread and chamfered seating end.",
      position: [2.1, 0.55, -0.75],
      target: [0, 0, -0.55],
    },
  ],
  parts: [
    {
      id: "drive",
      label: "Drive End & Hex Socket",
      kind: "anatomical-zone",
      summary:
        "Headless cylindrical top end with recessed internal hexagonal socket drive for flush installation inside tapped holes (illustrative geometry).",
      relatedDimensions: [],
      explodeOffset: [0, 0, 0.72],
      explodeRotationZ: 0,
      staggerWindow: [0.0, 0.78],
      macroShot: {
        position: [1.15, 0.82, 3.45],
        target: [0, 0, 1.55],
      },
    },
    {
      id: "body",
      label: "Threaded Cylindrical Body",
      kind: "anatomical-zone",
      summary:
        "Externally threaded headless shank spanning the full set-screw body. Exact nominal sizes, thread pitch, and lengths are confirmed via technical enquiry.",
      relatedDimensions: [],
      explodeOffset: [0, 0, 0],
      explodeRotationZ: 0.62,
      staggerWindow: [0.1, 0.9],
      macroShot: {
        position: [2.25, 0.7, 0.45],
        target: [0, 0, 0],
      },
    },
    {
      id: "point",
      label: "Chamfered Seating End",
      kind: "anatomical-zone",
      summary:
        "Illustrative chamfered seating point shown without claiming an unconfirmed point style (exact point geometry is confirmed upon technical enquiry).",
      relatedDimensions: [],
      explodeOffset: [0, 0, -0.72],
      explodeRotationZ: 0,
      staggerWindow: [0.18, 1.0],
      macroShot: {
        position: [1.95, 0.58, -1.65],
        target: [0, 0, -1.75],
      },
    },
  ],
};
