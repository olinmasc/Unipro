"use client";

import { useMemo } from "react";
import { Html, Line } from "@react-three/drei";
import { type ViewerThemeMode } from "../animation/animation-types";
import { type Vec3Tuple } from "../core/viewer-types";

export interface DimensionAnnotationItem {
  id: string;
  symbol: string;
  valueText: string;
  unit?: string;
  descriptor: string;
  labelPosition: Vec3Tuple;
  /** Pairs of endpoints [start, end, start2, end2, ...] for witness/dimension/leader lines. */
  lineSegments: readonly Vec3Tuple[];
  /** Use industrial-orange accent line & border styling. */
  accent?: boolean;
}

export interface AnnotationCalloutBadgeProps {
  position: Vec3Tuple;
  symbol: string;
  valueText: string;
  unit?: string;
  descriptor: string;
  accent?: boolean;
  theme?: ViewerThemeMode;
}

/**
 * Shared Unipro engineering-drawing callout badge rendered inside a 3D viewport.
 * Pointer events are disabled so labels never block orbit/touch gestures.
 */
export function AnnotationCalloutBadge({
  position,
  symbol,
  valueText,
  unit = "mm",
  descriptor,
  accent = false,
  theme = "studio-light",
}: AnnotationCalloutBadgeProps) {
  const isDark = theme === "cinematic-dark";

  const containerClass = isDark
    ? accent
      ? "inline-flex items-center gap-1.5 border border-[#E87532] bg-[#161716]/95 px-2 py-0.5 rounded-[2px] whitespace-nowrap select-none shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
      : "inline-flex items-center gap-1.5 border border-[#575953] bg-[#161716]/95 px-2 py-0.5 rounded-[2px] whitespace-nowrap select-none shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
    : accent
      ? "inline-flex items-center gap-1.5 border border-[#E87532] bg-[#FFFFFF]/98 px-2 py-0.5 rounded-[2px] whitespace-nowrap select-none shadow-[0_2px_6px_rgba(36,37,34,0.08)]"
      : "inline-flex items-center gap-1.5 border border-[#242522] bg-[#FFFFFF]/98 px-2 py-0.5 rounded-[2px] whitespace-nowrap select-none shadow-[0_2px_6px_rgba(36,37,34,0.08)]";

  const symbolClass = isDark
    ? accent
      ? "font-body text-[0.625rem] sm:text-[0.6875rem] font-bold text-[#F08C4E]"
      : "font-body text-[0.625rem] sm:text-[0.6875rem] font-bold text-[#F5F3EE]"
    : accent
      ? "font-body text-[0.625rem] sm:text-[0.6875rem] font-bold text-[#B84E12]"
      : "font-body text-[0.625rem] sm:text-[0.6875rem] font-bold text-[#242522]";

  const valueClass = isDark
    ? "font-body text-[0.625rem] sm:text-[0.6875rem] font-semibold text-[#F5F3EE] tabular-nums"
    : "font-body text-[0.625rem] sm:text-[0.6875rem] font-semibold text-[#242522] tabular-nums";

  const descriptorClass = isDark
    ? "font-body text-[0.5625rem] sm:text-[0.625rem] font-medium text-[#A8AAA5]"
    : "font-body text-[0.5625rem] sm:text-[0.625rem] font-medium text-[#575953]";

  return (
    <Html
      position={position}
      center
      zIndexRange={[10, 0]}
      style={{ pointerEvents: "none" }}
    >
      <div className={containerClass}>
        <span className={symbolClass}>{symbol}</span>
        <span className={valueClass}>
          {unit ? `${valueText} ${unit}` : valueText}
        </span>
        <span className={descriptorClass}>· {descriptor}</span>
      </div>
    </Html>
  );
}

export interface DimensionAnnotationsProps {
  annotations: readonly DimensionAnnotationItem[];
  theme?: ViewerThemeMode;
}

/**
 * Reusable 3D dimension annotation renderer for any fastener model.
 * Batches primary and industrial-orange (#E87532) line segments into at most
 * two WebGL Line draw calls and adapts contrast cleanly for light or dark studio stages.
 */
export function DimensionAnnotations({
  annotations,
  theme = "studio-light",
}: DimensionAnnotationsProps) {
  const { darkSegments, accentSegments } = useMemo(() => {
    const dark: Vec3Tuple[] = [];
    const accent: Vec3Tuple[] = [];

    for (const item of annotations) {
      if (item.accent) {
        accent.push(...item.lineSegments);
      } else {
        dark.push(...item.lineSegments);
      }
    }

    return { darkSegments: dark, accentSegments: accent };
  }, [annotations]);

  if (annotations.length === 0) return null;

  const primaryLineColor =
    theme === "cinematic-dark" ? "#D8D7D2" : "#242522";

  return (
    <group>
      {darkSegments.length > 0 && (
        <Line
          points={darkSegments}
          segments
          color={primaryLineColor}
          lineWidth={1.15}
        />
      )}
      {accentSegments.length > 0 && (
        <Line
          points={accentSegments}
          segments
          color="#E87532"
          lineWidth={1.35}
        />
      )}

      {annotations.map((item) => (
        <AnnotationCalloutBadge
          key={item.id}
          position={item.labelPosition}
          symbol={item.symbol}
          valueText={item.valueText}
          unit={item.unit}
          descriptor={item.descriptor}
          accent={item.accent}
          theme={theme}
        />
      ))}
    </group>
  );
}
