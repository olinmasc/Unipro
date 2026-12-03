"use client";

import { useEffect, useMemo } from "react";
import {
  DEFAULT_CSK_BOLT_DIAMETER,
  getCskBoltDimensionByDiameter,
  type CskBoltDimensionRecord,
} from "@/data/csk-bolt-dimensions";
import {
  createFastenerMaterialSet,
  DEFAULT_FINISH_ID,
  DEFAULT_MATERIAL_ID,
} from "../../materials/material-presets";
import {
  type MaterialGradeId,
  type SurfaceFinishId,
} from "../../materials/material-types";
import { CskBoltAnnotations } from "./CskBoltAnnotations";
import {
  computeCskBoltSceneLayout,
  createCskHeadGeometry,
  createCskHelicalThreadGeometry,
  createCskShankAndCoreGeometry,
  createCskSocketRecessGeometry,
  DEFAULT_CSK_LENGTH_PREVIEW_RATIO,
} from "./cskBoltGeometry";

export interface CskBoltModelProps {
  /** Catalogue Page 5 Table 1 dimensional record (defaults to M8). */
  spec?: CskBoltDimensionRecord;
  /** Illustrative dimensionless length preview ratio in [0, 1]. */
  lengthPreviewRatio?: number;
  /** Base material visual preset (independent of surface finish). */
  materialId?: MaterialGradeId;
  /** Surface finish visual preset (independent of base material). */
  finishId?: SurfaceFinishId;
  /** Toggle engineering leader lines and d, P, dk, k, s, t annotations. */
  showAnnotations?: boolean;
  /** Optional uniform visual scale in scene units. */
  scale?: number;
}

/**
 * Reusable procedural 3D CSK Bolt (Countersunk Socket Head Screw) model driven
 * by Catalogue Page 5 Table 1 proportions (d, P, dk max, k max, s, t), shared
 * material/finish presets, and an illustrative length ratio. Disposes previous
 * GPU BufferGeometries and materials cleanly on change/unmount.
 */
export function CskBoltModel({
  spec = getCskBoltDimensionByDiameter(DEFAULT_CSK_BOLT_DIAMETER),
  lengthPreviewRatio = DEFAULT_CSK_LENGTH_PREVIEW_RATIO,
  materialId = DEFAULT_MATERIAL_ID,
  finishId = DEFAULT_FINISH_ID,
  showAnnotations = false,
  scale = 1,
}: CskBoltModelProps) {
  const layout = useMemo(
    () => computeCskBoltSceneLayout(spec, lengthPreviewRatio),
    [spec, lengthPreviewRatio]
  );

  const geometries = useMemo(() => {
    return {
      head: createCskHeadGeometry(layout),
      socketRecess: createCskSocketRecessGeometry(layout),
      shankAndCore: createCskShankAndCoreGeometry(layout),
      helicalThread: createCskHelicalThreadGeometry(layout),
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
      {/* Conical countersunk head, outer rim land, flat top face & socket entry bevel */}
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

      {/* Under-head transition, cylindrical shank, minor core & chamfered tip */}
      <mesh
        geometry={geometries.shankAndCore}
        material={materials.machinedSteel}
        castShadow
        receiveShadow
      />

      {/* Continuous helical thread ridge scaled by catalogue pitch P */}
      <mesh
        geometry={geometries.helicalThread}
        material={materials.threadSteel}
        castShadow
        receiveShadow
      />

      {/* Optional engineering-drawing dimension callouts (d, P, dk, k, s, t) */}
      {showAnnotations && <CskBoltAnnotations spec={spec} layout={layout} />}
    </group>
  );
}
