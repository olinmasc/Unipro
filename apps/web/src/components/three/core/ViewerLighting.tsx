"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { type ViewerThemeMode } from "../animation/animation-types";

export interface ViewerLightingProps {
  /** Key that triggers a single-frame contact shadow re-bake when geometry changes. */
  shadowKey: string;
  /** Vertical plane position of the contact shadow beneath the product. */
  shadowY?: number;
  /** Studio lighting theme: approved light studio (default) or dark obsidian cinematic studio. */
  theme?: ViewerThemeMode;
  /** Optional explicit background override. */
  backgroundColor?: string;
}

/**
 * Shared studio lighting & reflection environment for all 3D fastener models.
 * - "studio-light" preserves the approved Stage 4.3.1/4.3.2 warm off-white inspection lighting.
 * - "cinematic-dark" provides obsidian dark-studio lighting with narrow linear softboxes
 *   and crisp grazing rim strips inspired by luxury horology product cinematography.
 */
export function ViewerLighting({
  shadowKey,
  shadowY = -1.0,
  theme = "studio-light",
  backgroundColor,
}: ViewerLightingProps) {
  const invalidate = useThree((state) => state.invalidate);

  // Ensure Environment (frames={1}) and ContactShadows (frames={1}) always bake cleanly
  // even when the parent ViewerCanvas runs with frameloop="demand".
  useEffect(() => {
    invalidate();
    const rafId = window.requestAnimationFrame(() => invalidate());
    return () => window.cancelAnimationFrame(rafId);
  }, [invalidate, shadowKey, theme]);

  const resolvedBackground =
    backgroundColor ?? (theme === "cinematic-dark" ? "#0E0F10" : "#F7F6F2");

  if (theme === "cinematic-dark") {
    return (
      <>
        <color attach="background" args={[resolvedBackground]} />

        {/* Low ambient floor + dramatic key, grazing rim, and controlled cool-steel fill */}
        <ambientLight intensity={0.14} />
        <directionalLight
          position={[4.2, 6.2, 4.4]}
          intensity={1.25}
          color="#FFFFFF"
        />
        <directionalLight
          position={[-4.8, 3.2, -5.2]}
          intensity={1.05}
          color="#F3F6FA"
        />
        <directionalLight
          position={[-4.5, -1.8, 3.6]}
          intensity={0.32}
          color="#DCD8CE"
        />

        {/* High-contrast obsidian reflection dome with narrow studio strip softboxes */}
        <Environment resolution={256} frames={1}>
          <color attach="background" args={["#0A0B0D"]} />
          {/* Overhead elongated softbox strip — creates crisp longitudinal brushed sheen */}
          <Lightformer
            form="rect"
            intensity={4.2}
            color="#FFFFFF"
            position={[0, 6.0, 1.2]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[10, 1.8, 1]}
          />
          {/* Grazing front-right vertical softbox — defines hex head chamfer & face highlights */}
          <Lightformer
            form="rect"
            intensity={3.0}
            color="#F5F3EE"
            position={[5.8, 2.0, 3.6]}
            rotation={[0, -Math.PI / 3, 0]}
            scale={[2.0, 6.5, 1]}
          />
          {/* Left-side narrow studio fill ribbon */}
          <Lightformer
            form="rect"
            intensity={1.9}
            color="#E8ECEF"
            position={[-6.0, 1.8, 2.8]}
            rotation={[0, Math.PI / 3, 0]}
            scale={[1.8, 5.5, 1]}
          />
          {/* Rear cool-white rim strip — carves sharp silhouette & thread-crest separation */}
          <Lightformer
            form="rect"
            intensity={3.8}
            color="#FFFFFF"
            position={[-1.8, 3.2, -5.8]}
            rotation={[0, 0, 0]}
            scale={[9.0, 1.6, 1]}
          />
          {/* Deep negative-fill flags preserving dark graphite contrast between highlights */}
          <Lightformer
            form="rect"
            intensity={0.08}
            color="#07080A"
            position={[4.2, -2.2, -3.8]}
            rotation={[0, Math.PI / 4, 0]}
            scale={[7, 6, 1]}
          />
          {/* Subtle warm-neutral floor bounce preventing underside shadow crush */}
          <Lightformer
            form="rect"
            intensity={0.55}
            color="#CFCBC2"
            position={[0, -5.0, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[9, 9, 1]}
          />
        </Environment>

        <ContactShadows
          key={`${shadowKey}-dark`}
          position={[0, shadowY, 0]}
          opacity={0.52}
          scale={8.5}
          blur={2.1}
          far={3.0}
          resolution={256}
          frames={1}
          color="#000000"
        />
      </>
    );
  }

  return (
    <>
      <color attach="background" args={[resolvedBackground]} />

      {/* Balanced studio key, fill, and controlled rim lights */}
      <ambientLight intensity={0.25} />
      <directionalLight
        position={[4.5, 6, 5]}
        intensity={0.95}
        color="#FFFFFF"
      />
      <directionalLight
        position={[-4.5, 1.5, 3.5]}
        intensity={0.3}
        color="#F5F3EE"
      />
      <directionalLight
        position={[-3.5, 2.5, -5]}
        intensity={0.45}
        color="#FFFFFF"
      />

      {/* Neutral mid-dark reflection dome + softboxes & negative-fill flags */}
      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#4A4E54"]} />
        <Lightformer
          form="rect"
          intensity={2.4}
          color="#FFFFFF"
          position={[0, 5.5, 2]}
          rotation={[Math.PI / 2, 0, 0]}
          scale={[7, 4.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.65}
          color="#F5F3EE"
          position={[5.5, 2, 4]}
          rotation={[0, -Math.PI / 3, 0]}
          scale={[5, 3.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.1}
          color="#ECE9E2"
          position={[-5.5, 1.5, 3]}
          rotation={[0, Math.PI / 3, 0]}
          scale={[5, 3.5, 1]}
        />
        {/* Negative-fill studio flag defining crisp head & edge facet contrast */}
        <Lightformer
          form="rect"
          intensity={0.18}
          color="#23262A"
          position={[4, -2, -4]}
          rotation={[0, Math.PI / 4, 0]}
          scale={[6, 5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={1.55}
          color="#FFFFFF"
          position={[-2, 2.5, -5.5]}
          rotation={[0, 0, 0]}
          scale={[6.5, 2.5, 1]}
        />
        <Lightformer
          form="rect"
          intensity={0.85}
          color="#D8D7D2"
          position={[0, -4.5, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          scale={[8, 8, 1]}
        />
      </Environment>

      <ContactShadows
        key={shadowKey}
        position={[0, shadowY, 0]}
        opacity={0.16}
        scale={7}
        blur={2.4}
        far={2.6}
        resolution={256}
        frames={1}
        color="#242522"
      />
    </>
  );
}
