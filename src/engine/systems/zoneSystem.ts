import {
  EARTH_ROADS,
  EARTH_ZONE_LAYOUTS,
  type CustomZoneLayout,
  type CustomZoneNpc,
  type CustomZoneProp,
  type EarthLandShape,
  type ZoneRect,
} from '../../data/earthZoneLayouts';
import {
  EARTH_MAINLAND_BIOMES,
  EARTH_MAINLAND_POLYGON,
  EARTH_WORLD_BOUNDS,
} from '../../data/earthWorldBlueprint';
import type { MobEntity } from '../worldTypes';
import { getBlackSilhouette, type MobSpriteKind } from '../worldAssets';

/**
 * Thế Giới Mở Trái Đất (Đợt 1) — Renderer & vật lý chung một hệ toạ độ.
 * Module tách riêng khỏi world2d.ts: cache ảnh lazy-load, đại dương động, vẽ đất liền/đảo vẽ tay
 * có viewport culling, đường đất nối khu, kiểm tra vùng đất `isPointOnEarthLand`, kẹt mượt ở bờ biển
 * khi đi bộ, gợi ý bay vượt biển, props chuẩn tỉ lệ + Y-sort + mờ khi khuất sau mái/tán, NPC, quái.
 */

export interface ZoneCamera {
  x: number;
  z: number;
  pxPerUnit: number;
}

export interface ZonePropDrawOpts {
  playerX?: number;
  playerZ?: number;
  flying?: boolean;
}

// =====================================================================================
// CACHE ẢNH LAZY-LOAD (ảnh chưa có trên đĩa → fallback gọn đẹp, không crash)
// =====================================================================================

const zoneImageCache = new Map<string, HTMLImageElement>();

export function getZoneImage(src: string): HTMLImageElement {
  let img = zoneImageCache.get(src);
  if (!img) {
    img = new Image();
    img.src = src;
    zoneImageCache.set(src, img);
  }
  return img;
}

function isImgReady(img: HTMLImageElement): boolean {
  return img.complete && img.naturalWidth > 0;
}

/** Đổi toạ độ world → pixel màn hình (khớp công thức worldToScreen của world2d.ts) */
function toScreen(wx: number, wz: number, camera: ZoneCamera, viewW: number, viewH: number): { x: number; y: number } {
  return {
    x: viewW / 2 + (wx - camera.x) * camera.pxPerUnit,
    y: viewH / 2 + (wz - camera.z) * camera.pxPerUnit,
  };
}

function hashString(s: string): number {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

// =====================================================================================
// VẬT LÝ THẾ GIỚI MỞ — vùng đất đi bộ / kẹt mượt bờ biển / va chạm props toàn thế giới
// =====================================================================================

function pointInPolygon(pts: { x: number; z: number }[], x: number, z: number): boolean {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const xi = pts[i].x;
    const zi = pts[i].z;
    const xj = pts[j].x;
    const zj = pts[j].z;
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

function landContains(shape: EarthLandShape, x: number, z: number, margin = 0): boolean {
  if (shape.kind === 'ellipse') {
    const rx = Math.max(0.1, shape.rx + margin);
    const rz = Math.max(0.1, shape.rz + margin);
    const nx = (x - shape.cx) / rx;
    const nz = (z - shape.cz) / rz;
    return nx * nx + nz * nz <= 1;
  }
  if (margin > 0) {
    // Nới nhẹ biên giới đa giác bằng cách kiểm tra các điểm lân cận
    if (pointInPolygon(shape.points, x, z)) return true;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      if (pointInPolygon(shape.points, x + Math.cos(a) * margin, z + Math.sin(a) * margin)) return true;
    }
    return false;
  }
  return pointInPolygon(shape.points, x, z);
}

/** Điểm (x, z) có nằm trên vùng đất đi bộ được của thế giới mở Trái Đất không (gồm 10 ô Đại Lục liền khối + 3 đảo rời) */
export function isPointOnEarthLand(x: number, z: number, margin = 0): boolean {
  if (
    x >= EARTH_WORLD_BOUNDS.minX - margin &&
    x <= EARTH_WORLD_BOUNDS.maxX + margin &&
    z >= EARTH_WORLD_BOUNDS.minZ - margin &&
    z <= EARTH_WORLD_BOUNDS.maxZ + margin &&
    pointInPolygon(EARTH_MAINLAND_POLYGON, x, z)
  ) {
    return true;
  }
  for (const id in EARTH_ZONE_LAYOUTS) {
    if (landContains(EARTH_ZONE_LAYOUTS[id].landShape, x, z, margin)) return true;
  }
  return false;
}

/** Điểm (x, z) có nằm trong vách đá / bậc địa hình chặn đi bộ không (bay [F] bỏ qua kiểm tra này) */
export function isPointInEarthCliff(x: number, z: number, margin = 0): boolean {
  for (const id in EARTH_ZONE_LAYOUTS) {
    const layout = EARTH_ZONE_LAYOUTS[id];
    const cliffs = layout.cliffPolys;
    if (!cliffs || cliffs.length === 0) continue;
    const b = layout.bounds;
    if (x < b.minX - margin || x > b.maxX + margin || z < b.minZ - margin || z > b.maxZ + margin) continue;
    for (let c = 0; c < cliffs.length; c++) {
      const poly = cliffs[c];
      if (pointInPolygon(poly, x, z)) return true;
      if (margin > 0) {
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          if (pointInPolygon(poly, x + Math.cos(a) * margin, z + Math.sin(a) * margin)) return true;
        }
      }
    }
  }
  return false;
}

/** Đẩy điểm (x, z) trượt mượt ra ngoài đa giác vách đá theo cạnh gần nhất */
function pushOutOfPolygon(
  x: number,
  z: number,
  pts: { x: number; z: number }[],
  radius: number
): { x: number; z: number } {
  const n = pts.length;
  if (n < 3) return { x, z };
  let bestD2 = Infinity;
  let bestQx = x;
  let bestQz = z;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const ax = pts[j].x;
    const az = pts[j].z;
    const bx = pts[i].x;
    const bz = pts[i].z;
    const abx = bx - ax;
    const abz = bz - az;
    const ab2 = abx * abx + abz * abz;
    const t = ab2 > 1e-8 ? Math.max(0, Math.min(1, ((x - ax) * abx + (z - az) * abz) / ab2)) : 0;
    const qx = ax + abx * t;
    const qz = az + abz * t;
    const dx = x - qx;
    const dz = z - qz;
    const d2 = dx * dx + dz * dz;
    if (d2 < bestD2) {
      bestD2 = d2;
      bestQx = qx;
      bestQz = qz;
    }
  }
  const inside = pointInPolygon(pts, x, z);
  const r2 = radius * radius;
  if (!inside && bestD2 >= r2) return { x, z };
  const d = Math.sqrt(bestD2);
  if (inside) {
    // Điểm ở trong vách đá → đẩy thẳng qua cạnh gần nhất ra ngoài thêm radius
    const nx = d > 1e-4 ? (bestQx - x) / d : 0;
    const nz = d > 1e-4 ? (bestQz - z) / d : 1;
    return { x: bestQx + nx * radius, z: bestQz + nz * radius };
  }
  // Điểm ở sát ngoài cạnh (d < radius) → đẩy lùi ra đủ radius để trượt mượt dọc vách
  const nx = d > 1e-4 ? (x - bestQx) / d : 0;
  const nz = d > 1e-4 ? (z - bestQz) / d : 1;
  return { x: bestQx + nx * radius, z: bestQz + nz * radius };
}

/** Khu vực Thế Giới Mở gần nhất: nếu đứng trên đất thuộc khu nào → khu đó, đang bay ngoài biển → khu gần tâm nhất */
export function getEarthZoneAt(x: number, z: number): string {
  let nearest = 'kame_island';
  let bestD = Infinity;
  for (const id in EARTH_ZONE_LAYOUTS) {
    const l = EARTH_ZONE_LAYOUTS[id];
    if (landContains(l.landShape, x, z)) return id;
    const d = Math.hypot(x - l.center.x, z - l.center.z);
    if (d < bestD) {
      bestD = d;
      nearest = id;
    }
  }
  return nearest;
}

/**
 * Đi bộ trong thế giới mở: không cho bước xuống biển hoặc xuyên qua vách đá (kẹt mượt & trượt dọc bờ/vách).
 * Khi đang bay ([F]), world2d.ts bỏ qua hàm này để bay tự do vượt biển và vượt vách đá.
 */
export function clampEarthWalkPosition(
  prevX: number,
  prevZ: number,
  nextX: number,
  nextZ: number
): { x: number; z: number } {
  const canWalk = (wx: number, wz: number) =>
    isPointOnEarthLand(wx, wz) && !isPointInEarthCliff(wx, wz);
  if (!canWalk(nextX, nextZ)) {
    if (!canWalk(prevX, prevZ)) return { x: nextX, z: nextZ };
    if (canWalk(nextX, prevZ)) return { x: nextX, z: prevZ };
    if (canWalk(prevX, nextZ)) return { x: prevX, z: nextZ };
    return { x: prevX, z: prevZ };
  }
  return { x: nextX, z: nextZ };
}

/** Va chạm props (collideR) & vách đá (cliffPolys) của TẤT CẢ các khu trong thế giới mở */
export function resolveEarthWorldCollisions(
  px: number,
  pz: number,
  playerRadius = 0.65
): { x: number; z: number } {
  let x = px;
  let z = pz;
  for (let pass = 0; pass < 2; pass++) {
    for (const id in EARTH_ZONE_LAYOUTS) {
      const layout = EARTH_ZONE_LAYOUTS[id];
      const props = layout.props;
      for (let i = 0; i < props.length; i++) {
        const prop = props[i];
        const r = prop.collideR ?? 0;
        if (r <= 0) continue;
        const dx = x - prop.x;
        const dz = z - prop.z;
        const minD = playerRadius + r;
        const d2 = dx * dx + dz * dz;
        if (d2 < minD * minD) {
          const d = Math.sqrt(d2);
          if (d > 0.0001) {
            x = prop.x + (dx / d) * minD;
            z = prop.z + (dz / d) * minD;
          } else {
            z = prop.z + minD;
          }
        }
      }
      const cliffs = layout.cliffPolys;
      if (cliffs && cliffs.length > 0) {
        const b = layout.bounds;
        if (x >= b.minX - 2 && x <= b.maxX + 2 && z >= b.minZ - 2 && z <= b.maxZ + 2) {
          for (let c = 0; c < cliffs.length; c++) {
            const pushed = pushOutOfPolygon(x, z, cliffs[c], playerRadius * 0.65);
            x = pushed.x;
            z = pushed.z;
          }
        }
      }
    }
  }
  return { x, z };
}

// =====================================================================================
// VẼ ĐẠI DƯƠNG + ĐẤT LIỀN (viewport culling)
// =====================================================================================

function boundsIntersect(a: ZoneRect, b: ZoneRect): boolean {
  return !(a.maxX < b.minX || a.minX > b.maxX || a.maxZ < b.minZ || a.minZ > b.maxZ);
}

function visibleWorldRect(camera: ZoneCamera, viewW: number, viewH: number, pad = 3): ZoneRect {
  const halfW = viewW / (2 * camera.pxPerUnit) + pad;
  const halfH = viewH / (2 * camera.pxPerUnit) + pad;
  return {
    minX: camera.x - halfW,
    maxX: camera.x + halfW,
    minZ: camera.z - halfH,
    maxZ: camera.z + halfH,
  };
}

function traceLandShape(
  ctx: CanvasRenderingContext2D,
  shape: EarthLandShape,
  camera: ZoneCamera,
  viewW: number,
  viewH: number,
  insetWorld = 0
): void {
  ctx.beginPath();
  if (shape.kind === 'ellipse') {
    const c = toScreen(shape.cx, shape.cz, camera, viewW, viewH);
    const rx = Math.max(0.2, shape.rx - insetWorld) * camera.pxPerUnit;
    const rz = Math.max(0.2, shape.rz - insetWorld) * camera.pxPerUnit;
    ctx.ellipse(c.x, c.y, rx, rz, 0, 0, Math.PI * 2);
    return;
  }
  const pts = shape.points;
  const useInset = Math.abs(insetWorld) > 0.0001;
  let cx = 0;
  let cz = 0;
  let avgR = 1;
  if (useInset) {
    for (let i = 0; i < pts.length; i++) {
      cx += pts[i].x;
      cz += pts[i].z;
    }
    cx /= pts.length;
    cz /= pts.length;
    let sum = 0;
    for (let i = 0; i < pts.length; i++) sum += Math.hypot(pts[i].x - cx, pts[i].z - cz);
    avgR = Math.max(1, sum / pts.length);
  }
  // insetWorld > 0 thu vào trong, < 0 nở ra ngoài (dùng cho băng bọt sóng trôi ngoài bờ)
  const k = useInset ? Math.min(1.6, Math.max(0.3, 1 - insetWorld / avgR)) : 1;
  for (let i = 0; i < pts.length; i++) {
    const wx = useInset ? cx + (pts[i].x - cx) * k : pts[i].x;
    const wz = useInset ? cz + (pts[i].z - cz) * k : pts[i].z;
    const p = toScreen(wx, wz, camera, viewW, viewH);
    if (i === 0) ctx.moveTo(p.x, p.y);
    else ctx.lineTo(p.x, p.y);
  }
  ctx.closePath();
}

/** Lấy danh sách điểm mẫu dọc đường bờ biển thật (bỏ qua ranh giới đất liền nối giữa 2 khu) */
function shoreSamples(shape: EarthLandShape): { x: number; z: number; nx: number; nz: number }[] {
  const out: { x: number; z: number; nx: number; nz: number }[] = [];
  if (shape.kind === 'ellipse') {
    const n = 34;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const sx = shape.cx + Math.cos(a) * shape.rx;
      const sz = shape.cz + Math.sin(a) * shape.rz;
      const nx = Math.cos(a);
      const nz = Math.sin(a);
      if (!isPointOnEarthLand(sx + nx * 2.2, sz + nz * 2.2)) {
        out.push({ x: sx, z: sz, nx, nz });
      }
    }
    return out;
  }
  const pts = shape.points;
  let cx = 0;
  let cz = 0;
  for (const p of pts) {
    cx += p.x;
    cz += p.z;
  }
  cx /= pts.length;
  cz /= pts.length;
  const step = Math.max(1, Math.floor(pts.length / 42));
  for (let i = 0; i < pts.length; i += step) {
    const p = pts[i];
    const dx = p.x - cx;
    const dz = p.z - cz;
    const dl = Math.hypot(dx, dz) || 1;
    const nx = dx / dl;
    const nz = dz / dl;
    // Bỏ qua điểm ranh đất liền (phía ngoài vẫn là đất liền của khu kế bên)
    if (!isPointOnEarthLand(p.x + nx * 2.2, p.z + nz * 2.2)) {
      out.push({ x: p.x, z: p.z, nx, nz });
    }
  }
  return out;
}

/**
 * Vẽ đường bờ chỉ trên các đoạn giáp biển thật (bỏ qua ranh giới nối đất liền giữa 2 khu như Làng Khởi Hành ↔ Thung Lũng Ven Sông).
 */
function traceOceanShoreOnly(
  ctx: CanvasRenderingContext2D,
  shape: EarthLandShape,
  camera: ZoneCamera,
  viewW: number,
  viewH: number,
  insetWorld = 0
): void {
  if (shape.kind === 'ellipse') {
    traceLandShape(ctx, shape, camera, viewW, viewH, insetWorld);
    return;
  }
  const pts = shape.points;
  const n = pts.length;
  if (n < 3) return;
  let cx = 0;
  let cz = 0;
  for (let i = 0; i < n; i++) {
    cx += pts[i].x;
    cz += pts[i].z;
  }
  cx /= n;
  cz /= n;
  let sum = 0;
  for (let i = 0; i < n; i++) sum += Math.hypot(pts[i].x - cx, pts[i].z - cz);
  const avgR = Math.max(1, sum / n);
  const k = Math.abs(insetWorld) > 0.0001 ? Math.min(1.6, Math.max(0.3, 1 - insetWorld / avgR)) : 1;

  ctx.beginPath();
  let penDown = false;
  for (let i = 0; i < n; i++) {
    const a = pts[i];
    const b = pts[(i + 1) % n];
    const mx = (a.x + b.x) * 0.5;
    const mz = (a.z + b.z) * 0.5;
    // Pháp tuyến hướng ra ngoài đa giác
    const dx = mx - cx;
    const dz = mz - cz;
    const dl = Math.hypot(dx, dz) || 1;
    const isInland = isPointOnEarthLand(mx + (dx / dl) * 2.4, mz + (dz / dl) * 2.4);
    if (isInland) {
      penDown = false;
      continue;
    }
    const ax = cx + (a.x - cx) * k;
    const az = cz + (a.z - cz) * k;
    const bx = cx + (b.x - cx) * k;
    const bz = cz + (b.z - cz) * k;
    const pa = toScreen(ax, az, camera, viewW, viewH);
    const pb = toScreen(bx, bz, camera, viewW, viewH);
    if (!penDown) {
      ctx.moveTo(pa.x, pa.y);
      penDown = true;
    }
    ctx.lineTo(pb.x, pb.y);
  }
}

/**
 * Hiệu ứng sóng biển đánh vào bờ siêu nhẹ (< 0.5ms/frame):
 * chỉ vẽ trên đoạn bờ giáp biển thật, bỏ qua ranh đất liền nối giữa 2 khu.
 */
function drawShoreFoam(
  ctx: CanvasRenderingContext2D,
  shape: EarthLandShape,
  camera: ZoneCamera,
  viewW: number,
  viewH: number,
  time: number,
  seed: number
): void {
  const s = camera.pxPerUnit / 26;
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const wave = 0.5 + 0.5 * Math.sin(time * 1.45 + i * 2.094 + seed);
    const surge = wave * wave * (3 - 2 * wave);
    const out = 0.45 + (1 - surge) * 3.8;
    const alpha = 0.08 + surge * (0.58 - i * 0.1);
    traceOceanShoreOnly(ctx, shape, camera, viewW, viewH, -out);
    if (i === 0) {
      ctx.setLineDash([]);
      ctx.strokeStyle = `rgba(240, 253, 255, ${alpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(1.2, (1.1 + surge * 3.0) * s);
    } else {
      ctx.setLineDash(i === 1 ? [14 * s, 9 * s] : [8 * s, 11 * s]);
      ctx.lineDashOffset = -(time * (6 + i * 2.5) + seed * 17) * s;
      ctx.strokeStyle = `rgba(224, 249, 255, ${alpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(1, (0.8 + surge * 2.3) * s);
    }
    ctx.stroke();
  }
  ctx.restore();
}

/** Lấp lánh nắng trên mặt nước nông sát bờ (neo theo toạ độ thế giới) */
function drawShoreGlints(
  ctx: CanvasRenderingContext2D,
  shape: EarthLandShape,
  camera: ZoneCamera,
  viewW: number,
  viewH: number,
  time: number,
  seed: number
): void {
  const s = camera.pxPerUnit / 26;
  const samples = shoreSamples(shape);
  ctx.save();
  for (let i = 0; i < samples.length; i++) {
    const smp = samples[i];
    const h = hashString(`shore-glint:${Math.round(smp.x * 10)}:${Math.round(smp.z * 10)}:${seed}`);
    if (h % 3 !== 0) continue;
    const off = 1.2 + ((h >> 3) % 100) / 100 * 2.8;
    const tw = Math.sin(time * 2.3 + (h % 89) * 0.41);
    if (tw < 0.3) continue;
    const p = toScreen(smp.x + smp.nx * off, smp.z + smp.nz * off, camera, viewW, viewH);
    if (p.x < -20 || p.x > viewW + 20 || p.y < -20 || p.y > viewH + 20) continue;
    const gw = (2.2 + ((h >> 7) % 3) * 1.3) * s;
    ctx.fillStyle = `rgba(235, 253, 255, ${(0.5 * tw).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, gw, Math.max(0.8, gw * 0.36), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function renderEarthOcean(
  ctx: CanvasRenderingContext2D,
  camera: ZoneCamera,
  viewW: number,
  viewH: number,
  time: number
): void {
  const s = camera.pxPerUnit / 26;
  // Nền đại dương: tông xanh ngọc nhiệt đới tươi sáng, thống nhất toàn thế giới
  ctx.fillStyle = '#16a3c7';
  ctx.fillRect(0, 0, viewW, viewH);

  const ocean = getZoneImage('/assets/map/tiles/ocean.png');
  const ripples = getZoneImage('/assets/map/tiles/ocean_ripples.png');

  // 1) Lớp mặt nước đại dương vẽ tay liền mạch (trôi chậm theo dòng hải lưu)
  if (isImgReady(ocean)) {
    const oceanTile = Math.max(180, Math.round(14 * camera.pxPerUnit));
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const driftX = (time * 4.2 * s) % oceanTile;
    const driftY = (time * 2.1 * s) % oceanTile;
    const ox = (((viewW / 2 - camera.x * camera.pxPerUnit - driftX) % oceanTile) + oceanTile) % oceanTile;
    const oy = (((viewH / 2 - camera.z * camera.pxPerUnit - driftY) % oceanTile) + oceanTile) % oceanTile;
    ctx.globalAlpha = 0.94;
    for (let y = oy - oceanTile; y < viewH + oceanTile; y += oceanTile) {
      for (let x = ox - oceanTile; x < viewW + oceanTile; x += oceanTile) {
        ctx.drawImage(ocean, Math.floor(x), Math.floor(y), oceanTile + 1, oceanTile + 1);
      }
    }
    ctx.restore();
  }

  // 2) Lớp vân sóng & ánh nắng lấp lánh (ocean_ripples.png) 2 tầng trôi chéo ngược chiều + thở sáng mượt
  if (isImgReady(ripples)) {
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.globalCompositeOperation = 'screen';

    const layers: { tileW: number; vx: number; vy: number; oxWorld: number; ozWorld: number; alpha: number }[] = [
      {
        tileW: Math.max(200, Math.round(15.5 * camera.pxPerUnit)),
        vx: -5.8,
        vy: 3.4,
        oxWorld: 3.7,
        ozWorld: 2.1,
        alpha: 0.2 + 0.1 * Math.sin(time * 0.85),
      },
      {
        tileW: Math.max(230, Math.round(19.0 * camera.pxPerUnit)),
        vx: 3.6,
        vy: -2.4,
        oxWorld: -5.2,
        ozWorld: 4.3,
        alpha: 0.13 + 0.08 * Math.cos(time * 0.65 + 1.4),
      },
    ];

    for (const ly of layers) {
      const tw = ly.tileW;
      const dx = ((time * ly.vx * s) % tw + tw) % tw;
      const dy = ((time * ly.vy * s) % tw + tw) % tw;
      const ox = (((viewW / 2 - (camera.x + ly.oxWorld) * camera.pxPerUnit - dx) % tw) + tw) % tw;
      const oy = (((viewH / 2 - (camera.z + ly.ozWorld) * camera.pxPerUnit - dy) % tw) + tw) % tw;
      ctx.globalAlpha = ly.alpha;
      for (let y = oy - tw; y < viewH + tw; y += tw) {
        for (let x = ox - tw; x < viewW + tw; x += tw) {
          ctx.drawImage(ripples, Math.floor(x), Math.floor(y), tw + 1, tw + 1);
        }
      }
    }
    ctx.restore();
  }

  // 3) Điểm lấp lánh nắng nhẹ trên mặt nước (neo theo toạ độ thế giới → trôi theo camera)
  ctx.save();
  const vis = visibleWorldRect(camera, viewW, viewH, 6);
  const cell = 7;
  for (let gz = Math.floor(vis.minZ / cell) * cell; gz <= vis.maxZ; gz += cell) {
    for (let gx = Math.floor(vis.minX / cell) * cell; gx <= vis.maxX; gx += cell) {
      const h = hashString(`sea-glint:${Math.round(gx / cell)}:${Math.round(gz / cell)}`);
      if (h % 4 !== 0) continue;
      const tw = 0.5 + 0.5 * Math.sin(time * 1.9 + (h % 97) * 0.37);
      if (tw < 0.6) continue;
      const p = toScreen(
        gx + ((h >> 4) % 100) / 100 * cell,
        gz + ((h >> 11) % 100) / 100 * cell,
        camera,
        viewW,
        viewH
      );
      const gw = (2.4 + (h % 3) * 1.2) * s;
      ctx.fillStyle = `rgba(240,253,255,${(0.32 * tw).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, gw, Math.max(0.9, gw * 0.35), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** 3 đảo rời ngoài biển giữ nguyên ảnh `island_bg.png` vẽ tay không cần feather viền */
const ISLAND_ZONE_IDS = new Set(['kame_island', 'village_aru', 'world_tournament']);

/** Cache ảnh slot Đại Lục đã làm mờ 4 cạnh mềm (chỉ xử lý 1 lần khi tải ảnh → giữ mượt 60 FPS) */
const featheredSlotCache = new Map<string, HTMLCanvasElement>();

function getFeatheredSlotCanvas(src: string, featherPct = 0.13, insetCropPct = 0): HTMLCanvasElement | null {
  const key = `${src}|${featherPct}|${insetCropPct}`;
  const cached = featheredSlotCache.get(key);
  if (cached) return cached;
  const img = getZoneImage(src);
  if (!isImgReady(img)) return null;
  const maxDim = 768;
  const cropX = Math.round(img.naturalWidth * insetCropPct);
  const cropY = Math.round(img.naturalHeight * insetCropPct);
  const srcW = Math.max(2, img.naturalWidth - cropX * 2);
  const srcH = Math.max(2, img.naturalHeight - cropY * 2);
  const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
  const w = Math.max(2, Math.round(srcW * scale));
  const h = Math.max(2, Math.round(srcH * scale));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  if (!g) return null;

  g.imageSmoothingEnabled = true;
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, cropX, cropY, srcW, srcH, 0, 0, w, h);

  // Làm mờ mượt 4 cạnh (destination-in theo ngang + dọc) để hòa tan hoàn toàn vào nền sinh thái bên dưới
  g.globalCompositeOperation = 'destination-in';
  const f = Math.max(0.04, Math.min(0.24, featherPct));

  const hx = g.createLinearGradient(0, 0, w, 0);
  hx.addColorStop(0, 'rgba(0,0,0,0)');
  hx.addColorStop(f, 'rgba(0,0,0,1)');
  hx.addColorStop(1 - f, 'rgba(0,0,0,1)');
  hx.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = hx;
  g.fillRect(0, 0, w, h);

  const vy = g.createLinearGradient(0, 0, 0, h);
  vy.addColorStop(0, 'rgba(0,0,0,0)');
  vy.addColorStop(f, 'rgba(0,0,0,1)');
  vy.addColorStop(1 - f, 'rgba(0,0,0,1)');
  vy.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = vy;
  g.fillRect(0, 0, w, h);

  // Riêng slot04_karin.png: làm mờ trong suốt mềm góc cỏ trống Đông-Nam để lộ trọn khúc nối vào đường Tây-Bắc của slot05_dragon_cave
  if (src.includes('slot04_karin')) {
    g.globalCompositeOperation = 'destination-out';
    const cg = g.createRadialGradient(w * 0.84, h * 0.85, w * 0.06, w * 0.84, h * 0.85, w * 0.38);
    cg.addColorStop(0, 'rgba(0,0,0,1)');
    cg.addColorStop(0.58, 'rgba(0,0,0,0.92)');
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = cg;
    g.fillRect(0, 0, w, h);
  }

  featheredSlotCache.set(key, c);
  return c;
}

function drawZoneLand(
  ctx: CanvasRenderingContext2D,
  layout: CustomZoneLayout,
  camera: ZoneCamera,
  viewW: number,
  viewH: number,
  time: number
): void {
  if (!layout.groundSrc) return;
  const isIsland = ISLAND_ZONE_IDS.has(layout.zoneId);
  const shape = layout.landShape;

  if (layout.groundMode === 'image') {
    const c = toScreen(layout.center.x, layout.center.z, camera, viewW, viewH);
    const iw = (layout.imageSize?.w ?? 54) * camera.pxPerUnit;
    const ih = (layout.imageSize?.h ?? 30.4) * camera.pxPerUnit;
    const seed = layout.center.x * 0.11 + layout.center.z * 0.17;
    ctx.save();
    if (isIsland) {
      // 3 đảo rời: vẽ quầng nước nông + island_bg.png nguyên gốc + sóng bọt quanh bờ đảo
      traceOceanShoreOnly(ctx, shape, camera, viewW, viewH, -1.6);
      ctx.strokeStyle = 'rgba(110, 226, 232, 0.30)';
      ctx.lineWidth = 5.0 * camera.pxPerUnit;
      ctx.stroke();
      traceOceanShoreOnly(ctx, shape, camera, viewW, viewH, -0.4);
      ctx.strokeStyle = 'rgba(140, 240, 236, 0.34)';
      ctx.lineWidth = 2.0 * camera.pxPerUnit;
      ctx.stroke();
      const halo = ctx.createRadialGradient(c.x, c.y, Math.min(iw, ih) * 0.34, c.x, c.y, Math.max(iw, ih) * 0.64);
      halo.addColorStop(0, 'rgba(120, 232, 232, 0.30)');
      halo.addColorStop(0.7, 'rgba(120, 232, 232, 0.14)');
      halo.addColorStop(1, 'rgba(120, 232, 232, 0)');
      ctx.fillStyle = halo;
      ctx.fillRect(0, 0, viewW, viewH);
      const img = getZoneImage(layout.groundSrc);
      if (isImgReady(img)) {
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, c.x - iw / 2, c.y - ih / 2, iw, ih);
      } else {
        traceLandShape(ctx, shape, camera, viewW, viewH);
        ctx.fillStyle = '#ecd8a2';
        ctx.fill();
        ctx.save();
        traceLandShape(ctx, shape, camera, viewW, viewH, 1.6);
        ctx.clip();
        ctx.fillStyle = layout.fallbackColor;
        ctx.fillRect(0, 0, viewW, viewH);
        ctx.restore();
      }
      drawShoreGlints(ctx, shape, camera, viewW, viewH, time, seed);
      drawShoreFoam(ctx, shape, camera, viewW, viewH, time, seed);
    } else {
      // 10 ô Đại Lục: vẽ ảnh vẽ tay slot01..slot10 đã feather mờ 8% ở rìa ngoài (giữ đúng kích thước gốc 1.00× để không đè lấn ô kế bên!)
      const feathered = getFeatheredSlotCanvas(layout.groundSrc, 0.08);
      if (feathered) {
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(feathered, c.x - iw / 2, c.y - ih / 2, iw, ih);
      }
    }
    ctx.restore();
    return;
  }

  // --- Đảo / bán đảo đa giác hữu cơ: chuyển tầng nước nông mượt → cát tự nhiên → đất cỏ hòa viền mềm → sóng vỗ bờ ---
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // 1) Dải nước nông xanh ngọc 4 tầng tan dần mượt mà ra đại dương (không bị thành 1 vạch cứng)
  traceLandShape(ctx, shape, camera, viewW, viewH);
  ctx.strokeStyle = 'rgba(84, 214, 224, 0.11)';
  ctx.lineWidth = 10.5 * camera.pxPerUnit;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(104, 226, 232, 0.15)';
  ctx.lineWidth = 6.2 * camera.pxPerUnit;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(138, 238, 234, 0.22)';
  ctx.lineWidth = 3.2 * camera.pxPerUnit;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(210, 236, 198, 0.28)';
  ctx.lineWidth = 1.4 * camera.pxPerUnit;
  ctx.stroke();

  // 2) Vùng đất chính: nền cát ấm tự nhiên
  traceLandShape(ctx, shape, camera, viewW, viewH);
  ctx.fillStyle = '#e4cf98';
  ctx.fill();

  // 3) Lát ground.png mượt (imageSmoothingQuality = 'high') kéo sát ra gần bờ hơn để bãi cát tự nhiên, không bị dải nhựa dày
  ctx.save();
  traceLandShape(ctx, shape, camera, viewW, viewH, 1.05);
  ctx.clip();
  const img = getZoneImage(layout.groundSrc);
  const b = layout.bounds;
  if (isImgReady(img)) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    const tileWorld = 8.5;
    const tilePx = Math.max(128, Math.round(tileWorld * camera.pxPerUnit));
    for (let wz = Math.floor((b.minZ - 1) / tileWorld) * tileWorld; wz <= b.maxZ + 1; wz += tileWorld) {
      for (let wx = Math.floor((b.minX - 1) / tileWorld) * tileWorld; wx <= b.maxX + 1; wx += tileWorld) {
        const p = toScreen(wx, wz, camera, viewW, viewH);
        if (p.x > viewW || p.x < -tilePx || p.y > viewH || p.y < -tilePx) continue;
        ctx.drawImage(img, Math.floor(p.x), Math.floor(p.y), tilePx + 1, tilePx + 1);
      }
    }
  } else {
    ctx.fillStyle = layout.fallbackColor;
    ctx.fillRect(0, 0, viewW, viewH);
  }
  ctx.restore();

  // 4) Làm mềm đường chuyển tiếp giữa cỏ (ground.png) và cát vàng (khử hẳn vết cắt nhựa sắc cạnh!)
  traceLandShape(ctx, shape, camera, viewW, viewH, 1.15);
  ctx.strokeStyle = 'rgba(218, 196, 134, 0.55)';
  ctx.lineWidth = Math.max(4, 1.35 * camera.pxPerUnit);
  ctx.stroke();
  traceLandShape(ctx, shape, camera, viewW, viewH, 1.55);
  ctx.strokeStyle = 'rgba(132, 162, 78, 0.36)';
  ctx.lineWidth = Math.max(3, 0.9 * camera.pxPerUnit);
  ctx.stroke();

  // 5) Viền cát ướt dịu sát mép nước + lấp lánh nước nông + dải sóng vỗ bờ 4 khung liền mạch
  traceLandShape(ctx, shape, camera, viewW, viewH, 0.12);
  ctx.strokeStyle = 'rgba(182, 152, 98, 0.42)';
  ctx.lineWidth = Math.max(2, 0.55 * camera.pxPerUnit);
  ctx.stroke();
  const seed = layout.center.x * 0.11 + layout.center.z * 0.17;
  drawShoreGlints(ctx, shape, camera, viewW, viewH, time, seed);
  drawShoreFoam(ctx, shape, camera, viewW, viewH, time, seed);
  ctx.restore();
}

function drawEarthRoads(ctx: CanvasRenderingContext2D, camera: ZoneCamera, viewW: number, viewH: number, vis: ZoneRect): void {
  const s = camera.pxPerUnit / 26;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const road of EARTH_ROADS) {
    if (road.length < 2) continue;
    let minX = Infinity;
    let maxX = -Infinity;
    let minZ = Infinity;
    let maxZ = -Infinity;
    for (const p of road) {
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }
    if (!boundsIntersect({ minX: minX - 4, maxX: maxX + 4, minZ: minZ - 4, maxZ: maxZ + 4 }, vis)) continue;
    const trace = () => {
      ctx.beginPath();
      for (let i = 0; i < road.length; i++) {
        const p = toScreen(road[i].x, road[i].z, camera, viewW, viewH);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
    };
    // Viền đất mềm hoà vào cỏ
    trace();
    ctx.strokeStyle = 'rgba(120, 90, 55, 0.34)';
    ctx.lineWidth = 5.2 * camera.pxPerUnit;
    ctx.stroke();
    // Thân đường đất
    trace();
    ctx.strokeStyle = 'rgba(201, 162, 107, 0.95)';
    ctx.lineWidth = 3.3 * camera.pxPerUnit;
    ctx.stroke();
    // Vệt bánh xe mờ hai bên
    ctx.strokeStyle = 'rgba(120, 86, 50, 0.30)';
    ctx.lineWidth = Math.max(1.2, 1.5 * s);
    for (const off of [-0.95, 0.95]) {
      ctx.beginPath();
      for (let i = 0; i < road.length; i++) {
        const prev = road[Math.max(0, i - 1)];
        const next = road[Math.min(road.length - 1, i + 1)];
        const tx = next.x - prev.x;
        const tz = next.z - prev.z;
        const tl = Math.hypot(tx, tz) || 1;
        const nx = -tz / tl;
        const nz = tx / tl;
        const p = toScreen(road[i].x + nx * off, road[i].z + nz * off, camera, viewW, viewH);
        if (i === 0) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

const EARTH_MAINLAND_SHAPE: EarthLandShape = {
  kind: 'polygon',
  points: EARTH_MAINLAND_POLYGON,
};

function strokeSmoothPath(
  ctx: CanvasRenderingContext2D,
  pts: readonly { x: number; z: number }[],
  camera: ZoneCamera,
  viewW: number,
  viewH: number
): void {
  if (pts.length < 2) return;
  ctx.beginPath();
  const p0 = toScreen(pts[0].x, pts[0].z, camera, viewW, viewH);
  ctx.moveTo(p0.x, p0.y);
  for (let i = 1; i < pts.length - 1; i++) {
    const curr = toScreen(pts[i].x, pts[i].z, camera, viewW, viewH);
    const next = toScreen(pts[i + 1].x, pts[i + 1].z, camera, viewW, viewH);
    ctx.quadraticCurveTo(curr.x, curr.y, (curr.x + next.x) * 0.5, (curr.y + next.y) * 0.5);
  }
  const last = toScreen(pts[pts.length - 1].x, pts[pts.length - 1].z, camera, viewW, viewH);
  ctx.lineTo(last.x, last.y);
}

/** Vẽ nền Đại Lục Trái Đất 10-ô liền khối siêu nhẹ (60 FPS, không dùng DOMMatrix pattern hay stroke dày) */
function renderEarthMainlandBase(
  ctx: CanvasRenderingContext2D,
  camera: ZoneCamera,
  viewW: number,
  viewH: number,
  vis: ZoneRect,
  time: number
): void {
  if (!boundsIntersect(EARTH_WORLD_BOUNDS, vis)) return;
  ctx.save();

  // Lõi đất liền Đại Lục: clip 1 lần theo đa giác bờ biển
  ctx.save();
  traceLandShape(ctx, EARTH_MAINLAND_SHAPE, camera, viewW, viewH, 0.5);
  ctx.clip();
  ctx.fillStyle = '#5c9348';
  ctx.fillRect(0, 0, viewW, viewH);

  // 1) Lát nền cỏ gốc bằng drawImage thuần (tăng tốc phần cứng, không resampling DOMMatrix)
  const grassImg = getZoneImage('/assets/map/earth/tiles/grass_clean.png');
  if (isImgReady(grassImg)) {
    const tileW = 11 * camera.pxPerUnit;
    const tileH = tileW * (grassImg.naturalHeight / grassImg.naturalWidth);
    const origin = toScreen(0, 0, camera, viewW, viewH);
    const startX = origin.x + Math.floor((0 - origin.x) / tileW) * tileW;
    const startY = origin.y + Math.floor((0 - origin.y) / tileH) * tileH;
    ctx.imageSmoothingEnabled = true;
    for (let y = startY; y < viewH + tileH; y += tileH) {
      for (let x = startX; x < viewW + tileW; x += tileW) {
        ctx.drawImage(grassImg, x, y, tileW + 0.5, tileH + 0.5);
      }
    }
  }

  // 2) Mảng chuyển màu sinh thái nhẹ (4 radial gradient có viewport culling → < 0.2ms/frame)
  for (let i = 0; i < EARTH_MAINLAND_BIOMES.length; i++) {
    const bm = EARTH_MAINLAND_BIOMES[i];
    const p = toScreen(bm.cx, bm.cz, camera, viewW, viewH);
    const rx = bm.rx * camera.pxPerUnit;
    const rz = bm.rz * camera.pxPerUnit;
    if (p.x + rx < 0 || p.x - rx > viewW || p.y + rz < 0 || p.y - rz > viewH) continue;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(1, rz / Math.max(1, rx));
    const g = ctx.createRadialGradient(0, 0, rx * 0.18, 0, 0, rx);
    g.addColorStop(0, bm.color);
    g.addColorStop(0.72, bm.color);
    g.addColorStop(1, 'rgba(92, 147, 72, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3) Ngã Tư Đồng Cỏ vẽ tay (slot02b_crossroads.png) nối 4 hướng Đồi Hoa Cúc · Tây Đô · Hố Saiyan · Tháp Karin
  // + Đoạn đường mòn Đông–Tây (slot03b_karin_road.png) căn chuẩn từng đơn vị vào đầu đường trái Tháp Karin (z = -226.2)
  if (boundsIntersect({ minX: -76, maxX: 118, minZ: -278, maxZ: -152 }, vis)) {
    const crossroads = getFeatheredSlotCanvas('/assets/map/earth/chrysanthemum_hill/slot02b_crossroads.png', 0.12);
    if (crossroads) {
      const rc = toScreen(-16.5, -216, camera, viewW, viewH);
      const rw = 104 * camera.pxPerUnit;
      const rh = 112 * camera.pxPerUnit;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(crossroads, rc.x - rw / 2, rc.y - rh / 2, rw, rh);
    }
    const karinRoad = getFeatheredSlotCanvas('/assets/map/earth/karin_highlands/slot03b_karin_road.png', 0.11);
    if (karinRoad) {
      const kc = toScreen(62, -228, camera, viewW, viewH);
      const kw = 94 * camera.pxPerUnit;
      const kh = 88 * camera.pxPerUnit;
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(karinRoad, kc.x - kw / 2, kc.y - kh / 2, kw, kh);
    }
  }

  ctx.restore();

  // Sóng bọt trắng dịu quanh đường bờ ngoài cùng của Đại Lục
  drawShoreGlints(ctx, EARTH_MAINLAND_SHAPE, camera, viewW, viewH, time, 1.3);
  drawShoreFoam(ctx, EARTH_MAINLAND_SHAPE, camera, viewW, viewH, time, 1.3);
  ctx.restore();
}

/** Vẽ toàn bộ Thế Giới Mở Trái Đất: đại dương + nền Đại Lục sinh thái liền mạch + 10 ô vẽ tay feather mềm + 3 đảo rời */
export function renderEarthWorldGround(
  ctx: CanvasRenderingContext2D,
  camera: ZoneCamera,
  viewW: number,
  viewH: number,
  time = 0
): void {
  renderEarthOcean(ctx, camera, viewW, viewH, time);
  const vis = visibleWorldRect(camera, viewW, viewH, 2);
  renderEarthMainlandBase(ctx, camera, viewW, viewH, vis, time);

  // Vẽ 10 ô Đại Lục (đã feather mờ rìa hòa nền) + 3 đảo rời (island_bg.png nguyên gốc)
  // Vẽ `karin_tower` sau cùng trong nhóm Đại Lục để sân gạch & 3 nhánh đường Tháp Karin không bị góc cỏ của `dragon_cave` che mất!
  for (const id in EARTH_ZONE_LAYOUTS) {
    if (id === 'karin_tower') continue;
    const layout = EARTH_ZONE_LAYOUTS[id];
    if (!boundsIntersect(layout.bounds, vis)) continue;
    drawZoneLand(ctx, layout, camera, viewW, viewH, time);
  }
  const karinLayout = EARTH_ZONE_LAYOUTS.karin_tower;
  if (karinLayout && boundsIntersect(karinLayout.bounds, vis)) {
    drawZoneLand(ctx, karinLayout, camera, viewW, viewH, time);
  }

  // Mảnh cầu vượt sông vẽ tay nối liền Tây Đô ↔ Satan (đã feather mờ viền hòa vào 2 thành phố)
  if (boundsIntersect({ minX: 28, maxX: 92, minZ: -358, maxZ: -268 }, vis)) {
    const bridgeSrc = '/assets/map/earth/west_city/slot08b_city_bridge.png';
    const bridgeFeathered = getFeatheredSlotCanvas(bridgeSrc, 0.14);
    const bridgeRaw = getZoneImage(bridgeSrc);
    if (bridgeFeathered && isImgReady(bridgeRaw)) {
      ctx.save();
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      const bw = 60 * camera.pxPerUnit;
      const bh = 60 * camera.pxPerUnit;
      const northRiverSrcH = Math.round(bridgeRaw.naturalHeight * 0.36);
      const northDestH = 30 * camera.pxPerUnit;
      const nc = toScreen(63.5, -338, camera, viewW, viewH);
      ctx.drawImage(
        bridgeRaw,
        0,
        0,
        bridgeRaw.naturalWidth,
        northRiverSrcH,
        nc.x - bw / 2,
        nc.y - northDestH / 2,
        bw,
        northDestH
      );
      const c = toScreen(60, -299, camera, viewW, viewH);
      ctx.drawImage(bridgeFeathered, c.x - bw / 2, c.y - bh / 2, bw, bh);
      ctx.restore();
    }
  }

  drawEarthRoads(ctx, camera, viewW, viewH, vis);
  drawEarthBiomeAtmosphere(ctx, camera, viewW, viewH);
}

/** Màu ánh sáng môi trường rất nhẹ (0.05–0.085 alpha, không dùng ctx.filter → giữ nguyên 60 FPS) */
const BIOME_TINT_BY_ZONE: Record<string, readonly [number, number, number, number]> = {
  // Đảo biển: nắng biển sáng mát
  kame_island: [110, 215, 255, 0.055],
  village_aru: [110, 215, 255, 0.055],
  world_tournament: [110, 215, 255, 0.055],
  // Làng & Rừng: nắng vàng ấm nhẹ
  village_arrival: [255, 214, 128, 0.06],
  paozu_forest: [255, 214, 128, 0.06],
  chrysanthemum_hill: [255, 220, 120, 0.065],
  // Sa mạc & Hố Saiyan: ánh cam khô nhẹ
  yamcha_desert: [255, 162, 76, 0.08],
  saiyan_crater: [255, 148, 72, 0.085],
  // Đô thị: sáng trong hiện đại
  west_city: [210, 232, 255, 0.05],
  satan_city: [210, 232, 255, 0.05],
  // Cao nguyên Karin, Hang Rồng & Võ Đài Cell: sương núi mát dịu
  karin_tower: [148, 200, 235, 0.065],
  dragon_cave: [148, 200, 235, 0.065],
  cell_arena: [235, 195, 140, 0.06],
};

const biomeTintCurr = { r: 255, g: 214, b: 128, a: 0.06 };

function drawEarthBiomeAtmosphere(
  ctx: CanvasRenderingContext2D,
  camera: ZoneCamera,
  viewW: number,
  viewH: number
): void {
  const zoneId = getEarthZoneAt(camera.x, camera.z);
  const target = (zoneId && BIOME_TINT_BY_ZONE[zoneId]) || BIOME_TINT_BY_ZONE.kame_island;
  // Chuyển màu mượt giữa các sinh thái khi đi bộ / bay qua ranh giới
  const k = 0.045;
  biomeTintCurr.r += (target[0] - biomeTintCurr.r) * k;
  biomeTintCurr.g += (target[1] - biomeTintCurr.g) * k;
  biomeTintCurr.b += (target[2] - biomeTintCurr.b) * k;
  biomeTintCurr.a += (target[3] - biomeTintCurr.a) * k;
  if (biomeTintCurr.a <= 0.004) return;
  ctx.save();
  ctx.fillStyle = `rgba(${Math.round(biomeTintCurr.r)}, ${Math.round(biomeTintCurr.g)}, ${Math.round(biomeTintCurr.b)}, ${biomeTintCurr.a.toFixed(3)})`;
  ctx.fillRect(0, 0, viewW, viewH);
  ctx.restore();
}

/** Gợi ý nhỏ khi đi bộ đứng gần mép biển: "✈ Bấm [F] để bay vượt biển" */
export function renderEarthSeaHint(
  ctx: CanvasRenderingContext2D,
  camera: ZoneCamera,
  time: number,
  playerX: number,
  playerZ: number,
  flying: boolean
): void {
  if (flying) return;
  if (!isPointOnEarthLand(playerX, playerZ)) return;
  let nearSea = false;
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    if (!isPointOnEarthLand(playerX + Math.cos(a) * 1.7, playerZ + Math.sin(a) * 1.7)) {
      nearSea = true;
      break;
    }
  }
  if (!nearSea) return;
  const viewW = ctx.canvas.width;
  const viewH = ctx.canvas.height;
  const s = camera.pxPerUnit / 26;
  const p = toScreen(playerX, playerZ, camera, viewW, viewH);
  const text = '✈ Bấm [F] để bay vượt biển';
  ctx.save();
  ctx.font = `800 ${Math.max(11, Math.round(12.5 * s))}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const tw = ctx.measureText(text).width + 26 * s;
  const th = 26 * s;
  const px = Math.max(tw / 2 + 10, Math.min(viewW - tw / 2 - 10, p.x));
  const py = Math.max(th + 12, Math.min(viewH - th - 12, p.y - 78 * s + Math.sin(time * 2.4) * 3 * s));
  ctx.fillStyle = 'rgba(6, 16, 30, 0.84)';
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.95)';
  ctx.lineWidth = Math.max(1.4, 1.8 * s);
  ctx.beginPath();
  ctx.roundRect(px - tw / 2, py - th / 2, tw, th, 7 * s);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f0f9ff';
  ctx.fillText(text, px, py + 1 * s);
  ctx.restore();
}

// =====================================================================================
// PROPS — chuẩn tỉ lệ ảnh thật, bóng đổ mềm, gió sway, mờ 0.45 khi nhân vật khuất sau mái/tán
// =====================================================================================

/**
 * Đổ bóng hình chiếu silhouette thực theo hướng nắng Tây Bắc → Đông Nam
 * (khớp y hệt Cây Đậu Thần & nhân vật chính trong world2d.ts: sunC = -0.52, sunD = -0.28).
 */
function drawZoneSilhouetteShadow(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  footX: number,
  footY: number,
  drawW: number,
  drawH: number,
  footPad: number,
  sway = 0,
  alpha = 0.25,
  smooth = true,
  flipX = false
): void {
  const sil = getBlackSilhouette(img);
  if (!sil) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.imageSmoothingEnabled = smooth;
  if (smooth) ctx.imageSmoothingQuality = 'high';
  ctx.translate(footX, footY);
  // Nắng từ Tây Bắc chiếu xuống Đông Nam (cùng ma trận với Cây Đậu Thần)
  ctx.transform(1, 0, -0.52 + sway * 0.4, -0.28, 0, 0);
  if (flipX) ctx.scale(-1, 1);
  ctx.drawImage(sil, sx, sy, sw, sh, -drawW / 2, -drawH + footPad, drawW, drawH);
  ctx.restore();
}

/** Prop thiên nhiên lặp lại (cây, bụi hoa, xương rồng, đá) tự động lật ngang & biến thiên kích thước 0.90x–1.12x */
function isOrganicNaturalProp(src: string): boolean {
  return (
    src.includes('/tree.png') ||
    src.includes('/pine.png') ||
    src.includes('/palm.png') ||
    src.includes('/hill_tree.png') ||
    src.includes('/bush.png') ||
    src.includes('/daisy_bush.png') ||
    src.includes('/cactus_cluster.png') ||
    src.includes('/desert_palm_rock.png') ||
    src.includes('/rock.png')
  );
}

/** Công trình / nhà cửa / tháp khối rộng — đổ bóng hướng phải-sau ôm sát chân tường, KHÔNG lật ngược xuống dưới cửa (tránh cảm giác nhà bay) */
function isBuildingProp(src: string): boolean {
  return (
    src.includes('house') ||
    src.includes('forge_shop') ||
    src.includes('windmill') ||
    src.includes('stall') ||
    src.includes('capsule_corp') ||
    src.includes('tower') ||
    src.includes('dragon_cave') ||
    src.includes('dragon_altar') ||
    src.includes('upa_tent') ||
    src.includes('gate') ||
    src.includes('well') ||
    src.includes('saiyan_pod') ||
    src.includes('arena_pillar')
  );
}

export function drawZoneProp(
  ctx: CanvasRenderingContext2D,
  prop: CustomZoneProp,
  camera: ZoneCamera,
  time: number,
  opts?: ZonePropDrawOpts
): void {
  const img = getZoneImage(prop.src);
  if (!isImgReady(img)) return;

  // Biến thiên tự nhiên theo hash tọa độ cho cây/bụi/đá lặp lại (tránh cảm giác copy-paste sticker)
  const organic = isOrganicNaturalProp(prop.src);
  const coordHash = organic
    ? Math.abs((Math.imul(Math.round(prop.x * 13), 374761393) ^ Math.imul(Math.round(prop.z * 17), 668265263)) | 0)
    : 0;
  const scaleVar = organic ? 0.9 + (coordHash % 221) / 1000 : 1;
  const effectiveFlipX = prop.flipX !== undefined ? prop.flipX : organic && (coordHash & 1) === 1;

  const viewW = ctx.canvas.width;
  const viewH = ctx.canvas.height;
  const p = toScreen(prop.x, prop.z, camera, viewW, viewH);
  const hPx = prop.h * scaleVar * camera.pxPerUnit;
  // Tỉ lệ vàng: chiều rộng luôn suy từ ảnh thật để không bao giờ méo / dẹt
  const wPx = hPx * (img.naturalWidth / img.naturalHeight);
  const s = camera.pxPerUnit / 26;
  const foot = 6 * s;
  const left = p.x - wPx / 2;
  const top = p.y - hPx + foot;
  if (left > viewW + 60 || left + wPx < -60 || top > viewH + 80 || top + hPx < -80) return;

  // Nhân vật đi khuất sau mái nhà / tán cây lớn → làm mờ nhẹ prop (globalAlpha = 0.45)
  let spriteAlpha = 1;
  if (
    opts &&
    !opts.flying &&
    opts.playerX !== undefined &&
    opts.playerZ !== undefined &&
    prop.h >= 5 &&
    !prop.src.includes('wood_bridge') &&
    opts.playerZ < prop.z - 0.05
  ) {
    const pp = toScreen(opts.playerX, opts.playerZ, camera, viewW, viewH);
    const bodyH = 2.6 * camera.pxPerUnit;
    const inX = pp.x > left + wPx * 0.06 && pp.x < left + wPx * 0.94;
    const overlapsY = pp.y > top && pp.y - bodyH < p.y + foot;
    if (inX && overlapsY) spriteAlpha = 0.45;
  }

  const sway = prop.sway
    ? Math.sin(time * 1.7 + prop.x * 0.55 + prop.z * 0.31) * 0.045 +
      Math.sin(time * 2.9 + (prop.x * 0.55 + prop.z * 0.31) * 1.7) * 0.015
    : 0;

  const isBuilding = isBuildingProp(prop.src);

  // 1) Vệt bóng tiếp đất mềm ôm sát chân tường / gốc cây (nằm NGAY DƯỚI chân móng, không thò xuống trước cửa)
  if (!prop.src.includes('dock') && !prop.src.includes('pier') && !prop.src.includes('wood_bridge')) {
    ctx.save();
    ctx.globalAlpha = spriteAlpha;
    const cRx = isBuilding ? Math.max(12 * s, wPx * 0.44) : Math.max(8 * s, wPx * 0.34);
    const cRy = isBuilding ? Math.max(5 * s, hPx * 0.095) : Math.max(3.5 * s, Math.min(wPx * 0.13, hPx * 0.1));
    const cx = p.x + (isBuilding ? wPx * 0.04 : wPx * 0.04);
    const cy = isBuilding ? p.y - hPx * 0.08 : p.y - foot * 0.2;
    const cGrad = ctx.createRadialGradient(cx, cy, cRx * 0.15, cx, cy, cRx);
    cGrad.addColorStop(0, isBuilding ? 'rgba(12, 22, 38, 0.34)' : 'rgba(14, 24, 42, 0.26)');
    cGrad.addColorStop(0.68, 'rgba(14, 24, 42, 0.14)');
    cGrad.addColorStop(1, 'rgba(14, 24, 42, 0)');
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, cRx, cRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2) Bóng đổ 1 hướng thống nhất (nắng Trên-Trái → đổ bóng sang phải/sau-phải, alpha 0.24)
  // Công trình khối rộng dùng ma trận dương (d > 0) ôm sát tường phải thay vì lật ngược (d < 0) để không bị cảm giác nhà bay!
  if (prop.src.includes('kame_house')) {
    const sil = getBlackSilhouette(img);
    if (sil) {
      ctx.save();
      ctx.globalAlpha = 0.26 * spriteAlpha;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.translate(p.x + wPx * 0.26, p.y - hPx * 0.13);
      ctx.transform(1, -0.16, -0.42, 0.58, 0, 0);
      ctx.drawImage(sil, 0, 0, img.naturalWidth, img.naturalHeight, -wPx / 2, -hPx + foot, wPx, hPx);
      ctx.restore();
    }
  } else if (isBuilding) {
    const sil = getBlackSilhouette(img);
    if (sil) {
      ctx.save();
      ctx.globalAlpha = 0.22 * spriteAlpha;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.translate(p.x + wPx * 0.17, p.y - hPx * 0.08);
      ctx.transform(1, -0.1, -0.34, 0.5, 0, 0);
      if (effectiveFlipX) ctx.scale(-1, 1);
      ctx.drawImage(sil, 0, 0, img.naturalWidth, img.naturalHeight, -wPx / 2, -hPx + foot, wPx, hPx);
      ctx.restore();
    }
  } else if (prop.src.includes('dock')) {
    ctx.save();
    // 1) Bóng gầm cầu gỗ in trực tiếp xuống mặt nước phía dưới sàn (lệch nhẹ Đông Nam theo hướng nắng)
    ctx.translate(p.x + wPx * 0.04, p.y - hPx * 0.14);
    ctx.rotate(0.46); // khớp góc nghiêng isometric của sàn cầu gỗ
    const dRx = wPx * 0.44;
    const dRy = hPx * 0.22;
    const dGrad = ctx.createRadialGradient(0, 0, dRx * 0.15, 0, 0, dRx);
    dGrad.addColorStop(0, 'rgba(4, 34, 52, 0.42)');
    dGrad.addColorStop(0.68, 'rgba(6, 46, 68, 0.24)');
    dGrad.addColorStop(1, 'rgba(6, 46, 68, 0)');
    ctx.fillStyle = dGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, dRx, dRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2) Vòng bọt nước nhỏ ôm quanh các chân cọc cắm xuống biển để cảm giác bám nước chắc chắn
    ctx.save();
    const wavePulse = 0.85 + 0.15 * Math.sin(time * 2.1);
    const posts: [number, number][] = [
      [p.x - wPx * 0.16, p.y - hPx * 0.14],
      [p.x + wPx * 0.03, p.y - hPx * 0.02],
      [p.x + wPx * 0.29, p.y - hPx * 0.17],
    ];
    ctx.strokeStyle = 'rgba(225, 250, 255, 0.48)';
    ctx.lineWidth = Math.max(1.1, 1.4 * s);
    for (const [px, py] of posts) {
      ctx.beginPath();
      ctx.ellipse(px, py, 9 * s * wavePulse, 3.6 * s * wavePulse, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    drawZoneSilhouetteShadow(
      ctx,
      img,
      0,
      0,
      img.naturalWidth,
      img.naturalHeight,
      p.x,
      p.y,
      wPx,
      hPx,
      foot,
      sway,
      0.26 * spriteAlpha,
      true,
      effectiveFlipX
    );
  }

  ctx.save();
  // Cây đung đưa nhẹ theo sóng sin (neo gốc cây, thân ngọn nghiêng theo gió)
  ctx.translate(p.x, p.y);
  if (sway !== 0) {
    ctx.transform(1, 0, sway, 1, 0, 0);
  }
  if (effectiveFlipX) {
    ctx.scale(-1, 1);
  }
  ctx.globalAlpha = spriteAlpha;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, -wPx / 2, -hPx + foot, wPx, hPx);
  ctx.restore();
}

export function renderCustomZoneProps(
  ctx: CanvasRenderingContext2D,
  layout: CustomZoneLayout,
  camera: ZoneCamera,
  time: number,
  opts?: ZonePropDrawOpts
): void {
  for (const prop of layout.props) drawZoneProp(ctx, prop, camera, time, opts);
}

// =====================================================================================
// NPC — nhân vật đứng trong khu + bảng tên / vai trò
// =====================================================================================

export interface ZoneNpcDrawOpts {
  playerX?: number;
  playerZ?: number;
  /** Lời thoại ngắn đang hiện trên đầu NPC (vd bong bóng của Quy Lão Kame) */
  bubble?: string | null;
  /** Dấu nhiệm vụ nhấp nháy trên đầu NPC: 'offer' = ! vàng, 'complete' = ? xanh lá */
  questMarker?: 'offer' | 'complete' | null;
  /** Có hiện nhãn tên NPC trên đầu hay không (theo Tùy chọn -> Trên đầu -> Hiện tên NPC) */
  showName?: boolean;
}

const QUEST_MARKER_EXCLAMATION: readonly string[] = [
  '..KKKKK..',
  '.KHHLLMK.',
  '.KHLMMDK.',
  '.KHLMMDK.',
  '.KLMMMDK.',
  '.KLMMMDK.',
  '..KLMDK..',
  '..KMMDK..',
  '..KDDDK..',
  '...KKK...',
  '.........',
  '..KKKKK..',
  '.KHLMMDK.',
  '.KMMDDDK.',
  '..KKKKK..',
];

const QUEST_MARKER_QUESTION: readonly string[] = [
  '..KKKKKKK..',
  '.KHHHLLLMK.',
  'KHLMMKKMMDK',
  'KLMDK..KMDK',
  'KDDK...KMDK',
  '.KK...KLMDK',
  '.....KLMDK.',
  '....KLMDK..',
  '....KMMDK..',
  '....KDDDK..',
  '.....KKK...',
  '...........',
  '...KKKKK...',
  '..KHLMMDK..',
  '..KMMDDDK..',
  '...KKKKK...',
];

const QUEST_MARKER_PALETTES = {
  offer: {
    K: '#1c1006',
    D: '#b45309',
    M: '#f59e0b',
    L: '#fde047',
    H: '#fefce8',
    sparkle: '#fffbeb',
  },
  complete: {
    K: '#042214',
    D: '#15803d',
    M: '#22c55e',
    L: '#4ade80',
    H: '#ecfdf5',
    sparkle: '#dcfce7',
  },
} as const;

/** Vẽ dấu ! (nhận nhiệm vụ) / ? (trả nhiệm vụ) dạng pixel-art khối nổi sắc nét chuẩn RPG */
export function drawNpcQuestMarker(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  marker: 'offer' | 'complete',
  time: number,
  s: number
): void {
  const grid = marker === 'complete' ? QUEST_MARKER_QUESTION : QUEST_MARKER_EXCLAMATION;
  const pal = QUEST_MARKER_PALETTES[marker];
  const px = Math.max(1.5, Math.round(1.85 * s * 2) / 2);
  const cols = grid[0].length;
  const rows = grid.length;
  const w = cols * px;
  const h = rows * px;

  // Nhún nảy mượt + bóng nhỏ dưới chân tạo cảm giác lơ lửng 3D
  const wave = Math.sin(time * 4.6);
  const bob = wave * 2.8 * s;
  const ox = Math.round(x - w / 2);
  const oy = Math.round(y - h / 2 + bob);

  ctx.save();
  ctx.imageSmoothingEnabled = false;

  // Bóng thả nhẹ phía dưới dấu
  const shadowScale = 1 - wave * 0.14;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.32)';
  ctx.beginPath();
  ctx.ellipse(Math.round(x), Math.round(y + h / 2 + 4 * s), 5.2 * s * shadowScale, 1.8 * s * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Vẽ từng pixel sắc nét (không shadowBlur mờ nhựa)
  for (let r = 0; r < rows; r++) {
    const row = grid[r];
    for (let c = 0; c < cols; c++) {
      const ch = row[c] as keyof typeof pal | '.';
      if (ch === '.') continue;
      ctx.fillStyle = pal[ch];
      ctx.fillRect(ox + c * px, oy + r * px, px + 0.15, px + 0.15);
    }
  }

  // Tia lấp lánh pixel 4 cánh nhỏ ở góc trên-phải
  const twinkle = Math.sin(time * 5.8 + (marker === 'complete' ? 1.4 : 0));
  if (twinkle > 0.25) {
    const sx = Math.round(ox + w - px * 0.5);
    const sy = Math.round(oy + px * 1.2);
    const arm = twinkle > 0.72 ? px * 2 : px;
    ctx.fillStyle = pal.sparkle;
    ctx.fillRect(sx - arm, sy, arm * 2 + px, px);
    ctx.fillRect(sx, sy - arm, px, arm * 2 + px);
  }

  ctx.restore();
}

const ROSHI_SHEET = {
  src: '/assets/sprites/npcs/master_roshi.png',
  fw: 171,
  fh: 245,
  frames: 4,
  drawH: 78,
  fps: 3.2,
} as const;

const GOKU_NPC_SHEET = {
  src: '/assets/sprites/goku_walk_v2/front/atlas.png',
  col: 1,
  fw: 269,
  fh: 457,
  drawH: 88,
} as const;

/** Nhãn tên NPC đồng bộ 1 dòng duy nhất, chuẩn font tiếng Việt không vỡ dấu */
function drawNpcNameplate(ctx: CanvasRenderingContext2D, name: string, x: number, y: number, s: number): void {
  const fontPx = Math.max(11, Math.round(12.5 * s));
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = `700 ${fontPx}px "Be Vietnam Pro", system-ui, sans-serif`;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.miterLimit = 2;
  ctx.strokeStyle = 'rgba(10, 15, 28, 0.92)';
  ctx.strokeText(name, x, y);
  ctx.fillStyle = '#fde047';
  ctx.fillText(name, x, y);
}

/** Bóng tròn mềm dưới chân NPC */
function drawNpcFootShadow(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number): void {
  const g = ctx.createRadialGradient(x, y, rx * 0.12, x, y, rx);
  g.addColorStop(0, 'rgba(6, 12, 18, 0.34)');
  g.addColorStop(0.68, 'rgba(6, 12, 18, 0.16)');
  g.addColorStop(1, 'rgba(6, 12, 18, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function drawZoneNpc(
  ctx: CanvasRenderingContext2D,
  npc: CustomZoneNpc,
  camera: ZoneCamera,
  time: number,
  opts?: ZoneNpcDrawOpts
): void {
  const viewW = ctx.canvas.width;
  const viewH = ctx.canvas.height;
  const p = toScreen(npc.x, npc.z, camera, viewW, viewH);
  if (p.x < -100 || p.x > viewW + 100 || p.y < -120 || p.y > viewH + 100) return;
  const s = (camera.pxPerUnit / 26) * 1.22;

  ctx.save();
  let topY = p.y - 76 * s;

  if (npc.id === 'kame_roshi' || npc.sprite === 'roshi') {
    const img = getZoneImage(ROSHI_SHEET.src);
    if (isImgReady(img)) {
      const frame = Math.floor(time * ROSHI_SHEET.fps) % ROSHI_SHEET.frames;
      const rh = ROSHI_SHEET.drawH * s;
      const rw = rh * (ROSHI_SHEET.fw / ROSHI_SHEET.fh);
      const ry = p.y - rh + 5 * s;
      topY = ry;

      drawNpcFootShadow(ctx, p.x, p.y + 1 * s, rw * 0.42, rw * 0.16);
      drawZoneSilhouetteShadow(
        ctx,
        img,
        frame * ROSHI_SHEET.fw,
        0,
        ROSHI_SHEET.fw,
        ROSHI_SHEET.fh,
        p.x,
        p.y,
        rw,
        rh,
        5 * s,
        0,
        0.24,
        false
      );
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(img, frame * ROSHI_SHEET.fw, 0, ROSHI_SHEET.fw, ROSHI_SHEET.fh, p.x - rw / 2, ry, rw, rh);
    }
  } else if (npc.id === 'paozu_goku') {
    const img = getZoneImage(GOKU_NPC_SHEET.src);
    if (isImgReady(img)) {
      const breathe = Math.sin(time * 2.5 + npc.x * 0.9);
      const rh = GOKU_NPC_SHEET.drawH * s;
      const rw = rh * (GOKU_NPC_SHEET.fw / GOKU_NPC_SHEET.fh);
      const scaleY = 1 + breathe * 0.018;
      const bobY = breathe * 1.1 * s;
      const drawH = rh * scaleY;
      const ry = p.y - drawH + 5 * s + bobY;
      topY = ry;

      drawNpcFootShadow(ctx, p.x, p.y + 1 * s, rw * 0.44, rw * 0.16);
      drawZoneSilhouetteShadow(
        ctx,
        img,
        GOKU_NPC_SHEET.col * GOKU_NPC_SHEET.fw,
        0,
        GOKU_NPC_SHEET.fw,
        GOKU_NPC_SHEET.fh,
        p.x,
        p.y,
        rw,
        drawH,
        5 * s,
        0,
        0.24,
        false
      );
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        img,
        GOKU_NPC_SHEET.col * GOKU_NPC_SHEET.fw,
        0,
        GOKU_NPC_SHEET.fw,
        GOKU_NPC_SHEET.fh,
        p.x - rw / 2,
        ry,
        rw,
        drawH
      );
    }
  } else {
    const img = getZoneImage(`/assets/sprites/npcs/${npc.id}.png`);
    if (isImgReady(img)) {
      const breathe = Math.sin(time * 2.4 + npc.x * 1.15 + npc.z * 0.7);
      const baseH = (npc.id === 'aru_child' ? 68 : npc.id === 'kame_fisher' ? 84 : 78) * 1.15;
      const rh = baseH * s;
      const rw = rh * (img.naturalWidth / img.naturalHeight);
      const scaleY = 1 + breathe * 0.022;
      const scaleX = 1 - breathe * 0.012;
      const drawH = rh * scaleY;
      const drawW = rw * scaleX;
      const ry = p.y - drawH + 3 * s;
      topY = ry;

      drawNpcFootShadow(ctx, p.x, p.y + 1.5 * s, 21 * s, 7.5 * s);
      drawZoneSilhouetteShadow(
        ctx,
        img,
        0,
        0,
        img.naturalWidth,
        img.naturalHeight,
        p.x,
        p.y,
        drawW,
        drawH,
        3 * s,
        0,
        0.22,
        true
      );
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, p.x - drawW / 2, ry, drawW, drawH);
    }
  }

  // Nhãn tên NPC đồng bộ 1 dòng (không còn dòng chữ phụ màu xanh)
  if (opts?.showName !== false) {
    drawNpcNameplate(ctx, npc.name, p.x, topY - 7 * s, s);
  }

  if (opts?.questMarker) {
    drawNpcQuestMarker(ctx, p.x, topY - 32 * s, opts.questMarker, time, s);
  }

  // Bong bóng thoại ngắn trên đầu NPC (nếu có)
  if (opts?.bubble) {
    const txt = opts.bubble;
    ctx.textAlign = 'center';
    ctx.font = `700 ${Math.max(10, Math.round(10.5 * s))}px "Be Vietnam Pro", system-ui, sans-serif`;
    const tw = Math.min(260 * s, ctx.measureText(txt).width + 18 * s);
    const bx = p.x - tw / 2;
    const by = topY - 46 * s;
    ctx.fillStyle = 'rgba(11, 16, 26, 0.92)';
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(bx, by, tw, 24 * s, 4);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.fillText(txt, p.x, by + 15.5 * s, tw - 12 * s);
  }
  ctx.restore();
}

export function renderZoneNpcs(
  ctx: CanvasRenderingContext2D,
  npcs: CustomZoneNpc[],
  camera: ZoneCamera,
  time: number,
  opts?: ZoneNpcDrawOpts
): void {
  for (const npc of npcs) drawZoneNpc(ctx, npc, camera, time, opts);
}

// =====================================================================================
// DỰNG QUÁI / BOSS ĐÚNG BẬC TỪ LAYOUT
// =====================================================================================

const MOB_COLOR_BY_KIND: Record<MobSpriteKind, string> = {
  saibaman: '#84cc16',
  dino: '#22c55e',
  pirate: '#64748b',
  bear: '#b45309',
  boss_dragon: '#9333ea',
  kame_crab: '#f97316',
  kame_pirate: '#38bdf8',
  rr_robot: '#e2e8f0',
  aru_boar: '#d97706',
  aru_octopus: '#a855f7',
};

/** HP gốc theo bậc (bậc 1 ≈ 260 HP, mỗi bậc ×1.8) */
export function computeZoneMobHp(powerTier: number, isElite?: boolean, isBoss?: boolean): number {
  const tier = Math.max(1, Math.min(12, Math.round(powerTier)));
  const base = 260 * Math.pow(1.8, tier - 1);
  const mult = isBoss ? 6 : isElite ? 2.2 : 1;
  return Math.max(1, Math.round(base * mult));
}

export function buildZoneMobs(layout: CustomZoneLayout): MobEntity[] {
  return layout.mobSpawns.map((sp, idx): MobEntity => {
    const maxHp = computeZoneMobHp(sp.powerTier, sp.isElite, sp.isBoss);
    const name = sp.isBoss ? `BOSS · ${sp.name}` : sp.isElite ? `${sp.name} (Tinh Anh)` : sp.name;
    return {
      id: `zone_${layout.zoneId}_${idx + 1}`,
      name,
      hp: maxHp,
      maxHp,
      x: sp.x,
      z: sp.z,
      homeX: sp.x,
      homeZ: sp.z,
      speed: sp.isBoss ? 2.2 : sp.isElite ? 3.0 : 3.2,
      isBoss: Boolean(sp.isBoss),
      color: MOB_COLOR_BY_KIND[sp.spriteKind] || '#22c55e',
      respawnTimer: 0,
      hitFlash: 0,
      attackCd: 1.5,
      spriteKind: sp.spriteKind,
      facingX: 1,
      moving: false,
      vx: 0,
      vz: 0,
      kbVx: 0,
      kbVz: 0,
      walkPhase: 0,
      animSpeed: 0,
      patrolPhase: Math.abs(sp.x * 1.3 + sp.z * 0.7),
      attackAnimTimer: 0,
      attackAnimDur: 0.52,
      deathAnimTimer: 0,
      deathAnimDur: 1.9,
      stunTimer: 0,
      gainPoolClaimed: 0,
      powerTier: sp.powerTier,
      isElite: Boolean(sp.isElite),
    };
  });
}
