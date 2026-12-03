import * as THREE from "three";
import {
  type BaseMaterialPreset,
  type FastenerMaterialSet,
  type MaterialGradeId,
  type MaterialToneSpec,
  type SurfaceFinishId,
  type SurfaceFinishPreset,
} from "./material-types";

const ILLUSTRATIVE_AVAILABILITY_NOTICE =
  "Illustrative visual preset only — product, grade, and surface finish compatibility confirmed via enquiry.";

export const DEFAULT_MATERIAL_ID: MaterialGradeId = "stainless-steel";
export const DEFAULT_FINISH_ID: SurfaceFinishId = "natural";

/**
 * Approved base material visual presets.
 * - "stainless-steel" preserves the approved Stage 4.3.1/4.3.2 Hex Bolt PBR tone.
 * - SS 304 and SS 316 are registered as separate grades (never merged).
 * - Carbon/mild steel and high tensile alloy steel are distinct from stainless steel.
 */
export const BASE_MATERIAL_PRESETS: Readonly<
  Record<MaterialGradeId, BaseMaterialPreset>
> = {
  "stainless-steel": {
    id: "stainless-steel",
    label: "Stainless Steel (Neutral Brushed)",
    shortLabel: "Stainless Steel",
    category: "stainless-steel",
    description:
      "Approved neutral brushed stainless-steel visual baseline for studio product inspection.",
    tone: {
      primaryColor: "#BFC6CE",
      secondaryColor: "#A3ABB4",
      metalness: 0.84,
      secondaryMetalness: 0.82,
      roughness: 0.3,
      secondaryRoughness: 0.38,
      envMapIntensity: 0.95,
      secondaryEnvMapIntensity: 0.85,
      bumpScale: 0.0025,
      secondaryBumpScale: 0.002,
    },
    isIllustrativeOnly: true,
    availabilityNotice: ILLUSTRATIVE_AVAILABILITY_NOTICE,
  },
  "ss-304": {
    id: "ss-304",
    label: "Stainless Steel SS 304",
    shortLabel: "SS 304",
    category: "stainless-steel",
    description:
      "Illustrative austenitic SS 304 brushed stainless appearance (catalogue grade reference).",
    tone: {
      primaryColor: "#C1C8D0",
      secondaryColor: "#A5ADB6",
      metalness: 0.84,
      secondaryMetalness: 0.82,
      roughness: 0.29,
      secondaryRoughness: 0.37,
      envMapIntensity: 0.95,
      secondaryEnvMapIntensity: 0.85,
      bumpScale: 0.0024,
      secondaryBumpScale: 0.002,
    },
    isIllustrativeOnly: true,
    availabilityNotice: ILLUSTRATIVE_AVAILABILITY_NOTICE,
  },
  "ss-316": {
    id: "ss-316",
    label: "Stainless Steel SS 316",
    shortLabel: "SS 316",
    category: "stainless-steel",
    description:
      "Illustrative molybdenum-bearing SS 316 brushed stainless appearance (distinct from SS 304).",
    tone: {
      primaryColor: "#BCC4CC",
      secondaryColor: "#9FA8B2",
      metalness: 0.85,
      secondaryMetalness: 0.83,
      roughness: 0.3,
      secondaryRoughness: 0.38,
      envMapIntensity: 0.94,
      secondaryEnvMapIntensity: 0.84,
      bumpScale: 0.0025,
      secondaryBumpScale: 0.002,
    },
    isIllustrativeOnly: true,
    availabilityNotice: ILLUSTRATIVE_AVAILABILITY_NOTICE,
  },
  "carbon-mild-steel": {
    id: "carbon-mild-steel",
    label: "Carbon / Mild Steel (MS)",
    shortLabel: "Mild Steel",
    category: "carbon-alloy-steel",
    description:
      "Illustrative matte-machined carbon/mild steel appearance, distinct from stainless steel.",
    tone: {
      primaryColor: "#99A0A8",
      secondaryColor: "#818891",
      metalness: 0.78,
      secondaryMetalness: 0.76,
      roughness: 0.42,
      secondaryRoughness: 0.48,
      envMapIntensity: 0.82,
      secondaryEnvMapIntensity: 0.75,
      bumpScale: 0.003,
      secondaryBumpScale: 0.0025,
    },
    isIllustrativeOnly: true,
    availabilityNotice: ILLUSTRATIVE_AVAILABILITY_NOTICE,
  },
  "high-tensile-steel": {
    id: "high-tensile-steel",
    label: "High Tensile Alloy Steel",
    shortLabel: "High Tensile",
    category: "carbon-alloy-steel",
    description:
      "Illustrative quenched-and-tempered alloy steel appearance (grades 8.8 / 10.9 / 12.9 confirmed per product).",
    tone: {
      primaryColor: "#899099",
      secondaryColor: "#727982",
      metalness: 0.8,
      secondaryMetalness: 0.78,
      roughness: 0.39,
      secondaryRoughness: 0.46,
      envMapIntensity: 0.82,
      secondaryEnvMapIntensity: 0.74,
      bumpScale: 0.0028,
      secondaryBumpScale: 0.0022,
    },
    isIllustrativeOnly: true,
    availabilityNotice: ILLUSTRATIVE_AVAILABILITY_NOTICE,
  },
};

/**
 * Separate surface finish visual presets (never represented as base materials).
 */
export const SURFACE_FINISH_PRESETS: Readonly<
  Record<SurfaceFinishId, SurfaceFinishPreset>
> = {
  natural: {
    id: "natural",
    label: "Natural Finish",
    shortLabel: "Natural",
    description: "Unplated natural machined appearance of the selected base material.",
    overrideTone: null,
    isIllustrativeOnly: true,
    availabilityNotice: ILLUSTRATIVE_AVAILABILITY_NOTICE,
  },
  blackodised: {
    id: "blackodised",
    label: "Blackodised",
    shortLabel: "Blackodised",
    description:
      "Illustrative dark satin blackodised conversion finish (surface finish, not a base material).",
    overrideTone: {
      primaryColor: "#4C5057",
      secondaryColor: "#3D4148",
      metalness: 0.62,
      secondaryMetalness: 0.58,
      roughness: 0.44,
      secondaryRoughness: 0.5,
      envMapIntensity: 0.78,
      secondaryEnvMapIntensity: 0.7,
      bumpScale: 0.0022,
      secondaryBumpScale: 0.0018,
    },
    isIllustrativeOnly: true,
    availabilityNotice: ILLUSTRATIVE_AVAILABILITY_NOTICE,
  },
  "zinc-trivalent-blue": {
    id: "zinc-trivalent-blue",
    label: "Trivalent Blue (Zinc Plated)",
    shortLabel: "Trivalent Blue",
    description:
      "Illustrative cool-silver trivalent blue zinc-plated surface coating.",
    overrideTone: {
      primaryColor: "#C2CBD4",
      secondaryColor: "#AAB5C0",
      metalness: 0.82,
      secondaryMetalness: 0.8,
      roughness: 0.28,
      secondaryRoughness: 0.35,
      envMapIntensity: 0.96,
      secondaryEnvMapIntensity: 0.86,
      bumpScale: 0.0018,
      secondaryBumpScale: 0.0015,
    },
    isIllustrativeOnly: true,
    availabilityNotice: ILLUSTRATIVE_AVAILABILITY_NOTICE,
  },
  "zinc-trivalent-yellow": {
    id: "zinc-trivalent-yellow",
    label: "Trivalent Yellow (Zinc Plated)",
    shortLabel: "Trivalent Yellow",
    description:
      "Illustrative warm-gold trivalent yellow zinc-plated surface coating.",
    overrideTone: {
      primaryColor: "#CBBF8E",
      secondaryColor: "#B3A674",
      metalness: 0.8,
      secondaryMetalness: 0.78,
      roughness: 0.3,
      secondaryRoughness: 0.37,
      envMapIntensity: 0.92,
      secondaryEnvMapIntensity: 0.84,
      bumpScale: 0.0018,
      secondaryBumpScale: 0.0015,
    },
    isIllustrativeOnly: true,
    availabilityNotice: ILLUSTRATIVE_AVAILABILITY_NOTICE,
  },
};

/**
 * Generates a deterministic horizontal brushed-steel micro-grain texture
 * in memory (client-only) for realistic machined roughness & bump variation.
 */
function createBrushedMetalTexture(): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;

  const width = 256;
  const height = 256;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  ctx.fillStyle = "#CCCCCC";
  ctx.fillRect(0, 0, width, height);

  let seed = 1337;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < height; y++) {
    const shade = Math.round(182 + nextRand() * 52);
    ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
    ctx.fillRect(0, y, width, 1);

    if (nextRand() > 0.5) {
      const streakX = Math.floor(nextRand() * width);
      const streakW = 28 + Math.floor(nextRand() * 96);
      const streakShade = Math.round(168 + nextRand() * 64);
      ctx.fillStyle = `rgba(${streakShade}, ${streakShade}, ${streakShade}, 0.4)`;
      ctx.fillRect(streakX, y, streakW, 1);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 4);
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Resolves the effective PBR tone from separate material and surface finish IDs.
 */
export function resolveMaterialTone(
  materialId: MaterialGradeId = DEFAULT_MATERIAL_ID,
  finishId: SurfaceFinishId = DEFAULT_FINISH_ID
): MaterialToneSpec {
  const finishPreset = SURFACE_FINISH_PRESETS[finishId];
  if (finishPreset?.overrideTone) {
    return finishPreset.overrideTone;
  }
  const basePreset =
    BASE_MATERIAL_PRESETS[materialId] ??
    BASE_MATERIAL_PRESETS[DEFAULT_MATERIAL_ID];
  return basePreset.tone;
}

/**
 * Creates a fully opaque, resource-managed PBR material set for any registered
 * fastener model. Callers must call `dispose()` on cleanup/unmount.
 */
export function createFastenerMaterialSet(
  materialId: MaterialGradeId = DEFAULT_MATERIAL_ID,
  finishId: SurfaceFinishId = DEFAULT_FINISH_ID
): FastenerMaterialSet {
  const tone = resolveMaterialTone(materialId, finishId);
  const brushTexture = createBrushedMetalTexture();

  const machinedSteel = new THREE.MeshStandardMaterial({
    color: new THREE.Color(tone.primaryColor),
    metalness: tone.metalness,
    roughness: tone.roughness,
    roughnessMap: brushTexture ?? undefined,
    bumpMap: brushTexture ?? undefined,
    bumpScale: brushTexture ? tone.bumpScale : 0,
    envMapIntensity: tone.envMapIntensity,
    transparent: false,
    opacity: 1,
  });

  const threadSteel = new THREE.MeshStandardMaterial({
    color: new THREE.Color(tone.secondaryColor),
    metalness: tone.secondaryMetalness,
    roughness: tone.secondaryRoughness,
    roughnessMap: brushTexture ?? undefined,
    bumpMap: brushTexture ?? undefined,
    bumpScale: brushTexture ? tone.secondaryBumpScale : 0,
    envMapIntensity: tone.secondaryEnvMapIntensity,
    transparent: false,
    opacity: 1,
  });

  // Recessed internal drive cavities receive naturally attenuated ambient light
  // compared to exterior flats, giving hex sockets unmistakable depth contrast.
  const recessColor = new THREE.Color(tone.secondaryColor).multiplyScalar(0.62);
  const recessSteel = new THREE.MeshStandardMaterial({
    color: recessColor,
    metalness: Math.max(0.5, tone.secondaryMetalness - 0.14),
    roughness: Math.min(0.68, tone.secondaryRoughness + 0.16),
    roughnessMap: brushTexture ?? undefined,
    bumpMap: brushTexture ?? undefined,
    bumpScale: brushTexture ? tone.secondaryBumpScale * 0.75 : 0,
    envMapIntensity: Math.max(0.32, tone.secondaryEnvMapIntensity * 0.48),
    transparent: false,
    opacity: 1,
  });

  return {
    materialId,
    finishId,
    machinedSteel,
    threadSteel,
    recessSteel,
    dispose: () => {
      brushTexture?.dispose();
      machinedSteel.dispose();
      threadSteel.dispose();
      recessSteel.dispose();
    },
  };
}
