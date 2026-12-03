import { type ProductAnimationProfile } from "../../animation/animation-types";

/**
 * Deterministic cinematic choreography profile for CSK Bolts.
 * Highlights the 90-degree conical countersunk head profile, recessed internal
 * hex drive, under-head transition, and catalogue-pitch helical thread.
 */
export const CSK_BOLT_ANIMATION_PROFILE: ProductAnimationProfile = {
  productId: "csk-bolts",
  isSinglePieceFastener: true,
  anatomyNote:
    "Sectional anatomical breakdown — a CSK Bolt is forged as a single solid fastener; zones separate coaxially to inspect its conical flush-seating head, recessed drive, and helical thread.",
  supportsExplodedView: true,
  sequenceDurationSec: 12.5,
  heroShot: {
    position: [3.9, 2.25, 3.85],
    target: [0, 0, 0],
  },
  explodedShot: {
    position: [4.9, 2.45, 4.0],
    target: [0, 0, -0.02],
  },
  macroShots: [
    {
      id: "macro-head",
      label: "Macro · Countersunk Head & Drive",
      description:
        "Close-up across the conical countersunk taper (dk, k) and recessed internal hexagonal drive (s, t).",
      position: [1.55, 1.05, 4.1],
      target: [0, 0.04, 2.0],
    },
    {
      id: "macro-detail",
      label: "Macro · Helical Thread Pitch",
      description:
        "Low grazing sweep along the 60° helical thread ridges scaled by Catalogue Page 5 Table 1 pitch (P).",
      position: [2.2, 0.56, -0.25],
      target: [0, 0, -1.15],
    },
  ],
  parts: [
    {
      id: "head",
      label: "Countersunk Head & Drive",
      kind: "anatomical-zone",
      summary:
        "Conical flush-seating head (dk, max & k, max) with recessed internal hex drive (s, t) transcribed from Catalogue Page 5, Table 1.",
      relatedDimensions: ["dk", "k", "s", "t"],
      explodeOffset: [0, 0, 0.88],
      explodeRotationZ: 0,
      staggerWindow: [0.0, 0.72],
      macroShot: {
        position: [1.55, 1.05, 4.1],
        target: [0, 0.04, 2.0],
      },
    },
    {
      id: "shank",
      label: "Under-Head Transition & Shank",
      kind: "anatomical-zone",
      summary:
        "Cone-to-shank fillet transition and cylindrical body scaled to nominal thread diameter (d). Overall shaft length is illustrative.",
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
        "Continuous 60° helical thread scaled by Catalogue Page 5 Table 1 nominal diameter (d) and axial pitch (P). Thread length (b) is illustrative.",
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
        "Illustrative lead-in chamfer at the thread start aiding clean entry into mating threads. Tolerances are confirmed via enquiry.",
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
