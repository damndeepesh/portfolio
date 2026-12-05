"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { ensureGsap, ScrollTrigger } from "@/engine/gsap";
import { isTouch, prefersReducedMotion } from "@/engine/env";
import { onIdle } from "@/engine/idle";
import { triggerHaptic } from "@/lib/haptics";
import { readDomTheme, subscribeTheme } from "@/lib/theme";
import {
  type MicroDot,
  type SampledDot,
  sampleMicroDotPhrase,
  stepAndDrawMicroDots,
} from "@/lib/pixelWordmark";

function subscribeReducedMotion(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(Math.max((x - edge0) / (edge1 - edge0), 0), 1);
  return t * t * (3 - 2 * t);
}

export function FooterPixelWordmark() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    prefersReducedMotion,
    () => false,
  );

  useEffect(() => {
    if (reduced) return;

    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ensureGsap();

    let width = 0;
    let height = 0;
    let dpr = 1;
    let scrollProgress = 0;
    let isVisible = false;
    let theme = readDomTheme();
    let pointerX = -9999;
    let pointerY = -9999;
    let pointerVx = 0;
    let pointerVy = 0;
    let particles: MicroDot[] = [];

    const buildParticles = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const letterCount = width < 640 ? 1750 : 3400;
      const haloCount = width < 640 ? 70 : 120;
      const total = letterCount + haloCount;
      const resolvedFont =
        getComputedStyle(container).fontFamily ||
        "-apple-system, BlinkMacSystemFont, sans-serif";

      const morphPhrasePoints = sampleMicroDotPhrase(
        "AI · AGENTS · SYSTEMS",
        width,
        height,
        letterCount,
        resolvedFont,
        { accentAfterPrefix: "AI · " },
      );
      const namePhrasePoints = sampleMicroDotPhrase(
        "DEEPESH GUPTA",
        width,
        height,
        letterCount,
        resolvedFont,
        { accentAfterPrefix: "DEEPESH " },
      );

      particles = Array.from({ length: total }, (_, i) => {
        const sx = ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
        const sy = ((Math.sin(i * 78.233) * 19341.123) % 1 + 1) % 1;
        const scatterX = sx * width;
        const scatterY = sy * height;
        const isHalo = i >= letterCount;

        const fallbackPoint: SampledDot = { x: scatterX, y: scatterY, isAccent: false };
        const p0 = isHalo ? fallbackPoint : (morphPhrasePoints[i] ?? fallbackPoint);
        const p1 = isHalo ? fallbackPoint : (namePhrasePoints[i] ?? fallbackPoint);

        return {
          x: scatterX,
          y: scatterY,
          vx: 0,
          vy: 0,
          scatterX,
          scatterY,
          p0,
          p1,
          size: isHalo
            ? 1.35 + (i % 2) * 0.35
            : width < 640
              ? 1.55
              : i % 4 === 0
                ? 1.9
                : 1.65,
          phase: (i * 0.41) % (Math.PI * 2),
          speed: isHalo ? 0.45 + (i % 5) * 0.08 : 0.7 + (i % 6) * 0.12,
          isAccentHalo: i % 7 === 0,
          isHalo,
        };
      });
    };

    buildParticles();
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        buildParticles();
      });
    }

    const onResize = () => buildParticles();
    window.addEventListener("resize", onResize);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const nx = e.clientX - rect.left;
      const ny = e.clientY - rect.top;
      if (pointerX > -1000) {
        pointerVx = Math.max(-24, Math.min(24, (nx - pointerX) * 0.7));
        pointerVy = Math.max(-24, Math.min(24, (ny - pointerY) * 0.7));
      }
      pointerX = nx;
      pointerY = ny;
    };
    const onPointerLeave = () => {
      pointerX = -9999;
      pointerY = -9999;
      pointerVx = 0;
      pointerVy = 0;
    };
    const onPointerDown = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const cx = e.clientX - rect.left;
      const cy = e.clientY - rect.top;
      triggerHaptic("tap", canvas, e.clientX || undefined, e.clientY || undefined);

      for (let i = 0; i < particles.length; i++) {
        const pt = particles[i];
        const dx = pt.x - cx;
        const dy = pt.y - cy;
        const dist = Math.max(Math.hypot(dx, dy), 8);
        if (dist < 220) {
          const burst = (1 - dist / 220) * 16;
          pt.vx += (dx / dist) * burst;
          pt.vy += (dy / dist) * burst;
        }
      }
    };

    if (!isTouch()) {
      canvas.addEventListener("pointermove", onPointerMove, { passive: true });
      canvas.addEventListener("pointerleave", onPointerLeave);
    }
    canvas.addEventListener("pointerdown", onPointerDown);

    const st = ScrollTrigger.create({
      trigger: container,
      start: "top 98%",
      end: "bottom 94%",
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        scrollProgress = self.progress;
      },
      onRefresh: (self) => {
        scrollProgress = self.progress;
      },
    });

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry) {
          isVisible = entry.isIntersecting;
        }
      },
      { threshold: 0.01 },
    );
    observer.observe(container);

    const unsubTheme = subscribeTheme(() => {
      theme = readDomTheme();
    });

    const unsubIdle = onIdle((idle) => {
      if (!isVisible && particles.length > 0) return;

      ctx.clearRect(0, 0, width, height);

      const p = scrollProgress;
      const w0 = smoothstep(0.02, 0.22, p) * (1 - smoothstep(0.36, 0.56, p));
      const w1 = smoothstep(0.42, 0.72, p);
      const formation = Math.min(1, w0 + w1);

      const isLight = theme === "light";
      const inkColor = isLight ? "rgba(17, 18, 22, 0.94)" : "rgba(247, 248, 248, 0.94)";
      const accentColor = isLight ? "rgba(76, 88, 198, 0.96)" : "rgba(130, 143, 255, 0.96)";
      const haloInk = isLight ? "rgba(17, 18, 22, 0.14)" : "rgba(247, 248, 248, 0.14)";
      const haloAccent = isLight ? "rgba(94, 106, 210, 0.24)" : "rgba(130, 143, 255, 0.26)";

      pointerVx *= 0.86;
      pointerVy *= 0.86;

      stepAndDrawMicroDots(ctx, particles, {
        t: idle.t,
        pointerX,
        pointerY,
        pointerVx,
        pointerVy,
        w0,
        w1,
        formation,
        inkColor,
        accentColor,
        haloInk,
        haloAccent,
      });
    });

    return () => {
      observer.disconnect();
      unsubIdle();
      unsubTheme();
      st.kill();
      window.removeEventListener("resize", onResize);
      if (!isTouch()) {
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerleave", onPointerLeave);
      }
      canvas.removeEventListener("pointerdown", onPointerDown);
    };
  }, [reduced]);

  if (reduced) {
    return (
      <div className="w-full py-6">
        <p
          className="font-display w-full font-semibold uppercase tracking-[-0.03em] text-[color:var(--ink)]"
          style={{ fontSize: "clamp(2.5rem, 8.6vw, 7.75rem)", lineHeight: 0.9 }}
        >
          Deepesh <span className="text-[color:var(--accent)]">Gupta</span>
        </p>
      </div>
    );
  }

  return (
    <div ref={containerRef} className="font-display w-full">
      <div className="relative h-[128px] w-full sm:h-[158px] lg:h-[186px]">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="h-full w-full cursor-pointer"
        />
        <span className="sr-only">Deepesh Gupta</span>
      </div>
    </div>
  );
}
