"use client";

import { ViewTransition, type ReactNode, useEffect, useRef } from "react";
import { getStaggerDelayMs, usePrefersReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/cn";

export interface RouteTransitionProps {
  children: ReactNode;
}

/**
 * Wraps each App Router page in React 19.3 <ViewTransition> with asymmetric
 * directional nav-forward / nav-back choreography and default="none" so
 * unrelated Suspense/hash updates never trigger unwanted page slides.
 */
export function RouteTransition({ children }: RouteTransitionProps) {
  return (
    <ViewTransition
      enter={{
        "nav-forward": "nav-forward",
        "nav-back": "nav-back",
        default: "none",
      }}
      exit={{
        "nav-forward": "nav-forward",
        "nav-back": "nav-back",
        default: "none",
      }}
      default="none"
    >
      {children}
    </ViewTransition>
  );
}

export interface ScrollRevealProps {
  children: ReactNode;
  className?: string;
  delayMs?: number;
  variant?: "rise" | "headline";
}

/**
 * Progressive-enhancement viewport reveal (transform + opacity + optional mask).
 * Renders visible in SSR HTML; only primes items genuinely below the fold on
 * mount and reveals them once via IntersectionObserver.
 */
export function ScrollReveal({
  children,
  className,
  delayMs = 0,
  variant = "rise",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReduced || typeof IntersectionObserver === "undefined") {
      if (el) delete el.dataset.revealState;
      return;
    }

    const isInOrAboveViewport = () =>
      el.getBoundingClientRect().top <= window.innerHeight * 0.98;

    if (isInOrAboveViewport()) {
      el.dataset.revealState = "visible";
      return;
    }

    el.dataset.revealState = "hidden";
    let settled = false;
    let observer: IntersectionObserver | null = null;

    const cleanup = () => {
      observer?.disconnect();
      window.removeEventListener("scroll", checkFallback);
      window.removeEventListener("resize", checkFallback);
    };

    const reveal = () => {
      if (settled) return;
      settled = true;
      el.dataset.revealState = "visible";
      cleanup();
    };

    function checkFallback() {
      if (!settled && isInOrAboveViewport()) {
        reveal();
      }
    }

    observer = new IntersectionObserver(
      (entries) => {
        if (settled) return;
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight * 0.98) {
            reveal();
            break;
          }
        }
      },
      {
        threshold: 0,
        rootMargin: "2000px 0px 80px 0px",
      }
    );

    observer.observe(el);
    window.addEventListener("scroll", checkFallback, { passive: true });
    window.addEventListener("resize", checkFallback, { passive: true });
    return cleanup;
  }, [prefersReduced]);

  return (
    <div
      ref={ref}
      style={delayMs > 0 ? { transitionDelay: `${delayMs}ms` } : undefined}
      className={cn(
        variant === "headline" ? "unipro-headline-reveal" : "unipro-reveal",
        className
      )}
    >
      {children}
    </div>
  );
}

export interface StaggerGridProps {
  children: ReactNode;
  className?: string;
  /** Disable entrance stagger during live filter interactions for instant feedback. */
  active?: boolean;
}

/**
 * Coordinates a subtle non-uniform 30–50ms entrance cascade across grid cards
 * once when entering the viewport, keeping pointer interactions unblocked.
 */
export function StaggerGrid({
  children,
  className,
  active = true,
}: StaggerGridProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      !active ||
      prefersReduced ||
      typeof IntersectionObserver === "undefined"
    ) {
      if (el) delete el.dataset.staggerState;
      return;
    }

    const isInOrAboveViewport = () =>
      el.getBoundingClientRect().top <= window.innerHeight * 0.98;

    if (isInOrAboveViewport()) {
      el.dataset.staggerState = "visible";
      return;
    }

    el.dataset.staggerState = "hidden";
    let settled = false;
    let observer: IntersectionObserver | null = null;

    const cleanup = () => {
      observer?.disconnect();
      window.removeEventListener("scroll", checkFallback);
      window.removeEventListener("resize", checkFallback);
    };

    const reveal = () => {
      if (settled) return;
      settled = true;
      el.dataset.staggerState = "visible";
      cleanup();
    };

    function checkFallback() {
      if (!settled && isInOrAboveViewport()) {
        reveal();
      }
    }

    observer = new IntersectionObserver(
      (entries) => {
        if (settled) return;
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight * 0.98) {
            reveal();
            break;
          }
        }
      },
      {
        threshold: 0,
        rootMargin: "2000px 0px 80px 0px",
      }
    );

    observer.observe(el);
    window.addEventListener("scroll", checkFallback, { passive: true });
    window.addEventListener("resize", checkFallback, { passive: true });
    return cleanup;
  }, [active, prefersReduced]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export function StaggerItem({
  index,
  children,
  className,
}: {
  index: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      style={{ transitionDelay: `${getStaggerDelayMs(index)}ms` }}
      className={cn("unipro-stagger-item", className)}
    >
      {children}
    </div>
  );
}
