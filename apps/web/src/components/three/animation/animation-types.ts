import { type Vec3Tuple } from "../core/viewer-types";
import { type ProductModelId } from "../registry/product-types";

export type ViewerThemeMode = "studio-light" | "cinematic-dark";

export type ExplodeStateMode = "assembled" | "exploded";

export type AnimationPlaybackMode = "idle" | "sequence";

export type CinematicShotId =
  | "hero"
  | "exploded"
  | "macro-head"
  | "macro-detail";

export interface CinematicCameraPose {
  position: Vec3Tuple;
  target: Vec3Tuple;
}

export interface CinematicCameraShot extends CinematicCameraPose {
  id: CinematicShotId;
  label: string;
  description: string;
}

/**
 * Describes one engineering zone or geometric feature of a product for
 * deterministic exploded-view choreography and interactive macro inspection.
 */
export interface ProductPartDescriptor {
  id: string;
  label: string;
  /**
   * Explicitly distinguishes single-piece anatomical zones from multi-part
   * assemblies so single-piece fasteners are never misrepresented as detachable parts.
   */
  kind: "anatomical-zone" | "drive-feature" | "structural-component";
  summary: string;
  /** Verified catalogue dimension symbols associated with this zone (empty if illustrative only). */
  relatedDimensions: readonly string[];
  /** Deterministic axial/directional offset in scene units at explodeProgress = 1. */
  explodeOffset: Vec3Tuple;
  /** Optional subtle mechanical axial rotation (radians around Z) during explode/assemble transitions. */
  explodeRotationZ?: number;
  /** Normalized stagger window [start, end] within [0..1] for luxury staggered choreography. */
  staggerWindow: readonly [number, number];
  /** Dedicated macro close-up camera pose when this component is focused. */
  macroShot: CinematicCameraPose;
}

export interface ProductAnimationProfile {
  productId: ProductModelId;
  /** True for monolithic cold-forged/machined fasteners shown via sectional breakdown. */
  isSinglePieceFastener: boolean;
  /** Concise transparent engineering note explaining single-piece vs multi-feature anatomy. */
  anatomyNote: string;
  supportsExplodedView: boolean;
  /** Duration in seconds for one complete cinematic disassemble -> macro -> assemble -> hero cycle. */
  sequenceDurationSec: number;
  heroShot: CinematicCameraPose;
  explodedShot: CinematicCameraPose;
  macroShots: readonly CinematicCameraShot[];
  parts: readonly ProductPartDescriptor[];
}

export interface EvaluatedPartTransform {
  offset: Vec3Tuple;
  rotationZ: number;
  localProgress: number;
}

export interface EvaluatedCinematicFrame {
  explodeProgress: number;
  cameraPosition: Vec3Tuple;
  cameraTarget: Vec3Tuple;
  phaseLabel: string;
  suggestedFocusPartId: string | null;
}

/**
 * Runtime animation state injected into any registered CinematicModelComponent.
 * Uses mutable refs for 60fps per-frame reads (zero React re-renders per frame)
 * alongside reactive selection/focus state.
 */
export interface CinematicRuntimeProps {
  /** Current normalized explode progress in [0..1] read inside useFrame. */
  explodeProgressRef: React.RefObject<number>;
  /** Currently focused/selected component zone ID, or null for full product. */
  focusedPartId: string | null;
  /** Currently hovered component zone ID, or null. */
  hoveredPartId: string | null;
  onSelectPart: (partId: string | null) => void;
  onHoverPart: (partId: string | null) => void;
  theme: ViewerThemeMode;
}
