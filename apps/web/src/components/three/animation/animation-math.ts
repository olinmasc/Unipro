import { type Vec3Tuple } from "../core/viewer-types";
import {
  type EvaluatedCinematicFrame,
  type EvaluatedPartTransform,
  type ProductAnimationProfile,
  type ProductPartDescriptor,
} from "./animation-types";

export function clamp01(value: number): number {
  if (value <= 0) return 0;
  if (value >= 1) return 1;
  return value;
}

/** Smooth mechanical cubic ease-in-out for symmetric transitions. */
export function easeInOutCubic(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * Decisive precision mechanical settle (fast purposeful move, damped finish),
 * inspired by luxury horology product assembly choreography.
 */
export function easeOutQuart(t: number): number {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 4);
}

/** Smooth cinematic camera glide curve with gentle acceleration and deceleration. */
export function easeInOutQuart(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 8 * x * x * x * x : 1 - Math.pow(-2 * x + 2, 4) / 2;
}

export function lerpScalar(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function lerpVec3(a: Vec3Tuple, b: Vec3Tuple, t: number): Vec3Tuple {
  return [
    a[0] + (b[0] - a[0]) * t,
    a[1] + (b[1] - a[1]) * t,
    a[2] + (b[2] - a[2]) * t,
  ];
}

/**
 * Evaluates a single product zone's deterministic coaxial displacement and subtle
 * mechanical rotation given a normalized global explodeProgress in [0..1].
 * Applies the zone's stagger window so parts separate and lock in an overlapping cascade.
 */
export function evaluatePartTransform(
  part: ProductPartDescriptor,
  globalExplodeProgress: number
): EvaluatedPartTransform {
  const [start, end] = part.staggerWindow;
  const span = Math.max(0.0001, end - start);
  const rawLocal = clamp01((globalExplodeProgress - start) / span);
  const eased = easeInOutCubic(rawLocal);

  return {
    offset: [
      part.explodeOffset[0] * eased,
      part.explodeOffset[1] * eased,
      part.explodeOffset[2] * eased,
    ],
    rotationZ: (part.explodeRotationZ ?? 0) * eased,
    localProgress: eased,
  };
}

const EXPLODE_BEAT_SEC = 2.4;
const PART_VISIT_BEAT_SEC = 2.45;
const ASSEMBLE_BEAT_SEC = 2.3;
const HERO_HOLD_BEAT_SEC = 2.0;

/**
 * Computes the total deterministic showcase cycle duration for any product
 * profile so EVERY registered component zone receives its own macro visit beat.
 */
export function getCinematicSequenceDuration(
  profile: ProductAnimationProfile
): number {
  const partCount = profile.parts.length;
  return (
    EXPLODE_BEAT_SEC +
    partCount * PART_VISIT_BEAT_SEC +
    ASSEMBLE_BEAT_SEC +
    HERO_HOLD_BEAT_SEC
  );
}

function getMacroDriftOffset(partIndex: number, progress: number): Vec3Tuple {
  const dir = partIndex % 2 === 0 ? 1 : -1;
  return [
    -0.16 * dir * progress,
    0.06 * progress,
    0.12 * dir * progress,
  ];
}

function addVec3(a: Vec3Tuple, b: Vec3Tuple): Vec3Tuple {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

/**
 * Deterministic dynamic commercial choreography that visits EVERY component zone
 * in `profile.parts` sequentially without skipping:
 *   1. Sectional Separation (Explode reveal: 0 -> 1)
 *   2. Sequential Macro Visit for Part 01 -> Part 02 -> ... -> Part N
 *   3. Precision Staggered Reassembly (1 -> 0)
 *   4. Hero Assembled Reveal Hold
 */
export function evaluateCinematicTimeline(
  elapsedSec: number,
  profile: ProductAnimationProfile
): EvaluatedCinematicFrame {
  const totalDuration = getCinematicSequenceDuration(profile);
  const t = ((elapsedSec % totalDuration) + totalDuration) % totalDuration;

  const parts = profile.parts;
  const partCount = parts.length;
  const macroWindowEnd = EXPLODE_BEAT_SEC + partCount * PART_VISIT_BEAT_SEC;
  const assembleWindowEnd = macroWindowEnd + ASSEMBLE_BEAT_SEC;

  // Beat 1: Staggered Sectional Separation (Explode 0 -> 1)
  if (t < EXPLODE_BEAT_SEC) {
    const u = clamp01(t / EXPLODE_BEAT_SEC);
    const camEase = easeInOutQuart(u);
    return {
      explodeProgress: easeOutQuart(u),
      cameraPosition: lerpVec3(
        profile.heroShot.position,
        profile.explodedShot.position,
        camEase
      ),
      cameraTarget: lerpVec3(
        profile.heroShot.target,
        profile.explodedShot.target,
        camEase
      ),
      phaseLabel: "Sectional Separation",
      suggestedFocusPartId: null,
    };
  }

  // Beats 2..(N+1): Visit EVERY single component zone sequentially
  if (t < macroWindowEnd && partCount > 0) {
    const macroElapsed = t - EXPLODE_BEAT_SEC;
    const partIndex = Math.min(
      partCount - 1,
      Math.floor(macroElapsed / PART_VISIT_BEAT_SEC)
    );
    const localU = clamp01(
      (macroElapsed - partIndex * PART_VISIT_BEAT_SEC) / PART_VISIT_BEAT_SEC
    );

    const currentPart = parts[partIndex];
    const prevPart = partIndex > 0 ? parts[partIndex - 1] : null;

    // Start seamlessly from the end of the previous shot (either explodedShot or prevPart's drifted macro pose)
    const fromPosition: Vec3Tuple = prevPart
      ? addVec3(
          prevPart.macroShot.position,
          getMacroDriftOffset(partIndex - 1, 1)
        )
      : profile.explodedShot.position;
    const fromTarget: Vec3Tuple = prevPart
      ? prevPart.macroShot.target
      : profile.explodedShot.target;

    const glideFraction = 0.44;
    const moveIn = easeInOutQuart(clamp01(localU / glideFraction));
    const driftU = clamp01((localU - glideFraction) / (1 - glideFraction));

    const basePos = lerpVec3(fromPosition, currentPart.macroShot.position, moveIn);
    const driftedPos = addVec3(basePos, getMacroDriftOffset(partIndex, driftU));
    const target = lerpVec3(fromTarget, currentPart.macroShot.target, moveIn);

    const stepNum = String(partIndex + 1).padStart(2, "0");
    const totalNum = String(partCount).padStart(2, "0");

    return {
      explodeProgress: 1,
      cameraPosition: driftedPos,
      cameraTarget: target,
      phaseLabel: `Macro ${stepNum}/${totalNum} · ${currentPart.label}`,
      suggestedFocusPartId: localU > 0.2 ? currentPart.id : prevPart?.id ?? null,
    };
  }

  // Beat N+2: Precision Staggered Reassembly (1 -> 0)
  if (t < assembleWindowEnd) {
    const u = clamp01((t - macroWindowEnd) / ASSEMBLE_BEAT_SEC);
    const assembleEase = easeInOutCubic(u);
    const camEase = easeInOutQuart(u);

    const lastIndex = partCount - 1;
    const lastPart = lastIndex >= 0 ? parts[lastIndex] : null;
    const fromPos: Vec3Tuple = lastPart
      ? addVec3(lastPart.macroShot.position, getMacroDriftOffset(lastIndex, 1))
      : profile.explodedShot.position;
    const fromTarget: Vec3Tuple = lastPart
      ? lastPart.macroShot.target
      : profile.explodedShot.target;

    return {
      explodeProgress: 1 - assembleEase,
      cameraPosition: lerpVec3(fromPos, profile.heroShot.position, camEase),
      cameraTarget: lerpVec3(fromTarget, profile.heroShot.target, camEase),
      phaseLabel: "Precision Assembly",
      suggestedFocusPartId: null,
    };
  }

  // Final Beat: Hero Assembled Reveal Hold with gentle grazing studio sweep
  const u = clamp01((t - assembleWindowEnd) / HERO_HOLD_BEAT_SEC);
  const subtleDrift = Math.sin(u * Math.PI) * 0.2;
  return {
    explodeProgress: 0,
    cameraPosition: [
      profile.heroShot.position[0] + subtleDrift,
      profile.heroShot.position[1] + subtleDrift * 0.25,
      profile.heroShot.position[2] - subtleDrift * 0.35,
    ],
    cameraTarget: profile.heroShot.target,
    phaseLabel: "Assembled Reveal",
    suggestedFocusPartId: null,
  };
}
