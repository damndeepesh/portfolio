"use client";

import { ensureGsap, gsap } from "./gsap";
import { ease, prefersReducedMotion } from "./env";

function getCurtain(): { root: HTMLElement; panel: HTMLElement } | null {
  if (typeof document === "undefined") return null;
  const root = document.getElementById("curtain");
  const panel = root?.querySelector<HTMLElement>(".curtain__panel");
  if (!root || !panel) return null;
  return { root, panel };
}

export async function leaveTransition(): Promise<void> {
  const nodes = getCurtain();
  if (!nodes) return;
  ensureGsap();

  const { root, panel } = nodes;
  gsap.killTweensOf([root, panel]);

  if (prefersReducedMotion()) {
    gsap.set(root, { autoAlpha: 1, pointerEvents: "auto" });
    gsap.set(panel, { clipPath: "inset(0% 0% 0% 0%)", opacity: 0 });
    await gsap.to(panel, { opacity: 1, duration: 0.14, ease: "power2.out" });
    return;
  }

  gsap.set(root, { autoAlpha: 1, pointerEvents: "auto" });
  gsap.set(panel, { opacity: 1, clipPath: "inset(100% 0% 0% 0%)" });
  await gsap.to(panel, {
    clipPath: "inset(0% 0% 0% 0%)",
    duration: 0.52,
    ease: ease.inOut,
  });
}

export async function enterTransition(withAnimation = true): Promise<void> {
  const nodes = getCurtain();
  if (!nodes) return;
  ensureGsap();

  const { root, panel } = nodes;
  gsap.killTweensOf([root, panel]);

  if (!withAnimation) {
    gsap.set(root, { autoAlpha: 0, pointerEvents: "none" });
    gsap.set(panel, { clearProps: "all" });
    return;
  }

  if (prefersReducedMotion()) {
    await gsap.to(panel, { opacity: 0, duration: 0.14, ease: "power2.out" });
    gsap.set(root, { autoAlpha: 0, pointerEvents: "none" });
    gsap.set(panel, { clearProps: "all" });
    return;
  }

  await gsap.to(panel, {
    clipPath: "inset(0% 0% 100% 0%)",
    duration: 0.62,
    ease: ease.inOut,
  });
  gsap.set(root, { autoAlpha: 0, pointerEvents: "none" });
  gsap.set(panel, { clearProps: "all" });
}
