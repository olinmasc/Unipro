"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";
import { usePrefersReducedMotion } from "@/lib/motion";
import { playConfigLatch, playMechanicalClick } from "@/lib/sound";

interface ForgingStage {
  index: string;
  shortTitle: string;
  title: string;
  equipment: string;
  grainFlowNote: string;
  metricBadge: string;
  headHalfHeight: number;
  headWidth: number;
  shankRadius: number;
  threadLength: number;
  hasHexFlats: boolean;
  hasChamfer: boolean;
  hasThreads: boolean;
}

const FORGING_STAGES: readonly ForgingStage[] = [
  {
    index: "01",
    shortTitle: "Wire Cut & Slug Prep",
    title: "01. Wire Cut & Slug Prep",
    equipment: "Precision Wire Straightener & Cutoff Shear",
    grainFlowNote:
      "Drawn stainless or alloy wire coil is straightened and sheared into an exact-volume cylindrical slug.",
    metricBadge: "Axial Wire Grain · Zero Porosity",
    headHalfHeight: 20,
    headWidth: 16,
    shankRadius: 20,
    threadLength: 0,
    hasHexFlats: false,
    hasChamfer: false,
    hasThreads: false,
  },
  {
    index: "02",
    shortTitle: "Primary Upset",
    title: "02. Primary Upset",
    equipment: "Multi-Station Header · Conical Pre-Form Punch",
    grainFlowNote:
      "First forging blow compresses the upper slug volume radially without bucking, keeping fiber flow continuous.",
    metricBadge: "Cold Upset Ratio <= 2.3x d",
    headHalfHeight: 33,
    headWidth: 34,
    shankRadius: 19,
    threadLength: 0,
    hasHexFlats: false,
    hasChamfer: false,
    hasThreads: false,
  },
  {
    index: "03",
    shortTitle: "Closed-Die Hex Head Form",
    title: "03. Closed-Die Hex Head Form",
    equipment: "Tungsten Carbide Hex Die Cavity · High-Speed Press",
    grainFlowNote:
      "Preformed bell enters the closed carbide hex cavity, forming crisp six-flat wrenching geometry and under-head fillet.",
    metricBadge: "In-House Carbide Die Tooling",
    headHalfHeight: 46,
    headWidth: 38,
    shankRadius: 19,
    threadLength: 0,
    hasHexFlats: true,
    hasChamfer: false,
    hasThreads: false,
  },
  {
    index: "04",
    shortTitle: "Flash Trim & Chamfer",
    title: "04. Flash Trim & Chamfer",
    equipment: "Trimming Die & Automatic Pointing Spindle",
    grainFlowNote:
      "Washer face, sharp external flats, and lead-in point chamfer are cleanly trimmed and pointed prior to threading.",
    metricBadge: "Machined Chamfer & Fillet Radius",
    headHalfHeight: 44,
    headWidth: 36,
    shankRadius: 18,
    threadLength: 0,
    hasHexFlats: true,
    hasChamfer: true,
    hasThreads: false,
  },
  {
    index: "05",
    shortTitle: "High-Speed Thread Rolling",
    title: "05. High-Speed Thread Rolling",
    equipment: "Reciprocating Flat-Die Thread Roller (M3–M16)",
    grainFlowNote:
      "Hardened dies cold-displace material into 60° helical thread roots, compacting grain fibers along pitch flanks for tensile fatigue life.",
    metricBadge: "Cold-Rolled Grain Flow Compression",
    headHalfHeight: 44,
    headWidth: 36,
    shankRadius: 18,
    threadLength: 165,
    hasHexFlats: true,
    hasChamfer: true,
    hasThreads: true,
  },
] as const;

/**
 * Interactive 5-stage Cold-Forging Process Scrubber & Grain-Flow Cross-Section
 * illustrating cold-forged bolt formation from wire slug to rolled thread.
 */
export function ColdForgingProcessScrubber() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [stageIndex, setStageIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (!isPlaying || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setStageIndex((prev) => (prev + 1) % FORGING_STAGES.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, [isPlaying, prefersReducedMotion]);

  const activeStage = FORGING_STAGES[stageIndex];

  const selectStage = (idx: number) => {
    const next = Math.max(0, Math.min(FORGING_STAGES.length - 1, idx));
    playConfigLatch();
    setIsPlaying(false);
    setStageIndex(next);
  };

  // Compute parametric cross-section coordinates on center axis y = 120
  const axisY = 120;
  const headRightX = 185;
  const headLeftX = headRightX - activeStage.headWidth;
  const tipX = 515;
  const chamferDx = activeStage.hasChamfer ? 14 : 0;
  const rHead = activeStage.headHalfHeight;
  const rShank = activeStage.shankRadius;

  const silhouettePath =
    stageIndex === 0
      ? `M ${headLeftX} ${axisY - rShank} L ${tipX} ${axisY - rShank} L ${tipX} ${axisY + rShank} L ${headLeftX} ${axisY + rShank} Z`
      : `M ${headLeftX} ${axisY - rHead} L ${headRightX} ${axisY - rHead} Q ${headRightX + 6} ${axisY - rShank} ${headRightX + 14} ${axisY - rShank} L ${tipX - chamferDx} ${axisY - rShank} L ${tipX} ${axisY - rShank + chamferDx * 0.55} L ${tipX} ${axisY + rShank - chamferDx * 0.55} L ${tipX - chamferDx} ${axisY + rShank} L ${headRightX + 14} ${axisY + rShank} Q ${headRightX + 6} ${axisY + rShank} ${headRightX} ${axisY + rHead} L ${headLeftX} ${axisY + rHead} Z`;

  // Continuous forged grain-flow streamlines following head upset curvature
  const grainTopPath = `M ${headLeftX + 6} ${axisY - rHead * 0.55} C ${headRightX - 8} ${axisY - rHead * 0.45}, ${headRightX - 2} ${axisY - rShank * 0.52}, ${headRightX + 26} ${axisY - rShank * 0.5} L ${tipX - 8} ${axisY - rShank * 0.5}`;
  const grainMidPath = `M ${headLeftX + 6} ${axisY} L ${tipX - 6} ${axisY}`;
  const grainBotPath = `M ${headLeftX + 6} ${axisY + rHead * 0.55} C ${headRightX - 8} ${axisY + rHead * 0.45}, ${headRightX - 2} ${axisY + rShank * 0.52}, ${headRightX + 26} ${axisY + rShank * 0.5} L ${tipX - 8} ${axisY + rShank * 0.5}`;

  const threadStart = tipX - chamferDx - activeStage.threadLength;
  const threadTicks = activeStage.hasThreads ? 13 : 0;

  return (
    <div
      data-slot="forging-scrubber"
      className="rounded-[2px] border border-[#3C3E39] bg-[#191A18] p-5 md:p-6 space-y-5"
    >
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2D2F2B] pb-4">
        <div className="space-y-1">
          <span className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.08em] text-orange-on-dark">
            MULTI-STAGE COLD FORGING SIMULATOR
          </span>
          <h3 className="font-heading text-[1.125rem] font-bold text-[#F5F3EE]">
            From Raw Wire Slug to Cold-Rolled Bolt
          </h3>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {!prefersReducedMotion && (
            <button
              type="button"
              onClick={() => {
                playMechanicalClick();
                setIsPlaying((prev) => !prev);
              }}
              aria-pressed={isPlaying}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-[2px] border border-[#474943] bg-[#242522] px-3 font-body text-[0.75rem] font-semibold text-[#F5F3EE] hover:border-orange cursor-pointer"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-3.5 w-3.5 text-orange-on-dark" strokeWidth={1.8} aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="h-3.5 w-3.5 text-orange-on-dark" strokeWidth={1.8} aria-hidden="true" />
                  <span>Auto-Cycle</span>
                </>
              )}
            </button>
          )}
          <button
            type="button"
            aria-label="Previous forging stage"
            onClick={() => selectStage((stageIndex - 1 + FORGING_STAGES.length) % FORGING_STAGES.length)}
            className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-[2px] border border-[#474943] bg-[#242522] text-[#F5F3EE] hover:border-orange cursor-pointer"
          >
            <ChevronLeft className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next forging stage"
            onClick={() => selectStage((stageIndex + 1) % FORGING_STAGES.length)}
            className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-[2px] border border-[#474943] bg-[#242522] text-[#F5F3EE] hover:border-orange cursor-pointer"
          >
            <ChevronRight className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 5-Stage Tabs */}
      <div
        role="tablist"
        aria-label="Cold forging manufacturing stages"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2"
      >
        {FORGING_STAGES.map((stage, idx) => {
          const active = idx === stageIndex;
          return (
            <button
              key={stage.index}
              type="button"
              role="tab"
              aria-selected={active}
              data-forging-stage={stage.index}
              onClick={() => selectStage(idx)}
              className={cn(
                "flex items-center gap-2 rounded-[2px] border px-3 py-2.5 text-left font-body text-[0.75rem] font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-orange",
                active
                  ? "border-orange bg-[#242522] text-[#FFFFFF]"
                  : "border-[#2D2F2B] bg-[#141514] text-[#A8AAA5] hover:border-[#474943] hover:text-[#F5F3EE]"
              )}
            >
              <span
                className={cn(
                  "font-mono text-[0.75rem] tabular-nums",
                  active ? "text-orange-on-dark" : "text-[#7A7C76]"
                )}
              >
                {stage.index}
              </span>
              <span className="truncate">{stage.shortTitle}</span>
            </button>
          );
        })}
      </div>

      {/* Animated SVG Cross-Section + Info Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-8 rounded-[2px] border border-[#2D2F2B] bg-[#0E0F10] p-4">
          <svg
            viewBox="0 0 600 240"
            className="h-[190px] sm:h-[220px] w-full"
            role="img"
            aria-label={`Cross-section schematic of ${activeStage.title} showing metallic grain flow lines`}
          >
            <defs>
              <pattern
                id="forging-grid"
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 20 0 L 0 0 0 20"
                  fill="none"
                  stroke="#1B1D1B"
                  strokeWidth="1"
                />
              </pattern>
            </defs>

            <rect width="600" height="240" fill="url(#forging-grid)" />

            {/* Die reference lines */}
            <line
              x1="48"
              y1={axisY}
              x2="556"
              y2={axisY}
              stroke="#474943"
              strokeWidth="1"
              strokeDasharray="10 4 2 4"
            />

            {/* Forged Metallic Body Silhouette */}
            <path
              d={silhouettePath}
              fill="#2B2E2B"
              stroke="#C8C9C3"
              strokeWidth="1.6"
              className="transition-all duration-500 ease-[var(--ease-out)]"
            />

            {/* Hex Flat Section Lines in Closed Die / Trim / Thread stages */}
            {activeStage.hasHexFlats && (
              <g stroke="#8E918A" strokeWidth="1" className="transition-opacity duration-300">
                <line
                  x1={headLeftX}
                  y1={axisY - rHead * 0.5}
                  x2={headRightX}
                  y2={axisY - rHead * 0.5}
                />
                <line
                  x1={headLeftX}
                  y1={axisY + rHead * 0.5}
                  x2={headRightX}
                  y2={axisY + rHead * 0.5}
                />
              </g>
            )}

            {/* Continuous Grain-Flow Streamlines */}
            <g
              fill="none"
              stroke="#E87532"
              strokeWidth="1.3"
              strokeDasharray="6 4"
              className="transition-all duration-500 ease-[var(--ease-out)]"
            >
              <path d={grainTopPath} />
              <path d={grainMidPath} strokeOpacity="0.65" />
              <path d={grainBotPath} />
            </g>

            {/* Rolled Thread Profile in Stage 05 */}
            {threadTicks > 0 && (
              <g stroke="#F49357" strokeWidth="1.2">
                {Array.from({ length: threadTicks }).map((_, tIdx) => {
                  const tx = threadStart + tIdx * 12;
                  return (
                    <g key={tIdx}>
                      <line
                        x1={tx}
                        y1={axisY - rShank - 2}
                        x2={tx + 6}
                        y2={axisY + rShank + 2}
                      />
                    </g>
                  );
                })}
              </g>
            )}

            {/* Stage Index Telemetry Label */}
            <text
              x="24"
              y="32"
              fill="#F49357"
              fontSize="11"
              fontWeight="700"
              fontFamily="var(--font-inter), sans-serif"
            >
              {activeStage.index} · {activeStage.metricBadge.toUpperCase()}
            </text>
          </svg>

          {/* Interactive Range Scrubber Slider */}
          <div className="mt-3 flex items-center gap-3 border-t border-[#232523] pt-3">
            <label
              htmlFor="forging-stage-range"
              className="font-mono text-[0.75rem] font-semibold uppercase text-[#A8AAA5] shrink-0"
            >
              Scrub Stage:
            </label>
            <input
              id="forging-stage-range"
              type="range"
              min={0}
              max={FORGING_STAGES.length - 1}
              step={1}
              value={stageIndex}
              onChange={(e) => selectStage(Number(e.target.value))}
              className="h-2.5 w-full cursor-pointer accent-orange"
            />
            <span className="font-mono text-[0.75rem] font-bold text-[#F5F3EE] tabular-nums shrink-0">
              {stageIndex + 1} / {FORGING_STAGES.length}
            </span>
          </div>
        </div>

        {/* Active Stage Engineering Readout */}
        <div className="lg:col-span-4 space-y-3 border-l-2 border-orange pl-4 py-1">
          <p className="font-mono text-[0.75rem] font-semibold uppercase tracking-[0.06em] text-orange-on-dark">
            {activeStage.equipment}
          </p>
          <h4 className="font-heading text-[1.125rem] font-bold text-[#FFFFFF]">
            {activeStage.title}
          </h4>
          <p className="font-body text-[0.875rem] leading-6 text-[#D8D7D2]">
            {activeStage.grainFlowNote}
          </p>
        </div>
      </div>
    </div>
  );
}
