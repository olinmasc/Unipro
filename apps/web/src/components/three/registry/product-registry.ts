"use client";

import { createElement } from "react";
import {
  ALLEN_BOLT_DIMENSIONS,
  DEFAULT_ALLEN_BOLT_DIAMETER,
  getAllenBoltDimensionByDiameter,
  type AllenBoltDiameterLabel,
  type AllenBoltDimensionRecord,
} from "@/data/allen-bolt-dimensions";
import {
  BUTTON_HEAD_DIMENSIONS,
  DEFAULT_BUTTON_HEAD_DIAMETER,
  getButtonHeadDimensionByDiameter,
  type ButtonHeadDiameterLabel,
  type ButtonHeadDimensionRecord,
} from "@/data/button-head-dimensions";
import {
  CSK_BOLT_DIMENSIONS,
  DEFAULT_CSK_BOLT_DIAMETER,
  getCskBoltDimensionByDiameter,
  type CskBoltDiameterLabel,
  type CskBoltDimensionRecord,
} from "@/data/csk-bolt-dimensions";
import {
  DEFAULT_HEX_BOLT_DIAMETER,
  getHexBoltDimensionByDiameter,
  HEX_BOLT_DIMENSIONS,
  type HexBoltDiameterLabel,
  type HexBoltDimensionRecord,
} from "@/data/hex-bolt-dimensions";
import {
  DEFAULT_HEX_NUT_DIAMETER,
  getHexNutDimensionByDiameter,
  HEX_NUT_DIMENSIONS,
  type HexNutDiameterLabel,
  type HexNutDimensionRecord,
} from "@/data/hex-nut-dimensions";
import { getProductFamilyById } from "@/data/product-families";
import {
  DEFAULT_CAMERA_CONFIG,
  type CameraConfig,
  type ProductConfiguration,
} from "../core/viewer-types";
import { DEFAULT_LENGTH_PREVIEW_RATIO } from "../hexBoltGeometry";
import { HexBoltModel } from "../HexBoltModel";
import {
  DEFAULT_FINISH_ID,
  DEFAULT_MATERIAL_ID,
} from "../materials/material-presets";
import {
  type MaterialGradeId,
  type SurfaceFinishId,
} from "../materials/material-types";
import { ALLEN_BOLT_ANIMATION_PROFILE } from "../models/allen-bolt/allenBoltAnimationProfile";
import { AllenBoltCinematicModel } from "../models/allen-bolt/AllenBoltCinematicModel";
import { DEFAULT_ALLEN_LENGTH_PREVIEW_RATIO } from "../models/allen-bolt/allenBoltGeometry";
import { AllenBoltModel } from "../models/allen-bolt/AllenBoltModel";
import { BUTTON_HEAD_ANIMATION_PROFILE } from "../models/button-head/buttonHeadAnimationProfile";
import { DEFAULT_BUTTON_HEAD_LENGTH_PREVIEW_RATIO } from "../models/button-head/buttonHeadGeometry";
import { ButtonHeadModel } from "../models/button-head/ButtonHeadModel";
import { CSK_BOLT_ANIMATION_PROFILE } from "../models/csk-bolt/cskBoltAnimationProfile";
import { CskBoltCinematicModel } from "../models/csk-bolt/CskBoltCinematicModel";
import { DEFAULT_CSK_LENGTH_PREVIEW_RATIO } from "../models/csk-bolt/cskBoltGeometry";
import { CskBoltModel } from "../models/csk-bolt/CskBoltModel";
import { GRUB_SCREW_ANIMATION_PROFILE } from "../models/grub-screw/grubScrewAnimationProfile";
import { GrubScrewModel } from "../models/grub-screw/GrubScrewModel";
import { HEX_BOLT_ANIMATION_PROFILE } from "../models/hex-bolt/hexBoltAnimationProfile";
import { HexBoltCinematicModel } from "../models/hex-bolt/HexBoltCinematicModel";
import { HEX_NUT_ANIMATION_PROFILE } from "../models/hex-nut/hexNutAnimationProfile";
import { HexNutModel } from "../models/hex-nut/HexNutModel";
import { STUD_ANIMATION_PROFILE } from "../models/stud/studAnimationProfile";
import { StudModel } from "../models/stud/StudModel";
import { WASHER_ANIMATION_PROFILE } from "../models/washer/washerAnimationProfile";
import { WasherModel } from "../models/washer/WasherModel";
import {
  type CinematicProductModelProps,
  type GeometryVerificationMode,
  type ProductModelId,
  type ProductModelRegistryEntry,
  type RegisteredProductModelProps,
} from "./product-types";

const HEX_BOLT_DIAMETER_LABELS: readonly HexBoltDiameterLabel[] =
  HEX_BOLT_DIMENSIONS.map((row) => row.diameter);

const ALLEN_BOLT_DIAMETER_LABELS: readonly AllenBoltDiameterLabel[] =
  ALLEN_BOLT_DIMENSIONS.map((row) => row.diameter);

const CSK_BOLT_DIAMETER_LABELS: readonly CskBoltDiameterLabel[] =
  CSK_BOLT_DIMENSIONS.map((row) => row.diameter);

const BUTTON_HEAD_DIAMETER_LABELS: readonly ButtonHeadDiameterLabel[] =
  BUTTON_HEAD_DIMENSIONS.map((row) => row.diameter);

const HEX_NUT_DIAMETER_LABELS: readonly HexNutDiameterLabel[] =
  HEX_NUT_DIMENSIONS.map((row) => row.diameter);

function isHexBoltDiameter(value?: string): value is HexBoltDiameterLabel {
  return (
    typeof value === "string" &&
    HEX_BOLT_DIAMETER_LABELS.includes(value as HexBoltDiameterLabel)
  );
}

function isAllenBoltDiameter(value?: string): value is AllenBoltDiameterLabel {
  return (
    typeof value === "string" &&
    ALLEN_BOLT_DIAMETER_LABELS.includes(value as AllenBoltDiameterLabel)
  );
}

function isCskBoltDiameter(value?: string): value is CskBoltDiameterLabel {
  return (
    typeof value === "string" &&
    CSK_BOLT_DIAMETER_LABELS.includes(value as CskBoltDiameterLabel)
  );
}

function isButtonHeadDiameter(
  value?: string
): value is ButtonHeadDiameterLabel {
  return (
    typeof value === "string" &&
    BUTTON_HEAD_DIAMETER_LABELS.includes(value as ButtonHeadDiameterLabel)
  );
}

function isHexNutDiameter(value?: string): value is HexNutDiameterLabel {
  return (
    typeof value === "string" &&
    HEX_NUT_DIAMETER_LABELS.includes(value as HexNutDiameterLabel)
  );
}

function isHexBoltDimensionRecord(
  value: unknown
): value is HexBoltDimensionRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    "diameter" in value &&
    "d" in value &&
    "P" in value &&
    "k" in value &&
    "s" in value
  );
}

function isAllenBoltDimensionRecord(
  value: unknown
): value is AllenBoltDimensionRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    "diameter" in value &&
    "d" in value &&
    "dkMax" in value &&
    "kMax" in value &&
    "s" in value &&
    "t" in value
  );
}

function isCskBoltDimensionRecord(
  value: unknown
): value is CskBoltDimensionRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    "diameter" in value &&
    "d" in value &&
    "P" in value &&
    "dkMax" in value &&
    "kMax" in value &&
    "s" in value &&
    "t" in value
  );
}

function isButtonHeadDimensionRecord(
  value: unknown
): value is ButtonHeadDimensionRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    "diameter" in value &&
    "d" in value &&
    "P" in value &&
    "dkMax" in value &&
    "kMax" in value &&
    "s" in value &&
    "t" in value
  );
}

function isHexNutDimensionRecord(
  value: unknown
): value is HexNutDimensionRecord {
  return (
    typeof value === "object" &&
    value !== null &&
    "diameter" in value &&
    "d" in value &&
    "P" in value &&
    "s" in value &&
    "m" in value &&
    "eMin" in value
  );
}

// --- Registered Base & Cinematic Model Adapters ---

function HexBoltRegisteredModel({ configuration }: RegisteredProductModelProps) {
  const diameter = isHexBoltDiameter(configuration.diameter)
    ? configuration.diameter
    : DEFAULT_HEX_BOLT_DIAMETER;
  const spec = isHexBoltDimensionRecord(configuration.dimensions)
    ? configuration.dimensions
    : getHexBoltDimensionByDiameter(diameter);
  return createElement(HexBoltModel, {
    spec,
    lengthPreviewRatio:
      configuration.lengthPreviewRatio ?? DEFAULT_LENGTH_PREVIEW_RATIO,
    materialId: configuration.materialId ?? DEFAULT_MATERIAL_ID,
    finishId: configuration.finishId ?? DEFAULT_FINISH_ID,
    showAnnotations: Boolean(configuration.showAnnotations),
  });
}

function HexBoltCinematicRegisteredModel({
  configuration,
  cinematic,
}: CinematicProductModelProps) {
  const diameter = isHexBoltDiameter(configuration.diameter)
    ? configuration.diameter
    : DEFAULT_HEX_BOLT_DIAMETER;
  const spec = isHexBoltDimensionRecord(configuration.dimensions)
    ? configuration.dimensions
    : getHexBoltDimensionByDiameter(diameter);
  return createElement(HexBoltCinematicModel, {
    spec,
    lengthPreviewRatio:
      configuration.lengthPreviewRatio ?? DEFAULT_LENGTH_PREVIEW_RATIO,
    materialId: configuration.materialId ?? DEFAULT_MATERIAL_ID,
    finishId: configuration.finishId ?? DEFAULT_FINISH_ID,
    showAnnotations: Boolean(configuration.showAnnotations),
    cinematic,
  });
}

function AllenBoltRegisteredModel({
  configuration,
}: RegisteredProductModelProps) {
  const diameter = isAllenBoltDiameter(configuration.diameter)
    ? configuration.diameter
    : DEFAULT_ALLEN_BOLT_DIAMETER;
  const spec = isAllenBoltDimensionRecord(configuration.dimensions)
    ? configuration.dimensions
    : getAllenBoltDimensionByDiameter(diameter);
  return createElement(AllenBoltModel, {
    spec,
    lengthPreviewRatio:
      configuration.lengthPreviewRatio ?? DEFAULT_ALLEN_LENGTH_PREVIEW_RATIO,
    materialId: configuration.materialId ?? DEFAULT_MATERIAL_ID,
    finishId: configuration.finishId ?? DEFAULT_FINISH_ID,
    showAnnotations: Boolean(configuration.showAnnotations),
  });
}

function AllenBoltCinematicRegisteredModel({
  configuration,
  cinematic,
}: CinematicProductModelProps) {
  const diameter = isAllenBoltDiameter(configuration.diameter)
    ? configuration.diameter
    : DEFAULT_ALLEN_BOLT_DIAMETER;
  const spec = isAllenBoltDimensionRecord(configuration.dimensions)
    ? configuration.dimensions
    : getAllenBoltDimensionByDiameter(diameter);
  return createElement(AllenBoltCinematicModel, {
    spec,
    lengthPreviewRatio:
      configuration.lengthPreviewRatio ?? DEFAULT_ALLEN_LENGTH_PREVIEW_RATIO,
    materialId: configuration.materialId ?? DEFAULT_MATERIAL_ID,
    finishId: configuration.finishId ?? DEFAULT_FINISH_ID,
    showAnnotations: Boolean(configuration.showAnnotations),
    cinematic,
  });
}

function CskBoltRegisteredModel({ configuration }: RegisteredProductModelProps) {
  const diameter = isCskBoltDiameter(configuration.diameter)
    ? configuration.diameter
    : DEFAULT_CSK_BOLT_DIAMETER;
  const spec = isCskBoltDimensionRecord(configuration.dimensions)
    ? configuration.dimensions
    : getCskBoltDimensionByDiameter(diameter);
  return createElement(CskBoltModel, {
    spec,
    lengthPreviewRatio:
      configuration.lengthPreviewRatio ?? DEFAULT_CSK_LENGTH_PREVIEW_RATIO,
    materialId: configuration.materialId ?? DEFAULT_MATERIAL_ID,
    finishId: configuration.finishId ?? DEFAULT_FINISH_ID,
    showAnnotations: Boolean(configuration.showAnnotations),
  });
}

function CskBoltCinematicRegisteredModel({
  configuration,
  cinematic,
}: CinematicProductModelProps) {
  const diameter = isCskBoltDiameter(configuration.diameter)
    ? configuration.diameter
    : DEFAULT_CSK_BOLT_DIAMETER;
  const spec = isCskBoltDimensionRecord(configuration.dimensions)
    ? configuration.dimensions
    : getCskBoltDimensionByDiameter(diameter);
  return createElement(CskBoltCinematicModel, {
    spec,
    lengthPreviewRatio:
      configuration.lengthPreviewRatio ?? DEFAULT_CSK_LENGTH_PREVIEW_RATIO,
    materialId: configuration.materialId ?? DEFAULT_MATERIAL_ID,
    finishId: configuration.finishId ?? DEFAULT_FINISH_ID,
    showAnnotations: Boolean(configuration.showAnnotations),
    cinematic,
  });
}

function ButtonHeadRegisteredModel({
  configuration,
}: RegisteredProductModelProps) {
  const diameter = isButtonHeadDiameter(configuration.diameter)
    ? configuration.diameter
    : DEFAULT_BUTTON_HEAD_DIAMETER;
  const spec = isButtonHeadDimensionRecord(configuration.dimensions)
    ? configuration.dimensions
    : getButtonHeadDimensionByDiameter(diameter);
  return createElement(ButtonHeadModel, {
    spec,
    lengthPreviewRatio:
      configuration.lengthPreviewRatio ??
      DEFAULT_BUTTON_HEAD_LENGTH_PREVIEW_RATIO,
    materialId: configuration.materialId ?? DEFAULT_MATERIAL_ID,
    finishId: configuration.finishId ?? DEFAULT_FINISH_ID,
    showAnnotations: Boolean(configuration.showAnnotations),
  });
}

function ButtonHeadCinematicRegisteredModel({
  configuration,
  cinematic,
}: CinematicProductModelProps) {
  const diameter = isButtonHeadDiameter(configuration.diameter)
    ? configuration.diameter
    : DEFAULT_BUTTON_HEAD_DIAMETER;
  const spec = isButtonHeadDimensionRecord(configuration.dimensions)
    ? configuration.dimensions
    : getButtonHeadDimensionByDiameter(diameter);
  return createElement(ButtonHeadModel, {
    spec,
    lengthPreviewRatio:
      configuration.lengthPreviewRatio ??
      DEFAULT_BUTTON_HEAD_LENGTH_PREVIEW_RATIO,
    materialId: configuration.materialId ?? DEFAULT_MATERIAL_ID,
    finishId: configuration.finishId ?? DEFAULT_FINISH_ID,
    showAnnotations: Boolean(configuration.showAnnotations),
    cinematic,
  });
}

function GrubScrewRegisteredModel({
  configuration,
}: RegisteredProductModelProps) {
  return createElement(GrubScrewModel, {
    materialId: configuration.materialId ?? DEFAULT_MATERIAL_ID,
    finishId: configuration.finishId ?? DEFAULT_FINISH_ID,
  });
}

function GrubScrewCinematicRegisteredModel({
  configuration,
  cinematic,
}: CinematicProductModelProps) {
  return createElement(GrubScrewModel, {
    materialId: configuration.materialId ?? DEFAULT_MATERIAL_ID,
    finishId: configuration.finishId ?? DEFAULT_FINISH_ID,
    cinematic,
  });
}

function HexNutRegisteredModel({ configuration }: RegisteredProductModelProps) {
  const diameter = isHexNutDiameter(configuration.diameter)
    ? configuration.diameter
    : DEFAULT_HEX_NUT_DIAMETER;
  const spec = isHexNutDimensionRecord(configuration.dimensions)
    ? configuration.dimensions
    : getHexNutDimensionByDiameter(diameter);
  return createElement(HexNutModel, {
    spec,
    materialId: configuration.materialId ?? DEFAULT_MATERIAL_ID,
    finishId: configuration.finishId ?? DEFAULT_FINISH_ID,
    showAnnotations: Boolean(configuration.showAnnotations),
  });
}

function HexNutCinematicRegisteredModel({
  configuration,
  cinematic,
}: CinematicProductModelProps) {
  const diameter = isHexNutDiameter(configuration.diameter)
    ? configuration.diameter
    : DEFAULT_HEX_NUT_DIAMETER;
  const spec = isHexNutDimensionRecord(configuration.dimensions)
    ? configuration.dimensions
    : getHexNutDimensionByDiameter(diameter);
  return createElement(HexNutModel, {
    spec,
    materialId: configuration.materialId ?? DEFAULT_MATERIAL_ID,
    finishId: configuration.finishId ?? DEFAULT_FINISH_ID,
    showAnnotations: Boolean(configuration.showAnnotations),
    cinematic,
  });
}

function WasherRegisteredModel({ configuration }: RegisteredProductModelProps) {
  return createElement(WasherModel, {
    variant: configuration.variant,
    materialId: configuration.materialId ?? DEFAULT_MATERIAL_ID,
    finishId: configuration.finishId ?? DEFAULT_FINISH_ID,
  });
}

function WasherCinematicRegisteredModel({
  configuration,
  cinematic,
}: CinematicProductModelProps) {
  return createElement(WasherModel, {
    variant: configuration.variant,
    materialId: configuration.materialId ?? DEFAULT_MATERIAL_ID,
    finishId: configuration.finishId ?? DEFAULT_FINISH_ID,
    cinematic,
  });
}

function StudRegisteredModel({ configuration }: RegisteredProductModelProps) {
  return createElement(StudModel, {
    lengthPreviewRatio:
      configuration.lengthPreviewRatio ?? DEFAULT_LENGTH_PREVIEW_RATIO,
    variant: configuration.variant,
    materialId: configuration.materialId ?? DEFAULT_MATERIAL_ID,
    finishId: configuration.finishId ?? DEFAULT_FINISH_ID,
  });
}

function StudCinematicRegisteredModel({
  configuration,
  cinematic,
}: CinematicProductModelProps) {
  return createElement(StudModel, {
    lengthPreviewRatio:
      configuration.lengthPreviewRatio ?? DEFAULT_LENGTH_PREVIEW_RATIO,
    variant: configuration.variant,
    materialId: configuration.materialId ?? DEFAULT_MATERIAL_ID,
    finishId: configuration.finishId ?? DEFAULT_FINISH_ID,
    cinematic,
  });
}

const ILLUSTRATIVE_BASE_MATERIALS: readonly MaterialGradeId[] = [
  "stainless-steel",
  "ss-304",
  "ss-316",
  "carbon-mild-steel",
  "high-tensile-steel",
];

const ILLUSTRATIVE_SURFACE_FINISHES: readonly SurfaceFinishId[] = [
  "natural",
  "blackodised",
  "zinc-trivalent-blue",
  "zinc-trivalent-yellow",
  "dacromet-zinc-flake",
  "hot-dip-galvanized",
];

const DEFAULT_DISCLAIMER =
  "Standard Metric Series · Custom Tolerances Confirmed on RFQ";

function defaultShadowKey(config: ProductConfiguration): string {
  const dia = config.diameter ?? "default";
  const len = Math.round(
    (config.lengthPreviewRatio ?? DEFAULT_LENGTH_PREVIEW_RATIO) * 10
  );
  const variant = config.variant ?? "std";
  return `${config.productId}-${dia}-${len}-${variant}`;
}

function buildRegistryEntry(
  id: ProductModelId,
  overrides: {
    ModelComponent: ProductModelRegistryEntry["ModelComponent"];
    CinematicModelComponent: ProductModelRegistryEntry["CinematicModelComponent"];
    animationProfile: ProductModelRegistryEntry["animationProfile"];
    camera?: CameraConfig;
    supportedDiameters: readonly string[] | null;
    defaultDiameter?: string;
    supportsLengthPreview: boolean;
    geometryMode: GeometryVerificationMode;
  }
): ProductModelRegistryEntry {
  const meta = getProductFamilyById(id);

  return {
    id: meta.id,
    name: meta.name,
    family: meta.productFamily,
    route: meta.route,
    viewerTitle: meta.viewerTitle,
    modelImplemented: meta.base3dAvailable,
    cinematicAvailable: meta.cinematicAvailable,
    ModelComponent: overrides.ModelComponent,
    CinematicModelComponent: overrides.CinematicModelComponent,
    animationProfile: overrides.animationProfile,
    camera: overrides.camera ?? DEFAULT_CAMERA_CONFIG,
    supportedDiameters: overrides.supportedDiameters,
    defaultDiameter: overrides.defaultDiameter,
    supportsLengthPreview: overrides.supportsLengthPreview,
    supportedMaterialPresets: ILLUSTRATIVE_BASE_MATERIALS,
    supportedFinishPresets: ILLUSTRATIVE_SURFACE_FINISHES,
    materialCompatibilityConfirmed: false,
    defaultMaterialId: DEFAULT_MATERIAL_ID,
    defaultFinishId: DEFAULT_FINISH_ID,
    availableAnnotations: meta.availableAnnotations,
    geometryMode: overrides.geometryMode,
    datasetRef: meta.datasetRef,
    dimensionSource: meta.dimensionSource,
    verificationStatus: meta.verificationStatus,
    disclaimerLabel: DEFAULT_DISCLAIMER,
    getShadowKey: defaultShadowKey,
  };
}

/**
 * Master Phase 1 3D Product Registry — ALL EIGHT approved product families
 * connected to both the reusable ProductViewer and the dark-studio
 * CinematicProductViewer engine.
 */
export const PRODUCT_REGISTRY: Readonly<
  Record<ProductModelId, ProductModelRegistryEntry>
> = {
  "hex-bolts": buildRegistryEntry("hex-bolts", {
    ModelComponent: HexBoltRegisteredModel,
    CinematicModelComponent: HexBoltCinematicRegisteredModel,
    animationProfile: HEX_BOLT_ANIMATION_PROFILE,
    camera: DEFAULT_CAMERA_CONFIG,
    supportedDiameters: HEX_BOLT_DIAMETER_LABELS,
    defaultDiameter: DEFAULT_HEX_BOLT_DIAMETER,
    supportsLengthPreview: true,
    geometryMode: "provisional-catalogue-table",
  }),
  "allen-bolts": buildRegistryEntry("allen-bolts", {
    ModelComponent: AllenBoltRegisteredModel,
    CinematicModelComponent: AllenBoltCinematicRegisteredModel,
    animationProfile: ALLEN_BOLT_ANIMATION_PROFILE,
    camera: {
      ...DEFAULT_CAMERA_CONFIG,
      baseDistance: 6.0,
      shadowY: -1.0,
    },
    supportedDiameters: ALLEN_BOLT_DIAMETER_LABELS,
    defaultDiameter: DEFAULT_ALLEN_BOLT_DIAMETER,
    supportsLengthPreview: true,
    geometryMode: "provisional-catalogue-table",
  }),
  "csk-bolts": buildRegistryEntry("csk-bolts", {
    ModelComponent: CskBoltRegisteredModel,
    CinematicModelComponent: CskBoltCinematicRegisteredModel,
    animationProfile: CSK_BOLT_ANIMATION_PROFILE,
    camera: {
      ...DEFAULT_CAMERA_CONFIG,
      baseDistance: 6.1,
      shadowY: -1.0,
    },
    supportedDiameters: CSK_BOLT_DIAMETER_LABELS,
    defaultDiameter: DEFAULT_CSK_BOLT_DIAMETER,
    supportsLengthPreview: true,
    geometryMode: "provisional-catalogue-table",
  }),
  "button-head-screws": buildRegistryEntry("button-head-screws", {
    ModelComponent: ButtonHeadRegisteredModel,
    CinematicModelComponent: ButtonHeadCinematicRegisteredModel,
    animationProfile: BUTTON_HEAD_ANIMATION_PROFILE,
    camera: {
      ...DEFAULT_CAMERA_CONFIG,
      baseDistance: 6.0,
      shadowY: -1.0,
    },
    supportedDiameters: BUTTON_HEAD_DIAMETER_LABELS,
    defaultDiameter: DEFAULT_BUTTON_HEAD_DIAMETER,
    supportsLengthPreview: true,
    geometryMode: "provisional-catalogue-table",
  }),
  "grub-screws": buildRegistryEntry("grub-screws", {
    ModelComponent: GrubScrewRegisteredModel,
    CinematicModelComponent: GrubScrewCinematicRegisteredModel,
    animationProfile: GRUB_SCREW_ANIMATION_PROFILE,
    camera: {
      ...DEFAULT_CAMERA_CONFIG,
      baseDistance: 5.0,
      shadowY: -0.9,
    },
    supportedDiameters: null,
    supportsLengthPreview: false,
    geometryMode: "illustrative-only",
  }),
  "hex-nuts": buildRegistryEntry("hex-nuts", {
    ModelComponent: HexNutRegisteredModel,
    CinematicModelComponent: HexNutCinematicRegisteredModel,
    animationProfile: HEX_NUT_ANIMATION_PROFILE,
    camera: {
      ...DEFAULT_CAMERA_CONFIG,
      baseDistance: 4.8,
      shadowY: -1.35,
    },
    supportedDiameters: HEX_NUT_DIAMETER_LABELS,
    defaultDiameter: DEFAULT_HEX_NUT_DIAMETER,
    supportsLengthPreview: false,
    geometryMode: "provisional-catalogue-table",
  }),
  washers: buildRegistryEntry("washers", {
    ModelComponent: WasherRegisteredModel,
    CinematicModelComponent: WasherCinematicRegisteredModel,
    animationProfile: WASHER_ANIMATION_PROFILE,
    camera: {
      ...DEFAULT_CAMERA_CONFIG,
      baseDistance: 4.8,
      shadowY: -1.35,
    },
    supportedDiameters: null,
    supportsLengthPreview: false,
    geometryMode: "illustrative-only",
  }),
  studs: buildRegistryEntry("studs", {
    ModelComponent: StudRegisteredModel,
    CinematicModelComponent: StudCinematicRegisteredModel,
    animationProfile: STUD_ANIMATION_PROFILE,
    camera: {
      ...DEFAULT_CAMERA_CONFIG,
      baseDistance: 5.6,
      shadowY: -0.9,
    },
    supportedDiameters: null,
    supportsLengthPreview: true,
    geometryMode: "illustrative-only",
  }),
};

export function getRegisteredProduct(
  productId: ProductModelId
): ProductModelRegistryEntry {
  return PRODUCT_REGISTRY[productId];
}

export function getAllRegisteredProducts(): readonly ProductModelRegistryEntry[] {
  return Object.values(PRODUCT_REGISTRY);
}

export function getImplemented3DProducts(): readonly ProductModelRegistryEntry[] {
  return Object.values(PRODUCT_REGISTRY).filter(
    (entry) => entry.modelImplemented
  );
}

export function getCinematic3DProducts(): readonly ProductModelRegistryEntry[] {
  return Object.values(PRODUCT_REGISTRY).filter(
    (entry) => entry.cinematicAvailable
  );
}
