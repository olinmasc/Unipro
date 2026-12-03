"use client";

import { useMemo } from "react";
import {
  formatAllenDimensionMm,
  type AllenBoltDimensionRecord,
} from "@/data/allen-bolt-dimensions";
import {
  DimensionAnnotations,
  type DimensionAnnotationItem,
} from "../../annotations/DimensionAnnotations";
import { type Vec3Tuple } from "../../core/viewer-types";
import { type AllenBoltSceneLayout } from "./allenBoltGeometry";

export interface AllenBoltAnnotationsProps {
  spec: AllenBoltDimensionRecord;
  layout: AllenBoltSceneLayout;
}

/**
 * Computes engineering-drawing leader lines and badges strictly for the five
 * dimensions printed in Catalogue Table 2 (d, dk, k, s, t) — omitting Pitch (P)
 * since it does not appear in the source table — and renders them via the shared
 * DimensionAnnotations layer.
 */
export function AllenBoltAnnotations({
  spec,
  layout,
}: AllenBoltAnnotationsProps) {
  const {
    headRadius,
    topOuterRadius,
    headBackZ,
    headTopZ,
    socketFlatHalf,
    socketFloorZ,
    shankRadius,
    threadStartZ,
    threadEndZ,
  } = layout;

  const annotations = useMemo<readonly DimensionAnnotationItem[]>(() => {
    const headHeight = headTopZ - headBackZ;
    const headMidZ = 0.5 * (headBackZ + headTopZ);
    const dkZ = headBackZ + headHeight * 0.22;
    const tick = 0.042;

    // 1. k — Head height, max (above cylindrical head along +Y)
    const yK = headRadius + 0.28;
    const kSegments: Vec3Tuple[] = [
      [0, headRadius + 0.025, headBackZ],
      [0, yK + tick, headBackZ],
      [0, topOuterRadius + 0.025, headTopZ],
      [0, yK + tick, headTopZ],
      [0, yK, headBackZ],
      [0, yK, headTopZ],
      [0, yK - tick, headBackZ - tick],
      [0, yK + tick, headBackZ + tick],
      [0, yK - tick, headTopZ - tick],
      [0, yK + tick, headTopZ + tick],
    ];

    // 2. dk — Head diameter, max (offset to -X side of cylindrical head)
    const xDk = -(headRadius + 0.26);
    const dkSegments: Vec3Tuple[] = [
      [-0.04, headRadius, dkZ],
      [xDk - tick, headRadius, dkZ],
      [-0.04, -headRadius, dkZ],
      [xDk - tick, -headRadius, dkZ],
      [xDk, -headRadius, dkZ],
      [xDk, headRadius, dkZ],
      [xDk - tick, headRadius - tick, dkZ],
      [xDk + tick, headRadius + tick, dkZ],
      [xDk - tick, -headRadius - tick, dkZ],
      [xDk + tick, -headRadius + tick, dkZ],
    ];

    // 3. s — Internal hex socket size across flats (accent orange, right of head opening)
    const zS = headTopZ + 0.03;
    const xS = headRadius + 0.18;
    const sSegments: Vec3Tuple[] = [
      [0, socketFlatHalf, zS],
      [xS + tick, socketFlatHalf, zS],
      [0, -socketFlatHalf, zS],
      [xS + tick, -socketFlatHalf, zS],
      [xS, -socketFlatHalf, zS],
      [xS, socketFlatHalf, zS],
      [xS - tick, socketFlatHalf - tick, zS],
      [xS + tick, socketFlatHalf + tick, zS],
      [xS - tick, -socketFlatHalf - tick, zS],
      [xS + tick, -socketFlatHalf + tick, zS],
      [xS, socketFlatHalf * 0.5, zS],
      [xS + 0.12, 0.28, zS],
    ];

    // 4. t — Min. key engagement / recessed socket depth (below head along -Y)
    const yT = -(headRadius + 0.26);
    const tMidZ = 0.5 * (socketFloorZ + headTopZ);
    const tSegments: Vec3Tuple[] = [
      [0, -(headRadius + 0.025), socketFloorZ],
      [0, yT - tick, socketFloorZ],
      [0, -(topOuterRadius + 0.025), headTopZ],
      [0, yT - tick, headTopZ],
      [0, yT, socketFloorZ],
      [0, yT, headTopZ],
      [0, yT - tick, socketFloorZ - tick],
      [0, yT + tick, socketFloorZ + tick],
      [0, yT - tick, headTopZ - tick],
      [0, yT + tick, headTopZ + tick],
    ];

    // 5. d — Nominal thread diameter (accent orange, anchored across outer thread crests)
    const threadSpan = Math.max(0.2, threadStartZ - threadEndZ);
    const zThreadRef = threadEndZ + threadSpan * 0.28;
    const zBarD = threadEndZ + threadSpan * 0.12;
    const xBadgeD = 0.34;
    const yBadgeD = Math.max(shankRadius + 0.34, headRadius + 0.08);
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
        id: "s",
        symbol: "s",
        valueText: formatAllenDimensionMm(spec.s),
        unit: spec.unit,
        descriptor: "socket size",
        labelPosition: [xS + 0.14, 0.32, zS],
        lineSegments: sSegments,
        accent: true,
      },
      {
        id: "k",
        symbol: "k",
        valueText: formatAllenDimensionMm(spec.kMax),
        unit: spec.unit,
        descriptor: "head height (max)",
        labelPosition: [0, yK + 0.18, headMidZ],
        lineSegments: kSegments,
      },
      {
        id: "dk",
        symbol: "dk",
        valueText: formatAllenDimensionMm(spec.dkMax),
        unit: spec.unit,
        descriptor: "head diameter (max)",
        labelPosition: [xDk - 0.12, -0.22, dkZ],
        lineSegments: dkSegments,
      },
      {
        id: "t",
        symbol: "t",
        valueText: formatAllenDimensionMm(spec.t),
        unit: spec.unit,
        descriptor: "min. key engagement",
        labelPosition: [0.1, yT - 0.18, tMidZ],
        lineSegments: tSegments,
      },
    ];
  }, [
    headBackZ,
    headRadius,
    headTopZ,
    shankRadius,
    socketFlatHalf,
    socketFloorZ,
    spec.d,
    spec.dkMax,
    spec.kMax,
    spec.s,
    spec.t,
    spec.unit,
    threadEndZ,
    threadStartZ,
    topOuterRadius,
  ]);

  return <DimensionAnnotations annotations={annotations} />;
}
