"use client";

import Lenis from "lenis";
import { ensureGsap, gsap, ScrollTrigger } from "./gsap";
import { prefersReducedMotion } from "./env";

export interface ScrollState {
  y: number;
  velocity: number;
  progress: number;
}

type ScrollListener = (state: ScrollState) => void;

let lenis: Lenis | null = null;
let tickerAdded = false;
let nativeBound = false;
const listeners = new Set<ScrollListener>();

const state: ScrollState = {
  y: 0,
  velocity: 0,
  progress: 0,
};

function emitScroll() {
  listeners.forEach((fn) => fn({ ...state }));
}

function onNativeScroll() {
  const doc = document.documentElement;
  const max = Math.max(doc.scrollHeight - window.innerHeight, 0);
  state.y = window.scrollY;
  state.velocity = 0;
  state.progress = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
  emitScroll();
}

export function initScroll(): void {
  if (typeof window === "undefined") return;
  ensureGsap();

  if (prefersReducedMotion()) {
    if (!nativeBound) {
      window.addEventListener("scroll", onNativeScroll, { passive: true });
      nativeBound = true;
    }
    onNativeScroll();
    return;
  }

  if (lenis) return;

  lenis = new Lenis({
    lerp: 0.1,
    wheelMultiplier: 1,
    touchMultiplier: 1.15,
    anchors: true,
  });

  lenis.on("scroll", (instance) => {
    state.y = instance.scroll;
    state.velocity = instance.velocity;
    state.progress = instance.limit > 0 ? Math.min(Math.max(instance.scroll / instance.limit, 0), 1) : 0;
    ScrollTrigger.update();
    emitScroll();
  });

  if (!tickerAdded) {
    gsap.ticker.add((time) => {
      lenis?.raf(time * 1000);
    });
    gsap.ticker.lagSmoothing(0);
    tickerAdded = true;
  }
}

export function onScroll(listener: ScrollListener): () => void {
  listeners.add(listener);
  listener({ ...state });
  return () => {
    listeners.delete(listener);
  };
}

export function scrollToTop(): void {
  if (typeof window === "undefined") return;
  if (lenis && !prefersReducedMotion()) {
    lenis.scrollTo(0, { duration: 0.9 });
  } else {
    window.scrollTo({ top: 0, behavior: "auto" });
  }
}

export function stopScroll(): void {
  lenis?.stop();
}

export function startScroll(): void {
  lenis?.start();
}

export function destroyScroll(): void {
  if (lenis) {
    lenis.destroy();
    lenis = null;
  }
  if (nativeBound) {
    window.removeEventListener("scroll", onNativeScroll);
    nativeBound = false;
  }
}
