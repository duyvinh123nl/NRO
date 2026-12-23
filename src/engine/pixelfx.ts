/**
 * PixelFX-style Dual-Buffer Procedural Pixel-Art VFX Engine
 * Inspired by patch-gg/pixelfx:
 *  - Separate Color buffer (crisp low-res snapped pixels + Bayer 4x4 ordered dither)
 *  - Separate Additive Light buffer (composited with 'lighter' blend mode)
 *  - Deterministic seeded PRNG for consistent frame-to-frame sparks & flames
 */

export const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

export const KI_RAMPS = {
  kame: ['#0c2d6b', '#1d4ed8', '#0ea5e9', '#7dd3fc', '#e0f2fe', '#ffffff'],
  deathBeam: ['#3b0764', '#7e22ce', '#d946ef', '#f0abfc', '#fae8ff', '#ffffff'],
  kienzan: ['#78350f', '#d97706', '#facc15', '#fef08a', '#fef9c3', '#ffffff'],
  auraGold: ['#713f12', '#ca8a04', '#facc15', '#fef08a', '#fefce8', '#ffffff'],
  auraPurple: ['#2e1065', '#6b21a8', '#a855f7', '#d8b4fe', '#f3e8ff', '#ffffff'],
  auraGreen: ['#064e3b', '#059669', '#34d399', '#a7f3d0', '#ecfdf5', '#ffffff'],
  auraBlue: ['#0c4a6e', '#0284c7', '#38bdf8', '#bae6fd', '#f0f9ff', '#ffffff'],
  fire: ['#450a0a', '#b91c1c', '#ea580c', '#f97316', '#fde047', '#ffffff'],
  clawRed: ['#450a0a', '#991b1b', '#ef4444', '#fca5a5', '#fee2e2', '#ffffff'],
  kaioken: ['#450a0a', '#b91c1c', '#ef4444', '#f87171', '#fecaca', '#ffffff'],
  ssg: ['#4c0519', '#be123c', '#f43f5e', '#fb7185', '#fde047', '#ffffff'],
  ui: ['#1e3a5f', '#38bdf8', '#93c5fd', '#e0f2fe', '#f1f5f9', '#ffffff'],
} as const;

export function pfxRand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export function bayerPass(x: number, y: number, alpha: number): boolean {
  if (alpha >= 0.99) return true;
  if (alpha <= 0.01) return false;
  return alpha > (BAYER4[y & 3][x & 3] + 0.5) / 16;
}

function pxRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function pxDisc(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  color: string,
  ditherAlpha = 1
) {
  ctx.fillStyle = color;
  const ri = Math.ceil(r);
  const r2 = r * r;
  for (let dy = -ri; dy <= ri; dy++) {
    for (let dx = -ri; dx <= ri; dx++) {
      if (dx * dx + dy * dy <= r2) {
        const px = Math.round(cx + dx);
        const py = Math.round(cy + dy);
        if (bayerPass(px, py, ditherAlpha)) ctx.fillRect(px, py, 1, 1);
      }
    }
  }
}

export class PixelFXLayer {
  private colorCv: HTMLCanvasElement;
  private colorCtx: CanvasRenderingContext2D;
  private lightCv: HTMLCanvasElement;
  private lightCtx: CanvasRenderingContext2D;
  private pixelSize: number;

  constructor(pixelSize = 3) {
    this.pixelSize = pixelSize;
    this.colorCv = document.createElement('canvas');
    this.colorCtx = this.colorCv.getContext('2d')!;
    this.lightCv = document.createElement('canvas');
    this.lightCtx = this.lightCv.getContext('2d')!;
  }

  public resize(screenW: number, screenH: number) {
    const w = Math.max(64, Math.ceil(screenW / this.pixelSize));
    const h = Math.max(64, Math.ceil(screenH / this.pixelSize));
    if (this.colorCv.width !== w || this.colorCv.height !== h) {
      this.colorCv.width = w;
      this.colorCv.height = h;
      this.lightCv.width = w;
      this.lightCv.height = h;
    }
  }

  public clear() {
    this.colorCtx.clearRect(0, 0, this.colorCv.width, this.colorCv.height);
    this.lightCtx.clearRect(0, 0, this.lightCv.width, this.lightCv.height);
  }

  public drawAura(
    screenX: number,
    screenY: number,
    ramp: readonly string[],
    nowSec: number,
    power = 0.85,
    scale = 1
  ) {
    const gx = Math.round(screenX / this.pixelSize);
    const gy = Math.round(screenY / this.pixelSize);
    const ringW = Math.round((13 + power * 9) * scale + Math.sin(nowSec * 14) * 1.5);

    // Filled ground energy pool reflected beneath character's boots
    const poolRx = Math.round((13 + power * 8) * scale);
    const poolRy = Math.max(3, Math.round(poolRx * 0.26));
    for (let dy = -poolRy; dy <= poolRy; dy++) {
      for (let dx = -poolRx; dx <= poolRx; dx++) {
        const d2 = (dx * dx) / (poolRx * poolRx) + (dy * dy) / (poolRy * poolRy);
        if (d2 <= 1 && bayerPass(gx + dx, gy + dy, (1 - d2 * 0.78) * power * 0.55)) {
          pxRect(this.colorCtx, gx + dx, gy + dy, 1, 1, d2 < 0.35 ? ramp[3] : ramp[1]);
          pxRect(this.lightCtx, gx + dx, gy + dy, 1, 1, ramp[2]);
        }
      }
    }

    // Dual expanding concentric shockwave rings hugging the floor
    for (let rIdx = 0; rIdx < 2; rIdx++) {
      const rp = (nowSec * 2.0 + rIdx * 0.5) % 1;
      const rx = Math.round((10 + rp * (14 + power * 9)) * scale);
      const ry = Math.max(2, Math.round(rx * 0.25));
      const steps = Math.max(24, rx * 4);
      const alpha = (1 - rp) * power * 0.9;
      for (let ang = 0; ang < steps; ang++) {
        const a = (ang / steps) * Math.PI * 2;
        const px = Math.round(gx + Math.cos(a) * rx);
        const py = Math.round(gy + Math.sin(a) * ry);
        if (bayerPass(px, py, alpha)) {
          pxRect(this.colorCtx, px, py, 1, 1, rp < 0.35 ? ramp[5] : ramp[3]);
          pxRect(this.lightCtx, px, py, 1, 1, ramp[2]);
        }
      }
    }

    // Sweeping dust puffs kicking outward along the floor
    for (let i = 0; i < 4; i++) {
      const p = (nowSec * 2.2 + i * 0.25) % 1;
      const side = i % 2 === 0 ? -1 : 1;
      const dx = gx + side * (6 + p * 16) * scale;
      const dy = gy - Math.sin(p * Math.PI) * 3 * scale;
      pxDisc(this.colorCtx, dx, dy, Math.max(1, (1 - p * 0.5) * 2.6 * scale), '#cbd5e1', (1 - p) * 0.65);
    }

    // Rising spiky pixel flames
    const count = Math.round(11 * scale);
    for (let i = 0; i < count; i++) {
      const seed = i + Math.floor(nowSec * 13) * 0.41;
      const offX = (pfxRand(seed * 3.1) - 0.5) * 26 * scale;
      const flameH = Math.round((6 + pfxRand(seed * 7.3) * 14) * power * scale);
      const rise = (nowSec * 44 + i * 6) % (30 * scale);
      const fy = gy - 2 - rise;
      const col = rise > 18 * scale ? ramp[3] : rise > 9 * scale ? ramp[2] : ramp[1];
      pxRect(this.colorCtx, gx + offX, fy, 1, Math.max(2, flameH * 0.35), col);
      if (bayerPass(Math.round(gx + offX), Math.round(fy), 0.7)) {
        pxRect(this.lightCtx, gx + offX, fy, 2, Math.max(2, flameH * 0.3), ramp[2]);
      }
    }
  }

  public drawBeam(
    screenX: number,
    screenY: number,
    dirX: number,
    dirY: number,
    lengthPx: number,
    halfHeightPx: number,
    ramp: readonly string[],
    nowSec: number
  ) {
    const sx = screenX / this.pixelSize;
    const sy = screenY / this.pixelSize;
    const len = Math.max(6, Math.round(lengthPx / this.pixelSize));
    const halfH = Math.max(2, Math.round(halfHeightPx / this.pixelSize));
    const ang = Math.atan2(dirY, dirX);

    const drawTo = (ctx: CanvasRenderingContext2D, isLight: boolean) => {
      ctx.save();
      ctx.translate(Math.round(sx), Math.round(sy));
      ctx.rotate(ang);

      if (!isLight) {
        // Stepped wave-modulated beam body
        for (let x = -len; x < 4; x++) {
          const wave = Math.sin(x * 0.45 - nowSec * 38) * 1.4;
          const lh = Math.max(1, halfH + Math.round(wave));
          pxRect(ctx, x, -lh, 1, lh * 2, ramp[1]);
          const mh = Math.max(1, Math.round(lh * 0.75));
          pxRect(ctx, x, -mh, 1, mh * 2, ramp[2]);
          const ch = Math.max(1, Math.round(lh * 0.45));
          pxRect(ctx, x, -ch, 1, ch * 2, ramp[4]);
          if (lh >= 3) pxRect(ctx, x, -Math.max(1, Math.round(ch * 0.5)), 1, Math.max(1, ch), ramp[5]);
        }
        // Tip plasma flare
        pxDisc(ctx, 2, 0, halfH + 1.5, ramp[2], 0.9);
        pxDisc(ctx, 2, 0, Math.max(1, halfH * 0.65), ramp[5], 1);
      } else {
        for (let x = -len; x < 4; x += 2) {
          const lh = halfH + 2;
          if (bayerPass(x, 0, 0.5)) {
            pxRect(ctx, x, -lh, 2, lh * 2, ramp[2]);
          }
        }
        pxDisc(ctx, 2, 0, halfH + 3, ramp[3], 0.45);
      }

      // Deterministic sparks trailing the beam
      for (let i = 0; i < 6; i++) {
        const sp = (nowSec * 3.8 + pfxRand(i * 4.7)) % 1;
        const px = -len + sp * len;
        const py = (pfxRand(i * 9.1 + Math.floor(nowSec * 12)) - 0.5) * (halfH * 3.2);
        pxRect(ctx, px, py, 2, 1, i % 2 === 0 ? ramp[5] : ramp[3]);
      }

      ctx.restore();
    };

    drawTo(this.colorCtx, false);
    drawTo(this.lightCtx, true);
  }

  /** Authentic PixelFX Kamehameha Charge sequence (matches the 4-beat Spine reference video):
   *  - Beat 1 (0.00..0.38): Large collapsing cyan shockwave ring pulling energy into the cupped palms
   *  - Beat 2 (0.25..0.82): 4 bold rotating X-shaped blue-cyan light rays piercing through the plasma core
   *  - Beat 3 (0.00..1.00): Crackling cyan/white electric arcs wrapping around the pulsing core
   *  - Beat 4 (0.82..1.00): Tight white-hot contraction flash right before pushing hands forward to fire
   */
  public drawKameCharge(
    screenX: number,
    screenY: number,
    progress: number, // 0..1
    ramp: readonly string[],
    nowSec: number
  ) {
    const handX = Math.round(screenX / this.pixelSize);
    const handY = Math.round(screenY / this.pixelSize);
    const p = Math.max(0.0, Math.min(1, progress));

    // Core orb radius grows smoothly, then snaps slightly tighter on the final flash
    const snap = p > 0.85 ? (p - 0.85) / 0.15 : 0;
    const r = (2.6 + Math.min(1, p / 0.85) * 4.2) * (1 - snap * 0.22);

    // 1) Collapsing hollow cyan shockwave ring (0.00 -> 0.72)
    if (p < 0.78) {
      const rp = p / 0.78;
      // Ease-in collapse from large outer ring right into the palms
      const ringR = Math.round((1 - rp * 0.76) * 26 + r);
      const thick = Math.max(2, Math.round(5.5 - rp * 2.5));
      const ringAlpha = rp < 0.15 ? rp / 0.15 : (1 - rp * 0.35);
      const outer = ringR + thick;
      const inner = Math.max(1, ringR - thick * 0.5);
      const outer2 = outer * outer;
      const inner2 = inner * inner;
      const oi = Math.ceil(outer);

      for (let dy = -oi; dy <= oi; dy++) {
        for (let dx = -oi; dx <= oi; dx++) {
          const d2 = dx * dx + dy * dy;
          if (d2 >= inner2 && d2 <= outer2) {
            const d = Math.sqrt(d2);
            const band = (d - inner) / Math.max(1, outer - inner); // 0 inner .. 1 outer
            const px = handX + dx;
            const py = handY + dy;
            // Bright crisp edge on middle/inner rim, Bayer-dithered fade on outer rim
            const alpha = (band > 0.7 ? (1 - band) * 3.0 : band < 0.2 ? band * 4.5 : 0.85) * ringAlpha;
            if (bayerPass(px, py, alpha)) {
              const col = band < 0.32 ? ramp[4] : band < 0.68 ? ramp[2] : ramp[1];
              pxRect(this.colorCtx, px, py, 1, 1, col);
              if (bayerPass(px, py, alpha * 0.75)) {
                pxRect(this.lightCtx, px, py, 1, 1, band < 0.4 ? ramp[3] : ramp[2]);
              }
            }
          }
        }
      }
    }

    // 2) Four bold rotating X-shaped light flares (deep blue ends -> cyan body -> white core)
    if (p > 0.22) {
      const rayIn = Math.min(1, (p - 0.22) / 0.22);
      const rayOut = p > 0.82 ? Math.max(0, 1 - (p - 0.82) / 0.16) : 1;
      const rayPower = rayIn * rayOut;
      if (rayPower > 0.05) {
        // Gentle slow rotation + breathing pulse like the reference video
        const rot = p * 0.55;
        const baseLen = (15 + p * 8) * (0.45 + 0.55 * rayPower);
        const rayAngles = [
          -Math.PI * 0.76 + rot,
          -Math.PI * 0.24 + rot,
          Math.PI * 0.24 + rot,
          Math.PI * 0.76 + rot,
        ];

        for (let i = 0; i < 4; i++) {
          const ang = rayAngles[i];
          const nx = -Math.sin(ang);
          const ny = Math.cos(ang);
          const steps = Math.ceil(baseLen * 1.4);

          for (let s = 0; s <= steps; s++) {
            const frac = s / steps; // 0 = near orb, 1 = outer tip
            const d = r * 0.65 + frac * (baseLen - r * 0.65);
            const cx = handX + Math.cos(ang) * d;
            const cy = handY + Math.sin(ang) * d;
            // Thick tapered ray (~5px wide near mid, tapering slightly at tip)
            const halfW = Math.max(1, Math.round(2.4 * (1 - frac * 0.42)));
            const fade = frac > 0.68 ? (1 - frac) / 0.32 : 1.0;

            for (let off = -halfW; off <= halfW; off++) {
              const px = Math.round(cx + nx * off);
              const py = Math.round(cy + ny * off);
              const absOff = Math.abs(off);
              const alpha = fade * rayPower * (absOff === halfW ? 0.58 : 0.96);
              if (bayerPass(px, py, alpha)) {
                // Reference video gradient: white-hot core -> vivid cyan mid -> deep blue outer/tip
                const col =
                  frac > 0.65 ? ramp[1] :
                  absOff === 0 && frac < 0.45 ? ramp[5] :
                  absOff <= 1 && frac < 0.7 ? ramp[3] :
                  frac > 0.42 ? ramp[1] : ramp[2];
                pxRect(this.colorCtx, px, py, 1, 1, col);
                if (bayerPass(px, py, alpha * 0.8)) {
                  pxRect(this.lightCtx, px, py, 1, 1, absOff === 0 ? ramp[4] : ramp[2]);
                }
              }
            }
          }
        }
      }
    }

    // 3) Crackling cyan/white electric arcs hugging the orb perimeter
    for (let arc = 0; arc < 3; arc++) {
      const aStart = arc * 2.1 + nowSec * 9.5;
      for (let k = 0; k < 8; k++) {
        const a = aStart + k * 0.24;
        const j = (pfxRand(arc * 17 + k * 3.3 + Math.floor(nowSec * 18)) - 0.5) * 2.6;
        const px = Math.round(handX + Math.cos(a) * (r + 1.8 + j));
        const py = Math.round(handY + Math.sin(a) * (r + 1.8 + j));
        pxRect(this.colorCtx, px, py, 1, 1, k % 2 === 0 ? ramp[5] : ramp[3]);
        pxRect(this.lightCtx, px, py, 1, 1, ramp[3]);
      }
    }

    // 4) Compact glowing plasma core (expands blindingly white on final contraction flash!)
    const flashBoost = snap * 3.2;
    pxDisc(this.colorCtx, handX, handY, r + 1.4 + flashBoost, ramp[1], 0.55);
    pxDisc(this.colorCtx, handX, handY, r + flashBoost * 0.5, ramp[2], 0.96);
    pxDisc(this.colorCtx, handX, handY, r * 0.72 + flashBoost * 0.4, ramp[3], 1);
    pxDisc(this.colorCtx, handX, handY, r * 0.45 + flashBoost * 0.5, ramp[5], 1);
    pxDisc(this.lightCtx, handX, handY, r + 3.4 + flashBoost, ramp[2], 0.52);
  }

  /** Showcase full-power anchored Kamehameha beam: dual muzzle rings, 6-stop wave body, chevrons, lightning & sparks */
  public drawKameBeam(
    screenX: number,
    screenY: number,
    dirX: number,
    dirY: number,
    lengthPx: number,
    halfHeightPx: number,
    ramp: readonly string[],
    nowSec: number,
    fading = false
  ) {
    const sx = screenX / this.pixelSize;
    const sy = screenY / this.pixelSize;
    const beamLen = Math.max(20, Math.round(lengthPx / this.pixelSize));
    const halfH = fading ? 3 : Math.max(4, Math.round(halfHeightPx / this.pixelSize));
    const ang = Math.atan2(dirY, dirX);

    const drawTo = (ctx: CanvasRenderingContext2D, isLight: boolean) => {
      ctx.save();
      ctx.translate(Math.round(sx), Math.round(sy));
      ctx.rotate(ang);

      // Dual curved muzzle shockwave rings radiating out from palms
      for (let rIdx = 0; rIdx < 2; rIdx++) {
        const rxBase = 3 + rIdx * 7;
        const rH = halfH + 4 + rIdx * 3;
        for (let y = -rH; y <= rH; y++) {
          const dy = Math.abs(y);
          const curve = Math.round(dy * dy * 0.028);
          pxRect(ctx, rxBase + curve, y, rIdx === 0 ? 2 : 1, 1, dy > halfH ? ramp[3] : ramp[5]);
        }
      }

      if (!isLight) {
        // 6-stop wave-modulated beam body
        for (let x = 0; x < beamLen; x++) {
          const wave = Math.sin(x * 0.36 - nowSec * 40) * (fading ? 0.5 : 1.9);
          const localH = Math.max(1, halfH + Math.round(wave));
          pxRect(ctx, x, -localH, 1, localH * 2, ramp[0]);
          pxRect(ctx, x, -localH + 1, 1, Math.max(1, (localH - 1) * 2), ramp[1]);
          const midH = Math.max(1, Math.round(localH * 0.78));
          pxRect(ctx, x, -midH, 1, midH * 2, ramp[2]);
          const coreH = Math.max(1, Math.round(localH * 0.5));
          pxRect(ctx, x, -coreH, 1, coreH * 2, ramp[4]);
          if (localH >= 4) {
            pxRect(ctx, x, -Math.round(coreH * 0.5), 1, Math.max(1, coreH), ramp[5]);
          }
        }
        // High-speed energy chevrons surging down the beam
        for (let k = 0; k < 6; k++) {
          const cx = (Math.floor(nowSec * 105) + k * 14) % Math.max(12, beamLen);
          pxRect(ctx, cx, -halfH, 2, 2, ramp[5]);
          pxRect(ctx, cx - 2, -Math.round(halfH * 0.5), 2, 2, ramp[4]);
          pxRect(ctx, cx - 2, Math.round(halfH * 0.5) - 1, 2, 2, ramp[4]);
          pxRect(ctx, cx, halfH - 2, 2, 2, ramp[5]);
        }
      } else {
        for (let x = 0; x < beamLen; x += 2) {
          if (bayerPass(x, 0, fading ? 0.2 : 0.52)) {
            pxRect(ctx, x, -halfH - 2, 2, (halfH + 2) * 2, ramp[2]);
          }
        }
      }

      // Crackling lightning arcs hugging top & bottom of the beam
      if (!fading) {
        for (const side of [-1, 1]) {
          for (let x = 4; x < beamLen; x += 4) {
            const j = (pfxRand(x * 0.37 + Math.floor(nowSec * 18) * 1.9 + side) - 0.5) * 5.5;
            const ly = side * (halfH + 1) + j;
            pxRect(ctx, x, ly, 4, 1, isLight ? ramp[3] : ramp[5]);
          }
        }
      }

      // Origin plasma orb shifted slightly forward from palms so it NEVER covers the face
      const orbX = 2;
      pxDisc(ctx, orbX, 0, Math.max(2, halfH * (isLight ? 1.15 : 0.92)), ramp[2], isLight ? 0.42 : 0.92);
      if (!isLight) {
        pxDisc(ctx, orbX, 0, Math.max(1.5, halfH * 0.62), ramp[4], 1);
        pxDisc(ctx, orbX, 0, Math.max(1, halfH * 0.36), ramp[5], 1);
      }

      // Deterministic streaking sparks flying along the blast
      for (let i = 0; i < 16; i++) {
        const sp = (nowSec * 4.2 + pfxRand(i * 1.7) * 2) % 1;
        const sx2 = sp * beamLen;
        const sy2 = (pfxRand(i * 5.3 + Math.floor(nowSec * 12)) - 0.5) * (halfH * 3.6);
        pxRect(ctx, sx2, sy2, 4, 1, isLight ? ramp[2] : i % 2 === 0 ? ramp[5] : ramp[3]);
      }

      ctx.restore();
    };

    drawTo(this.colorCtx, false);
    drawTo(this.lightCtx, true);
  }

  public drawOrb(
    screenX: number,
    screenY: number,
    radiusPx: number,
    ramp: readonly string[],
    nowSec: number
  ) {
    const cx = screenX / this.pixelSize;
    const cy = screenY / this.pixelSize;
    const r = Math.max(2, radiusPx / this.pixelSize);
    pxDisc(this.colorCtx, cx, cy, r + 1.5, ramp[1], 0.55);
    pxDisc(this.colorCtx, cx, cy, r, ramp[2], 0.95);
    pxDisc(this.colorCtx, cx, cy, Math.max(1, r * 0.6), ramp[3], 1);
    pxDisc(this.colorCtx, cx, cy, Math.max(1, r * 0.32), ramp[5], 1);
    pxDisc(this.lightCtx, cx, cy, r + 3, ramp[2], 0.4);

    // Orbiting mini pixel sparks
    for (let i = 0; i < 4; i++) {
      const a = nowSec * 10 + i * (Math.PI / 2);
      const sx = cx + Math.cos(a) * (r + 2.5);
      const sy = cy + Math.sin(a) * (r + 2.5);
      pxRect(this.colorCtx, sx, sy, 1, 1, ramp[5]);
    }
  }

  public drawKienzan(
    screenX: number,
    screenY: number,
    radiusPx: number,
    nowSec: number
  ) {
    const cx = Math.round(screenX / this.pixelSize);
    const cy = Math.round(screenY / this.pixelSize);
    const rx = Math.max(4, Math.round((radiusPx * 1.4) / this.pixelSize));
    const ry = Math.max(2, Math.round((radiusPx * 0.55) / this.pixelSize));
    const ramp = KI_RAMPS.kienzan;

    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const d2 = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
        if (d2 <= 1 && d2 >= 0.12) {
          const ang = Math.atan2(dy, dx) + nowSec * 22;
          const glint = Math.sin(ang * 3) > 0.45;
          const col = d2 > 0.72 ? (glint ? ramp[5] : ramp[3]) : ramp[2];
          pxRect(this.colorCtx, cx + dx, cy + dy, 1, 1, col);
          if (glint) pxRect(this.lightCtx, cx + dx, cy + dy, 1, 1, ramp[3]);
        }
      }
    }
  }

  public drawHitBurst(
    screenX: number,
    screenY: number,
    lifeRatio: number,
    ramp: readonly string[],
    seed: number
  ) {
    const cx = screenX / this.pixelSize;
    const cy = screenY / this.pixelSize;
    const p = 1 - Math.max(0, Math.min(1, lifeRatio));
    const count = 8;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + pfxRand(seed + i) * 0.5;
      const dist = 3 + p * 18;
      const px = cx + Math.cos(a) * dist;
      const py = cy + Math.sin(a) * dist;
      if (bayerPass(Math.round(px), Math.round(py), lifeRatio)) {
        pxRect(this.colorCtx, px, py, i % 2 === 0 ? 2 : 1, 1, i % 3 === 0 ? ramp[5] : ramp[2]);
        pxRect(this.lightCtx, px, py, 1, 1, ramp[3]);
      }
    }
    if (p < 0.45) {
      pxDisc(this.colorCtx, cx, cy, (1 - p * 2) * 5, ramp[5], 0.85);
    }
  }

  /**
   * Natural 16-bit PixelFX Dual-Buffer Fire (Metal Slug / Dead Cells style):
   * - Layered rising cel-shaded flame blobs that curl & pinch off into detached flickering licks
   * - Strict back-to-front heat layers: dark crimson -> deep orange -> bright orange -> yellow -> white core
   * - Organic drifting smoke wisps + glowing rising embers + soft warm additive firelight
   */
  public drawFire(
    screenX: number,
    screenY: number,
    scale: number,
    nowSec: number,
    seed: number,
    intensity = 1
  ) {
    if (intensity <= 0.05) return;
    const ramp = KI_RAMPS.fire;
    const cx = screenX / this.pixelSize;
    const cy = screenY / this.pixelSize;
    const sc = Math.max(0.45, scale);

    // 1. Natural drifting smoke wisps curling upward & sideways in the breeze
    for (let si = 0; si < 4; si++) {
      const life = (nowSec * 0.58 + pfxRand(seed * 3.7 + si * 5.9)) % 1;
      const sx = cx + (pfxRand(seed + si * 2.1) - 0.5) * 4 * sc + life * 7 * sc + Math.sin(life * 5 + si + seed) * 2.5 * sc;
      const sy = cy - (6 + life * 17) * sc;
      const sr = (1.6 + life * 2.6) * sc;
      const sa = Math.sin(life * Math.PI) * 0.38 * intensity;
      pxDisc(this.colorCtx, sx, sy, sr, life < 0.4 ? '#1e293b' : '#475569', sa);
    }

    // 2. Build 8 organic rising flame droplets (each rises, curls with turbulence, shrinks & detaches)
    const blobs: { x: number; y: number; r: number; life: number }[] = [];
    const nBlobs = 8;
    for (let i = 0; i < nBlobs; i++) {
      const speed = 1.65 + pfxRand(seed + i * 3.1) * 0.85;
      const life = (nowSec * speed + pfxRand(seed * 2.3 + i * 7.7)) % 1;
      const baseSpread = (pfxRand(seed * 5.1 + i * 1.9) - 0.5) * 6.5 * sc;
      // Converge inward slightly then curl organically with the wind
      const curl =
        Math.sin(life * 7.2 + seed + i * 2.4) * (1.8 * life * sc) +
        life * life * 2.6 * sc;
      const bx = cx + baseSpread * (1 - life * 0.55) + curl;
      const by = cy - life * 13.5 * sc;
      // Radius swells slightly just above base, then tapers smoothly to a crisp 1px lick
      const br = (3.4 * sc) * (1 - life * 0.78) * (0.82 + pfxRand(seed + i * 11.3) * 0.36) * (0.7 + 0.3 * intensity);
      blobs.push({ x: bx, y: by, r: br, life });
    }

    // 3. Strict back-to-front cel-shaded flame passes (creates crisp organic liquid fire silhouettes!)
    // Pass A: Dark crimson outer rim
    for (const b of blobs) {
      pxDisc(this.colorCtx, b.x, b.y, b.r + 0.9, ramp[0], b.life > 0.75 ? 0.65 : 1);
    }
    // Pass B: Deep fiery red-orange body
    for (const b of blobs) {
      if (b.life < 0.92) {
        pxDisc(this.colorCtx, b.x, b.y + 0.3, Math.max(0.8, b.r), b.life > 0.68 ? ramp[1] : ramp[2], 1);
      }
    }
    // Pass C: Bright orange inner licks
    for (const b of blobs) {
      if (b.life < 0.72) {
        pxDisc(this.colorCtx, b.x, b.y + 0.8, Math.max(0.7, b.r * 0.72), ramp[3], 1);
      }
    }
    // Pass D: Blazing yellow hot core near base
    for (const b of blobs) {
      if (b.life < 0.48) {
        pxDisc(this.colorCtx, b.x, b.y + 1.1, Math.max(0.6, b.r * 0.46), ramp[4], 1);
      }
    }
    // Pass E: White-hot ignition spark at very base
    pxDisc(this.colorCtx, cx + Math.sin(nowSec * 19 + seed) * 0.8, cy - 1.2 * sc, 1.4 * sc, ramp[5], 0.9);

    // 4. Warm Bayer-dithered additive firelight glow in lightCtx
    pxDisc(this.lightCtx, cx, cy - 3.5 * sc, 6.2 * sc, ramp[2], 0.34 * intensity);
    pxDisc(this.lightCtx, cx, cy - 2.0 * sc, 3.4 * sc, ramp[4], 0.36 * intensity);

    // 5. Detached rising glowing pixel embers
    for (let ei = 0; ei < 3; ei++) {
      const life = (nowSec * 1.15 + pfxRand(seed * 8.3 + ei * 4.7)) % 1;
      const ex = Math.round(cx + Math.sin(life * 8 + ei * 2.5 + seed) * 4.5 * sc + life * 4 * sc);
      const ey = Math.round(cy - (4 + life * 16) * sc);
      if (bayerPass(ex, ey, (1 - life) * intensity)) {
        const ec = life < 0.4 ? ramp[5] : life < 0.75 ? ramp[4] : ramp[2];
        this.colorCtx.fillStyle = ec;
        this.colorCtx.fillRect(ex, ey, 1, 1);
        this.lightCtx.fillStyle = ramp[3];
        this.lightCtx.fillRect(ex, ey, 1, 1);
      }
    }
  }

  /**
   * Bold Dragon Ball Z Martial-Arts Melee VFX (Dual-Buffer + Bayer 4x4 trailing wake):
   * - Combo 0 & 1 (Jab / Cross): Crisp solid-core forward shock-chevron cone (>) off the fist +
   *   parallel anime speed-lines + 4-point pixel impact star
   * - Combo 2 (Uppercut Finisher): Sweeping bold golden-white pixel crescent arc + burst sparks
   */
  public drawMeleeCombo(
    screenX: number,
    screenY: number,
    dirX: number,
    dirY: number,
    prog: number,
    comboStep: number,
    ramp: readonly string[],
    seed: number,
    scale = 1
  ) {
    const p = Math.max(0, Math.min(1, prog));
    const fade = 1 - p;
    if (fade <= 0.05) return;

    const cx = screenX / this.pixelSize;
    const cy = screenY / this.pixelSize;
    const baseAng = Math.atan2(dirY, dirX);
    const isFinisher = comboStep === 2;
    const swingSign = comboStep === 1 ? -1 : 1;

    const drawTo = (ctx: CanvasRenderingContext2D, isLight: boolean) => {
      ctx.save();
      ctx.translate(Math.round(cx), Math.round(cy));
      ctx.rotate(baseAng);

      if (!isFinisher) {
        // --- COMBO 1 & 2: Forward DBZ Sonic Fist Cone (>) + Speed-Lines + 4-pt Star ---
        const thrust = (2 + p * 11) * scale;
        const coneH = Math.max(4, Math.round((7.5 + p * 3.5) * scale));
        const thick = Math.max(2, Math.round(4.2 * scale * (0.45 + 0.55 * fade)));

        // Crisp curved forward-pointing shockwave chevron (solid core, Bayer-dithered trailing wake!)
        for (let y = -coneH; y <= coneH; y++) {
          const ny = Math.abs(y) / coneH;
          const tipX = thrust + (1 - ny * ny) * (7.5 * scale);
          const localThick = Math.max(1, Math.round(thick * (1 - ny * 0.65)));

          for (let dx = 0; dx < localThick + 3; dx++) {
            const px = Math.round(tipX - dx);
            const py = Math.round(y);
            const wake = dx / (localThick + 3);
            if (dx >= localThick) {
              if (!bayerPass(px, py, fade * (1 - wake) * 0.85)) continue;
            } else if (p > 0.65 && !bayerPass(px, py, fade * 2.5)) {
              continue;
            }
            const col = isLight
              ? dx < 2 ? ramp[4] : ramp[2]
              : dx === 0 && ny < 0.72
              ? ramp[5]
              : dx < localThick * 0.55
              ? ramp[3]
              : dx < localThick
              ? ramp[2]
              : ramp[1];
            ctx.fillStyle = col;
            ctx.fillRect(px, py, 1, 1);
          }
        }

        // 3 razor-sharp horizontal speed-lines streaking past the knuckles
        const offsets = [-coneH * 0.75, 0, coneH * 0.75];
        for (let k = 0; k < offsets.length; k++) {
          const ly = Math.round(offsets[k] + swingSign * 1.2 * scale);
          const lx0 = Math.round((thrust - 6 * scale) + k * 2);
          const lLen = Math.max(3, Math.round((11 - Math.abs(k - 1) * 3) * scale * fade));
          for (let j = 0; j < lLen; j++) {
            const px = lx0 + j;
            if (j < 2 && !bayerPass(px, ly, fade)) continue;
            ctx.fillStyle = isLight ? ramp[3] : j > lLen - 3 ? ramp[5] : ramp[3];
            ctx.fillRect(px, ly, 1, 1);
          }
        }

        // Crisp 4-point pixel anime impact star right at the punch focal point (early frames)
        if (p < 0.45) {
          const starU = 1 - p / 0.45;
          const sx = Math.round(thrust + 6 * scale);
          const sy = Math.round(swingSign * 1.5 * scale);
          const arm = Math.max(2, Math.round(5.5 * scale * starU));
          ctx.fillStyle = isLight ? ramp[3] : ramp[5];
          ctx.fillRect(sx - arm, sy, arm * 2 + 1, 1);
          ctx.fillRect(sx, sy - arm, 1, arm * 2 + 1);
          if (!isLight) {
            ctx.fillStyle = ramp[3];
            ctx.fillRect(sx - 1, sy - 1, 3, 3);
            ctx.fillStyle = ramp[5];
            ctx.fillRect(sx, sy, 1, 1);
          }
        }
      } else {
        // --- COMBO 3 (FINISHER): Bold Sweeping Golden-White Uppercut Crescent + Radial Sparks ---
        const arcR = (13.5 + p * 6.5) * scale;
        const arcSpan = 2.05;
        const maxThick = Math.max(3, 5.2 * scale * (0.4 + 0.6 * fade));
        const headAng = -arcSpan * 0.48 + p * arcSpan * 1.05;
        const tailAng = Math.max(-arcSpan * 0.55, headAng - arcSpan * (0.78 * fade + 0.22));
        const steps = 42;

        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const a = tailAng + (headAng - tailAng) * u;
          const localThick = maxThick * Math.sin(u * Math.PI * 0.88 + 0.12);
          const halfT = Math.max(0.8, localThick * 0.5);

          for (let rOff = -Math.ceil(halfT) - 1; rOff <= Math.ceil(halfT) + 1; rOff++) {
            const rr = arcR + rOff;
            const px = Math.round(Math.cos(a) * rr);
            const py = Math.round(Math.sin(a) * rr);
            const edge = Math.abs(rOff) / Math.max(0.6, halfT);
            if (edge > 1.0) {
              if (!bayerPass(px, py, fade * u * 0.55)) continue;
            } else if (u < 0.28) {
              if (!bayerPass(px, py, (u / 0.28) * fade)) continue;
            } else if (p > 0.72 && !bayerPass(px, py, fade * 3.0)) {
              continue;
            }
            const col = isLight
              ? edge < 0.5 ? ramp[4] : ramp[2]
              : edge < 0.34 && u > 0.35
              ? ramp[5]
              : edge < 0.72
              ? ramp[3]
              : edge <= 1.0
              ? ramp[2]
              : ramp[1];
            ctx.fillStyle = col;
            ctx.fillRect(px, py, 1, 1);
          }
        }

        // 6 crisp forward-bursting radial sparks
        for (let k = 0; k < 6; k++) {
          const sa = (pfxRand(seed + k * 3.7) - 0.5) * 1.5;
          const dist = (10 + p * 18 + pfxRand(seed + k * 7.1) * 4) * scale;
          const sLen = Math.max(2, Math.round(5.5 * scale * fade));
          for (let j = 0; j < sLen; j++) {
            const px = Math.round(Math.cos(sa) * (dist + j));
            const py = Math.round(Math.sin(sa) * (dist + j));
            if (bayerPass(px, py, fade * 0.95)) {
              ctx.fillStyle = isLight ? ramp[3] : j >= sLen - 2 ? ramp[5] : ramp[3];
              ctx.fillRect(px, py, 1, 1);
            }
          }
        }
      }

      ctx.restore();
    };

    drawTo(this.colorCtx, false);
    drawTo(this.lightCtx, true);
  }

  /**
   * Mob Claw Slash VFX (Dual-Buffer + Bayer 4x4):
   * 3 parallel curved razor claw marks tearing through the air toward the target.
   */
  public drawClawSlash(
    screenX: number,
    screenY: number,
    dirX: number,
    dirY: number,
    prog: number,
    ramp: readonly string[],
    scale = 1
  ) {
    const p = Math.max(0, Math.min(1, prog));
    const fade = 1 - p;
    if (fade <= 0.05) return;

    const cx = screenX / this.pixelSize;
    const cy = screenY / this.pixelSize;
    const ang = Math.atan2(dirY, dirX);

    const drawTo = (ctx: CanvasRenderingContext2D, isLight: boolean) => {
      ctx.save();
      ctx.translate(Math.round(cx), Math.round(cy));
      ctx.rotate(ang);

      const offsets = [-4.2 * scale, 0, 4.2 * scale];
      const arcR = (10 + p * 4.5) * scale;
      const headA = -0.85 + Math.min(1, p * 1.45) * 1.7;
      const tailA = Math.max(-0.92, headA - 1.15 * fade - 0.18);

      for (let c = 0; c < 3; c++) {
        const yOff = offsets[c];
        const rLocal = arcR + (c === 1 ? 2.2 * scale : 0);
        const steps = 24;
        for (let i = 0; i <= steps; i++) {
          const u = i / steps;
          const a = tailA + (headA - tailA) * u;
          const px = Math.round(Math.cos(a) * rLocal);
          const py = Math.round(Math.sin(a) * rLocal + yOff);
          if (u < 0.35 && !bayerPass(px, py, (u / 0.35) * fade)) continue;
          if (p > 0.65 && !bayerPass(px, py, fade * 2.8)) continue;

          const col = isLight
            ? u > 0.55 ? ramp[3] : ramp[2]
            : u > 0.72 ? ramp[5] : u > 0.38 ? ramp[3] : ramp[2];
          ctx.fillStyle = col;
          ctx.fillRect(px, py, 1, 1);
          if (c === 1 && u > 0.4 && u < 0.9) {
            ctx.fillStyle = isLight ? ramp[2] : ramp[1];
            ctx.fillRect(px - 1, py, 1, 1);
          }
        }
      }

      ctx.restore();
    };

    drawTo(this.colorCtx, false);
    drawTo(this.lightCtx, true);
  }

  /**
   * Player Hit / Guard Impact VFX (Dual-Buffer + Bayer 4x4):
   * - Unguarded hit: Sharp crimson-white 4-point impact cross-star + 6 outward hit sparks
   * - Guarded (Q): Curved cyan-white Ki shield deflection arc + 6 blue-white bounce sparks
   */
  public drawPlayerHitImpact(
    screenX: number,
    screenY: number,
    prog: number,
    guarded: boolean,
    seed: number,
    scale = 1
  ) {
    const p = Math.max(0, Math.min(1, prog));
    const fade = 1 - p;
    if (fade <= 0.05) return;

    const cx = screenX / this.pixelSize;
    const cy = screenY / this.pixelSize;
    const ramp = guarded ? KI_RAMPS.kame : KI_RAMPS.clawRed;

    if (guarded) {
      // Crisp cyan-white Ki guard shield ring deflecting the blow
      const r = (7 + p * 6) * scale;
      const segs = 28;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2;
        const px = Math.round(cx + Math.cos(a) * r);
        const py = Math.round(cy + Math.sin(a) * r * 1.15);
        if (!bayerPass(px, py, fade * 0.95)) continue;
        this.colorCtx.fillStyle = i % 3 === 0 ? ramp[5] : ramp[3];
        this.colorCtx.fillRect(px, py, 1, 1);
        this.lightCtx.fillStyle = ramp[2];
        this.lightCtx.fillRect(px, py, 1, 1);
      }
    } else if (p < 0.52) {
      // Crisp 4-point anime hit cross-star on impact
      const u = 1 - p / 0.52;
      const arm = Math.max(2, Math.round(7.5 * scale * u));
      const diag = Math.max(1, Math.round(4.5 * scale * u));
      const ix = Math.round(cx);
      const iy = Math.round(cy);
      this.colorCtx.fillStyle = ramp[2];
      this.colorCtx.fillRect(ix - arm, iy - 1, arm * 2 + 1, 3);
      this.colorCtx.fillRect(ix - 1, iy - arm, 3, arm * 2 + 1);
      this.colorCtx.fillStyle = ramp[5];
      this.colorCtx.fillRect(ix - arm + 1, iy, Math.max(1, (arm - 1) * 2 + 1), 1);
      this.colorCtx.fillRect(ix, iy - arm + 1, 1, Math.max(1, (arm - 1) * 2 + 1));
      for (let d = -diag; d <= diag; d++) {
        this.colorCtx.fillStyle = ramp[3];
        this.colorCtx.fillRect(ix + d, iy + d, 1, 1);
        this.colorCtx.fillRect(ix + d, iy - d, 1, 1);
      }
      pxDisc(this.lightCtx, cx, cy, (5 + p * 4) * scale, ramp[2], 0.45 * u);
    }

    // 6 sharp outward-flying hit/deflection sparks
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + pfxRand(seed + k * 3.7) * 0.6;
      const dist = (3 + p * 14) * scale;
      const len = Math.max(2, Math.round(4 * scale * fade));
      for (let j = 0; j < len; j++) {
        const px = Math.round(cx + Math.cos(a) * (dist + j));
        const py = Math.round(cy + Math.sin(a) * (dist + j));
        if (bayerPass(px, py, fade * 0.95)) {
          this.colorCtx.fillStyle = j >= len - 1 ? ramp[5] : ramp[3];
          this.colorCtx.fillRect(px, py, 1, 1);
          this.lightCtx.fillStyle = ramp[2];
          this.lightCtx.fillRect(px, py, 1, 1);
        }
      }
    }
  }

  /** Dramatic Saiyan-Online style tall spiky pixel-art transformation aura:
   *  - Kaioken / SSJ / SSG: tall jagged rising flame tongues (2x height) + inner core + crackling arcs
   *  - Ultra Instinct: ethereal silver-cyan heat-haze + twinkling star motes + radial ground speed-lines
   */
  public drawTransformAura(
    screenX: number,
    screenY: number,
    form: 'kaioken' | 'ssj' | 'ssg' | 'ui',
    nowSec: number,
    power = 1.0,
    scale = 1.0
  ) {
    const gx = Math.round(screenX / this.pixelSize);
    const gy = Math.round(screenY / this.pixelSize);
    const ramp =
      form === 'kaioken' ? KI_RAMPS.kaioken :
      form === 'ssj' ? KI_RAMPS.auraGold :
      form === 'ssg' ? KI_RAMPS.ssg :
      KI_RAMPS.ui;
    const isUI = form === 'ui';
    const pulse = 0.92 + Math.sin(nowSec * 14) * 0.08;

    // 1) Radiant ground pool + shockwave ring under boots
    const rx = Math.round((isUI ? 22 : 18) * scale * pulse);
    const ry = Math.round((isUI ? 7 : 6) * scale * pulse);
    for (let dy = -ry; dy <= ry; dy++) {
      for (let dx = -rx; dx <= rx; dx++) {
        const nd = Math.hypot(dx / Math.max(1, rx), dy / Math.max(1, ry));
        if (nd <= 1.0) {
          const px = gx + dx;
          const py = gy + dy;
          if (nd > 0.72 && bayerPass(px, py, (1 - nd) * 2.8)) {
            this.colorCtx.fillStyle = ramp[3];
            this.colorCtx.fillRect(px, py, 1, 1);
          } else if (nd <= 0.72 && bayerPass(px, py, (1 - nd) * 0.65)) {
            this.lightCtx.fillStyle = ramp[2];
            this.lightCtx.fillRect(px, py, 1, 1);
          }
        }
      }
    }

    // 2) Ultra Instinct: crisp radial silver-white shockwave rays shooting along the floor
    if (isUI) {
      const rayCount = 10;
      for (let i = 0; i < rayCount; i++) {
        const ang = (i / rayCount) * Math.PI * 2 + Math.sin(nowSec * 3 + i) * 0.06;
        const len = (14 + ((nowSec * 28 + i * 7) % 14)) * scale;
        const steps = Math.max(4, Math.round(len));
        for (let t = 4; t <= steps; t++) {
          const px = Math.round(gx + Math.cos(ang) * t);
          const py = Math.round(gy + Math.sin(ang) * t * 0.36);
          const fade = 1 - t / steps;
          if (bayerPass(px, py, fade * 0.92)) {
            this.colorCtx.fillStyle = fade > 0.55 ? ramp[5] : ramp[2];
            this.colorCtx.fillRect(px, py, 1, 1);
            this.lightCtx.fillStyle = ramp[1];
            this.lightCtx.fillRect(px, py, 1, 1);
          }
        }
      }
    }

    // 3) Tall jagged rising flame tongues (9 layered tongues: wide outer -> tall center spire -> bright inner core)
    const tongues = isUI ? 7 : 9;
    const baseH = (isUI ? 42 : form === 'ssg' ? 56 : 52) * scale * power;
    for (let i = 0; i < tongues; i++) {
      const u = tongues > 1 ? i / (tongues - 1) - 0.5 : 0; // -0.5 .. +0.5
      const centerWeight = 1 - Math.abs(u) * 1.55;
      const sway = Math.sin(nowSec * (11 + (i % 3) * 2.5) + i * 1.9) * (isUI ? 2.6 : 2.1) * scale;
      const flick = 0.82 + 0.32 * Math.sin(nowSec * (15 + i * 1.7) + i * 2.7);
      const tH = Math.max(12, Math.round(baseH * (0.48 + 0.62 * Math.max(0.15, centerWeight)) * flick));
      const baseW = Math.max(3, Math.round((isUI ? 5.2 : 5.6) * scale * (0.65 + 0.45 * Math.max(0, centerWeight))));
      const tx0 = gx + u * (isUI ? 24 : 26) * scale;

      for (let y = 0; y < tH; y++) {
        const yf = y / tH; // 0 at feet -> 1 at flame tip
        const halfW = Math.max(0.6, baseW * Math.pow(1 - yf, 0.72));
        const waveX = Math.sin(yf * 6.5 - nowSec * 18 + i * 1.7) * (1.4 + yf * 2.2) * scale + sway * yf;
        const cx = tx0 + waveX;
        const py = gy - 1 - y;
        const xStart = Math.round(cx - halfW);
        const xEnd = Math.round(cx + halfW);

        for (let px = xStart; px <= xEnd; px++) {
          const edgeDist = Math.abs(px - cx) / Math.max(0.8, halfW);
          const tipFade = 1 - yf * 0.65;
          const alpha = (1 - edgeDist * 0.65) * tipFade * (isUI ? 0.72 : 0.88);
          if (!bayerPass(px, py, alpha)) continue;

          // Stepped cel-shaded flame ramp: outer rim -> vibrant mid -> bright hot core near base/center
          const col =
            edgeDist > 0.68 || yf > 0.78 ? ramp[1] :
            edgeDist > 0.36 || yf > 0.45 ? ramp[2] :
            yf > 0.22 ? ramp[4] : ramp[5];
          this.colorCtx.fillStyle = col;
          this.colorCtx.fillRect(px, py, 1, 1);
          if (bayerPass(px, py, 0.52 * tipFade)) {
            this.lightCtx.fillStyle = yf < 0.35 ? ramp[4] : ramp[2];
            this.lightCtx.fillRect(px, py, 1, 1);
          }
        }
      }
    }

    // 4) Crackling electricity (SSJ / SSG) or twinkling 4-point star motes (Ultra Instinct)
    if (isUI) {
      for (let i = 0; i < 8; i++) {
        const life = (nowSec * 1.15 + i * 0.13) % 1;
        const sx = Math.round(gx + Math.sin(i * 4.3 + nowSec * 2.4) * (11 + life * 8) * scale);
        const sy = Math.round(gy - (6 + life * 48) * scale);
        const twinkle = Math.sin(life * Math.PI);
        if (twinkle > 0.35) {
          this.colorCtx.fillStyle = ramp[5];
          this.colorCtx.fillRect(sx, sy, 1, 1);
          if (twinkle > 0.7) {
            this.colorCtx.fillStyle = ramp[3];
            this.colorCtx.fillRect(sx - 1, sy, 1, 1);
            this.colorCtx.fillRect(sx + 1, sy, 1, 1);
            this.colorCtx.fillRect(sx, sy - 1, 1, 1);
            this.colorCtx.fillRect(sx, sy + 1, 1, 1);
          }
          this.lightCtx.fillStyle = ramp[2];
          this.lightCtx.fillRect(sx, sy, 1, 1);
        }
      }
    } else if (form === 'ssj' || form === 'ssg') {
      const boltTick = Math.floor(nowSec * 16);
      for (let b = 0; b < 2; b++) {
        const bSeed = boltTick * 3.7 + b * 19.1;
        if (pfxRand(bSeed) > 0.58) continue;
        let bx = gx + (pfxRand(bSeed + 1) - 0.5) * 20 * scale;
        let by = gy - (6 + pfxRand(bSeed + 2) * 34) * scale;
        const boltCol = form === 'ssj' ? '#e0f2fe' : '#fef08a';
        for (let seg = 0; seg < 4; seg++) {
          const nx = bx + (pfxRand(bSeed + 5 + seg * 2) - 0.5) * 11 * scale;
          const ny = by - (3 + pfxRand(bSeed + 6 + seg * 2) * 7) * scale;
          const steps = Math.max(3, Math.ceil(Math.hypot(nx - bx, ny - by)));
          for (let t = 0; t <= steps; t++) {
            const px = Math.round(bx + ((nx - bx) * t) / steps);
            const py = Math.round(by + ((ny - by) * t) / steps);
            this.colorCtx.fillStyle = boltCol;
            this.colorCtx.fillRect(px, py, 1, 1);
            this.lightCtx.fillStyle = ramp[3];
            this.lightCtx.fillRect(px, py, 1, 1);
          }
          bx = nx;
          by = ny;
        }
      }
    }
  }

  /** Dramatic sky beam (UI) or jagged sky lightning (SSJ/SSG) + ground burst during transformation charge */
  public drawTransformChargeFX(
    screenX: number,
    screenY: number,
    form: 'kaioken' | 'ssj' | 'ssg' | 'ui',
    prog: number, // 0..1 during charge
    nowSec: number,
    scale = 1.0
  ) {
    const gx = Math.round(screenX / this.pixelSize);
    const gy = Math.round(screenY / this.pixelSize);
    const ramp =
      form === 'kaioken' ? KI_RAMPS.kaioken :
      form === 'ssj' ? KI_RAMPS.auraGold :
      form === 'ssg' ? KI_RAMPS.ssg :
      KI_RAMPS.ui;

    if (form === 'ui') {
      // Iconic vertical silver-white sky light pillar dropping straight onto Goku!
      const beamW = Math.max(2, Math.round((2.5 + Math.sin(prog * Math.PI) * 5.5) * scale));
      for (let py = 0; py <= gy; py++) {
        const wob = Math.sin(py * 0.25 - nowSec * 24) * 0.7;
        const cx = Math.round(gx + wob);
        this.colorCtx.fillStyle = ramp[2];
        this.colorCtx.fillRect(cx - beamW, py, beamW * 2 + 1, 1);
        const innerW = Math.max(1, Math.floor(beamW * 0.55));
        this.colorCtx.fillStyle = ramp[5];
        this.colorCtx.fillRect(cx - innerW, py, innerW * 2 + 1, 1);
        if ((py & 1) === 0) {
          this.lightCtx.fillStyle = ramp[3];
          this.lightCtx.fillRect(cx - beamW - 2, py, beamW * 2 + 5, 1);
        }
      }
      pxDisc(this.colorCtx, gx, gy, (8 + prog * 6) * scale, ramp[5], 0.85);
      pxDisc(this.lightCtx, gx, gy, (13 + prog * 8) * scale, ramp[2], 0.6);
    } else if ((form === 'ssj' || form === 'ssg') && prog > 0.32 && prog < 0.94) {
      // Jagged dramatic lightning bolt striking down from top of screen onto Goku!
      const tick = Math.floor(nowSec * 14);
      if (tick % 2 === 0) {
        let bx = gx + (pfxRand(tick * 5.1) - 0.5) * 32 * scale;
        let by = 0;
        const segs = 10;
        for (let s = 1; s <= segs; s++) {
          const frac = s / segs;
          const nx = s === segs ? gx : gx + (bx - gx) * (1 - frac * 0.6) + (pfxRand(tick * 7.3 + s * 3.1) - 0.5) * 18 * scale;
          const ny = Math.round(gy * frac);
          const steps = Math.max(4, Math.ceil(Math.hypot(nx - bx, ny - by)));
          for (let t = 0; t <= steps; t++) {
            const px = Math.round(bx + ((nx - bx) * t) / steps);
            const py = Math.round(by + ((ny - by) * t) / steps);
            this.colorCtx.fillStyle = ramp[3];
            this.colorCtx.fillRect(px - 1, py, 3, 1);
            this.colorCtx.fillStyle = '#ffffff';
            this.colorCtx.fillRect(px, py, 1, 1);
            this.lightCtx.fillStyle = ramp[2];
            this.lightCtx.fillRect(px - 2, py, 5, 1);
          }
          bx = nx;
          by = ny;
        }
      }
    }

    // Expanding ground shockwave pulse ring during charge
    const ringCycle = (prog * 2.4) % 1;
    const rr = (6 + ringCycle * 32) * scale;
    const steps = Math.max(20, Math.round(rr * 4));
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const px = Math.round(gx + Math.cos(a) * rr);
      const py = Math.round(gy + Math.sin(a) * rr * 0.38);
      if (bayerPass(px, py, (1 - ringCycle) * 0.95)) {
        this.colorCtx.fillStyle = ringCycle < 0.4 ? ramp[5] : ramp[3];
        this.colorCtx.fillRect(px, py, 1, 1);
        this.lightCtx.fillStyle = ramp[2];
        this.lightCtx.fillRect(px, py, 1, 1);
      }
    }
  }

  /** Blazing flame / ethereal silver mist puff trailing behind a running transformed Saiyan */
  public drawAuraTrailPuff(
    screenX: number,
    screenY: number,
    form: 'kaioken' | 'ssj' | 'ssg' | 'ui',
    lifeFrac: number, // 1 fresh -> 0 faded
    seed: number,
    scale = 1.0
  ) {
    const gx = Math.round(screenX / this.pixelSize);
    const gy = Math.round(screenY / this.pixelSize);
    const ramp =
      form === 'kaioken' ? KI_RAMPS.kaioken :
      form === 'ssj' ? KI_RAMPS.auraGold :
      form === 'ssg' ? KI_RAMPS.ssg :
      KI_RAMPS.ui;
    const h = Math.max(4, Math.round((8 + lifeFrac * 18) * scale));
    const w = Math.max(2, Math.round((3 + lifeFrac * 4.5) * scale));
    for (let y = 0; y < h; y++) {
      const yf = y / h;
      const hw = Math.max(0.5, w * (1 - yf * 0.8));
      const wx = Math.sin(yf * 5 + seed) * 1.6;
      const py = gy - y;
      for (let dx = -Math.ceil(hw); dx <= Math.ceil(hw); dx++) {
        const px = Math.round(gx + wx + dx);
        const alpha = lifeFrac * (1 - yf * 0.65) * (form === 'ui' ? 0.62 : 0.82);
        if (!bayerPass(px, py, alpha)) continue;
        this.colorCtx.fillStyle = yf > 0.65 ? ramp[1] : yf > 0.3 ? ramp[2] : ramp[4];
        this.colorCtx.fillRect(px, py, 1, 1);
        if (bayerPass(px, py, lifeFrac * 0.45)) {
          this.lightCtx.fillStyle = ramp[2];
          this.lightCtx.fillRect(px, py, 1, 1);
        }
      }
    }
  }

  public composite(targetCtx: CanvasRenderingContext2D) {
    targetCtx.save();
    targetCtx.imageSmoothingEnabled = false;
    targetCtx.drawImage(this.colorCv, 0, 0, targetCtx.canvas.width, targetCtx.canvas.height);
    targetCtx.globalCompositeOperation = 'lighter';
    targetCtx.globalAlpha = 0.45;
    targetCtx.drawImage(this.lightCv, 0, 0, targetCtx.canvas.width, targetCtx.canvas.height);
    targetCtx.restore();
  }
}
