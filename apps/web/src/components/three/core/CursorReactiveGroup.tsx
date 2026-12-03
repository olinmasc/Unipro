"use client";

import { type ReactNode, useEffect, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { useIsFinePointer, usePrefersReducedMotion } from "@/lib/motion";

export interface CursorReactiveGroupProps {
  children: ReactNode;
  maxPitch?: number;
  maxYaw?: number;
  enabled?: boolean;
}

/**
 * Adds subtle damped cursor-reactive pitch/yaw tilt to a 3D fastener stage.
 * Automatically wakes Three's on-demand frameloop only while settling, pauses
 * cleanly during OrbitControls drag gestures, and stays inert on touch/reduced motion.
 */
export function CursorReactiveGroup({
  children,
  maxPitch = 0.075,
  maxYaw = 0.12,
  enabled = true,
}: CursorReactiveGroupProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isFinePointer = useIsFinePointer();
  const { gl, invalidate } = useThree();

  const groupRef = useRef<THREE.Group>(null);
  const targetRef = useRef({ pitch: 0, yaw: 0 });
  const currentRef = useRef({ pitch: 0, yaw: 0 });
  const isDraggingRef = useRef(false);

  const isActive = enabled && isFinePointer && !prefersReducedMotion;

  useEffect(() => {
    const domElement = gl.domElement;
    if (!domElement) return;

    if (!isActive) {
      targetRef.current = { pitch: 0, yaw: 0 };
      currentRef.current = { pitch: 0, yaw: 0 };
      if (groupRef.current) {
        groupRef.current.rotation.set(0, 0, 0);
      }
      invalidate();
      return;
    }

    const onPointerDown = () => {
      isDraggingRef.current = true;
      targetRef.current = { pitch: 0, yaw: 0 };
      invalidate();
    };

    const onPointerUp = () => {
      isDraggingRef.current = false;
    };

    const onPointerMove = (event: PointerEvent) => {
      if (isDraggingRef.current) return;
      const rect = domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nx = THREE.MathUtils.clamp(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -1,
        1
      );
      const ny = THREE.MathUtils.clamp(
        ((event.clientY - rect.top) / rect.height) * 2 - 1,
        -1,
        1
      );

      targetRef.current = {
        pitch: ny * maxPitch,
        yaw: nx * maxYaw,
      };
      invalidate();
    };

    const onPointerLeave = () => {
      isDraggingRef.current = false;
      targetRef.current = { pitch: 0, yaw: 0 };
      invalidate();
    };

    domElement.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    domElement.addEventListener("pointermove", onPointerMove, { passive: true });
    domElement.addEventListener("pointerleave", onPointerLeave, { passive: true });

    return () => {
      domElement.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      domElement.removeEventListener("pointermove", onPointerMove);
      domElement.removeEventListener("pointerleave", onPointerLeave);
    };
  }, [gl, invalidate, isActive, maxPitch, maxYaw]);

  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;

    if (!isActive) {
      if (group.rotation.x !== 0 || group.rotation.y !== 0) {
        group.rotation.set(0, 0, 0);
        invalidate();
      }
      return;
    }

    const dt = Math.min(delta, 0.05);
    const smoothing = 1 - Math.exp(-7.5 * dt);
    const target = targetRef.current;
    const current = currentRef.current;

    current.pitch = THREE.MathUtils.lerp(current.pitch, target.pitch, smoothing);
    current.yaw = THREE.MathUtils.lerp(current.yaw, target.yaw, smoothing);

    group.rotation.x = current.pitch;
    group.rotation.y = current.yaw;

    const remaining =
      Math.abs(target.pitch - current.pitch) + Math.abs(target.yaw - current.yaw);
    if (remaining > 0.0004) {
      invalidate();
    }
  });

  return <group ref={groupRef}>{children}</group>;
}
