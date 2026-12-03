"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Layers,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useMechanicalAudio } from "@/hooks/useMechanicalAudio";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/motion";

type SimulatorViewMode = "cinema" | "schematic";

interface ForgingStageSpec {
  id: number;
  index: string;
  shortTitle: string;
  heading: string;
  canvasTag: string;
  machineHeader: string;
  description: string;
  /** Stop position on continuous 0..100 scrubber track. */
  stopProgress: number;
  /** Normalized start..end range [0..1] in /media/cold-forging-cinema.mp4. */
  videoStop: number;
}

const FORGING_STAGES: readonly ForgingStageSpec[] = [
  {
    id: 0,
    index: "01",
    shortTitle: "Wire Cut & Slug Prep",
    heading: "01. Wire Cut & Slug Prep",
    canvasTag: "01 · SHEARED CHQ WIRE SLUG",
    machineHeader: "HIGH-SPEED WIRE DRAW & SHEAR",
    description:
      "Cold-heading quality (CHQ) SS 304/316 or alloy steel wire is straightened and sheared to exact volumetric slug length with zero material waste.",
    stopProgress: 0,
    videoStop: 0.04,
  },
  {
    id: 1,
    index: "02",
    shortTitle: "Primary Upset",
    heading: "02. Primary Upset",
    canvasTag: "02 · CONICAL PRE-FORM UPSET",
    machineHeader: "FIRST BLOW UPSETTING STATION",
    description:
      "First punch blow upsets the slug end into a concentric conical pre-form, gathering metal volume while preserving unbroken longitudinal grain structure.",
    stopProgress: 25,
    videoStop: 0.21,
  },
  {
    id: 2,
    index: "03",
    shortTitle: "Closed-Die Hex Head Form",
    heading: "03. Closed-Die Hex Head Form",
    canvasTag: "03 · CLOSED-DIE HEXAGONAL HEAD EXTRUSION",
    machineHeader: "MULTI-STAGE CLOSED-DIE HEADER",
    description:
      "High-tonnage closed dies extrude the six-flat hexagonal head profile to tight across-flats (s) and head height (k) tolerances without cutting fibers.",
    stopProgress: 50,
    videoStop: 0.33,
  },
  {
    id: 3,
    index: "04",
    shortTitle: "Flash Trim & Chamfer",
    heading: "04. Flash Trim & Chamfer",
    canvasTag: "04 · HEX TRIMMING & 30° POINT CHAMFER",
    machineHeader: "TRIMMING & POINTING STATION",
    description:
      "Precision trimming dies shear excess flash, form the under-head washer bearing face and stress-relief fillet, and chamfer the shank tip.",
    stopProgress: 75,
    videoStop: 0.43,
  },
  {
    id: 4,
    index: "05",
    shortTitle: "High-Speed Thread Rolling",
    heading: "05. High-Speed Thread Rolling",
    canvasTag: "05 · COLD-ROLLED GRAIN FLOW COMPRESSION",
    machineHeader: "RECIPROCATING FLAT-DIE THREAD ROLLER (M3–M16)",
    description:
      "Hardened dies cold-displace material into 60° helical thread roots, compacting grain fibers along pitch flanks for tensile fatigue life.",
    stopProgress: 100,
    videoStop: 0.60,
  },
];

interface KeyframeGeometry {
  headLeftX: number;
  headRightX: number;
  headOuterR: number;
  headShoulderR: number;
  filletDx: number;
  shankRadius: number;
  tipX: number;
  chamferDx: number;
  chamferDy: number;
  grainFanRatio: number;
  dieClamp: number;
  threadProgress: number;
  hexFacetAlpha: number;
  trimSparkAlpha: number;
}

const KEYFRAMES: readonly KeyframeGeometry[] = [
  {
    headLeftX: 145,
    headRightX: 165,
    headOuterR: 26,
    headShoulderR: 26,
    filletDx: 0,
    shankRadius: 26,
    tipX: 528,
    chamferDx: 0,
    chamferDy: 0,
    grainFanRatio: 0,
    dieClamp: 0,
    threadProgress: 0,
    hexFacetAlpha: 0,
    trimSparkAlpha: 0,
  },
  {
    headLeftX: 170,
    headRightX: 245,
    headOuterR: 34,
    headShoulderR: 50,
    filletDx: 20,
    shankRadius: 25,
    tipX: 520,
    chamferDx: 0,
    chamferDy: 0,
    grainFanRatio: 0.62,
    dieClamp: 0.72,
    threadProgress: 0,
    hexFacetAlpha: 0,
    trimSparkAlpha: 0,
  },
  {
    headLeftX: 184,
    headRightX: 250,
    headOuterR: 60,
    headShoulderR: 60,
    filletDx: 6,
    shankRadius: 24,
    tipX: 518,
    chamferDx: 2,
    chamferDy: 1,
    grainFanRatio: 0.94,
    dieClamp: 1,
    threadProgress: 0,
    hexFacetAlpha: 0.85,
    trimSparkAlpha: 0.12,
  },
  {
    headLeftX: 188,
    headRightX: 248,
    headOuterR: 54,
    headShoulderR: 54,
    filletDx: 14,
    shankRadius: 24,
    tipX: 518,
    chamferDx: 16,
    chamferDy: 10,
    grainFanRatio: 0.88,
    dieClamp: 0.68,
    threadProgress: 0.08,
    hexFacetAlpha: 1,
    trimSparkAlpha: 1,
  },
  {
    headLeftX: 188,
    headRightX: 248,
    headOuterR: 54,
    headShoulderR: 54,
    filletDx: 14,
    shankRadius: 24,
    tipX: 518,
    chamferDx: 16,
    chamferDy: 10,
    grainFanRatio: 0.9,
    dieClamp: 0,
    threadProgress: 1,
    hexFacetAlpha: 1,
    trimSparkAlpha: 0,
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function interpolateGeometry(progress: number): KeyframeGeometry {
  const clamped = Math.max(0, Math.min(100, progress));
  const scaled = clamped / 25;
  const idx = Math.min(KEYFRAMES.length - 2, Math.floor(scaled));
  const t = clamp01(scaled - idx);
  const smoothT = t * t * (3 - 2 * t);
  const a = KEYFRAMES[idx];
  const b = KEYFRAMES[idx + 1];

  return {
    headLeftX: lerp(a.headLeftX, b.headLeftX, smoothT),
    headRightX: lerp(a.headRightX, b.headRightX, smoothT),
    headOuterR: lerp(a.headOuterR, b.headOuterR, smoothT),
    headShoulderR: lerp(a.headShoulderR, b.headShoulderR, smoothT),
    filletDx: lerp(a.filletDx, b.filletDx, smoothT),
    shankRadius: lerp(a.shankRadius, b.shankRadius, smoothT),
    tipX: lerp(a.tipX, b.tipX, smoothT),
    chamferDx: lerp(a.chamferDx, b.chamferDx, smoothT),
    chamferDy: lerp(a.chamferDy, b.chamferDy, smoothT),
    grainFanRatio: lerp(a.grainFanRatio, b.grainFanRatio, smoothT),
    dieClamp: lerp(a.dieClamp, b.dieClamp, smoothT),
    threadProgress: lerp(a.threadProgress, b.threadProgress, smoothT),
    hexFacetAlpha: lerp(a.hexFacetAlpha, b.hexFacetAlpha, smoothT),
    trimSparkAlpha: lerp(a.trimSparkAlpha, b.trimSparkAlpha, smoothT),
  };
}

/** Maps normalized video time ratio (0..1) into simulator stage index (0..4). */
function stageIndexFromVideoRatio(ratio: number): number {
  if (ratio < 0.14) return 0;
  if (ratio < 0.28) return 1;
  if (ratio < 0.40) return 2;
  if (ratio < 0.54) return 3;
  return 4;
}

/**
 * Interactive 5-stage multi-die Cold Forging Simulator featuring the blended
 * dark-studio forming cinema feed synced with real forging acoustics alongside
 * a switchable vector grain-flow CAD schematic.
 */
export function ColdForgingSimulator() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const {
    playDetentClick,
    playScrubTick,
    playStageAction,
    setSoundEnabled: setSynthEnabled,
  } = useMechanicalAudio();

  const [viewMode, setViewMode] = useState<SimulatorViewMode>("cinema");
  const [progress, setProgress] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(!prefersReducedMotion);
  // Strictly OFF by default to honor browser autoplay policy & user consent
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [inViewport, setInViewport] = useState<boolean>(true);
  const [videoDuration, setVideoDuration] = useState<number>(10);

  const containerRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const progressRef = useRef<number>(0);
  const animRafRef = useRef<number | null>(null);
  const lastScrubBucketRef = useRef<number>(0);
  const lastStageIdxRef = useRef<number>(0);

  const uid = useId().replace(/:/g, "");
  const activeStageIndex =
    viewMode === "cinema"
      ? stageIndexFromVideoRatio(clamp01(progress / 100))
      : Math.max(
          0,
          Math.min(FORGING_STAGES.length - 1, Math.round(progress / 25))
        );
  const activeStage = FORGING_STAGES[activeStageIndex];

  useEffect(() => {
    setSynthEnabled(soundEnabled);
  }, [soundEnabled, setSynthEnabled]);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  // Pause background playback cleanly when scrolled offscreen or tab hidden
  useEffect(() => {
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setInViewport(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.12 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const stopSchematicAnim = useCallback(() => {
    if (animRafRef.current !== null) {
      window.cancelAnimationFrame(animRafRef.current);
      animRafRef.current = null;
    }
  }, []);

  useEffect(() => () => stopSchematicAnim(), [stopSchematicAnim]);

  const syncAudioToTime = useCallback(
    (targetTimeSec: number, forcePlay?: boolean) => {
      const audio = audioRef.current;
      if (!audio) return;
      const aDur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 10.056;
      const clampedTime = ((targetTimeSec % aDur) + aDur) % aDur;
      if (Math.abs(audio.currentTime - clampedTime) > 0.18) {
        try {
          audio.currentTime = clampedTime;
        } catch {
          // Ignore seek before metadata ready
        }
      }
      if (forcePlay && soundEnabled && inViewport && !document.hidden) {
        void audio.play().catch(() => { });
      }
    },
    [inViewport, soundEnabled]
  );

  // Drive video & audio play/pause cleanly from isPlaying + soundEnabled + visibility
  useEffect(() => {
    const video = videoRef.current;
    const audio = audioRef.current;

    const handleVisibility = () => {
      if (document.hidden) {
        video?.pause();
        audio?.pause();
      } else if (viewMode === "cinema" && isPlaying && inViewport && !prefersReducedMotion) {
        void video?.play().catch(() => { });
        if (soundEnabled && video) {
          syncAudioToTime(video.currentTime, true);
        }
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);

    if (viewMode !== "cinema" || !isPlaying || !inViewport || prefersReducedMotion) {
      video?.pause();
      audio?.pause();
    } else if (video) {
      void video.play().catch(() => { });
      if (soundEnabled) {
        syncAudioToTime(video.currentTime, true);
      } else {
        audio?.pause();
      }
    }

    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [viewMode, isPlaying, inViewport, prefersReducedMotion, soundEnabled, syncAudioToTime]);

  // 60fps RAF loop reading real video.currentTime -> progress & live audio drift guard
  useEffect(() => {
    if (viewMode !== "cinema") return;
    let rafId = 0;

    const tick = () => {
      const video = videoRef.current;
      const audio = audioRef.current;
      if (video && Number.isFinite(video.duration) && video.duration > 0) {
        const ratio = clamp01(video.currentTime / video.duration);
        const nextProgress = ratio * 100;
        const stageFromVideo = stageIndexFromVideoRatio(ratio);

        // Keep scrubber bar aligned smoothly to video playback frame
        if (isPlaying && !video.paused) {
          progressRef.current = nextProgress;
          setProgress(nextProgress);
          lastStageIdxRef.current = stageFromVideo;
        }

        // Guard loop drift between video and audio track
        if (soundEnabled && isPlaying && audio && !audio.paused) {
          const aDur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 10.056;
          const expectedAudio = video.currentTime % aDur;
          if (Math.abs(audio.currentTime - expectedAudio) > 0.22) {
            try {
              audio.currentTime = expectedAudio;
            } catch {
              // ignore
            }
          }
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    if (isPlaying && inViewport && !prefersReducedMotion) {
      rafId = window.requestAnimationFrame(tick);
    }
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [viewMode, isPlaying, inViewport, prefersReducedMotion, soundEnabled]);

  // Schematic RAF progress interpolator
  const animateToProgress = useCallback(
    (targetProgress: number) => {
      stopSchematicAnim();
      const clampedTarget = Math.max(0, Math.min(100, targetProgress));
      if (prefersReducedMotion) {
        progressRef.current = clampedTarget;
        setProgress(clampedTarget);
        return;
      }

      const startVal = progressRef.current;
      const delta = clampedTarget - startVal;
      if (Math.abs(delta) < 0.05) {
        setProgress(clampedTarget);
        return;
      }

      const durationMs = 380;
      const startTime = performance.now();

      const step = (now: number) => {
        const elapsed = now - startTime;
        const t = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - t, 3);
        const next = startVal + delta * eased;
        progressRef.current = next;
        setProgress(next);

        if (t < 1) {
          animRafRef.current = window.requestAnimationFrame(step);
        } else {
          animRafRef.current = null;
        }
      };

      animRafRef.current = window.requestAnimationFrame(step);
    },
    [prefersReducedMotion, stopSchematicAnim]
  );

  const jumpToStage = useCallback(
    (stageIndex: number, pauseAuto = true) => {
      const clamped = Math.max(0, Math.min(FORGING_STAGES.length - 1, stageIndex));
      const spec = FORGING_STAGES[clamped];

      if (soundEnabled) {
        playDetentClick();
        if (viewMode === "schematic") {
          playStageAction(clamped);
        }
      }

      lastStageIdxRef.current = clamped;
      lastScrubBucketRef.current = Math.round(spec.stopProgress / 5);

      if (viewMode === "cinema") {
        if (pauseAuto) setIsPlaying(false);
        const video = videoRef.current;
        const dur =
          video && Number.isFinite(video.duration) && video.duration > 0
            ? video.duration
            : videoDuration;
        const targetSec = spec.videoStop * dur;
        if (video) {
          try {
            video.currentTime = targetSec;
          } catch {
            // ignore before metadata loaded
          }
          if (pauseAuto) {
            video.pause();
            audioRef.current?.pause();
          }
        }
        if (audioRef.current) {
          syncAudioToTime(targetSec, !pauseAuto && soundEnabled);
        }
        setProgress(spec.videoStop * 100);
        return;
      }

      if (pauseAuto) setIsPlaying(false);
      animateToProgress(spec.stopProgress);
    },
    [
      animateToProgress,
      playDetentClick,
      playStageAction,
      soundEnabled,
      syncAudioToTime,
      videoDuration,
      viewMode,
    ]
  );

  // Schematic-mode Auto-Cycle timer
  useEffect(() => {
    if (viewMode !== "schematic" || !isPlaying || prefersReducedMotion) return;
    const intervalId = window.setInterval(() => {
      const currentDiscrete = Math.max(
        0,
        Math.min(FORGING_STAGES.length - 1, Math.round(progressRef.current / 25))
      );
      const next = (currentDiscrete + 1) % FORGING_STAGES.length;
      lastStageIdxRef.current = next;
      lastScrubBucketRef.current = Math.round(FORGING_STAGES[next].stopProgress / 5);
      if (soundEnabled) {
        playDetentClick();
        playStageAction(next);
      }
      animateToProgress(FORGING_STAGES[next].stopProgress);
    }, 3200);
    return () => window.clearInterval(intervalId);
  }, [
    viewMode,
    isPlaying,
    prefersReducedMotion,
    animateToProgress,
    playDetentClick,
    playStageAction,
    soundEnabled,
  ]);

  const handleSliderInput = (nextRaw: number) => {
    stopSchematicAnim();
    setIsPlaying(false);
    const next = Math.max(0, Math.min(100, nextRaw));
    progressRef.current = next;
    setProgress(next);

    if (viewMode === "cinema") {
      const video = videoRef.current;
      const dur =
        video && Number.isFinite(video.duration) && video.duration > 0
          ? video.duration
          : videoDuration;
      const targetSec = (next / 100) * dur;
      if (video) {
        video.pause();
        try {
          video.currentTime = targetSec;
        } catch {
          // ignore
        }
      }
      if (audioRef.current) {
        audioRef.current.pause();
        syncAudioToTime(targetSec, false);
      }
    }

    if (soundEnabled) {
      const bucket = Math.floor(next / 5);
      if (bucket !== lastScrubBucketRef.current) {
        lastScrubBucketRef.current = bucket;
        playScrubTick();
      }
      const nextStage = Math.max(
        0,
        Math.min(FORGING_STAGES.length - 1, Math.round(next / 25))
      );
      if (nextStage !== lastStageIdxRef.current) {
        lastStageIdxRef.current = nextStage;
        if (viewMode === "schematic") {
          playStageAction(nextStage);
        }
      }
    }
  };

  const handleToggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    const video = videoRef.current;
    const audio = audioRef.current;

    if (next) {
      if (viewMode === "cinema" && video) {
        const currentSec = video.currentTime || 0;
        if (audio) {
          const aDur = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : 10.056;
          try {
            audio.currentTime = currentSec % aDur;
          } catch {
            // ignore
          }
          if (!isPlaying && !prefersReducedMotion) {
            setIsPlaying(true);
            void video.play().catch(() => { });
          }
          void audio.play().catch(() => { });
        }
      } else {
        playDetentClick();
      }
    } else {
      audio?.pause();
    }
  };

  const handleTogglePlay = () => {
    if (soundEnabled) playDetentClick();
    setIsPlaying((prev) => {
      const next = !prev;
      if (viewMode === "cinema") {
        const video = videoRef.current;
        const audio = audioRef.current;
        if (next && video) {
          void video.play().catch(() => { });
          if (soundEnabled) {
            syncAudioToTime(video.currentTime, true);
          }
        } else {
          video?.pause();
          audio?.pause();
        }
      }
      return next;
    });
  };

  // Schematic SVG continuous geometry
  const g = useMemo(() => interpolateGeometry(progress), [progress]);
  const axisY = 140;

  const silhouettePath = useMemo(() => {
    const hlx = g.headLeftX;
    const hrx = g.headRightX;
    const shoulderStart = hrx;
    const shankStart = hrx + g.filletDx;
    const tipStartChamfer = g.tipX - g.chamferDx;
    const tipYTop = axisY - g.shankRadius + g.chamferDy;
    const tipYBot = axisY + g.shankRadius - g.chamferDy;

    return [
      `M ${hlx.toFixed(1)} ${(axisY - g.headOuterR).toFixed(1)}`,
      `L ${shoulderStart.toFixed(1)} ${(axisY - g.headShoulderR).toFixed(1)}`,
      `Q ${(shoulderStart + g.filletDx * 0.25).toFixed(1)} ${(axisY - g.shankRadius).toFixed(1)}, ${shankStart.toFixed(1)} ${(axisY - g.shankRadius).toFixed(1)}`,
      `L ${tipStartChamfer.toFixed(1)} ${(axisY - g.shankRadius).toFixed(1)}`,
      `L ${g.tipX.toFixed(1)} ${tipYTop.toFixed(1)}`,
      `L ${g.tipX.toFixed(1)} ${tipYBot.toFixed(1)}`,
      `L ${tipStartChamfer.toFixed(1)} ${(axisY + g.shankRadius).toFixed(1)}`,
      `L ${shankStart.toFixed(1)} ${(axisY + g.shankRadius).toFixed(1)}`,
      `Q ${(shoulderStart + g.filletDx * 0.25).toFixed(1)} ${(axisY + g.shankRadius).toFixed(1)}, ${shoulderStart.toFixed(1)} ${(axisY + g.headShoulderR).toFixed(1)}`,
      `L ${hlx.toFixed(1)} ${(axisY + g.headOuterR).toFixed(1)}`,
      "Z",
    ].join(" ");
  }, [g]);

  const grainPaths = useMemo(() => {
    const hlx = g.headLeftX + 7;
    const hrx = g.headRightX;
    const tipX = g.tipX - Math.max(8, g.chamferDx * 0.7);
    const ratios = [-0.72, -0.36, 0, 0.36, 0.72] as const;
    const threadCompression = g.threadProgress * 2.2;

    return ratios.map((r) => {
      const yHeadOuter = axisY + r * lerp(g.shankRadius, g.headOuterR * 0.82, g.grainFanRatio);
      const yHeadMid = axisY + r * lerp(g.shankRadius, g.headShoulderR * 0.76, g.grainFanRatio);
      const yShank = axisY + r * (g.shankRadius * 0.78 - threadCompression * Math.abs(r));
      const ctrl1X = lerp(hlx, hrx, 0.48);
      const neckX = hrx + g.filletDx + 22;

      return [
        `M ${hlx.toFixed(1)} ${yHeadOuter.toFixed(1)}`,
        `C ${ctrl1X.toFixed(1)} ${yHeadOuter.toFixed(1)}, ${(hrx - 10).toFixed(1)} ${yHeadMid.toFixed(1)}, ${neckX.toFixed(1)} ${yShank.toFixed(1)}`,
        `L ${tipX.toFixed(1)} ${yShank.toFixed(1)}`,
      ].join(" ");
    });
  }, [g]);

  const threadStartX = g.headRightX + g.filletDx + 32;
  const threadEndX = g.tipX - g.chamferDx - 6;
  const threadPitch = 14.5;
  const threadPositions = useMemo(() => {
    const out: number[] = [];
    for (let x = threadStartX; x <= threadEndX; x += threadPitch) {
      out.push(x);
    }
    return out;
  }, [threadEndX, threadStartX]);

  const topDieY = lerp(18, axisY - g.headShoulderR - 24, g.dieClamp);
  const botDieY = lerp(226, axisY + g.headShoulderR + 4, g.dieClamp);
  const rollBarAlpha = clamp01((progress - 80) / 18);
  const rollBarOffset = lerp(22, 0, rollBarAlpha);

  const dimCylAlpha = clamp01(1 - progress / 28);
  const dimHexAlpha = clamp01((progress - 35) / 20) * (1 - clamp01((progress - 88) / 12));
  const dimThreadAlpha = clamp01((progress - 82) / 16);

  return (
    <section
      ref={containerRef}
      data-slot="cold-forging-simulator"
      aria-label="Multi-Stage Cold Forging Simulator"
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") {
          e.preventDefault();
          jumpToStage(activeStageIndex - 1);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          jumpToStage(activeStageIndex + 1);
        }
      }}
      tabIndex={0}
      className="rounded-[2px] border border-[#26262B] bg-[#0E0E10] p-5 md:p-7 space-y-5 focus-visible:outline-2 focus-visible:outline-[#F97316]"
    >
      {/* Synced Master Plant Audio Track */}
      <audio
        ref={audioRef}
        src="/media/cold-forging-audio.mp3"
        preload="auto"
        loop
        aria-hidden="true"
      />

      {/* Top Header Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#26262B] pb-5">
        <div className="space-y-1.5">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#F97316]">
            MULTI-STAGE COLD FORGING SIMULATOR
          </p>
          <h3 className="font-heading text-[24px] md:text-[28px] font-bold leading-tight tracking-[-0.02em] text-[#FFFFFF]">
            From Raw Wire Slug to Cold-Rolled Bolt
          </h3>
        </div>

        {/* Right Controls (inline flex group) */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            data-slot="simulator-sound-toggle"
            onClick={handleToggleSound}
            aria-pressed={soundEnabled}
            aria-label={soundEnabled ? "Mute plant forging audio" : "Unmute plant forging audio"}
            className={cn(
              "inline-flex h-9 items-center gap-1.5 rounded-[2px] border px-2.5 sm:px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap",
              soundEnabled
                ? "border-[#F97316]/75 bg-[#1A1A1E] text-[#F4F4F5]"
                : "border-[#2E2E34] bg-[#141417] text-[#8E8E93] hover:text-[#F4F4F5]"
            )}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5 text-[#F97316]" strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#8E8E93]" strokeWidth={1.8} aria-hidden="true" />
            )}
            <span>Sound {soundEnabled ? "ON" : "OFF"}</span>
          </button>

          {!prefersReducedMotion && (
            <button
              type="button"
              data-slot="simulator-autocycle"
              onClick={handleTogglePlay}
              aria-pressed={isPlaying}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 sm:gap-2 rounded-[2px] border px-2.5 sm:px-3.5 font-body text-[12px] sm:text-[13px] font-semibold transition-all cursor-pointer whitespace-nowrap",
                isPlaying
                  ? "border-[#F97316] bg-[#1A1A1E] text-[#FFFFFF] shadow-[0_0_16px_rgba(249,115,22,0.22)]"
                  : "border-[#2E2E34] bg-[#1A1A1E] text-[#F4F4F5] hover:border-[#F97316]/60"
              )}
            >
              {isPlaying ? (
                <Pause className="h-3.5 w-3.5 text-[#F97316] fill-[#F97316]" strokeWidth={1.8} aria-hidden="true" />
              ) : (
                <Play className="h-3.5 w-3.5 text-[#F97316] fill-[#F97316]" strokeWidth={1.8} aria-hidden="true" />
              )}
              <span>Auto-Cycle</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => jumpToStage(activeStageIndex - 1)}
            disabled={activeStageIndex === 0}
            aria-label="Previous forging stage"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-[#2E2E34] bg-[#1A1A1E] text-[#F4F4F5] transition-colors hover:border-[#F97316] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => jumpToStage(activeStageIndex + 1)}
            disabled={activeStageIndex === FORGING_STAGES.length - 1}
            aria-label="Next forging stage"
            className="inline-flex h-9 w-9 items-center justify-center rounded-[2px] border border-[#2E2E34] bg-[#1A1A1E] text-[#F4F4F5] transition-colors hover:border-[#F97316] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 5-Step Horizontal Stage Selector Tabs */}
      <div
        role="tablist"
        aria-label="Cold forging manufacturing stages"
        className="flex md:grid md:grid-cols-5 gap-2.5 overflow-x-auto pb-1 md:pb-0 snap-x snap-mandatory"
      >
        {FORGING_STAGES.map((stage, idx) => {
          const isSelected = idx === activeStageIndex;
          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => jumpToStage(idx, true)}
              className={cn(
                "snap-start shrink-0 min-w-[186px] md:min-w-0 flex items-center gap-2.5 rounded-[2px] border px-3.5 py-2.5 text-left transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#F97316]",
                isSelected
                  ? "border-[#F97316] bg-[#F97316]/[0.08]"
                  : "border-[#26262B] bg-[#141417] hover:border-[#3F3F46]"
              )}
            >
              <span
                className={cn(
                  "font-mono text-[12px] font-semibold tabular-nums shrink-0",
                  isSelected ? "text-[#F97316]" : "text-[#8E8E93]"
                )}
              >
                {stage.index}
              </span>
              <span
                className={cn(
                  "font-body text-[13px] font-semibold leading-snug truncate",
                  isSelected ? "text-[#FFFFFF]" : "text-[#8E8E93]"
                )}
              >
                {stage.shortTitle}
              </span>
            </button>
          );
        })}
      </div>

      {/* Main Interactive Stage: 65% Left Blueprint/Cinema Canvas / 35% Right Technical Readout */}
      <div className="grid grid-cols-1 lg:grid-cols-[65%_1fr] gap-5 items-stretch">
        {/* Left Panel: Blended Dark-Studio Cinema Viewport / Schematic Toggle */}
        <div className="flex flex-col justify-between rounded-[2px] border border-[#26262B] bg-[#0A0A0C] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#F97316]">
              {activeStage.canvasTag}
            </span>

            {/* Cinema / Schematic Switcher */}
            <div
              role="group"
              aria-label="Cold forging stage view mode"
              className="inline-flex items-center rounded-[2px] border border-[#26262B] bg-[#141417] p-0.5"
            >
              <button
                type="button"
                data-slot="simulator-mode-cinema"
                aria-pressed={viewMode === "cinema"}
                onClick={() => {
                  if (soundEnabled) playDetentClick();
                  setViewMode("cinema");
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-[1px] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] cursor-pointer transition-colors",
                  viewMode === "cinema"
                    ? "bg-[#F97316] text-[#0E0E10]"
                    : "text-[#8E8E93] hover:text-[#F4F4F5]"
                )}
              >
                <Film className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                <span>Cinema</span>
              </button>
              <button
                type="button"
                data-slot="simulator-mode-schematic"
                aria-pressed={viewMode === "schematic"}
                onClick={() => {
                  if (soundEnabled) playDetentClick();
                  setViewMode("schematic");
                }}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-[1px] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] cursor-pointer transition-colors",
                  viewMode === "schematic"
                    ? "bg-[#F97316] text-[#0E0E10]"
                    : "text-[#8E8E93] hover:text-[#F4F4F5]"
                )}
              >
                <Layers className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                <span>Schematic</span>
              </button>
            </div>
          </div>

          {/* Stage Viewport */}
          {viewMode === "cinema" ? (
            <div className="relative w-full aspect-[2.25/1] overflow-hidden rounded-[2px] border border-[#18181C] bg-[#0A0A0C]">
              {/* Precisely Cropped Muted Looping MP4 Isolation */}
              <video
                ref={videoRef}
                data-slot="simulator-video"
                src="/media/cold-forging-cinema.mp4"
                muted
                playsInline
                loop
                preload="auto"
                onLoadedMetadata={(e) => {
                  const d = e.currentTarget.duration;
                  if (Number.isFinite(d) && d > 0) {
                    setVideoDuration(d);
                  }
                }}
                aria-label="Multi-stage cold forging simulation animation"
                className="pointer-events-none absolute max-w-none contrast-[1.06] saturate-[1.08]"
                style={{
                  width: "126%",
                  height: "auto",
                  left: "-11%",
                  top: "-18%",
                }}
              />

              {/* Multi-Side #0A0A0C Feathered Dark-Stage Vignette Blend */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: [
                    "linear-gradient(to bottom, #0A0A0C 0%, rgba(10,10,12,0.78) 8%, rgba(10,10,12,0) 20%, rgba(10,10,12,0) 80%, rgba(10,10,12,0.85) 92%, #0A0A0C 100%)",
                    "linear-gradient(to right, #0A0A0C 0%, rgba(10,10,12,0.65) 5%, rgba(10,10,12,0) 14%, rgba(10,10,12,0) 86%, rgba(10,10,12,0.65) 95%, #0A0A0C 100%)",
                  ].join(", "),
                }}
              />

              {/* Crisp Corner Blueprint Reticles */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 left-2.5 h-3 w-3 border-t border-l border-[#F97316]/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-2.5 right-2.5 h-3 w-3 border-t border-r border-[#F97316]/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 left-2.5 h-3 w-3 border-b border-l border-[#F97316]/60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-2.5 right-2.5 h-3 w-3 border-b border-r border-[#F97316]/60"
              />

              {/* Subtle Live Stage & Unmute Pill (Hidden on mobile so bolt remains 100% unobstructed) */}
              <div className="hidden sm:flex absolute bottom-3 left-3 right-3 items-center justify-between gap-2">
                <span className="rounded-[2px] border border-[#26262B] bg-[#0A0A0C]/85 px-2 py-0.5 font-mono text-[10px] text-[#A1A1AA] tabular-nums">
                  {activeStage.index} / 05 · LIVE FORGE PASS
                </span>

                <button
                  type="button"
                  onClick={handleToggleSound}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-[2px] border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer",
                    soundEnabled
                      ? "border-[#F97316] bg-[#0A0A0C]/90 text-[#F97316]"
                      : "border-[#2E2E34] bg-[#0A0A0C]/90 text-[#F4F4F5] hover:border-[#F97316]"
                  )}
                >
                  {soundEnabled ? (
                    <Volume2 className="h-3 w-3" strokeWidth={1.8} aria-hidden="true" />
                  ) : (
                    <VolumeX className="h-3 w-3 text-[#F97316]" strokeWidth={1.8} aria-hidden="true" />
                  )}
                  <span>{soundEnabled ? "Plant Audio Live" : "Enable Forge Audio"}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="w-full overflow-hidden rounded-[2px] border border-[#18181C] bg-[#0A0A0C]">
              <svg
                viewBox="0 0 640 280"
                className="w-full h-auto block select-none"
                role="img"
                aria-label={`Cross-section schematic of ${activeStage.shortTitle} showing unbroken metallic grain flow`}
              >
                <defs>
                  <pattern
                    id={`forge-grid-${uid}`}
                    width="24"
                    height="24"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M 24 0 L 0 0 0 24"
                      fill="none"
                      stroke="#18181C"
                      strokeWidth="1"
                    />
                  </pattern>
                  <linearGradient id={`bolt-metal-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#3F3F46" />
                    <stop offset="28%" stopColor="#27272A" />
                    <stop offset="55%" stopColor="#52525B" stopOpacity="0.65" />
                    <stop offset="100%" stopColor="#18181B" />
                  </linearGradient>
                  <linearGradient id={`die-jaw-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#27272A" />
                    <stop offset="100%" stopColor="#141417" />
                  </linearGradient>
                </defs>

                <rect width="640" height="280" fill={`url(#forge-grid-${uid})`} />
                <line
                  x1="28"
                  y1={axisY}
                  x2="612"
                  y2={axisY}
                  stroke="#2E2E36"
                  strokeWidth="1.2"
                  strokeDasharray="8 5 2 5"
                />

                <g style={{ opacity: clamp01(g.dieClamp * 1.15) }}>
                  <path
                    d={`M ${g.headLeftX - 24} ${topDieY} L ${g.headRightX + 12} ${topDieY} L ${g.headRightX + 12} ${topDieY + 18} L ${g.headLeftX - 24} ${topDieY + 18} Z`}
                    fill={`url(#die-jaw-${uid})`}
                    stroke="#3F3F46"
                    strokeWidth="1.2"
                  />
                  <path
                    d={`M ${g.headLeftX - 24} ${botDieY} L ${g.headRightX + 12} ${botDieY} L ${g.headRightX + 12} ${botDieY + 18} L ${g.headLeftX - 24} ${botDieY + 18} Z`}
                    fill={`url(#die-jaw-${uid})`}
                    stroke="#3F3F46"
                    strokeWidth="1.2"
                  />
                </g>

                {rollBarAlpha > 0.02 && (
                  <g style={{ opacity: rollBarAlpha * 0.9 }}>
                    <rect
                      x={threadStartX - 10}
                      y={axisY - g.shankRadius - 22 - rollBarOffset}
                      width={threadEndX - threadStartX + 18}
                      height="14"
                      fill={`url(#die-jaw-${uid})`}
                      stroke="#F97316"
                      strokeOpacity="0.45"
                      strokeWidth="1"
                    />
                    <rect
                      x={threadStartX - 10}
                      y={axisY + g.shankRadius + 8 + rollBarOffset}
                      width={threadEndX - threadStartX + 18}
                      height="14"
                      fill={`url(#die-jaw-${uid})`}
                      stroke="#F97316"
                      strokeOpacity="0.45"
                      strokeWidth="1"
                    />
                  </g>
                )}

                <path
                  d={silhouettePath}
                  fill={`url(#bolt-metal-${uid})`}
                  stroke="#A1A1AA"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />

                {g.hexFacetAlpha > 0.02 && (
                  <g stroke="#A1A1AA" strokeOpacity={g.hexFacetAlpha * 0.45} strokeWidth="1.2">
                    <line
                      x1={g.headLeftX + 2}
                      y1={axisY - g.headOuterR * 0.48}
                      x2={g.headRightX - 2}
                      y2={axisY - g.headShoulderR * 0.48}
                    />
                    <line
                      x1={g.headLeftX + 2}
                      y1={axisY + g.headOuterR * 0.48}
                      x2={g.headRightX - 2}
                      y2={axisY + g.headShoulderR * 0.48}
                    />
                  </g>
                )}

                {g.threadProgress > 0.03 && (
                  <g style={{ opacity: g.threadProgress }}>
                    {threadPositions.map((tx, i) => (
                      <g key={i}>
                        <line
                          x1={tx - 2}
                          y1={axisY - g.shankRadius - 3}
                          x2={tx + 4}
                          y2={axisY + g.shankRadius + 3}
                          stroke="#F97316"
                          strokeOpacity="0.88"
                          strokeWidth="1.8"
                        />
                        <line
                          x1={tx + 3}
                          y1={axisY - g.shankRadius - 2}
                          x2={tx + 8}
                          y2={axisY + g.shankRadius + 2}
                          stroke="#A1A1AA"
                          strokeOpacity="0.55"
                          strokeWidth="1.1"
                        />
                      </g>
                    ))}
                  </g>
                )}

                <g
                  fill="none"
                  stroke="#F97316"
                  strokeWidth="1.75"
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                  className="unipro-grain-stream"
                >
                  {grainPaths.map((d, idx) => (
                    <path key={idx} d={d} opacity={idx === 2 ? 0.95 : 0.78} />
                  ))}
                </g>

                {g.trimSparkAlpha > 0.05 && (
                  <g stroke="#F97316" strokeOpacity={g.trimSparkAlpha * 0.85} strokeWidth="1.5">
                    <line
                      x1={g.headRightX}
                      y1={axisY - g.headShoulderR - 8}
                      x2={g.headRightX}
                      y2={axisY - g.headShoulderR + 6}
                    />
                    <line
                      x1={g.headRightX}
                      y1={axisY + g.headShoulderR - 6}
                      x2={g.headRightX}
                      y2={axisY + g.headShoulderR + 8}
                    />
                    <text
                      x={g.tipX - 8}
                      y={axisY - g.shankRadius - 14}
                      fill="#F97316"
                      stroke="none"
                      fontSize="10"
                      fontFamily="monospace"
                      textAnchor="middle"
                    >
                      30° CHAMFER
                    </text>
                  </g>
                )}

                {dimCylAlpha > 0.05 && (
                  <g
                    style={{ opacity: dimCylAlpha }}
                    stroke="#8E8E93"
                    fill="#A1A1AA"
                    fontSize="11"
                    fontFamily="monospace"
                  >
                    <line x1="112" y1={axisY - g.shankRadius} x2="112" y2={axisY + g.shankRadius} strokeWidth="1" />
                    <line x1="106" y1={axisY - g.shankRadius} x2="138" y2={axisY - g.shankRadius} strokeWidth="0.9" />
                    <line x1="106" y1={axisY + g.shankRadius} x2="138" y2={axisY + g.shankRadius} strokeWidth="0.9" />
                    <text x="98" y={axisY + 4} stroke="none" textAnchor="end">
                      d = 8 mm
                    </text>
                  </g>
                )}

                {dimHexAlpha > 0.05 && (
                  <g
                    style={{ opacity: dimHexAlpha }}
                    stroke="#8E8E93"
                    fill="#E4E4E7"
                    fontSize="10.5"
                    fontFamily="monospace"
                  >
                    <line
                      x1={g.headLeftX}
                      y1={axisY - g.headOuterR - 14}
                      x2={g.headRightX}
                      y2={axisY - g.headOuterR - 14}
                      strokeWidth="1"
                    />
                    <text
                      x={(g.headLeftX + g.headRightX) / 2}
                      y={axisY - g.headOuterR - 20}
                      stroke="none"
                      textAnchor="middle"
                    >
                      k = 5.3 mm
                    </text>
                    <line x1="150" y1={axisY - g.headOuterR} x2="150" y2={axisY + g.headOuterR} strokeWidth="1" />
                    <text x="142" y={axisY + 4} stroke="none" textAnchor="end">
                      s = 13 mm
                    </text>
                  </g>
                )}

                {dimThreadAlpha > 0.05 && (
                  <g style={{ opacity: dimThreadAlpha }} fill="#F97316" fontSize="11" fontFamily="monospace">
                    <text
                      x={(threadStartX + threadEndX) / 2}
                      y={axisY + g.shankRadius + 46}
                      textAnchor="middle"
                    >
                      ROLLED PITCH P = 1.25 mm (ISO M8 · 60° FLANK)
                    </text>
                  </g>
                )}
              </svg>
            </div>
          )}

          {/* Bottom Scrubber Bar */}
          <div className="flex items-center gap-3.5 pt-1">
            <label
              htmlFor={`forging-stage-range-${uid}`}
              className="font-mono text-[11px] font-semibold uppercase tracking-[0.08em] text-[#A1A1AA] whitespace-nowrap shrink-0"
            >
              SCRUB STAGE:
            </label>
            <input
              id={`forging-stage-range-${uid}`}
              data-slot="simulator-scrubber-input"
              type="range"
              min={0}
              max={100}
              step={0.5}
              value={progress}
              onChange={(e) => handleSliderInput(Number(e.target.value))}
              aria-label="Scrub continuous cold forging manufacturing stage"
              aria-valuetext={`${activeStageIndex + 1} of 5: ${activeStage.shortTitle}`}
              style={{
                background: `linear-gradient(to right, #F97316 0%, #F97316 ${progress}%, #27272A ${progress}%, #27272A 100%)`,
              }}
              className="unipro-forge-scrubber w-full cursor-pointer"
            />
            <span className="font-mono text-[12px] font-semibold text-[#E4E4E7] tabular-nums whitespace-nowrap shrink-0">
              {activeStageIndex + 1} / {FORGING_STAGES.length}
            </span>
          </div>
        </div>

        {/* Right Panel: Technical Specification Readout */}
        <div className="flex flex-col justify-between rounded-[2px] border border-[#26262B] bg-[#141417] p-6 space-y-6">
          <div className="border-l-2 border-[#F97316] pl-4 space-y-3 my-auto">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.1em] text-[#F97316]">
              {activeStage.machineHeader}
            </p>
            <h4
              data-slot="simulator-stage-heading"
              className="font-heading text-[20px] font-bold leading-snug text-[#FFFFFF]"
            >
              {activeStage.heading}
            </h4>
            <p className="font-body text-[14px] leading-[1.6] text-[#A1A1AA]">
              {activeStage.description}
            </p>
          </div>

          <div className="border-t border-[#26262B] pt-4 flex items-center justify-between gap-2 font-mono text-[11px] text-[#8E8E93] tabular-nums">
            <span>RANGE: M3 × 8 – M16 × 150</span>
            <span>GRAIN: UNBROKEN FLOW</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ColdForgingSimulator;