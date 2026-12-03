import type * as THREE from "three";

/**
 * Distinct base material identifiers.
 * Stainless steel grades (SS 304, SS 316) and carbon/mild/high-tensile alloys
 * remain cleanly separated from surface coating finishes.
 */
export type MaterialGradeId =
  | "stainless-steel"
  | "ss-304"
  | "ss-316"
  | "carbon-mild-steel"
  | "high-tensile-steel";

/**
 * Distinct surface finish identifiers.
 * Covers Natural, Blackodised, Trivalent Blue, Trivalent Yellow,
 * Dacromet / Zinc Flake, and Hot Dip Galvanized coatings.
 */
export type SurfaceFinishId =
  | "natural"
  | "blackodised"
  | "zinc-trivalent-blue"
  | "zinc-trivalent-yellow"
  | "dacromet-zinc-flake"
  | "hot-dip-galvanized";

export type SurfacePatternKind = "brushed" | "matte-flake" | "spangle";

export interface MaterialToneSpec {
  primaryColor: string;
  secondaryColor: string;
  metalness: number;
  secondaryMetalness: number;
  roughness: number;
  secondaryRoughness: number;
  envMapIntensity: number;
  secondaryEnvMapIntensity: number;
  bumpScale: number;
  secondaryBumpScale: number;
  clearcoat?: number;
  clearcoatRoughness?: number;
  surfacePattern?: SurfacePatternKind;
}

export interface BaseMaterialPreset {
  id: MaterialGradeId;
  label: string;
  shortLabel: string;
  category: "stainless-steel" | "carbon-alloy-steel";
  description: string;
  tone: MaterialToneSpec;
  isIllustrativeOnly: boolean;
  availabilityNotice: string;
}

export interface SurfaceFinishPreset {
  id: SurfaceFinishId;
  label: string;
  shortLabel: string;
  description: string;
  /** When null, preserves the underlying base material's natural metallic tone. */
  overrideTone: MaterialToneSpec | null;
  isIllustrativeOnly: boolean;
  availabilityNotice: string;
}

export interface ShowcaseFinishSwatch {
  id: string;
  label: string;
  shortLabel: string;
  materialId: MaterialGradeId;
  finishId: SurfaceFinishId;
  swatchHex: string;
  rfqMaterial: string;
  rfqFinish: string;
}

export interface FastenerMaterialSet {
  materialId: MaterialGradeId;
  finishId: SurfaceFinishId;
  /** Primary machined surfaces (head flats, cylindrical cap, chamfer, shank, nut faces). */
  machinedSteel: THREE.MeshPhysicalMaterial;
  /** Secondary detailed surfaces (helical thread roots/flanks). */
  threadSteel: THREE.MeshPhysicalMaterial;
  /** Occluded interior cavity surfaces (recessed internal hex sockets) for natural depth contrast. */
  recessSteel: THREE.MeshPhysicalMaterial;
  /** Explicit GPU cleanup for textures and materials. */
  dispose: () => void;
}
