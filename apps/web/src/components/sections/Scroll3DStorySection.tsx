"use client";

import { type RefObject, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useThree } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  CameraController,
  CursorReactiveGroup,
  type CustomCameraPoseCommand,
  HexBoltCinematicModel,
  HEX_BOLT_ANIMATION_PROFILE,
  type LiveCameraDriveState,
  ViewerCanvas,
  ViewerLighting,
  useViewerReducedMotion,
} from "@/components/three";
import { type CinematicRuntimeProps } from "@/components/three/animation/animation-types";
import { clamp01, lerpScalar, lerpVec3 } from "@/components/three/animation/animation-math";
import { type CameraConfig, type Vec3Tuple } from "@/components/three/core/viewer-types";
import { ButtonLink, Container, Eyebrow, Heading, Text } from "@/components/ui";
import {
  formatAcrossFlatsMm,
  formatHeadHeightMm,
  formatPitchMm,
  getHexBoltDimensionByDiameter,
  type HexBoltDiameterLabel,
} from "@/data/hex-bolt-dimensions";
import { cn } from "@/lib/cn";
import { playConfigLatch } from "@/lib/sound";

const STORY_DIAMETERS: readonly HexBoltDiameterLabel[] = ["M6", "M8", "M12"];

const STORY_CAMERA_CONFIG: CameraConfig = {
  fov: 38,
  minDistance: 1.5,
  maxDistance: 12,
  initialPreset: "isometric",
  initialPosition: HEX_BOLT_ANIMATION_PROFILE.heroShot.position,
  baseDistance: 6.2,
  shadowY: -1.0,
  presetDirections: {
    front: [0.35, 0.25, 1],
    side: [1, 0.18, 0.1],
    isometric: [4.2, 2.4, 4.05],
  },
};

interface StoryBeat {
  id: string;
  partId: string | null;
  index: string;
  label: string;
  title: string;
  description: string;
  explodeStart: number;
  explodeEnd: number;
  cameraPosition: Vec3Tuple;
  cameraTarget: Vec3Tuple;
  showAnnotations: boolean;
}

const STORY_BEATS: readonly StoryBeat[] = [
  {
    id: "head",
    partId: "head",
    index: "01",
    label: "HEXAGONAL HEAD",
    title: "Cold-Forged Six-Flat Wrenching Geometry",
    description:
      "Multi-stage cold forging upsets the hexagonal head profile in closed dies to hold consistent across-flats (s) and head height (k) proportions without machining away grain flow.",
    explodeStart: 0.0,
    explodeEnd: 0.25,
    cameraPosition: HEX_BOLT_ANIMATION_PROFILE.parts[0].macroShot.position,
    cameraTarget: HEX_BOLT_ANIMATION_PROFILE.parts[0].macroShot.target,
    showAnnotations: true,
  },
  {
    id: "shank",
    partId: "shank",
    index: "02",
    label: "SHANK & FILLET",
    title: "Washer Bearing Face & Stress-Relief Fillet",
    description:
      "The under-head concave fillet transitions bending load from the head into the cold-worked cylindrical shank, maintaining concentric bearing seating against mating joints.",
    explodeStart: 0.25,
    explodeEnd: 0.56,
    cameraPosition: HEX_BOLT_ANIMATION_PROFILE.parts[1].macroShot.position,
    cameraTarget: HEX_BOLT_ANIMATION_PROFILE.parts[1].macroShot.target,
    showAnnotations: true,
  },
  {
    id: "thread",
    partId: "thread",
    index: "03",
    label: "60° HELICAL THREAD",
    title: "High-Speed Rolled Metric Thread Pitch",
    description:
      "External threads are cold-rolled rather than cut, compressing grain structure along root fillets across metric standard/fine, BSW, UNC/UNF, and specialized industrial forms.",
    explodeStart: 0.56,
    explodeEnd: 0.84,
    cameraPosition: HEX_BOLT_ANIMATION_PROFILE.parts[2].macroShot.position,
    cameraTarget: HEX_BOLT_ANIMATION_PROFILE.parts[2].macroShot.target,
    showAnnotations: true,
  },
  {
    id: "exploded",
    partId: null,
    index: "04",
    label: "FULL SECTIONAL VIEW",
    title: "Coaxial Sectional Separation (M3 – M16)",
    description:
      "Although cold-forged as a single solid fastener, viewing each anatomical zone coaxially exposes how head flats, shank diameter, pitch, and lead-in chamfer align under clamp load.",
    explodeStart: 0.84,
    explodeEnd: 1.0,
    cameraPosition: HEX_BOLT_ANIMATION_PROFILE.explodedShot.position,
    cameraTarget: HEX_BOLT_ANIMATION_PROFILE.explodedShot.target,
    showAnnotations: true,
  },
];

function StorySceneWake({
  invalidateRef,
}: {
  invalidateRef: RefObject<(() => void) | null>;
}) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    invalidateRef.current = invalidate;
    invalidate();
    return () => {
      if (invalidateRef.current === invalidate) {
        invalidateRef.current = null;
      }
    };
  }, [invalidate, invalidateRef]);
  return null;
}

/**
 * Step 3 #9 — Scroll-Based 3D Product Storytelling (GSAP ScrollTrigger + Three.js).
 * Reuses existing HexBoltCinematicModel, DimensionAnnotations, ViewerCanvas, and CameraController.
 * Pinned choreography activates strictly on desktop fine-scroll viewports with motion allowed;
 * mobile/tablet and prefers-reduced-motion use instant chapter selection with zero trapping.
 */
export function Scroll3DStorySection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const pinTargetRef = useRef<HTMLDivElement | null>(null);

  const [diameter, setDiameter] = useState<HexBoltDiameterLabel>("M8");
  const [activeBeatIndex, setActiveBeatIndex] = useState(0);
  const [focusedPartId, setFocusedPartId] = useState<string | null>("head");
  const [hoveredPartId, setHoveredPartId] = useState<string | null>(null);
  const [customPoseCommand, setCustomPoseCommand] =
    useState<CustomCameraPoseCommand | null>(null);

  const prefersReducedMotion = useViewerReducedMotion();
  const explodeProgressRef = useRef<number>(0);
  const userOverrodeCameraRef = useRef<boolean>(false);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const canvasInvalidateRef = useRef<(() => void) | null>(null);
  const liveCameraDriveRef = useRef<LiveCameraDriveState>({
    active: false,
    position: HEX_BOLT_ANIMATION_PROFILE.heroShot.position,
    target: HEX_BOLT_ANIMATION_PROFILE.heroShot.target,
  });

  const bumpWake = useCallback(() => {
    canvasInvalidateRef.current?.();
  }, []);

  const spec = useMemo(() => getHexBoltDimensionByDiameter(diameter), [diameter]);
  const activeBeat = STORY_BEATS[activeBeatIndex] ?? STORY_BEATS[0];

  const selectChapter = useCallback(
    (index: number) => {
      playConfigLatch();
      const clamped = Math.max(0, Math.min(STORY_BEATS.length - 1, index));
      const beat = STORY_BEATS[clamped];
      userOverrodeCameraRef.current = false;
      liveCameraDriveRef.current.active = false;
      explodeProgressRef.current = beat.explodeEnd;
      setActiveBeatIndex(clamped);
      setFocusedPartId(beat.partId);
      setCustomPoseCommand((prev) => ({
        position: beat.cameraPosition,
        target: beat.cameraTarget,
        requestId: (prev?.requestId ?? 0) + 1,
      }));
      bumpWake();
    },
    [bumpWake]
  );

  // Dynamically load GSAP ScrollTrigger ONLY on desktop viewports when reduced-motion is off
  useEffect(() => {
    if (prefersReducedMotion || typeof window === "undefined") {
      liveCameraDriveRef.current.active = false;
      return;
    }

    let reverted = false;
    let mm: { revert: () => void } | null = null;

    const setupScrollStory = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import("gsap"),
        import("gsap/ScrollTrigger"),
      ]);
      if (reverted || !pinTargetRef.current) return;

      gsap.registerPlugin(ScrollTrigger);
      mm = gsap.matchMedia();

      (mm as unknown as { add: (q: string, fn: () => void) => void }).add(
        "(min-width: 1024px) and (prefers-reduced-motion: no-preference)",
        () => {
          const pinEl = pinTargetRef.current;
          if (!pinEl) return;

          ScrollTrigger.create({
            trigger: pinEl,
            start: "top 72px",
            end: "+=1500",
            pin: true,
            scrub: 0.45,
            anticipatePin: 1,
            onEnter: () => {
              userOverrodeCameraRef.current = false;
            },
            onLeaveBack: () => {
              liveCameraDriveRef.current.active = false;
              explodeProgressRef.current = 0;
              bumpWake();
            },
            onUpdate: (self) => {
              const p = clamp01(self.progress);
              // Map 0..1 scroll progress into smooth coaxial explode 0..1
              explodeProgressRef.current = clamp01((p - 0.08) / 0.86);

              // Find matching story chapter for UI readout + camera glide
              let idx = 0;
              if (p >= 0.78) idx = 3;
              else if (p >= 0.5) idx = 2;
              else if (p >= 0.24) idx = 1;
              else idx = 0;

              setActiveBeatIndex((prev) => (prev !== idx ? idx : prev));
              const currentBeat = STORY_BEATS[idx];
              setFocusedPartId((prev) =>
                prev !== currentBeat.partId ? currentBeat.partId : prev
              );

              if (!userOverrodeCameraRef.current) {
                const segStart = idx === 0 ? 0 : idx === 1 ? 0.24 : idx === 2 ? 0.5 : 0.78;
                const segEnd = idx === 0 ? 0.24 : idx === 1 ? 0.5 : idx === 2 ? 0.78 : 1.0;
                const localT = clamp01((p - segStart) / Math.max(0.01, segEnd - segStart));
                const fromPos =
                  idx === 0
                    ? HEX_BOLT_ANIMATION_PROFILE.heroShot.position
                    : STORY_BEATS[idx - 1].cameraPosition;
                const toPos = currentBeat.cameraPosition;
                const fromTarget =
                  idx === 0
                    ? HEX_BOLT_ANIMATION_PROFILE.heroShot.target
                    : STORY_BEATS[idx - 1].cameraTarget;
                const toTarget = currentBeat.cameraTarget;

                liveCameraDriveRef.current = {
                  active: p > 0.01 && p < 0.99,
                  position: lerpVec3(fromPos, toPos, lerpScalar(0, 1, localT)),
                  target: lerpVec3(fromTarget, toTarget, lerpScalar(0, 1, localT)),
                };
              }
              bumpWake();
            },
          });
        }
      );
    };

    void setupScrollStory();

    return () => {
      reverted = true;
      liveCameraDriveRef.current.active = false;
      mm?.revert();
    };
  }, [bumpWake, prefersReducedMotion]);

  const cinematicRuntime = useMemo<CinematicRuntimeProps>(
    () => ({
      explodeProgressRef,
      focusedPartId,
      hoveredPartId,
      onSelectPart: (partId) => {
        userOverrodeCameraRef.current = false;
        const matchIdx = STORY_BEATS.findIndex((b) => b.partId === partId);
        if (matchIdx >= 0) {
          selectChapter(matchIdx);
        } else {
          setFocusedPartId(partId);
          bumpWake();
        }
      },
      onHoverPart: (partId) => {
        setHoveredPartId(partId);
        bumpWake();
      },
      theme: "cinematic-dark",
    }),
    [bumpWake, focusedPartId, hoveredPartId, selectChapter]
  );

  const beatSpecLine = useMemo(() => {
    if (activeBeat.id === "head") {
      return `k = ${formatHeadHeightMm(spec.k)} mm · s = ${formatAcrossFlatsMm(spec.s)} mm`;
    }
    if (activeBeat.id === "shank") {
      return `Nominal d = ${spec.d} mm · Length envelope M3×8–M16×150`;
    }
    if (activeBeat.id === "thread") {
      return `Nominal d = ${spec.d} mm · Pitch P = ${formatPitchMm(spec.P)} mm`;
    }
    return `${diameter} · d=${spec.d} mm · P=${formatPitchMm(spec.P)} mm · k=${formatHeadHeightMm(spec.k)} mm · s=${formatAcrossFlatsMm(spec.s)} mm`;
  }, [activeBeat.id, diameter, spec]);

  return (
    <section
      ref={sectionRef}
      id="anatomy-story"
      aria-label="Scroll-driven 3D fastener anatomy breakdown"
      className="scroll-mt-20 w-full bg-[#141514] text-[#F5F3EE] border-b border-[#2D2F2B]"
    >
      <div ref={pinTargetRef} className="py-10 md:py-14 lg:py-14">
        <Container className="space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-[62ch]">
              <Eyebrow tone="accent-on-dark">
                SCROLL-DRIVEN COAXIAL ANATOMY · {diameter} HEX BOLT
              </Eyebrow>
              <Heading as="h2" variant="h2" className="text-[#F5F3EE]">
                Inside a Single-Piece Cold-Forged Bolt
              </Heading>
              <Text variant="body" tone="secondary-on-dark">
                Scroll through the four structural zones — or select any stage
                below — to separate head, fillet, thread pitch, and chamfer with
                Catalogue Table 1 proportions.
              </Text>
            </div>

            {/* Verified Sample Diameter Toggle */}
            <div
              role="group"
              aria-label="Select nominal size for anatomy breakdown"
              className="flex flex-wrap items-center gap-2 shrink-0"
            >
              <span className="mr-1 font-body text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-[#C8C9C3]">
                Preview Size:
              </span>
              {STORY_DIAMETERS.map((dia) => {
                const isActive = dia === diameter;
                return (
                  <button
                    key={dia}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      setDiameter(dia);
                      bumpWake();
                    }}
                    className={cn(
                      "inline-flex min-h-[40px] items-center px-3.5 rounded-[2px] border font-body text-[0.8125rem] font-semibold tabular-nums unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-2",
                      isActive
                        ? "border-orange bg-[#2F302C] text-[#F5F3EE]"
                        : "border-[#3C3E39] bg-[#1E1F1D] text-[#C8C9C3] hover:border-[#A8AAA5] hover:text-[#FFFFFF]"
                    )}
                  >
                    {dia}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            {/* Left 5 Columns: Synchronized Engineering Chapters */}
            <div className="lg:col-span-5 flex flex-col justify-start gap-5">
              <div className="border-t border-[#2D2F2B] divide-y divide-[#2D2F2B]">
                {STORY_BEATS.map((beat, idx) => {
                  const isActive = idx === activeBeatIndex;
                  return (
                    <button
                      key={beat.id}
                      type="button"
                      onClick={() => selectChapter(idx)}
                      aria-current={isActive ? "step" : undefined}
                      className={cn(
                        "w-full text-left py-4 px-3.5 transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-[-2px]",
                        isActive
                          ? "bg-[#1E1F1D] border-l-2 border-orange"
                          : "bg-transparent hover:bg-[#1A1B19] border-l-2 border-transparent"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={cn(
                            "font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] tabular-nums",
                            isActive ? "text-orange-on-dark" : "text-[#A8AAA5]"
                          )}
                        >
                          {beat.index} · {beat.label}
                        </span>
                        {isActive && (
                          <span className="h-1.5 w-1.5 rounded-full bg-orange shrink-0" aria-hidden="true" />
                        )}
                      </div>
                      <p className="mt-1 font-heading text-[1rem] font-semibold text-[#F5F3EE]">
                        {beat.title}
                      </p>
                      {isActive && (
                        <p className="mt-1.5 font-body text-[0.875rem] leading-6 text-[#C8C9C3] unipro-panel-in">
                          {beat.description}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#2D2F2B] pt-4">
                <div>
                  <p className="font-body text-[0.75rem] uppercase tracking-[0.06em] text-[#A8AAA5]">
                    Catalogue Page 4 Table 1 Reference
                  </p>
                  <p className="font-heading text-[0.9375rem] font-semibold text-[#F5F3EE] tabular-nums">
                    {beatSpecLine}
                  </p>
                </div>

                <ButtonLink
                  href="/products/hex-bolts"
                  transitionTypes={["nav-forward"]}
                  variant="dark-primary"
                  size="sm"
                  showArrow
                  magnetic
                >
                  Open Full Table
                </ButtonLink>
              </div>
            </div>

            {/* Right 7 Columns: Live Dark-Studio 3D Stage */}
            <div className="lg:col-span-7 min-w-0 border border-[#3C3E39] bg-[#0E0F10] rounded-[2px] overflow-hidden flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#2D2F2B] bg-[#141514] px-4 py-2.5">
                <span className="font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-[#F5F3EE] tabular-nums">
                  {activeBeat.index} / {activeBeat.label}
                </span>
                <span className="font-body text-[0.75rem] font-medium text-[#A8AAA5]">
                  Standard Metric Series (ISO / DIN Compliant) · Coaxial Inspection
                </span>
              </div>

              <ViewerCanvas
                cameraConfig={STORY_CAMERA_CONFIG}
                ariaLabel={`Interactive 3D scroll anatomy viewer showing ${diameter} hex bolt`}
                onKeyDown={() => {}}
                theme="cinematic-dark"
                frameloop="demand"
                lazyMount
                className="h-[340px] sm:h-[420px] lg:h-[460px]"
                overlay={
                  <div className="pointer-events-none absolute inset-x-4 bottom-3 flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-2 border border-[#2D2F2B] bg-[#121312]/90 px-3 py-1 rounded-[2px]">
                      <span className="h-1.5 w-1.5 rounded-full bg-orange shrink-0" aria-hidden="true" />
                      <span className="font-body text-[0.75rem] font-medium text-[#D8D7D2]">
                        Drag to orbit anytime · {prefersReducedMotion ? "Static stage" : "Scroll-linked axis"}
                      </span>
                    </div>
                  </div>
                }
              >
                <StorySceneWake invalidateRef={canvasInvalidateRef} />
                <ViewerLighting
                  shadowKey={`story-${diameter}`}
                  shadowY={-1.0}
                  theme="cinematic-dark"
                />
                <CursorReactiveGroup maxPitch={0.07} maxYaw={0.11}>
                  <HexBoltCinematicModel
                    spec={spec}
                    showAnnotations={activeBeat.showAnnotations}
                    cinematic={cinematicRuntime}
                  />
                </CursorReactiveGroup>
                <CameraController
                  cameraConfig={STORY_CAMERA_CONFIG}
                  command={{ preset: "isometric", requestId: 0 }}
                  customPoseCommand={customPoseCommand}
                  liveCameraDriveRef={liveCameraDriveRef}
                  prefersReducedMotion={prefersReducedMotion}
                  controlsRef={controlsRef}
                  onUserInteractionStart={() => {
                    userOverrodeCameraRef.current = true;
                    liveCameraDriveRef.current.active = false;
                  }}
                />
              </ViewerCanvas>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
