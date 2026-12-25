import type { MobSpriteKind } from '../engine/worldAssets';

/**
 * Thế Giới Mở Liền Mạch — Trái Đất (Đợt 1).
 * 4 khu vực nằm chung MỘT hệ toạ độ thế giới (world units, khớp `maps/map_earth.jpg`):
 *   - kame_island     : tâm (0, 0)      — đảo vẽ tay island_bg.png (118 × 66.4), đa giác bờ cát khớp sát ảnh thật
 *   - village_aru     : tâm (76, 56)    — đảo bờ biển hữu cơ rộng rãi (26.5 × 22), bố cục thoáng gọn
 *   - village_arrival : tâm (108, 8)    — bán đảo, biển phía Tây & Nam, nối bộ phía Bắc lên Paozu qua gate.png
 *   - paozu_forest    : tâm (108, -62)  — nối liền Làng Khởi Hành bằng đường đất xuyên cổng làng
 * Không còn cổng dịch chuyển / màn hình đen giữa các khu này: đi bộ trên đất, bơi không được (kẹt mượt ở bờ),
 * bấm [F] bay tự do qua đại dương để sang đảo khác.
 */

export interface ZoneRect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/** Hình dạng vùng đất đi bộ được trên hệ toạ độ thế giới mở */
export type EarthLandShape =
  | { kind: 'ellipse'; cx: number; cz: number; rx: number; rz: number }
  | { kind: 'polygon'; points: { x: number; z: number }[] };

export interface CustomZoneProp {
  /** Đường dẫn ảnh trong /assets/map/earth/... (vd /assets/map/earth/village_aru/house.png) */
  src: string;
  x: number;
  z: number;
  /** Chiều cao hiển thị trong thế giới (world units). Chiều rộng tự tính theo tỉ lệ ảnh thật. */
  h: number;
  /** Cây cối đung đưa nhẹ theo sóng sin (gió) */
  sway?: boolean;
  /** Bán kính va chạm tròn (0 / bỏ trống = đi xuyên qua được) */
  collideR?: number;
  /** Lật ngang ảnh prop (dùng xoay hướng cầu gỗ / bến tàu khớp đường đi) */
  flipX?: boolean;
}

export interface CustomZoneNpc {
  id: string;
  name: string;
  x: number;
  z: number;
  role: string;
  /** Sprite nhân vật đặc biệt ('roshi' = Quy Lão Kame, 'fisher' = Ngư Dân Đảo Kame) */
  sprite?: 'roshi' | 'fisher';
}

export interface CustomZoneMobSpawn {
  name: string;
  spriteKind: MobSpriteKind;
  x: number;
  z: number;
  /** Bậc sức mạnh của quái (1..12) — dùng cho trải nghiệm SM/TN & rớt đồ */
  powerTier: number;
  isElite?: boolean;
  isBoss?: boolean;
}

export interface CustomZoneLayout {
  zoneId: string;
  /** Tiêu đề banner kiểu Genshin khi bước vào khu (vd 'ĐẢO KAME') */
  bannerTitle: string;
  bannerSub: string;
  /** Tâm khu vực trên hệ toạ độ thế giới mở (dùng warp nhanh & xác định khu gần nhất khi bay) */
  center: { x: number; z: number };
  /** Khung bao khu vực (world units) để viewport culling */
  bounds: ZoneRect;
  /** Vùng đất đi bộ được (đa giác bờ biển hữu cơ hoặc elip) */
  landShape: EarthLandShape;
  /** Các đa giác vách đá / bậc địa hình chặn đi bộ (bay [F] vượt qua tự do) */
  cliffPolys?: { x: number; z: number }[][];
  /** 'image' = vẽ trực tiếp ảnh nền (island_bg.png); 'tiled' = lát ground.png kín trong landShape */
  groundMode: 'image' | 'tiled';
  /** Ảnh nền / ảnh lát gạch */
  groundSrc: string;
  /** Kích thước ảnh nền khi groundMode='image' (world units, đặt giữa center) */
  imageSize?: { w: number; h: number };
  /** Màu nền dự phòng khi ảnh ground chưa có trên đĩa */
  fallbackColor: string;
  /** Điểm xuất hiện mặc định khi vào khu (bỏ trống = center) */
  spawn?: { x: number; z: number };
  props: CustomZoneProp[];
  npcs: CustomZoneNpc[];
  mobSpawns: CustomZoneMobSpawn[];
}

const DESIGN_IDS = ['kame_island', 'village_aru', 'village_arrival', 'chrysanthemum_hill', 'paozu_forest', 'karin_tower', 'dragon_cave', 'yamcha_desert', 'saiyan_crater', 'west_city', 'satan_city', 'cell_arena', 'world_tournament'] as const;
/** 13/13 khu vực Trái Đất thuộc Thế Giới Mở liền mạch (10 khu Đại Lục + 3 Đảo Rời) */
export const EARTH_OPEN_WORLD_ZONES: readonly string[] = DESIGN_IDS;

const ZONE_ALIASES: Record<string, string> = {
  kame: 'kame_island',
  dao_kame: 'kame_island',
  start: 'village_arrival',
  hang_rong: 'dragon_cave',
  oasis: 'yamcha_desert',
  crater: 'saiyan_crater',
};

/** Chuẩn hoá alias id khu cũ (dao_kame, kame, start...) → id waypoint chuẩn */
export function normalizeEarthZoneId(id: string): string {
  return ZONE_ALIASES[id] ?? id;
}

/** Có thuộc các khu Thế Giới Mở Trái Đất không */
export function isEarthOpenWorldZone(id: string): boolean {
  return (
    id === 'kame_island' ||
    id === 'village_aru' ||
    id === 'village_arrival' ||
    id === 'chrysanthemum_hill' ||
    id === 'paozu_forest' ||
    id === 'karin_tower' ||
    id === 'dragon_cave' ||
    id === 'yamcha_desert' ||
    id === 'saiyan_crater' ||
    id === 'west_city' ||
    id === 'satan_city' ||
    id === 'cell_arena' ||
    id === 'world_tournament'
  );
}

/** Alias tiện dụng cho từng khu (asset có thể chưa có trên đĩa — renderer tự fallback) */
const ASSET_BASE = {
  kame_island: '/assets/map/earth/kame_island',
  village_arrival: '/assets/map/earth/village_arrival',
  village_aru: '/assets/map/earth/village_aru',
  chrysanthemum_hill: '/assets/map/earth/chrysanthemum_hill',
  paozu_forest: '/assets/map/earth/paozu_forest',
  karin_highlands: '/assets/map/earth/karin_highlands',
  yamcha_desert: '/assets/map/earth/yamcha_desert',
  saiyan_crater: '/assets/map/earth/saiyan_crater',
  west_city: '/assets/map/earth/west_city',
  satan_city: '/assets/map/earth/satan_city',
  cell_arena: '/assets/map/earth/cell_arena',
  world_tournament: '/assets/map/earth/world_tournament',
  shared: '/assets/map/earth/shared',
} as const;

// =====================================================================================
// HÌNH HỌC BỜ BIỂN HỮU CƠ
// =====================================================================================

type Pt = { x: number; z: number };

/** Làm tròn góc đa giác khép kín (Chaikin 2 lần) → đường bờ biển mềm tự nhiên */
function chaikinClosed(pts: Pt[], iterations = 2): Pt[] {
  let out = pts;
  for (let it = 0; it < iterations; it++) {
    const next: Pt[] = [];
    for (let i = 0; i < out.length; i++) {
      const a = out[i];
      const b = out[(i + 1) % out.length];
      next.push({ x: a.x * 0.75 + b.x * 0.25, z: a.z * 0.75 + b.z * 0.25 });
      next.push({ x: a.x * 0.25 + b.x * 0.75, z: a.z * 0.25 + b.z * 0.75 });
    }
    out = next;
  }
  return out;
}

/** Đảo hữu cơ: bán kính biến thiên theo góc (không phải elip đều) → đa giác bờ biển tự nhiên */
function organicIsland(cx: number, cz: number, rx: number, rz: number, seed: number, n = 40): Pt[] {
  const pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const k =
      1 +
      0.075 * Math.sin(a * 3 + seed) +
      0.055 * Math.cos(a * 5 + seed * 1.7) +
      0.035 * Math.sin(a * 2 + seed * 2.3);
    pts.push({ x: cx + Math.cos(a) * rx * k, z: cz + Math.sin(a) * rz * k });
  }
  return pts;
}

// =====================================================================================
// HELPERS DỰNG PROP — chuẩn hoá chiều cao theo world units (Nhà Quy Lão ≈ 9.8, dừa ≈ 6.2–6.8)
// =====================================================================================

/** Nhà (house.png / kame_house.png / goku_house.png): h = 8.6–9.8, collideR = 3.0–3.6 */
function house(src: string, x: number, z: number, h = 9.2, collideR = 3.4): CustomZoneProp {
  return { src, x, z, h, collideR };
}

/** Cây lớn (tree.png / pine.png / palm.png): h = 6.0–7.4, collideR = 0.8–0.95, đung đưa theo gió */
function bigTree(src: string, x: number, z: number, h = 6.8, collideR = 0.9): CustomZoneProp {
  return { src, x, z, h, sway: true, collideR };
}

/** Cối xay gió / Cổng làng / Bến gỗ: không chặn hoặc chặn nhẹ */
function tallProp(src: string, x: number, z: number, h: number, collideR = 0, flipX = false): CustomZoneProp {
  return flipX ? { src, x, z, h, collideR, flipX } : { src, x, z, h, collideR };
}

/** Giếng / Quầy hàng / Đá lớn / Lửa trại / Bụi cây: h = 2.0–4.8 */
function smallProp(src: string, x: number, z: number, h: number, collideR: number): CustomZoneProp {
  return { src, x, z, h, collideR };
}

// =====================================================================================
// ĐẢO KAME — tâm (0, 0) • island_bg.png vẽ tay 118 × 66.375 • đa giác đất liền khớp sát bờ cát
// =====================================================================================

/** Đường bờ cát khô của island_bg.png (theo tỉ lệ 118 × 66.375) — khớp sát phần đất liền, không lấn biển */
const KAME_SHORE_POINTS: Pt[] = [
  { x: 1.1, z: -20.0 }, { x: 7.4, z: -20.0 }, { x: 14.0, z: -17.4 }, { x: 11.8, z: -12.0 },
  { x: 17.0, z: -8.1 }, { x: 23.6, z: -8.5 }, { x: 29.8, z: -7.5 }, { x: 35.2, z: -2.2 },
  { x: 38.0, z: 0.7 }, { x: 31.8, z: 5.5 }, { x: 28.4, z: 10.7 }, { x: 28.8, z: 16.0 },
  { x: 22.8, z: 17.8 }, { x: 16.2, z: 17.3 }, { x: 10.7, z: 21.6 }, { x: 4.1, z: 23.4 },
  { x: -2.2, z: 20.6 }, { x: -8.5, z: 20.4 }, { x: -12.6, z: 17.6 }, { x: -11.8, z: 13.6 },
  { x: -18.5, z: 10.6 }, { x: -20.5, z: 7.4 }, { x: -25.4, z: 9.8 }, { x: -31.2, z: 8.8 },
  { x: -37.2, z: 5.0 }, { x: -40.2, z: 0.4 }, { x: -37.0, z: -4.1 }, { x: -30.8, z: -6.3 },
  { x: -26.4, z: -11.0 }, { x: -25.6, z: -17.0 }, { x: -19.2, z: -18.4 }, { x: -12.5, z: -17.4 },
  { x: -5.9, z: -17.0 },
];

const KAME_SCALE = 1.2;
const KAME_ISLAND_LAYOUT: CustomZoneLayout = {
  zoneId: 'kame_island',
  bannerTitle: 'ĐẢO KAME',
  bannerSub: 'Nhà Quy Lão · Đảo Ngọc Trai',
  center: { x: 0, z: 0 },
  bounds: { minX: -75, maxX: 75, minZ: -44, maxZ: 44 },
  // Vùng đi bộ bám sát đường bờ cát tự nhiên của island_bg.png (phóng đồng bộ 1.2x cân xứng Đại Lục)
  landShape: {
    kind: 'polygon',
    points: chaikinClosed(
      KAME_SHORE_POINTS.map((p) => ({ x: p.x * KAME_SCALE, z: p.z * KAME_SCALE })),
      2
    ),
  },
  groundMode: 'image',
  groundSrc: `${ASSET_BASE.kame_island}/island_bg.png`,
  imageSize: { w: 118 * KAME_SCALE, h: (118 * KAME_SCALE * 720) / 1280 },
  fallbackColor: '#6b9e4b',
  spawn: { x: 0, z: 4.5 * KAME_SCALE },
  props: [
    // Nhà Quy Lão Kame ở giữa đảo (cửa quay về phía Nam)
    house(`${ASSET_BASE.kame_island}/kame_house.png`, 0, -4.5, 12.6, 4.5),
    // Bến gỗ phía Đông đảo, cắm cọc sát mũi cát vươn ra mặt biển
    tallProp(`${ASSET_BASE.kame_island}/dock.png`, 41.2, 2.2, 7.2, 0),
    // Dừa rải trên các mũi đất & bãi cát khô (100% nằm trên đất liền, đung đưa theo gió)
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, -23.5, -13.5, 7.6, 0.9),
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, -10.5, -14.0, 7.2, 0.9),
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, 9.5, -15.0, 7.4, 0.9),
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, 25.5, -5.5, 7.6, 0.9),
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, 29.5, 1.5, 7.2, 0.9),
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, 22.5, 13.5, 7.4, 0.9),
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, 7.0, 18.0, 7.2, 0.9),
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, -6.5, 17.5, 7.4, 0.9),
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, -27.5, 6.0, 7.2, 0.9),
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, -32.0, -1.5, 7.6, 0.9),
    // Bụi cây thấp rải đều trên trảng cỏ bên trong đảo
    smallProp(`${ASSET_BASE.kame_island}/bush.png`, -10.5, 4.5, 2.9, 0),
    smallProp(`${ASSET_BASE.kame_island}/bush.png`, 10.0, 5.0, 2.9, 0),
    smallProp(`${ASSET_BASE.kame_island}/bush.png`, -21.5, -5.0, 2.7, 0),
    smallProp(`${ASSET_BASE.kame_island}/bush.png`, 19.0, -5.5, 2.7, 0),
    smallProp(`${ASSET_BASE.kame_island}/bush.png`, 4.5, 12.5, 2.5, 0),
    smallProp(`${ASSET_BASE.kame_island}/bush.png`, -4.5, 12.0, 2.5, 0),
    smallProp(`${ASSET_BASE.kame_island}/bush.png`, -18.0, 3.8, 2.5, 0),
    smallProp(`${ASSET_BASE.kame_island}/bush.png`, 17.5, 9.0, 2.5, 0),
    smallProp(`${ASSET_BASE.kame_island}/bush.png`, -13.5, -6.5, 2.3, 0),
    smallProp(`${ASSET_BASE.kame_island}/bush.png`, 13.5, -6.0, 2.3, 0),
  ].map((p) => ({
    ...p,
    x: p.x * KAME_SCALE,
    z: p.z * KAME_SCALE,
    h: p.h * KAME_SCALE,
    collideR: p.collideR ? p.collideR * KAME_SCALE : 0,
  })),
  npcs: [
    { id: 'kame_roshi', name: 'Quy Lão Kame', x: 6.2 * KAME_SCALE, z: 1.8 * KAME_SCALE, role: 'Thầy võ · Hồi đầy HP & KI', sprite: 'roshi' },
    { id: 'kame_fisher', name: 'Ngư Dân Đảo Kame', x: -11.5 * KAME_SCALE, z: 5.2 * KAME_SCALE, role: 'Ngư dân đảo Kame', sprite: 'fisher' },
  ],
  mobSpawns: ([
    // Bãi Cua Tây (cụm 3 con quanh bãi cát phía Tây đảo)
    { name: 'Cua Đá Khổng Lồ', spriteKind: 'kame_crab', x: -28.0, z: -2.0, powerTier: 1 },
    { name: 'Cua Đá Khổng Lồ', spriteKind: 'kame_crab', x: -24.0, z: -5.0, powerTier: 1 },
    { name: 'Cua Đá Khổng Lồ', spriteKind: 'kame_crab', x: -25.5, z: 3.5, powerTier: 1 },
    // Bãi Cua Đông (cụm 3 con gần mũi cát phía Đông & bến tàu)
    { name: 'Cua Đá Khổng Lồ', spriteKind: 'kame_crab', x: 23.0, z: -3.5, powerTier: 1 },
    { name: 'Cua Đá Khổng Lồ', spriteKind: 'kame_crab', x: 27.5, z: -0.5, powerTier: 1 },
    { name: 'Cua Đá Khổng Lồ', spriteKind: 'kame_crab', x: 24.5, z: 4.5, powerTier: 1 },
    // Trại Hải Tặc Bãi Nam-Đông (cụm 4 con gồm 3 Hải Tặc + 1 Hải Tặc Đầu Đàn Tinh Anh)
    { name: 'Hải Tặc Bãi Biển', spriteKind: 'kame_pirate', x: 10.5, z: 14.5, powerTier: 1 },
    { name: 'Hải Tặc Bãi Biển', spriteKind: 'kame_pirate', x: 15.0, z: 13.0, powerTier: 1 },
    { name: 'Hải Tặc Bãi Biển', spriteKind: 'kame_pirate', x: 19.5, z: 14.0, powerTier: 1 },
    { name: 'Hải Tặc Đầu Đàn', spriteKind: 'kame_pirate', x: 14.5, z: 16.5, powerTier: 2, isElite: true },
  ] as CustomZoneMobSpawn[]).map((m) => ({ ...m, x: m.x * KAME_SCALE, z: m.z * KAME_SCALE })),
};

// =====================================================================================
// LÀNG ARU — tâm (78, 60) • island_bg.png vẽ tay 88 × 49.5 • đa giác bờ cát khớp sát ảnh thật
// =====================================================================================

/** Đường bờ cát tự nhiên của village_aru/island_bg.png (tâm 78, 60 • kích thước 88 × 49.5) */
const ARU_SHORE_POINTS: Pt[] = [
  { x: 81.8, z: 39.9 }, { x: 87.3, z: 40.5 }, { x: 92.6, z: 42.7 }, { x: 97.5, z: 45.7 },
  { x: 101.1, z: 50.1 }, { x: 106.6, z: 52.9 }, { x: 111.3, z: 57.2 }, { x: 114.3, z: 62.2 },
  { x: 113.2, z: 66.3 }, { x: 108.5, z: 68.2 }, { x: 103.8, z: 73.2 }, { x: 98.9, z: 75.7 },
  { x: 93.4, z: 77.3 }, { x: 87.9, z: 77.0 }, { x: 82.1, z: 78.2 }, { x: 76.6, z: 80.3 },
  { x: 73.3, z: 80.6 }, { x: 67.8, z: 80.1 }, { x: 62.6, z: 77.9 }, { x: 57.4, z: 76.8 },
  { x: 52.1, z: 73.2 }, { x: 46.6, z: 71.8 }, { x: 44.2, z: 67.2 }, { x: 40.9, z: 62.2 },
  { x: 41.7, z: 57.0 }, { x: 46.6, z: 53.1 }, { x: 52.1, z: 50.4 }, { x: 56.5, z: 46.8 },
  { x: 60.1, z: 44.1 }, { x: 65.6, z: 43.5 }, { x: 71.1, z: 43.0 }, { x: 75.8, z: 41.0 },
];

const VILLAGE_ARU: CustomZoneLayout = {
  zoneId: 'village_aru',
  bannerTitle: 'LÀNG ARU',
  bannerSub: 'Làng Chài Phía Đông Nam',
  center: { x: 78, z: 60 },
  bounds: { minX: 32, maxX: 124, minZ: 33, maxZ: 87 },
  landShape: { kind: 'polygon', points: chaikinClosed(ARU_SHORE_POINTS, 2) },
  groundMode: 'image',
  groundSrc: `${ASSET_BASE.village_aru}/island_bg.png`,
  imageSize: { w: 88, h: (88 * 720) / 1280 },
  fallbackColor: '#648f4c',
  spawn: { x: 73.6, z: 60.0 },
  props: [
    // Cối xay gió đặt đúng khoảng đất trống trên đồi phía Bắc
    tallProp(`${ASSET_BASE.village_aru}/windmill.png`, 83.3, 48.1, 11.6, 2.6),
    // 2 căn nhà nông dân đặt gọn trên 2 khoảng sân đất phía Tây và phía Đông + bụi hoa ôm chân nhà
    house(`${ASSET_BASE.village_aru}/house.png`, 58.6, 59.5, 9.2, 3.4),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 54.6, 61.2, 2.3, 0),
    house(`${ASSET_BASE.village_aru}/house.png`, 98.2, 60.0, 9.0, 3.3),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 102.0, 61.5, 2.2, 0),
    // 2 sạp chợ nhỏ hai bên quảng trường lát đá giữa làng
    smallProp(`${ASSET_BASE.village_aru}/stall.png`, 68.3, 57.5, 4.0, 1.3),
    smallProp(`${ASSET_BASE.village_aru}/stall.png`, 78.0, 61.0, 4.0, 1.3),
    // 5 cụm cây vừa đủ ôm rìa các thảm cỏ xanh (không gây rối mắt)
    bigTree(`${ASSET_BASE.village_aru}/tree.png`, 56.0, 51.0, 7.2, 0.9),
    bigTree(`${ASSET_BASE.village_aru}/tree.png`, 93.0, 50.1, 7.2, 0.9),
    bigTree(`${ASSET_BASE.village_aru}/tree.png`, 104.4, 63.0, 7.0, 0.9),
    bigTree(`${ASSET_BASE.village_aru}/tree.png`, 55.1, 65.9, 6.8, 0.9),
    bigTree(`${ASSET_BASE.village_aru}/tree.png`, 94.5, 68.5, 6.8, 0.9),
  ],
  npcs: [
    { id: 'aru_elder', name: 'Trưởng Làng Aru', x: 73.6, z: 60.0, role: 'Giao nhiệm vụ làng' },
    { id: 'aru_merchant', name: 'Thương Nhân Aru', x: 69.2, z: 61.5, role: 'Mua bán & đổi Zeni' },
    { id: 'aru_child', name: 'Cô Bé Làng Aru', x: 79.8, z: 54.1, role: 'Trò chuyện' },
  ],
  mobSpawns: [
    // Bãi 1 — Đồi Cỏ Tây-Bắc: Robot Tuần Tra & Côn Đồ (4 con tách hẳn lên phía trên-trái đảo)
    { name: 'Robot Tuần Tra Đỏ', spriteKind: 'pirate', x: 61.5, z: 49.5, powerTier: 2 },
    { name: 'Robot Tuần Tra Đỏ', spriteKind: 'pirate', x: 66.8, z: 47.6, powerTier: 2 },
    { name: 'Côn Đồ Làng', spriteKind: 'pirate', x: 70.6, z: 50.5, powerTier: 1 },
    { name: 'Côn Đồ Làng', spriteKind: 'pirate', x: 64.5, z: 52.6, powerTier: 1 },
    // Bãi 2 — Thảm Cỏ Phía Nam-Đông: Gấu Ăn Cướp & Boss Tướng Cướp Gấu (4 con ở phía dưới-phải đảo)
    { name: 'Gấu Ăn Cướp', spriteKind: 'bear', x: 77.5, z: 69.5, powerTier: 1 },
    { name: 'Gấu Ăn Cướp', spriteKind: 'bear', x: 83.5, z: 72.2, powerTier: 1 },
    { name: 'Gấu Ăn Cướp', spriteKind: 'bear', x: 89.2, z: 69.8, powerTier: 2, isElite: true },
    { name: 'Tướng Cướp Gấu', spriteKind: 'bear', x: 83.2, z: 67.2, powerTier: 2, isBoss: true },
  ],
};

// =====================================================================================
// Ô 01: LÀNG KHỞI HÀNH (BÁN ĐẢO NAM + XÓM VEN VỊNH TÂY + NÚI ĐÁ MESA & THÁC NƯỚC ĐÔNG)
// tâm (110, -27) • slot01_arrival.png 128 × 128 • khớp chuẩn Ô 01 trong earthWorldBlueprint.ts
// =====================================================================================

/** Đường bờ thật của slot01_arrival.png (tâm 110, -27 • 128 × 128), ôm sát bờ cát & vách đá bán đảo */
const ARRIVAL_SHORE_POINTS: Pt[] = [
  // Bờ Bắc qua cầu gỗ sang Ô 03 (Rừng Paozu)
  { x: 74.0, z: -90.0 }, { x: 118.0, z: -90.0 }, { x: 132.0, z: -80.0 }, { x: 148.0, z: -78.0 },
  { x: 158.0, z: -68.0 }, { x: 170.0, z: -68.0 }, { x: 170.0, z: -32.0 }, { x: 156.0, z: -32.0 },
  // Vịnh thác nước & bờ cát Đông xuống mũi Đông-Nam
  { x: 140.0, z: -32.0 }, { x: 132.0, z: -22.0 }, { x: 134.0, z: -12.0 }, { x: 144.0, z: -5.0 },
  { x: 150.0, z: 4.0 }, { x: 144.0, z: 14.0 }, { x: 132.0, z: 22.0 }, { x: 118.0, z: 26.0 },
  // Bờ Nam & bãi cát Tây-Nam
  { x: 102.0, z: 24.0 }, { x: 92.0, z: 16.0 }, { x: 76.0, z: 14.0 }, { x: 64.0, z: 10.0 },
  { x: 58.0, z: 2.0 }, { x: 64.0, z: -8.0 }, { x: 78.0, z: -14.0 },
  // Vịnh cát Tây lên Xóm Ven Vịnh Tây & bờ sông Tây-Bắc
  { x: 82.0, z: -22.0 }, { x: 78.0, z: -30.0 }, { x: 62.0, z: -36.0 }, { x: 58.0, z: -44.0 },
  { x: 68.0, z: -52.0 }, { x: 84.0, z: -56.0 }, { x: 92.0, z: -64.0 }, { x: 74.0, z: -72.0 },
  { x: 78.0, z: -80.0 },
];

/** Các vách đá dựng đứng & Quả Núi Đá Mesa + Thác Nước trên slot01_arrival.png (đi bộ trượt mượt, bay [F] vượt qua tự do) */
const ARRIVAL_CLIFF_POLYS: Pt[][] = [
  // 1. Vách đá mặt Tây & Nam của Quả Núi Đá Mesa (bay [F] đậu lên đỉnh cỏ phẳng (136, -69) được!)
  [
    { x: 112.0, z: -55.0 }, { x: 120.0, z: -47.0 }, { x: 132.0, z: -40.0 }, { x: 144.0, z: -40.0 },
    { x: 150.0, z: -52.0 }, { x: 146.0, z: -63.0 }, { x: 134.0, z: -61.0 }, { x: 122.0, z: -62.0 },
    { x: 116.0, z: -67.0 },
  ],
  // 2. Bậc đá thềm cỏ dưới chân núi Mesa
  [
    { x: 98.0, z: -46.0 }, { x: 108.0, z: -40.0 }, { x: 122.0, z: -37.0 }, { x: 134.0, z: -36.0 },
    { x: 136.0, z: -32.0 }, { x: 120.0, z: -32.0 }, { x: 106.0, z: -35.0 }, { x: 97.0, z: -42.0 },
  ],
  // 3. Vách đá phía Đông thác nước
  [
    { x: 155.0, z: -55.0 }, { x: 168.0, z: -55.0 }, { x: 170.0, z: -30.0 }, { x: 158.0, z: -32.0 },
  ],
  // 4. Vách đá bờ Tây-Nam
  [
    { x: 58.0, z: 1.0 }, { x: 66.0, z: 9.0 }, { x: 82.0, z: 8.0 },
    { x: 82.0, z: 4.0 }, { x: 68.0, z: 4.0 }, { x: 62.0, z: -2.0 },
  ],
  // 5. Vách đá bờ Nam
  [
    { x: 96.0, z: 17.0 }, { x: 108.0, z: 22.0 }, { x: 122.0, z: 23.0 }, { x: 134.0, z: 16.0 },
    { x: 144.0, z: 10.0 }, { x: 142.0, z: 6.0 }, { x: 128.0, z: 15.0 }, { x: 112.0, z: 18.0 },
    { x: 98.0, z: 13.0 },
  ],
  // 6. Vách đá mũi Tây-Giữa dưới Xóm Ven Vịnh Tây
  [
    { x: 58.0, z: -43.0 }, { x: 68.0, z: -37.0 }, { x: 80.0, z: -35.0 },
    { x: 78.0, z: -32.0 }, { x: 66.0, z: -33.0 }, { x: 57.0, z: -39.0 },
  ],
];

const VILLAGE_ARRIVAL: CustomZoneLayout = {
  zoneId: 'village_arrival',
  bannerTitle: 'LÀNG KHỞI HÀNH',
  bannerSub: 'Bán Đảo Nam · Xóm Ven Sông & Thác Núi Đông',
  center: { x: 110, z: -27 },
  bounds: { minX: 46, maxX: 174, minZ: -91, maxZ: 37 },
  landShape: { kind: 'polygon', points: chaikinClosed(ARRIVAL_SHORE_POINTS, 1) },
  cliffPolys: ARRIVAL_CLIFF_POLYS,
  groundMode: 'image',
  groundSrc: `${ASSET_BASE.village_arrival}/slot01_arrival.png`,
  imageSize: { w: 128, h: 128 },
  fallbackColor: '#5c9348',
  spawn: { x: 114.0, z: 0.0 },
  props: [
    // Cầu gỗ lớn bắc qua con sông xanh nối lên Ô 03 (Rừng Paozu) — lật ngang thuận theo đường đất Tây Bắc–Đông Nam
    tallProp(`${ASSET_BASE.village_arrival}/wood_bridge.png`, 95.2, -61.0, 11.0, 0, true),
    // Cổng làng đặt ngay eo đường dẫn từ Làng Khởi Hành lên Xóm Ven Vịnh Tây
    tallProp(`${ASSET_BASE.village_arrival}/gate.png`, 99.5, -26.0, 10.6, 0),
    // Nhà Lò Rèn & Quán Trọ phía sau NPC Thợ Rèn Làng & Bà Chủ Quán Trọ + bụi hoa ôm chân tường
    house(`${ASSET_BASE.village_arrival}/forge_shop.png`, 125.0, -9.8, 9.4, 3.4),
    smallProp(`${ASSET_BASE.kame_island}/bush.png`, 120.2, -8.2, 2.3, 0),
    // Nhà dân Làng Khởi Hành đặt gọn trên các thảm cỏ quanh quảng trường
    house(`${ASSET_BASE.village_arrival}/house.png`, 90.0, -6.0, 9.0, 3.3),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 86.2, -4.3, 2.2, 0),
    house(`${ASSET_BASE.village_arrival}/house.png`, 136.5, -1.5, 9.0, 3.3),
    smallProp(`${ASSET_BASE.kame_island}/bush.png`, 140.4, 0.2, 2.3, 0),
    house(`${ASSET_BASE.village_arrival}/house.png`, 109.5, 11.5, 8.8, 3.2),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 105.6, 13.0, 2.2, 0),
    // Giếng làng ven quảng trường đất tròn
    smallProp(`${ASSET_BASE.village_arrival}/well.png`, 107.0, 1.5, 3.8, 1.3),
    // Xóm Ven Vịnh Tây (nhà làng trên bãi đất phẳng ven vịnh Tây — chừa thoáng lối lên cầu sông)
    house(`${ASSET_BASE.village_arrival}/house.png`, 76.5, -45.5, 8.8, 3.2),
    // Bến tàu gỗ tại bờ vịnh Tây (nhìn sang Đảo Kame) & bờ vịnh Đông (nhìn lên thác nước!)
    tallProp(`${ASSET_BASE.village_arrival}/pier.png`, 81.5, -22.5, 4.6, 0),
    tallProp(`${ASSET_BASE.village_arrival}/pier.png`, 128.5, -19.5, 4.6, 0),
    // Hàng rào hoa cỏ & đèn lồng dọc lối vào quảng trường và ven nhà làng
    smallProp(`${ASSET_BASE.village_arrival}/fence_flowers.png`, 102.5, -3.5, 3.2, 0.6),
    smallProp(`${ASSET_BASE.village_arrival}/fence_flowers.png`, 122.5, 4.0, 3.2, 0.6),
    smallProp(`${ASSET_BASE.village_arrival}/fence_flowers.png`, 131.5, -7.5, 3.2, 0.6),
    smallProp(`${ASSET_BASE.village_arrival}/fence_flowers.png`, 83.5, -43.0, 3.2, 0.6),
    // Cây làng & rừng thông ven chân núi đá Mesa (đung đưa theo gió, không che đường mòn & thác nước)
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 74.0, -3.5, 6.8, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 86.0, 3.5, 6.6, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 117.5, -18.5, 6.8, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 143.0, 2.5, 6.6, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 124.5, 13.5, 6.6, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 67.5, -44.0, 6.6, 0.9),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 104.5, -45.5, 7.0, 0.9),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 112.5, -72.0, 7.2, 0.9),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 141.0, -74.0, 7.0, 0.9),
  ],
  npcs: [
    { id: 'arrival_elder', name: 'Trưởng Làng Khởi Hành', x: 113.5, z: -1.5, role: 'Hướng dẫn tân thủ' },
    { id: 'arrival_innkeep', name: 'Bà Chủ Quán Trọ', x: 122.0, z: -5.0, role: 'Bán vật phẩm tân thủ' },
    { id: 'arrival_smith', name: 'Thợ Rèn Làng', x: 127.5, z: -4.5, role: 'Rèn trang bị' },
  ],
  mobSpawns: [
    // Bãi 1 — Thảm cỏ Tây-Nam Làng Khởi Hành
    { name: 'Khủng Long Con', spriteKind: 'dino', x: 72.5, z: -1.0, powerTier: 1 },
    { name: 'Khủng Long Con', spriteKind: 'dino', x: 80.5, z: -4.5, powerTier: 1 },
    { name: 'Sói Xám Rừng', spriteKind: 'bear', x: 96.5, z: 7.5, powerTier: 1 },
    // Bãi 2 — Thảm cỏ Đông & Nam quảng trường
    { name: 'Heo Rừng Nhỏ', spriteKind: 'bear', x: 116.5, z: -12.0, powerTier: 1 },
    { name: 'Heo Rừng Nhỏ', spriteKind: 'bear', x: 129.0, z: 5.5, powerTier: 1 },
    { name: 'Sói Xám Rừng', spriteKind: 'bear', x: 118.0, z: 11.5, powerTier: 1 },
    // Bãi 3 — Xóm Ven Vịnh Tây & Chân Núi Đá Mesa
    { name: 'Sói Xám Rừng', spriteKind: 'bear', x: 89.5, z: -38.0, powerTier: 1 },
    { name: 'Khủng Long Bay', spriteKind: 'dino', x: 108.5, z: -48.0, powerTier: 2 },
    { name: 'Lính Tuần Tra Red Ribbon', spriteKind: 'pirate', x: 105.5, z: -61.5, powerTier: 2, isElite: true },
    // Bãi ẩn trên đỉnh Núi Đá Mesa (dùng [F] bay lên săn Tinh Anh!)
    { name: 'Thợ Săn Đột Kích', spriteKind: 'pirate', x: 135.5, z: -69.5, powerTier: 2, isElite: true },
  ],
};

// =====================================================================================
// Ô 02: ĐỒI HOA CÚC (CHUYỂN TIẾP SA MẠC YAMCHA → RỪNG PAOZU, BỜ BIỂN NAM HƯỚNG ĐẢO KAME)
// tâm (-2, -84) • slot02_chrysanthemum.png 102 × 102 • khớp chuẩn Ô 02 trong earthWorldBlueprint.ts
// =====================================================================================

const CHRYSANTHEMUM_SHORE_POINTS: Pt[] = [
  { x: -47.0, z: -158.0 }, { x: 51.0, z: -158.0 }, { x: 51.0, z: -75.0 },
  { x: 38.0, z: -73.0 }, { x: 22.0, z: -76.0 }, { x: 6.0, z: -71.0 },
  { x: -12.0, z: -69.0 }, { x: -30.0, z: -71.0 }, { x: -47.0, z: -73.0 },
];

/** Vách đá sa thạch đỏ-cam phía Tây (giáp Sa Mạc Yamcha) & bờ vách đá Đông-Nam (chừa thoáng lối đường mòn) */
const CHRYSANTHEMUM_CLIFF_POLYS: Pt[][] = [
  // 1. Vách đá sa thạch Tây-Bắc
  [
    { x: -48.0, z: -157.0 }, { x: -30.0, z: -155.0 }, { x: -22.0, z: -133.0 },
    { x: -32.0, z: -117.0 }, { x: -48.0, z: -115.0 },
  ],
  // 2. Vách đá sa thạch Tây-Nam (chừa thoáng đường đất đi sang Sa Mạc Yamcha ở z = -88..-76)
  [
    { x: -48.0, z: -99.0 }, { x: -26.0, z: -97.0 }, { x: -17.0, z: -83.0 },
    { x: -32.0, z: -71.0 }, { x: -48.0, z: -73.0 },
  ],
  // 3. Vách đá ven bờ biển Đông-Nam
  [
    { x: 8.0, z: -82.0 }, { x: 28.0, z: -79.0 }, { x: 50.0, z: -77.0 },
    { x: 50.0, z: -71.0 }, { x: 26.0, z: -72.0 }, { x: 6.0, z: -77.0 },
  ],
];

const CHRYSANTHEMUM_HILL: CustomZoneLayout = {
  zoneId: 'chrysanthemum_hill',
  bannerTitle: 'ĐỒI HOA CÚC',
  bannerSub: 'Đồi Hoa Vàng · Cửa Ngõ Sa Mạc Yamcha',
  center: { x: 2.0, z: -109.0 },
  bounds: { minX: -62.0, maxX: 53.0, minZ: -252.0, maxZ: -58.0 },
  landShape: { kind: 'polygon', points: CHRYSANTHEMUM_SHORE_POINTS },
  cliffPolys: CHRYSANTHEMUM_CLIFF_POLYS,
  groundMode: 'image',
  groundSrc: `${ASSET_BASE.chrysanthemum_hill}/slot02_chrysanthemum.png`,
  imageSize: { w: 102, h: 102 },
  fallbackColor: '#5c9348',
  spawn: { x: 2.0, z: -111.0 },
  props: [
    // Cụm cây đồi hill_tree.png to-nhỏ xen kẽ ôm rìa Đồi Hoa Cúc (giữ thoáng ngã ba đường đi ở giữa)
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, -6.5, -146.0, 7.2, 0.9),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, -11.5, -143.0, 5.8, 0.8),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, 39.5, -145.5, 7.4, 0.9),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, 43.5, -140.5, 6.0, 0.8),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, 41.5, -91.5, 7.0, 0.9),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, -15.5, -120.0, 6.8, 0.9),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 20.5, -149.5, 7.0, 0.9),
    // Cụm bụi hoa cúc vàng trắng daisy_bush.png (kích thước vừa tầm đầu gối nhân vật, không khổng lồ)
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 16.0, -138.0, 2.2, 0),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 20.5, -135.5, 1.8, 0),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 34.0, -128.0, 2.3, 0),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 38.5, -125.0, 1.9, 0),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 26.5, -104.5, 2.1, 0),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 31.0, -102.0, 1.7, 0),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 4.5, -94.0, 2.1, 0),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, -12.5, -116.5, 1.9, 0),
    smallProp(`${ASSET_BASE.village_arrival}/fence_flowers.png`, 10.5, -121.0, 3.2, 0.6),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, -21.0, -108.5, 4.0, 1.3),
    // --- Cảnh quan 2 bên tuyến đường Ngã 3: Đồi Hoa Cúc (-17, -152) → Tây Đô (-16, -248) & nhánh Tây → Hố Saiyan ---
    // Bên Tây đường Bắc-Nam (x ≈ -26..-38)
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, -27.5, -162.0, 7.2, 0.9),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, -22.0, -165.5, 2.0, 0),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, -31.0, -176.0, 7.6, 0.9),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, -24.5, -181.0, 3.2, 0.9),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, -28.0, -193.0, 6.8, 0.9),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, -23.5, -197.0, 2.2, 0),
    smallProp(`${ASSET_BASE.village_arrival}/fence_flowers.png`, -24.0, -210.0, 3.0, 0.5),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, -30.5, -216.0, 7.4, 0.9),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, -24.5, -221.5, 1.9, 0),
    // Bên Đông đường Bắc-Nam (x ≈ -7..+6)
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, -10.5, -158.0, 2.1, 0),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, -5.0, -167.0, 7.4, 0.9),
    smallProp(`${ASSET_BASE.village_arrival}/fence_flowers.png`, -8.5, -176.5, 3.1, 0.5),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, -2.0, -185.0, 7.8, 0.9),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, -11.0, -190.0, 2.0, 0),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, -7.0, -203.0, 3.4, 1.0),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, -4.5, -212.0, 7.0, 0.9),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, -9.5, -220.5, 2.2, 0),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, -6.0, -231.0, 6.6, 0.9),
    smallProp(`${ASSET_BASE.village_arrival}/fence_flowers.png`, -9.0, -240.0, 3.0, 0.5),
    // Hai bên nhánh rẽ Tây Ngã 3 (-16, -234) → Hố Va Chạm Saiyan (-60, -233)
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, -26.0, -226.5, 2.0, 0),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, -36.0, -224.0, 6.4, 0.9),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, -46.0, -225.5, 3.2, 0.9),
    smallProp(`${ASSET_BASE.shared}/cactus_cluster.png`, -55.0, -225.0, 3.8, 0.8),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, -31.0, -241.5, 3.0, 0.8),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, -42.0, -243.0, 6.0, 0.9),
    smallProp(`${ASSET_BASE.shared}/cactus_cluster.png`, -53.5, -241.5, 3.6, 0.8),
  ],
  npcs: [],
  mobSpawns: [
    // Bãi 1 — Đồi Hoa Cúc phía Bắc & Đông
    { name: 'Khỉ Đột Con', spriteKind: 'bear', x: 18.0, z: -133.0, powerTier: 2 },
    { name: 'Khỉ Đột Con', spriteKind: 'bear', x: 32.0, z: -123.0, powerTier: 2 },
    { name: 'Khủng Long Bay', spriteKind: 'dino', x: 28.0, z: -99.0, powerTier: 2 },
    // Bãi 2 — Lối hẻm đá sang Sa Mạc Yamcha (phía Tây)
    { name: 'Lính Tuần Tra Red Ribbon', spriteKind: 'pirate', x: -12.0, z: -129.0, powerTier: 2 },
    { name: 'Lính Tuần Tra Red Ribbon', spriteKind: 'pirate', x: -10.0, z: -99.0, powerTier: 2 },
    { name: 'Thủ Lĩnh Cướp Đồi Hoa', spriteKind: 'pirate', x: 10.0, z: -93.0, powerTier: 3, isElite: true },
  ],
};

// =====================================================================================
// Ô 03: RỪNG PAOZU (TRUNG TÂM ĐẠI LỤC · NGÃ TƯ NỐI Ô 01 / Ô 02 / Ô 04 / Ô 05)
// tâm (76, -126) • slot03_paozu.png 112 × 112 • khớp chuẩn Ô 03 trong earthWorldBlueprint.ts
// =====================================================================================

const PAOZU_SHORE_POINTS: Pt[] = [
  { x: 42.0, z: -182.0 }, { x: 154.0, z: -182.0 }, { x: 154.0, z: -70.0 }, { x: 42.0, z: -70.0 },
];

/** Các dãy vách đá & cột núi Mount Paozu trên slot03_paozu.png (chừa thoáng ngã tư đường & sân Nhà Goku) */
const PAOZU_CLIFF_POLYS: Pt[][] = [
  // 1. Dãy vách đá & cột núi Tây-Bắc Mount Paozu (khớp sát rìa vách đá sau khi hoà mềm với Đồi Hoa Cúc)
  [
    { x: 50.0, z: -180.0 }, { x: 104.0, z: -180.0 }, { x: 108.0, z: -168.0 },
    { x: 92.0, z: -156.0 }, { x: 86.0, z: -146.0 }, { x: 62.0, z: -136.0 },
    { x: 52.0, z: -120.0 }, { x: 49.0, z: -126.0 },
  ],
  // 2. Dãy vách đá bậc thang Đông-Bắc Mount Paozu
  [
    { x: 130.0, z: -180.0 }, { x: 154.0, z: -180.0 }, { x: 154.0, z: -140.0 },
    { x: 128.0, z: -144.0 }, { x: 116.0, z: -156.0 }, { x: 124.0, z: -168.0 },
  ],
];

const PAOZU_FOREST: CustomZoneLayout = {
  zoneId: 'paozu_forest',
  bannerTitle: 'RỪNG PAOZU',
  bannerSub: 'Nhà Goku · Thung Lũng Núi Paozu',
  center: { x: 98.0, z: -126.0 },
  bounds: { minX: 42.0, maxX: 154.0, minZ: -182.0, maxZ: -70.0 },
  landShape: { kind: 'polygon', points: PAOZU_SHORE_POINTS },
  cliffPolys: PAOZU_CLIFF_POLYS,
  groundMode: 'image',
  groundSrc: `${ASSET_BASE.paozu_forest}/slot03_paozu.png`,
  imageSize: { w: 112, h: 112 },
  fallbackColor: '#5c9348',
  spawn: { x: 94.0, z: -118.0 },
  props: [
    // Nhà Goku đặt trên trảng cỏ thoáng phía Tây-Bắc ngã tư trung tâm Rừng Paozu + bụi hoa ôm chân nhà
    house(`${ASSET_BASE.paozu_forest}/goku_house.png`, 84.5, -130.5, 9.8, 3.5),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 80.2, -128.5, 2.3, 0),
    smallProp(`${ASSET_BASE.kame_island}/bush.png`, 89.2, -128.8, 2.3, 0),
    // Lều trại & đống lửa hai bên thung lũng
    smallProp(`${ASSET_BASE.paozu_forest}/camp.png`, 74.5, -121.5, 3.8, 1.3),
    smallProp(`${ASSET_BASE.paozu_forest}/camp.png`, 120.5, -135.5, 3.6, 1.2),
    // Hàng rào hoa ven sân Nhà Goku
    smallProp(`${ASSET_BASE.village_arrival}/fence_flowers.png`, 77.0, -126.0, 3.2, 0.6),
    // Cụm đá bờ vịnh & cây ven mép nối liền vách đá Đồi Hoa Cúc sang mũi đất Làng Khởi Hành
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, 54.0, -75.5, 4.6, 1.4),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, 62.5, -74.0, 4.2, 1.3),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, 70.0, -72.0, 3.8, 1.2),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 58.0, -76.5, 2.8, 0),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, 65.5, -76.0, 6.4, 0.9),
    // Đá núi rải quanh rìa vách
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, 66.0, -114.0, 4.2, 1.4),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, 130.0, -126.0, 4.4, 1.4),
    // Rừng thông Paozu (đung đưa theo gió, ôm rìa thung lũng & chừa thoáng 4 trục đường)
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 48.0, -152.0, 7.2, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 46.5, -138.0, 6.8, 0.95),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 49.5, -124.5, 6.6, 0.9),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 70.0, -135.5, 7.2, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 96.0, -142.5, 7.4, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 118.0, -146.5, 7.2, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 136.0, -134.5, 7.0, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 140.0, -112.0, 7.0, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 58.0, -104.0, 6.8, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 74.0, -88.0, 7.0, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 110.0, -96.0, 7.0, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 126.0, -84.0, 6.8, 0.95),
  ],
  npcs: [
    { id: 'paozu_goku', name: 'Goku', x: 89.5, z: -125.5, role: 'Chiến binh nhà Paozu' },
    { id: 'paozu_chichi', name: 'Chi Chi', x: 80.0, z: -125.5, role: 'Quản gia nhà Goku' },
  ],
  mobSpawns: [
    // Bãi 1 — Sườn Nam & Tây gần lối sang Đồi Hoa Cúc
    { name: 'Khủng Long Bay', spriteKind: 'dino', x: 68.0, z: -96.0, powerTier: 2 },
    { name: 'Khủng Long Bay', spriteKind: 'dino', x: 80.0, z: -84.0, powerTier: 2 },
    { name: 'Khỉ Đột Con', spriteKind: 'bear', x: 60.0, z: -116.0, powerTier: 2 },
    // Bãi 2 — Ven suối Đông-Nam & lối sang Hang Rồng
    { name: 'Hổ Răng Kiếm', spriteKind: 'bear', x: 118.0, z: -110.0, powerTier: 2 },
    { name: 'Hổ Răng Kiếm', spriteKind: 'bear', x: 130.0, z: -118.0, powerTier: 2 },
    { name: 'Lính Tuần Tra Red Ribbon', spriteKind: 'pirate', x: 108.0, z: -102.0, powerTier: 3, isElite: true },
    // Bãi 3 — Hẻm Bắc dẫn lên Tháp Karin (Boss Khủng Long Bạo Chúa)
    { name: 'Khủng Long Bay', spriteKind: 'dino', x: 106.0, z: -148.0, powerTier: 2 },
    { name: 'Hổ Răng Kiếm', spriteKind: 'bear', x: 114.0, z: -162.0, powerTier: 3, isElite: true },
    { name: 'Khủng Long Bạo Chúa', spriteKind: 'boss_dragon', x: 120.0, z: -138.0, powerTier: 3, isBoss: true },
  ],
};

// =====================================================================================
// Ô 04: THÁP KARIN (THÁNH ĐỊA KARIN · DÃY NÚI TUYẾT BẮC · QUẢNG TRƯỜNG ĐÁ TRÒN)
// tâm (144, -214) • slot04_karin.png 96 × 96 • nối thẳng đường Bắc từ Ô 03 (Rừng Paozu)
// =====================================================================================

const KARIN_SHORE_POINTS: Pt[] = [
  { x: 96, z: -262 }, { x: 192, z: -262 }, { x: 192, z: -166 }, { x: 96, z: -166 },
];

/** Dãy núi tuyết bao quanh phía Bắc & vách đá bậc thang hai bên Thánh Địa Karin (đi bộ trượt mượt, bay [F] vượt đỉnh tuyết!) */
const KARIN_CLIFF_POLYS: Pt[][] = [
  // 1. Dãy núi đỉnh tuyết Tây-Bắc & Bắc
  [
    { x: 96.0, z: -262.0 }, { x: 165.0, z: -262.0 }, { x: 160.0, z: -246.0 },
    { x: 138.0, z: -242.0 }, { x: 128.0, z: -233.0 }, { x: 108.0, z: -232.0 },
    { x: 96.0, z: -236.0 },
  ],
  // 2. Dãy núi đỉnh tuyết Đông-Bắc & vách đá bậc thang phía Đông
  [
    { x: 156.0, z: -258.0 }, { x: 192.0, z: -258.0 }, { x: 192.0, z: -218.0 },
    { x: 174.0, z: -222.0 }, { x: 166.0, z: -232.0 }, { x: 149.0, z: -242.0 },
  ],
  // 3. Mỏm vách đá Đông-Nam (trên lối đường sang Ô 05 Hang Rồng)
  [
    { x: 177.0, z: -213.0 }, { x: 192.0, z: -213.0 }, { x: 192.0, z: -199.0 }, { x: 175.0, z: -201.0 },
  ],
  // 4. Bậc đá Tây-Nam (trái lối đường từ Rừng Paozu lên)
  [
    { x: 96.0, z: -197.0 }, { x: 118.0, z: -195.0 }, { x: 116.0, z: -181.0 }, { x: 96.0, z: -178.0 },
  ],
];

const KARIN_HIGHLANDS: CustomZoneLayout = {
  zoneId: 'karin_tower',
  bannerTitle: 'THÁNH ĐỊA KARIN',
  bannerSub: 'Tháp Karin · Thần Điện Thượng Đế',
  center: { x: 144, z: -214 },
  bounds: { minX: 96, maxX: 192, minZ: -262, maxZ: -166 },
  landShape: { kind: 'polygon', points: KARIN_SHORE_POINTS },
  cliffPolys: KARIN_CLIFF_POLYS,
  groundMode: 'image',
  groundSrc: `${ASSET_BASE.karin_highlands}/slot04_karin.png`,
  imageSize: { w: 96, h: 96 },
  fallbackColor: '#5c9348',
  spawn: { x: 144.0, z: -198.0 },
  props: [
    // Tháp Karin đặt chính tâm quảng trường lát đá tròn của slot04_karin.png
    tallProp(`${ASSET_BASE.karin_highlands}/karin_tower.png`, 144.0, -211.0, 24.5, 3.2),
    // Lều Bộ Tộc Upa đặt trên trảng cỏ thoáng phía Tây-Bắc quảng trường + bụi cỏ ôm chân lều
    house(`${ASSET_BASE.karin_highlands}/upa_tent.png`, 123.5, -219.5, 8.4, 2.5),
    smallProp(`${ASSET_BASE.kame_island}/bush.png`, 119.8, -218.0, 2.2, 0),
    // Bệ Đá Rồng Thần đặt trên trảng cỏ linh thiêng phía Đông-Bắc quảng trường
    smallProp(`${ASSET_BASE.karin_highlands}/dragon_altar.png`, 163.5, -219.0, 6.6, 2.2),
    // Rừng thông & cây xanh ôm rìa chân núi tuyết (chừa thoáng quảng trường & 3 trục đường)
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 112.0, -226.0, 7.2, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 134.0, -231.0, 7.4, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 154.0, -230.0, 7.2, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 170.0, -212.0, 7.0, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 114.0, -206.0, 6.8, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 160.0, -196.0, 7.0, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 136.0, -182.0, 6.8, 0.95),
    smallProp(`${ASSET_BASE.paozu_forest}/camp.png`, 128.0, -213.0, 3.6, 1.2),
  ],
  npcs: [],
  mobSpawns: [
    // Bãi 1 — Sườn cỏ Nam & Tây Thánh Địa
    { name: 'Khỉ Đột Khổng Lồ', spriteKind: 'bear', x: 126.0, z: -194.0, powerTier: 4 },
    { name: 'Khỉ Đột Khổng Lồ', spriteKind: 'bear', x: 118.0, z: -202.0, powerTier: 4 },
    // Bãi 2 — Lối sang Hang Rồng phía Đông-Nam
    { name: 'Lính Gác Thánh Địa', spriteKind: 'pirate', x: 162.0, z: -204.0, powerTier: 4, isElite: true },
    { name: 'Lính Gác Thánh Địa', spriteKind: 'pirate', x: 154.0, z: -190.0, powerTier: 4 },
    // Bãi 3 — Trảng cỏ cao phía Bắc (dưới chân dãy núi tuyết)
    { name: 'Khỉ Đột Khổng Lồ', spriteKind: 'bear', x: 144.0, z: -232.0, powerTier: 5, isElite: true },
  ],
};

/** 7 khu vực Trái Đất thuộc Thế Giới Mở liền mạch */
// =====================================================================================
// Ô 05: HANG RỒNG (HẺM NÚI ĐÁ CỔ · ĐẤU TRƯỜNG BOSS RỒNG ĐÁ · VỊNH BIỂN ĐÔNG-NAM)
// tâm (207, -153) • slot05_dragon_cave.png 118 × 118 • nối thẳng Ô 03 (Paozu) & Ô 04 (Tháp Karin)
// =====================================================================================

const DRAGON_CAVE_SHORE_POINTS: Pt[] = [
  { x: 148.0, z: -212.0 }, { x: 266.0, z: -212.0 }, { x: 266.0, z: -124.0 },
  { x: 256.0, z: -116.0 }, { x: 242.0, z: -108.0 }, { x: 226.0, z: -98.0 },
  { x: 212.0, z: -94.0 }, { x: 148.0, z: -94.0 },
];

/** Vách đá hẻm núi hình chữ U bao quanh đấu trường Hang Rồng (chừa thoáng 2 lối đường từ Paozu & Karin + lối ra biển Đông-Nam) */
const DRAGON_CAVE_CLIFF_POLYS: Pt[][] = [
  // 1. Vách đá cao phía Bắc & Đông-Bắc sau Cửa Hang Rồng
  [
    { x: 176.0, z: -196.0 }, { x: 214.0, z: -206.0 }, { x: 264.0, z: -208.0 },
    { x: 264.0, z: -158.0 }, { x: 244.0, z: -162.0 }, { x: 236.0, z: -174.0 },
    { x: 212.0, z: -176.0 }, { x: 184.0, z: -176.0 },
  ],
  // 2. Mỏm vách đá phía Tây đấu trường (giữa lối đường Karin và lối đường Paozu)
  [
    { x: 152.0, z: -178.0 }, { x: 172.0, z: -176.0 }, { x: 176.0, z: -158.0 },
    { x: 168.0, z: -152.0 }, { x: 150.0, z: -160.0 },
  ],
  // 3. Mỏm vách đá ven vịnh biển Đông-Nam
  [
    { x: 234.0, z: -138.0 }, { x: 262.0, z: -140.0 }, { x: 262.0, z: -124.0 },
    { x: 240.0, z: -124.0 }, { x: 226.0, z: -132.0 },
  ],
];

const DRAGON_CAVE_LAYOUT: CustomZoneLayout = {
  zoneId: 'dragon_cave',
  bannerTitle: 'HANG RỒNG',
  bannerSub: 'Hẻm Núi Đá Cổ · Sào Huyệt Rồng Đá',
  center: { x: 207.0, z: -153.0 },
  bounds: { minX: 148.0, maxX: 266.0, minZ: -212.0, maxZ: -94.0 },
  landShape: { kind: 'polygon', points: DRAGON_CAVE_SHORE_POINTS },
  cliffPolys: DRAGON_CAVE_CLIFF_POLYS,
  groundMode: 'image',
  groundSrc: `${ASSET_BASE.karin_highlands}/slot05_dragon_cave.png`,
  imageSize: { w: 118, h: 118 },
  fallbackColor: '#5c9348',
  spawn: { x: 188.0, z: -136.0 },
  props: [
    // Cửa Hang Rồng 2.5D dựng áp sát vách núi đá Bắc, nhìn thẳng xuống đấu trường đá nứt
    tallProp(`${ASSET_BASE.karin_highlands}/dragon_cave.png`, 206.0, -166.5, 16.0, 3.8),
    // Đá tảng & trại thám hiểm ven lối vào hẻm núi
    smallProp(`${ASSET_BASE.paozu_forest}/camp.png`, 178.0, -124.0, 3.6, 1.2),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, 182.0, -164.0, 4.4, 1.4),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, 230.0, -158.0, 4.4, 1.4),
    // Rừng thông & cây xanh ôm rìa đồi Tây-Nam và ven bờ vịnh Đông-Nam
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 164.0, -200.0, 7.2, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 162.0, -142.0, 7.0, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 166.0, -114.0, 7.0, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 188.0, -110.0, 6.8, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 202.0, -104.0, 6.8, 0.95),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 246.0, -148.0, 6.6, 0.9),
  ],
  npcs: [],
  mobSpawns: [
    // Bãi 1 — Lối hẻm Tây & Bắc (từ Rừng Paozu & Tháp Karin xuống)
    { name: 'Rồng Đất Con', spriteKind: 'dino', x: 178.0, z: -180.0, powerTier: 5 },
    { name: 'Rồng Đất Con', spriteKind: 'dino', x: 174.0, z: -136.0, powerTier: 5 },
    { name: 'Lính Gác Hang Cổ', spriteKind: 'pirate', x: 192.0, z: -126.0, powerTier: 5 },
    // Bãi 2 — Đấu Trường Đá Trung Tâm trước Cửa Hang Rồng (Boss Rồng Đá Hang Cổ!)
    { name: 'Rồng Đá Tinh Anh', spriteKind: 'dino', x: 192.0, z: -156.0, powerTier: 5, isElite: true },
    { name: 'Rồng Đá Tinh Anh', spriteKind: 'dino', x: 222.0, z: -154.0, powerTier: 5, isElite: true },
    { name: 'Rồng Đá Hang Cổ', spriteKind: 'boss_dragon', x: 207.0, z: -148.0, powerTier: 6, isBoss: true },
  ],
};

// =====================================================================================
// Ô 06: SA MẠC YAMCHA (ỐC ĐẢO XANH GIỮA SA MẠC · HẺM NÚI SA THẠCH ĐỎ · BỜ BIỂN NAM)
// tâm (-115, -112) • slot06_yamcha.png 152 × 152 • nối thẳng Ô 02 (Đồi Hoa Cúc) & Ô 07 (Hố Va Chạm)
// =====================================================================================

const YAMCHA_SHORE_POINTS: Pt[] = [
  { x: -191.0, z: -188.0 }, { x: -39.0, z: -188.0 }, { x: -39.0, z: -78.0 },
  { x: -64.0, z: -76.0 }, { x: -94.0, z: -64.0 }, { x: -124.0, z: -56.0 },
  { x: -158.0, z: -42.0 }, { x: -191.0, z: -36.0 },
];

/** Hẻm núi sa thạch đỏ-cam & lòng hồ Ốc Đảo (đi bộ trượt mượt ven hồ/vách đá, bay [F] vượt tự do) */
const YAMCHA_CLIFF_POLYS: Pt[][] = [
  // 1. Hẻm núi sa thạch Tây-Bắc
  [
    { x: -191.0, z: -188.0 }, { x: -124.0, z: -188.0 }, { x: -132.0, z: -168.0 },
    { x: -156.0, z: -162.0 }, { x: -168.0, z: -146.0 }, { x: -191.0, z: -146.0 },
  ],
  // 2. Hẻm núi sa thạch Đông-Bắc (chừa thoáng lối cát sang Đồi Hoa Cúc & lên Hố Va Chạm)
  [
    { x: -102.0, z: -188.0 }, { x: -39.0, z: -188.0 }, { x: -39.0, z: -120.0 },
    { x: -64.0, z: -124.0 }, { x: -84.0, z: -138.0 }, { x: -106.0, z: -156.0 },
  ],
  // 3. Mỏm vách đá ven bờ biển Đông-Nam
  [
    { x: -66.0, z: -94.0 }, { x: -39.0, z: -94.0 }, { x: -39.0, z: -80.0 }, { x: -68.0, z: -82.0 },
  ],
  // 4. Lòng hồ Ốc Đảo Xanh trung tâm (tránh đi bộ xuống nước, bay [F] lướt qua mặt hồ!)
  [
    { x: -134.0, z: -126.0 }, { x: -104.0, z: -126.0 }, { x: -87.0, z: -115.0 },
    { x: -90.0, z: -101.0 }, { x: -114.0, z: -95.0 }, { x: -138.0, z: -99.0 },
    { x: -147.0, z: -112.0 },
  ],
];

const YAMCHA_DESERT_LAYOUT: CustomZoneLayout = {
  zoneId: 'yamcha_desert',
  bannerTitle: 'SA MẠC YAMCHA',
  bannerSub: 'Ốc Đảo Xanh · Hẻm Núi Sa Thạch Đỏ',
  center: { x: -115.0, z: -112.0 },
  bounds: { minX: -191.0, maxX: -39.0, minZ: -188.0, maxZ: -36.0 },
  landShape: { kind: 'polygon', points: YAMCHA_SHORE_POINTS },
  cliffPolys: YAMCHA_CLIFF_POLYS,
  groundMode: 'image',
  groundSrc: `${ASSET_BASE.yamcha_desert}/slot06_yamcha.png`,
  imageSize: { w: 152, h: 152 },
  fallbackColor: '#e2bc76',
  spawn: { x: -78.0, z: -106.0 },
  props: [
    // Cụm dừa + đá sa mạc desert_palm_rock.png ôm sát quanh bờ Ốc Đảo Xanh
    bigTree(`${ASSET_BASE.shared}/desert_palm_rock.png`, -138.0, -127.5, 8.6, 1.4),
    bigTree(`${ASSET_BASE.shared}/desert_palm_rock.png`, -95.0, -127.0, 8.4, 1.4),
    bigTree(`${ASSET_BASE.shared}/desert_palm_rock.png`, -149.5, -107.0, 8.0, 1.3),
    bigTree(`${ASSET_BASE.shared}/desert_palm_rock.png`, -92.5, -93.0, 8.2, 1.3),
    // Điểm thêm dừa đơn xen kẽ quanh rìa cỏ ốc đảo
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, -118.0, -132.5, 8.2, 0.9),
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, -82.5, -112.0, 7.6, 0.9),
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, -126.0, -90.5, 7.8, 0.9),
    // Cụm xương rồng sa mạc cactus_cluster.png rải tự nhiên quanh đồi cát & lối hẻm (chừa thoáng trục đường)
    smallProp(`${ASSET_BASE.shared}/cactus_cluster.png`, -168.0, -126.0, 4.6, 1.1),
    smallProp(`${ASSET_BASE.shared}/cactus_cluster.png`, -174.0, -118.5, 3.6, 0.9),
    smallProp(`${ASSET_BASE.shared}/cactus_cluster.png`, -164.0, -82.0, 4.4, 1.1),
    smallProp(`${ASSET_BASE.shared}/cactus_cluster.png`, -136.0, -72.0, 4.2, 1.0),
    smallProp(`${ASSET_BASE.shared}/cactus_cluster.png`, -112.0, -162.0, 4.4, 1.1),
    smallProp(`${ASSET_BASE.shared}/cactus_cluster.png`, -74.0, -124.0, 4.0, 1.0),
    smallProp(`${ASSET_BASE.shared}/cactus_cluster.png`, -58.0, -102.0, 3.8, 0.9),
    // Trại Cướp Sa Mạc quanh ốc đảo
    smallProp(`${ASSET_BASE.paozu_forest}/camp.png`, -148.0, -134.0, 4.0, 1.3),
    smallProp(`${ASSET_BASE.paozu_forest}/camp.png`, -94.0, -138.0, 3.8, 1.2),
  ],
  npcs: [],
  mobSpawns: [
    // Bãi 1 — Đồi cát Tây & Nam Ốc Đảo
    { name: 'Bò Cạp Sa Mạc', spriteKind: 'kame_crab', x: -162.0, z: -102.0, powerTier: 3 },
    { name: 'Bò Cạp Sa Mạc', spriteKind: 'kame_crab', x: -152.0, z: -84.0, powerTier: 3 },
    { name: 'Sói Sa Mạc', spriteKind: 'bear', x: -124.0, z: -76.0, powerTier: 3 },
    // Bãi 2 — Trục đường cát Đông & Bắc (lối sang Đồi Hoa Cúc & Hố Va Chạm)
    { name: 'Cướp Sa Mạc Yamcha', spriteKind: 'pirate', x: -72.0, z: -112.0, powerTier: 3 },
    { name: 'Cướp Sa Mạc Yamcha', spriteKind: 'pirate', x: -108.0, z: -154.0, powerTier: 3 },
    { name: 'Cướp Sa Mạc Tinh Anh', spriteKind: 'pirate', x: -120.0, z: -146.0, powerTier: 4, isElite: true },
    // Bãi 3 — Trại Cướp Tây-Bắc Ốc Đảo (Boss Tướng Cướp Sa Mạc)
    { name: 'Tướng Cướp Sa Mạc', spriteKind: 'pirate', x: -140.0, z: -138.0, powerTier: 4, isBoss: true },
  ],
};

// =====================================================================================
// Ô 07: HỐ VA CHẠM SAIYAN (HOANG MẠC THIÊN THẠCH · BÃI ĐÁP CHIẾN BINH XAYDA)
// tâm (-112, -238) • slot07_saiyan_crater.png 124 × 124 • nối liền khít Ô 06 (Sa Mạc Yamcha) & Ô 08 (Tây Đô)
// =====================================================================================

const SAIYAN_CRATER_SHORE_POINTS: Pt[] = [
  { x: -174.0, z: -300.0 }, { x: -50.0, z: -300.0 }, { x: -50.0, z: -176.0 }, { x: -174.0, z: -176.0 },
];

/** Các mỏm đá sa thạch 4 góc quanh Hố Va Chạm (chừa thoáng lòng hố & trục đường cát đi lại/chiến đấu!) */
const SAIYAN_CRATER_CLIFF_POLYS: Pt[][] = [
  // 1. Mỏm đá Tây-Bắc
  [
    { x: -174.0, z: -288.0 }, { x: -152.0, z: -282.0 }, { x: -154.0, z: -264.0 }, { x: -174.0, z: -262.0 },
  ],
  // 2. Mỏm đá Đông-Bắc
  [
    { x: -80.0, z: -298.0 }, { x: -50.0, z: -298.0 }, { x: -50.0, z: -266.0 }, { x: -75.0, z: -272.0 },
  ],
  // 3. Mỏm đá Tây-Nam
  [
    { x: -174.0, z: -202.0 }, { x: -144.0, z: -194.0 }, { x: -134.0, z: -176.0 }, { x: -174.0, z: -176.0 },
  ],
  // 4. Mỏm đá Đông-Nam
  [
    { x: -85.0, z: -194.0 }, { x: -50.0, z: -206.0 }, { x: -50.0, z: -176.0 }, { x: -88.0, z: -176.0 },
  ],
];

const SAIYAN_CRATER_LAYOUT: CustomZoneLayout = {
  zoneId: 'saiyan_crater',
  bannerTitle: 'HỐ VA CHẠM SAIYAN',
  bannerSub: 'Hoang Mạc Thiên Thạch · Bãi Đáp Chiến Binh Xayda',
  center: { x: -112.0, z: -238.0 },
  bounds: { minX: -174.0, maxX: -50.0, minZ: -300.0, maxZ: -176.0 },
  landShape: { kind: 'polygon', points: SAIYAN_CRATER_SHORE_POINTS },
  cliffPolys: SAIYAN_CRATER_CLIFF_POLYS,
  groundMode: 'image',
  groundSrc: `${ASSET_BASE.saiyan_crater}/slot07_saiyan_crater.png`,
  imageSize: { w: 124, h: 124 },
  fallbackColor: '#e2bc76',
  spawn: { x: -76.0, z: -210.0 },
  props: [
    // Phi thuyền tròn Saiyan (saiyan_pod.png) cắm sâu gần tâm hố va chạm thiên thạch!
    smallProp(`${ASSET_BASE.shared}/saiyan_pod.png`, -118.0, -242.0, 6.2, 2.2),
    // Xương rồng khô & đá rạn rải quanh vành ngoài hố va chạm
    smallProp(`${ASSET_BASE.shared}/cactus_cluster.png`, -154.0, -248.0, 4.4, 1.0),
    smallProp(`${ASSET_BASE.shared}/cactus_cluster.png`, -148.0, -210.0, 4.0, 0.9),
    smallProp(`${ASSET_BASE.shared}/cactus_cluster.png`, -70.0, -258.0, 4.2, 0.9),
    smallProp(`${ASSET_BASE.shared}/cactus_cluster.png`, -132.0, -190.0, 4.0, 1.0),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, -148.0, -230.0, 4.6, 1.4),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, -82.0, -254.0, 4.4, 1.3),
    smallProp(`${ASSET_BASE.paozu_forest}/camp.png`, -136.0, -270.0, 4.0, 1.2),
  ],
  npcs: [],
  mobSpawns: [
    // Bãi 1 — Rìa Tây & Bắc Hố Va Chạm (Saibaiman)
    { name: 'Saibaiman', spriteKind: 'kame_crab', x: -144.0, z: -242.0, powerTier: 5 },
    { name: 'Saibaiman', spriteKind: 'kame_crab', x: -130.0, z: -268.0, powerTier: 5 },
    { name: 'Saibaiman Tinh Anh', spriteKind: 'kame_crab', x: -94.0, z: -270.0, powerTier: 6, isElite: true },
    // Bãi 2 — Lòng Hố Va Chạm Thiên Thạch (Boss Chiến Binh Saiyan Đổ Bộ!)
    { name: 'Lính Trinh Sát Saiyan', spriteKind: 'pirate', x: -126.0, z: -230.0, powerTier: 5 },
    { name: 'Lính Trinh Sát Saiyan', spriteKind: 'pirate', x: -98.0, z: -228.0, powerTier: 5 },
    { name: 'Chiến Binh Saiyan Đổ Bộ', spriteKind: 'pirate', x: -112.0, z: -238.0, powerTier: 6, isBoss: true },
  ],
};

// =====================================================================================
// Ô 08: THÀNH PHỐ TÂY ĐÔ (ĐẠI LỘ VÒNG XUYẾN CAPSULE CORP · CÔNG VIÊN TRUNG TÂM)
// tâm (-16, -299) • slot08_west_city.png 112 × 112 • cách hẳn 1 cánh rừng sâu ~80 units phía trên Đồi Hoa Cúc & Paozu
// =====================================================================================

const WEST_CITY_SHORE_POINTS: Pt[] = [
  { x: -72.0, z: -355.0 }, { x: 40.0, z: -355.0 }, { x: 40.0, z: -243.0 }, { x: -72.0, z: -243.0 },
];

const WEST_CITY_LAYOUT: CustomZoneLayout = {
  zoneId: 'west_city',
  bannerTitle: 'THÀNH PHỐ TÂY ĐÔ',
  bannerSub: 'Tập Đoàn Capsule · Đại Lộ Vòng Xuyến',
  center: { x: -16.0, z: -299.0 },
  bounds: { minX: -72.0, maxX: 40.0, minZ: -355.0, maxZ: -243.0 },
  landShape: { kind: 'polygon', points: WEST_CITY_SHORE_POINTS },
  groundMode: 'image',
  groundSrc: `${ASSET_BASE.west_city}/slot08_west_city.png`,
  imageSize: { w: 112, h: 112 },
  fallbackColor: '#5c9348',
  spawn: { x: -16.0, z: -274.0 },
  props: [
    // Trụ Sở Chính Capsule Corp 2.5D dựng nổi chính tâm quảng trường tròn Tây Đô + cụm cây/hoa ôm chân tháp
    house(`${ASSET_BASE.west_city}/capsule_corp.png`, -16.0, -292.5, 16.5, 6.2),
    smallProp(`${ASSET_BASE.kame_island}/bush.png`, -24.5, -290.5, 2.4, 0),
    smallProp(`${ASSET_BASE.kame_island}/bush.png`, -7.5, -290.5, 2.4, 0),
    // 3 Tháp Tương Lai Tây Đô dựng trên các bệ nền quy hoạch quanh vòng xuyến
    tallProp(`${ASSET_BASE.west_city}/west_tower.png`, -33.0, -327.5, 18.0, 3.2),
    tallProp(`${ASSET_BASE.west_city}/west_tower.png`, 19.5, -321.0, 18.5, 3.2),
    tallProp(`${ASSET_BASE.west_city}/west_tower.png`, -54.0, -269.0, 17.0, 3.2),
    // 2 Đài Phun Nước đặt đúng 2 sân gạch xanh Tây-Bắc & Đông-Nam
    smallProp(`${ASSET_BASE.west_city}/city_fountain.png`, -48.5, -336.5, 6.2, 2.4),
    smallProp(`${ASSET_BASE.west_city}/city_fountain.png`, 21.0, -269.0, 6.4, 2.4),
    // Cây công viên xanh mát dọc các bãi cỏ ngoài đại lộ vòng xuyến
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, -60.0, -342.0, 6.8, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, -14.0, -338.0, 6.6, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 28.0, -338.0, 6.8, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, -60.0, -258.0, 6.6, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 30.0, -258.0, 6.8, 0.9),
    smallProp(`${ASSET_BASE.village_arrival}/fence_flowers.png`, -26.0, -264.0, 3.0, 0.5),
    smallProp(`${ASSET_BASE.village_arrival}/fence_flowers.png`, -6.0, -264.0, 3.0, 0.5),
    // Cánh rừng xanh rộng lớn (~80 units) nối giữa Tây Đô / Satan City với Đồi Hoa Cúc / Rừng Paozu
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, -46.0, -228.0, 7.4, 0.9),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, -34.0, -214.0, 7.6, 0.95),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, -44.0, -196.0, 7.2, 0.9),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, -32.0, -176.0, 6.8, 0.9),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, -2.0, -230.0, 7.2, 0.9),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 6.0, -210.0, 7.4, 0.95),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, -2.0, -184.0, 7.0, 0.9),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 22.0, -234.0, 7.6, 0.95),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, 28.0, -206.0, 7.2, 0.9),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 20.0, -178.0, 7.2, 0.95),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, 44.0, -242.0, 7.4, 0.9),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 50.0, -220.0, 7.6, 0.95),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, 42.0, -194.0, 7.0, 0.9),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 74.0, -244.0, 7.4, 0.95),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, 84.0, -224.0, 7.2, 0.9),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 68.0, -198.0, 7.4, 0.95),
    bigTree(`${ASSET_BASE.shared}/hill_tree.png`, 90.0, -198.0, 6.8, 0.9),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, -28.0, -202.0, 2.1, 0),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 10.0, -196.0, 2.0, 0),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 36.0, -218.0, 2.1, 0),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 58.0, -232.0, 1.9, 0),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 76.0, -210.0, 2.0, 0),
  ],
  npcs: [],
  mobSpawns: [
    // Bãi 1 — Công viên Tây & Bắc (Robot Red Ribbon đột nhập Tây Đô)
    { name: 'Robot Tuần Tra Tây Đô', spriteKind: 'pirate', x: -46.0, z: -324.0, powerTier: 4 },
    { name: 'Robot Tuần Tra Tây Đô', spriteKind: 'pirate', x: -44.0, z: -276.0, powerTier: 4 },
    // Bãi 2 — Đại lộ Đông & Nam
    { name: 'Người Máy Sát Thủ', spriteKind: 'pirate', x: 16.0, z: -322.0, powerTier: 5 },
    { name: 'Người Máy Sát Thủ', spriteKind: 'pirate', x: 14.0, z: -276.0, powerTier: 5, isElite: true },
  ],
};

// =====================================================================================
// Ô 09: THÀNH PHỐ SATAN (ĐẠI LỘ TRUNG TÂM · QUẢNG TRƯỜNG BÁT GIÁC & CAO ỐC HIỆN ĐẠI)
// tâm (118, -299) • slot09_satan_city.png 76 × 76 • nối qua cầu vượt sông vẽ tay từ Thành Phố Tây Đô
// =====================================================================================

const SATAN_CITY_SHORE_POINTS: Pt[] = [
  { x: 80.0, z: -337.0 }, { x: 156.0, z: -337.0 }, { x: 156.0, z: -261.0 }, { x: 80.0, z: -261.0 },
];

const SATAN_CITY_LAYOUT: CustomZoneLayout = {
  zoneId: 'satan_city',
  bannerTitle: 'THÀNH PHỐ SATAN',
  bannerSub: 'Đại Lộ Trung Tâm · Khu Cao Ốc Hiện Đại',
  center: { x: 118.0, z: -299.0 },
  bounds: { minX: 80.0, maxX: 156.0, minZ: -337.0, maxZ: -261.0 },
  landShape: { kind: 'polygon', points: SATAN_CITY_SHORE_POINTS },
  groundMode: 'image',
  groundSrc: `${ASSET_BASE.satan_city}/slot09_satan_city.png`,
  imageSize: { w: 76, h: 76 },
  fallbackColor: '#5c9348',
  spawn: { x: 118.0, z: -299.0 },
  props: [
    // 4 tòa Cao Ốc Thành Phố Satan dựng đối xứng đúng 4 bệ nền quảng trường bát giác
    tallProp(`${ASSET_BASE.west_city}/satan_tower.png`, 107.5, -309.5, 16.0, 3.0),
    tallProp(`${ASSET_BASE.west_city}/satan_tower.png`, 128.5, -309.5, 16.0, 3.0),
    tallProp(`${ASSET_BASE.west_city}/satan_tower.png`, 107.5, -285.5, 15.5, 3.0),
    tallProp(`${ASSET_BASE.west_city}/satan_tower.png`, 128.5, -285.5, 15.5, 3.0),
    // 2 tòa cao ốc rìa Bắc đại lộ
    tallProp(`${ASSET_BASE.west_city}/satan_tower.png`, 106.5, -330.0, 17.0, 3.0),
    tallProp(`${ASSET_BASE.west_city}/satan_tower.png`, 129.5, -330.0, 17.0, 3.0),
    // Tượng Vàng Anh Hùng Mr. Satan dựng hiên ngang chính tâm bệ Bắc Quảng Trường Satan + bụi hoa ôm chân bệ
    tallProp(`${ASSET_BASE.satan_city}/satan_statue.png`, 118.0, -309.5, 11.2, 2.4),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 114.8, -308.2, 2.0, 0),
    smallProp(`${ASSET_BASE.shared}/daisy_bush.png`, 121.2, -308.2, 2.0, 0),
    // Đài Phun Nước đặt đúng bệ vuông phía Nam đại lộ
    smallProp(`${ASSET_BASE.west_city}/city_fountain.png`, 118.0, -286.0, 5.2, 2.0),
    // Cây xanh công viên ven rìa Đông & Nam thành phố
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 148.0, -328.0, 6.8, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 148.0, -272.0, 6.8, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 94.0, -268.0, 6.6, 0.9),
  ],
  npcs: [],
  mobSpawns: [
    // Bãi 1 — Đại lộ Tây & Quảng trường Bắc (Quân Đoàn Ma Bư / Côn Đồ Thành Phố)
    { name: 'Côn Đồ Thành Phố Satan', spriteKind: 'pirate', x: 96.0, z: -299.0, powerTier: 5 },
    { name: 'Côn Đồ Thành Phố Satan', spriteKind: 'pirate', x: 118.0, z: -322.0, powerTier: 5 },
    // Bãi 2 — Quảng trường Đông & Nam
    { name: 'Người Máy Đột Kích', spriteKind: 'pirate', x: 138.0, z: -299.0, powerTier: 6 },
    { name: 'Người Máy Chỉ Huy', spriteKind: 'pirate', x: 118.0, z: -274.0, powerTier: 6, isElite: true },
  ],
};

// =====================================================================================
// Ô 10: VÕ ĐÀI CELL (CAO NGUYÊN SA THẠCH ĐÔNG-BẮC · CẦU THANG ĐÁ · SÀN ĐẤU GẠCH TRẮNG 4 TRỤ)
// tâm (276, -264) • slot10_cell_arena.png 104 × 104 • tách thoáng hẳn phía Đông-Bắc sau đỉnh núi Hang Rồng (Ô 05)
// =====================================================================================

const CELL_ARENA_SHORE_POINTS: Pt[] = [
  { x: 224.0, z: -316.0 }, { x: 328.0, z: -316.0 }, { x: 328.0, z: -212.0 }, { x: 224.0, z: -212.0 },
];

/** Vách đá dựng đứng 2 bên cầu thang đá lớn (chừa thoáng trọn bộ cầu thang đá Tây-Nam & sàn đấu Võ Đài Cell!) */
const CELL_ARENA_CLIFF_POLYS: Pt[][] = [
  // 1. Vách đá cao phía Tây (trái cầu thang đá)
  [
    { x: 224.0, z: -300.0 }, { x: 240.0, z: -296.0 }, { x: 236.0, z: -262.0 },
    { x: 248.0, z: -254.0 }, { x: 240.0, z: -242.0 }, { x: 224.0, z: -250.0 },
  ],
  // 2. Vách đá dựng đứng phía Nam-Đông (phải cầu thang đá)
  [
    { x: 264.0, z: -246.0 }, { x: 310.0, z: -242.0 }, { x: 324.0, z: -254.0 },
    { x: 326.0, z: -224.0 }, { x: 292.0, z: -218.0 }, { x: 262.0, z: -226.0 },
  ],
];

const CELL_ARENA_LAYOUT: CustomZoneLayout = {
  zoneId: 'cell_arena',
  bannerTitle: 'VÕ ĐÀI CELL',
  bannerSub: 'Cao Nguyên Đá Đông Bắc · Đại Hội Võ Thuật Cell Games',
  center: { x: 276.0, z: -264.0 },
  bounds: { minX: 224.0, maxX: 328.0, minZ: -316.0, maxZ: -212.0 },
  landShape: { kind: 'polygon', points: CELL_ARENA_SHORE_POINTS },
  cliffPolys: CELL_ARENA_CLIFF_POLYS,
  groundMode: 'image',
  groundSrc: `${ASSET_BASE.cell_arena}/slot10_cell_arena.png`,
  imageSize: { w: 104, h: 104 },
  fallbackColor: '#c9a46d',
  spawn: { x: 260.0, z: -256.0 },
  props: [
    // 4 Trụ Đá Võ Đài Cell 2.5D (arena_pillar.png) dựng nổi đúng 4 góc sàn đấu (không che khu vực giao chiến ở giữa!)
    tallProp(`${ASSET_BASE.shared}/arena_pillar.png`, 277.0, -293.5, 8.6, 1.0),
    tallProp(`${ASSET_BASE.shared}/arena_pillar.png`, 247.5, -273.5, 8.6, 1.0),
    tallProp(`${ASSET_BASE.shared}/arena_pillar.png`, 314.5, -278.5, 8.6, 1.0),
    tallProp(`${ASSET_BASE.shared}/arena_pillar.png`, 287.5, -252.5, 8.6, 1.0),
    // Bục Bình Luận Viên & Máy Quay Truyền Hình trực tiếp giải Cell Games ngay cạnh sàn đấu!
    smallProp(`${ASSET_BASE.world_tournament}/announcer_booth.png`, 252.0, -262.0, 5.6, 1.8),
    // 2 cụm cờ phướn Đại Hội cắm hai bên đỉnh cầu thang đá dẫn lên Võ Đài Cell
    tallProp(`${ASSET_BASE.shared}/tournament_banner.png`, 243.0, -254.5, 6.2, 0.8),
    tallProp(`${ASSET_BASE.shared}/tournament_banner.png`, 261.5, -248.0, 6.2, 0.8),
    // Đá tảng rìa cao nguyên & rừng thông dọc lối đèo nối từ Hang Rồng lên cầu thang đá
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, 250.0, -300.0, 4.2, 1.4),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, 314.0, -292.0, 4.4, 1.4),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 214.0, -222.0, 7.2, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 230.0, -216.0, 6.8, 0.95),
  ],
  npcs: [],
  mobSpawns: [
    // Bãi 1 — Sườn Cao Nguyên quanh Võ Đài (Cell Jr.)
    { name: 'Cell Jr.', spriteKind: 'pirate', x: 258.0, z: -290.0, powerTier: 7 },
    { name: 'Cell Jr.', spriteKind: 'pirate', x: 304.0, z: -284.0, powerTier: 7 },
    { name: 'Cell Jr. Tinh Anh', spriteKind: 'pirate', x: 310.0, z: -262.0, powerTier: 7, isElite: true },
    // Bãi 2 — Chính Tâm Sàn Đấu Gạch Trắng Võ Đài Cell (BOSS Cell Hoàn Hảo!)
    { name: 'Cell Hoàn Hảo', spriteKind: 'boss_dragon', x: 280.0, z: -274.0, powerTier: 8, isBoss: true },
  ],
};

// =====================================================================================
// Ô 13: ĐẢO VÕ ĐÀI THIÊN HẠ (ĐẢO PAPAYA · ĐẠI HỘI VÕ THUẬT THIÊN HẠ ĐỆ NHẤT)
// tâm (250, -13) • island_bg.png 132 × 74.25 • đảo rời thứ 3 ở vùng biển Đông-Nam
// =====================================================================================

const TOURNAMENT_SHORE_POINTS: Pt[] = [
  { x: 289.6, z: -13.7 }, { x: 297.1, z: -3.0 }, { x: 285.6, z: 3.4 }, { x: 279.1, z: 9.5 },
  { x: 269.1, z: 10.2 }, { x: 264.0, z: 15.4 }, { x: 255.9, z: 12.0 }, { x: 250.0, z: 13.6 },
  { x: 243.6, z: 14.4 }, { x: 236.3, z: 14.7 }, { x: 229.0, z: 12.6 }, { x: 220.0, z: 10.2 },
  { x: 211.0, z: 5.0 }, { x: 202.9, z: -3.0 }, { x: 209.7, z: -13.7 }, { x: 207.7, z: -23.4 },
  { x: 216.5, z: -29.9 }, { x: 221.7, z: -36.3 }, { x: 232.1, z: -36.2 }, { x: 238.6, z: -37.3 },
  { x: 244.7, z: -37.0 }, { x: 250.0, z: -36.4 }, { x: 255.3, z: -36.8 }, { x: 261.2, z: -37.0 },
  { x: 267.9, z: -36.2 }, { x: 279.7, z: -37.4 }, { x: 283.0, z: -29.6 }, { x: 292.7, z: -23.5 },
];

/** Tường thành đỏ bao quanh sân Võ Đài Thiên Hạ (chừa cổng Nam rộng 8 units đi bộ vào thẳng sàn đấu!) */
const TOURNAMENT_WALL_POLYS: Pt[][] = [
  // Tường Bắc
  [{ x: 229.0, z: -32.2 }, { x: 271.0, z: -32.2 }, { x: 271.0, z: -29.4 }, { x: 229.0, z: -29.4 }],
  // Tường Tây
  [{ x: 226.0, z: -32.0 }, { x: 230.0, z: -32.0 }, { x: 230.0, z: -4.2 }, { x: 226.0, z: -4.2 }],
  // Tường Đông
  [{ x: 270.0, z: -32.0 }, { x: 274.0, z: -32.0 }, { x: 274.0, z: -4.2 }, { x: 270.0, z: -4.2 }],
  // Tường Nam-Tây (trái cổng chính)
  [{ x: 226.0, z: -6.4 }, { x: 246.2, z: -6.4 }, { x: 246.2, z: -3.6 }, { x: 226.0, z: -3.6 }],
  // Tường Nam-Đông (phải cổng chính)
  [{ x: 253.8, z: -6.4 }, { x: 274.0, z: -6.4 }, { x: 274.0, z: -3.6 }, { x: 253.8, z: -3.6 }],
];

const WORLD_TOURNAMENT_LAYOUT: CustomZoneLayout = {
  zoneId: 'world_tournament',
  bannerTitle: 'VÕ ĐÀI THIÊN HẠ',
  bannerSub: 'Đảo Papaya · Đại Hội Võ Thuật Đệ Nhất Thiên Hạ',
  center: { x: 250.0, z: -13.0 },
  bounds: { minX: 184.0, maxX: 316.0, minZ: -51.0, maxZ: 25.0 },
  landShape: { kind: 'polygon', points: chaikinClosed(TOURNAMENT_SHORE_POINTS, 2) },
  cliffPolys: TOURNAMENT_WALL_POLYS,
  groundMode: 'image',
  groundSrc: `${ASSET_BASE.world_tournament}/island_bg.png`,
  imageSize: { w: 132, h: (132 * 720) / 1280 },
  fallbackColor: '#6b9e4b',
  spawn: { x: 250.0, z: 2.0 },
  props: [
    // Cổng Chào Đỏ Đại Hội Võ Thuật 2.5D dựng ngay cổng Nam (collideR = 0 đi bộ xuyên cổng vào sàn đấu!)
    tallProp(`${ASSET_BASE.shared}/tournament_gate.png`, 250.0, -4.0, 12.8, 0),
    // Bục Bình Luận Viên & Máy Quay Truyền Hình trong sân Võ Đài Thiên Hạ
    smallProp(`${ASSET_BASE.world_tournament}/announcer_booth.png`, 264.5, -10.5, 5.6, 1.8),
    // Các cặp Cờ Phướn & Đèn Đá Đại Hội (tournament_banner.png) xếp dọc 2 bên lối lên võ đài
    tallProp(`${ASSET_BASE.shared}/tournament_banner.png`, 241.0, 1.5, 5.6, 0.8),
    tallProp(`${ASSET_BASE.shared}/tournament_banner.png`, 259.0, 1.5, 5.6, 0.8, true),
    tallProp(`${ASSET_BASE.shared}/tournament_banner.png`, 240.5, -8.5, 5.6, 0.8),
    tallProp(`${ASSET_BASE.shared}/tournament_banner.png`, 259.5, -8.5, 5.6, 0.8, true),
    tallProp(`${ASSET_BASE.world_tournament}/tournament_flags.png`, 234.5, -24.5, 6.0, 0.8),
    tallProp(`${ASSET_BASE.world_tournament}/tournament_flags.png`, 265.5, -24.5, 6.0, 0.8, true),
    // Hàng dừa nhiệt đới đung đưa quanh bãi cỏ ngoài tường thành Đảo Papaya (không che cổng & sàn đấu)
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, 217.5, -24.0, 7.6, 0.9),
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, 220.0, -6.0, 7.4, 0.9),
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, 226.5, 4.5, 7.2, 0.9),
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, 274.5, 4.0, 7.4, 0.9),
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, 282.5, -6.5, 7.6, 0.9),
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, 280.5, -24.5, 7.4, 0.9),
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, 234.0, -34.0, 7.0, 0.9),
    bigTree(`${ASSET_BASE.kame_island}/palm.png`, 266.0, -34.0, 7.0, 0.9),
  ],
  npcs: [],
  mobSpawns: [
    // Bãi 1 — Bãi cỏ ngoài tường thành Võ Đài
    { name: 'Võ Sĩ Tham Chiến', spriteKind: 'pirate', x: 222.0, z: -15.0, powerTier: 6 },
    { name: 'Võ Sĩ Tham Chiến', spriteKind: 'pirate', x: 278.0, z: -15.0, powerTier: 6 },
    { name: 'Võ Sĩ Khí Công', spriteKind: 'pirate', x: 236.0, z: 3.5, powerTier: 7, isElite: true },
    { name: 'Võ Sĩ Khí Công', spriteKind: 'pirate', x: 264.0, z: 3.5, powerTier: 7, isElite: true },
    // Bãi 2 — Chính Tâm Sàn Đấu Võ Đài Thiên Hạ (BOSS Đương Kim Vô Địch Thiên Hạ!)
    { name: 'Đương Kim Vô Địch Thiên Hạ', spriteKind: 'pirate', x: 250.0, z: -19.5, powerTier: 8, isBoss: true },
  ],
};

export const EARTH_ZONE_LAYOUTS: Record<string, CustomZoneLayout> = {
  kame_island: KAME_ISLAND_LAYOUT,
  village_aru: VILLAGE_ARU,
  village_arrival: VILLAGE_ARRIVAL,
  chrysanthemum_hill: CHRYSANTHEMUM_HILL,
  paozu_forest: PAOZU_FOREST,
  karin_tower: KARIN_HIGHLANDS,
  dragon_cave: DRAGON_CAVE_LAYOUT,
  yamcha_desert: YAMCHA_DESERT_LAYOUT,
  saiyan_crater: SAIYAN_CRATER_LAYOUT,
  west_city: WEST_CITY_LAYOUT,
  satan_city: SATAN_CITY_LAYOUT,
  cell_arena: CELL_ARENA_LAYOUT,
  world_tournament: WORLD_TOURNAMENT_LAYOUT,
};

/** Không vẽ vệt đường vector nâu thẳng đơ đè lên địa hình vẽ tay */
export const EARTH_ROADS: Pt[][] = [];
