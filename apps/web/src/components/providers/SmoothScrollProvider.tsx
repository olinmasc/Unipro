"use client";

import Lenis, { type ScrollToOptions } from "lenis";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { useIsFinePointer, usePrefersReducedMotion } from "@/lib/motion";

export interface SmoothScrollContextValue {
  scrollTo: (target: string | number | HTMLElement, options?: ScrollToOptions) => void;
  pause: () => void;
  resume: () => void;
  isSmoothActive: boolean;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollTo: (target, options) => {
    if (typeof window === "undefined") return;
    if (typeof target === "number") {
      window.scrollTo({ top: target, behavior: "auto" });
      return;
    }
    const element =
      typeof target === "string" ? document.querySelector(target) : target;
    if (element instanceof HTMLElement) {
      const top =
        element.getBoundingClientRect().top + window.scrollY + (options?.offset ?? -76);
      window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
    }
  },
  pause: () => {},
  resume: () => {},
  isSmoothActive: false,
});

export function useSmoothScroll(): SmoothScrollContextValue {
  return useContext(SmoothScrollContext);
}

/**
 * Coordinates desktop inertial wheel scrolling via Lenis without disabling
 * native scrollbars, keyboard navigation, anchor links, or mobile touch physics.
 */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isFinePointer = useIsFinePointer();
  const lenisRef = useRef<Lenis | null>(null);
  const pauseDepthRef = useRef(0);

  const isSmoothActive = isFinePointer && !prefersReducedMotion;

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isSmoothActive) {
      document.documentElement.classList.remove("lenis", "lenis-smooth");
      return;
    }

    const lenis = new Lenis({
      lerp: 0.11,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      syncTouch: false,
      autoRaf: true,
      allowNestedScroll: true,
      anchors: {
        offset: -76,
      },
      prevent: (node) =>
        Boolean(
          node.closest(
            '[data-lenis-prevent], [role="dialog"][aria-modal="true"], [data-slot="assist-panel"]'
          )
        ),
    });

    lenisRef.current = lenis;
    document.documentElement.classList.add("lenis", "lenis-smooth");

    if (pauseDepthRef.current > 0) {
      lenis.stop();
    }

    const onVisibilityChange = () => {
      if (!lenisRef.current) return;
      if (document.hidden) {
        lenisRef.current.stop();
      } else if (pauseDepthRef.current === 0) {
        lenisRef.current.start();
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      document.documentElement.classList.remove("lenis", "lenis-smooth");
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [isSmoothActive]);

  const scrollTo = useCallback(
    (target: string | number | HTMLElement, options?: ScrollToOptions) => {
      const lenis = lenisRef.current;
      if (lenis && isSmoothActive) {
        lenis.scrollTo(target, {
          offset: -76,
          ...options,
        });
        return;
      }

      if (typeof window === "undefined") return;
      if (typeof target === "number") {
        window.scrollTo({
          top: target,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
        return;
      }
      const element =
        typeof target === "string" ? document.querySelector(target) : target;
      if (element instanceof HTMLElement) {
        const top =
          element.getBoundingClientRect().top + window.scrollY + (options?.offset ?? -76);
        window.scrollTo({
          top: Math.max(0, top),
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      }
    },
    [isSmoothActive, prefersReducedMotion]
  );

  const pause = useCallback(() => {
    pauseDepthRef.current += 1;
    lenisRef.current?.stop();
  }, []);

  const resume = useCallback(() => {
    pauseDepthRef.current = Math.max(0, pauseDepthRef.current - 1);
    if (pauseDepthRef.current === 0 && !document.hidden) {
      lenisRef.current?.start();
    }
  }, []);

  const value = useMemo(
    () => ({ scrollTo, pause, resume, isSmoothActive }),
    [scrollTo, pause, resume, isSmoothActive]
  );

  return (
    <SmoothScrollContext.Provider value={value}>
      {children}
    </SmoothScrollContext.Provider>
  );
}
