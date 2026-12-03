import * as THREE from "three";
import {
  type BaseMaterialPreset,
  type FastenerMaterialSet,
  type MaterialGradeId,
  type MaterialToneSpec,
  type ShowcaseFinishSwatch,
  type SurfaceFinishId,
  type SurfaceFinishPreset,
  type SurfacePatternKind,
} from "./material-types";

const SURFACE_AVAILABILITY_NOTICE =
  "Surface finish preview — material grade and coating compatibility confirmed per RFQ.";

export const DEFAULT_MATERIAL_ID: MaterialGradeId = "stainless-steel";
export const DEFAULT_FINISH_ID: SurfaceFinishId = "natural";

/**
 * Approved base material visual presets.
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
      "Neutral brushed stainless-steel studio finish for fastener inspection.",
    tone: {
      primaryColor: "#C3CAD2",
      secondaryColor: "#A6AEB8",
      metalness: 0.86,
      secondaryMetalness: 0.84,
      roughness: 0.28,
      secondaryRoughness: 0.36,
      envMapIntensity: 0.98,
      secondaryEnvMapIntensity: 0.88,
      bumpScale: 0.0025,
      secondaryBumpScale: 0.002,
      clearcoat: 0.14,
      clearcoatRoughness: 0.3,
      surfacePattern: "brushed",
    },
    isIllustrativeOnly: false,
    availabilityNotice: SURFACE_AVAILABILITY_NOTICE,
  },
  "ss-304": {
    id: "ss-304",
    label: "Stainless Steel SS 304",
    shortLabel: "SS 304",
    category: "stainless-steel",
    description: "Austenitic SS 304 brushed stainless steel finish.",
    tone: {
      primaryColor: "#C4CBD3",
      secondaryColor: "#A8B0BA",
      metalness: 0.86,
      secondaryMetalness: 0.84,
      roughness: 0.27,
      secondaryRoughness: 0.35,
      envMapIntensity: 0.98,
      secondaryEnvMapIntensity: 0.88,
      bumpScale: 0.0024,
      secondaryBumpScale: 0.002,
      clearcoat: 0.16,
      clearcoatRoughness: 0.28,
      surfacePattern: "brushed",
    },
    isIllustrativeOnly: false,
    availabilityNotice: SURFACE_AVAILABILITY_NOTICE,
  },
  "ss-316": {
    id: "ss-316",
    label: "Stainless Steel SS 316",
    shortLabel: "SS 316",
    category: "stainless-steel",
    description: "Marine-grade molybdenum-bearing SS 316 brushed steel finish.",
    tone: {
      primaryColor: "#BFC7D0",
      secondaryColor: "#A2ABB6",
      metalness: 0.87,
      secondaryMetalness: 0.85,
      roughness: 0.28,
      secondaryRoughness: 0.36,
      envMapIntensity: 0.98,
      secondaryEnvMapIntensity: 0.86,
      bumpScale: 0.0025,
      secondaryBumpScale: 0.002,
      clearcoat: 0.18,
      clearcoatRoughness: 0.26,
      surfacePattern: "brushed",
    },
    isIllustrativeOnly: false,
    availabilityNotice: SURFACE_AVAILABILITY_NOTICE,
  },
  "carbon-mild-steel": {
    id: "carbon-mild-steel",
    label: "Carbon / Mild Steel (MS)",
    shortLabel: "Mild Steel",
    category: "carbon-alloy-steel",
    description: "Machined carbon / mild steel baseline finish.",
    tone: {
      primaryColor: "#9AA2AA",
      secondaryColor: "#828992",
      metalness: 0.78,
      secondaryMetalness: 0.76,
      roughness: 0.42,
      secondaryRoughness: 0.48,
      envMapIntensity: 0.84,
      secondaryEnvMapIntensity: 0.76,
      bumpScale: 0.003,
      secondaryBumpScale: 0.0025,
      clearcoat: 0.06,
      surfacePattern: "brushed",
    },
    isIllustrativeOnly: false,
    availabilityNotice: SURFACE_AVAILABILITY_NOTICE,
  },
  "high-tensile-steel": {
    id: "high-tensile-steel",
    label: "High Tensile Alloy Steel",
    shortLabel: "High Tensile",
    category: "carbon-alloy-steel",
    description:
      "Quenched-and-tempered alloy steel appearance (grades 8.8 / 10.9 / 12.9 confirmed per RFQ).",
    tone: {
      primaryColor: "#899099",
      secondaryColor: "#727982",
      metalness: 0.8,
      secondaryMetalness: 0.78,
      roughness: 0.39,
      secondaryRoughness: 0.46,
      envMapIntensity: 0.84,
      secondaryEnvMapIntensity: 0.76,
      bumpScale: 0.0028,
      secondaryBumpScale: 0.0022,
      clearcoat: 0.08,
      surfacePattern: "brushed",
    },
    isIllustrativeOnly: false,
    availabilityNotice: SURFACE_AVAILABILITY_NOTICE,
  },
};

/**
 * Distinct surface finish shader presets.
 */
export const SURFACE_FINISH_PRESETS: Readonly<
  Record<SurfaceFinishId, SurfaceFinishPreset>
> = {
  natural: {
    id: "natural",
    label: "Natural Finish",
    shortLabel: "Natural",
    description: "Unplated brushed metallic appearance of the active alloy.",
    overrideTone: null,
    isIllustrativeOnly: false,
    availabilityNotice: SURFACE_AVAILABILITY_NOTICE,
  },
  blackodised: {
    id: "blackodised",
    label: "High Tensile Blackodised",
    shortLabel: "Blackodised",
    description: "Deep satin dark oxide conversion finish.",
    overrideTone: {
      primaryColor: "#2C3036",
      secondaryColor: "#202328",
      metalness: 0.52,
      secondaryMetalness: 0.48,
      roughness: 0.48,
      secondaryRoughness: 0.54,
      envMapIntensity: 0.78,
      secondaryEnvMapIntensity: 0.68,
      bumpScale: 0.0022,
      secondaryBumpScale: 0.0018,
      clearcoat: 0.14,
      clearcoatRoughness: 0.42,
      surfacePattern: "brushed",
    },
    isIllustrativeOnly: false,
    availabilityNotice: SURFACE_AVAILABILITY_NOTICE,
  },
  "zinc-trivalent-blue": {
    id: "zinc-trivalent-blue",
    label: "Trivalent Blue (Zinc Plated)",
    shortLabel: "Trivalent Blue",
    description: "Cool-silver bright trivalent blue zinc coating.",
    overrideTone: {
      primaryColor: "#C5D0DB",
      secondaryColor: "#ADB9C6",
      metalness: 0.84,
      secondaryMetalness: 0.82,
      roughness: 0.25,
      secondaryRoughness: 0.32,
      envMapIntensity: 1.0,
      secondaryEnvMapIntensity: 0.9,
      bumpScale: 0.0018,
      secondaryBumpScale: 0.0015,
      clearcoat: 0.35,
      clearcoatRoughness: 0.2,
      surfacePattern: "brushed",
    },
    isIllustrativeOnly: false,
    availabilityNotice: SURFACE_AVAILABILITY_NOTICE,
  },
  "zinc-trivalent-yellow": {
    id: "zinc-trivalent-yellow",
    label: "Trivalent Yellow Zinc",
    shortLabel: "Yellow Zinc",
    description: "Iridescent gold-yellow trivalent chromate zinc plating.",
    overrideTone: {
      primaryColor: "#D4BE6A",
      secondaryColor: "#B79F4D",
      metalness: 0.82,
      secondaryMetalness: 0.8,
      roughness: 0.24,
      secondaryRoughness: 0.32,
      envMapIntensity: 1.02,
      secondaryEnvMapIntensity: 0.92,
      bumpScale: 0.0018,
      secondaryBumpScale: 0.0014,
      clearcoat: 0.42,
      clearcoatRoughness: 0.22,
      surfacePattern: "brushed",
    },
    isIllustrativeOnly: false,
    availabilityNotice: SURFACE_AVAILABILITY_NOTICE,
  },
  "dacromet-zinc-flake": {
    id: "dacromet-zinc-flake",
    label: "Dacromet / Zinc Flake",
    shortLabel: "Dacromet",
    description: "Silver-grey matte zinc-aluminium flake barrier coating.",
    overrideTone: {
      primaryColor: "#A6ACB2",
      secondaryColor: "#8C939A",
      metalness: 0.56,
      secondaryMetalness: 0.52,
      roughness: 0.54,
      secondaryRoughness: 0.6,
      envMapIntensity: 0.76,
      secondaryEnvMapIntensity: 0.68,
      bumpScale: 0.0042,
      secondaryBumpScale: 0.0034,
      clearcoat: 0.08,
      clearcoatRoughness: 0.55,
      surfacePattern: "matte-flake",
    },
    isIllustrativeOnly: false,
    availabilityNotice: SURFACE_AVAILABILITY_NOTICE,
  },
  "hot-dip-galvanized": {
    id: "hot-dip-galvanized",
    label: "Hot Dip Galvanized",
    shortLabel: "HDG Spangle",
    description: "Textured zinc-spangle corrosion-resistant hot-dip finish.",
    overrideTone: {
      primaryColor: "#AEB5BC",
      secondaryColor: "#959DA5",
      metalness: 0.72,
      secondaryMetalness: 0.68,
      roughness: 0.46,
      secondaryRoughness: 0.52,
      envMapIntensity: 0.88,
      secondaryEnvMapIntensity: 0.78,
      bumpScale: 0.0052,
      secondaryBumpScale: 0.004,
      clearcoat: 0.12,
      clearcoatRoughness: 0.48,
      surfacePattern: "spangle",
    },
    isIllustrativeOnly: false,
    availabilityNotice: SURFACE_AVAILABILITY_NOTICE,
  },
};

export const SHOWCASE_FINISH_SWATCHES: readonly ShowcaseFinishSwatch[] = [
  {
    id: "ss-natural",
    label: "SS 304 / 316 Natural",
    shortLabel: "SS Natural",
    materialId: "ss-316",
    finishId: "natural",
    swatchHex: "#C4CBD3",
    rfqMaterial: "Stainless Steel SS 316",
    rfqFinish: "Natural Finish",
  },
  {
    id: "ht-blackodised",
    label: "High Tensile Blackodised",
    shortLabel: "Blackodised",
    materialId: "high-tensile-steel",
    finishId: "blackodised",
    swatchHex: "#2C3036",
    rfqMaterial: "High Tensile Grade 10.9",
    rfqFinish: "Blackodised",
  },
  {
    id: "yellow-zinc",
    label: "Trivalent Yellow Zinc",
    shortLabel: "Yellow Zinc",
    materialId: "carbon-mild-steel",
    finishId: "zinc-trivalent-yellow",
    swatchHex: "#D4BE6A",
    rfqMaterial: "Mild Steel (MS)",
    rfqFinish: "Trivalent Yellow (Zinc)",
  },
  {
    id: "dacromet",
    label: "Dacromet / Zinc Flake",
    shortLabel: "Dacromet",
    materialId: "high-tensile-steel",
    finishId: "dacromet-zinc-flake",
    swatchHex: "#A6ACB2",
    rfqMaterial: "High Tensile Grade 8.8",
    rfqFinish: "Dacromet Coated",
  },
  {
    id: "hdg",
    label: "Hot Dip Galvanized",
    shortLabel: "HDG Spangle",
    materialId: "high-tensile-steel",
    finishId: "hot-dip-galvanized",
    swatchHex: "#AEB5BC",
    rfqMaterial: "High Tensile Grade 8.8",
    rfqFinish: "Hot Dip Galvanized",
  },
] as const;

function createSurfaceMicroTexture(
  pattern: SurfacePatternKind = "brushed"
): THREE.CanvasTexture | null {
  if (typeof document === "undefined") return null;

  const width = 256;
  const height = 256;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  let seed = pattern === "spangle" ? 4242 : pattern === "matte-flake" ? 7711 : 1337;
  const nextRand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  if (pattern === "spangle") {
    ctx.fillStyle = "#B8B8B8";
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 160; i++) {
      const cx = nextRand() * width;
      const cy = nextRand() * height;
      const rx = 8 + nextRand() * 20;
      const ry = 6 + nextRand() * 16;
      const shade = Math.round(145 + nextRand() * 95);
      ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, 0.45)`;
      ctx.beginPath();
      ctx.moveTo(cx, cy - ry);
      ctx.lineTo(cx + rx, cy);
      ctx.lineTo(cx, cy + ry);
      ctx.lineTo(cx - rx, cy);
      ctx.closePath();
      ctx.fill();
    }
  } else if (pattern === "matte-flake") {
    ctx.fillStyle = "#BDBDBD";
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 900; i++) {
      const fx = nextRand() * width;
      const fy = nextRand() * height;
      const s = 1.5 + nextRand() * 3.5;
      const shade = Math.round(150 + nextRand() * 88);
      ctx.fillStyle = `rgba(${shade}, ${shade}, ${shade}, 0.52)`;
      ctx.fillRect(fx, fy, s, s);
    }
  } else {
    ctx.fillStyle = "#CCCCCC";
    ctx.fillRect(0, 0, width, height);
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
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(pattern === "brushed" ? 2 : 3, pattern === "brushed" ? 4 : 3);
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
 * Creates a physically-based, resource-managed PBR material set for any registered
 * fastener model. Callers must call `dispose()` on cleanup/unmount.
 */
export function createFastenerMaterialSet(
  materialId: MaterialGradeId = DEFAULT_MATERIAL_ID,
  finishId: SurfaceFinishId = DEFAULT_FINISH_ID
): FastenerMaterialSet {
  const tone = resolveMaterialTone(materialId, finishId);
  const surfaceTexture = createSurfaceMicroTexture(tone.surfacePattern ?? "brushed");

  const machinedSteel = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(tone.primaryColor),
    metalness: tone.metalness,
    roughness: tone.roughness,
    clearcoat: tone.clearcoat ?? 0,
    clearcoatRoughness: tone.clearcoatRoughness ?? 0.3,
    roughnessMap: surfaceTexture ?? undefined,
    bumpMap: surfaceTexture ?? undefined,
    bumpScale: surfaceTexture ? tone.bumpScale : 0,
    envMapIntensity: tone.envMapIntensity,
    transparent: false,
    opacity: 1,
  });

  const threadSteel = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(tone.secondaryColor),
    metalness: tone.secondaryMetalness,
    roughness: tone.secondaryRoughness,
    clearcoat: Math.max(0, (tone.clearcoat ?? 0) * 0.7),
    clearcoatRoughness: tone.clearcoatRoughness ?? 0.35,
    roughnessMap: surfaceTexture ?? undefined,
    bumpMap: surfaceTexture ?? undefined,
    bumpScale: surfaceTexture ? tone.secondaryBumpScale : 0,
    envMapIntensity: tone.secondaryEnvMapIntensity,
    transparent: false,
    opacity: 1,
  });

  const recessColor = new THREE.Color(tone.secondaryColor).multiplyScalar(0.62);
  const recessSteel = new THREE.MeshPhysicalMaterial({
    color: recessColor,
    metalness: Math.max(0.42, tone.secondaryMetalness - 0.14),
    roughness: Math.min(0.72, tone.secondaryRoughness + 0.16),
    roughnessMap: surfaceTexture ?? undefined,
    bumpMap: surfaceTexture ?? undefined,
    bumpScale: surfaceTexture ? tone.secondaryBumpScale * 0.75 : 0,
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
      surfaceTexture?.dispose();
      machinedSteel.dispose();
      threadSteel.dispose();
      recessSteel.dispose();
    },
  };
}
