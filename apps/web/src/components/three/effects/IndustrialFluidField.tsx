"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { cn } from "@/lib/cn";
import { useIsFinePointer, usePrefersReducedMotion } from "@/lib/motion";

export interface IndustrialFluidFieldProps {
  tone?: "light" | "dark";
  className?: string;
}

const MAX_WAKES = 10;

const VERTEX_SHADER = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `
precision mediump float;

varying vec2 vUv;

uniform float uTime;
uniform float uAspect;
uniform float uTone;
uniform float uIdleEnergy;
uniform vec2 uPointer;
uniform vec2 uPointerVel;
uniform vec4 uWakes[${MAX_WAKES}]; // x, y, strength, age

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

void main() {
  vec2 uv = vUv;
  vec2 aspectUv = vec2(uv.x * uAspect, uv.y);

  // Subtle anisotropic brushed-steel grain (horizontal machining direction)
  float brush = sin(uv.y * 210.0 + sin(uv.x * 16.0) * 1.4) * 0.5 + 0.5;
  float microGrain = hash21(vec2(floor(uv.x * 260.0), floor(uv.y * 420.0)));
  float brushedPattern = brush * 0.55 + microGrain * 0.45;

  // Damped magnetic wake rings + velocity shearing (swarf/fluid lines)
  float rippleSum = 0.0;
  float ridgeSum = 0.0;
  vec2 distort = vec2(0.0);

  for (int i = 0; i < ${MAX_WAKES}; i++) {
    vec4 w = uWakes[i];
    if (w.z > 0.002) {
      vec2 wakePos = vec2(w.x * uAspect, w.y);
      vec2 delta = aspectUv - wakePos;
      float dist = length(delta);
      float radius = 0.06 + w.w * 0.46;
      float band = exp(-pow((dist - radius) * 11.5, 2.0));
      float core = exp(-dist * dist * 24.0);
      float lifeFade = w.z * exp(-w.w * 2.35);

      float wave = sin(dist * 46.0 - w.w * 11.0);
      float contribution = (band * (0.65 + 0.35 * wave) + core * 0.4) * lifeFade;

      rippleSum += contribution;
      ridgeSum += band * lifeFade;

      if (dist > 0.0005) {
        distort += normalize(delta) * contribution * 0.018;
      }
    }
  }

  // Live cursor swarf attraction pocket
  vec2 pPos = vec2(uPointer.x * uAspect, uPointer.y);
  vec2 pDelta = aspectUv - pPos;
  float pDist = length(pDelta);
  float velMag = clamp(length(uPointerVel) * 18.0, 0.0, 1.0);
  float cursorField = exp(-pDist * pDist * 14.0) * (0.28 + velMag * 0.72) * uIdleEnergy;

  // Subtle interference field in sheared UV coordinates
  vec2 sheared = uv + distort + uPointerVel * exp(-pDist * 4.5) * 0.08;
  float contour = sin((sheared.x * 26.0 + sheared.y * 8.0) + rippleSum * 5.0 + uTime * 0.45);
  float hairlines = smoothstep(0.78, 0.99, contour) * (0.35 * ridgeSum + cursorField * 0.55);

  float swarfEnergy = clamp(rippleSum * 0.75 + cursorField * 0.65 + hairlines, 0.0, 1.0);

  if (uTone < 0.5) {
    // Light hero vellum surface (#F5F3EE base — paint only subtle metallic steel ripples)
    vec3 steel = vec3(0.659, 0.667, 0.647);      // #A8AAA5
    vec3 charcoal = vec3(0.141, 0.145, 0.133);   // #242522
    vec3 orange = vec3(0.910, 0.459, 0.196);     // #E87532 (trace glint only)

    vec3 color = mix(steel, charcoal, hairlines * 0.55 + brushedPattern * 0.22);
    color = mix(color, orange, smoothstep(0.35, 1.0, velMag) * ridgeSum * 0.24);

    float alpha = clamp(
      swarfEnergy * 0.18 + brushedPattern * (0.012 + swarfEnergy * 0.045),
      0.0,
      0.24
    );
    gl_FragColor = vec4(color, alpha);
  } else {
    // Dark machined surface (#242522 charcoal base — paint cool graphite & copper wake highlights)
    vec3 graphite = vec3(0.34, 0.35, 0.33);
    vec3 brightSteel = vec3(0.68, 0.70, 0.68);
    vec3 orange = vec3(0.910, 0.459, 0.196);

    vec3 color = mix(graphite, brightSteel, clamp(hairlines + brushedPattern * 0.25, 0.0, 1.0));
    color = mix(color, orange, smoothstep(0.28, 1.0, velMag) * ridgeSum * 0.28);

    float alpha = clamp(
      swarfEnergy * 0.26 + brushedPattern * (0.018 + swarfEnergy * 0.055),
      0.0,
      0.32
    );
    gl_FragColor = vec4(color, alpha);
  }
}
`;

function isLowPowerEnvironment(): boolean {
  if (typeof navigator === "undefined" || typeof window === "undefined") {
    return true;
  }
  const lowCores =
    typeof navigator.hardwareConcurrency === "number" &&
    navigator.hardwareConcurrency <= 2;
  const saveData = Boolean(
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection
      ?.saveData
  );
  const narrowScreen = window.innerWidth < 768;
  return lowCores || saveData || narrowScreen;
}

/**
 * Restrained metallic velocity/swarf WebGL shader backdrop.
 * Renders at reduced resolution, pauses when offscreen or hidden, sleeps cleanly
 * at idle, and disables completely on mobile touch viewports or reduced motion.
 */
export function IndustrialFluidField({
  tone = "light",
  className,
}: IndustrialFluidFieldProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const isFinePointer = useIsFinePointer();
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (prefersReducedMotion || !isFinePointer || isLowPowerEnvironment()) {
      return;
    }

    const host = hostRef.current;
    if (!host) return;

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
      });
    } catch {
      return;
    }

    const canvas = renderer.domElement;
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.display = "block";
    canvas.style.pointerEvents = "none";
    host.appendChild(canvas);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const geometry = new THREE.PlaneGeometry(2, 2);

    const wakes: THREE.Vector4[] = Array.from(
      { length: MAX_WAKES },
      () => new THREE.Vector4(0.5, 0.5, 0, 1)
    );

    const uniforms = {
      uTime: { value: 0 },
      uAspect: { value: 16 / 9 },
      uTone: { value: tone === "dark" ? 1.0 : 0.0 },
      uIdleEnergy: { value: 0.75 },
      uPointer: { value: new THREE.Vector2(0.58, 0.45) },
      uPointerVel: { value: new THREE.Vector2(0, 0) },
      uWakes: { value: wakes },
    };

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
    });

    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    let wakeCursor = 0;
    const pointerSmooth = new THREE.Vector2(0.58, 0.45);
    const pointerTarget = new THREE.Vector2(0.58, 0.45);
    const lastInjectPos = new THREE.Vector2(0.58, 0.45);
    let lastInjectTime = 0;
    let isVisible = true;
    let activeEnergy = 0.85;
    let rafId = 0;
    let lastTimestamp = performance.now();

    // Gentle opening metallic settle on initial mount
    wakes[0].set(0.64, 0.48, 0.75, 0.04);

    const resize = () => {
      if (!renderer) return;
      const rect = host.getBoundingClientRect();
      const width = Math.max(240, rect.width);
      const height = Math.max(180, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      // Reduced internal resolution for high framerate with low GPU impact
      const bufferWidth = Math.min(720, Math.round(width * 0.55 * dpr));
      const bufferHeight = Math.max(
        120,
        Math.round((height / width) * bufferWidth)
      );
      renderer.setPixelRatio(1);
      renderer.setSize(bufferWidth, bufferHeight, false);
      uniforms.uAspect.value = width / height;
      renderer.render(scene, camera);
    };

    resize();

    const startLoop = () => {
      if (rafId !== 0 || !isVisible || document.hidden) return;
      lastTimestamp = performance.now();
      rafId = window.requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      if (!renderer || !isVisible || document.hidden) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTimestamp) / 1000));
      lastTimestamp = now;
      uniforms.uTime.value += dt;

      const lerpFactor = 1 - Math.exp(-10 * dt);
      const prevX = pointerSmooth.x;
      const prevY = pointerSmooth.y;
      pointerSmooth.lerp(pointerTarget, lerpFactor);
      uniforms.uPointer.value.copy(pointerSmooth);
      uniforms.uPointerVel.value.set(
        (pointerSmooth.x - prevX) / dt * 0.08,
        (pointerSmooth.y - prevY) / dt * 0.08
      );

      let maxWake = 0;
      for (let i = 0; i < MAX_WAKES; i++) {
        const w = wakes[i];
        if (w.z > 0.001) {
          w.w += dt;
          w.z *= Math.exp(-1.7 * dt);
          if (w.z > maxWake) maxWake = w.z;
          if (w.z <= 0.0015) w.z = 0;
        }
      }

      activeEnergy = Math.max(
        maxWake,
        activeEnergy * Math.exp(-2.4 * dt),
        uniforms.uPointerVel.value.length() * 2.2
      );
      uniforms.uIdleEnergy.value = Math.min(1, 0.25 + activeEnergy * 0.75);

      renderer.render(scene, camera);

      if (activeEnergy > 0.003 || pointerSmooth.distanceToSquared(pointerTarget) > 0.00001) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const rect = host.getBoundingClientRect();
      if (
        event.clientX < rect.left - 48 ||
        event.clientX > rect.right + 48 ||
        event.clientY < rect.top - 48 ||
        event.clientY > rect.bottom + 48
      ) {
        return;
      }

      const nx = THREE.MathUtils.clamp((event.clientX - rect.left) / rect.width, 0, 1);
      const ny = THREE.MathUtils.clamp(
        1 - (event.clientY - rect.top) / rect.height,
        0,
        1
      );
      pointerTarget.set(nx, ny);

      const now = performance.now();
      const dist = Math.hypot(nx - lastInjectPos.x, ny - lastInjectPos.y);
      if (dist > 0.025 || now - lastInjectTime > 75) {
        const strength = THREE.MathUtils.clamp(0.45 + dist * 4.5, 0.45, 1.0);
        wakes[wakeCursor].set(nx, ny, strength, 0);
        wakeCursor = (wakeCursor + 1) % MAX_WAKES;
        lastInjectPos.set(nx, ny);
        lastInjectTime = now;
      }

      activeEnergy = Math.max(activeEnergy, 0.85);
      startLoop();
    };

    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(host);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        isVisible = Boolean(entries[0]?.isIntersecting);
        if (isVisible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { threshold: 0.01 }
    );
    intersectionObserver.observe(host);

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (isVisible) {
        startLoop();
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    startLoop();

    return () => {
      stopLoop();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      geometry.dispose();
      material.dispose();
      renderer?.dispose();
      if (canvas.parentElement === host) {
        host.removeChild(canvas);
      }
    };
  }, [prefersReducedMotion, isFinePointer, tone]);

  if (prefersReducedMotion || !isFinePointer) {
    return null;
  }

  return (
    <div
      ref={hostRef}
      data-slot="industrial-fluid-field"
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden select-none",
        className
      )}
    />
  );
}
