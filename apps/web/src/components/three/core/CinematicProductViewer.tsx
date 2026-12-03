"use client";

import {
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useFrame, useThree } from "@react-three/fiber";
import {
  Layers,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Ruler,
} from "lucide-react";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { cn } from "@/lib/cn";
import {
  playConfigLatch,
  playMechanicalClick,
  playServoSwoosh,
} from "@/lib/sound";
import { evaluateCinematicTimeline } from "../animation/animation-math";
import {
  type CinematicRuntimeProps,
  type ExplodeStateMode,
  type ProductAnimationProfile,
} from "../animation/animation-types";
import { getRegisteredProduct } from "../registry/product-registry";
import { type ProductModelId } from "../registry/product-types";
import {
  applyKeyboardCameraNavigation,
  CameraController,
  type CustomCameraPoseCommand,
  type LiveCameraDriveState,
} from "./CameraController";
import {
  type CameraCommand,
  type CameraPreset,
  type ProductConfiguration,
} from "./viewer-types";
import { CursorReactiveGroup } from "./CursorReactiveGroup";
import { ViewerCanvas, useViewerReducedMotion } from "./ViewerCanvas";
import { ViewerLighting } from "./ViewerLighting";

interface CinematicTimelineDriverProps {
  profile: ProductAnimationProfile;
  explodeTarget: number;
  isPlayingSequence: boolean;
  prefersReducedMotion: boolean;
  userCameraOverriddenRef: React.RefObject<boolean>;
  explodeProgressRef: React.MutableRefObject<number>;
  sequenceElapsedRef: React.MutableRefObject<number>;
  liveCameraDriveRef: React.MutableRefObject<LiveCameraDriveState>;
  onPhaseChange: (phaseLabel: string, explodeMode: ExplodeStateMode) => void;
  onSequenceHighlightChange: (partId: string | null) => void;
  onTransitionSettled: () => void;
  /** Bumped whenever any external control changes to wake frameloop="demand". */
  wakeToken: number;
}

/**
 * Deterministic R3F animation clock driving smooth explode/assemble transitions
 * and the 5-beat commercial choreography. Calls `invalidate()` strictly while
 * motion is active so idle scenes consume 0 GPU frames/sec.
 */
function CinematicTimelineDriver({
  profile,
  explodeTarget,
  isPlayingSequence,
  prefersReducedMotion,
  userCameraOverriddenRef,
  explodeProgressRef,
  sequenceElapsedRef,
  liveCameraDriveRef,
  onPhaseChange,
  onSequenceHighlightChange,
  onTransitionSettled,
  wakeToken,
}: CinematicTimelineDriverProps) {
  const invalidate = useThree((state) => state.invalidate);
  const lastPhaseRef = useRef<string>("");
  const lastModeRef = useRef<ExplodeStateMode>("assembled");
  const lastSeqPartRef = useRef<string | null>(null);
  const wasMovingRef = useRef<boolean>(false);

  useEffect(() => {
    invalidate();
  }, [explodeTarget, isPlayingSequence, wakeToken, invalidate]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.08);

    // 1. Automated commercial sequence playback
    if (isPlayingSequence && !prefersReducedMotion) {
      wasMovingRef.current = true;
      sequenceElapsedRef.current += delta;
      const frame = evaluateCinematicTimeline(
        sequenceElapsedRef.current,
        profile
      );
      explodeProgressRef.current = frame.explodeProgress;

      if (!userCameraOverriddenRef.current) {
        liveCameraDriveRef.current.active = true;
        liveCameraDriveRef.current.position = frame.cameraPosition;
        liveCameraDriveRef.current.target = frame.cameraTarget;
      } else {
        liveCameraDriveRef.current.active = false;
      }

      const mode: ExplodeStateMode =
        frame.explodeProgress >= 0.5 ? "exploded" : "assembled";
      if (
        frame.phaseLabel !== lastPhaseRef.current ||
        mode !== lastModeRef.current
      ) {
        lastPhaseRef.current = frame.phaseLabel;
        lastModeRef.current = mode;
        onPhaseChange(frame.phaseLabel, mode);
      }

      if (frame.suggestedFocusPartId !== lastSeqPartRef.current) {
        lastSeqPartRef.current = frame.suggestedFocusPartId;
        onSequenceHighlightChange(frame.suggestedFocusPartId);
      }

      invalidate();
      return;
    }

    // Sequence paused or idle — disable continuous camera drive
    liveCameraDriveRef.current.active = false;

    // 2. Manual EXPLODE / ASSEMBLE transition
    const current = explodeProgressRef.current;
    const diff = explodeTarget - current;

    if (Math.abs(diff) <= 0.0008) {
      if (current !== explodeTarget || wasMovingRef.current) {
        explodeProgressRef.current = explodeTarget;
        wasMovingRef.current = false;
        onTransitionSettled();
        invalidate();
      }
      return;
    }

    if (prefersReducedMotion) {
      explodeProgressRef.current = explodeTarget;
      wasMovingRef.current = false;
      onTransitionSettled();
      invalidate();
      return;
    }

    // Deliberate, luxury-paced mechanical speed (~1.45s full travel)
    wasMovingRef.current = true;
    const speed = 1 / 1.45;
    const step = Math.sign(diff) * Math.min(Math.abs(diff), delta * speed);
    explodeProgressRef.current = current + step;
    invalidate();
  });

  return null;
}

export interface CinematicViewerHandle {
  startPlayback: () => void;
  explode: () => void;
  assemble: () => void;
  focusPart: (partId: string | null) => void;
}

export interface CinematicProductViewerProps {
  productId: ProductModelId;
  configuration?: Partial<Omit<ProductConfiguration, "productId">>;
  onToggleAnnotations?: () => void;
  /** Optional callback when user inspects/clicks a specific anatomical zone. */
  onSelectPart?: (partId: string | null) => void;
  /** Optional imperative handle allowing Hero actions to trigger playback or explode cleanly. */
  viewerHandleRef?: React.RefObject<CinematicViewerHandle | null>;
  /** Optional dark-stage toolbar rendered cleanly inside the studio control deck. */
  stageFooter?: ReactNode;
  className?: string;
}

/**
 * Reusable Cinematic Dark-Studio 3D Product Viewer extending the Stage 5
 * ProductViewer architecture with exploded-view choreography, macro camera
 * transitions, interactive component inspection, on-demand rendering, and
 * viewport lazy-loading.
 */
export function CinematicProductViewer({
  productId,
  configuration,
  onToggleAnnotations,
  onSelectPart,
  viewerHandleRef,
  stageFooter,
  className,
}: CinematicProductViewerProps) {
  const entry = getRegisteredProduct(productId);
  const profile = entry.animationProfile ?? null;
  const CinematicModel = entry.CinematicModelComponent ?? null;
  const prefersReducedMotion = useViewerReducedMotion();

  const cameraConfig = useMemo(
    () => ({
      ...entry.camera,
      // Slightly closer minimum zoom for crisp macro inspection
      minDistance: Math.min(entry.camera.minDistance, 1.45),
      maxDistance: Math.max(entry.camera.maxDistance, 12.0),
    }),
    [entry.camera]
  );

  const supportsAnnotations = entry.availableAnnotations.length > 0;
  const [internalAnnotations, setInternalAnnotations] = useState(true);
  const annotationsVisible = supportsAnnotations
    ? (configuration?.showAnnotations ?? internalAnnotations)
    : false;

  const [explodeMode, setExplodeMode] = useState<ExplodeStateMode>("assembled");
  const [explodeTarget, setExplodeTarget] = useState<number>(0);
  const [isPlayingSequence, setIsPlayingSequence] = useState<boolean>(false);
  const [phaseLabel, setPhaseLabel] = useState<string>("Assembled View");
  const [focusedPartId, setFocusedPartId] = useState<string | null>(null);
  const [sequenceHighlightPartId, setSequenceHighlightPartId] = useState<
    string | null
  >(null);
  const [hoveredPartId, setHoveredPartId] = useState<string | null>(null);
  const [wakeToken, setWakeToken] = useState<number>(0);
  const [shadowBakeVersion, setShadowBakeVersion] = useState<number>(0);

  const [presetCommand, setPresetCommand] = useState<CameraCommand>({
    preset: cameraConfig.initialPreset,
    requestId: 0,
  });
  const [customPoseCommand, setCustomPoseCommand] =
    useState<CustomCameraPoseCommand | null>(null);

  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const explodeProgressRef = useRef<number>(0);
  const sequenceElapsedRef = useRef<number>(0);
  const userCameraOverriddenRef = useRef<boolean>(false);
  const liveCameraDriveRef = useRef<LiveCameraDriveState>({
    active: false,
    position: profile?.heroShot.position ?? cameraConfig.initialPosition,
    target: profile?.heroShot.target ?? [0, 0, 0],
  });

  const bumpWake = useCallback(() => {
    setWakeToken((prev) => prev + 1);
  }, []);

  const requestCustomPose = useCallback(
    (position: [number, number, number], target: [number, number, number]) => {
      userCameraOverriddenRef.current = false;
      liveCameraDriveRef.current.active = false;
      setCustomPoseCommand((prev) => ({
        position,
        target,
        requestId: (prev?.requestId ?? 0) + 1,
      }));
      bumpWake();
    },
    [bumpWake]
  );

  const handleToggleAnnotations = useCallback(() => {
    if (!supportsAnnotations) return;
    playMechanicalClick();
    if (onToggleAnnotations) {
      onToggleAnnotations();
    } else {
      setInternalAnnotations((prev) => !prev);
    }
    bumpWake();
  }, [bumpWake, onToggleAnnotations, supportsAnnotations]);

  const handleExplode = useCallback(() => {
    playServoSwoosh("explode");
    setIsPlayingSequence(false);
    sequenceElapsedRef.current = 0;
    setSequenceHighlightPartId(null);
    setExplodeMode("exploded");
    setExplodeTarget(1);
    setPhaseLabel("Exploded Sectional View");
    if (profile) {
      requestCustomPose(
        profile.explodedShot.position,
        profile.explodedShot.target
      );
    } else {
      bumpWake();
    }
  }, [bumpWake, profile, requestCustomPose]);

  const handleAssemble = useCallback(() => {
    playServoSwoosh("assemble");
    setIsPlayingSequence(false);
    sequenceElapsedRef.current = 0;
    setSequenceHighlightPartId(null);
    setFocusedPartId(null);
    onSelectPart?.(null);
    setExplodeMode("assembled");
    setExplodeTarget(0);
    setPhaseLabel("Assembled View");
    if (profile) {
      requestCustomPose(profile.heroShot.position, profile.heroShot.target);
    } else {
      bumpWake();
    }
  }, [bumpWake, onSelectPart, profile, requestCustomPose]);

  const handleTogglePlay = useCallback(() => {
    if (!profile || prefersReducedMotion) return;
    setIsPlayingSequence((prev) => {
      const next = !prev;
      if (next) {
        userCameraOverriddenRef.current = false;
        setFocusedPartId(null);
        onSelectPart?.(null);
        if (sequenceElapsedRef.current < 0.05) {
          setPhaseLabel("Sectional Separation");
        }
      } else {
        liveCameraDriveRef.current.active = false;
        setSequenceHighlightPartId(null);
        const currentProgress = explodeProgressRef.current;
        setExplodeTarget(currentProgress >= 0.5 ? 1 : 0);
        setExplodeMode(currentProgress >= 0.5 ? "exploded" : "assembled");
        setPhaseLabel("Paused · Interactive Orbit");
      }
      return next;
    });
    bumpWake();
  }, [bumpWake, onSelectPart, prefersReducedMotion, profile]);

  const handleStartPlayback = useCallback(() => {
    if (!profile) return;
    if (prefersReducedMotion) {
      handleExplode();
      return;
    }
    userCameraOverriddenRef.current = false;
    sequenceElapsedRef.current = 0;
    setFocusedPartId(null);
    onSelectPart?.(null);
    setPhaseLabel("Sectional Separation");
    setIsPlayingSequence(true);
    bumpWake();
  }, [bumpWake, handleExplode, onSelectPart, prefersReducedMotion, profile]);

  const handleResetView = useCallback(() => {
    playMechanicalClick();
    setIsPlayingSequence(false);
    setSequenceHighlightPartId(null);
    setFocusedPartId(null);
    onSelectPart?.(null);
    userCameraOverriddenRef.current = false;
    liveCameraDriveRef.current.active = false;
    if (profile) {
      const pose =
        explodeTarget >= 0.5 ? profile.explodedShot : profile.heroShot;
      requestCustomPose(pose.position, pose.target);
      setPhaseLabel(
        explodeTarget >= 0.5 ? "Exploded Sectional View" : "Assembled View"
      );
    } else {
      setPresetCommand((prev) => ({
        preset: cameraConfig.initialPreset,
        requestId: prev.requestId + 1,
      }));
      bumpWake();
    }
  }, [
    bumpWake,
    cameraConfig.initialPreset,
    explodeTarget,
    onSelectPart,
    profile,
    requestCustomPose,
  ]);

  const handleSelectPart = useCallback(
    (partId: string | null) => {
      playConfigLatch();
      setIsPlayingSequence(false);
      setSequenceHighlightPartId(null);
      const nextId = partId === focusedPartId ? null : partId;
      setFocusedPartId(nextId);
      onSelectPart?.(nextId);

      if (!profile) {
        bumpWake();
        return;
      }

      if (!nextId) {
        const pose =
          explodeTarget >= 0.5 ? profile.explodedShot : profile.heroShot;
        requestCustomPose(pose.position, pose.target);
        setPhaseLabel(
          explodeTarget >= 0.5 ? "Exploded Sectional View" : "Assembled View"
        );
        return;
      }

      const partIndex = profile.parts.findIndex((item) => item.id === nextId);
      const part = partIndex >= 0 ? profile.parts[partIndex] : null;
      if (part) {
        // Automatically open exploded view if currently assembled so the zone separates cleanly
        if (explodeTarget < 0.5 && profile.supportsExplodedView) {
          setExplodeTarget(1);
          setExplodeMode("exploded");
        }
        setPhaseLabel(`Macro · ${part.label}`);
        requestCustomPose(part.macroShot.position, part.macroShot.target);
      }
    },
    [bumpWake, explodeTarget, focusedPartId, onSelectPart, profile, requestCustomPose]
  );

  useEffect(() => {
    if (!viewerHandleRef) return;
    viewerHandleRef.current = {
      startPlayback: handleStartPlayback,
      explode: handleExplode,
      assemble: handleAssemble,
      focusPart: handleSelectPart,
    };
    return () => {
      viewerHandleRef.current = null;
    };
  }, [
    handleAssemble,
    handleExplode,
    handleSelectPart,
    handleStartPlayback,
    viewerHandleRef,
  ]);

  const handleUserInteractionStart = useCallback(() => {
    userCameraOverriddenRef.current = true;
    liveCameraDriveRef.current.active = false;
    setPhaseLabel((prev) =>
      prev.startsWith("Interactive") ? prev : "Interactive Inspection"
    );
  }, []);

  const handleApplyPreset = useCallback(
    (preset: CameraPreset) => {
      setIsPlayingSequence(false);
      setSequenceHighlightPartId(null);
      userCameraOverriddenRef.current = false;
      liveCameraDriveRef.current.active = false;
      setPresetCommand((prev) => ({
        preset,
        requestId: prev.requestId + 1,
      }));
      bumpWake();
    },
    [bumpWake]
  );

  const handleKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLDivElement>) => {
      if (event.key === " ") {
        event.preventDefault();
        handleTogglePlay();
        return;
      }
      const handled = applyKeyboardCameraNavigation(
        event.key,
        controlsRef.current,
        cameraConfig,
        {
          applyPreset: handleApplyPreset,
          reset: handleResetView,
          markCustomView: handleUserInteractionStart,
        }
      );
      if (handled) {
        event.preventDefault();
        bumpWake();
      }
    },
    [
      bumpWake,
      cameraConfig,
      handleApplyPreset,
      handleResetView,
      handleTogglePlay,
      handleUserInteractionStart,
    ]
  );

  const handlePhaseChange = useCallback(
    (nextLabel: string, nextMode: ExplodeStateMode) => {
      setPhaseLabel(nextLabel);
      setExplodeMode(nextMode);
    },
    []
  );

  const activeHighlightPartId = isPlayingSequence
    ? sequenceHighlightPartId
    : focusedPartId;

  const resolvedConfig = useMemo<ProductConfiguration>(
    () => ({
      productId,
      diameter: configuration?.diameter ?? entry.defaultDiameter,
      materialId: configuration?.materialId ?? entry.defaultMaterialId,
      finishId: configuration?.finishId ?? entry.defaultFinishId,
      dimensions: configuration?.dimensions,
      lengthPreviewRatio: configuration?.lengthPreviewRatio,
      variant: configuration?.variant,
      showAnnotations: annotationsVisible,
    }),
    [
      annotationsVisible,
      configuration?.diameter,
      configuration?.dimensions,
      configuration?.finishId,
      configuration?.lengthPreviewRatio,
      configuration?.materialId,
      configuration?.variant,
      entry.defaultDiameter,
      entry.defaultFinishId,
      entry.defaultMaterialId,
      productId,
    ]
  );

  const cinematicRuntime = useMemo<CinematicRuntimeProps>(
    () => ({
      explodeProgressRef,
      focusedPartId: activeHighlightPartId,
      hoveredPartId,
      onSelectPart: handleSelectPart,
      onHoverPart: (partId) => {
        setHoveredPartId(partId);
        bumpWake();
      },
      theme: "cinematic-dark",
    }),
    [activeHighlightPartId, bumpWake, handleSelectPart, hoveredPartId]
  );

  const handleTransitionSettled = useCallback(() => {
    setShadowBakeVersion((prev) => prev + 1);
  }, []);

  const shadowKey = `${entry.getShadowKey(resolvedConfig)}-${shadowBakeVersion}`;

  const headerTitle = resolvedConfig.diameter
    ? `Cinematic 3D · ${resolvedConfig.diameter} ${entry.viewerTitle}`
    : `Cinematic 3D · ${entry.viewerTitle}`;

  const ariaLabel = `Interactive cinematic 3D ${entry.name.toLowerCase()} showcase. Use Explode, Assemble, Play or Pause controls, click individual zones for macro close-up, drag to orbit, scroll to zoom, or press Space to play and R to reset view.`;

  const activePart = useMemo(
    () =>
      profile?.parts.find((item) => item.id === activeHighlightPartId) ?? null,
    [activeHighlightPartId, profile]
  );

  return (
    <div
      className={cn(
        "flex flex-col border border-charcoal bg-[#161716] rounded-[2px] overflow-hidden text-ink-on-dark",
        className
      )}
    >
      {/* Top Technical Studio Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2D2F2B] bg-[#141514] px-4 py-2.5">
        <div className="inline-flex items-center gap-2">
          <span className="h-2 w-2 bg-orange shrink-0" aria-hidden="true" />
          <span className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-[#F5F3EE] tabular-nums">
            {headerTitle}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-orange-on-dark">
            {phaseLabel}
          </span>
          <span className="hidden sm:inline font-body text-[0.75rem] font-medium uppercase tracking-[0.04em] text-[#A8AAA5]">
            {entry.disclaimerLabel}
          </span>
        </div>
      </div>

      {/* Dark Cinematic WebGL Stage */}
      {entry.modelImplemented && CinematicModel && profile ? (
        <>
          <ViewerCanvas
            cameraConfig={cameraConfig}
            ariaLabel={ariaLabel}
            onKeyDown={handleKeyDown}
            theme="cinematic-dark"
            frameloop="demand"
            lazyMount
            className="h-[360px] sm:h-[440px] lg:h-[520px]"
            overlay={
              <div className="pointer-events-none absolute inset-x-4 bottom-3 flex flex-wrap items-end justify-between gap-2">
                <div className="inline-flex items-center gap-2 border border-[#2D2F2B] bg-[#121312]/90 px-2.5 py-1 rounded-[2px]">
                  <span
                    className={cn(
                      "h-1.5 w-1.5 rounded-full shrink-0",
                      isPlayingSequence ? "bg-orange" : "bg-[#A8AAA5]"
                    )}
                    aria-hidden="true"
                  />
                  <span className="font-body text-[0.75rem] font-medium text-[#D8D7D2]">
                    {isPlayingSequence
                      ? "Choreographed Showcase · Drag anytime to inspect"
                      : "Click any zone for macro close-up · Drag to orbit"}
                  </span>
                </div>
                {prefersReducedMotion && (
                  <span className="border border-[#2D2F2B] bg-[#121312]/90 px-2.5 py-1 rounded-[2px] font-body text-[0.75rem] text-[#C8C9C3]">
                    Reduced motion active · Instant transitions
                  </span>
                )}
              </div>
            }
          >
            <ViewerLighting
              theme="cinematic-dark"
              shadowKey={shadowKey}
              shadowY={cameraConfig.shadowY}
            />
            <CinematicTimelineDriver
              profile={profile}
              explodeTarget={explodeTarget}
              isPlayingSequence={isPlayingSequence}
              prefersReducedMotion={prefersReducedMotion}
              userCameraOverriddenRef={userCameraOverriddenRef}
              explodeProgressRef={explodeProgressRef}
              sequenceElapsedRef={sequenceElapsedRef}
              liveCameraDriveRef={liveCameraDriveRef}
              onPhaseChange={handlePhaseChange}
              onSequenceHighlightChange={setSequenceHighlightPartId}
              onTransitionSettled={handleTransitionSettled}
              wakeToken={wakeToken}
            />
            <CursorReactiveGroup maxPitch={0.065} maxYaw={0.11}>
              <CinematicModel
                configuration={resolvedConfig}
                cinematic={cinematicRuntime}
              />
            </CursorReactiveGroup>
            <CameraController
              key={`${productId}-cinematic`}
              cameraConfig={cameraConfig}
              command={presetCommand}
              customPoseCommand={customPoseCommand}
              liveCameraDriveRef={liveCameraDriveRef}
              prefersReducedMotion={prefersReducedMotion}
              controlsRef={controlsRef}
              onUserInteractionStart={handleUserInteractionStart}
            />
          </ViewerCanvas>

          {/* Primary Cinematic Control Bar: EXPLODE · ASSEMBLE · PLAY/PAUSE · RESET VIEW · DIMENSIONS */}
          <div className="border-t border-[#2D2F2B] bg-[#181918] px-4 py-3 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div
                role="group"
                aria-label="Exploded view and playback controls"
                className="flex flex-wrap items-center gap-1.5"
              >
                <button
                  type="button"
                  aria-pressed={explodeMode === "exploded" && !isPlayingSequence}
                  onClick={handleExplode}
                  className={cn(
                    "inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 px-3 rounded-[2px] border font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                    explodeMode === "exploded" && !isPlayingSequence
                      ? "border-orange bg-[#242522] text-[#F5F3EE]"
                      : "border-[#383A35] bg-[#141514] text-[#D8D7D2] hover:border-[#A8AAA5] hover:text-[#FFFFFF]"
                  )}
                >
                  <Layers
                    className="h-3.5 w-3.5 shrink-0 text-orange"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                  <span>Explode</span>
                </button>

                <button
                  type="button"
                  aria-pressed={explodeMode === "assembled" && !isPlayingSequence}
                  onClick={handleAssemble}
                  className={cn(
                    "inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 px-3 rounded-[2px] border font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                    explodeMode === "assembled" && !isPlayingSequence
                      ? "border-orange bg-[#242522] text-[#F5F3EE]"
                      : "border-[#383A35] bg-[#141514] text-[#D8D7D2] hover:border-[#A8AAA5] hover:text-[#FFFFFF]"
                  )}
                >
                  <Minimize2
                    className="h-3.5 w-3.5 shrink-0"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                  <span>Assemble</span>
                </button>

                <button
                  type="button"
                  disabled={prefersReducedMotion}
                  aria-pressed={isPlayingSequence}
                  onClick={handleTogglePlay}
                  className={cn(
                    "inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 px-3.5 rounded-[2px] border font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] unipro-press transition-[background-color,border-color,color,transform] duration-150 focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                    prefersReducedMotion
                      ? "border-[#2D2F2B] bg-[#141514] text-[#8E908A] cursor-not-allowed"
                      : isPlayingSequence
                        ? "border-orange bg-orange text-charcoal cursor-pointer"
                        : "border-[#575953] bg-[#242522] text-[#F5F3EE] hover:border-orange cursor-pointer"
                  )}
                >
                  {isPlayingSequence ? (
                    <Pause
                      className="h-3.5 w-3.5 shrink-0"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  ) : (
                    <Play
                      className="h-3.5 w-3.5 shrink-0"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  )}
                  <span>{isPlayingSequence ? "Pause" : "Play"}</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetView}
                  className="inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 px-3 rounded-[2px] border border-[#383A35] bg-[#141514] font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-[#D8D7D2] unipro-press transition-[background-color,border-color,color,transform] duration-150 hover:border-[#A8AAA5] hover:text-[#FFFFFF] cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2"
                >
                  <RotateCcw
                    className="h-3.5 w-3.5 shrink-0"
                    strokeWidth={1.7}
                    aria-hidden="true"
                  />
                  <span>Reset View</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {supportsAnnotations && (
                  <button
                    type="button"
                    aria-pressed={annotationsVisible}
                    onClick={handleToggleAnnotations}
                    className={cn(
                      "inline-flex min-h-[44px] sm:min-h-[38px] items-center gap-1.5 px-3 rounded-[2px] border font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                      annotationsVisible
                        ? "border-orange bg-[#242522] text-[#F5F3EE]"
                        : "border-[#383A35] bg-[#141514] text-[#D8D7D2] hover:border-[#A8AAA5] hover:text-[#FFFFFF]"
                    )}
                  >
                    <Ruler
                      className={cn(
                        "h-3.5 w-3.5 shrink-0",
                        annotationsVisible ? "text-orange" : "text-[#A8AAA5]"
                      )}
                      strokeWidth={1.7}
                      aria-hidden="true"
                    />
                    <span>Dimensions {annotationsVisible ? "On" : "Off"}</span>
                  </button>
                )}
              </div>
            </div>

            {/* Component & Macro Camera Focus Strip */}
            <div className="border-t border-[#2A2C28] pt-3 space-y-2.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="mr-1 font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-[#C8C9C3]">
                  Macro Focus:
                </span>
                <button
                  type="button"
                  aria-pressed={activeHighlightPartId === null}
                  onClick={() => handleSelectPart(null)}
                  className={cn(
                    "inline-flex min-h-[38px] items-center px-2.5 rounded-[2px] border font-body text-[0.75rem] font-medium unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                    activeHighlightPartId === null
                      ? "border-[#A8AAA5] bg-[#242522] text-[#F5F3EE]"
                      : "border-[#2D2F2B] bg-transparent text-[#C8C9C3] hover:border-[#575953] hover:text-[#F5F3EE]"
                  )}
                >
                  Full Product
                </button>
                {profile.parts.map((part) => {
                  const isFocused = activeHighlightPartId === part.id;
                  return (
                    <button
                      key={part.id}
                      type="button"
                      aria-pressed={isFocused}
                      onClick={() => handleSelectPart(part.id)}
                      className={cn(
                        "inline-flex min-h-[38px] items-center gap-1.5 px-2.5 rounded-[2px] border font-body text-[0.75rem] font-medium unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                        isFocused
                          ? "border-orange bg-[#242522] text-[#F5F3EE]"
                          : "border-[#2D2F2B] bg-transparent text-[#C8C9C3] hover:border-[#575953] hover:text-[#F5F3EE]"
                      )}
                    >
                      {isFocused && (
                        <span
                          className="h-1.5 w-1.5 rounded-full bg-orange shrink-0"
                          aria-hidden="true"
                        />
                      )}
                      <span>{part.label}</span>
                    </button>
                  );
                })}
              </div>

              {activePart ? (
                <p className="border-l-2 border-orange pl-2.5 font-body text-[0.75rem] leading-5 text-[#D8D7D2]">
                  <strong className="font-semibold text-[#F5F3EE]">
                    {activePart.label}:
                  </strong>{" "}
                  {activePart.summary}
                </p>
              ) : (
                <p className="font-body text-[0.75rem] leading-5 text-[#C8C9C3]">
                  {profile.anatomyNote}
                </p>
              )}
            </div>

            {stageFooter && (
              <div className="border-t border-[#2A2C28] pt-3">{stageFooter}</div>
            )}
          </div>
        </>
      ) : (
        <div className="flex h-[360px] w-full flex-col items-center justify-center gap-2 bg-[#0E0F10] px-6 text-center">
          <span className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-[#F5F3EE]">
            {entry.name} · Cinematic Showcase Pending
          </span>
          <p className="max-w-md font-body text-[0.8125rem] leading-5 text-[#A8AAA5]">
            {entry.verificationStatus}
          </p>
        </div>
      )}
    </div>
  );
}
