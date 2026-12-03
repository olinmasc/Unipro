"use client";

import {
  Component,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import * as THREE from "three";
import { Canvas } from "@react-three/fiber";
import { cn } from "@/lib/cn";
import { setAmbientHum } from "@/lib/sound";
import { type ViewerThemeMode } from "../animation/animation-types";
import { type CameraConfig } from "./viewer-types";

const noopSubscribe = () => () => {};

export function useViewerHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
}

function subscribeReducedMotion(onStoreChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  mediaQuery.addEventListener("change", onStoreChange);
  return () => mediaQuery.removeEventListener("change", onStoreChange);
}

export function useViewerReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
}

function detectWebGLSupport(): boolean {
  if (typeof document === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") ||
          canvas.getContext("webgl") ||
          canvas.getContext("experimental-webgl"))
    );
  } catch {
    return false;
  }
}

function detectCoarsePointer(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(): void {
    // Handled gracefully by rendering the engineering fallback card
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

export interface ViewerCanvasProps {
  cameraConfig: CameraConfig;
  ariaLabel: string;
  onKeyDown: (event: ReactKeyboardEvent<HTMLDivElement>) => void;
  /** Light studio (default) or dark obsidian cinematic studio container styling. */
  theme?: ViewerThemeMode;
  /** "demand" avoids GPU rendering while idle; "always" keeps continuous rendering. */
  frameloop?: "always" | "demand";
  /** Defer mounting WebGL Canvas until container approaches viewport via IntersectionObserver. */
  lazyMount?: boolean;
  /** Optional subtle overlay content rendered inside the stage wrapper (e.g. phase badge). */
  overlay?: ReactNode;
  className?: string;
  children: ReactNode;
}

/**
 * SSR-safe WebGL Canvas wrapper with consistent ACESFilmic tone mapping,
 * mobile-aware DPR capping, graceful WebGL fallback, touch-none gestures,
 * optional viewport lazy-mounting, on-demand frameloop support, and
 * accessible keyboard focus.
 */
export function ViewerCanvas({
  cameraConfig,
  ariaLabel,
  onKeyDown,
  theme = "studio-light",
  frameloop = "always",
  lazyMount = false,
  overlay,
  className,
  children,
}: ViewerCanvasProps) {
  const isHydrated = useViewerHydrated();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [hasEnteredViewport, setHasEnteredViewport] = useState(!lazyMount);
  const [webglAvailable] = useState<boolean>(() => detectWebGLSupport());
  const [webglLost, setWebglLost] = useState(false);
  const [isMobilePointer] = useState<boolean>(() => detectCoarsePointer());

  useEffect(() => () => setAmbientHum(false), []);

  useEffect(() => {
    if (!lazyMount || hasEnteredViewport) return;
    const node = containerRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      const rafId = window.requestAnimationFrame(() =>
        setHasEnteredViewport(true)
      );
      return () => window.cancelAnimationFrame(rafId);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEnteredViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px 0px" }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [lazyMount, hasEnteredViewport]);

  const shouldRenderCanvas =
    isHydrated && webglAvailable && (!lazyMount || hasEnteredViewport);
  const isDark = theme === "cinematic-dark";

  const webglFallback = (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center gap-2 px-6 text-center",
        isDark ? "bg-[#0E0F10] text-[#F5F3EE]" : "bg-[#F7F6F2] text-charcoal"
      )}
    >
      <span
        className={cn(
          "inline-flex items-center gap-1.5 rounded-[2px] border border-orange/40 px-2.5 py-1 font-body text-[0.75rem] font-semibold uppercase tracking-[0.08em]",
          isDark ? "text-orange-on-dark" : "text-orange-text"
        )}
      >
        WebGL Unavailable
      </span>
      <p
        className={cn(
          "max-w-[44ch] font-body text-[0.8125rem] leading-5",
          isDark ? "text-[#C8C9C3]" : "text-ink-secondary"
        )}
      >
        3D hardware acceleration is disabled in this browser environment. All
        transcribed dimensional tables, technical schematics, and quotation
        controls remain fully available.
      </p>
    </div>
  );

  return (
    <div
      ref={containerRef}
      role="region"
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerEnter={() => setAmbientHum(true)}
      onPointerLeave={() => setAmbientHum(false)}
      aria-label={ariaLabel}
      className={cn(
        "relative h-[320px] sm:h-[400px] lg:h-[480px] w-full touch-none cursor-grab active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-orange focus-visible:outline-offset-[-2px]",
        isDark ? "bg-[#0E0F10]" : "bg-[#F7F6F2]",
        className
      )}
    >
      {!isHydrated ? (
        <div
          className={cn(
            "flex h-full w-full items-center justify-center",
            isDark ? "bg-[#0E0F10]" : "bg-canvas/50"
          )}
        >
          <span
            className={cn(
              "font-body text-[0.8125rem] font-medium",
              isDark ? "text-[#A8AAA5]" : "text-ink-secondary"
            )}
          >
            Initialising 3D inspection stage…
          </span>
        </div>
      ) : !webglAvailable || webglLost ? (
        webglFallback
      ) : shouldRenderCanvas ? (
        <WebGLErrorBoundary fallback={webglFallback}>
          <Canvas
            frameloop={frameloop}
            dpr={isMobilePointer ? [1, 1.5] : [1, 2]}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener("webglcontextlost", (event) => {
                event.preventDefault();
                setWebglLost(true);
              });
            }}
            camera={{
              fov: cameraConfig.fov,
              near: 0.1,
              far: 100,
              position: cameraConfig.initialPosition,
            }}
            gl={{
              antialias: !isMobilePointer,
              powerPreference: "high-performance",
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: isDark ? 1.08 : 1.0,
            }}
          >
            {children}
          </Canvas>
        </WebGLErrorBoundary>
      ) : (
        <div
          className={cn(
            "flex h-full w-full items-center justify-center",
            isDark ? "bg-[#0E0F10]" : "bg-canvas/50"
          )}
        >
          <span
            className={cn(
              "font-body text-[0.8125rem] font-medium",
              isDark ? "text-[#A8AAA5]" : "text-ink-secondary"
            )}
          >
            Preparing 3D inspection stage…
          </span>
        </div>
      )}

      {overlay}
    </div>
  );
}
