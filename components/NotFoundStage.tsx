"use client";

import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { gsap } from "@/engine/gsap";
import { ease, isTouch, prefersReducedMotion } from "@/engine/env";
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

export function NotFoundStage() {
  const rootRef = useRef<HTMLElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const reduced = useSyncExternalStore(
    subscribeReducedMotion,
    prefersReducedMotion,
    () => false,
  );

  useEffect(() => {
    if (reduced || !rootRef.current) return;

    const nodes = rootRef.current.querySelectorAll<HTMLElement>("[data-nf-reveal]");
    if (nodes.length) {
      gsap.fromTo(
        nodes,
        { y: 14, autoAlpha: 0 },
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.72,
          stagger: 0.08,
          ease: ease.out,
          clearProps: "transform",
        },
      );
    }
  }, [reduced]);

  useEffect(() => {
    if (reduced) return;

    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let dpr = 1;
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

      const letterCount = width < 640 ? 1500 : 3200;
      const haloCount = width < 640 ? 60 : 120;
      const total = letterCount + haloCount;
      const resolvedFont =
        getComputedStyle(wrap).fontFamily ||
        "-apple-system, BlinkMacSystemFont, sans-serif";

      const points = sampleMicroDotPhrase("404", width, height, letterCount, resolvedFont, {
        widthFillRatio: 0.72,
        heightFillRatio: 0.86,
        accentRange: ["4", "40"],
      });

      particles = Array.from({ length: total }, (_, i) => {
        const sx = (((Math.sin(i * 12.9898) * 43758.5453) % 1) + 1) % 1;
        const sy = (((Math.sin(i * 78.233) * 19341.123) % 1) + 1) % 1;
        const scatterX = sx * width;
        const scatterY = sy * height;
        const isHalo = i >= letterCount;
        const fallbackPoint: SampledDot = { x: scatterX, y: scatterY, isAccent: false };
        const p1 = isHalo ? fallbackPoint : (points[i] ?? fallbackPoint);

        return {
          x: scatterX,
          y: scatterY,
          vx: 0,
          vy: 0,
          scatterX,
          scatterY,
          p0: fallbackPoint,
          p1,
          size: isHalo ? 1.35 + (i % 2) * 0.35 : width < 640 ? 1.55 : i % 4 === 0 ? 1.9 : 1.65,
          phase: (i * 0.37) % (Math.PI * 2),
          speed: isHalo ? 0.5 + (i % 5) * 0.08 : 0.75 + (i % 6) * 0.11,
          isAccentHalo: i % 5 === 0,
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
        if (dist < 240) {
          const burst = (1 - dist / 240) * 18;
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

    const unsubTheme = subscribeTheme(() => {
      theme = readDomTheme();
    });

    const unsubIdle = onIdle((idle) => {
      ctx.clearRect(0, 0, width, height);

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
        w0: 0,
        w1: 1,
        formation: 1,
        inkColor,
        accentColor,
        haloInk,
        haloAccent,
      });
    });

    return () => {
      unsubIdle();
      unsubTheme();
      window.removeEventListener("resize", onResize);
      if (!isTouch()) {
        canvas.removeEventListener("pointermove", onPointerMove);
        canvas.removeEventListener("pointerleave", onPointerLeave);
      }
      canvas.removeEventListener("pointerdown", onPointerDown);
    };
  }, [reduced]);

  return (
    <main
      ref={rootRef}
      id="main-content"
      tabIndex={-1}
      className="flex min-h-[100svh] flex-col items-center justify-center px-6 py-12 text-center outline-none sm:px-10"
    >
      <div className="mx-auto w-full max-w-[1040px]">
        <h1 className="sr-only">404 — Page not found</h1>

        {/* Full-Stage Unboxed Interactive Micro-Dot 404 */}
        <div
          ref={wrapRef}
          data-nf-reveal
          className="font-display relative h-[210px] w-full sm:h-[290px] lg:h-[360px]"
        >
          {reduced ? (
            <div className="flex h-full items-center justify-center">
              <span
                className="font-semibold tracking-[-0.05em] text-[color:var(--ink)]"
                style={{ fontSize: "clamp(6rem, 20vw, 15rem)", lineHeight: 0.88 }}
              >
                4<span className="text-[color:var(--accent)]">0</span>4
              </span>
            </div>
          ) : (
            <canvas
              ref={canvasRef}
              aria-hidden="true"
              className="h-full w-full cursor-pointer"
            />
          )}
        </div>

        <div data-nf-reveal className="mt-8 flex justify-center">
          <Link
            href="/"
            data-fill
            className="btn-fill inline-flex h-11 items-center rounded-lg bg-[color:var(--ink)] px-7 text-sm font-medium text-[color:var(--ground)]"
          >
            <span className="btn__fill" aria-hidden="true" />
            Back to portfolio
          </Link>
        </div>
      </div>
    </main>
  );
}
