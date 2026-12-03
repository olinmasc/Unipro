"use client";

import { useEffect, useSyncExternalStore } from "react";

/**
 * Shared Motion Tokens & Utilities (Step 3 Motion System)
 * Standards: Emil Kowalski (animate / emil-design-eng / review-animations) + Unipro DESIGN_SYSTEM.md
 */
export const MOTION_EASINGS = {
  /** Strong ease-out for UI entrances, dropdowns, and tactile presses */
  out: "cubic-bezier(0.23, 1, 0.32, 1)",
  /** Strong ease-in-out for on-screen morphs, clip-paths, and view slides */
  inOut: "cubic-bezier(0.77, 0, 0.175, 1)",
  /** Drawer / sheet glide curve */
  drawer: "cubic-bezier(0.32, 0.72, 0, 1)",
  /** Editorial reveal settle */
  reveal: "cubic-bezier(0.16, 1, 0.3, 1)",
} as const;

export const MOTION_DURATIONS_MS = {
  press: 140,
  fast: 160,
  ui: 220,
  modal: 280,
  drawer: 400,
  reveal: 540,
  exit: 150,
} as const;

export const MOTION_SPRINGS = {
  /** Subtle tactile spring config */
  taut: { type: "spring" as const, duration: 0.35, bounce: 0.1 },
  /** Magnetic CTA attraction damping (interpolates smoothly toward pointer offset) */
  magneticLerp: 0.24,
  magneticMaxPx: 6,
} as const;

/** Non-uniform subtle grid stagger delays (capped within 30–50ms step intervals). */
export const STAGGER_DELAYS_MS = [0, 40, 75, 105, 130, 150, 165, 180] as const;

export function getStaggerDelayMs(index: number): number {
  if (index <= 0) return 0;
  if (index < STAGGER_DELAYS_MS.length) return STAGGER_DELAYS_MS[index];
  return 180 + Math.min(index - STAGGER_DELAYS_MS.length + 1, 8) * 15;
}

function subscribeReducedMotion(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * SSR-safe hook monitoring prefers-reduced-motion.
 */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

function subscribeFinePointer(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/**
 * Gates pointer-dependent interactions (such as magnetic CTAs) exclusively to
 * hover-capable precision pointers, preventing touch tap artifacts.
 */
export function useIsFinePointer(): boolean {
  return useSyncExternalStore(
    subscribeFinePointer,
    () => window.matchMedia("(hover: hover) and (pointer: fine)").matches,
    () => false
  );
}

/**
 * Attaches an interruptible, damped magnetic cursor attraction directly to a
 * primary CTA DOM element (transform only; zero parent CSS variable recalc).
 */
export function useMagneticCta<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  enabled: boolean
): void {
  const prefersReduced = usePrefersReducedMotion();
  const isFinePointer = useIsFinePointer();

  useEffect(() => {
    const el = ref.current;
    if (!el || !enabled || prefersReduced || !isFinePointer) {
      if (el) el.style.transform = "";
      return;
    }

    let rafId = 0;
    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let targetScale = 1;
    let currentScale = 1;
    let running = false;

    const applyTransform = (x: number, y: number, scale: number) => {
      if (
        Math.abs(x) < 0.02 &&
        Math.abs(y) < 0.02 &&
        Math.abs(scale - 1) < 0.002
      ) {
        el.style.transform = "";
        return;
      }
      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
    };

    const tick = () => {
      currentX += (targetX - currentX) * MOTION_SPRINGS.magneticLerp;
      currentY += (targetY - currentY) * MOTION_SPRINGS.magneticLerp;
      currentScale += (targetScale - currentScale) * 0.34;

      const settled =
        Math.abs(targetX - currentX) < 0.06 &&
        Math.abs(targetY - currentY) < 0.06 &&
        Math.abs(targetScale - currentScale) < 0.002;

      if (settled && targetX === 0 && targetY === 0 && targetScale === 1) {
        applyTransform(0, 0, 1);
        running = false;
        return;
      }

      if (settled) {
        applyTransform(targetX, targetY, targetScale);
        running = false;
        return;
      }

      applyTransform(currentX, currentY, currentScale);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!running) {
        running = true;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const relX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
      const relY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
      targetX = Math.max(-1, Math.min(1, relX)) * MOTION_SPRINGS.magneticMaxPx;
      targetY = Math.max(-1, Math.min(1, relY)) * (MOTION_SPRINGS.magneticMaxPx * 0.75);
      startLoop();
    };

    const onPointerDown = () => {
      targetScale = 0.97;
      startLoop();
    };

    const onPointerUp = () => {
      targetScale = 1;
      startLoop();
    };

    const reset = () => {
      targetScale = 1;
      targetX = 0;
      targetY = 0;
      startLoop();
    };

    el.addEventListener("pointermove", onPointerMove, { passive: true });
    el.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    el.addEventListener("pointerleave", reset);
    el.addEventListener("blur", reset);

    return () => {
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointerleave", reset);
      el.removeEventListener("blur", reset);
      if (rafId) window.cancelAnimationFrame(rafId);
      el.style.transform = "";
    };
  }, [ref, enabled, prefersReduced, isFinePointer]);
}
