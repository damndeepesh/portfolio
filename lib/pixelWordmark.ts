export interface SampledDot {
  x: number;
  y: number;
  isAccent: boolean;
}

export interface MicroDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  scatterX: number;
  scatterY: number;
  p0: SampledDot;
  p1: SampledDot;
  size: number;
  phase: number;
  speed: number;
  isAccentHalo: boolean;
  isHalo: boolean;
}

/**
 * Samples tightly packed micro-dot coordinates aligned to a regular grid
 * so formed words look crisp, dense, and evenly spaced rather than scattered.
 */
export function sampleMicroDotPhrase(
  phrase: string,
  width: number,
  height: number,
  targetCount: number,
  fontFamily: string,
  options?: {
    widthFillRatio?: number;
    heightFillRatio?: number;
    accentAfterPrefix?: string;
    accentRange?: [string, string];
  },
): SampledDot[] {
  const off = document.createElement("canvas");
  off.width = Math.max(Math.floor(width), 1);
  off.height = Math.max(Math.floor(height), 1);
  const octx = off.getContext("2d");
  if (!octx) return [];

  const widthRatio = options?.widthFillRatio ?? 0.96;
  const heightRatio = options?.heightFillRatio ?? 0.82;

  const testSize = 100;
  octx.font = `700 ${testSize}px ${fontFamily}`;
  const refWidth = Math.max(octx.measureText(phrase).width, 1);

  const fitWidthSize = ((width * widthRatio) / refWidth) * testSize;
  const maxHeightSize = height * heightRatio;
  const fontSize = Math.max(24, Math.min(fitWidthSize, maxHeightSize));

  octx.clearRect(0, 0, off.width, off.height);
  octx.fillStyle = "#000";
  octx.textAlign = "center";
  octx.textBaseline = "middle";
  octx.font = `700 ${fontSize}px ${fontFamily}`;
  octx.fillText(phrase, off.width * 0.5, off.height * 0.52);

  const totalW = octx.measureText(phrase).width;
  const textLeft = off.width * 0.5 - totalW * 0.5;

  let accentMinX = off.width * 2;
  let accentMaxX = off.width * 2;

  if (options?.accentAfterPrefix) {
    accentMinX = textLeft + octx.measureText(options.accentAfterPrefix).width;
    accentMaxX = off.width * 2;
  } else if (options?.accentRange) {
    accentMinX = textLeft + octx.measureText(options.accentRange[0]).width;
    accentMaxX = textLeft + octx.measureText(options.accentRange[1]).width;
  }

  const data = octx.getImageData(0, 0, off.width, off.height).data;
  const candidates: SampledDot[] = [];

  // Fine 3px lattice (~1.2px gap between 1.7px dots) for razor-clean strokes
  const step = width < 640 ? 2.8 : 3.2;

  for (let y = 1; y < off.height; y += step) {
    const iy = Math.round(y);
    for (let x = 1; x < off.width; x += step) {
      const ix = Math.round(x);
      if (data[(iy * off.width + ix) * 4 + 3] > 88) {
        candidates.push({
          x,
          y,
          isAccent: x >= accentMinX && x <= accentMaxX,
        });
      }
    }
  }

  if (candidates.length === 0) {
    return Array.from({ length: targetCount }, () => ({
      x: width * 0.5,
      y: height * 0.5,
      isAccent: false,
    }));
  }

  // Uniform stride through sorted lattice rows so strokes keep clean geometric alignment
  const result: SampledDot[] = [];
  if (candidates.length >= targetCount) {
    const stride = candidates.length / targetCount;
    for (let i = 0; i < targetCount; i++) {
      result.push(candidates[Math.floor(i * stride)]);
    }
  } else {
    for (let i = 0; i < targetCount; i++) {
      result.push(candidates[i % candidates.length]);
    }
  }
  return result;
}

export function stepAndDrawMicroDots(
  ctx: CanvasRenderingContext2D,
  particles: MicroDot[],
  params: {
    t: number;
    pointerX: number;
    pointerY: number;
    pointerVx: number;
    pointerVy: number;
    w0: number;
    w1: number;
    formation: number;
    inkColor: string;
    accentColor: string;
    haloInk: string;
    haloAccent: string;
  },
): void {
  const {
    t,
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
  } = params;

  const repulseR = 112;
  const repulseRSq = repulseR * repulseR;
  const scatterWeight = Math.max(0, 1 - formation);
  const floatAmp = (1 - formation) * 20 + 0.35;

  for (let i = 0; i < particles.length; i++) {
    const pt = particles[i];

    if (pt.isHalo) {
      const hx = pt.scatterX + Math.sin(t * pt.speed + pt.phase) * 22;
      const hy = pt.scatterY + Math.cos(t * pt.speed * 0.8 + pt.phase) * 16;
      pt.x += (hx - pt.x) * 0.08;
      pt.y += (hy - pt.y) * 0.08;
      ctx.fillStyle = pt.isAccentHalo ? haloAccent : haloInk;
      ctx.fillRect(pt.x - pt.size * 0.5, pt.y - pt.size * 0.5, pt.size, pt.size);
      continue;
    }

    const floatX = Math.sin(t * pt.speed + pt.phase) * floatAmp;
    const floatY = Math.cos(t * pt.speed * 0.85 + pt.phase) * floatAmp;

    const goalX =
      pt.scatterX * scatterWeight +
      pt.p0.x * w0 +
      pt.p1.x * w1 +
      floatX;
    const goalY =
      pt.scatterY * scatterWeight +
      pt.p0.y * w0 +
      pt.p1.y * w1 +
      floatY;

    // Gentle responsive spring-damper into locked grid coordinates
    pt.vx = (pt.vx + (goalX - pt.x) * 0.16) * 0.78;
    pt.vy = (pt.vy + (goalY - pt.y) * 0.16) * 0.78;

    let hoverIntensity = 0;
    const dx = pt.x - pointerX;
    const dy = pt.y - pointerY;
    const distSq = dx * dx + dy * dy;

    if (distSq < repulseRSq && distSq > 0.1) {
      const dist = Math.sqrt(distSq);
      const falloff = 1 - dist / repulseR;
      const smoothFalloff = falloff * falloff;
      hoverIntensity = falloff;

      const nx = dx / dist;
      const ny = dy / dist;

      // Fluid swirl + radial push + cursor velocity wake
      const push = smoothFalloff * 8.2;
      const swirl = smoothFalloff * 3.8;
      const wake = smoothFalloff * 0.34;

      pt.vx += nx * push - ny * swirl + pointerVx * wake;
      pt.vy += ny * push + nx * swirl + pointerVy * wake;
    }

    pt.x += pt.vx;
    pt.y += pt.vy;

    const displacement = Math.min(1, Math.hypot(pt.vx, pt.vy) / 5.5);
    const dynamicSize = pt.size * (1 + Math.max(hoverIntensity, displacement) * 0.48);
    const half = dynamicSize * 0.5;

    const baseAccent = w1 >= w0 ? pt.p1.isAccent : pt.p0.isAccent;
    const igniteAccent = hoverIntensity > 0.45 || displacement > 0.55;

    ctx.fillStyle = baseAccent || igniteAccent ? accentColor : inkColor;
    ctx.fillRect(pt.x - half, pt.y - half, dynamicSize, dynamicSize);
  }
}
