export type PlanetId = 'earth' | 'namek' | 'frieza_saiyan' | 'divine';

export type ZoneKind =
  | 'town'
  | 'wilderness'
  | 'dungeon'
  | 'boss_arena'
  | 'safe_hub'
  | 'warp_gate';

export interface PlanetTab {
  id: PlanetId;
  name: string;
  vietnameseName: string;
  description: string;
  minPowerTier: number;
  maxPowerTier: number;
  themeColor: string;
  /** Ảnh nền bản đồ 16:9 trong /assets/maps/ */
  bgImage: string;
}

export interface Waypoint {
  id: string;
  planet: PlanetId;
  name: string;
  vietnameseName: string;
  region: string;
  minPower: number; // Bậc Sức mạnh tối thiểu (0 -> 15)
  recommendedTier: string; // Chuỗi hiển thị (e.g. "Bậc 0 - 2")
  kind: ZoneKind[];
  mapX: number; // Tọa độ X trên bản đồ 0 - 100
  mapY: number; // Tọa độ Y trên bản đồ 0 - 100
  connectedTo: string[]; // Các id kết nối liền mạch
  mobs: string[];
  bosses: string[];
  lootHighlights: string[];
  worldSize: { width: number; height: number }; // Kích thước map chơi thực tế (pixels)
  hasSpaceport: boolean; // Có thể bay sang hành tinh khác bằng phi thuyền/portal
}

export const PLANET_TABS: Record<PlanetId, PlanetTab> = {
  earth: {
    id: 'earth',
    name: 'Earth',
    vietnameseName: 'Hành Tinh Trái Đất',
    description: 'Nơi khởi đầu của các chiến binh, phong cảnh đa dạng từ đảo biển đến núi rừng và thành phố công nghệ.',
    minPowerTier: 0,
    maxPowerTier: 7,
    themeColor: '#4ADE80',
    bgImage: '/assets/maps/map_earth.jpg',
  },
  namek: {
    id: 'namek',
    name: 'Planet Namek',
    vietnameseName: 'Hành Tinh Namek',
    description: 'Quê hương của người Namek với thảm thực vật xanh lam, sông hồ ngọc lục bảo và các ngôi làng cổ kính.',
    minPowerTier: 6,
    maxPowerTier: 10,
    themeColor: '#2DD4BF',
    bgImage: '/assets/maps/map_namek.jpg',
  },
  frieza_saiyan: {
    id: 'frieza_saiyan',
    name: 'Frieza & Saiyan Empire',
    vietnameseName: 'Đế Chế Xayda & Frieza',
    description: 'Vùng đất khắc nghiệt của chiến binh Xayda và pháo địa công nghệ cao của binh đoàn Frieza.',
    minPowerTier: 9,
    maxPowerTier: 12,
    themeColor: '#FB923C',
    bgImage: '/assets/maps/map_frieza_saiyan.jpg',
  },
  divine: {
    id: 'divine',
    name: 'Divine Realm',
    vietnameseName: 'Thánh Địa Vũ Trụ',
    description: 'Cõi thần linh tối cao, nơi diễn ra các trận chiến huyền thoại và thử thách giới hạn sức mạnh.',
    minPowerTier: 12,
    maxPowerTier: 15,
    themeColor: '#A855F7',
    bgImage: '/assets/maps/map_divine.jpg',
  },
};

export const EXPANDED_WAYPOINTS: Waypoint[] = [
  // ==========================================
  // THẾ GIỚI 1 — TRÁI ĐẤT (12 khu vực · Bậc 0 → 7)
  // ==========================================
  {
    id: 'village_arrival',
    planet: 'earth',
    name: 'Arrival Village',
    vietnameseName: 'Làng Khởi Hành',
    region: 'Đông Nam Trái Đất',
    minPower: 0,
    recommendedTier: 'Bậc 0 - 1',
    kind: ['town', 'safe_hub'],
    mapX: 61,
    mapY: 78,
    connectedTo: ['village_aru', 'kame_island', 'paozu_forest'],
    mobs: ['Khủng Long Con', 'Sói Xám Rừng', 'Heo Rừng Nhỏ', 'Thợ Săn Đột Kích'],
    bosses: [],
    lootHighlights: ['Trang Bị Tân Thủ', 'Thịt Rừng', 'Đậu Thần Thấp Cấp'],
    worldSize: { width: 4000, height: 3000 },
    hasSpaceport: false,
  },
  {
    id: 'village_aru',
    planet: 'earth',
    name: 'Aru Village',
    vietnameseName: 'Làng Aru',
    region: 'Đông Nam Trái Đất',
    minPower: 1,
    recommendedTier: 'Bậc 1 - 2',
    kind: ['town', 'safe_hub'],
    mapX: 48,
    mapY: 88,
    connectedTo: ['village_arrival', 'chrysanthemum_hill', 'west_city'],
    mobs: ['Gấu Ăn Cướp', 'Robot Tuần Tra Đỏ', 'Côn Đồ Làng'],
    bosses: ['Tướng Cướp Gấu'],
    lootHighlights: ['Kiếm Gỗ', 'Giáp Da Nhẹ', 'Vàng Cổ'],
    worldSize: { width: 4200, height: 3200 },
    hasSpaceport: false,
  },
  {
    id: 'kame_island',
    planet: 'earth',
    name: 'Kame Island',
    vietnameseName: 'Đảo Kame (Nhà Quy Lão)',
    region: 'Đại Dương Nam',
    minPower: 1,
    recommendedTier: 'Bậc 1 - 2',
    kind: ['town', 'warp_gate'],
    mapX: 43,
    mapY: 82,
    connectedTo: ['village_arrival', 'yamcha_desert'],
    mobs: ['Cua Biển Khổng Lồ', 'Cá Mập Đột Biến', 'Hải Tặc Lang Thang'],
    bosses: ['Quy Lão (Thử Thách)'],
    lootHighlights: ['Võ Phục Quy Môn', 'Kính Râm Quy Lão', 'Bí Kíp Kamehameha'],
    worldSize: { width: 3800, height: 3800 },
    hasSpaceport: false,
  },
  {
    id: 'paozu_forest',
    planet: 'earth',
    name: 'Paozu Forest',
    vietnameseName: 'Rừng Paozu & Nhà Goku',
    region: 'Núi Phía Đông',
    minPower: 1,
    recommendedTier: 'Bậc 1 - 3',
    kind: ['wilderness'],
    mapX: 54,
    mapY: 51,
    connectedTo: ['village_arrival', 'chrysanthemum_hill', 'dragon_cave'],
    mobs: ['Khủng Long Bay', 'Hổ Răng Kiếm', 'Khỉ Đột Con', 'Lính Tuần Tra Red Ribbon'],
    bosses: ['Khủng Long Bạo Chúa'],
    lootHighlights: ['Gậy Như Ý Nhỏ', 'Thịt Khủng Long', 'Mảnh Đậu Thần'],
    worldSize: { width: 4800, height: 3600 },
    hasSpaceport: false,
  },
  {
    id: 'chrysanthemum_hill',
    planet: 'earth',
    name: 'Chrysanthemum Hill',
    vietnameseName: 'Đồi Hoa Cúc',
    region: 'Ngoại Ô Phía Đông',
    minPower: 2,
    recommendedTier: 'Bậc 2 - 3',
    kind: ['wilderness'],
    mapX: 42,
    mapY: 66,
    connectedTo: ['village_aru', 'paozu_forest', 'west_city'],
    mobs: ['Ong Đột Biến', 'Robot Đóng Trại RR', 'Sói Đầu Đàn'],
    bosses: ['Trung Úy Trắng (Red Ribbon)'],
    lootHighlights: ['Trang Bị Hạng Nhẹ', 'Linh Kiện Robot', 'Đá Cường Hóa Sơ'],
    worldSize: { width: 4400, height: 3200 },
    hasSpaceport: false,
  },
  {
    id: 'west_city',
    planet: 'earth',
    name: 'West City (Capsule Corp)',
    vietnameseName: 'Thành Phố Tây Đô',
    region: 'Đô Thị Trung Tâm',
    minPower: 2,
    recommendedTier: 'Bậc 2 - 4',
    kind: ['town', 'safe_hub', 'warp_gate'],
    mapX: 35,
    mapY: 19,
    connectedTo: ['chrysanthemum_hill', 'satan_city', 'dragon_cave'],
    mobs: ['Robot Phản Loạn', 'Drone Trộm Cắp'],
    bosses: [],
    lootHighlights: ['Viên Capsule Phương Tiện', 'Trang Bị Công Nghệ', 'Radar Ngọc Rồng'],
    worldSize: { width: 5500, height: 4200 },
    hasSpaceport: true, // Phi thuyền Capsule đi Namek / Frieza
  },
  {
    id: 'satan_city',
    planet: 'earth',
    name: 'Satan City',
    vietnameseName: 'Thành Phố Satan',
    region: 'Đô Thị Phía Tây',
    minPower: 3,
    recommendedTier: 'Bậc 3 - 5',
    kind: ['town', 'safe_hub'],
    mapX: 55,
    mapY: 11,
    connectedTo: ['west_city', 'yamcha_desert', 'world_tournament'],
    mobs: ['Băng Đảng Tội Phạm', 'Cyborg Thử Nghiệm', 'Võ Sĩ Đường Phố'],
    bosses: ['Satan Tóc Xoăn (Hài hước/Quyết đấu)'],
    lootHighlights: ['Đai Võ Sĩ Satan', 'Vàng Thỏi', 'Trang Phục Thời Trang'],
    worldSize: { width: 5000, height: 4000 },
    hasSpaceport: false,
  },
  {
    id: 'yamcha_desert',
    planet: 'earth',
    name: 'Yamcha Desert & Oasis',
    vietnameseName: 'Sa Mạc Yamcha & Ốc Đảo',
    region: 'Vùng Hoang Mạc Tây',
    minPower: 3,
    recommendedTier: 'Bậc 3 - 5',
    kind: ['wilderness', 'boss_arena'],
    mapX: 19,
    mapY: 61,
    connectedTo: ['kame_island', 'satan_city', 'karin_tower'],
    mobs: ['Bọ Cạp Sa Mạc Khổng Lồ', 'Kẻ Cướp Sa Mạc', 'Quái Vật Cát'],
    bosses: ['Yamcha Độc Nhãn', 'Puar (Hỗ trợ)'],
    lootHighlights: ['Bạch Long Đao', 'Áo Choàng Sa Mạc', 'Đậu Thần Trung Cấp'],
    worldSize: { width: 5200, height: 3800 },
    hasSpaceport: false,
  },
  {
    id: 'dragon_cave',
    planet: 'earth',
    name: 'Dragon Cave',
    vietnameseName: 'Hang Rồng',
    region: 'Núi Đá Phía Bắc',
    minPower: 4,
    recommendedTier: 'Bậc 4 - 5',
    kind: ['dungeon', 'boss_arena'],
    mapX: 79,
    mapY: 44,
    connectedTo: ['paozu_forest', 'west_city', 'karin_tower'],
    mobs: ['Dơi Quỷ', 'Xương Sống Đá', 'Lính Gác Cổ Đại', 'Rắn Khổng Lồ'],
    bosses: ['Hỏa Long Cổ Đại'],
    lootHighlights: ['Ngọc Rồng 4 Sao (Event)', 'Vảy Rồng Cường Hóa', 'Trang Bị Long Tộc'],
    worldSize: { width: 4500, height: 4500 },
    hasSpaceport: false,
  },
  {
    id: 'karin_tower',
    planet: 'earth',
    name: 'Karin Tower & Kami Lookout',
    vietnameseName: 'Tháp Karin & Thần Điện Thượng Đế',
    region: 'Thánh Địa Trung Tâm',
    minPower: 4,
    recommendedTier: 'Bậc 4 - 6',
    kind: ['safe_hub', 'warp_gate', 'dungeon'],
    mapX: 65,
    mapY: 25,
    connectedTo: ['dragon_cave', 'yamcha_desert', 'saiyan_crater'],
    mobs: ['Bản Sao Phòng Thời Gian', 'Thần Thú Bảo Vệ', 'Lính Đất Sét'],
    bosses: ['Mèo Thần Karin', 'Thượng Đế Kami (Thử Thách)', 'Mr. Popo'],
    lootHighlights: ['Nước Siêu Thánh', 'Đậu Thần Thượng Hạng', 'Bí Kíp Trị Thương'],
    worldSize: { width: 4000, height: 4800 },
    hasSpaceport: false,
  },
  {
    id: 'world_tournament',
    planet: 'earth',
    name: 'World Martial Arts Tournament',
    vietnameseName: 'Võ Đài Thiên Hạ Đệ Nhất',
    region: 'Đảo Đại Hội',
    minPower: 5,
    recommendedTier: 'Bậc 5 - 6',
    kind: ['town', 'boss_arena'],
    mapX: 88,
    mapY: 76,
    connectedTo: ['satan_city', 'saiyan_crater'],
    mobs: ['Võ Sĩ Đệ Nhất', 'Sư Đệ Quy Môn', 'Sư Đệ Hạc Môn'],
    bosses: ['Thiên Long Sư', 'Tiểu Đội Võ Sĩ Vô Địch'],
    lootHighlights: ['Huy Hiệu Võ Đài', 'Võ Phục Thiên Hạ', 'Mảnh Trang Bị Cao Cấp'],
    worldSize: { width: 4800, height: 3600 },
    hasSpaceport: false,
  },
  {
    id: 'saiyan_crater',
    planet: 'earth',
    name: 'Saiyan Impact Crater',
    vietnameseName: 'Hố Va Chạm Saiyan',
    region: 'Hoang Mạc Phía Bắc',
    minPower: 5,
    recommendedTier: 'Bậc 5 - 7',
    kind: ['wilderness', 'boss_arena'],
    mapX: 13,
    mapY: 33,
    connectedTo: ['karin_tower', 'world_tournament', 'cell_arena'],
    mobs: ['Saibamen Đột Biến', 'Saibamen Đỏ', 'Cơ Giới Thám Hiểm'],
    bosses: ['Nappa Đại Tướng', 'Saibamen Vương'],
    lootHighlights: ['Mảnh Giáp Xayda Rách', 'Huyết Tế Saibamen', 'Đá Cường Hóa Cao Cấp'],
    worldSize: { width: 5000, height: 3800 },
    hasSpaceport: false,
  },
  {
    id: 'cell_arena',
    planet: 'earth',
    name: 'Cell Games Arena',
    vietnameseName: 'Võ Đài Cell',
    region: 'Cao Nguyên Tây Bắc',
    minPower: 6,
    recommendedTier: 'Bậc 6 - 7',
    kind: ['boss_arena', 'warp_gate'],
    mapX: 88,
    mapY: 17,
    connectedTo: ['saiyan_crater'],
    mobs: ['Cell Jr. Sơ Cấp', 'Cell Jr. Cấp Cao', 'Robot Sinh Học'],
    bosses: ['Hoàn Thiện Cell (Perfect Cell)'],
    lootHighlights: ['Tế Bào Hoàn Hảo', 'Set Trang Bị Cell Game', 'Rương Trang Bị Bậc 6'],
    worldSize: { width: 5000, height: 5000 },
    hasSpaceport: true, // Trạm phi thuyền đi Namek / Vũ Trụ
  },

  // ==========================================
  // THẾ GIỚI 2 — HÀNH TINH NAMEK (6 khu vực · Bậc 6 → 10)
  // ==========================================
  {
    id: 'moori_village',
    planet: 'namek',
    name: 'Moori Village',
    vietnameseName: 'Làng Moori',
    region: 'Tây Namek',
    minPower: 6,
    recommendedTier: 'Bậc 6 - 7',
    kind: ['town', 'safe_hub', 'warp_gate'],
    mapX: 11,
    mapY: 82,
    connectedTo: ['namek_coast', 'guru_island'],
    mobs: ['Thú Ăn Cỏ Namek', 'Lính Tuần Tra Frieza', 'Quái Thằn Lằn'],
    bosses: ['Lính Gác Đội Trưởng'],
    lootHighlights: ['Thảo Dược Namek', 'Trang Bị Tộc Namek', 'Đậu Thần Namek'],
    worldSize: { width: 4400, height: 3400 },
    hasSpaceport: true,
  },
  {
    id: 'namek_coast',
    planet: 'namek',
    name: 'Namek Green Coast',
    vietnameseName: 'Bờ Biển Xanh Namek',
    region: 'Nam Namek',
    minPower: 7,
    recommendedTier: 'Bậc 7 - 8',
    kind: ['wilderness'],
    mapX: 36,
    mapY: 80,
    connectedTo: ['moori_village', 'namek_valley'],
    mobs: ['Quái Ngư Khổng Lồ', 'Lính Săn Lùng Frieza', 'Sinh Vật Đầm Lầy'],
    bosses: ['Cá Thần Namek'],
    lootHighlights: ['Ngọc Biển Xanh', 'Thịt Thú Biển Namek', 'Đá Khảm Năng Lượng'],
    worldSize: { width: 4600, height: 3600 },
    hasSpaceport: false,
  },
  {
    id: 'namek_valley',
    planet: 'namek',
    name: 'Namek Stone Valley',
    vietnameseName: 'Thung Lũng Đá Namek',
    region: 'Trung Tâm Namek',
    minPower: 7,
    recommendedTier: 'Bậc 7 - 9',
    kind: ['wilderness'],
    mapX: 44,
    mapY: 48,
    connectedTo: ['namek_coast', 'guru_island', 'frieza_landing_site'],
    mobs: ['Thú Đá Namek', 'Lính Thiết Giáp Frieza', 'Trinh Sát Đột Kích'],
    bosses: ['Cui (Binh Đoàn Frieza)'],
    lootHighlights: ['Đá Năng Lượng Namek', 'Mảnh Giáp Binh Đoàn', 'Rương Đồng Namek'],
    worldSize: { width: 5000, height: 4000 },
    hasSpaceport: false,
  },
  {
    id: 'guru_island',
    planet: 'namek',
    name: 'Grand Elder Guru Island',
    vietnameseName: 'Đảo Trưởng Lão Guru',
    region: 'Đông Bắc Namek',
    minPower: 8,
    recommendedTier: 'Bậc 8 - 9',
    kind: ['safe_hub', 'warp_gate'],
    mapX: 60,
    mapY: 17,
    connectedTo: ['moori_village', 'namek_valley'],
    mobs: ['Bản Sao Bảo Vệ Tâm Linh', 'Chim Khổng Lồ Namek'],
    bosses: ['Nail (Thử Thách Khai Mở Sức Mạnh)'],
    lootHighlights: ['Khai Mở Sức Mạnh Tiềm Ẩn', 'Bí Kíp Phục Hồi', 'Đậu Thần Cao Cấp'],
    worldSize: { width: 4200, height: 4200 },
    hasSpaceport: false,
  },
  {
    id: 'frieza_landing_site',
    planet: 'namek',
    name: 'Frieza Spaceship Landing Site',
    vietnameseName: 'Bãi Đáp Phi Thuyền Frieza',
    region: 'Đông Namek',
    minPower: 8,
    recommendedTier: 'Bậc 8 - 10',
    kind: ['wilderness', 'dungeon'],
    mapX: 86,
    mapY: 35,
    connectedTo: ['namek_valley', 'namek_ancient_citadel'],
    mobs: ['Đội Quân Tinh Anh Frieza', 'Robot Chiến Đấu Frieza', 'Lính Đột Kích'],
    bosses: ['Dodoria hung bạo', 'Zarbon (Hình Dạng Quái Thú)'],
    lootHighlights: ['Linh Kiện Phi Thuyền', 'Súng Laser Frieza', 'Mảnh Trang Bị Bậc 8'],
    worldSize: { width: 5200, height: 4000 },
    hasSpaceport: true,
  },
  {
    id: 'namek_ancient_citadel',
    planet: 'namek',
    name: 'Ancient Namek Citadel',
    vietnameseName: 'Thành Cổ Namek',
    region: 'Bắc Namek',
    minPower: 9,
    recommendedTier: 'Bậc 9 - 10',
    kind: ['dungeon', 'boss_arena', 'warp_gate'],
    mapX: 86,
    mapY: 73,
    connectedTo: ['frieza_landing_site'],
    mobs: ['Đội Quân Ginyu Cận Vệ', 'Thú Biến Dị Cổ Đại'],
    bosses: ['Đội Trưởng Ginyu', 'Frieza Đại Đế (Form 1 & 2)'],
    lootHighlights: ['Set Trang Bị Namek Cổ', 'Ngọc Rồng Namek (Event)', 'Rương SKH Tầng 1'],
    worldSize: { width: 5600, height: 4500 },
    hasSpaceport: true, // Đi Xayda / Frieza Empire
  },

  // ==========================================
  // THẾ GIỚI 3 — XAYDA & ĐẾ CHẾ FRIEZA (6 khu vực · Bậc 9 → 12)
  // ==========================================
  {
    id: 'kakarot_village',
    planet: 'frieza_saiyan',
    name: 'Kakarot Village',
    vietnameseName: 'Làng Kakarot',
    region: 'Hành Tinh Vegeta',
    minPower: 9,
    recommendedTier: 'Bậc 9 - 10',
    kind: ['town', 'safe_hub'],
    mapX: 10,
    mapY: 82,
    connectedTo: ['vegeta_city', 'saiyan_cliffs'],
    mobs: ['Khỉ Đột Hoang Dã', 'Lính Tập Sự Saiyan', 'Thú Săn Mồi Xayda'],
    bosses: ['Chiến Binh Raditz'],
    lootHighlights: ['Giáp Da Xayda', 'Đuôi Khỉ Nhân Tạo', 'Thịt Thú Hoang Xayda'],
    worldSize: { width: 4400, height: 3500 },
    hasSpaceport: false,
  },
  {
    id: 'vegeta_city',
    planet: 'frieza_saiyan',
    name: 'Vegeta Royal City',
    vietnameseName: 'Thành Phố Vegeta',
    region: 'Hành Tinh Vegeta',
    minPower: 10,
    recommendedTier: 'Bậc 10 - 11',
    kind: ['town', 'safe_hub', 'warp_gate'],
    mapX: 15,
    mapY: 36,
    connectedTo: ['kakarot_village', 'saiyan_cliffs', 'frieza_ice_world'],
    mobs: ['Vệ Binh Hoàng Gia Xayda', 'Chiến Binh Hạng Trung', 'Robot Thử Nghiệm Xayda'],
    bosses: ['Vua Vegeta (Thử Thách)'],
    lootHighlights: ['Giáp Hoàng Gia Xayda', 'Huyết Mạch Saiyan', 'Đá Cường Hóa Cao Cấp'],
    worldSize: { width: 5500, height: 4200 },
    hasSpaceport: true,
  },
  {
    id: 'saiyan_cliffs',
    planet: 'frieza_saiyan',
    name: 'Saiyan Red Cliffs',
    vietnameseName: 'Vách Núi Xayda',
    region: 'Hành Tinh Vegeta',
    minPower: 10,
    recommendedTier: 'Bậc 10 - 11',
    kind: ['wilderness'],
    mapX: 24,
    mapY: 62,
    connectedTo: ['kakarot_village', 'vegeta_city'],
    mobs: ['Thú Khổng Lồ Cực Đại', 'Đội Quân Đánh Thuê', 'Khỉ Đột Đại Chiến'],
    bosses: ['Tướng Quân Bardock (Thử Thách Bóng Tối)'],
    lootHighlights: ['Khăn Quấn Bardock', 'Giáp Xayda Tinh Anh', 'Bí Kíp Sóng Năng Lượng'],
    worldSize: { width: 4800, height: 3800 },
    hasSpaceport: false,
  },
  {
    id: 'space_bridge',
    planet: 'frieza_saiyan',
    name: 'Space Bridge',
    vietnameseName: 'Cầu Không Gian',
    region: 'Trạm Trung Chuyển Xayda - Frieza',
    minPower: 10,
    recommendedTier: 'Bậc 10 - 11',
    kind: ['warp_gate', 'safe_hub'],
    mapX: 49,
    mapY: 49,
    connectedTo: ['vegeta_city', 'frieza_ice_world'],
    mobs: ['Robot Bảo Vệ Cổng', 'Lính Canh Không Gian'],
    bosses: [],
    lootHighlights: ['Nhiên Liệu Phi Thuyền', 'Mảnh Cổng Dịch Chuyển', 'Đá Cường Hóa Cao Cấp'],
    worldSize: { width: 4200, height: 3600 },
    hasSpaceport: true,
  },
  {
    id: 'frieza_ice_world',
    planet: 'frieza_saiyan',
    name: 'Frieza Frozen World',
    vietnameseName: 'Hành Tinh Băng Giá Frieza',
    region: 'Đế Chế Frieza',
    minPower: 10,
    recommendedTier: 'Bậc 10 - 12',
    kind: ['wilderness', 'warp_gate'],
    mapX: 65,
    mapY: 56,
    connectedTo: ['vegeta_city', 'frieza_empire_citadel', 'vampa_ice_continent'],
    mobs: ['Quái Vật Băng Giá', 'Đội Quân Thiết Giáp Băng', 'Robot Tuần Tra Độc Lập'],
    bosses: ['King Cold (Vua Lạnh Giá)'],
    lootHighlights: ['Mảnh Giáp Băng Giá', 'Đá Lạnh Cường Hóa', 'Trang Bị Bậc 10'],
    worldSize: { width: 5200, height: 4000 },
    hasSpaceport: true,
  },
  {
    id: 'frieza_empire_citadel',
    planet: 'frieza_saiyan',
    name: 'Frieza Empire Citadel',
    vietnameseName: 'Pháo Đài Đế Chế',
    region: 'Đế Chế Frieza',
    minPower: 11,
    recommendedTier: 'Bậc 11 - 12',
    kind: ['dungeon', 'boss_arena'],
    mapX: 85,
    mapY: 29,
    connectedTo: ['frieza_ice_world'],
    mobs: ['Vệ Binh Hoàng Kim Frieza', 'Cyborg Mecha Frieza', 'Tướng Tinh Anh Binh Đoàn'],
    bosses: ['Mecha Frieza', 'Cooler (Form Cuối Cực Đại)'],
    lootHighlights: ['Set Đế Chế Frieza', 'Trang Bị Mecha Sức Mạnh', 'Lõi Năng Lượng Cơ Giới'],
    worldSize: { width: 5600, height: 4600 },
    hasSpaceport: true,
  },
  {
    id: 'vampa_ice_continent',
    planet: 'frieza_saiyan',
    name: 'Vampa Ice Continent',
    vietnameseName: 'Lục Địa Băng Nguyên Vampa',
    region: 'Vùng Ngoại Vi Hoang Dã',
    minPower: 11,
    recommendedTier: 'Bậc 11 - 12',
    kind: ['wilderness', 'boss_arena', 'warp_gate'],
    mapX: 82,
    mapY: 81,
    connectedTo: ['frieza_ice_world'],
    mobs: ['Quái Vật Vampa Khổng Lồ', 'Ký Sinh Trùng Vampa', 'Thú Săn Mồi Băng'],
    bosses: ['Siêu Broly (Cuồng Nộ - Cấp Boss Thế Giới)'],
    lootHighlights: ['Giáp Lông Thú Vampa', 'Huyết Mạch Cuồng Nộ', 'Rương SKH Tầng 2'],
    worldSize: { width: 5800, height: 4600 },
    hasSpaceport: true, // Phi thuyền đi Cõi Thần / Endgame
  },

  // ==========================================
  // THẾ GIỚI 4 — THÁNH ĐỊA VŨ TRỤ · ENDGAME (6 khu vực · Bậc 12 → 15)
  // ==========================================
  {
    id: 'snake_way',
    planet: 'divine',
    name: 'Snake Way',
    vietnameseName: 'Con Đường Rắn',
    region: 'Cõi Âm Ty',
    minPower: 12,
    recommendedTier: 'Bậc 12 - 13',
    kind: ['wilderness'],
    mapX: 17,
    mapY: 67,
    connectedTo: ['kaio_planet'],
    mobs: ['Quỷ Dạ Xoa', 'Hồn Ma Đột Biến', 'Vệ Binh Âm Giới'],
    bosses: ['Công Chúa Rắn (Oto-hime)'],
    lootHighlights: ['Bánh Linh Hồn', 'Giáp Âm Ty', 'Đậu Thần Cõi Âm'],
    worldSize: { width: 6400, height: 3200 },
    hasSpaceport: false,
  },
  {
    id: 'kaio_planet',
    planet: 'divine',
    name: 'King Kai Planet',
    vietnameseName: 'Hành Tinh Thần Kaio',
    region: 'Giới Thần Kaio',
    minPower: 12,
    recommendedTier: 'Bậc 12 - 13',
    kind: ['safe_hub', 'warp_gate'],
    mapX: 36,
    mapY: 80,
    connectedTo: ['snake_way', 'kaioshin_sanctum'],
    mobs: ['Bản Sao Khỉ Bubbles', 'Quái Trọng Lực'],
    bosses: ['Thần Vũ Trụ Kaio (Thử Thách Kaio-Ken)'],
    lootHighlights: ['Bí Kíp Kaio-Ken', 'Quả Cầu Khinh Khi Sơ Cấp', 'Áo Choàng Kaio'],
    worldSize: { width: 3600, height: 3600 },
    hasSpaceport: false,
  },
  {
    id: 'kaioshin_sanctum',
    planet: 'divine',
    name: 'Sacred World of the Kai',
    vietnameseName: 'Thánh Địa Kaioshin',
    region: 'Cõi Tối Cao Kaioshin',
    minPower: 13,
    recommendedTier: 'Bậc 13 - 14',
    kind: ['wilderness', 'dungeon', 'warp_gate'],
    mapX: 44,
    mapY: 38,
    connectedTo: ['kaio_planet', 'beerus_planet'],
    mobs: ['Ma Nhân Ma Buu Tí Hon', 'Hồn Ma Buu', 'Thú Thần Kaioshin'],
    bosses: ['Mabư Béo (Majin Buu)', 'Super Buu (Hấp thụ Gohan)'],
    lootHighlights: ['Kiếm Thần Z-Sword', 'Khuyên Tai Potara', 'Đá Thần Khảm Nạm'],
    worldSize: { width: 5200, height: 4200 },
    hasSpaceport: false,
  },
  {
    id: 'beerus_planet',
    planet: 'divine',
    name: 'Beerus Planet',
    vietnameseName: 'Điện Thần Hủy Diệt Beerus',
    region: 'Thánh Địa Hủy Diệt',
    minPower: 14,
    recommendedTier: 'Bậc 14 - 15',
    kind: ['safe_hub', 'boss_arena', 'warp_gate'],
    mapX: 78,
    mapY: 25,
    connectedTo: ['kaioshin_sanctum', 'cosmic_void'],
    mobs: ['Thần Thú Huấn Luyện', 'Bản Sao Năng Lượng Hủy Diệt'],
    bosses: ['Thần Hủy Diệt Beerus', 'Thiên Sứ Whis (Thử Thách Tối Thượng)'],
    lootHighlights: ['Mảnh Set Hủy Diệt', 'Hạt Năng Lượng Hakai', 'Bí Kíp Bản Năng Vô Cực'],
    worldSize: { width: 5000, height: 5000 },
    hasSpaceport: true,
  },
  {
    id: 'cosmic_void',
    planet: 'divine',
    name: 'Cosmic Void',
    vietnameseName: 'Hư Không Vũ Trụ',
    region: 'Biên Giới Không Gian',
    minPower: 14,
    recommendedTier: 'Bậc 14 - 15',
    kind: ['wilderness', 'dungeon'],
    mapX: 62,
    mapY: 52,
    connectedTo: ['beerus_planet', 'tournament_of_power'],
    mobs: ['Vật Thể Hư Không', 'Quái Thú Không Gian', 'Chiến Binh Không Gian'],
    bosses: ['Broly Siêu Saiyan Huyền Thoại (Thức Tỉnh)'],
    lootHighlights: ['Mảnh Trứng Thần Thoại', 'Tinh Thể Hư Không', 'Rương SKH Tối Thượng'],
    worldSize: { width: 5400, height: 4200 },
    hasSpaceport: false,
  },
  {
    id: 'tournament_of_power',
    planet: 'divine',
    name: 'Tournament of Power Arena',
    vietnameseName: 'Đấu Trường Sức Mạnh',
    region: 'Hư Không Vô Tận',
    minPower: 15,
    recommendedTier: 'Bậc 15 (Max)',
    kind: ['boss_arena', 'warp_gate'],
    mapX: 78,
    mapY: 74,
    connectedTo: ['cosmic_void'],
    mobs: ['Đội Tinh Anh Vũ Trụ 11', 'Chiến Binh Đấu Trường'],
    bosses: ['Jiren (Vũ Trụ 11 - Ultimate Raid)', 'Mabư Jin Thức Tỉnh'],
    lootHighlights: ['Trang Bị Hủy Diệt Hoàn Chỉnh', 'Mảnh Trứng Thần Thoại', 'Rương SKH Siêu Thần'],
    worldSize: { width: 6000, height: 6000 },
    hasSpaceport: true,
  },
];

// Bản đồ liên kết các cổng di chuyển đặc biệt giữa các Hành tinh (Tàu Vũ Trụ / Portal)
export interface SpaceRoute {
  fromZoneId: string;
  toZoneId: string;
  cost: number; // Vàng
  requiredPowerTier: number;
  description: string;
}

export const ZONE_CONNECTIONS: SpaceRoute[] = [
  {
    fromZoneId: 'west_city',
    toZoneId: 'moori_village',
    cost: 1000,
    requiredPowerTier: 6,
    description: 'Phi thuyền Capsule Corp bay tới Hành Tinh Namek',
  },
  {
    fromZoneId: 'cell_arena',
    toZoneId: 'frieza_landing_site',
    cost: 1500,
    requiredPowerTier: 7,
    description: 'Tàu liên hành tinh hướng tới căn cứ Frieza trên Namek',
  },
  {
    fromZoneId: 'namek_ancient_citadel',
    toZoneId: 'vegeta_city',
    cost: 2000,
    requiredPowerTier: 9,
    description: 'Tàu di cư Namek - Xayda',
  },
  {
    fromZoneId: 'frieza_empire_citadel',
    toZoneId: 'snake_way',
    cost: 3000,
    requiredPowerTier: 12,
    description: 'Cổng không gian Thần Giới',
  },
  {
    fromZoneId: 'vampa_ice_continent',
    toZoneId: 'kaio_planet',
    cost: 3500,
    requiredPowerTier: 12,
    description: 'Dịch chuyển tức thời đến Hành tinh Thần Kaio',
  },
];
// =====================================================================================
// TIỆN ÍCH: hành tinh theo khu vực, phí dịch chuyển, path nối các khu vực
// =====================================================================================
/** Khu vực cổ điển (gameData.WAYPOINTS) thuộc hành tinh nào */
export const LEGACY_ZONE_PLANET: Record<string, PlanetId> = {
  kame: 'earth', start: 'earth', paozu: 'earth', goku_house: 'earth', satan: 'earth',
  hang_rong: 'earth', oasis: 'earth', farm: 'earth', tower: 'earth', crater: 'earth', namek: 'namek',
};

export function getPlanetForZoneId(zoneId: string): PlanetId {
  const wp = EXPANDED_WAYPOINTS.find((w) => w.id === zoneId);
  if (wp) return wp.planet;
  return LEGACY_ZONE_PLANET[zoneId] || 'earth';
}

export function getWaypointById(id: string): Waypoint | undefined {
  return EXPANDED_WAYPOINTS.find((w) => w.id === id);
}

export function getWaypointsForPlanet(planet: PlanetId): Waypoint[] {
  return EXPANDED_WAYPOINTS.filter((w) => w.planet === planet);
}

/** Phí dịch chuyển (Zeni) tới 1 khu vực */
export function getWaypointWarpCost(wp: Waypoint): number {
  return Math.round((wp.minPower + 1) * 120);
}

/** Danh sách tuyến đường nối trong cùng hành tinh (không trùng lặp, mỗi cặp 1 lần) */
export function getPlanetRouteEdges(planet: PlanetId): { from: Waypoint; to: Waypoint }[] {
  const list = getWaypointsForPlanet(planet);
  const ids = new Set(list.map((w) => w.id));
  const seen = new Set<string>();
  const edges: { from: Waypoint; to: Waypoint }[] = [];
  for (const a of list) {
    for (const otherId of a.connectedTo) {
      if (!ids.has(otherId) || otherId === a.id) continue;
      const k = [a.id, otherId].sort().join('|');
      if (seen.has(k)) continue;
      seen.add(k);
      const b = list.find((w) => w.id === otherId)!;
      edges.push({ from: a, to: b });
    }
  }
  return edges;
}

/** Các tuyến phi thuyền / cổng không gian liên hành tinh của 1 khu vực */
export function getSpaceRoutesFrom(zoneId: string): SpaceRoute[] {
  return ZONE_CONNECTIONS.filter((r) => r.fromZoneId === zoneId || r.toZoneId === zoneId);
}

export function planetLabel(planet: PlanetId): string {
  if (planet === 'earth') return '🌍 Trái Đất';
  if (planet === 'namek') return '🪐 Namek';
  if (planet === 'frieza_saiyan') return '❄️ Xayda & Frieza';
  return '✨ Thánh Địa Vũ Trụ';
}
