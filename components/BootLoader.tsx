"use client";

import { useEffect, useRef, useState } from "react";
import { ensureGsap, gsap } from "@/engine/gsap";
import { prefersReducedMotion } from "@/engine/env";

const BAYER_4X4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

let bootedOnce = false;

export function BootLoader() {
  const [visible, setVisible] = useState(() => !bootedOnce);
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lockupRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const metaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bootedOnce || prefersReducedMotion()) {
      bootedOnce = true;
      const frame = requestAnimationFrame(() => setVisible(false));
      return () => cancelAnimationFrame(frame);
    }

    ensureGsap();
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const lockup = lockupRef.current;
    if (!root || !canvas || !lockup) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    bootedOnce = true;

    const width = window.innerWidth;
    const height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // Fill initial Linear Midnight background on canvas so pixel dissolve is seamless
    ctx.fillStyle = "#08090A";
    ctx.fillRect(0, 0, width, height);
    root.style.backgroundColor = "transparent";

    const cellSize = width < 640 ? 11 : 13;
    const cols = Math.ceil(width / cellSize);
    const rows = Math.ceil(height / cellSize);
    const cells: { x: number; y: number; threshold: number; drift: number }[] = [];

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ny = 1 - r / Math.max(rows, 1);
        const bayer = BAYER_4X4[(r & 3) * 4 + (c & 3)] / 16;
        const hash = ((c * 374761393 + r * 668265263) & 255) / 255;
        cells.push({
          x: c * cellSize,
          y: r * cellSize,
          threshold: ny * 0.52 + bayer * 0.36 + hash * 0.12,
          drift: 18 + hash * 26,
        });
      }
    }

    const introTl = gsap.timeline();
    const parts = lockup.querySelectorAll("[data-boot-part]");
    introTl.fromTo(
      parts,
      { y: 14, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.55, stagger: 0.08, ease: "power3.out" },
    );

    const counter = { val: 0 };
    const counterTween = gsap.to(counter, {
      val: 100,
      duration: 0.9,
      ease: "power2.out",
      onUpdate: () => {
        const pct = Math.min(100, Math.round(counter.val));
        if (counterRef.current) {
          counterRef.current.textContent = String(pct).padStart(3, "0");
        }
        if (barRef.current) {
          gsap.set(barRef.current, { scaleX: pct / 100 });
        }
      },
    });

    const minWait = new Promise<void>((res) => window.setTimeout(res, 950));
    const maxWait = new Promise<void>((res) => window.setTimeout(res, 1500));
    const fontsReady = document.fonts?.ready ?? Promise.resolve();

    let cancelled = false;

    Promise.race([Promise.all([minWait, fontsReady]), maxWait]).then(() => {
      if (cancelled) return;

      root.style.pointerEvents = "none";
      const exitState = { p: 0 };

      const exitTl = gsap.timeline({
        onComplete: () => {
          if (!cancelled) setVisible(false);
        },
      });

      exitTl
        .to(lockup, {
          y: -12,
          opacity: 0,
          duration: 0.24,
          ease: "power2.in",
        })
        .to(
          [counterRef.current, barRef.current, metaRef.current],
          { opacity: 0, duration: 0.18, ease: "power2.in" },
          "<",
        )
        .to(
          exitState,
          {
            p: 1,
            duration: 0.62,
            ease: "power2.inOut",
            onUpdate: () => {
              ctx.clearRect(0, 0, width, height);
              const progress = exitState.p;

              for (let i = 0; i < cells.length; i++) {
                const cell = cells[i];
                const local = (progress * 1.38 - cell.threshold) / 0.38;
                const clamped = local < 0 ? 0 : local > 1 ? 1 : local;
                const s = 1 - clamped;

                if (s <= 0.02) continue;

                const tile = (cellSize - 1) * s;
                const pad = (cellSize - tile) * 0.5;
                const floatY = clamped * -cell.drift;

                ctx.fillStyle = clamped > 0.55 ? "#5E6AD2" : "#08090A";
                ctx.globalAlpha = s;
                ctx.fillRect(cell.x + pad, cell.y + pad + floatY, tile, tile);
              }
              ctx.globalAlpha = 1;
            },
          },
          "-=0.06",
        );
    });

    return () => {
      cancelled = true;
      introTl.kill();
      counterTween.kill();
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className="boot-loader fixed inset-0 z-[90] flex items-center justify-center bg-[#08090A] text-[#F7F8F8]"
    >
      <canvas ref={canvasRef} className="pointer-events-none absolute inset-0 h-full w-full" />

      <div
        ref={metaRef}
        className="pointer-events-none absolute inset-x-6 top-6 z-10 flex items-center justify-between text-[11px] uppercase tracking-[0.14em] text-[#FFFBF5]/75 sm:inset-x-10 sm:top-8"
        style={{ fontFamily: "var(--f-mono)" }}
      >
        <span>Deepesh Gupta // Portfolio</span>
        <span suppressHydrationWarning>{new Date().getFullYear()}</span>
      </div>

      <div
        ref={lockupRef}
        className="relative z-10 flex items-center gap-6 px-6 sm:gap-10"
      >
        <span
          data-boot-part
          className="font-serif-editorial text-4xl tracking-[-0.025em] sm:text-6xl"
        >
          Deepesh
        </span>

        {/* Editorial White Line-Portrait Avatar Mark */}
        <svg
          data-boot-part
          viewBox="0 0 88 88"
          className="h-16 w-16 shrink-0 text-[#FFFBF5] sm:h-20 sm:w-20"
          fill="none"
          aria-hidden="true"
        >
          {/* Short tousled side-parted men's hair (open silhouette, angular fringe) */}
          <path
            d="M28 36C27 29 30 22 36 19C39 17.5 42 18 45 16C49 18.5 54 17 58 21C61 25 61 31 60 36"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M29 35L33 28L39 30.5L47 25.5L56 30L59 35"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Jaw & ears */}
          <path
            d="M29 34V45C29 55 35.5 62 44 62C52.5 62 59 55 59 45V34"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M29 40C25.5 40 25 46.5 29 47.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M59 40C62.5 40 63 46.5 59 47.5"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Minimalist frames & bridge */}
          <rect
            x="31.5"
            y="38.5"
            width="10.5"
            height="7.5"
            rx="2.4"
            stroke="currentColor"
            strokeWidth="2"
          />
          <rect
            x="46"
            y="38.5"
            width="10.5"
            height="7.5"
            rx="2.4"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path d="M42 41.5H46" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M29 41.5H31.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M56.5 41.5H59" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          {/* Eyes, nose & smile */}
          <circle cx="36.8" cy="42.2" r="1.15" fill="currentColor" />
          <circle cx="51.2" cy="42.2" r="1.15" fill="currentColor" />
          <path
            d="M44 43V48L45.3 48.7"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M39.5 53.5C42 55.2 46 55.2 48.5 53.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Neck, crew collar & shoulders */}
          <path d="M38.5 61V67" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M49.5 61V67" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" />
          <path
            d="M21 77C24.5 69.5 32 67 38.5 67C40.8 70.6 47.2 70.6 49.5 67C56 67 63.5 69.5 67 77"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>

        <span
          data-boot-part
          className="font-serif-editorial text-4xl italic tracking-[-0.025em] sm:text-6xl"
        >
          Gupta
        </span>
      </div>

      <div className="pointer-events-none absolute inset-x-6 bottom-6 z-10 flex items-center justify-between gap-6 sm:inset-x-10 sm:bottom-8">
        <div className="h-px flex-1 overflow-hidden bg-[#FFFBF5]/25">
          <div
            ref={barRef}
            className="h-full w-full origin-left bg-[#FFFBF5]"
            style={{ transform: "scaleX(0)" }}
          />
        </div>
        <span
          ref={counterRef}
          className="text-xs font-medium tracking-[0.12em] text-[#FFFBF5]/90"
          style={{ fontFamily: "var(--f-mono)", fontVariantNumeric: "tabular-nums" }}
        >
          000
        </span>
      </div>
    </div>
  );
}
