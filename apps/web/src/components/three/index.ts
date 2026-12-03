// Shared 3D Viewer Engine (Stage 5) + Cinematic Animation Engine
export {
  ProductViewer,
  type ProductViewerProps,
} from "./core/ProductViewer";
export {
  CinematicProductViewer,
  type CinematicProductViewerProps,
  type CinematicViewerHandle,
} from "./core/CinematicProductViewer";
export {
  ViewerCanvas,
  useViewerHydrated,
  useViewerReducedMotion,
  type ViewerCanvasProps,
} from "./core/ViewerCanvas";
export {
  CursorReactiveGroup,
  type CursorReactiveGroupProps,
} from "./core/CursorReactiveGroup";
export {
  IndustrialFluidField,
  type IndustrialFluidFieldProps,
} from "./effects/IndustrialFluidField";
export {
  ViewerControls,
  type ViewerControlsProps,
} from "./core/ViewerControls";
export {
  CameraController,
  applyKeyboardCameraNavigation,
  computePresetPosition,
  type CameraControllerProps,
  type CustomCameraPoseCommand,
  type LiveCameraDriveState,
} from "./core/CameraController";
export {
  ViewerLighting,
  type ViewerLightingProps,
} from "./core/ViewerLighting";
export {
  DEFAULT_CAMERA_CONFIG,
  type CameraCommand,
  type CameraConfig,
  type CameraPreset,
  type ProductConfiguration,
  type Vec3Tuple,
} from "./core/viewer-types";
export {
  clamp01,
  easeInOutCubic,
  easeInOutQuart,
  easeOutQuart,
  evaluateCinematicTimeline,
  evaluatePartTransform,
  getCinematicSequenceDuration,
} from "./animation/animation-math";
export type {
  AnimationPlaybackMode,
  CinematicCameraPose,
  CinematicCameraShot,
  CinematicRuntimeProps,
  CinematicShotId,
  EvaluatedCinematicFrame,
  EvaluatedPartTransform,
  ExplodeStateMode,
  ProductAnimationProfile,
  ProductPartDescriptor,
  ViewerThemeMode,
} from "./animation/animation-types";

// Shared Material & Surface Finish Presets
export {
  BASE_MATERIAL_PRESETS,
  DEFAULT_FINISH_ID,
  DEFAULT_MATERIAL_ID,
  SHOWCASE_FINISH_SWATCHES,
  SURFACE_FINISH_PRESETS,
  createFastenerMaterialSet,
  resolveMaterialTone,
} from "./materials/material-presets";
export type {
  BaseMaterialPreset,
  FastenerMaterialSet,
  MaterialGradeId,
  MaterialToneSpec,
  ShowcaseFinishSwatch,
  SurfaceFinishId,
  SurfaceFinishPreset,
  SurfacePatternKind,
} from "./materials/material-types";

// Product Registry (All 8 Phase 1 Families)
export {
  PRODUCT_REGISTRY,
  getAllRegisteredProducts,
  getCinematic3DProducts,
  getImplemented3DProducts,
  getRegisteredProduct,
} from "./registry/product-registry";
export type {
  CinematicProductModelProps,
  GeometryVerificationMode,
  ProductModelId,
  ProductModelRegistryEntry,
  RegisteredProductModelProps,
} from "./registry/product-types";

// Shared Engineering Annotations
export {
  AnnotationCalloutBadge,
  DimensionAnnotations,
  type AnnotationCalloutBadgeProps,
  type DimensionAnnotationItem,
  type DimensionAnnotationsProps,
} from "./annotations/DimensionAnnotations";

// Reference Hex Bolt Model & Backwards-Compatible Exports
export {
  HexBoltAnnotations,
  type HexBoltAnnotationsProps,
} from "./HexBoltAnnotations";
export {
  HexBoltModel,
  type HexBoltModelProps,
} from "./HexBoltModel";
export {
  HexBoltViewer,
  type HexBoltViewerProps,
} from "./HexBoltViewer";
export { HEX_BOLT_ANIMATION_PROFILE } from "./models/hex-bolt/hexBoltAnimationProfile";
export {
  HexBoltCinematicModel,
  type HexBoltCinematicModelProps,
} from "./models/hex-bolt/HexBoltCinematicModel";

// Stage 6.1 Allen Bolt Model Exports
export {
  AllenBoltAnnotations,
  type AllenBoltAnnotationsProps,
} from "./models/allen-bolt/AllenBoltAnnotations";
export {
  AllenBoltModel,
  type AllenBoltModelProps,
} from "./models/allen-bolt/AllenBoltModel";
export { ALLEN_BOLT_ANIMATION_PROFILE } from "./models/allen-bolt/allenBoltAnimationProfile";
export {
  AllenBoltCinematicModel,
  type AllenBoltCinematicModelProps,
} from "./models/allen-bolt/AllenBoltCinematicModel";
export { DEFAULT_ALLEN_LENGTH_PREVIEW_RATIO } from "./models/allen-bolt/allenBoltGeometry";

// Stage 6.2 CSK Bolt Model Exports
export {
  CskBoltAnnotations,
  type CskBoltAnnotationsProps,
} from "./models/csk-bolt/CskBoltAnnotations";
export {
  CskBoltModel,
  type CskBoltModelProps,
} from "./models/csk-bolt/CskBoltModel";
export { CSK_BOLT_ANIMATION_PROFILE } from "./models/csk-bolt/cskBoltAnimationProfile";
export {
  CskBoltCinematicModel,
  type CskBoltCinematicModelProps,
} from "./models/csk-bolt/CskBoltCinematicModel";
export { DEFAULT_CSK_LENGTH_PREVIEW_RATIO } from "./models/csk-bolt/cskBoltGeometry";

// Stage B–D Complete Phase 1 Product Models & Animation Profiles
export { BUTTON_HEAD_ANIMATION_PROFILE } from "./models/button-head/buttonHeadAnimationProfile";
export { DEFAULT_BUTTON_HEAD_LENGTH_PREVIEW_RATIO } from "./models/button-head/buttonHeadGeometry";
export {
  ButtonHeadModel,
  type ButtonHeadModelProps,
} from "./models/button-head/ButtonHeadModel";
export { GRUB_SCREW_ANIMATION_PROFILE } from "./models/grub-screw/grubScrewAnimationProfile";
export {
  GrubScrewModel,
  type GrubScrewModelProps,
} from "./models/grub-screw/GrubScrewModel";
export { HEX_NUT_ANIMATION_PROFILE } from "./models/hex-nut/hexNutAnimationProfile";
export {
  HexNutModel,
  type HexNutModelProps,
} from "./models/hex-nut/HexNutModel";
export { WASHER_ANIMATION_PROFILE } from "./models/washer/washerAnimationProfile";
export {
  WasherModel,
  type WasherModelProps,
} from "./models/washer/WasherModel";
export { STUD_ANIMATION_PROFILE } from "./models/stud/studAnimationProfile";
export {
  StudModel,
  type StudModelProps,
} from "./models/stud/StudModel";
