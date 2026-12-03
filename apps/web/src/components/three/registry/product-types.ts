import { type ComponentType } from "react";
import {
  type ProductFamilyGroup,
  type ProductFamilyId,
} from "@/data/product-families";
import {
  type CinematicRuntimeProps,
  type ProductAnimationProfile,
} from "../animation/animation-types";
import {
  type CameraConfig,
  type ProductConfiguration,
} from "../core/viewer-types";
import {
  type MaterialGradeId,
  type SurfaceFinishId,
} from "../materials/material-types";

export type ProductModelId = ProductFamilyId;

export type GeometryVerificationMode =
  | "provisional-catalogue-table"
  | "illustrative-only"
  | "planned";

export interface RegisteredProductModelProps {
  configuration: ProductConfiguration;
}

export interface CinematicProductModelProps
  extends RegisteredProductModelProps {
  cinematic: CinematicRuntimeProps;
}

export interface ProductModelRegistryEntry {
  id: ProductModelId;
  name: string;
  /** Engineering family group used for catalogue filtering (Bolts, Screws, Nuts, Washers, Studs). */
  family: ProductFamilyGroup;
  /** Canonical public product detail route (/products/<slug>). */
  route: `/products/${ProductModelId}`;
  /** Short technical label shown in the viewer header bar. */
  viewerTitle: string;
  /** Whether a base procedural 3D model is connected in the current stage. */
  modelImplemented: boolean;
  /** Whether the dark-studio cinematic exploded/macro experience is connected. */
  cinematicAvailable: boolean;
  /** Registered base R3F model component, or null for planned Phase 1 families not yet built. */
  ModelComponent: ComponentType<RegisteredProductModelProps> | null;
  /** Registered cinematic R3F model component sharing the same viewer engine, or null if scheduled. */
  CinematicModelComponent: ComponentType<CinematicProductModelProps> | null;
  /** Deterministic choreography profile (parts, macro views, timeline) for cinematic mode. */
  animationProfile: ProductAnimationProfile | null;
  camera: CameraConfig;
  /** Supported nominal diameters from verified/provisional catalogue tables, or null if unavailable. */
  supportedDiameters: readonly string[] | null;
  defaultDiameter?: string;
  /** Whether an illustrative dimensionless length preview control applies. */
  supportsLengthPreview: boolean;
  /** Base material visual presets available for preview (never implies confirmed commercial availability). */
  supportedMaterialPresets: readonly MaterialGradeId[];
  /** Surface finish visual presets available for preview (separate from base material). */
  supportedFinishPresets: readonly SurfaceFinishId[];
  /** Explicitly false until company confirms product-to-material and material-to-finish compatibility. */
  materialCompatibilityConfirmed: boolean;
  defaultMaterialId: MaterialGradeId;
  defaultFinishId: SurfaceFinishId;
  /** Dimension symbols currently annotated on the 3D model (e.g. ["d", "P", "k", "s"]). */
  availableAnnotations: readonly string[];
  geometryMode: GeometryVerificationMode;
  /** Reference to the single typed specification dataset or catalogue table (null if absent in PDF). */
  datasetRef: string | null;
  dimensionSource: string | null;
  verificationStatus: string;
  disclaimerLabel: string;
  /** Deterministic shadow re-bake key derived from active configuration. */
  getShadowKey: (configuration: ProductConfiguration) => string;
}
