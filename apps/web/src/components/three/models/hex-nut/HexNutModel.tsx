"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { type ThreeEvent, useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import {
  DEFAULT_HEX_NUT_DIAMETER,
  formatHexNutCornersMm,
  formatHexNutFlatsOrHeightMm,
  formatHexNutPitchMm,
  getHexNutDimensionByDiameter,
  type HexNutDimensionRecord,
} from "@/data/hex-nut-dimensions";
import {
  DimensionAnnotations,
  type DimensionAnnotationItem,
} from "../../annotations/DimensionAnnotations";
import { evaluatePartTransform } from "../../animation/animation-math";
import { type CinematicRuntimeProps } from "../../animation/animation-types";
import { type Vec3Tuple } from "../../core/viewer-types";
import {
  createFastenerMaterialSet,
  DEFAULT_FINISH_ID,
  DEFAULT_MATERIAL_ID,
} from "../../materials/material-presets";
import {
  type MaterialGradeId,
  type SurfaceFinishId,
} from "../../materials/material-types";
import { HEX_NUT_ANIMATION_PROFILE } from "./hexNutAnimationProfile";
import {
  computeHexNutSceneLayout,
  createHexNutGeometries,
} from "./hexNutGeometry";

export interface HexNutModelProps {
  spec?: HexNutDimensionRecord;
  materialId?: MaterialGradeId;
  finishId?: SurfaceFinishId;
  showAnnotations?: boolean;
  cinematic?: CinematicRuntimeProps;
}

const THREAD_PART = HEX_NUT_ANIMATION_PROFILE.parts[0];
const FRONT_PART = HEX_NUT_ANIMATION_PROFILE.parts[1];
const REAR_PART = HEX_NUT_ANIMATION_PROFILE.parts[2];

export function HexNutModel({
  spec = getHexNutDimensionByDiameter(DEFAULT_HEX_NUT_DIAMETER),
  materialId = DEFAULT_MATERIAL_ID,
  finishId = DEFAULT_FINISH_ID,
  showAnnotations = false,
  cinematic,
}: HexNutModelProps) {
  const layout = useMemo(() => computeHexNutSceneLayout(spec), [spec]);
  const geometries = useMemo(() => createHexNutGeometries(layout), [layout]);

  const materialBundle = useMemo(() => {
    const base = createFastenerMaterialSet(materialId, finishId);
    const mutedMachined = base.machinedSteel.clone();
    mutedMachined.color = base.machinedSteel.color.clone().multiplyScalar(0.55);
    mutedMachined.envMapIntensity = base.machinedSteel.envMapIntensity * 0.55;

    const mutedThread = base.threadSteel.clone();
    mutedThread.color = base.threadSteel.color.clone().multiplyScalar(0.55);
    mutedThread.envMapIntensity = base.threadSteel.envMapIntensity * 0.55;

    const focusedMachined = base.machinedSteel.clone();
    focusedMachined.envMapIntensity = base.machinedSteel.envMapIntensity * 1.24;
    focusedMachined.emissive = new THREE.Color("#E87532");
    focusedMachined.emissiveIntensity = 0.045;

    const focusedThread = base.threadSteel.clone();
    focusedThread.envMapIntensity = base.threadSteel.envMapIntensity * 1.24;
    focusedThread.emissive = new THREE.Color("#E87532");
    focusedThread.emissiveIntensity = 0.05;

    return {
      base,
      mutedMachined,
      mutedThread,
      focusedMachined,
      focusedThread,
      dispose: () => {
        mutedMachined.dispose();
        mutedThread.dispose();
        focusedMachined.dispose();
        focusedThread.dispose();
        base.dispose();
      },
    };
  }, [materialId, finishId]);

  useEffect(() => () => geometries.dispose(), [geometries]);
  useEffect(() => () => materialBundle.dispose(), [materialBundle]);

  const threadGroupRef = useRef<THREE.Group | null>(null);
  const frontHalfRef = useRef<THREE.Group | null>(null);
  const rearHalfRef = useRef<THREE.Group | null>(null);
  const cutGuideRef = useRef<THREE.Group | null>(null);

  useFrame(() => {
    const progress = cinematic?.explodeProgressRef.current ?? 0;

    const threadTf = evaluatePartTransform(THREAD_PART, progress);
    const frontTf = evaluatePartTransform(FRONT_PART, progress);
    const rearTf = evaluatePartTransform(REAR_PART, progress);

    if (threadGroupRef.current) {
      threadGroupRef.current.rotation.z = threadTf.rotationZ;
    }
    frontHalfRef.current?.position.set(
      frontTf.offset[0],
      frontTf.offset[1],
      frontTf.offset[2]
    );
    rearHalfRef.current?.position.set(
      rearTf.offset[0],
      rearTf.offset[1],
      rearTf.offset[2]
    );
    if (cutGuideRef.current) {
      cutGuideRef.current.visible = Boolean(cinematic) && progress > 0.04;
    }
  });

  const axisLinePoints = useMemo<Vec3Tuple[]>(
    () => [
      [0, 0, -layout.halfHeight - 0.55],
      [0, 0, layout.halfHeight + 0.55],
    ],
    [layout.halfHeight]
  );

  const annotations = useMemo<readonly DimensionAnnotationItem[]>(() => {
    const { acrossFlatsHalf, cornersRadius, halfHeight, boreMajorRadius } =
      layout;
    const tick = 0.045;

    // 1. m — Nut height (+Y above top flat)
    const yM = cornersRadius + 0.28;
    const mSegments: Vec3Tuple[] = [
      [0, acrossFlatsHalf + 0.03, -halfHeight],
      [0, yM + tick, -halfHeight],
      [0, acrossFlatsHalf + 0.03, halfHeight],
      [0, yM + tick, halfHeight],
      [0, yM, -halfHeight],
      [0, yM, halfHeight],
      [0, yM - tick, -halfHeight - tick],
      [0, yM + tick, -halfHeight + tick],
      [0, yM - tick, halfHeight - tick],
      [0, yM + tick, halfHeight + tick],
    ];

    // 2. s — Width across flats (-X side)
    const xS = -(cornersRadius + 0.36);
    const sSegments: Vec3Tuple[] = [
      [-0.04, acrossFlatsHalf, 0],
      [xS - tick, acrossFlatsHalf, 0],
      [-0.04, -acrossFlatsHalf, 0],
      [xS - tick, -acrossFlatsHalf, 0],
      [xS, -acrossFlatsHalf, 0],
      [xS, acrossFlatsHalf, 0],
      [xS - tick, acrossFlatsHalf - tick, 0],
      [xS + tick, acrossFlatsHalf + tick, 0],
      [xS - tick, -acrossFlatsHalf - tick, 0],
      [xS + tick, -acrossFlatsHalf + tick, 0],
    ];

    // 3. d — Internal thread diameter (orange accent across front bore opening)
    const zD = halfHeight + 0.14;
    const xD = cornersRadius + 0.34;
    const dSegments: Vec3Tuple[] = [
      [0, boreMajorRadius, zD],
      [xD + tick, boreMajorRadius, zD],
      [0, -boreMajorRadius, zD],
      [xD + tick, -boreMajorRadius, zD],
      [xD, -boreMajorRadius, zD],
      [xD, boreMajorRadius, zD],
      [xD - tick, boreMajorRadius - tick, zD],
      [xD + tick, boreMajorRadius + tick, zD],
      [xD - tick, -boreMajorRadius - tick, zD],
      [xD + tick, -boreMajorRadius + tick, zD],
    ];

    // 4. e min — Across corners (-Y below bottom flat)
    const yE = -(cornersRadius + 0.28);
    const eSegments: Vec3Tuple[] = [
      [-cornersRadius, 0, 0],
      [-cornersRadius, yE - tick, 0],
      [cornersRadius, 0, 0],
      [cornersRadius, yE - tick, 0],
      [-cornersRadius, yE, 0],
      [cornersRadius, yE, 0],
      [-cornersRadius - tick, yE - tick, 0],
      [-cornersRadius + tick, yE + tick, 0],
      [cornersRadius - tick, yE - tick, 0],
      [cornersRadius + tick, yE + tick, 0],
    ];

    return [
      {
        id: "d",
        symbol: "d",
        valueText: `${spec.d} mm · P ${formatHexNutPitchMm(spec.P)}`,
        unit: spec.unit,
        descriptor: "internal thread & pitch",
        labelPosition: [xD + 0.18, 0.18, zD],
        lineSegments: dSegments,
        accent: true,
      },
      {
        id: "m",
        symbol: "m",
        valueText: formatHexNutFlatsOrHeightMm(spec.m),
        unit: spec.unit,
        descriptor: "nut height",
        labelPosition: [0, yM + 0.22, 0],
        lineSegments: mSegments,
      },
      {
        id: "s",
        symbol: "s",
        valueText: formatHexNutFlatsOrHeightMm(spec.s),
        unit: spec.unit,
        descriptor: "across flats",
        labelPosition: [xS - 0.18, 0.08, 0],
        lineSegments: sSegments,
      },
      {
        id: "e",
        symbol: "e",
        valueText: formatHexNutCornersMm(spec.eMin),
        unit: spec.unit,
        descriptor: "across corners (min)",
        labelPosition: [0, yE - 0.22, 0],
        lineSegments: eSegments,
      },
    ];
  }, [layout, spec.P, spec.d, spec.eMin, spec.m, spec.s, spec.unit]);

  const theme = cinematic?.theme ?? "studio-light";

  const resolveMachined = (partId: string) => {
    if (!cinematic) return materialBundle.base.machinedSteel;
    if (cinematic.focusedPartId === partId || cinematic.hoveredPartId === partId) {
      return materialBundle.focusedMachined;
    }
    if (cinematic.focusedPartId !== null && cinematic.focusedPartId !== partId) {
      return materialBundle.mutedMachined;
    }
    return materialBundle.base.machinedSteel;
  };

  const resolveThread = (partId: string) => {
    if (!cinematic) return materialBundle.base.threadSteel;
    if (cinematic.focusedPartId === partId || cinematic.hoveredPartId === partId) {
      return materialBundle.focusedThread;
    }
    if (cinematic.focusedPartId !== null && cinematic.focusedPartId !== partId) {
      return materialBundle.mutedThread;
    }
    return materialBundle.base.threadSteel;
  };

  const makeHandlers = (partId: string) =>
    cinematic
      ? {
          onClick: (event: ThreeEvent<MouseEvent>) => {
            event.stopPropagation();
            cinematic.onSelectPart(partId);
          },
          onPointerOver: (event: ThreeEvent<PointerEvent>) => {
            event.stopPropagation();
            cinematic.onHoverPart(partId);
          },
          onPointerOut: (event: ThreeEvent<PointerEvent>) => {
            event.stopPropagation();
            cinematic.onHoverPart(null);
          },
        }
      : {};

  return (
    <group>
      <group ref={cutGuideRef} visible={false}>
        <Line
          points={axisLinePoints}
          color="#E87532"
          lineWidth={0.9}
          transparent
          opacity={0.45}
          dashed
          dashSize={0.08}
          gapSize={0.05}
        />
      </group>

      {/* Center: Exposed 60-deg Internal Helical Bore Thread */}
      <group ref={threadGroupRef}>
        <mesh
          geometry={geometries.internalThread}
          material={resolveThread("internal-thread")}
          castShadow
          receiveShadow
          {...makeHandlers("internal-thread")}
        />
      </group>

      {/* Cutaway Front Half (+X) */}
      <group ref={frontHalfRef}>
        <mesh
          geometry={geometries.frontHalf}
          material={resolveMachined("front-body")}
          castShadow
          receiveShadow
          {...makeHandlers("front-body")}
        />
      </group>

      {/* Cutaway Rear Half (-X) */}
      <group ref={rearHalfRef}>
        <mesh
          geometry={geometries.rearHalf}
          material={resolveMachined("rear-body")}
          castShadow
          receiveShadow
          {...makeHandlers("rear-body")}
        />
      </group>

      {showAnnotations && (
        <DimensionAnnotations annotations={annotations} theme={theme} />
      )}
    </group>
  );
}
