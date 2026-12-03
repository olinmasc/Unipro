"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Line } from "@react-three/drei";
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
 * Projected 3D engineering-drawing callout badge rendered into the Canvas host
 * without creating nested React roots (avoids React 19 synchronous unmount race).
 * Uses GPU translate3d positioning updated directly inside useFrame.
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
  const anchorRef = useRef<THREE.Group | null>(null);
  const badgeElRef = useRef<HTMLDivElement | null>(null);
  const worldVecRef = useRef(new THREE.Vector3());
  const lastCoordsRef = useRef<{ x: number; y: number; visible: boolean }>({
    x: -9999,
    y: -9999,
    visible: false,
  });

  const gl = useThree((state) => state.gl);
  const camera = useThree((state) => state.camera);
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);

  useEffect(() => {
    const host = gl.domElement.parentElement;
    if (!host) return;

    const isDark = theme === "cinematic-dark";
    const wrapper = document.createElement("div");
    wrapper.setAttribute("aria-hidden", "true");
    wrapper.style.position = "absolute";
    wrapper.style.top = "0";
    wrapper.style.left = "0";
    wrapper.style.pointerEvents = "none";
    wrapper.style.zIndex = "10";
    wrapper.style.opacity = "0";
    wrapper.style.willChange = "transform";

    const pill = document.createElement("div");
    pill.className = isDark
      ? accent
        ? "inline-flex items-center gap-1.5 border border-[#E87532] bg-[#161716]/95 px-2.5 py-0.5 rounded-[2px] whitespace-nowrap select-none shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
        : "inline-flex items-center gap-1.5 border border-[#575953] bg-[#161716]/95 px-2.5 py-0.5 rounded-[2px] whitespace-nowrap select-none shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
      : accent
        ? "inline-flex items-center gap-1.5 border border-[#E87532] bg-[#FFFFFF]/98 px-2.5 py-0.5 rounded-[2px] whitespace-nowrap select-none shadow-[0_2px_6px_rgba(36,37,34,0.08)]"
        : "inline-flex items-center gap-1.5 border border-[#242522] bg-[#FFFFFF]/98 px-2.5 py-0.5 rounded-[2px] whitespace-nowrap select-none shadow-[0_2px_6px_rgba(36,37,34,0.08)]";

    const symbolSpan = document.createElement("span");
    symbolSpan.className = isDark
      ? accent
        ? "font-body text-[0.75rem] font-bold text-[#F49357]"
        : "font-body text-[0.75rem] font-bold text-[#F5F3EE]"
      : accent
        ? "font-body text-[0.75rem] font-bold text-[#B84E12]"
        : "font-body text-[0.75rem] font-bold text-[#242522]";
    symbolSpan.textContent = symbol;

    const valueSpan = document.createElement("span");
    valueSpan.className = isDark
      ? "font-body text-[0.75rem] font-semibold text-[#F5F3EE] tabular-nums"
      : "font-body text-[0.75rem] font-semibold text-[#242522] tabular-nums";
    valueSpan.textContent = unit ? `${valueText} ${unit}` : valueText;

    const descSpan = document.createElement("span");
    descSpan.className = isDark
      ? "font-body text-[0.75rem] font-medium text-[#A8AAA5]"
      : "font-body text-[0.75rem] font-medium text-[#575953]";
    descSpan.textContent = `· ${descriptor}`;

    pill.appendChild(symbolSpan);
    pill.appendChild(valueSpan);
    pill.appendChild(descSpan);
    wrapper.appendChild(pill);
    host.appendChild(wrapper);

    badgeElRef.current = wrapper;
    lastCoordsRef.current = { x: -9999, y: -9999, visible: false };
    invalidate();

    return () => {
      badgeElRef.current = null;
      wrapper.remove();
    };
  }, [gl, theme, accent, symbol, valueText, unit, descriptor, invalidate]);

  useFrame(() => {
    const anchor = anchorRef.current;
    const el = badgeElRef.current;
    if (!anchor || !el || size.width <= 0 || size.height <= 0) return;

    anchor.updateWorldMatrix(true, false);
    const v = worldVecRef.current;
    anchor.getWorldPosition(v);
    v.project(camera);

    const rawX = (v.x * 0.5 + 0.5) * size.width;
    const rawY = (-v.y * 0.5 + 0.5) * size.height;

    const isNearViewport =
      v.z >= -1 &&
      v.z <= 1 &&
      rawX >= -140 &&
      rawX <= size.width + 140 &&
      rawY >= -80 &&
      rawY <= size.height + 80;

    const pillEl = el.firstElementChild as HTMLElement | null;
    const halfW = pillEl ? pillEl.offsetWidth / 2 + 10 : 76;
    const minX = Math.min(size.width / 2, halfW);
    const maxX = Math.max(size.width / 2, size.width - halfW);
    const x = Math.max(minX, Math.min(maxX, rawX));
    const y = Math.max(22, Math.min(size.height - 56, rawY));
    const isVisible = isNearViewport;

    const prev = lastCoordsRef.current;
    if (isVisible !== prev.visible) {
      el.style.opacity = isVisible ? "1" : "0";
      prev.visible = isVisible;
    }

    if (
      isVisible &&
      (Math.abs(x - prev.x) > 0.25 || Math.abs(y - prev.y) > 0.25)
    ) {
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
      prev.x = x;
      prev.y = y;
    }
  });

  return <group ref={anchorRef} position={position} />;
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
