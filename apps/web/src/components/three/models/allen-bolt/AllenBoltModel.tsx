"use client";

import { useEffect, useMemo } from "react";
import {
  DEFAULT_ALLEN_BOLT_DIAMETER,
  getAllenBoltDimensionByDiameter,
  type AllenBoltDimensionRecord,
} from "@/data/allen-bolt-dimensions";
import {
  createFastenerMaterialSet,
  DEFAULT_FINISH_ID,
  DEFAULT_MATERIAL_ID,
} from "../../materials/material-presets";
import {
  type MaterialGradeId,
  type SurfaceFinishId,
} from "../../materials/material-types";
import { AllenBoltAnnotations } from "./AllenBoltAnnotations";
import {
  computeAllenBoltSceneLayout,
  createAllenHeadGeometry,
  createAllenHelicalThreadGeometry,
  createAllenShankAndCoreGeometry,
  createAllenSocketRecessGeometry,
  DEFAULT_ALLEN_LENGTH_PREVIEW_RATIO,
} from "./allenBoltGeometry";

export interface AllenBoltModelProps {
  /** Catalogue Table 2 dimensional record (defaults to M8). */
  spec?: AllenBoltDimensionRecord;
  /** Illustrative dimensionless length preview ratio in [0, 1]. */
  lengthPreviewRatio?: number;
  /** Base material visual preset (independent of surface finish). */
  materialId?: MaterialGradeId;
  /** Surface finish visual preset (independent of base material). */
  finishId?: SurfaceFinishId;
  /** Toggle engineering leader lines and d, dk, k, s, t annotations. */
  showAnnotations?: boolean;
  /** Optional uniform visual scale in scene units. */
  scale?: number;
}

/**
 * Reusable procedural 3D Allen Bolt (Socket Head Cap Screw) model driven by
 * Catalogue Table 2 proportions (d, dk max, k max, s, t), shared material/finish
 * presets, and an illustrative length ratio. Disposes previous GPU BufferGeometries
 * and materials cleanly on change/unmount.
 */
export function AllenBoltModel({
  spec = getAllenBoltDimensionByDiameter(DEFAULT_ALLEN_BOLT_DIAMETER),
  lengthPreviewRatio = DEFAULT_ALLEN_LENGTH_PREVIEW_RATIO,
  materialId = DEFAULT_MATERIAL_ID,
  finishId = DEFAULT_FINISH_ID,
  showAnnotations = false,
  scale = 1,
}: AllenBoltModelProps) {
  const layout = useMemo(
    () => computeAllenBoltSceneLayout(spec, lengthPreviewRatio),
    [spec, lengthPreviewRatio]
  );

  const geometries = useMemo(() => {
    return {
      head: createAllenHeadGeometry(layout),
      socketRecess: createAllenSocketRecessGeometry(layout),
      shankAndCore: createAllenShankAndCoreGeometry(layout),
      helicalThread: createAllenHelicalThreadGeometry(layout),
    };
  }, [layout]);

  const materials = useMemo(
    () => createFastenerMaterialSet(materialId, finishId),
    [materialId, finishId]
  );

  useEffect(() => {
    return () => {
      geometries.head.dispose();
      geometries.socketRecess.dispose();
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
      {/* Cylindrical socket head outer shell, edge chamfers, top annulus & socket entry bevel */}
      <mesh
        geometry={geometries.head}
        material={materials.machinedSteel}
        castShadow
        receiveShadow
      />

      {/* Recessed internal hexagonal socket walls & conical floor (occluded interior steel) */}
      <mesh
        geometry={geometries.socketRecess}
        material={materials.recessSteel}
        receiveShadow
      />

      {/* Under-head concave fillet transition, cylindrical shank, minor core & chamfered tip */}
      <mesh
        geometry={geometries.shankAndCore}
        material={materials.machinedSteel}
        castShadow
        receiveShadow
      />

      {/* Illustrative continuous helical thread ridge */}
      <mesh
        geometry={geometries.helicalThread}
        material={materials.threadSteel}
        castShadow
        receiveShadow
      />

      {/* Optional engineering-drawing dimension callouts (d, dk, k, s, t) */}
      {showAnnotations && (
        <AllenBoltAnnotations spec={spec} layout={layout} />
      )}
    </group>
  );
}
