"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/motion";

export interface MechanicalAudioApi {
  soundEnabled: boolean;
  toggleSound: () => void;
  setSoundEnabled: (next: boolean) => void;
  playDetentClick: () => void;
  playScrubTick: () => void;
  playStageAction: (stageIndex: number) => void;
}

/**
 * Zero-dependency Web Audio API synthesizer generating mechanical industrial
 * cues (detent clicks, caliper scrub ticks, and station-specific forging impacts)
 * for the Multi-Stage Cold Forging Simulator.
 */
export function useMechanicalAudio(): MechanicalAudioApi {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [userPreference, setUserPreference] = useState<boolean | null>(null);

  const soundEnabled = userPreference ?? !prefersReducedMotion;

  const ctxRef = useRef<AudioContext | null>(null);
  const compressorRef = useRef<DynamicsCompressorNode | null>(null);
  const masterGainRef = useRef<GainNode | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);
  const lastScrubTickMsRef = useRef(0);

  const ensureAudioGraph = useCallback((): {
    ctx: AudioContext;
    out: AudioNode;
    noise: AudioBuffer;
  } | null => {
    if (typeof window === "undefined") return null;

    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    try {
      if (!ctxRef.current) {
        const ctx = new AudioCtx();
        const compressor = ctx.createDynamicsCompressor();
        compressor.threshold.setValueAtTime(-16, ctx.currentTime);
        compressor.knee.setValueAtTime(12, ctx.currentTime);
        compressor.ratio.setValueAtTime(6, ctx.currentTime);
        compressor.attack.setValueAtTime(0.002, ctx.currentTime);
        compressor.release.setValueAtTime(0.12, ctx.currentTime);

        const master = ctx.createGain();
        master.gain.setValueAtTime(0.32, ctx.currentTime);

        compressor.connect(master);
        master.connect(ctx.destination);

        ctxRef.current = ctx;
        compressorRef.current = compressor;
        masterGainRef.current = master;
      }

      const ctx = ctxRef.current;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }

      if (!noiseBufferRef.current) {
        const length = Math.floor(ctx.sampleRate * 0.25);
        const buf = ctx.createBuffer(1, length, ctx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < length; i += 1) {
          data[i] = Math.random() * 2 - 1;
        }
        noiseBufferRef.current = buf;
      }

      const out = compressorRef.current;
      const noise = noiseBufferRef.current;
      if (!out || !noise) return null;
      return { ctx, out, noise };
    } catch {
      return null;
    }
  }, []);

  // Suspend AudioContext if tab is hidden and close cleanly on unmount.
  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.hidden && ctxRef.current?.state === "running") {
        void ctxRef.current.suspend();
      }
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (ctxRef.current) {
        void ctxRef.current.close().catch(() => {});
        ctxRef.current = null;
        compressorRef.current = null;
        masterGainRef.current = null;
        noiseBufferRef.current = null;
      }
    };
  }, []);

  /** Crisp 18ms HP noise burst (2400 Hz) + 1200 Hz -> 320 Hz sine pitch drop (25ms). */
  const playDetentClick = useCallback(() => {
    if (!soundEnabled) return;
    const graph = ensureAudioGraph();
    if (!graph) return;
    const { ctx, out, noise } = graph;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = noise;
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(2400, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.exponentialRampToValueAtTime(0.22, now + 0.002);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.018);
    src.connect(hp).connect(nGain).connect(out);
    src.start(now);
    src.stop(now + 0.02);

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(1200, now);
    osc.frequency.exponentialRampToValueAtTime(320, now + 0.025);
    const oGain = ctx.createGain();
    oGain.gain.setValueAtTime(0.16, now);
    oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.026);
    osc.connect(oGain).connect(out);
    osc.start(now);
    osc.stop(now + 0.028);
  }, [ensureAudioGraph, soundEnabled]);

  /** Caliper ratchet micro-tick: 8ms band-pass click at 3200 Hz, low 0.06 gain. */
  const playScrubTick = useCallback(() => {
    if (!soundEnabled) return;
    const nowMs = performance.now();
    if (nowMs - lastScrubTickMsRef.current < 16) return;
    lastScrubTickMsRef.current = nowMs;

    const graph = ensureAudioGraph();
    if (!graph) return;
    const { ctx, out, noise } = graph;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = noise;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(3200, now);
    bp.Q.setValueAtTime(4.2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.008);

    src.connect(bp).connect(gain).connect(out);
    src.start(now);
    src.stop(now + 0.01);
  }, [ensureAudioGraph, soundEnabled]);

  /** Station-specific forming impact (0 = Wire Cut, 1/2 = Upset/Hex Forge, 3 = Trim, 4 = Thread Roll). */
  const playStageAction = useCallback(
    (stageIndex: number) => {
      if (!soundEnabled) return;
      const graph = ensureAudioGraph();
      if (!graph) return;
      const { ctx, out, noise } = graph;
      const now = ctx.currentTime;

      if (stageIndex <= 0) {
        // Stage 1 (Wire Cut): sharp metallic shear snap (40ms transient)
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.setValueAtTime(1800, now);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.32, now);
        nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        src.connect(hp).connect(nGain).connect(out);
        src.start(now);
        src.stop(now + 0.045);

        const osc = ctx.createOscillator();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(1950, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.038);
        const oGain = ctx.createGain();
        oGain.gain.setValueAtTime(0.18, now);
        oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
        osc.connect(oGain).connect(out);
        osc.start(now);
        osc.stop(now + 0.042);
        return;
      }

      if (stageIndex === 1 || stageIndex === 2) {
        // Stage 2 & 3: deep hydraulic forging thud (95Hz -> 42Hz sub-bass + 680Hz anvil resonance, 140ms)
        const heavy = stageIndex === 2 ? 1.15 : 1.0;

        const sub = ctx.createOscillator();
        sub.type = "sine";
        sub.frequency.setValueAtTime(95, now);
        sub.frequency.exponentialRampToValueAtTime(42, now + 0.12);
        const subGain = ctx.createGain();
        subGain.gain.setValueAtTime(0.001, now);
        subGain.gain.linearRampToValueAtTime(0.45 * heavy, now + 0.008);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        sub.connect(subGain).connect(out);
        sub.start(now);
        sub.stop(now + 0.145);

        const anvil = ctx.createOscillator();
        anvil.type = "triangle";
        anvil.frequency.setValueAtTime(680, now);
        anvil.frequency.exponentialRampToValueAtTime(490, now + 0.11);
        const anvilGain = ctx.createGain();
        anvilGain.gain.setValueAtTime(0.12 * heavy, now);
        anvilGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
        anvil.connect(anvilGain).connect(out);
        anvil.start(now);
        anvil.stop(now + 0.14);
        return;
      }

      if (stageIndex === 3) {
        // Stage 4 (Trim & Chamfer): clean pneumatic punch & shave (60ms mid-high sweep)
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const bp = ctx.createBiquadFilter();
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(950, now);
        bp.frequency.exponentialRampToValueAtTime(2800, now + 0.055);
        bp.Q.setValueAtTime(2.6, now);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.24, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        src.connect(bp).connect(gain).connect(out);
        src.start(now);
        src.stop(now + 0.065);
        return;
      }

      // Stage 5 (Thread Rolling): rapid rhythmic reciprocating die zip (160ms FM metallic purr 420Hz -> 780Hz)
      const carrier = ctx.createOscillator();
      carrier.type = "sawtooth";
      carrier.frequency.setValueAtTime(420, now);
      carrier.frequency.linearRampToValueAtTime(780, now + 0.155);

      const modulator = ctx.createOscillator();
      modulator.type = "sine";
      modulator.frequency.setValueAtTime(52, now);
      const modGain = ctx.createGain();
      modGain.gain.setValueAtTime(95, now);
      modulator.connect(modGain).connect(carrier.frequency);

      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1100, now);
      bp.Q.setValueAtTime(1.8, now);

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, now);
      env.gain.linearRampToValueAtTime(0.18, now + 0.014);
      env.gain.exponentialRampToValueAtTime(0.001, now + 0.16);

      carrier.connect(bp).connect(env).connect(out);
      carrier.start(now);
      modulator.start(now);
      carrier.stop(now + 0.165);
      modulator.stop(now + 0.165);
    },
    [ensureAudioGraph, soundEnabled]
  );

  const toggleSound = useCallback(() => {
    setUserPreference((prev) => {
      const current = prev ?? !prefersReducedMotion;
      const next = !current;
      if (next) {
        const graph = ensureAudioGraph();
        if (graph) {
          const now = graph.ctx.currentTime;
          const osc = graph.ctx.createOscillator();
          const gain = graph.ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(920, now);
          osc.frequency.exponentialRampToValueAtTime(440, now + 0.025);
          gain.gain.setValueAtTime(0.14, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.03);
          osc.connect(gain).connect(graph.out);
          osc.start(now);
          osc.stop(now + 0.032);
        }
      }
      return next;
    });
  }, [ensureAudioGraph, prefersReducedMotion]);

  const setSoundEnabled = useCallback((next: boolean) => {
    setUserPreference(next);
  }, []);

  return {
    soundEnabled,
    toggleSound,
    setSoundEnabled,
    playDetentClick,
    playScrubTick,
    playStageAction,
  };
}
