"use client";

/**
 * Unipro Fasteners — Synthesized Web Audio Sound Engine
 *
 * Strictly opt-in (OFF by default and stays OFF under prefers-reduced-motion
 * unless explicitly switched on by user interaction). Zero external audio files,
 * hard dynamics limiter on master output, automatic tab-blur/visibility mute,
 * and completely non-blocking try/catch guards.
 */

const STORAGE_KEY = "unipro-sound-enabled";
const MASTER_GAIN = 0.14;

export type SoundCueName =
  | "hover"
  | "click"
  | "transition"
  | "latch"
  | "servo";

export interface SoundDebugState {
  enabled: boolean;
  contextState: AudioContextState | "uninitialized";
  ambientActive: boolean;
}

type Listener = () => void;

class UniproSoundEngine {
  private enabled = false;
  private hydrated = false;
  private explicitUserConsent = false;
  private listeners = new Set<Listener>();

  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private ambientActive = false;
  private ambientGain: GainNode | null = null;
  private ambientOscA: OscillatorNode | null = null;
  private ambientOscB: OscillatorNode | null = null;

  private lastCueMs: Record<SoundCueName, number> = {
    hover: 0,
    click: 0,
    transition: 0,
    latch: 0,
    servo: 0,
  };

  private lifecycleBound = false;

  constructor() {
    if (typeof window !== "undefined") {
      this.bindLifecycleListeners();
    }
  }

  private notify() {
    for (const listener of this.listeners) {
      listener();
    }
  }

  private hydratePreference() {
    if (this.hydrated || typeof window === "undefined") return;
    this.hydrated = true;

    try {
      const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const stored = window.localStorage.getItem(STORAGE_KEY);
      // Respect reduced motion by keeping sound OFF by default unless user toggles ON explicitly
      this.enabled = !reducedMotion && stored === "true";
    } catch {
      this.enabled = false;
    }
  }

  private bindLifecycleListeners() {
    if (this.lifecycleBound || typeof document === "undefined") return;
    this.lifecycleBound = true;

    const suspendAudio = () => {
      this.stopAmbientImmediately();
      if (this.ctx && this.ctx.state === "running") {
        void this.ctx.suspend().catch(() => {});
      }
      this.notify();
    };

    const resumeIfAllowed = () => {
      if (!document.hidden && this.enabled && this.explicitUserConsent && this.ctx) {
        if (this.ctx.state === "suspended") {
          void this.ctx.resume().catch(() => {});
        }
      }
      this.notify();
    };

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        suspendAudio();
      } else {
        resumeIfAllowed();
      }
    });

    window.addEventListener("blur", suspendAudio);
    window.addEventListener("focus", resumeIfAllowed);

    // If user previously enabled sound in localStorage, unlock AudioContext cleanly
    // only once their first deliberate pointer or key gesture occurs in this tab.
    const unlockStoredPreference = () => {
      this.hydratePreference();
      if (this.enabled && !this.explicitUserConsent) {
        this.explicitUserConsent = true;
        this.ensureContext();
        this.notify();
      }
    };

    window.addEventListener("pointerdown", unlockStoredPreference, {
      passive: true,
      once: true,
    });
    window.addEventListener("keydown", unlockStoredPreference, {
      passive: true,
      once: true,
    });
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (this.ctx) {
      if (this.ctx.state === "suspended" && this.enabled && this.explicitUserConsent) {
        void this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return null;

    try {
      const ctx = new AudioCtx();
      const compressor = ctx.createDynamicsCompressor();
      compressor.threshold.setValueAtTime(-24, ctx.currentTime);
      compressor.knee.setValueAtTime(12, ctx.currentTime);
      compressor.ratio.setValueAtTime(8, ctx.currentTime);
      compressor.attack.setValueAtTime(0.002, ctx.currentTime);
      compressor.release.setValueAtTime(0.12, ctx.currentTime);

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(MASTER_GAIN, ctx.currentTime);

      masterGain.connect(compressor);
      compressor.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = masterGain;
      this.compressor = compressor;
      this.noiseBuffer = this.createNoiseBuffer(ctx);

      if (ctx.state === "suspended") {
        void ctx.resume().catch(() => {});
      }
      return ctx;
    } catch {
      return null;
    }
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 0.25);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private canPlay(cue: SoundCueName, minGapMs: number): boolean {
    this.hydratePreference();
    if (!this.enabled || !this.explicitUserConsent) return false;
    if (typeof document !== "undefined" && document.hidden) return false;

    const now = performance.now();
    if (now - this.lastCueMs[cue] < minGapMs) return false;
    this.lastCueMs[cue] = now;
    return true;
  }

  subscribe = (listener: Listener): (() => void) => {
    this.hydratePreference();
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  getEnabledSnapshot = (): boolean => {
    this.hydratePreference();
    return this.enabled;
  };

  setEnabled(next: boolean, fromUserGesture = true): boolean {
    this.hydratePreference();
    this.enabled = next;
    if (fromUserGesture && next) {
      this.explicitUserConsent = true;
    }

    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, next ? "true" : "false");
      } catch {
        // Ignore private browsing storage denials cleanly
      }
    }

    if (next && fromUserGesture) {
      this.ensureContext();
      this.playConfigLatch();
    } else if (!next) {
      this.stopAmbientImmediately();
      if (this.ctx && this.ctx.state === "running") {
        void this.ctx.suspend().catch(() => {});
      }
    }

    this.notify();
    return this.enabled;
  }

  toggle(): boolean {
    this.hydratePreference();
    return this.setEnabled(!this.enabled, true);
  }

  /**
   * Soft metallic caliper micro-tick (~20ms) for interactive hover feedback.
   */
  playHoverTick(): void {
    if (!this.canPlay("hover", 60)) return;
    const ctx = this.ensureContext();
    const out = this.masterGain;
    if (!ctx || !out || ctx.state === "suspended") return;

    try {
      const t = ctx.currentTime;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(1760, t);
      osc.frequency.exponentialRampToValueAtTime(880, t + 0.018);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.026, t + 0.002);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.02);

      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.024);

      if (this.noiseBuffer) {
        const noise = ctx.createBufferSource();
        const filter = ctx.createBiquadFilter();
        const nGain = ctx.createGain();
        noise.buffer = this.noiseBuffer;

        filter.type = "bandpass";
        filter.frequency.setValueAtTime(2800, t);
        filter.Q.setValueAtTime(3.4, t);

        nGain.gain.setValueAtTime(0.0001, t);
        nGain.gain.linearRampToValueAtTime(0.022, t + 0.0015);
        nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.016);

        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(out);
        noise.start(t);
        noise.stop(t + 0.02);
      }
    } catch {
      // Never block UI interactions
    }
  }

  /**
   * Low damped mechanical press click (~36ms) on primary buttons and triggers.
   */
  playMechanicalClick(): void {
    if (!this.canPlay("click", 45)) return;
    const ctx = this.ensureContext();
    const out = this.masterGain;
    if (!ctx || !out || ctx.state === "suspended") return;

    try {
      const t = ctx.currentTime;

      const body = ctx.createOscillator();
      const bodyGain = ctx.createGain();
      body.type = "sine";
      body.frequency.setValueAtTime(185, t);
      body.frequency.exponentialRampToValueAtTime(64, t + 0.036);

      bodyGain.gain.setValueAtTime(0.0001, t);
      bodyGain.gain.linearRampToValueAtTime(0.095, t + 0.003);
      bodyGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.038);

      body.connect(bodyGain);
      bodyGain.connect(out);
      body.start(t);
      body.stop(t + 0.044);

      if (this.noiseBuffer) {
        const transient = ctx.createBufferSource();
        const bp = ctx.createBiquadFilter();
        const tGain = ctx.createGain();
        transient.buffer = this.noiseBuffer;
        bp.type = "bandpass";
        bp.frequency.setValueAtTime(1150, t);
        bp.Q.setValueAtTime(2.2, t);

        tGain.gain.setValueAtTime(0.0001, t);
        tGain.gain.linearRampToValueAtTime(0.032, t + 0.002);
        tGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.018);

        transient.connect(bp);
        bp.connect(tGain);
        tGain.connect(out);
        transient.start(t);
        transient.stop(t + 0.022);
      }
    } catch {
      // Never block UI interactions
    }
  }

  /**
   * Subtle band-passed steel air brush (~115ms) during route transitions.
   */
  playPageSweep(): void {
    if (!this.canPlay("transition", 140)) return;
    const ctx = this.ensureContext();
    const out = this.masterGain;
    if (!ctx || !out || !this.noiseBuffer || ctx.state === "suspended") return;

    try {
      const t = ctx.currentTime;
      const noise = ctx.createBufferSource();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      noise.buffer = this.noiseBuffer;
      filter.type = "bandpass";
      filter.Q.setValueAtTime(1.8, t);
      filter.frequency.setValueAtTime(380, t);
      filter.frequency.exponentialRampToValueAtTime(1120, t + 0.055);
      filter.frequency.exponentialRampToValueAtTime(580, t + 0.115);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.042, t + 0.024);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      noise.start(t);
      noise.stop(t + 0.13);
    } catch {
      // Never block route transitions
    }
  }

  /**
   * Precision collet / threaded fastener engagement latch (~52ms) for
   * configurator changes, enquiry confirms, and Unipro Assist selection actions.
   */
  playConfigLatch(): void {
    if (!this.canPlay("latch", 45)) return;
    const ctx = this.ensureContext();
    const out = this.masterGain;
    if (!ctx || !out || ctx.state === "suspended") return;

    try {
      const t = ctx.currentTime;

      const osc1 = ctx.createOscillator();
      const g1 = ctx.createGain();
      osc1.type = "triangle";
      osc1.frequency.setValueAtTime(148, t);
      osc1.frequency.exponentialRampToValueAtTime(86, t + 0.032);
      g1.gain.setValueAtTime(0.0001, t);
      g1.gain.linearRampToValueAtTime(0.075, t + 0.003);
      g1.gain.exponentialRampToValueAtTime(0.0001, t + 0.036);
      osc1.connect(g1);
      g1.connect(out);
      osc1.start(t);
      osc1.stop(t + 0.04);

      const lockTime = t + 0.018;
      const osc2 = ctx.createOscillator();
      const g2 = ctx.createGain();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(620, lockTime);
      osc2.frequency.exponentialRampToValueAtTime(340, lockTime + 0.028);
      g2.gain.setValueAtTime(0.0001, lockTime);
      g2.gain.linearRampToValueAtTime(0.044, lockTime + 0.002);
      g2.gain.exponentialRampToValueAtTime(0.0001, lockTime + 0.032);
      osc2.connect(g2);
      g2.connect(out);
      osc2.start(lockTime);
      osc2.stop(lockTime + 0.036);
    } catch {
      // Never block configurator state
    }
  }

  /**
   * Soft pneumatic/servo sweep (~140ms) paired with 3D Explode / Assemble motion.
   */
  playServoSwoosh(direction: "explode" | "assemble"): void {
    if (!this.canPlay("servo", 120)) return;
    const ctx = this.ensureContext();
    const out = this.masterGain;
    if (!ctx || !out || ctx.state === "suspended") return;

    try {
      const t = ctx.currentTime;
      const startFreq = direction === "explode" ? 130 : 280;
      const endFreq = direction === "explode" ? 290 : 120;

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(startFreq, t);
      osc.frequency.exponentialRampToValueAtTime(endFreq, t + 0.13);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.036, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);

      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.15);

      if (this.noiseBuffer) {
        const noise = ctx.createBufferSource();
        const bp = ctx.createBiquadFilter();
        const nGain = ctx.createGain();
        noise.buffer = this.noiseBuffer;

        bp.type = "bandpass";
        bp.Q.setValueAtTime(1.5, t);
        bp.frequency.setValueAtTime(direction === "explode" ? 320 : 920, t);
        bp.frequency.exponentialRampToValueAtTime(
          direction === "explode" ? 960 : 300,
          t + 0.135
        );

        nGain.gain.setValueAtTime(0.0001, t);
        nGain.gain.linearRampToValueAtTime(0.044, t + 0.025);
        nGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);

        noise.connect(bp);
        bp.connect(nGain);
        nGain.connect(out);
        noise.start(t);
        noise.stop(t + 0.15);
      }
    } catch {
      // Never block 3D playback transitions
    }
  }

  /**
   * Ultra-low passive mechanical hum strictly during active 3D stage hover/focus.
   * Gently fades in over 400ms and stops cleanly when leaving or hiding the tab.
   */
  setAmbientHum(active: boolean): void {
    this.hydratePreference();
    if (!active || !this.enabled || !this.explicitUserConsent || document.hidden) {
      this.stopAmbientSmooth();
      return;
    }

    if (this.ambientActive) return;
    const ctx = this.ensureContext();
    const out = this.masterGain;
    if (!ctx || !out || ctx.state === "suspended") return;

    try {
      const t = ctx.currentTime;
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(132, t);

      const ambientGain = ctx.createGain();
      ambientGain.gain.setValueAtTime(0.0001, t);
      ambientGain.gain.linearRampToValueAtTime(0.016, t + 0.42);

      const oscA = ctx.createOscillator();
      oscA.type = "triangle";
      oscA.frequency.setValueAtTime(58, t);

      const oscB = ctx.createOscillator();
      oscB.type = "sine";
      oscB.frequency.setValueAtTime(116, t);

      oscA.connect(filter);
      oscB.connect(filter);
      filter.connect(ambientGain);
      ambientGain.connect(out);

      oscA.start(t);
      oscB.start(t);

      this.ambientOscA = oscA;
      this.ambientOscB = oscB;
      this.ambientGain = ambientGain;
      this.ambientActive = true;
      this.notify();
    } catch {
      this.ambientActive = false;
    }
  }

  private stopAmbientSmooth() {
    if (!this.ambientActive || !this.ctx || !this.ambientGain) {
      this.ambientActive = false;
      return;
    }
    try {
      const t = this.ctx.currentTime;
      this.ambientGain.gain.cancelScheduledValues(t);
      this.ambientGain.gain.setValueAtTime(
        Math.max(0.0001, this.ambientGain.gain.value),
        t
      );
      this.ambientGain.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);

      const oscA = this.ambientOscA;
      const oscB = this.ambientOscB;
      this.ambientOscA = null;
      this.ambientOscB = null;
      this.ambientGain = null;
      this.ambientActive = false;

      window.setTimeout(() => {
        try {
          oscA?.stop();
          oscB?.stop();
          oscA?.disconnect();
          oscB?.disconnect();
        } catch {
          // Ignore already stopped oscillators
        }
      }, 210);
      this.notify();
    } catch {
      this.stopAmbientImmediately();
    }
  }

  private stopAmbientImmediately() {
    this.ambientActive = false;
    try {
      this.ambientOscA?.stop();
      this.ambientOscB?.stop();
      this.ambientOscA?.disconnect();
      this.ambientOscB?.disconnect();
      this.ambientGain?.disconnect();
    } catch {
      // Ignore cleanup states
    }
    this.ambientOscA = null;
    this.ambientOscB = null;
    this.ambientGain = null;
  }

  getDebugState(): SoundDebugState {
    this.hydratePreference();
    return {
      enabled: this.enabled,
      contextState: this.ctx ? this.ctx.state : "uninitialized",
      ambientActive: this.ambientActive,
    };
  }
}

export const uniproSound = new UniproSoundEngine();

export const playHoverTick = () => uniproSound.playHoverTick();
export const playMechanicalClick = () => uniproSound.playMechanicalClick();
export const playPageSweep = () => uniproSound.playPageSweep();
export const playConfigLatch = () => uniproSound.playConfigLatch();
export const playServoSwoosh = (direction: "explode" | "assemble") =>
  uniproSound.playServoSwoosh(direction);
export const setAmbientHum = (active: boolean) => uniproSound.setAmbientHum(active);
