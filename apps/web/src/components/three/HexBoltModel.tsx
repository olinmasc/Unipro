"use client";

import { useEffect, useMemo } from "react";
import {
  DEFAULT_HEX_BOLT_DIAMETER,
  getHexBoltDimensionByDiameter,
  type HexBoltDimensionRecord,
} from "@/data/hex-bolt-dimensions";
import { HexBoltAnnotations } from "./HexBoltAnnotations";
import {
  computeHexBoltSceneLayout,
  createHelicalThreadGeometry,
  createHexHeadGeometry,
  createShankAndCoreGeometry,
  DEFAULT_LENGTH_PREVIEW_RATIO,
} from "./hexBoltGeometry";
import { createHexBoltMaterials } from "./hexBoltMaterials";
import {
  DEFAULT_FINISH_ID,
  DEFAULT_MATERIAL_ID,
} from "./materials/material-presets";
import {
  type MaterialGradeId,
  type SurfaceFinishId,
} from "./materials/material-types";

export interface HexBoltModelProps {
  /** Catalogue Table 1 dimensional record (defaults to M8). */
  spec?: HexBoltDimensionRecord;
  /** Illustrative dimensionless length preview ratio in [0, 1]. */
  lengthPreviewRatio?: number;
  /** Base material visual preset (independent of surface finish). */
  materialId?: MaterialGradeId;
  /** Surface finish visual preset (independent of base material). */
  finishId?: SurfaceFinishId;
  /** Toggle engineering leader lines and d, P, k, s annotations. */
  showAnnotations?: boolean;
  /** Optional uniform visual scale in scene units. */
  scale?: number;
}

/**
 * Reusable procedural 3D Hex Bolt model driven by Catalogue Table 1 proportions
 * (d, P, k, s), shared material/finish presets, and an illustrative length ratio.
 * Disposes previous GPU BufferGeometries and materials cleanly on change/unmount.
 */
export function HexBoltModel({
  spec = getHexBoltDimensionByDiameter(DEFAULT_HEX_BOLT_DIAMETER),
  lengthPreviewRatio = DEFAULT_LENGTH_PREVIEW_RATIO,
  materialId = DEFAULT_MATERIAL_ID,
  finishId = DEFAULT_FINISH_ID,
  showAnnotations = false,
  scale = 1,
}: HexBoltModelProps) {
  const layout = useMemo(
    () => computeHexBoltSceneLayout(spec, lengthPreviewRatio),
    [spec, lengthPreviewRatio]
  );

  const geometries = useMemo(() => {
    return {
      head: createHexHeadGeometry(layout),
      shankAndCore: createShankAndCoreGeometry(layout),
      helicalThread: createHelicalThreadGeometry(layout),
    };
  }, [layout]);

  const materials = useMemo(
    () => createHexBoltMaterials(materialId, finishId),
    [materialId, finishId]
  );

  useEffect(() => {
    return () => {
      geometries.head.dispose();
      geometries.shankAndCore.dispose();
      geometries.helicalThread.dispose();
    };
  }, [geometries]);

  useEffect(() => {
    return () => {
      materials.dispose();
    };
  }, [materials]);

  return (
    <group scale={scale}>
      {/* Hexagonal head with turned 30-deg top chamfer */}
      <mesh
        geometry={geometries.head}
        material={materials.machinedSteel}
        castShadow
        receiveShadow
      />

      {/* Under-head washer pad, concave fillet, cylindrical shank, minor core & tip */}
      <mesh
        geometry={geometries.shankAndCore}
        material={materials.machinedSteel}
        castShadow
        receiveShadow
      />

      {/* Continuous helical thread ridge scaled by pitch P */}
      <mesh
        geometry={geometries.helicalThread}
        material={materials.threadSteel}
        castShadow
        receiveShadow
      />

      {/* Optional engineering-drawing dimension callouts (d, P, k, s) */}
      {showAnnotations && <HexBoltAnnotations spec={spec} layout={layout} />}
    </group>
  );
}
