/**
 * Bản Quy Hoạch Tổng Thể Thế Giới Mở Trái Đất — 13 Ô chuẩn tỉ lệ 16:9 (560 × 315 world units).
 * Khớp 1:1 với bản đồ `public/assets/maps/map_earth.jpg`:
 *   - 10 khu thuộc 1 Đại Lục liền khối duy nhất (`EARTH_MAINLAND_POLYGON`, không có hố biển ở giữa)
 *   - 3 đảo rời ngoài biển: Đảo Kame, Làng Aru, Võ Đài Thiên Hạ
 * Khi vẽ từng ô trên Gemini Web, chỉ cần đặt ảnh vào đúng khung `rect` của ô đó trên nền Đại Lục chung.
 */

export interface EarthBlueprintPoint {
  x: number;
  z: number;
}

export interface EarthZoneSlot {
  slotNo: number;
  id: string;
  name: string;
  isIsland: boolean;
  biome: 'grass' | 'forest' | 'desert' | 'city' | 'highland' | 'island';
  rect: { minX: number; maxX: number; minZ: number; maxZ: number };
  center: { x: number; z: number };
  /** Đã có ảnh nền vẽ tay riêng khớp ô chưa */
  artReady: boolean;
  /** Đặc điểm nhận diện chính theo bản đồ gốc `map_earth.jpg` */
  landmarks: string;
}

/** Khung tổng thể 16:9 của toàn hành tinh Trái Đất (560 × 315 world units) */
export const EARTH_WORLD_BOUNDS = {
  minX: -240,
  maxX: 340,
  minZ: -370,
  maxZ: 55,
} as const;

/** 13 ô vị trí cố định của Hành Tinh Trái Đất */
export const EARTH_ZONE_SLOTS: readonly EarthZoneSlot[] = [
  // ---- 10 Ô ĐẠI LỤC LIỀN KHỐI ----
  {
    slotNo: 1,
    id: 'village_arrival',
    name: 'Làng Khởi Hành',
    isIsland: false,
    biome: 'grass',
    rect: { minX: 52, maxX: 168, minZ: -92, maxZ: 38 },
    center: { x: 106, z: -24 },
    artReady: true,
    landmarks: 'Bán đảo xanh, quảng trường làng, xóm ven vịnh Tây, núi đá mặt bằng + thác nước Đông, cầu gỗ sang Paozu',
  },
  {
    slotNo: 2,
    id: 'chrysanthemum_hill',
    name: 'Đồi Hoa Cúc',
    isIsland: false,
    biome: 'grass',
    rect: { minX: -50, maxX: 46, minZ: -126, maxZ: -42 },
    center: { x: -2, z: -84 },
    artReady: true,
    landmarks: 'Chuyển tiếp hẻm đá cam Sa Mạc Yamcha (Tây) sang rừng tre + đồi hoa cúc vàng trắng (Đông), vịnh cát cong hướng Đảo Kame',
  },
  {
    slotNo: 3,
    id: 'paozu_forest',
    name: 'Rừng Paozu',
    isIsland: false,
    biome: 'forest',
    rect: { minX: 24, maxX: 128, minZ: -172, maxZ: -82 },
    center: { x: 76, z: -126 },
    artReady: true,
    landmarks: 'Thung lũng rừng rậm giữa các cột núi đá Mount Paozu, Nhà Goku ở trung tâm, sông xanh phía Nam',
  },
  {
    slotNo: 4,
    id: 'karin_tower',
    name: 'Tháp Karin',
    isIsland: false,
    biome: 'forest',
    rect: { minX: 96, maxX: 192, minZ: -262, maxZ: -166 },
    center: { x: 144, z: -214 },
    artReady: true,
    landmarks: 'Thánh Địa xanh mướt giữa dãy núi đỉnh tuyết, Tháp Karin trắng chọc trời, lều Bộ Tộc Upa',
  },
  {
    slotNo: 5,
    id: 'dragon_cave',
    name: 'Hang Rồng',
    isIsland: false,
    biome: 'highland',
    rect: { minX: 148, maxX: 266, minZ: -212, maxZ: -94 },
    center: { x: 207, z: -153 },
    artReady: true,
    landmarks: 'Hẻm núi đá nâu dốc đứng phía Đông Tháp Karin, cửa hang tối & đấu trường đá, rừng rậm ven vịnh Đông',
  },
  {
    slotNo: 6,
    id: 'yamcha_desert',
    name: 'Sa Mạc Yamcha',
    isIsland: false,
    biome: 'desert',
    rect: { minX: -191, maxX: -39, minZ: -188, maxZ: -36 },
    center: { x: -115, z: -112 },
    artReady: true,
    landmarks: 'Sa mạc cát vàng rộng, ốc đảo hồ xanh + hàng dừa ở giữa, hẻm núi đá đỏ-cam nhiều tầng, xương rồng, bờ biển cát vàng',
  },
  {
    slotNo: 7,
    id: 'saiyan_crater',
    name: 'Hố Va Chạm Saiyan',
    isIsland: false,
    biome: 'desert',
    rect: { minX: -174, maxX: -50, minZ: -300, maxZ: -176 },
    center: { x: -112, z: -238 },
    artReady: true,
    landmarks: 'Sa mạc khô cằn Tây-Bắc, miệng hố thiên thạch khổng lồ đất nứt cháy đen bốc khói, đường cát nối sang Tây Đô & Sa Mạc',
  },
  {
    slotNo: 8,
    id: 'west_city',
    name: 'Thành Phố Tây Đô',
    isIsland: false,
    biome: 'city',
    rect: { minX: -72, maxX: 40, minZ: -355, maxZ: -243 },
    center: { x: -16, z: -299 },
    artReady: true,
    landmarks: 'Đô thị tương lai Capsule Corp: vòng cầu vượt tròn khổng lồ, mái vòm Capsule trắng, cao ốc trắng-xanh, công viên cây xanh',
  },
  {
    slotNo: 9,
    id: 'satan_city',
    name: 'Thành Phố Satan',
    isIsland: false,
    biome: 'city',
    rect: { minX: 80, maxX: 156, minZ: -337, maxZ: -261 },
    center: { x: 118, z: -299 },
    artReady: true,
    landmarks: 'Khu đô thị cao ốc hiện đại dày đặc, đại lộ & cầu vượt nối liền từ Tây Đô, giáp chân dãy núi Tháp Karin ở phía Nam',
  },
  {
    slotNo: 10,
    id: 'cell_arena',
    name: 'Võ Đài Cell',
    isIsland: false,
    biome: 'highland',
    rect: { minX: 224, maxX: 328, minZ: -316, maxZ: -212 },
    center: { x: 276, z: -264 },
    artReady: true,
    landmarks: 'Cao nguyên đá sa thạch nâu dốc đứng góc Đông-Bắc, bậc thang đá lớn dẫn lên Sàn Đấu Võ Đài Cell vuông gạch trắng có 4 trụ đá',
  },

  // ---- 3 ĐẢO RỜI NGOÀI BIỂN ----
  {
    slotNo: 11,
    id: 'kame_island',
    name: 'Đảo Kame',
    isIsland: true,
    biome: 'island',
    rect: { minX: -52, maxX: 36, minZ: -28, maxZ: 36 },
    center: { x: 0, z: 0 },
    artReady: true,
    landmarks: 'Nhà Quy Lão hồng, cây dừa, bãi cát tròn, bến gỗ',
  },
  {
    slotNo: 12,
    id: 'village_aru',
    name: 'Làng Aru',
    isIsland: true,
    biome: 'island',
    rect: { minX: 2, maxX: 74, minZ: 10, maxZ: 54 },
    center: { x: 78, z: 60 },
    artReady: true,
    landmarks: 'Làng chài nhỏ phía Đông-Nam Đảo Kame, cối xay gió, 2 nhà nông dân',
  },
  {
    slotNo: 13,
    id: 'world_tournament',
    name: 'Võ Đài Thiên Hạ',
    isIsland: true,
    biome: 'island',
    rect: { minX: 184, maxX: 316, minZ: -51, maxZ: 25 },
    center: { x: 250, z: -13 },
    artReady: true,
    landmarks: 'Đảo lớn góc Đông-Nam, tường thành & cổng đỏ võ đài, cờ phướn, sàn đấu gạch trắng, cây dừa',
  },
] as const;

function smoothClosed(pts: EarthBlueprintPoint[], iterations = 2): EarthBlueprintPoint[] {
  let out = pts;
  for (let it = 0; it < iterations; it++) {
    const next: EarthBlueprintPoint[] = [];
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

/**
 * Đa giác Đại Lục Trái Đất liền khối duy nhất (bao trọn 10 khu đất liền từ Sa Mạc Yamcha → Tây Đô → Tháp Karin → Võ Đài Cell → Hang Rồng → Làng Khởi Hành).
 * Dùng để vẽ nền lục địa thống nhất bên dưới các ảnh ô riêng lẻ, loại bỏ hoàn toàn hố biển ở giữa các khu liền kề.
 */
const RAW_MAINLAND_COAST: EarthBlueprintPoint[] = [
  // Bờ Bắc liền mạch (từ Hố Va Chạm → Tây Đô → sông nối ra biển Bắc → Satan → Võ Đài Cell)
  { x: -176, z: -294 }, { x: -72, z: -350 }, { x: 26, z: -354 },
  { x: 92, z: -352 }, { x: 156, z: -340 }, { x: 215, z: -314 }, { x: 326, z: -312 },
  // Bờ Đông (Võ Đài Cell → Hang Rồng → vịnh Đông → Làng Khởi Hành, bám lùi vào đất liền sau bờ cát vẽ tay)
  { x: 320, z: -220 }, { x: 262, z: -156 }, { x: 232, z: -116 }, { x: 192, z: -98 },
  { x: 156, z: -72 }, { x: 136, z: -32 }, { x: 138, z: 4 }, { x: 126, z: 18 },
  // Bờ Nam Làng Khởi Hành → vịnh biển Nam → Đồi Hoa Cúc → Sa Mạc Yamcha (ôm lùi sau bờ cát & vịnh sông)
  { x: 102, z: 18 }, { x: 76, z: 10 }, { x: 68, z: -8 }, { x: 96, z: -24 },
  { x: 90, z: -46 }, { x: 82, z: -64 }, { x: 72, z: -70 }, { x: 56, z: -75 }, { x: 40, z: -76 }, { x: 8, z: -78 },
  { x: -32, z: -82 }, { x: -68, z: -82 }, { x: -120, z: -64 }, { x: -172, z: -46 },
  { x: -190, z: -42 },
  // Bờ Tây (Sa Mạc Yamcha → Hố Va Chạm Saiyan)
  { x: -190, z: -115 }, { x: -186, z: -185 }, { x: -155, z: -232 },
];

export const EARTH_MAINLAND_POLYGON: EarthBlueprintPoint[] = smoothClosed(RAW_MAINLAND_COAST, 2);

/** Các mảng màu sinh thái mềm vẽ trên nền Đại Lục chung (trước khi ghép ảnh chi tiết từng ô lên trên) */
export const EARTH_MAINLAND_BIOMES: readonly {
  cx: number;
  cz: number;
  rx: number;
  rz: number;
  color: string;
}[] = [
  // Sa Mạc Yamcha & thung lũng cát nối lên Hố Va Chạm Saiyan (cát vàng cam ấm phía Tây)
  { cx: -128, cz: -198, rx: 112, rz: 155, color: 'rgba(222, 180, 108, 0.90)' },
  // Hố Va Chạm Saiyan (vùng đất cháy sẫm phía Tây-Bắc)
  { cx: -108, cz: -308, rx: 46, rz: 36, color: 'rgba(150, 108, 72, 0.45)' },
  // Thành Phố Tây Đô & Thành Phố Satan (nền cỏ công viên đô thị phía Bắc)
  { cx: 36, cz: -298, rx: 118, rz: 48, color: 'rgba(132, 174, 118, 0.45)' },
  // Cao nguyên đá Võ Đài Cell & đèo núi Hang Rồng (đất đá sa thạch nâu phía Đông-Bắc)
  { cx: 248, cz: -232, rx: 95, rz: 82, color: 'rgba(176, 148, 104, 0.72)' },
];
