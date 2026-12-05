"use client";

import { useRef, useSyncExternalStore } from "react";
import { ensureGsap, gsap, useGSAP } from "@/engine/gsap";
import { isTouch, prefersReducedMotion } from "@/engine/env";
import { readDomTheme, subscribeTheme, type ThemeMode } from "@/lib/theme";
import { triggerThemeWave } from "@/components/ThemeWave";
import { triggerHaptic } from "@/lib/haptics";

// 5x5 pixel-art masks for Sun (light) and Crescent Moon (dark)
const SUN_MASK = [
  0, 0, 1, 0, 0,
  0, 1, 1, 1, 0,
  1, 1, 1, 1, 1,
  0, 1, 1, 1, 0,
  0, 0, 1, 0, 0,
];

const MOON_MASK = [
  0, 1, 1, 0, 0,
  1, 1, 0, 0, 1,
  1, 1, 0, 0, 0,
  1, 1, 1, 0, 0,
  0, 1, 1, 1, 0,
];

const PIXEL_COORDS = Array.from({ length: 25 }, (_, i) => {
  const row = Math.floor(i / 5);
  const col = i % 5;
  return {
    id: i,
    x: 2.5 + col * 3.25,
    y: 2.5 + row * 3.25,
  };
});

export function ThemeToggle() {
  const btnRef = useRef<HTMLButtonElement>(null);
  const pixelRefs = useRef<(SVGRectElement | null)[]>([]);
  const mountedRef = useRef(false);

  const theme = useSyncExternalStore<ThemeMode>(
    subscribeTheme,
    readDomTheme,
    () => "light",
  );
  const isDark = theme === "dark";

  const { contextSafe } = useGSAP(
    () => {
      ensureGsap();
      const pixels = pixelRefs.current.filter((d): d is SVGRectElement => d !== null);
      if (!pixels.length) return;

      const mask = isDark ? MOON_MASK : SUN_MASK;

      if (!mountedRef.current || prefersReducedMotion()) {
        mountedRef.current = true;
        gsap.set(pixels, {
          scale: (i: number) => (mask[i] ? 1 : 0.35),
          opacity: (i: number) => (mask[i] ? 1 : 0.16),
          transformOrigin: "50% 50%",
        });
        return;
      }

      gsap.to(pixels, {
        scale: (i: number) => (mask[i] ? 1 : 0.35),
        opacity: (i: number) => (mask[i] ? 1 : 0.16),
        transformOrigin: "50% 50%",
        duration: 0.78,
        ease: "power2.inOut",
        overwrite: "auto",
        stagger: {
          amount: 0.36,
          grid: [5, 5],
          from: isDark ? "edges" : "center",
        },
      });
    },
    { scope: btnRef, dependencies: [isDark] },
  );

  function onHoverEnter() {
    if (isTouch() || prefersReducedMotion()) return;
    contextSafe(() => {
      const pixels = pixelRefs.current.filter((d): d is SVGRectElement => d !== null);
      const mask = isDark ? MOON_MASK : SUN_MASK;
      gsap.to(pixels, {
        scale: (i: number) => (mask[i] ? 1.16 : 0.48),
        duration: 0.28,
        ease: "power2.out",
        overwrite: "auto",
        stagger: { amount: 0.1, grid: [5, 5], from: "center" },
      });
    })();
  }

  function onHoverLeave() {
    if (isTouch() || prefersReducedMotion()) return;
    contextSafe(() => {
      const pixels = pixelRefs.current.filter((d): d is SVGRectElement => d !== null);
      const mask = isDark ? MOON_MASK : SUN_MASK;
      gsap.to(pixels, {
        scale: (i: number) => (mask[i] ? 1 : 0.35),
        duration: 0.26,
        ease: "power2.out",
        overwrite: "auto",
      });
    })();
  }

  function handleToggle(event: React.MouseEvent<HTMLButtonElement>) {
    triggerHaptic("toggle", btnRef.current, event.clientX || undefined, event.clientY || undefined);
    const nextTheme: ThemeMode = isDark ? "light" : "dark";
    triggerThemeWave(nextTheme, btnRef.current);
  }

  return (
    <button
      ref={btnRef}
      type="button"
      role="switch"
      data-haptic="manual"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={handleToggle}
      onPointerEnter={onHoverEnter}
      onPointerLeave={onHoverLeave}
      className="theme-switch relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[color:var(--line-ui)] bg-[color:var(--elevated)] text-[color:var(--ink)] transition-[border-color,background-color] duration-150 after:absolute after:-inset-1.5 after:content-['']"
    >
      <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
        {PIXEL_COORDS.map((px, index) => (
          <rect
            key={px.id}
            ref={(el) => {
              pixelRefs.current[index] = el;
            }}
            x={px.x}
            y={px.y}
            width="1.9"
            height="1.9"
            rx="0.35"
            fill="currentColor"
          />
        ))}
      </svg>
    </button>
  );
}
