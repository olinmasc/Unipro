"use client";

import {
  DEFAULT_HEX_BOLT_DIAMETER,
  getHexBoltDimensionByDiameter,
  type HexBoltDimensionRecord,
} from "@/data/hex-bolt-dimensions";
import { ProductViewer } from "./core/ProductViewer";
import { type CameraPreset } from "./core/viewer-types";
import { DEFAULT_LENGTH_PREVIEW_RATIO } from "./hexBoltGeometry";
import {
  DEFAULT_FINISH_ID,
  DEFAULT_MATERIAL_ID,
} from "./materials/material-presets";
import {
  type MaterialGradeId,
  type SurfaceFinishId,
} from "./materials/material-types";

export type { CameraPreset };

export interface HexBoltViewerProps {
  className?: string;
  initialPreset?: CameraPreset;
  spec?: HexBoltDimensionRecord;
  lengthPreviewRatio?: number;
  materialId?: MaterialGradeId;
  finishId?: SurfaceFinishId;
  showAnnotations?: boolean;
  onToggleAnnotations?: () => void;
}

/**
 * Hex Bolt reference viewer powered by the shared Stage 5 ProductViewer engine.
 * Preserves the full Stage 4.x public props API and visual behaviour.
 */
export function HexBoltViewer({
  className,
  initialPreset = "isometric",
  spec = getHexBoltDimensionByDiameter(DEFAULT_HEX_BOLT_DIAMETER),
  lengthPreviewRatio = DEFAULT_LENGTH_PREVIEW_RATIO,
  materialId = DEFAULT_MATERIAL_ID,
  finishId = DEFAULT_FINISH_ID,
  showAnnotations,
  onToggleAnnotations,
}: HexBoltViewerProps) {
  return (
    <ProductViewer
      productId="hex-bolts"
      initialPreset={initialPreset}
      className={className}
      onToggleAnnotations={onToggleAnnotations}
      configuration={{
        diameter: spec.diameter,
        dimensions: spec,
        lengthPreviewRatio,
        materialId,
        finishId,
        showAnnotations,
      }}
    />
  );
}
