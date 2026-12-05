"use client";

import { useEffect, useRef } from "react";
import { ensureGsap, ScrollTrigger } from "@/engine/gsap";
import { isTouch, prefersReducedMotion } from "@/engine/env";
import { onIdle } from "@/engine/idle";
import { readDomTheme, subscribeTheme } from "@/lib/theme";

interface GridPixel {
  x: number;
  y: number;
  mask: number;
  phase: number;
  quant: number;
}

const PALETTES = {
  light: {
    base: "rgba(17, 18, 22, 0.065)",
    accents: [
      "rgba(94, 106, 210, 0.16)",
      "rgba(94, 106, 210, 0.34)",
      "rgba(94, 106, 210, 0.56)",
      "rgba(76, 88, 198, 0.88)",
    ],
    midInk: "rgba(17, 18, 22, 0.22)",
  },
  dark: {
    base: "rgba(247, 248, 248, 0.075)",
    accents: [
      "rgba(94, 106, 210, 0.22)",
      "rgba(130, 143, 255, 0.42)",
      "rgba(130, 143, 255, 0.66)",
      "rgba(130, 143, 255, 0.92)",
    ],
    midInk: "rgba(247, 248, 248, 0.22)",
  },
} as const;

export function HeroBackdrop() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ensureGsap();

    let width = 0;
    let height = 0;
    let dpr = 1;
    let isActive = true;
    let theme = readDomTheme();
    let pixels: GridPixel[] = [];

    let pointerX = 0.76;
    let pointerY = 0.32;
    let targetX = 0.76;
    let targetY = 0.32;

    const buildGrid = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const spacing = width < 640 ? 22 : 24;
      const cols = Math.ceil(width / spacing);
      const rows = Math.ceil(height / spacing);
      const list: GridPixel[] = [];

      for (let r = 0; r <= rows; r++) {
        const y = r * spacing + spacing * 0.5;
        const ny = y / height;
        // Fade cleanly near top edge & bottom divider seam
        const topFade = Math.min(1, ny / 0.14);
        const bottomFade = Math.min(1, Math.max(0, (1 - ny) / 0.22));
        const vFade = topFade * bottomFade;
        if (vFade <= 0.04) continue;

        for (let c = 0; c <= cols; c++) {
          const x = c * spacing + spacing * 0.5;
          const nx = x / width;

          // Keep the left editorial title zone calm while biasing richness to the right/upper plane
          const rightBias = 0.28 + 0.72 * Math.min(1, Math.max(0, (nx - 0.18) / 0.62));
          const mask = vFade * rightBias;
          if (mask <= 0.08) continue;

          // Bayer-inspired 4x4 threshold bias for ordered architectural dither feel
          const bayer = ((c & 3) * 4 + (r & 3)) / 16;

          list.push({
            x,
            y,
            mask,
            phase: c * 0.31 + r * 0.23,
            quant: bayer,
          });
        }
      }

      pixels = list;
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      const palette = PALETTES[theme];
      const fx = pointerX * width;
      const fy = pointerY * height;
      const radius = width < 640 ? 190 : 320;
      const invRadius = 1 / radius;
      const radiusSq = radius * radius;

      // Pass 1: batched subtle base square matrix (single fillStyle state)
      ctx.fillStyle = palette.base;
      for (let i = 0; i < pixels.length; i++) {
        const p = pixels[i];
        if (p.mask < 0.34 && p.quant > 0.45) continue;
        ctx.fillRect(p.x - 1, p.y - 1, 2, 2);
      }

      // Pass 2: quantized wave + pointer-responsive terracotta & steel pixel field
      for (let i = 0; i < pixels.length; i++) {
        const p = pixels[i];

        // Standing 2D interference wave that flows gently across the upper-right plane
        const wave =
          0.5 +
          0.5 *
            Math.sin(p.phase - time * 1.15 + Math.cos(p.y * 0.012 + time * 0.6) * 1.4);

        const dx = p.x - fx;
        const dy = p.y - fy;
        const distSq = dx * dx + dy * dy;

        let pointerBoost = 0;
        if (distSq < radiusSq) {
          const distRatio = 1 - Math.sqrt(distSq) * invRadius;
          const ripple = 0.85 + 0.15 * Math.sin(time * 2.4 - distSq * 0.00012);
          pointerBoost = distRatio * distRatio * ripple;
        }

        const field = Math.max(wave * 0.56 * p.mask, pointerBoost * (0.45 + 0.55 * p.mask));

        if (field - p.quant * 0.38 > 0.30) {
          const level =
            field > 0.78 ? 3 : field > 0.58 ? 2 : field > 0.42 ? 1 : 0;
          const size = level >= 2 ? 3.5 : level === 1 ? 2.8 : 2.2;
          const half = size * 0.5;

          // Sparse secondary steel-blue pixel glint on medium wave peaks outside direct cursor
          if (level === 1 && pointerBoost < 0.15 && i % 11 === 0) {
            ctx.fillStyle = palette.midInk;
          } else {
            ctx.fillStyle = palette.accents[level];
          }
          ctx.fillRect(p.x - half, p.y - half, size, size);
        }
      }
    };

    buildGrid();

    if (prefersReducedMotion()) {
      draw(0);
      const unsubTheme = subscribeTheme(() => {
        theme = readDomTheme();
        draw(0);
      });
      const onResizeStatic = () => {
        buildGrid();
        draw(0);
      };
      window.addEventListener("resize", onResizeStatic);
      return () => {
        unsubTheme();
        window.removeEventListener("resize", onResizeStatic);
      };
    }

    const onPointerMove = (event: PointerEvent) => {
      const rect = wrap.getBoundingClientRect();
      targetX = Math.min(Math.max((event.clientX - rect.left) / Math.max(rect.width, 1), 0), 1);
      targetY = Math.min(Math.max((event.clientY - rect.top) / Math.max(rect.height, 1), 0), 1);
    };

    if (!isTouch()) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
    }

    const onResize = () => {
      buildGrid();
      draw(0);
    };
    window.addEventListener("resize", onResize);

    const st = ScrollTrigger.create({
      trigger: wrap,
      start: "top bottom",
      end: "bottom top",
      onToggle: (self) => {
        isActive = self.isActive;
      },
    });

    const unsubTheme = subscribeTheme(() => {
      theme = readDomTheme();
      draw(0);
    });

    const unsubIdle = onIdle((idle) => {
      if (!isActive) return;

      const ambientX = 0.74 + Math.sin(idle.t * 0.38) * 0.08;
      const ambientY = 0.34 + Math.cos(idle.t * 0.30) * 0.06;
      const goalX = isTouch() ? ambientX : targetX * 0.76 + ambientX * 0.24;
      const goalY = isTouch() ? ambientY : targetY * 0.76 + ambientY * 0.24;

      pointerX += (goalX - pointerX) * 0.08;
      pointerY += (goalY - pointerY) * 0.08;

      draw(idle.t);
    });

    return () => {
      unsubIdle();
      unsubTheme();
      st.kill();
      window.removeEventListener("resize", onResize);
      if (!isTouch()) {
        window.removeEventListener("pointermove", onPointerMove);
      }
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      {/* Quantized interactive pixel topology canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

      {/* Lightweight radial glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(54% 50% at 78% 28%, var(--accent-soft) 0%, transparent 72%)",
        }}
      />

      {/* Clean fade into page ground at bottom edge */}
      <div
        className="absolute inset-x-0 bottom-0 h-28"
        style={{
          background: "linear-gradient(to bottom, transparent, var(--ground))",
        }}
      />
    </div>
  );
}
