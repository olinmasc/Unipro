"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { type ThreeEvent, useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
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
import { STUD_ANIMATION_PROFILE } from "./studAnimationProfile";
import {
  computeStudSceneLayout,
  createStudGeometries,
  type StudVariant,
} from "./studGeometry";

export interface StudModelProps {
  lengthPreviewRatio?: number;
  variant?: string;
  materialId?: MaterialGradeId;
  finishId?: SurfaceFinishId;
  cinematic?: CinematicRuntimeProps;
}

const END_A_PART = STUD_ANIMATION_PROFILE.parts[0];
const CENTER_PART = STUD_ANIMATION_PROFILE.parts[1];
const END_B_PART = STUD_ANIMATION_PROFILE.parts[2];

export function StudModel({
  lengthPreviewRatio = 0.5,
  variant = "half-thread",
  materialId = DEFAULT_MATERIAL_ID,
  finishId = DEFAULT_FINISH_ID,
  cinematic,
}: StudModelProps) {
  const studVariant: StudVariant =
    variant === "full-thread" ? "full-thread" : "half-thread";
  const layout = useMemo(
    () => computeStudSceneLayout(lengthPreviewRatio),
    [lengthPreviewRatio]
  );
  const geometries = useMemo(
    () => createStudGeometries(layout, studVariant),
    [layout, studVariant]
  );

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

  const endARef = useRef<THREE.Group | null>(null);
  const centerRef = useRef<THREE.Group | null>(null);
  const endBRef = useRef<THREE.Group | null>(null);
  const axisGuideRef = useRef<THREE.Group | null>(null);

  useFrame(() => {
    const progress = cinematic?.explodeProgressRef.current ?? 0;
    const tfA = evaluatePartTransform(END_A_PART, progress);
    const tfC = evaluatePartTransform(CENTER_PART, progress);
    const tfB = evaluatePartTransform(END_B_PART, progress);

    if (endARef.current) {
      endARef.current.position.set(tfA.offset[0], tfA.offset[1], tfA.offset[2]);
      endARef.current.rotation.z = tfA.rotationZ;
    }
    centerRef.current?.position.set(tfC.offset[0], tfC.offset[1], tfC.offset[2]);
    if (endBRef.current) {
      endBRef.current.position.set(tfB.offset[0], tfB.offset[1], tfB.offset[2]);
      endBRef.current.rotation.z = tfB.rotationZ;
    }
    if (axisGuideRef.current) {
      axisGuideRef.current.visible = Boolean(cinematic) && progress > 0.04;
    }
  });

  const axisLinePoints = useMemo<Vec3Tuple[]>(
    () => [
      [0, 0, -layout.halfSpan + END_B_PART.explodeOffset[2] - 0.15],
      [0, 0, layout.halfSpan + END_A_PART.explodeOffset[2] + 0.15],
    ],
    [layout.halfSpan]
  );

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
      <group ref={axisGuideRef} visible={false}>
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

      {/* Primary Threaded End (+Z) */}
      <group ref={endARef}>
        <mesh
          geometry={geometries.endACore}
          material={resolveMachined("end-a")}
          castShadow
          receiveShadow
          {...makeHandlers("end-a")}
        />
        <mesh
          geometry={geometries.endAThread}
          material={resolveThread("end-a")}
          castShadow
          receiveShadow
          {...makeHandlers("end-a")}
        />
      </group>

      {/* Central Body (Smooth Shank for Half-Thread / Continuous Thread for Full-Thread) */}
      <group ref={centerRef}>
        <mesh
          geometry={geometries.centerCore}
          material={resolveMachined("center")}
          castShadow
          receiveShadow
          {...makeHandlers("center")}
        />
        {geometries.centerThread && (
          <mesh
            geometry={geometries.centerThread}
            material={resolveThread("center")}
            castShadow
            receiveShadow
            {...makeHandlers("center")}
          />
        )}
      </group>

      {/* Opposing Threaded End (-Z) */}
      <group ref={endBRef}>
        <mesh
          geometry={geometries.endBCore}
          material={resolveMachined("end-b")}
          castShadow
          receiveShadow
          {...makeHandlers("end-b")}
        />
        <mesh
          geometry={geometries.endBThread}
          material={resolveThread("end-b")}
          castShadow
          receiveShadow
          {...makeHandlers("end-b")}
        />
      </group>
    </group>
  );
}
