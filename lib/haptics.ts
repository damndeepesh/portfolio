"use client";

import { ensureGsap, gsap } from "@/engine/gsap";
import { prefersReducedMotion } from "@/engine/env";

export type HapticPattern = "tap" | "soft" | "toggle" | "success" | "heavy";

const VIBRATE_PATTERNS: Record<HapticPattern, number | number[]> = {
  tap: 8,
  soft: 5,
  toggle: [10, 26, 14],
  success: [10, 24, 18],
  heavy: [14, 20, 10],
};

const SOUND_STORAGE_KEY = "dg-sound";
const soundListeners = new Set<() => void>();

let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

export function isSoundEnabled(): boolean {
  if (typeof window === "undefined") return true;
  try {
    return window.localStorage.getItem(SOUND_STORAGE_KEY) !== "off";
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    // Ignore storage quota or private browsing errors.
  }
  soundListeners.forEach((cb) => cb());
}

export function subscribeSound(cb: () => void): () => void {
  soundListeners.add(cb);
  return () => soundListeners.delete(cb);
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  if (!audioCtx) {
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.max(1, Math.floor(ctx.sampleRate * 0.025));
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    // Exponentially decaying white transient for crisp tactile switch attack
    const env = Math.pow(1 - i / length, 3);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  noiseBuffer = buffer;
  return buffer;
}

function playTransient(
  ctx: AudioContext,
  when: number,
  startFreq: number,
  endFreq: number,
  duration: number,
  gainPeak: number,
  noiseMix = 0.35,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(startFreq, when);
  osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), when + duration);

  gain.gain.setValueAtTime(0.0001, when);
  gain.gain.exponentialRampToValueAtTime(gainPeak, when + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(when);
  osc.stop(when + duration + 0.005);

  if (noiseMix > 0) {
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(Math.max(900, startFreq * 1.4), when);
    filter.Q.setValueAtTime(1.8, when);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(gainPeak * noiseMix, when);
    nGain.gain.exponentialRampToValueAtTime(0.0001, when + Math.min(duration, 0.014));

    src.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    src.start(when);
  }
}

export function playHapticSound(pattern: HapticPattern = "tap", forcePlay = false): void {
  if (!forcePlay && !isSoundEnabled()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    switch (pattern) {
      case "soft":
        playTransient(ctx, now, 1150, 460, 0.018, 0.032, 0.22);
        break;
      case "tap":
        playTransient(ctx, now, 1650, 620, 0.022, 0.055, 0.36);
        break;
      case "heavy":
        playTransient(ctx, now, 260, 88, 0.038, 0.09, 0.25);
        playTransient(ctx, now + 0.004, 1500, 640, 0.018, 0.04, 0.4);
        break;
      case "toggle":
        playTransient(ctx, now, 980, 420, 0.018, 0.055, 0.35);
        playTransient(ctx, now + 0.028, 1720, 920, 0.024, 0.065, 0.38);
        break;
      case "success":
        playTransient(ctx, now, 660, 660, 0.045, 0.05, 0.12);
        playTransient(ctx, now + 0.042, 990, 990, 0.07, 0.055, 0.08);
        break;
    }
  } catch {
    // Audio playback is optional enhancement only.
  }
}

/**
 * Fires native device vibration (where supported), synthesized Web Audio
 * tactile click transient, GSAP spring rebound, and accent pulse ring.
 */
export function triggerHaptic(
  pattern: HapticPattern = "tap",
  target?: HTMLElement | null,
  clientX?: number,
  clientY?: number,
): void {
  if (typeof window === "undefined") return;

  playHapticSound(pattern);

  if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
    try {
      navigator.vibrate(VIBRATE_PATTERNS[pattern]);
    } catch {
      // Ignore browser permission/gesture restrictions.
    }
  }

  if (prefersReducedMotion()) return;
  ensureGsap();

  if (target && !target.hasAttribute("data-no-haptic-scale")) {
    const minScale = pattern === "heavy" || pattern === "toggle" ? 0.94 : 0.965;
    gsap.fromTo(
      target,
      { scale: minScale },
      {
        scale: 1,
        duration: 0.36,
        ease: "back.out(2.2)",
        overwrite: "auto",
        clearProps: "scale",
      },
    );
  }

  if (typeof document !== "undefined") {
    let x = clientX;
    let y = clientY;
    if ((x === undefined || y === undefined) && target) {
      const rect = target.getBoundingClientRect();
      x = rect.left + rect.width * 0.5;
      y = rect.top + rect.height * 0.5;
    }

    if (x !== undefined && y !== undefined && (x > 0 || y > 0)) {
      const ring = document.createElement("span");
      ring.setAttribute("aria-hidden", "true");
      ring.className = "haptic-pulse";
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      document.body.appendChild(ring);

      const endScale = pattern === "toggle" || pattern === "success" ? 2.4 : 1.7;
      gsap.fromTo(
        ring,
        { scale: 0.35, opacity: 0.42 },
        {
          scale: endScale,
          opacity: 0,
          duration: 0.44,
          ease: "power3.out",
          onComplete: () => ring.remove(),
        },
      );
    }
  }
}
