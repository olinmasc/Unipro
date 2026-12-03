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
import { WASHER_ANIMATION_PROFILE } from "./washerAnimationProfile";
import { createWasherGeometries } from "./washerGeometry";

export interface WasherModelProps {
  materialId?: MaterialGradeId;
  finishId?: SurfaceFinishId;
  /** Optional display filter: "paired" (default), "plain", or "spring". */
  variant?: string;
  cinematic?: CinematicRuntimeProps;
}

const PLAIN_PART = WASHER_ANIMATION_PROFILE.parts[0];
const SPRING_PART = WASHER_ANIMATION_PROFILE.parts[1];

export function WasherModel({
  materialId = DEFAULT_MATERIAL_ID,
  finishId = DEFAULT_FINISH_ID,
  variant = "paired",
  cinematic,
}: WasherModelProps) {
  const geometries = useMemo(() => createWasherGeometries(), []);

  const materialBundle = useMemo(() => {
    const base = createFastenerMaterialSet(materialId, finishId);
    const mutedMachined = base.machinedSteel.clone();
    mutedMachined.color = base.machinedSteel.color.clone().multiplyScalar(0.55);
    mutedMachined.envMapIntensity = base.machinedSteel.envMapIntensity * 0.55;

    const focusedMachined = base.machinedSteel.clone();
    focusedMachined.envMapIntensity = base.machinedSteel.envMapIntensity * 1.24;
    focusedMachined.emissive = new THREE.Color("#E87532");
    focusedMachined.emissiveIntensity = 0.045;

    return {
      base,
      mutedMachined,
      focusedMachined,
      dispose: () => {
        mutedMachined.dispose();
        focusedMachined.dispose();
        base.dispose();
      },
    };
  }, [materialId, finishId]);

  useEffect(() => () => geometries.dispose(), [geometries]);
  useEffect(() => () => materialBundle.dispose(), [materialBundle]);

  const plainGroupRef = useRef<THREE.Group | null>(null);
  const springGroupRef = useRef<THREE.Group | null>(null);
  const axisGuideRef = useRef<THREE.Group | null>(null);

  const showPlain = variant !== "spring";
  const showSpring = variant !== "plain";
  const isPaired = showPlain && showSpring;

  useFrame(() => {
    const progress = cinematic?.explodeProgressRef.current ?? 0;
    const plainTf = evaluatePartTransform(PLAIN_PART, progress);
    const springTf = evaluatePartTransform(SPRING_PART, progress);

    const basePlainZ = isPaired ? 0.24 : 0;
    const baseSpringZ = isPaired ? -0.24 : 0;

    plainGroupRef.current?.position.set(
      plainTf.offset[0],
      plainTf.offset[1],
      basePlainZ + (isPaired ? plainTf.offset[2] : 0)
    );
    if (springGroupRef.current) {
      springGroupRef.current.position.set(
        springTf.offset[0],
        springTf.offset[1],
        baseSpringZ + (isPaired ? springTf.offset[2] : 0)
      );
      springGroupRef.current.rotation.z = springTf.rotationZ;
    }
    if (axisGuideRef.current) {
      axisGuideRef.current.visible =
        Boolean(cinematic) && isPaired && progress > 0.04;
    }
  });

  const axisLinePoints = useMemo<Vec3Tuple[]>(
    () => [
      [0, 0, -1.15],
      [0, 0, 1.15],
    ],
    []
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
          dashSize={0.08}
          gapSize={0.05}
        />
      </group>

      {showPlain && (
        <group ref={plainGroupRef} position={[0, 0, isPaired ? 0.24 : 0]}>
          <mesh
            geometry={geometries.plainWasher}
            material={resolveMachined("plain-washer")}
            castShadow
            receiveShadow
            {...makeHandlers("plain-washer")}
          />
        </group>
      )}

      {showSpring && (
        <group ref={springGroupRef} position={[0, 0, isPaired ? -0.24 : 0]}>
          <mesh
            geometry={geometries.springWasher}
            material={resolveMachined("spring-washer")}
            castShadow
            receiveShadow
            {...makeHandlers("spring-washer")}
          />
        </group>
      )}
    </group>
  );
}
