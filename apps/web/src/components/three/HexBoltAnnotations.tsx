"use client";

import { useMemo } from "react";
import {
  formatAcrossFlatsMm,
  formatHeadHeightMm,
  formatPitchMm,
  type HexBoltDimensionRecord,
} from "@/data/hex-bolt-dimensions";
import {
  DimensionAnnotations,
  type DimensionAnnotationItem,
} from "./annotations/DimensionAnnotations";
import { type ViewerThemeMode } from "./animation/animation-types";
import { type Vec3Tuple } from "./core/viewer-types";
import { type HexBoltSceneLayout } from "./hexBoltGeometry";

export interface HexBoltAnnotationsProps {
  spec: HexBoltDimensionRecord;
  layout: HexBoltSceneLayout;
  theme?: ViewerThemeMode;
}

/**
 * Computes engineering-drawing leader lines and badges for the four Catalogue
 * Table 1 Hex Bolt dimensions (d, P, k, s) and renders them via the shared
 * DimensionAnnotations layer.
 */
export function HexBoltAnnotations({
  spec,
  layout,
  theme = "studio-light",
}: HexBoltAnnotationsProps) {
  const {
    acrossFlatsHalf,
    cornersRadius,
    topCircleRadius,
    headBackZ,
    headTopZ,
    shankRadius,
    threadStartZ,
    threadEndZ,
    pitchScene,
    pitchCrestZ1,
    pitchCrestZ2,
  } = layout;

  const annotations = useMemo<readonly DimensionAnnotationItem[]>(() => {
    const headMidZ = 0.5 * (headBackZ + headTopZ);
    const tick = 0.045;

    // 1. k — head height (placed cleanly above head along +Y)
    const yK = cornersRadius + 0.34;
    const kSegments: Vec3Tuple[] = [
      [0, acrossFlatsHalf + 0.03, headBackZ],
      [0, yK + tick, headBackZ],
      [0, topCircleRadius + 0.03, headTopZ],
      [0, yK + tick, headTopZ],
      [0, yK, headBackZ],
      [0, yK, headTopZ],
      [0, yK - tick, headBackZ - tick],
      [0, yK + tick, headBackZ + tick],
      [0, yK - tick, headTopZ - tick],
      [0, yK + tick, headTopZ + tick],
    ];

    // 2. s — width across flats (offset to -X side of head, measuring +/-acrossFlatsHalf)
    const xS = -(cornersRadius + 0.34);
    const sSegments: Vec3Tuple[] = [
      [-0.04, acrossFlatsHalf, headMidZ],
      [xS - tick, acrossFlatsHalf, headMidZ],
      [-0.04, -acrossFlatsHalf, headMidZ],
      [xS - tick, -acrossFlatsHalf, headMidZ],
      [xS, -acrossFlatsHalf, headMidZ],
      [xS, acrossFlatsHalf, headMidZ],
      [xS - tick, acrossFlatsHalf - tick, headMidZ],
      [xS + tick, acrossFlatsHalf + tick, headMidZ],
      [xS - tick, -acrossFlatsHalf - tick, headMidZ],
      [xS + tick, -acrossFlatsHalf + tick, headMidZ],
    ];

    // 3. d — nominal thread diameter (anchored on threaded portion, perpendicular to Z axis)
    const threadSpan = Math.max(0.2, threadStartZ - threadEndZ);
    const zThreadRef = threadEndZ + threadSpan * 0.28;
    const zBarD = threadEndZ + threadSpan * 0.12;
    const xBadgeD = 0.34;
    const yBadgeD = Math.max(shankRadius + 0.34, cornersRadius + 0.08);
    const dSegments: Vec3Tuple[] = [
      [0, shankRadius, zThreadRef],
      [0, shankRadius, zBarD - tick],
      [0, -shankRadius, zThreadRef],
      [0, -shankRadius, zBarD - tick],
      [0, -shankRadius, zBarD],
      [0, shankRadius, zBarD],
      [0, shankRadius - tick, zBarD - tick],
      [0, shankRadius + tick, zBarD + tick],
      [0, -shankRadius - tick, zBarD - tick],
      [0, -shankRadius + tick, zBarD + tick],
      [0, shankRadius, zBarD],
      [xBadgeD, yBadgeD, zBarD],
    ];

    // 4. P — thread pitch (orange witness lines dropping below two adjacent bottom crests)
    const yP = -(shankRadius + 0.42);
    const wing = Math.max(0.12, pitchScene * 0.8);
    const pSegments: Vec3Tuple[] = [
      [0, -(shankRadius + 0.02), pitchCrestZ1],
      [0, yP - tick, pitchCrestZ1],
      [0, -(shankRadius + 0.02), pitchCrestZ2],
      [0, yP - tick, pitchCrestZ2],
      [0, yP, pitchCrestZ2 - wing],
      [0, yP, pitchCrestZ1 + wing],
      [0, yP - tick, pitchCrestZ1 - tick],
      [0, yP + tick, pitchCrestZ1 + tick],
      [0, yP - tick, pitchCrestZ2 - tick],
      [0, yP + tick, pitchCrestZ2 + tick],
    ];

    return [
      {
        id: "d",
        symbol: "d",
        valueText: spec.d.toString(),
        unit: spec.unit,
        descriptor: "nominal thread diameter",
        labelPosition: [xBadgeD, yBadgeD + 0.12, zBarD],
        lineSegments: dSegments,
        accent: true,
      },
      {
        id: "P",
        symbol: "P",
        valueText: formatPitchMm(spec.P),
        unit: spec.unit,
        descriptor: "pitch",
        labelPosition: [0, yP - 0.24, 0.5 * (pitchCrestZ1 + pitchCrestZ2)],
        lineSegments: pSegments,
        accent: true,
      },
      {
        id: "k",
        symbol: "k",
        valueText: formatHeadHeightMm(spec.k),
        unit: spec.unit,
        descriptor: "head height",
        labelPosition: [0, yK + 0.22, headMidZ],
        lineSegments: kSegments,
      },
      {
        id: "s",
        symbol: "s",
        valueText: formatAcrossFlatsMm(spec.s),
        unit: spec.unit,
        descriptor: "across flats",
        labelPosition: [xS - 0.22, 0, headMidZ],
        lineSegments: sSegments,
      },
    ];
  }, [
    acrossFlatsHalf,
    cornersRadius,
    headBackZ,
    headTopZ,
    pitchCrestZ1,
    pitchCrestZ2,
    pitchScene,
    shankRadius,
    spec.P,
    spec.d,
    spec.k,
    spec.s,
    spec.unit,
    threadEndZ,
    threadStartZ,
    topCircleRadius,
  ]);

  return <DimensionAnnotations annotations={annotations} theme={theme} />;
}
