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
import { GRUB_SCREW_ANIMATION_PROFILE } from "./grubScrewAnimationProfile";
import {
  computeGrubScrewSceneLayout,
  createGrubScrewGeometries,
} from "./grubScrewGeometry";

export interface GrubScrewModelProps {
  materialId?: MaterialGradeId;
  finishId?: SurfaceFinishId;
  cinematic?: CinematicRuntimeProps;
}

const DRIVE_PART = GRUB_SCREW_ANIMATION_PROFILE.parts[0];
const BODY_PART = GRUB_SCREW_ANIMATION_PROFILE.parts[1];
const POINT_PART = GRUB_SCREW_ANIMATION_PROFILE.parts[2];

/**
 * Reusable illustrative procedural Grub Screw (headless set screw) model.
 * Explicitly displays zero fabricated dimensional annotations.
 */
export function GrubScrewModel({
  materialId = DEFAULT_MATERIAL_ID,
  finishId = DEFAULT_FINISH_ID,
  cinematic,
}: GrubScrewModelProps) {
  const layout = useMemo(() => computeGrubScrewSceneLayout(), []);
  const geometries = useMemo(() => createGrubScrewGeometries(layout), [layout]);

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

  const driveGroupRef = useRef<THREE.Group | null>(null);
  const bodyGroupRef = useRef<THREE.Group | null>(null);
  const pointGroupRef = useRef<THREE.Group | null>(null);
  const axisGuideGroupRef = useRef<THREE.Group | null>(null);

  useFrame(() => {
    const progress = cinematic?.explodeProgressRef.current ?? 0;

    const driveTf = evaluatePartTransform(DRIVE_PART, progress);
    const bodyTf = evaluatePartTransform(BODY_PART, progress);
    const pointTf = evaluatePartTransform(POINT_PART, progress);

    driveGroupRef.current?.position.set(driveTf.offset[0], driveTf.offset[1], driveTf.offset[2]);
    if (bodyGroupRef.current) {
      bodyGroupRef.current.position.set(bodyTf.offset[0], bodyTf.offset[1], bodyTf.offset[2]);
      bodyGroupRef.current.rotation.z = bodyTf.rotationZ;
    }
    pointGroupRef.current?.position.set(pointTf.offset[0], pointTf.offset[1], pointTf.offset[2]);
    if (axisGuideGroupRef.current) {
      axisGuideGroupRef.current.visible = Boolean(cinematic) && progress > 0.04;
    }
  });

  const axisLinePoints = useMemo<Vec3Tuple[]>(
    () => [
      [0, 0, layout.bottomZ + POINT_PART.explodeOffset[2] - 0.15],
      [0, 0, layout.topZ + DRIVE_PART.explodeOffset[2] + 0.15],
    ],
    [layout.bottomZ, layout.topZ]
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

  const resolveRecess = (partId: string) => {
    if (!cinematic) return materialBundle.base.recessSteel;
    if (cinematic.focusedPartId === partId || cinematic.hoveredPartId === partId) {
      return materialBundle.focusedRecess;
    }
    if (cinematic.focusedPartId !== null && cinematic.focusedPartId !== partId) {
      return materialBundle.mutedRecess;
    }
    return materialBundle.base.recessSteel;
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

      {/* Zone 1: Headless Drive End + Recessed Internal Hex Socket */}
      <group ref={driveGroupRef}>
        <mesh
          geometry={geometries.driveShell}
          material={resolveMachined("drive")}
          castShadow
          receiveShadow
          {...makeHandlers("drive")}
        />
        <mesh
          geometry={geometries.socketRecess}
          material={resolveRecess("drive")}
          receiveShadow
          {...makeHandlers("drive")}
        />
        <mesh
          geometry={geometries.driveThread}
          material={resolveThread("drive")}
          castShadow
          receiveShadow
          {...makeHandlers("drive")}
        />
      </group>

      {/* Zone 2: Threaded Cylindrical Body */}
      <group ref={bodyGroupRef}>
        <mesh
          geometry={geometries.bodyCore}
          material={resolveMachined("body")}
          castShadow
          receiveShadow
          {...makeHandlers("body")}
        />
        <mesh
          geometry={geometries.bodyThread}
          material={resolveThread("body")}
          castShadow
          receiveShadow
          {...makeHandlers("body")}
        />
      </group>

      {/* Zone 3: Illustrative Chamfered Seating Point */}
      <group ref={pointGroupRef}>
        <mesh
          geometry={geometries.pointCore}
          material={resolveMachined("point")}
          castShadow
          receiveShadow
          {...makeHandlers("point")}
        />
      </group>
    </group>
  );
}
