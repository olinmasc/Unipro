import { type ProductAnimationProfile } from "../../animation/animation-types";

/**
 * Deterministic cinematic choreography profile for Hex Bolts.
 *
 * Explicitly treats a Hex Bolt as a monolithic cold-forged single-piece fastener
 * broken into its four genuine anatomical zones along the bolt Z-axis strictly
 * for engineering inspection — never claiming detachable physical sub-parts.
 */
export const HEX_BOLT_ANIMATION_PROFILE: ProductAnimationProfile = {
  productId: "hex-bolts",
  isSinglePieceFastener: true,
  anatomyNote:
    "Sectional anatomical breakdown — a Hex Bolt is forged as a single solid fastener; zones separate coaxially for engineering inspection of head, shank, thread, and tip geometry.",
  supportsExplodedView: true,
  sequenceDurationSec: 12.5,
  heroShot: {
    position: [4.2, 2.4, 4.05],
    target: [0, 0, 0],
  },
  explodedShot: {
    position: [5.15, 2.55, 4.15],
    target: [0, 0, -0.02],
  },
  macroShots: [
    {
      id: "macro-head",
      label: "Macro · Hexagonal Head",
      description:
        "Tight grazing inspection of wrenching flats, width across flats (s), head height (k), and turned top chamfer.",
      position: [1.95, 1.18, 3.85],
      target: [0, 0.06, 2.0],
    },
    {
      id: "macro-detail",
      label: "Macro · Helical Thread",
      description:
        "Close-up sweep across 60° helical thread crests and axial pitch (P) along the threaded zone.",
      position: [2.15, 0.52, -0.25],
      target: [0, 0, -1.15],
    },
  ],
  parts: [
    {
      id: "head",
      label: "Hexagonal Head",
      kind: "anatomical-zone",
      summary:
        "Six-flat wrenching head driven by Catalogue Table 1 head height (k) and across-flats (s). Top 30° chamfer is illustrative.",
      relatedDimensions: ["k", "s"],
      explodeOffset: [0, 0, 0.88],
      explodeRotationZ: 0,
      staggerWindow: [0.0, 0.72],
      macroShot: {
        position: [1.65, 1.05, 3.45],
        target: [0, 0.06, 2.05],
      },
    },
    {
      id: "shank",
      label: "Shank & Fillet",
      kind: "anatomical-zone",
      summary:
        "Under-head washer pad, stress-relief concave fillet, and cylindrical unthreaded body scaled to nominal diameter (d). Overall length is illustrative.",
      relatedDimensions: ["d"],
      explodeOffset: [0, 0, 0.16],
      explodeRotationZ: 0,
      staggerWindow: [0.08, 0.82],
      macroShot: {
        position: [2.35, 0.92, 1.45],
        target: [0, 0, 0.75],
      },
    },
    {
      id: "thread",
      label: "Helical Thread",
      kind: "anatomical-zone",
      summary:
        "Continuous 60° helical thread profile with nominal diameter (d) and axial pitch (P) from Catalogue Table 1. Thread length (b) is illustrative.",
      relatedDimensions: ["d", "P"],
      explodeOffset: [0, 0, -0.38],
      explodeRotationZ: 0.62,
      staggerWindow: [0.14, 0.9],
      macroShot: {
        position: [2.15, 0.52, -0.25],
        target: [0, 0, -1.15],
      },
    },
    {
      id: "tip",
      label: "Chamfered Tip",
      kind: "anatomical-zone",
      summary:
        "Illustrative lead-in chamfer at the threaded end for clean mating alignment. Point profile and tolerances are confirmed via enquiry.",
      relatedDimensions: [],
      explodeOffset: [0, 0, -0.96],
      explodeRotationZ: 0,
      staggerWindow: [0.22, 1.0],
      macroShot: {
        position: [1.9, 0.62, -2.0],
        target: [0, 0, -2.55],
      },
    },
  ],
};
