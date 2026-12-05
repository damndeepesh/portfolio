"use client";

import { prefersReducedMotion } from "@/engine/env";
import { applyThemeAtomic, type ThemeMode } from "@/lib/theme";

const BAYER_4X4 = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5,
];

/**
 * Generates a 400x400 ordered Bayer pixel-burst SVG mask once.
 * Solid inner core is r=166 out of 200 (83%), so the mask only scales ~4x-8x
 * across the viewport, keeping frontier pixels crisp and small (4px-9px).
 */
function buildPixelBurstMaskUri(): string {
  const size = 400;
  const center = size / 2;
  const innerR = 142;
  const outerR = 199;
  const step = 3;

  const parts: string[] = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges">`,
    `<circle cx="${center}" cy="${center}" r="${innerR}" fill="#000"/>`,
  ];

  for (let y = 0; y < size; y += step) {
    for (let x = 0; x < size; x += step) {
      const cx = x + step * 0.5;
      const cy = y + step * 0.5;
      const dist = Math.hypot(cx - center, cy - center);

      if (dist <= innerR - 1 || dist >= outerR) continue;

      const t = (dist - innerR) / (outerR - innerR);
      const gx = Math.floor(x / step);
      const gy = Math.floor(y / step);
      const bayer = BAYER_4X4[(gy & 3) * 4 + (gx & 3)] / 16;

      if (1 - t > bayer * 0.94) {
        const px = dist < innerR + 18 ? 2.5 : dist < innerR + 36 ? 2.1 : 1.7;
        const offset = (step - px) * 0.5;
        parts.push(
          `<rect x="${(x + offset).toFixed(1)}" y="${(y + offset).toFixed(1)}" width="${px}" height="${px}" fill="#000"/>`,
        );
      }
    }
  }

  parts.push("</svg>");
  return `url("data:image/svg+xml,${encodeURIComponent(parts.join(""))}")`;
}

let cachedMaskUri: string | null = null;
function getMaskUri(): string {
  if (!cachedMaskUri) {
    cachedMaskUri = buildPixelBurstMaskUri();
  }
  return cachedMaskUri;
}

/**
 * Slow, fluid, zero-blackout View Transition reveal using a small-pixel Bayer
 * frontier radiating outward from the theme switch button.
 */
export function triggerThemeWave(nextTheme: ThemeMode, originEl?: HTMLElement | null): void {
  if (typeof window === "undefined" || typeof document === "undefined") return;

  if (prefersReducedMotion()) {
    applyThemeAtomic(nextTheme, true, true);
    return;
  }

  const doc = document as Document & {
    startViewTransition?: (callback: () => void) => {
      ready: Promise<void>;
      finished: Promise<void>;
    };
  };

  if (typeof doc.startViewTransition !== "function") {
    applyThemeAtomic(nextTheme, true, true);
    return;
  }

  const width = window.innerWidth;
  const height = window.innerHeight;

  let ox = width - 48;
  let oy = 32;
  if (originEl) {
    const rect = originEl.getBoundingClientRect();
    ox = rect.left + rect.width * 0.5;
    oy = rect.top + rect.height * 0.5;
  }

  const maxDist = Math.max(
    Math.hypot(ox, oy),
    Math.hypot(width - ox, oy),
    Math.hypot(ox, height - oy),
    Math.hypot(width - ox, height - oy),
    1,
  );

  const endDiameter = Math.ceil((maxDist * 2) / 0.70);
  const startDiameter = 20;
  const maskImage = getMaskUri();

  document.getElementById("vt-pixel-style")?.remove();
  const styleEl = document.createElement("style");
  styleEl.id = "vt-pixel-style";
  styleEl.textContent = `
    ::view-transition-new(root) {
      mask-image: ${maskImage};
      -webkit-mask-image: ${maskImage};
      mask-repeat: no-repeat;
      -webkit-mask-repeat: no-repeat;
    }
  `;
  document.head.appendChild(styleEl);

  const transition = doc.startViewTransition(() => {
    applyThemeAtomic(nextTheme, true, false);
  });

  transition.ready
    .then(() => {
      const startPos = `${(ox - startDiameter * 0.5).toFixed(1)}px ${(oy - startDiameter * 0.5).toFixed(1)}px`;
      const endPos = `${(ox - endDiameter * 0.5).toFixed(1)}px ${(oy - endDiameter * 0.5).toFixed(1)}px`;

      document.documentElement.animate(
        [
          {
            maskSize: `${startDiameter}px ${startDiameter}px`,
            maskPosition: startPos,
          },
          {
            maskSize: `${endDiameter}px ${endDiameter}px`,
            maskPosition: endPos,
          },
        ],
        {
          duration: 1300,
          easing: "cubic-bezier(0.36, 0, 0.2, 1)",
          pseudoElement: "::view-transition-new(root)",
          fill: "forwards",
        },
      );
    })
    .catch(() => {});

  transition.finished
    .finally(() => {
      styleEl.remove();
    })
    .catch(() => {});
}

export function ThemeWave() {
  return null;
}
