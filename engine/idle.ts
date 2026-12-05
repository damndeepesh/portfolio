"use client";

import { ensureGsap, gsap } from "./gsap";
import { isTouch, prefersReducedMotion } from "./env";
import { onScroll } from "./scroll";

export interface IdleState {
  x: number;
  y: number;
  t: number;
  velocity: number;
}

type IdleListener = (state: IdleState) => void;

const idleState: IdleState = { x: 0, y: 0, t: 0, velocity: 0 };
let targetX = 0;
let targetY = 0;
let initialized = false;
const listeners = new Set<IdleListener>();

export function initIdle(): () => void {
  if (typeof window === "undefined" || initialized) return () => {};
  ensureGsap();
  initialized = true;

  if (prefersReducedMotion()) {
    return () => {
      initialized = false;
    };
  }

  const onPointerMove = (event: PointerEvent) => {
    targetX = event.clientX / Math.max(window.innerWidth, 1) - 0.5;
    targetY = event.clientY / Math.max(window.innerHeight, 1) - 0.5;
  };

  if (!isTouch()) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
  }

  const unsubScroll = onScroll(({ velocity }) => {
    idleState.velocity = velocity;
  });

  const tick = () => {
    const dt = gsap.ticker.deltaRatio(60);
    const lerp = Math.min(0.06 * dt, 1);
    idleState.x += (targetX - idleState.x) * lerp;
    idleState.y += (targetY - idleState.y) * lerp;
    idleState.t += 0.016 * dt;
    listeners.forEach((fn) => fn(idleState));
  };

  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    unsubScroll();
    if (!isTouch()) {
      window.removeEventListener("pointermove", onPointerMove);
    }
    initialized = false;
  };
}

export function onIdle(listener: IdleListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
