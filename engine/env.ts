export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const isTouch = (): boolean =>
  typeof window !== "undefined" &&
  window.matchMedia("(hover: none) and (pointer: coarse)").matches;

export const isMobile = (): boolean =>
  typeof window !== "undefined" &&
  window.matchMedia("(max-width: 767px)").matches;

export const ease = {
  out: "portfolio.out",
  inOut: "portfolio.inOut",
  soft: "power3.out",
  snap: "back.out(1.6)",
} as const;
