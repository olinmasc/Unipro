import type * as THREE from "three";

/**
 * Distinct base material identifiers.
 * Note: Stainless steel grades (SS 304, SS 316) and carbon/mild steel are
 * separate base materials and must never be conflated with surface finishes.
 */
export type MaterialGradeId =
  | "stainless-steel"
  | "ss-304"
  | "ss-316"
  | "carbon-mild-steel"
  | "high-tensile-steel";

/**
 * Distinct surface finish identifiers.
 * Finishes modify surface appearance independently of base material grade
 * and are NOT implied to be compatible with every base material or product.
 */
export type SurfaceFinishId =
  | "natural"
  | "blackodised"
  | "zinc-trivalent-blue"
  | "zinc-trivalent-yellow";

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

export interface FastenerMaterialSet {
  materialId: MaterialGradeId;
  finishId: SurfaceFinishId;
  /** Primary machined surfaces (head flats, cylindrical cap, chamfer, shank, nut faces). */
  machinedSteel: THREE.MeshStandardMaterial;
  /** Secondary detailed surfaces (helical thread roots/flanks). */
  threadSteel: THREE.MeshStandardMaterial;
  /** Occluded interior cavity surfaces (recessed internal hex sockets) for natural depth contrast. */
  recessSteel: THREE.MeshStandardMaterial;
  /** Explicit GPU cleanup for textures and materials. */
  dispose: () => void;
}
