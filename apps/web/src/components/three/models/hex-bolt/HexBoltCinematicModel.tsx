"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { type ThreeEvent, useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import {
  DEFAULT_HEX_BOLT_DIAMETER,
  formatAcrossFlatsMm,
  formatHeadHeightMm,
  formatPitchMm,
  getHexBoltDimensionByDiameter,
  type HexBoltDimensionRecord,
} from "@/data/hex-bolt-dimensions";
import {
  DimensionAnnotations,
  type DimensionAnnotationItem,
} from "../../annotations/DimensionAnnotations";
import { evaluatePartTransform } from "../../animation/animation-math";
import { type CinematicRuntimeProps } from "../../animation/animation-types";
import { type Vec3Tuple } from "../../core/viewer-types";
import {
  computeHexBoltSceneLayout,
  DEFAULT_LENGTH_PREVIEW_RATIO,
} from "../../hexBoltGeometry";
import { createHexBoltMaterials } from "../../hexBoltMaterials";
import {
  DEFAULT_FINISH_ID,
  DEFAULT_MATERIAL_ID,
} from "../../materials/material-presets";
import {
  type MaterialGradeId,
  type SurfaceFinishId,
} from "../../materials/material-types";
import { HEX_BOLT_ANIMATION_PROFILE } from "./hexBoltAnimationProfile";
import { createHexBoltExplodedGeometries } from "./hexBoltExplodedGeometry";

export interface HexBoltCinematicModelProps {
  spec?: HexBoltDimensionRecord;
  lengthPreviewRatio?: number;
  materialId?: MaterialGradeId;
  finishId?: SurfaceFinishId;
  showAnnotations?: boolean;
  cinematic: CinematicRuntimeProps;
}

const HEAD_PART = HEX_BOLT_ANIMATION_PROFILE.parts[0];
const SHANK_PART = HEX_BOLT_ANIMATION_PROFILE.parts[1];
const THREAD_PART = HEX_BOLT_ANIMATION_PROFILE.parts[2];
const TIP_PART = HEX_BOLT_ANIMATION_PROFILE.parts[3];

/**
 * Cinematic animated Hex Bolt model driven by Catalogue Table 1 proportions and
 * the shared Stage 5/7 animation engine.
 * - Imperatively updates zone transforms in useFrame from `explodeProgressRef`
 *   (zero per-frame React re-renders).
 * - Keeps `k`/`s` annotations anchored to the Hexagonal Head and `d`/`P`
 *   annotations anchored to the Helical Thread even during exploded separation.
 * - Supports interactive hover/click macro selection with restrained focus contrast.
 */
export function HexBoltCinematicModel({
  spec = getHexBoltDimensionByDiameter(DEFAULT_HEX_BOLT_DIAMETER),
  lengthPreviewRatio = DEFAULT_LENGTH_PREVIEW_RATIO,
  materialId = DEFAULT_MATERIAL_ID,
  finishId = DEFAULT_FINISH_ID,
  showAnnotations = false,
  cinematic,
}: HexBoltCinematicModelProps) {
  const layout = useMemo(
    () => computeHexBoltSceneLayout(spec, lengthPreviewRatio),
    [spec, lengthPreviewRatio]
  );

  const geometries = useMemo(
    () => createHexBoltExplodedGeometries(layout),
    [layout]
  );

  // Base materials + subtle focus/muted variants (explicitly disposed on change/unmount)
  const materialBundle = useMemo(() => {
    const base = createHexBoltMaterials(materialId, finishId);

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

  useEffect(() => {
    return () => {
      geometries.dispose();
    };
  }, [geometries]);

  useEffect(() => {
    return () => {
      materialBundle.dispose();
    };
  }, [materialBundle]);

  const headGroupRef = useRef<THREE.Group | null>(null);
  const shankGroupRef = useRef<THREE.Group | null>(null);
  const threadGroupRef = useRef<THREE.Group | null>(null);
  const threadMeshGroupRef = useRef<THREE.Group | null>(null);
  const tipGroupRef = useRef<THREE.Group | null>(null);
  const axisGuideGroupRef = useRef<THREE.Group | null>(null);

  // Per-frame deterministic transform evaluation (zero React state churn)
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
    // Rotate only the thread mesh sub-group so attached d/P annotations stay upright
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

  // Coaxial assembly centerline endpoints spanning the maximum exploded extent
  const axisLinePoints = useMemo<Vec3Tuple[]>(() => {
    const zStart = layout.tipChamferEndZ + TIP_PART.explodeOffset[2] - 0.15;
    const zEnd = layout.headTopZ + HEAD_PART.explodeOffset[2] + 0.15;
    return [
      [0, 0, zStart],
      [0, 0, zEnd],
    ];
  }, [layout.headTopZ, layout.tipChamferEndZ]);

  // Split Catalogue Table 1 annotations so k & s move with Head, d & P move with Thread
  const { headAnnotations, threadAnnotations } = useMemo<{
    headAnnotations: readonly DimensionAnnotationItem[];
    threadAnnotations: readonly DimensionAnnotationItem[];
  }>(() => {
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

    const headMidZ = 0.5 * (headBackZ + headTopZ);
    const tick = 0.045;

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

    return {
      headAnnotations: [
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
      ],
    };
  }, [layout, spec.P, spec.d, spec.k, spec.s, spec.unit]);

  const resolveMachinedMaterial = (partId: string) => {
    const { focusedPartId, hoveredPartId } = cinematic;
    if (focusedPartId === partId || hoveredPartId === partId) {
      return materialBundle.focusedMachined;
    }
    if (focusedPartId !== null && focusedPartId !== partId) {
      return materialBundle.mutedMachined;
    }
    return materialBundle.base.machinedSteel;
  };

  const resolveThreadMaterial = (partId: string) => {
    const { focusedPartId, hoveredPartId } = cinematic;
    if (focusedPartId === partId || hoveredPartId === partId) {
      return materialBundle.focusedThread;
    }
    if (focusedPartId !== null && focusedPartId !== partId) {
      return materialBundle.mutedThread;
    }
    return materialBundle.base.threadSteel;
  };

  const makePointerHandlers = (partId: string) => ({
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
      {/* Subtle coaxial alignment hairline visible only while zones are separated */}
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

      {/* Zone 1: Hexagonal Head */}
      <group ref={headGroupRef}>
        <mesh
          geometry={geometries.head}
          material={resolveMachinedMaterial("head")}
          castShadow
          receiveShadow
          {...makePointerHandlers("head")}
        />
        {showAnnotations && (
          <DimensionAnnotations
            annotations={headAnnotations}
            theme={cinematic.theme}
          />
        )}
      </group>

      {/* Zone 2: Under-head Washer Pad, Concave Fillet & Cylindrical Shank */}
      <group ref={shankGroupRef}>
        <mesh
          geometry={geometries.shankZone}
          material={resolveMachinedMaterial("shank")}
          castShadow
          receiveShadow
          {...makePointerHandlers("shank")}
        />
      </group>

      {/* Zone 3: Helical Threaded Section (Core + Rolled Helical Thread Ridge) */}
      <group ref={threadGroupRef}>
        <group ref={threadMeshGroupRef}>
          <mesh
            geometry={geometries.threadCoreZone}
            material={resolveMachinedMaterial("thread")}
            castShadow
            receiveShadow
            {...makePointerHandlers("thread")}
          />
          <mesh
            geometry={geometries.helicalThread}
            material={resolveThreadMaterial("thread")}
            castShadow
            receiveShadow
            {...makePointerHandlers("thread")}
          />
        </group>
        {showAnnotations && (
          <DimensionAnnotations
            annotations={threadAnnotations}
            theme={cinematic.theme}
          />
        )}
      </group>

      {/* Zone 4: Chamfered Threaded Tip */}
      <group ref={tipGroupRef}>
        <mesh
          geometry={geometries.tipZone}
          material={resolveMachinedMaterial("tip")}
          castShadow
          receiveShadow
          {...makePointerHandlers("tip")}
        />
      </group>
    </group>
  );
}
