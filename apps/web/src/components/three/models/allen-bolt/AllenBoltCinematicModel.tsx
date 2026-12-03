"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { type ThreeEvent, useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import {
  DEFAULT_ALLEN_BOLT_DIAMETER,
  formatAllenDimensionMm,
  getAllenBoltDimensionByDiameter,
  type AllenBoltDimensionRecord,
} from "@/data/allen-bolt-dimensions";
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
import { ALLEN_BOLT_ANIMATION_PROFILE } from "./allenBoltAnimationProfile";
import { createAllenBoltExplodedGeometries } from "./allenBoltExplodedGeometry";
import {
  computeAllenBoltSceneLayout,
  DEFAULT_ALLEN_LENGTH_PREVIEW_RATIO,
} from "./allenBoltGeometry";

export interface AllenBoltCinematicModelProps {
  spec?: AllenBoltDimensionRecord;
  lengthPreviewRatio?: number;
  materialId?: MaterialGradeId;
  finishId?: SurfaceFinishId;
  showAnnotations?: boolean;
  cinematic: CinematicRuntimeProps;
}

const HEAD_PART = ALLEN_BOLT_ANIMATION_PROFILE.parts[0];
const SHANK_PART = ALLEN_BOLT_ANIMATION_PROFILE.parts[1];
const THREAD_PART = ALLEN_BOLT_ANIMATION_PROFILE.parts[2];
const TIP_PART = ALLEN_BOLT_ANIMATION_PROFILE.parts[3];

export function AllenBoltCinematicModel({
  spec = getAllenBoltDimensionByDiameter(DEFAULT_ALLEN_BOLT_DIAMETER),
  lengthPreviewRatio = DEFAULT_ALLEN_LENGTH_PREVIEW_RATIO,
  materialId = DEFAULT_MATERIAL_ID,
  finishId = DEFAULT_FINISH_ID,
  showAnnotations = false,
  cinematic,
}: AllenBoltCinematicModelProps) {
  const layout = useMemo(
    () => computeAllenBoltSceneLayout(spec, lengthPreviewRatio),
    [spec, lengthPreviewRatio]
  );

  const geometries = useMemo(
    () => createAllenBoltExplodedGeometries(layout),
    [layout]
  );

  const materialBundle = useMemo(() => {
    const base = createFastenerMaterialSet(materialId, finishId);

    const mutedMachined = base.machinedSteel.clone();
    mutedMachined.color = base.machinedSteel.color.clone().multiplyScalar(0.55);
    mutedMachined.envMapIntensity = base.machinedSteel.envMapIntensity * 0.55;

    const mutedThread = base.threadSteel.clone();
    mutedThread.color = base.threadSteel.color.clone().multiplyScalar(0.55);
    mutedThread.envMapIntensity = base.threadSteel.envMapIntensity * 0.55;

    const mutedRecess = base.recessSteel.clone();
    mutedRecess.color = base.recessSteel.color.clone().multiplyScalar(0.55);
    mutedRecess.envMapIntensity = base.recessSteel.envMapIntensity * 0.55;

    const focusedMachined = base.machinedSteel.clone();
    focusedMachined.envMapIntensity = base.machinedSteel.envMapIntensity * 1.24;
    focusedMachined.emissive = new THREE.Color("#E87532");
    focusedMachined.emissiveIntensity = 0.045;

    const focusedThread = base.threadSteel.clone();
    focusedThread.envMapIntensity = base.threadSteel.envMapIntensity * 1.24;
    focusedThread.emissive = new THREE.Color("#E87532");
    focusedThread.emissiveIntensity = 0.05;

    const focusedRecess = base.recessSteel.clone();
    focusedRecess.envMapIntensity = base.recessSteel.envMapIntensity * 1.15;
    focusedRecess.emissive = new THREE.Color("#E87532");
    focusedRecess.emissiveIntensity = 0.035;

    return {
      base,
      mutedMachined,
      mutedThread,
      mutedRecess,
      focusedMachined,
      focusedThread,
      focusedRecess,
      dispose: () => {
        mutedMachined.dispose();
        mutedThread.dispose();
        mutedRecess.dispose();
        focusedMachined.dispose();
        focusedThread.dispose();
        focusedRecess.dispose();
        base.dispose();
      },
    };
  }, [materialId, finishId]);

  useEffect(() => () => geometries.dispose(), [geometries]);
  useEffect(() => () => materialBundle.dispose(), [materialBundle]);

  const headGroupRef = useRef<THREE.Group | null>(null);
  const shankGroupRef = useRef<THREE.Group | null>(null);
  const threadGroupRef = useRef<THREE.Group | null>(null);
  const threadMeshGroupRef = useRef<THREE.Group | null>(null);
  const tipGroupRef = useRef<THREE.Group | null>(null);
  const axisGuideGroupRef = useRef<THREE.Group | null>(null);

  useFrame(() => {
    const progress = cinematic.explodeProgressRef.current ?? 0;

    const headTf = evaluatePartTransform(HEAD_PART, progress);
    const shankTf = evaluatePartTransform(SHANK_PART, progress);
    const threadTf = evaluatePartTransform(THREAD_PART, progress);
    const tipTf = evaluatePartTransform(TIP_PART, progress);

    headGroupRef.current?.position.set(
      headTf.offset[0],
      headTf.offset[1],
      headTf.offset[2]
    );
    shankGroupRef.current?.position.set(
      shankTf.offset[0],
      shankTf.offset[1],
      shankTf.offset[2]
    );
    threadGroupRef.current?.position.set(
      threadTf.offset[0],
      threadTf.offset[1],
      threadTf.offset[2]
    );
    if (threadMeshGroupRef.current) {
      threadMeshGroupRef.current.rotation.z = threadTf.rotationZ;
    }
    tipGroupRef.current?.position.set(
      tipTf.offset[0],
      tipTf.offset[1],
      tipTf.offset[2]
    );

    if (axisGuideGroupRef.current) {
      axisGuideGroupRef.current.visible = progress > 0.04;
    }
  });

  const axisLinePoints = useMemo<Vec3Tuple[]>(() => {
    const zStart = layout.tipChamferEndZ + TIP_PART.explodeOffset[2] - 0.15;
    const zEnd = layout.headTopZ + HEAD_PART.explodeOffset[2] + 0.15;
    return [
      [0, 0, zStart],
      [0, 0, zEnd],
    ];
  }, [layout.headTopZ, layout.tipChamferEndZ]);

  const { headAnnotations, threadAnnotations } = useMemo<{
    headAnnotations: readonly DimensionAnnotationItem[];
    threadAnnotations: readonly DimensionAnnotationItem[];
  }>(() => {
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

    const headHeight = headTopZ - headBackZ;
    const headMidZ = 0.5 * (headBackZ + headTopZ);
    const dkZ = headBackZ + headHeight * 0.22;
    const tick = 0.042;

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

    return {
      headAnnotations: [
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
      ],
      threadAnnotations: [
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
      ],
    };
  }, [layout, spec.d, spec.dkMax, spec.kMax, spec.s, spec.t, spec.unit]);

  const resolveMachined = (partId: string) => {
    const { focusedPartId, hoveredPartId } = cinematic;
    if (focusedPartId === partId || hoveredPartId === partId) {
      return materialBundle.focusedMachined;
    }
    if (focusedPartId !== null && focusedPartId !== partId) {
      return materialBundle.mutedMachined;
    }
    return materialBundle.base.machinedSteel;
  };

  const resolveThread = (partId: string) => {
    const { focusedPartId, hoveredPartId } = cinematic;
    if (focusedPartId === partId || hoveredPartId === partId) {
      return materialBundle.focusedThread;
    }
    if (focusedPartId !== null && focusedPartId !== partId) {
      return materialBundle.mutedThread;
    }
    return materialBundle.base.threadSteel;
  };

  const resolveRecess = (partId: string) => {
    const { focusedPartId, hoveredPartId } = cinematic;
    if (focusedPartId === partId || hoveredPartId === partId) {
      return materialBundle.focusedRecess;
    }
    if (focusedPartId !== null && focusedPartId !== partId) {
      return materialBundle.mutedRecess;
    }
    return materialBundle.base.recessSteel;
  };

  const makeHandlers = (partId: string) => ({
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
  });

  return (
    <group>
      <group ref={axisGuideGroupRef} visible={false}>
        <Line
          points={axisLinePoints}
          color="#E87532"
          lineWidth={0.9}
          transparent
          opacity={0.45}
          dashed
          dashSize={0.09}
          gapSize={0.06}
        />
      </group>

      {/* Zone 1: Cylindrical Socket Head & Recessed Internal Hex Drive */}
      <group ref={headGroupRef}>
        <mesh
          geometry={geometries.head}
          material={resolveMachined("head")}
          castShadow
          receiveShadow
          {...makeHandlers("head")}
        />
        <mesh
          geometry={geometries.socketRecess}
          material={resolveRecess("head")}
          receiveShadow
          {...makeHandlers("head")}
        />
        {showAnnotations && (
          <DimensionAnnotations
            annotations={headAnnotations}
            theme={cinematic.theme}
          />
        )}
      </group>

      {/* Zone 2: Under-head Fillet & Cylindrical Shank */}
      <group ref={shankGroupRef}>
        <mesh
          geometry={geometries.shankZone}
          material={resolveMachined("shank")}
          castShadow
          receiveShadow
          {...makeHandlers("shank")}
        />
      </group>

      {/* Zone 3: Illustrative Helical Threaded Section */}
      <group ref={threadGroupRef}>
        <group ref={threadMeshGroupRef}>
          <mesh
            geometry={geometries.threadCoreZone}
            material={resolveMachined("thread")}
            castShadow
            receiveShadow
            {...makeHandlers("thread")}
          />
          <mesh
            geometry={geometries.helicalThread}
            material={resolveThread("thread")}
            castShadow
            receiveShadow
            {...makeHandlers("thread")}
          />
        </group>
        {showAnnotations && (
          <DimensionAnnotations
            annotations={threadAnnotations}
            theme={cinematic.theme}
          />
        )}
      </group>

      {/* Zone 4: Chamfered Tip */}
      <group ref={tipGroupRef}>
        <mesh
          geometry={geometries.tipZone}
          material={resolveMachined("tip")}
          castShadow
          receiveShadow
          {...makeHandlers("tip")}
        />
      </group>
    </group>
  );
}
