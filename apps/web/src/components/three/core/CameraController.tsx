"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import {
  type CameraCommand,
  type CameraConfig,
  type CameraPreset,
  type Vec3Tuple,
} from "./viewer-types";

export interface CustomCameraPoseCommand {
  position: Vec3Tuple;
  target: Vec3Tuple;
  requestId: number;
}

export interface LiveCameraDriveState {
  active: boolean;
  position: Vec3Tuple;
  target: Vec3Tuple;
}

export interface CameraControllerProps {
  cameraConfig: CameraConfig;
  command: CameraCommand;
  /** Optional one-shot custom pose command (e.g. macro component close-up or exploded framing). */
  customPoseCommand?: CustomCameraPoseCommand | null;
  /** Optional continuous camera drive ref used during automated commercial playback. */
  liveCameraDriveRef?: React.RefObject<LiveCameraDriveState | null>;
  prefersReducedMotion: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
  onUserInteractionStart: () => void;
}

export function computePresetPosition(
  preset: CameraPreset,
  aspect: number,
  cameraConfig: CameraConfig,
  targetOut: THREE.Vector3
): THREE.Vector3 {
  const [dx, dy, dz] = cameraConfig.presetDirections[preset];
  const dir = targetOut.set(dx, dy, dz).normalize();
  const narrowMultiplier =
    aspect < 1.35 ? Math.min(1.65, 1.35 / Math.max(0.68, aspect)) : 1;
  return dir.multiplyScalar(cameraConfig.baseDistance * narrowMultiplier);
}

/**
 * Shared keyboard orbit, zoom, preset, and reset handler for any 3D viewer.
 * Returns true if the event was handled.
 */
export function applyKeyboardCameraNavigation(
  key: string,
  controls: OrbitControlsImpl | null,
  cameraConfig: CameraConfig,
  callbacks: {
    applyPreset: (preset: CameraPreset) => void;
    reset: () => void;
    markCustomView: () => void;
  }
): boolean {
  if (key === "r" || key === "R") {
    callbacks.reset();
    return true;
  }
  if (key === "1") {
    callbacks.applyPreset("front");
    return true;
  }
  if (key === "2") {
    callbacks.applyPreset("side");
    return true;
  }
  if (key === "3") {
    callbacks.applyPreset("isometric");
    return true;
  }

  if (!controls) return false;

  const camera = controls.object;
  const offset = camera.position.clone().sub(controls.target);
  const spherical = new THREE.Spherical().setFromVector3(offset);
  const angleStep = 0.12;

  switch (key) {
    case "ArrowLeft":
      spherical.theta -= angleStep;
      break;
    case "ArrowRight":
      spherical.theta += angleStep;
      break;
    case "ArrowUp":
      spherical.phi = Math.max(0.15, spherical.phi - angleStep);
      break;
    case "ArrowDown":
      spherical.phi = Math.min(Math.PI - 0.15, spherical.phi + angleStep);
      break;
    case "+":
    case "=":
      spherical.radius = Math.max(
        cameraConfig.minDistance,
        spherical.radius * 0.9
      );
      break;
    case "-":
    case "_":
      spherical.radius = Math.min(
        cameraConfig.maxDistance,
        spherical.radius * 1.1
      );
      break;
    default:
      return false;
  }

  callbacks.markCustomView();
  offset.setFromSpherical(spherical);
  camera.position.copy(controls.target).add(offset);
  controls.update();
  return true;
}

/**
 * Shared OrbitControls + smooth camera preset transition controller.
 * - Immediately interrupts transitions on manual pointer/touch interaction.
 * - Respects prefers-reduced-motion (snaps instantaneously, disables damping).
 * - Preserves responsive narrow-viewport framing.
 */
export function CameraController({
  cameraConfig,
  command,
  customPoseCommand = null,
  liveCameraDriveRef,
  prefersReducedMotion,
  controlsRef,
  onUserInteractionStart,
}: CameraControllerProps) {
  const size = useThree((state) => state.size);
  const camera = useThree((state) => state.camera);
  const invalidate = useThree((state) => state.invalidate);

  const desiredPositionRef = useRef(new THREE.Vector3());
  const desiredTargetRef = useRef(new THREE.Vector3(0, 0, 0));
  const isAnimatingRef = useRef(false);
  const lastHandledRequestRef = useRef(-1);
  const lastHandledCustomRequestRef = useRef(-1);

  const aspect = size.height > 0 ? size.width / size.height : 1.4;
  const narrowMultiplier =
    aspect < 1.35 ? Math.min(1.65, 1.35 / Math.max(0.68, aspect)) : 1;

  // Initial framing on mount
  useEffect(() => {
    if (lastHandledRequestRef.current === -1) {
      computePresetPosition(
        command.preset,
        aspect,
        cameraConfig,
        camera.position
      );
      camera.lookAt(0, 0, 0);
      controlsRef.current?.target.set(0, 0, 0);
      controlsRef.current?.update();
      lastHandledRequestRef.current = command.requestId;
      invalidate();
    }
  }, [
    aspect,
    camera,
    cameraConfig,
    command.preset,
    command.requestId,
    controlsRef,
    invalidate,
  ]);

  // Wake frameloop="demand" immediately whenever preset or custom macro pose changes
  useEffect(() => {
    invalidate();
  }, [command.requestId, customPoseCommand?.requestId, invalidate]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    // 1. Preset command (Front / Side / Isometric / Reset)
    if (lastHandledRequestRef.current !== command.requestId) {
      lastHandledRequestRef.current = command.requestId;
      computePresetPosition(
        command.preset,
        aspect,
        cameraConfig,
        desiredPositionRef.current
      );
      desiredTargetRef.current.set(0, 0, 0);

      if (prefersReducedMotion) {
        camera.position.copy(desiredPositionRef.current);
        controls.target.copy(desiredTargetRef.current);
        controls.update();
        isAnimatingRef.current = false;
        invalidate();
        return;
      }

      isAnimatingRef.current = true;
    }

    // 2. Custom macro / exploded / hero pose command
    if (
      customPoseCommand &&
      lastHandledCustomRequestRef.current !== customPoseCommand.requestId
    ) {
      lastHandledCustomRequestRef.current = customPoseCommand.requestId;
      const [tx, ty, tz] = customPoseCommand.target;
      const [px, py, pz] = customPoseCommand.position;
      // Preserve framing angle while gently pulling back on narrow portrait viewports
      desiredTargetRef.current.set(tx, ty, tz);
      desiredPositionRef.current.set(
        tx + (px - tx) * narrowMultiplier,
        ty + (py - ty) * narrowMultiplier,
        tz + (pz - tz) * narrowMultiplier
      );

      if (prefersReducedMotion) {
        camera.position.copy(desiredPositionRef.current);
        controls.target.copy(desiredTargetRef.current);
        controls.update();
        isAnimatingRef.current = false;
        invalidate();
        return;
      }

      isAnimatingRef.current = true;
    }

    // 3. Continuous automated commercial playback camera glide (yields immediately on user drag)
    const liveDrive = liveCameraDriveRef?.current;
    if (liveDrive?.active && !prefersReducedMotion) {
      const [tx, ty, tz] = liveDrive.target;
      const [px, py, pz] = liveDrive.position;
      desiredTargetRef.current.set(tx, ty, tz);
      desiredPositionRef.current.set(
        tx + (px - tx) * narrowMultiplier,
        ty + (py - ty) * narrowMultiplier,
        tz + (pz - tz) * narrowMultiplier
      );

      const step = 1 - Math.exp(-6.5 * Math.min(delta, 0.1));
      camera.position.lerp(desiredPositionRef.current, step);
      controls.target.lerp(desiredTargetRef.current, step);
      controls.update();
      invalidate();
      return;
    }

    // 4. One-shot smooth camera glide
    if (isAnimatingRef.current) {
      const step = 1 - Math.exp(-8.5 * Math.min(delta, 0.1));
      camera.position.lerp(desiredPositionRef.current, step);
      controls.target.lerp(desiredTargetRef.current, step);
      controls.update();
      invalidate();

      const posDist = camera.position.distanceTo(desiredPositionRef.current);
      const tgtDist = controls.target.distanceTo(desiredTargetRef.current);

      if (posDist < 0.004 && tgtDist < 0.004) {
        camera.position.copy(desiredPositionRef.current);
        controls.target.copy(desiredTargetRef.current);
        controls.update();
        isAnimatingRef.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping={!prefersReducedMotion}
      dampingFactor={0.08}
      rotateSpeed={0.8}
      zoomSpeed={0.85}
      panSpeed={0.65}
      enablePan
      minDistance={cameraConfig.minDistance}
      maxDistance={cameraConfig.maxDistance}
      onStart={() => {
        isAnimatingRef.current = false;
        if (liveCameraDriveRef?.current) {
          liveCameraDriveRef.current.active = false;
        }
        onUserInteractionStart();
      }}
    />
  );
}
