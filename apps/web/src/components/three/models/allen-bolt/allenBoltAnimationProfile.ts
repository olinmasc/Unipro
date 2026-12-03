import { type ProductAnimationProfile } from "../../animation/animation-types";

/**
 * Deterministic cinematic choreography profile for Allen Bolts.
 * Showcases the cylindrical socket cap head, deep recessed internal hex drive
 * (front-angled macro close-up), under-head fillet, shank, illustrative helical
 * threads, and chamfered tip as a single-piece sectional anatomical breakdown.
 */
export const ALLEN_BOLT_ANIMATION_PROFILE: ProductAnimationProfile = {
  productId: "allen-bolts",
  isSinglePieceFastener: true,
  anatomyNote:
    "Sectional anatomical breakdown — an Allen Bolt is forged as a single solid fastener; zones separate coaxially to inspect the cylindrical head, recessed hex drive, shank, and threads.",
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
      label: "Macro · Recessed Hex Drive",
      description:
        "Front-angled macro inspection into the recessed internal hexagonal socket (s, t) and cylindrical cap head (dk, k).",
      position: [1.35, 0.92, 4.05],
      target: [0, 0.04, 2.05],
    },
    {
      id: "macro-detail",
      label: "Macro · Illustrative Thread",
      description:
        "Grazing detail sweep across the threaded shank zone (nominal diameter d; pitch P omitted in Table 2).",
      position: [2.25, 0.56, -0.25],
      target: [0, 0, -1.15],
    },
  ],
  parts: [
    {
      id: "head",
      label: "Socket Head & Hex Drive",
      kind: "anatomical-zone",
      summary:
        "Cylindrical cap head (dk, max & k, max) with recessed internal hex socket (s) and minimum key engagement depth (t) from Catalogue Page 4, Table 2.",
      relatedDimensions: ["dk", "k", "s", "t"],
      explodeOffset: [0, 0, 0.88],
      explodeRotationZ: 0,
      staggerWindow: [0.0, 0.72],
      macroShot: {
        position: [1.35, 0.92, 4.05],
        target: [0, 0.04, 2.05],
      },
    },
    {
      id: "shank",
      label: "Shank & Under-Head Fillet",
      kind: "anatomical-zone",
      summary:
        "Concave under-head fillet transition and cylindrical body scaled to nominal thread diameter (d). Overall shaft length is illustrative.",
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
      label: "Threaded Section",
      kind: "anatomical-zone",
      summary:
        "Nominal thread diameter (d) from Catalogue Table 2 with normalized illustrative helical geometry (thread pitch P and length b are not printed in Table 2).",
      relatedDimensions: ["d"],
      explodeOffset: [0, 0, -0.38],
      explodeRotationZ: 0.62,
      staggerWindow: [0.14, 0.9],
      macroShot: {
        position: [2.25, 0.56, -0.25],
        target: [0, 0, -1.15],
      },
    },
    {
      id: "tip",
      label: "Chamfered Tip",
      kind: "anatomical-zone",
      summary:
        "Illustrative lead-in chamfer aiding smooth engagement into tapped bores. Exact tip profile and tolerances are confirmed via enquiry.",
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
