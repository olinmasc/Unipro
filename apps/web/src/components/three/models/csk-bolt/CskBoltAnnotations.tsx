"use client";

import { useMemo } from "react";
import {
  formatCskHeadMetricMm,
  formatCskKeyEngagementMm,
  formatCskPitchMm,
  formatCskSocketMm,
  type CskBoltDimensionRecord,
} from "@/data/csk-bolt-dimensions";
import {
  DimensionAnnotations,
  type DimensionAnnotationItem,
} from "../../annotations/DimensionAnnotations";
import { type Vec3Tuple } from "../../core/viewer-types";
import { type CskBoltSceneLayout } from "./cskBoltGeometry";

export interface CskBoltAnnotationsProps {
  spec: CskBoltDimensionRecord;
  layout: CskBoltSceneLayout;
}

/**
 * Computes engineering-drawing leader lines and badges for the six dimensions
 * printed in Catalogue Page 5 Table 1 (d, P, dk, k, s, t) and renders them via
 * the shared DimensionAnnotations layer.
 */
export function CskBoltAnnotations({ spec, layout }: CskBoltAnnotationsProps) {
  const {
    headRadius,
    rimLandZ,
    headBackZ,
    headTopZ,
    socketFlatHalf,
    socketFloorZ,
    shankRadius,
    threadStartZ,
    threadEndZ,
    pitchScene,
    pitchCrestZ1,
    pitchCrestZ2,
  } = layout;

  const annotations = useMemo<readonly DimensionAnnotationItem[]>(() => {
    const headMidZ = 0.5 * (headBackZ + headTopZ);
    const tick = 0.042;

    // 1. k — Countersunk head height, max (above head along +Y)
    const yK = headRadius + 0.28;
    const kSegments: Vec3Tuple[] = [
      [0, shankRadius + 0.03, headBackZ],
      [0, yK + tick, headBackZ],
      [0, headRadius + 0.025, headTopZ],
      [0, yK + tick, headTopZ],
      [0, yK, headBackZ],
      [0, yK, headTopZ],
      [0, yK - tick, headBackZ - tick],
      [0, yK + tick, headBackZ + tick],
      [0, yK - tick, headTopZ - tick],
      [0, yK + tick, headTopZ + tick],
    ];

    // 2. dk — Countersunk head outer diameter, max (left of head along -X)
    const xDk = -(headRadius + 0.26);
    const dkSegments: Vec3Tuple[] = [
      [-0.04, headRadius, rimLandZ],
      [xDk - tick, headRadius, rimLandZ],
      [-0.04, -headRadius, rimLandZ],
      [xDk - tick, -headRadius, rimLandZ],
      [xDk, -headRadius, rimLandZ],
      [xDk, headRadius, rimLandZ],
      [xDk - tick, headRadius - tick, rimLandZ],
      [xDk + tick, headRadius + tick, rimLandZ],
      [xDk - tick, -headRadius - tick, rimLandZ],
      [xDk + tick, -headRadius + tick, rimLandZ],
    ];

    // 3. s — Internal hex socket size across flats (accent orange, right of head opening)
    const zS = headTopZ + 0.03;
    const xS = headRadius + 0.16;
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
      [0, -(headRadius * 0.65), socketFloorZ],
      [0, yT - tick, socketFloorZ],
      [0, -(headRadius + 0.025), headTopZ],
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
    const yBadgeD = Math.max(shankRadius + 0.34, headRadius * 0.85);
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

    // 6. P — Thread pitch (accent orange, dropping below two adjacent bottom crests)
    const yP = -(shankRadius + 0.44);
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
        valueText: formatCskPitchMm(spec.P),
        unit: spec.unit,
        descriptor: "pitch",
        labelPosition: [0, yP - 0.24, 0.5 * (pitchCrestZ1 + pitchCrestZ2)],
        lineSegments: pSegments,
        accent: true,
      },
      {
        id: "s",
        symbol: "s",
        valueText: formatCskSocketMm(spec.s),
        unit: spec.unit,
        descriptor: "socket size",
        labelPosition: [xS + 0.14, 0.34, zS],
        lineSegments: sSegments,
        accent: true,
      },
      {
        id: "k",
        symbol: "k",
        valueText: formatCskHeadMetricMm(spec.kMax),
        unit: spec.unit,
        descriptor: "head height (max)",
        labelPosition: [0, yK + 0.2, headMidZ],
        lineSegments: kSegments,
      },
      {
        id: "dk",
        symbol: "dk",
        valueText: formatCskHeadMetricMm(spec.dkMax),
        unit: spec.unit,
        descriptor: "head diameter (max)",
        labelPosition: [xDk - 0.12, -0.22, rimLandZ],
        lineSegments: dkSegments,
      },
      {
        id: "t",
        symbol: "t",
        valueText: formatCskKeyEngagementMm(spec.t),
        unit: spec.unit,
        descriptor: "min. key engagement",
        labelPosition: [0.1, yT - 0.2, tMidZ],
        lineSegments: tSegments,
      },
    ];
  }, [
    headBackZ,
    headRadius,
    headTopZ,
    pitchCrestZ1,
    pitchCrestZ2,
    pitchScene,
    rimLandZ,
    shankRadius,
    socketFlatHalf,
    socketFloorZ,
    spec.P,
    spec.d,
    spec.dkMax,
    spec.kMax,
    spec.s,
    spec.t,
    spec.unit,
    threadEndZ,
    threadStartZ,
  ]);

  return <DimensionAnnotations annotations={annotations} />;
}
