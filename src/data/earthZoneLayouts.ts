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

const DESIGN_IDS = ['kame_island', 'village_aru', 'village_arrival', 'paozu_forest'] as const;
/** 4 khu vực Trái Đất thuộc Thế Giới Mở liền mạch */
export const EARTH_OPEN_WORLD_ZONES: readonly string[] = DESIGN_IDS;

const ZONE_ALIASES: Record<string, string> = {
  kame: 'kame_island',
  dao_kame: 'kame_island',
  start: 'village_arrival',
  hang_rong: 'dragon_cave',
};

/** Chuẩn hoá alias id khu cũ (dao_kame, kame, start...) → id waypoint chuẩn */
export function normalizeEarthZoneId(id: string): string {
  return ZONE_ALIASES[id] ?? id;
}

/** Có thuộc 4 khu Thế Giới Mở Trái Đất không */
export function isEarthOpenWorldZone(id: string): boolean {
  return id === 'kame_island' || id === 'village_aru' || id === 'village_arrival' || id === 'paozu_forest';
}

/** Alias tiện dụng cho từng khu (asset có thể chưa có trên đĩa — renderer tự fallback) */
const ASSET_BASE = {
  kame_island: '/assets/map/earth/kame_island',
  village_arrival: '/assets/map/earth/village_arrival',
  village_aru: '/assets/map/earth/village_aru',
  paozu_forest: '/assets/map/earth/paozu_forest',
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
function tallProp(src: string, x: number, z: number, h: number, collideR = 0): CustomZoneProp {
  return { src, x, z, h, collideR };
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

const KAME_ISLAND_LAYOUT: CustomZoneLayout = {
  zoneId: 'kame_island',
  bannerTitle: 'ĐẢO KAME',
  bannerSub: 'Nhà Quy Lão · Đảo Ngọc Trai',
  center: { x: 0, z: 0 },
  bounds: { minX: -62, maxX: 62, minZ: -36, maxZ: 36 },
  // Vùng đi bộ bám sát đường bờ cát tự nhiên của island_bg.png (loại bỏ elip giả ngoài biển)
  landShape: { kind: 'polygon', points: chaikinClosed(KAME_SHORE_POINTS, 2) },
  groundMode: 'image',
  groundSrc: `${ASSET_BASE.kame_island}/island_bg.png`,
  imageSize: { w: 118, h: (118 * 720) / 1280 },
  fallbackColor: '#6b9e4b',
  spawn: { x: 0, z: 4.5 },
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
  ],
  npcs: [
    { id: 'kame_roshi', name: 'Quy Lão Kame', x: 6.2, z: 1.8, role: 'Thầy võ · Hồi đầy HP & KI', sprite: 'roshi' },
    { id: 'kame_fisher', name: 'Ngư Dân Đảo Kame', x: -11.5, z: 5.2, role: 'Ngư dân đảo Kame', sprite: 'fisher' },
  ],
  mobSpawns: [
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
  ],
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
    // 2 căn nhà nông dân đặt gọn trên 2 khoảng sân đất phía Tây và phía Đông
    house(`${ASSET_BASE.village_aru}/house.png`, 58.6, 59.5, 9.2, 3.4),
    house(`${ASSET_BASE.village_aru}/house.png`, 98.2, 60.0, 9.0, 3.3),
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
// LÀNG KHỞI HÀNH — tâm (108, 8) • bán đảo, biển phía Tây & Nam, nối bộ phía Bắc lên Paozu
// =====================================================================================

/** Biên giới chung (uốn lượn) giữa Làng Khởi Hành và Rừng Paozu — dùng chung cho cả 2 đa giác để không hở khe */
const MAINLAND_BORDER: Pt[] = [
  { x: 92, z: -25.0 },
  { x: 96, z: -26.4 },
  { x: 100, z: -25.2 },
  { x: 104, z: -26.2 },
  { x: 108, z: -25.4 },
  { x: 112, z: -26.6 },
  { x: 116, z: -25.6 },
  { x: 120, z: -26.8 },
  { x: 124, z: -25.8 },
  { x: 128, z: -26.2 },
];

const ARRIVAL_COAST: Pt[] = [
  // Bờ Đông (từ Bắc xuống Nam)
  { x: 131.0, z: -22.5 }, { x: 132.8, z: -16.0 }, { x: 131.6, z: -9.0 }, { x: 133.2, z: -2.5 },
  { x: 131.4, z: 3.5 }, { x: 132.0, z: 9.0 }, { x: 129.6, z: 14.5 }, { x: 128.4, z: 19.5 }, { x: 124.0, z: 22.0 },
  // Bờ Nam (uốn lượn)
  { x: 119.5, z: 23.6 }, { x: 115.0, z: 25.8 }, { x: 110.5, z: 24.4 }, { x: 106.5, z: 27.0 },
  { x: 102.0, z: 25.4 }, { x: 98.5, z: 27.2 }, { x: 94.6, z: 24.2 }, { x: 92.2, z: 20.4 },
  // Bờ Tây (uốn lượn, giáp biển hướng về Đảo Kame & Làng Aru)
  { x: 89.4, z: 16.8 }, { x: 87.4, z: 12.0 }, { x: 88.8, z: 6.8 }, { x: 86.8, z: 1.5 },
  { x: 87.6, z: -4.0 }, { x: 89.8, z: -9.0 }, { x: 88.2, z: -14.5 }, { x: 89.6, z: -19.5 }, { x: 91.0, z: -23.0 },
];

const VILLAGE_ARRIVAL: CustomZoneLayout = {
  zoneId: 'village_arrival',
  bannerTitle: 'LÀNG KHỞI HÀNH',
  bannerSub: 'Bán Đảo Ngọc · Cửa Ngõ Hành Trình',
  center: { x: 108, z: 8 },
  bounds: { minX: 85, maxX: 135, minZ: -30, maxZ: 29 },
  // Đường bờ: biên giới Bắc (chung với Paozu) + bờ Đông/Nam/Tây hữu cơ
  landShape: { kind: 'polygon', points: chaikinClosed([...MAINLAND_BORDER, ...ARRIVAL_COAST], 2) },
  groundMode: 'tiled',
  groundSrc: `${ASSET_BASE.village_arrival}/ground.png`,
  fallbackColor: '#5b8f47',
  spawn: { x: 108, z: 8 },
  props: [
    // Cổng làng phía Bắc trên trục đường đất ra Rừng Paozu (đi xuyên qua vòm cổng, không chặn)
    tallProp(`${ASSET_BASE.village_arrival}/gate.png`, 108, -21, 10.8, 0),
    // Nhà dân trong làng
    house(`${ASSET_BASE.village_arrival}/house.png`, 98, 2, 9.2, 3.4),
    house(`${ASSET_BASE.village_arrival}/house.png`, 118, 1, 8.8, 3.2),
    house(`${ASSET_BASE.village_arrival}/house.png`, 95, 16, 8.8, 3.2),
    // Giếng làng giữa quảng trường
    smallProp(`${ASSET_BASE.village_arrival}/well.png`, 109.5, 14.5, 3.8, 1.3),
    // Hàng cây quanh làng (đung đưa theo gió)
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 92, -8, 6.8, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 93, 14, 6.4, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 96, -16, 7.0, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 120, -15, 7.2, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 124, 2, 6.6, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 123, 16, 6.4, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 102, 20.5, 6.8, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 116, 21, 6.6, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 114, -19, 7.0, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 100, -19, 7.0, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 129, -14, 6.8, 0.9),
    bigTree(`${ASSET_BASE.village_arrival}/tree.png`, 127, 10, 6.6, 0.9),
  ],
  npcs: [
    { id: 'arrival_elder', name: 'Trưởng Làng Khởi Hành', x: 110.4, z: 10.2, role: 'Hướng dẫn tân thủ' },
    { id: 'arrival_innkeep', name: 'Bà Chủ Quán Trọ', x: 104.4, z: 8.6, role: 'Bán vật phẩm tân thủ' },
    { id: 'arrival_smith', name: 'Thợ Rèn Làng', x: 113.0, z: 8.0, role: 'Rèn trang bị' },
  ],
  mobSpawns: [
    // Bãi tân thủ nhẹ quanh rìa làng
    { name: 'Khủng Long Con', spriteKind: 'dino', x: 118, z: 16, powerTier: 1 },
    { name: 'Khủng Long Con', spriteKind: 'dino', x: 96.5, z: 17.5, powerTier: 1 },
    { name: 'Sói Xám Rừng', spriteKind: 'bear', x: 122, z: 12, powerTier: 1 },
    { name: 'Sói Xám Rừng', spriteKind: 'bear', x: 94, z: 12.5, powerTier: 1 },
    { name: 'Heo Rừng Nhỏ', spriteKind: 'bear', x: 113, z: 19.5, powerTier: 1 },
    { name: 'Heo Rừng Nhỏ', spriteKind: 'bear', x: 101, z: 19.5, powerTier: 1 },
    { name: 'Thợ Săn Đột Kích', spriteKind: 'pirate', x: 124, z: 8, powerTier: 1, isElite: true },
  ],
};

// =====================================================================================
// RỪNG PAOZU — tâm (108, -62) • nối liền Làng Khởi Hành về phía Nam, nhà Goku giữa rừng
// =====================================================================================

const PAOZU_COAST: Pt[] = [
  // Bờ Đông (từ Nam lên Bắc)
  { x: 131.5, z: -31 }, { x: 133.0, z: -37 }, { x: 134.5, z: -44 }, { x: 132.0, z: -51 },
  { x: 135.0, z: -58 }, { x: 132.6, z: -65 }, { x: 134.8, z: -72 }, { x: 131.6, z: -79 },
  { x: 133.0, z: -86 }, { x: 128.5, z: -91.5 },
  // Bờ Bắc (vòng cung rừng núi)
  { x: 124, z: -95.5 }, { x: 119, z: -98.2 }, { x: 114, z: -96.4 }, { x: 109, z: -99.0 },
  { x: 103, z: -96.8 }, { x: 98, z: -98.6 }, { x: 93, z: -95.4 }, { x: 88.5, z: -93.0 },
  // Bờ Tây (từ Bắc xuống Nam)
  { x: 86.0, z: -86 }, { x: 83.2, z: -79 }, { x: 85.4, z: -72 }, { x: 82.0, z: -65 },
  { x: 84.6, z: -58 }, { x: 81.8, z: -51 }, { x: 84.4, z: -44 }, { x: 82.6, z: -37 },
  { x: 85.4, z: -31 }, { x: 88.5, z: -27.0 },
];

const PAOZU_FOREST: CustomZoneLayout = {
  zoneId: 'paozu_forest',
  bannerTitle: 'RỪNG PAOZU',
  bannerSub: 'Nhà Goku · Rừng Núi Phía Đông',
  center: { x: 108, z: -62 },
  bounds: { minX: 80, maxX: 137, minZ: -101, maxZ: -22 },
  // Đường bờ: biên giới Nam (chung với Làng Khởi Hành, lật ngược) + bờ Đông/Bắc/Tây hữu cơ
  landShape: {
    kind: 'polygon',
    points: chaikinClosed([...MAINLAND_BORDER, ...PAOZU_COAST], 2),
  },
  groundMode: 'tiled',
  groundSrc: `${ASSET_BASE.paozu_forest}/ground.png`,
  fallbackColor: '#3f6b3a',
  spawn: { x: 108, z: -62 },
  props: [
    // Nhà Goku giữa rừng
    house(`${ASSET_BASE.paozu_forest}/goku_house.png`, 102, -68, 9.4, 3.4),
    // Lều trại & đống lửa
    smallProp(`${ASSET_BASE.paozu_forest}/camp.png`, 98.5, -61.5, 3.8, 1.3),
    smallProp(`${ASSET_BASE.paozu_forest}/camp.png`, 115.5, -55.5, 3.6, 1.2),
    // Đá núi rải rác
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, 91, -50, 4.4, 1.4),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, 123, -46, 4.6, 1.5),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, 89, -74, 4.0, 1.3),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, 125, -78, 4.2, 1.4),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, 100, -90, 4.4, 1.4),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, 116, -92, 4.6, 1.5),
    smallProp(`${ASSET_BASE.paozu_forest}/rock.png`, 130, -63, 4.2, 1.4),
    // Rừng thông Paozu (đung đưa theo gió)
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 94, -36, 7.2, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 120, -34, 6.8, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 87, -48, 7.0, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 126, -44, 7.2, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 88, -62, 6.8, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 125, -56, 7.4, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 88, -70, 7.0, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 122, -70, 6.8, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 91, -84, 7.2, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 118, -82, 6.8, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 98, -94, 6.6, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 115, -94, 7.0, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 130, -84, 6.8, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 131, -50, 7.2, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 102, -32, 6.8, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 116, -30, 6.6, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 97, -73, 7.0, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 124, -88, 6.6, 0.95),
    bigTree(`${ASSET_BASE.paozu_forest}/pine.png`, 113, -41, 7.0, 0.95),
  ],
  npcs: [
    { id: 'paozu_goku', name: 'Goku', x: 105.4, z: -64.4, role: 'Chiến binh nhà Paozu' },
    { id: 'paozu_chichi', name: 'Chi Chi', x: 99.6, z: -64.2, role: 'Quản gia nhà Goku' },
  ],
  mobSpawns: [
    { name: 'Khủng Long Bay', spriteKind: 'dino', x: 97, z: -46, powerTier: 2 },
    { name: 'Khủng Long Bay', spriteKind: 'dino', x: 120, z: -50, powerTier: 2 },
    { name: 'Khủng Long Bay', spriteKind: 'dino', x: 100, z: -78, powerTier: 2 },
    { name: 'Khủng Long Bay', spriteKind: 'dino', x: 117, z: -68, powerTier: 2 },
    { name: 'Hổ Răng Kiếm', spriteKind: 'bear', x: 92, z: -66, powerTier: 2 },
    { name: 'Hổ Răng Kiếm', spriteKind: 'bear', x: 124, z: -44, powerTier: 2 },
    { name: 'Hổ Răng Kiếm', spriteKind: 'bear', x: 94, z: -88, powerTier: 3, isElite: true },
    { name: 'Khỉ Đột Con', spriteKind: 'bear', x: 119, z: -86, powerTier: 2 },
    { name: 'Lính Tuần Tra Red Ribbon', spriteKind: 'pirate', x: 117, z: -38, powerTier: 2 },
    { name: 'Lính Tuần Tra Red Ribbon', spriteKind: 'pirate', x: 92, z: -55, powerTier: 3, isElite: true },
    { name: 'Khủng Long Bạo Chúa', spriteKind: 'boss_dragon', x: 115, z: -84, powerTier: 3, isBoss: true },
  ],
};

/** 4 khu vực Trái Đất thuộc Thế Giới Mở liền mạch (chung một hệ toạ độ) */
export const EARTH_ZONE_LAYOUTS: Record<string, CustomZoneLayout> = {
  kame_island: KAME_ISLAND_LAYOUT,
  village_aru: VILLAGE_ARU,
  village_arrival: VILLAGE_ARRIVAL,
  paozu_forest: PAOZU_FOREST,
};

/** Đường đất nối các khu (world coords) — vẽ đè lên mặt đất để che đường nối & dẫn đường.
 *  Đảo Kame & Làng Aru không vẽ vệt đường vector đè lên nền đất/đá tự nhiên. */
export const EARTH_ROADS: Pt[][] = [
  // Trục Bắc–Nam: Làng Khởi Hành → cổng làng → Rừng Paozu → sân nhà Goku
  [
    { x: 108.0, z: 21.5 }, { x: 107.6, z: 14 }, { x: 107.8, z: 8 }, { x: 108.4, z: 1 }, { x: 107.8, z: -7 },
    { x: 108.2, z: -14 }, { x: 108.0, z: -21 }, { x: 107.4, z: -30 }, { x: 108.4, z: -40 }, { x: 107.6, z: -50 },
    { x: 108.2, z: -58 }, { x: 108.0, z: -62 }, { x: 105.4, z: -64.6 }, { x: 102.4, z: -64.4 },
  ],
];
