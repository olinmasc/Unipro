import { type ProductFamilyId } from "@/data/product-families";
import {
  type MaterialGradeId,
  type SurfaceFinishId,
} from "../materials/material-types";

export type Vec3Tuple = [number, number, number];

export type CameraPreset = "isometric" | "front" | "side";

export interface CameraCommand {
  preset: CameraPreset;
  requestId: number;
}

export interface CameraConfig {
  baseDistance: number;
  minDistance: number;
  maxDistance: number;
  fov: number;
  initialPreset: CameraPreset;
  initialPosition: Vec3Tuple;
  presetDirections: Readonly<Record<CameraPreset, readonly [number, number, number]>>;
  shadowY?: number;
}

export interface ProductConfiguration<TDimensions = unknown> {
  productId: ProductFamilyId;
  /** Selected nominal diameter label (only when supported by the registered product). */
  diameter?: string;
  /** Selected base material visual preset (separate from surface finish). */
  materialId?: MaterialGradeId;
  /** Selected surface finish visual preset (separate from base material). */
  finishId?: SurfaceFinishId;
  /** Product-specific dimensional data record (from the single source-of-truth dataset). */
  dimensions?: TDimensions;
  /** Illustrative dimensionless length preview ratio in [0, 1] when supported. */
  lengthPreviewRatio?: number;
  /** Optional product type variant (e.g., "half-thread" vs "full-thread" for Studs). */
  variant?: string;
  /** Whether dimensional annotations are toggled on. */
  showAnnotations?: boolean;
}

export const DEFAULT_CAMERA_CONFIG: CameraConfig = {
  baseDistance: 6.35,
  minDistance: 2.6,
  maxDistance: 11.5,
  fov: 34,
  initialPreset: "isometric",
  initialPosition: [4.2, 2.6, 4.0],
  presetDirections: {
    // 3/4 engineering perspective showing head facets, shank, and helical threads
    isometric: [0.66, 0.42, 0.62],
    // Straight-on axial view of the primary head/face (+Z)
    front: [0, 0, 1],
    // Perpendicular horizontal elevation (+X looking toward -X)
    side: [1, 0, 0],
  },
  shadowY: -1.0,
};
