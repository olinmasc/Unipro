"use client";

import { type ReactNode, useCallback, useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { useIsFinePointer, usePrefersReducedMotion } from "@/lib/motion";

export interface InertialCardProps {
  children: ReactNode;
  className?: string;
  maxTiltDeg?: number;
  maxShiftPx?: number;
}

/**
 * Adds restrained, damped pointer tilt and micro-parallax via CSS transform
 * variables strictly on desktop hover pointers with reduced motion disabled.
 */
export function InertialCard({
  children,
  className,
  maxTiltDeg = 2.2,
  maxShiftPx = 3,
}: InertialCardProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isFinePointer = useIsFinePointer();
  const cardRef = useRef<HTMLDivElement>(null);

  const targetRef = useRef({ rx: 0, ry: 0, tx: 0, ty: 0 });
  const currentRef = useRef({ rx: 0, ry: 0, tx: 0, ty: 0 });
  const rafRef = useRef<number | null>(null);

  const isActive = isFinePointer && !prefersReducedMotion;

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const scheduleStep = useCallback(() => {
    if (rafRef.current !== null) return;

    const tick = () => {
      rafRef.current = null;
      const node = cardRef.current;
      if (!node) return;

      const target = targetRef.current;
      const current = currentRef.current;
      const lerp = 0.16;

      current.rx += (target.rx - current.rx) * lerp;
      current.ry += (target.ry - current.ry) * lerp;
      current.tx += (target.tx - current.tx) * lerp;
      current.ty += (target.ty - current.ty) * lerp;

      node.style.setProperty("--card-rx", `${current.rx.toFixed(3)}deg`);
      node.style.setProperty("--card-ry", `${current.ry.toFixed(3)}deg`);
      node.style.setProperty("--card-tx", `${current.tx.toFixed(2)}px`);
      node.style.setProperty("--card-ty", `${current.ty.toFixed(2)}px`);

      const remaining =
        Math.abs(target.rx - current.rx) +
        Math.abs(target.ry - current.ry) +
        Math.abs(target.tx - current.tx) +
        Math.abs(target.ty - current.ty);

      if (remaining > 0.015) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    rafRef.current = window.requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    if (!isActive && cardRef.current) {
      cardRef.current.style.removeProperty("--card-rx");
      cardRef.current.style.removeProperty("--card-ry");
      cardRef.current.style.removeProperty("--card-tx");
      cardRef.current.style.removeProperty("--card-ty");
      stopRaf();
    }
    return () => stopRaf();
  }, [isActive, stopRaf]);

  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!isActive) return;
    const node = cardRef.current;
    if (!node) return;

    const rect = node.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((event.clientY - rect.top) / rect.height) * 2 - 1;

    targetRef.current = {
      rx: -ny * maxTiltDeg,
      ry: nx * maxTiltDeg,
      tx: nx * maxShiftPx,
      ty: ny * maxShiftPx,
    };
    scheduleStep();
  };

  const onPointerLeave = () => {
    targetRef.current = { rx: 0, ry: 0, tx: 0, ty: 0 };
    if (isActive) {
      scheduleStep();
    }
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={cn("unipro-inertial-card", className)}
    >
      {children}
    </div>
  );
}
