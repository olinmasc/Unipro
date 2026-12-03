"use client";

import { useState } from "react";
import {
  DEFAULT_HEX_BOLT_DIAMETER,
  formatAcrossFlatsMm,
  formatHeadHeightMm,
  formatPitchMm,
  getHexBoltDimensionByDiameter,
} from "@/data/hex-bolt-dimensions";
import { cn } from "@/lib/cn";
import { playConfigLatch, playHoverTick } from "@/lib/sound";

type DimensionKey = "s" | "k" | "P" | "d" | "L";

const SAMPLE_M8 = getHexBoltDimensionByDiameter(DEFAULT_HEX_BOLT_DIAMETER);

const CALLOUT_DETAILS: Record<
  DimensionKey,
  { symbol: string; title: string; sample: string }
> = {
  s: {
    symbol: "s",
    title: "Across Flats",
    sample: `${SAMPLE_M8.diameter} sample: ${formatAcrossFlatsMm(SAMPLE_M8.s)} mm`,
  },
  k: {
    symbol: "k",
    title: "Head Height",
    sample: `${SAMPLE_M8.diameter} sample: ${formatHeadHeightMm(SAMPLE_M8.k)} mm`,
  },
  P: {
    symbol: "P",
    title: "Thread Pitch",
    sample: `${SAMPLE_M8.diameter} sample: ${formatPitchMm(SAMPLE_M8.P)} mm`,
  },
  d: {
    symbol: "d",
    title: "Nominal Diameter",
    sample: `${SAMPLE_M8.diameter} sample: ${SAMPLE_M8.d} mm`,
  },
  L: {
    symbol: "L",
    title: "Nominal Length",
    sample: "Plant envelope: 8–150 mm (per RFQ)",
  },
};

/**
 * Interactive technical blueprint orthographic reference for the Hero right column.
 * Clicking or hovering callout chips (s, k, P, d, L) highlights the corresponding
 * CAD witness lines and shows verified M8 sample values from Catalogue Page 4, Table 1.
 */
export function HeroBlueprintVisual() {
  const [activeDim, setActiveDim] = useState<DimensionKey>("P");

  const selectDim = (dim: DimensionKey) => {
    if (activeDim !== dim) {
      playConfigLatch();
      setActiveDim(dim);
    }
  };

  const activeInfo = CALLOUT_DETAILS[activeDim];

  const strokeFor = (dim: DimensionKey, defaultStroke = "#242522") =>
    activeDim === dim ? "#E87532" : defaultStroke;
  const textFillFor = (dim: DimensionKey) =>
    activeDim === dim ? "#B84E12" : "#242522";

  return (
    <figure className="w-full border border-border-strong bg-surface rounded-[2px] overflow-hidden shadow-[0_12px_32px_-20px_rgba(36,37,34,0.22)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline bg-canvas px-4 py-2.5 text-[0.75rem] font-semibold tracking-[0.08em] uppercase text-ink-secondary">
        <span className="inline-flex items-center gap-2">
          <span
            className="h-2 w-2 bg-orange inline-block shrink-0"
            aria-hidden="true"
          />
          <span>Interactive Blueprint</span>
        </span>
        <span className="tabular-nums whitespace-nowrap shrink-0">DWG: UF-HEX-01</span>
      </div>

      {/* Interactive Callout Selector Strip */}
      <div
        role="group"
        aria-label="Inspect symbolic CAD dimension callout"
        className="flex flex-wrap items-center justify-between gap-2 border-b border-border-hairline bg-surface px-4 py-2.5"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          {(["s", "k", "P", "d", "L"] as const).map((dim) => {
            const isSelected = activeDim === dim;
            return (
              <button
                key={dim}
                type="button"
                aria-pressed={isSelected}
                onClick={() => selectDim(dim)}
                onMouseEnter={() => {
                  playHoverTick();
                  setActiveDim(dim);
                }}
                className={cn(
                  "inline-flex h-8 min-w-[34px] items-center justify-center rounded-[2px] border px-2.5 font-body text-[0.75rem] font-semibold unipro-press transition-[background-color,border-color,color,transform] duration-150 cursor-pointer",
                  isSelected
                    ? "border-charcoal bg-charcoal text-ink-on-dark"
                    : "border-border-hairline bg-canvas/70 text-charcoal hover:border-charcoal"
                )}
              >
                {dim}
              </button>
            );
          })}
        </div>
        <div
          key={activeDim}
          className="font-body text-[0.75rem] text-charcoal tabular-nums unipro-panel-in"
        >
          <span className="font-semibold text-orange-text">
            {activeInfo.title}:
          </span>{" "}
          {activeInfo.sample}
        </div>
      </div>

      <div className="relative aspect-[4/3] w-full bg-surface p-4 md:p-6">
        <svg
          viewBox="0 0 480 340"
          className="h-full w-full"
          role="img"
          aria-label="Orthographic engineering blueprint schematic of a hex bolt showing symbolic dimension callouts s, k, d, P, and L"
        >
          <defs>
            <pattern
              id="blueprint-grid"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke="#ECE9E2"
                strokeWidth="1"
              />
            </pattern>
          </defs>

          <rect width="480" height="340" fill="url(#blueprint-grid)" />
          <rect
            x="10"
            y="10"
            width="460"
            height="320"
            fill="none"
            stroke="#D8D7D2"
            strokeWidth="1"
          />

          <line
            x1="28"
            y1="170"
            x2="452"
            y2="170"
            stroke="#A8AAA5"
            strokeWidth="1"
            strokeDasharray="10 4 2 4"
          />

          {/* LEFT VIEW: Hex Head End Profile */}
          <g transform="translate(88, 170)">
            <line
              x1="0"
              y1="-80"
              x2="0"
              y2="80"
              stroke="#A8AAA5"
              strokeWidth="1"
              strokeDasharray="8 4 2 4"
            />
            <polygon
              points="0,-54 46.8,-27 46.8,27 0,54 -46.8,27 -46.8,-27"
              fill={activeDim === "s" ? "rgba(232,117,50,0.12)" : "#F5F3EE"}
              stroke={activeDim === "s" ? "#B84E12" : "#242522"}
              strokeWidth="1.5"
              className="unipro-blueprint-stroke transition-colors duration-200"
            />
            <circle
              cx="0"
              cy="0"
              r="40"
              fill="none"
              stroke="#242522"
              strokeWidth="1"
              className="unipro-blueprint-stroke"
            />
            <circle
              cx="0"
              cy="0"
              r="22"
              fill="none"
              stroke="#A8AAA5"
              strokeWidth="1"
              strokeDasharray="4 3"
            />
            <circle cx="0" cy="0" r="3" fill="#E87532" />

            {/* Dimension 's' (Across Flats) */}
            <g className="cursor-pointer" onClick={() => selectDim("s")}>
              <line
                x1="-46.8"
                y1="-30"
                x2="-46.8"
                y2="-72"
                stroke={strokeFor("s", "#A8AAA5")}
                strokeWidth={activeDim === "s" ? "1.3" : "0.9"}
              />
              <line
                x1="46.8"
                y1="-30"
                x2="46.8"
                y2="-72"
                stroke={strokeFor("s", "#A8AAA5")}
                strokeWidth={activeDim === "s" ? "1.3" : "0.9"}
              />
              <line
                x1="-46.8"
                y1="-65"
                x2="46.8"
                y2="-65"
                stroke={strokeFor("s")}
                strokeWidth={activeDim === "s" ? "1.5" : "1"}
              />
              <polygon points="-46.8,-65 -40.8,-67.5 -40.8,-62.5" fill={strokeFor("s")} />
              <polygon points="46.8,-65 40.8,-67.5 40.8,-62.5" fill={strokeFor("s")} />
              <rect x="-9" y="-76" width="18" height="16" fill="#FFFFFF" />
              <text
                x="0"
                y="-64"
                textAnchor="middle"
                fill={textFillFor("s")}
                fontSize="12"
                fontWeight="700"
                fontFamily="var(--font-inter), sans-serif"
              >
                s
              </text>
            </g>
          </g>

          {/* RIGHT VIEW: Hex Bolt Side Elevation */}
          <g transform="translate(185, 170)">
            {/* Active zone highlight overlays */}
            {activeDim === "k" && (
              <rect
                x="-2"
                y="-52"
                width="40"
                height="104"
                fill="rgba(232,117,50,0.14)"
                stroke="#E87532"
                strokeWidth="1"
              />
            )}
            {activeDim === "P" && (
              <rect
                x="148"
                y="-26"
                width="30"
                height="52"
                fill="rgba(232,117,50,0.14)"
                stroke="#E87532"
                strokeWidth="1"
              />
            )}
            {activeDim === "d" && (
              <rect
                x="108"
                y="-24"
                width="144"
                height="48"
                fill="rgba(232,117,50,0.1)"
                stroke="#E87532"
                strokeWidth="1"
                strokeDasharray="4 3"
              />
            )}
            {activeDim === "L" && (
              <rect
                x="36"
                y="-24"
                width="216"
                height="48"
                fill="rgba(232,117,50,0.1)"
                stroke="#E87532"
                strokeWidth="1"
                strokeDasharray="4 3"
              />
            )}
            <rect
              x="0"
              y="-50"
              width="36"
              height="100"
              fill="#F5F3EE"
              stroke="#242522"
              strokeWidth="1.5"
              className="unipro-blueprint-stroke"
            />
            <line x1="0" y1="-25" x2="36" y2="-25" stroke="#242522" strokeWidth="1" />
            <line x1="0" y1="25" x2="36" y2="25" stroke="#242522" strokeWidth="1" />

            <path
              d="M 36 -22 L 242 -22 L 250 -16 L 250 16 L 242 22 L 36 22 Z"
              fill="#FFFFFF"
              stroke="#242522"
              strokeWidth="1.5"
              className="unipro-blueprint-stroke"
            />

            <line x1="108" y1="-22" x2="108" y2="22" stroke="#A8AAA5" strokeWidth="1" />
            <line x1="108" y1="-17" x2="246" y2="-17" stroke="#575953" strokeWidth="0.9" />
            <line x1="108" y1="17" x2="246" y2="17" stroke="#575953" strokeWidth="0.9" />

            <g stroke="#A8AAA5" strokeWidth="0.9">
              <line x1="120" y1="-22" x2="124" y2="22" />
              <line x1="132" y1="-22" x2="136" y2="22" />
              <line x1="144" y1="-22" x2="148" y2="22" />
              <line x1="156" y1="-22" x2="160" y2="22" />
              <line x1="168" y1="-22" x2="172" y2="22" />
              <line x1="180" y1="-22" x2="184" y2="22" />
              <line x1="192" y1="-22" x2="196" y2="22" />
              <line x1="204" y1="-22" x2="208" y2="22" />
              <line x1="216" y1="-22" x2="220" y2="22" />
              <line x1="228" y1="-22" x2="232" y2="22" />
              <line x1="240" y1="-22" x2="244" y2="22" />
            </g>

            {/* Dimension 'k' (Head Height) */}
            <g className="cursor-pointer" onClick={() => selectDim("k")}>
              <line x1="0" y1="-54" x2="0" y2="-82" stroke={strokeFor("k", "#A8AAA5")} strokeWidth={activeDim === "k" ? "1.3" : "0.9"} />
              <line x1="36" y1="-54" x2="36" y2="-82" stroke={strokeFor("k", "#A8AAA5")} strokeWidth={activeDim === "k" ? "1.3" : "0.9"} />
              <line x1="0" y1="-74" x2="36" y2="-74" stroke={strokeFor("k")} strokeWidth={activeDim === "k" ? "1.5" : "1"} />
              <polygon points="0,-74 6,-76.5 6,-71.5" fill={strokeFor("k")} />
              <polygon points="36,-74 30,-76.5 30,-71.5" fill={strokeFor("k")} />
              <rect x="10" y="-96" width="16" height="16" fill="#FFFFFF" />
              <text
                x="18"
                y="-84"
                textAnchor="middle"
                fill={textFillFor("k")}
                fontSize="12"
                fontWeight="700"
                fontFamily="var(--font-inter), sans-serif"
              >
                k
              </text>
            </g>

            {/* Dimension 'P' (Pitch Callout) */}
            <g className="cursor-pointer" onClick={() => selectDim("P")}>
              <line x1="156" y1="-26" x2="156" y2="-58" stroke={strokeFor("P", "#A8AAA5")} strokeWidth={activeDim === "P" ? "1.3" : "0.9"} />
              <line x1="168" y1="-26" x2="168" y2="-58" stroke={strokeFor("P", "#A8AAA5")} strokeWidth={activeDim === "P" ? "1.3" : "0.9"} />
              <line x1="142" y1="-50" x2="182" y2="-50" stroke={strokeFor("P", "#242522")} strokeWidth={activeDim === "P" ? "1.5" : "1"} />
              <rect x="154" y="-72" width="16" height="16" fill="#FFFFFF" />
              <text
                x="162"
                y="-60"
                textAnchor="middle"
                fill={textFillFor("P")}
                fontSize="12"
                fontWeight="700"
                fontFamily="var(--font-inter), sans-serif"
              >
                P
              </text>
            </g>

            {/* Dimension 'd' (Thread Diameter) */}
            <g className="cursor-pointer" onClick={() => selectDim("d")}>
              <line x1="254" y1="-22" x2="274" y2="-22" stroke={strokeFor("d", "#A8AAA5")} strokeWidth={activeDim === "d" ? "1.3" : "0.9"} />
              <line x1="254" y1="22" x2="274" y2="22" stroke={strokeFor("d", "#A8AAA5")} strokeWidth={activeDim === "d" ? "1.3" : "0.9"} />
              <line x1="266" y1="-22" x2="266" y2="22" stroke={strokeFor("d")} strokeWidth={activeDim === "d" ? "1.5" : "1"} />
              <polygon points="266,-22 263.5,-16 268.5,-16" fill={strokeFor("d")} />
              <polygon points="266,22 263.5,16 268.5,16" fill={strokeFor("d")} />
              <rect x="272" y="-8" width="14" height="16" fill="#FFFFFF" />
              <text
                x="279"
                y="4"
                textAnchor="middle"
                fill={textFillFor("d")}
                fontSize="12"
                fontWeight="700"
                fontFamily="var(--font-inter), sans-serif"
              >
                d
              </text>
            </g>

            {/* Dimension 'L' (Symbolic Length) */}
            <g className="cursor-pointer" onClick={() => selectDim("L")}>
              <line x1="36" y1="26" x2="36" y2="86" stroke={strokeFor("L", "#A8AAA5")} strokeWidth={activeDim === "L" ? "1.3" : "0.9"} />
              <line x1="250" y1="20" x2="250" y2="86" stroke={strokeFor("L", "#A8AAA5")} strokeWidth={activeDim === "L" ? "1.3" : "0.9"} />
              <line x1="36" y1="78" x2="250" y2="78" stroke={strokeFor("L")} strokeWidth={activeDim === "L" ? "1.5" : "1"} />
              <polygon points="36,78 42,75.5 42,80.5" fill={strokeFor("L")} />
              <polygon points="250,78 244,75.5 244,80.5" fill={strokeFor("L")} />
              <rect x="134" y="69" width="18" height="16" fill="#FFFFFF" />
              <text
                x="143"
                y="81"
                textAnchor="middle"
                fill={textFillFor("L")}
                fontSize="12"
                fontWeight="700"
                fontFamily="var(--font-inter), sans-serif"
              >
                L
              </text>
            </g>
          </g>
        </svg>
      </div>

      <figcaption className="flex flex-wrap items-center justify-between gap-2 border-t border-border-hairline bg-canvas px-4 py-2.5 text-[0.75rem] text-ink-secondary">
        <span>
          Click any dimension (<code className="text-charcoal font-medium">s</code>,{" "}
          <code className="text-charcoal font-medium">k</code>,{" "}
          <code className="text-charcoal font-medium">P</code>,{" "}
          <code className="text-charcoal font-medium">d</code>,{" "}
          <code className="text-charcoal font-medium">L</code>) · Not to scale
        </span>
        <span className="tabular-nums font-medium text-charcoal">
          Unit: mm
        </span>
      </figcaption>
    </figure>
  );
}
