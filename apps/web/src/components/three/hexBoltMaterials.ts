import {
  createFastenerMaterialSet,
  DEFAULT_FINISH_ID,
  DEFAULT_MATERIAL_ID,
} from "./materials/material-presets";
import {
  type FastenerMaterialSet,
  type MaterialGradeId,
  type SurfaceFinishId,
} from "./materials/material-types";

export type HexBoltMaterials = FastenerMaterialSet;

/**
 * Delegates Hex Bolt material creation to the shared fastener material system.
 * Defaults to the approved brushed stainless-steel natural finish preset.
 */
export function createHexBoltMaterials(
  materialId: MaterialGradeId = DEFAULT_MATERIAL_ID,
  finishId: SurfaceFinishId = DEFAULT_FINISH_ID
): HexBoltMaterials {
  return createFastenerMaterialSet(materialId, finishId);
}
