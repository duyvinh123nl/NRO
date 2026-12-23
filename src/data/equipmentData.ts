import type { BagItem, EquipmentItem, RaceId } from '../types';

export type GearTierId =
  | 'tan_thu'
  | 'vai_tho'
  | 'luong_long'
  | 'kaio'
  | 'than_linh'
  | 'huy_diet';

export type SetActivationId = 'songoku' | 'kakarot' | 'pikkoro' | 'frieza';

export interface GearCatalogEntry extends EquipmentItem {
  id: string;
  tier: GearTierId;
  requiredRace?: RaceId | 'all';
  setId?: SetActivationId;
  setPieces?: number;
  setBonusDesc?: string;
  dropSource?: string;
  dropRatePct?: number;
}

export interface DropTableEntry {
  sourceId: string;
  sourceName: string;
  isBoss: boolean;
  gearDropChance: number; // 0..1
  tierPool: GearTierId[];
  setPool?: SetActivationId[];
  bonusDrops: {
    itemId: string;
    chance: number;
    minCount: number;
    maxCount: number;
  }[];
}

export const GEAR_SET_BONUSES: Record<
  SetActivationId,
  {
    name: string;
    race: RaceId;
    piece2: string;
    piece4: string;
    piece5: string;
  }
> = {
  songoku: {
    name: 'Kích Hoạt Songoku',
    race: 'earth',
    piece2: '+16% Khí công · +12% Hồi Ki',
    piece4: '+28% Sát thương Kamejoko & Chưởng Ki',
    piece5: 'X2 sát thương chiêu cuối · Hồi 3% HP/s khi biến hình',
  },
  kakarot: {
    name: 'Kích Hoạt Kakarot',
    race: 'saiyan',
    piece2: '+18% Sức đánh · +14% Chí mạng',
    piece4: '+30% ST Đấm Galick & Biến khỉ',
    piece5: 'Đòn kết liễu chắc chắn Chí Mạng · Giảm 18% hồi chiêu',
  },
  pikkoro: {
    name: 'Kích Hoạt Pikkoro',
    race: 'namek',
    piece2: '+24% HP tối đa · +22% Trị thương',
    piece4: '+35% Máu đệ tử & phân thân · +15% Giảm sát thương',
    piece5: 'Hồi 5% HP mỗi 3s · Miễn nhiễm choáng 1 lần/20s',
  },
  frieza: {
    name: 'Kích Hoạt Frieza',
    race: 'frieza',
    piece2: '+20% Xuyên giáp · +15% Tốc độ bay/chạy',
    piece4: '+30% ST Death Beam / Death Ball',
    piece5: 'Hút 12% sát thương thành Ki · +25% ST lên mục tiêu <40% HP',
  },
};

export const NRO_EQUIPMENT_CATALOG: GearCatalogEntry[] = [
  // ================= 1. TÂN THỦ (common) =================
  { id: 'tt_armor', slot: 'armor', slotLabel: 'Áo', tier: 'tan_thu', requiredRace: 'all', name: 'Áo Tân Thủ', rarity: 'common', powerBonus: 120, icon: '🦺', desc: '+40 HP · +1% Giảm sát thương' },
  { id: 'tt_pants', slot: 'pants', slotLabel: 'Quần', tier: 'tan_thu', requiredRace: 'all', name: 'Quần Tân Thủ', rarity: 'common', powerBonus: 105, icon: '👖', desc: '+35 HP · Nhẹ gọn' },
  { id: 'tt_gloves', slot: 'gloves', slotLabel: 'Găng', tier: 'tan_thu', requiredRace: 'all', name: 'Găng Tân Thủ', rarity: 'common', powerBonus: 140, icon: '🧤', desc: '+20 Sức đánh · +1% Chí mạng' },
  { id: 'tt_boots', slot: 'boots', slotLabel: 'Giày', tier: 'tan_thu', requiredRace: 'all', name: 'Giày Tân Thủ', rarity: 'common', powerBonus: 95, icon: '👢', desc: '+5% Tốc độ di chuyển' },
  { id: 'tt_radar', slot: 'radar', slotLabel: 'Rađa', tier: 'tan_thu', requiredRace: 'all', name: 'Rađa Tân Thủ', rarity: 'common', powerBonus: 80, icon: '📡', desc: '+20 Ki · Dò Ngọc Rồng tầm gần' },

  // ================= 2. VẢI THÔ (uncommon) =================
  { id: 'vt_armor', slot: 'armor', slotLabel: 'Áo', tier: 'vai_tho', requiredRace: 'all', name: 'Áo Vải Thô', rarity: 'uncommon', powerBonus: 360, icon: '🦺', desc: '+120 HP · +3% Giảm sát thương' },
  { id: 'vt_pants', slot: 'pants', slotLabel: 'Quần', tier: 'vai_tho', requiredRace: 'all', name: 'Quần Vải Thô', rarity: 'uncommon', powerBonus: 320, icon: '👖', desc: '+105 HP · +2% Hồi HP' },
  { id: 'vt_gloves', slot: 'gloves', slotLabel: 'Găng', tier: 'vai_tho', requiredRace: 'all', name: 'Găng Vải Thô', rarity: 'uncommon', powerBonus: 430, icon: '🧤', desc: '+60 Sức đánh · +4% Chí mạng' },
  { id: 'vt_boots', slot: 'boots', slotLabel: 'Giày', tier: 'vai_tho', requiredRace: 'all', name: 'Giày Vải Thô', rarity: 'uncommon', powerBonus: 305, icon: '👢', desc: '+8% Tốc độ chạy & bay' },
  { id: 'vt_radar', slot: 'radar', slotLabel: 'Rađa', tier: 'vai_tho', requiredRace: 'all', name: 'Rađa Vải Thô', rarity: 'uncommon', powerBonus: 280, icon: '📡', desc: '+55 Ki · +3% Hồi Ki' },

  // ================= 3. LƯỠNG LONG (rare) =================
  { id: 'll_armor', slot: 'armor', slotLabel: 'Áo', tier: 'luong_long', requiredRace: 'all', name: 'Áo Lưỡng Long', rarity: 'rare', powerBonus: 1260, icon: '🦺', desc: '+360 HP · +6% Giảm sát thương' },
  { id: 'll_pants', slot: 'pants', slotLabel: 'Quần', tier: 'luong_long', requiredRace: 'all', name: 'Quần Lưỡng Long', rarity: 'rare', powerBonus: 1140, icon: '👖', desc: '+310 HP · +5% Hồi HP' },
  { id: 'll_gloves', slot: 'gloves', slotLabel: 'Găng', tier: 'luong_long', requiredRace: 'all', name: 'Găng Lưỡng Long', rarity: 'rare', powerBonus: 1520, icon: '🧤', desc: '+210 Sức đánh · +8% Chí mạng' },
  { id: 'll_boots', slot: 'boots', slotLabel: 'Giày', tier: 'luong_long', requiredRace: 'all', name: 'Giày Lưỡng Long', rarity: 'rare', powerBonus: 1080, icon: '👢', desc: '+13% Tốc độ chạy & bay' },
  { id: 'll_radar', slot: 'radar', slotLabel: 'Rađa', tier: 'luong_long', requiredRace: 'all', name: 'Rađa Lưỡng Long', rarity: 'rare', powerBonus: 1020, icon: '📡', desc: '+160 Ki · +7% Hồi Ki' },

  // ================= 4. KAIO (epic) =================
  { id: 'kaio_armor', slot: 'armor', slotLabel: 'Áo', tier: 'kaio', requiredRace: 'all', name: 'Áo Kaio', rarity: 'epic', powerBonus: 3450, icon: '🦺', desc: '+920 HP · +10% Giảm sát thương' },
  { id: 'kaio_pants', slot: 'pants', slotLabel: 'Quần', tier: 'kaio', requiredRace: 'all', name: 'Quần Kaio', rarity: 'epic', powerBonus: 3080, icon: '👖', desc: '+800 HP · +8% Hồi HP' },
  { id: 'kaio_gloves', slot: 'gloves', slotLabel: 'Găng', tier: 'kaio', requiredRace: 'all', name: 'Găng Kaio', rarity: 'epic', powerBonus: 4100, icon: '🧤', desc: '+560 Sức đánh · +13% Chí mạng' },
  { id: 'kaio_boots', slot: 'boots', slotLabel: 'Giày', tier: 'kaio', requiredRace: 'all', name: 'Giày Kaio', rarity: 'epic', powerBonus: 2920, icon: '👢', desc: '+19% Tốc độ · +8% Né tránh' },
  { id: 'kaio_radar', slot: 'radar', slotLabel: 'Rađa', tier: 'kaio', requiredRace: 'all', name: 'Rađa Kaio', rarity: 'epic', powerBonus: 2780, icon: '📡', desc: '+400 Ki · +11% Khí công' },

  // ================= 5. THẦN LINH (legend) =================
  { id: 'tl_armor', slot: 'armor', slotLabel: 'Áo', tier: 'than_linh', requiredRace: 'all', name: 'Áo Thần Linh', rarity: 'legend', powerBonus: 10100, icon: '🦺', desc: '+2.600 HP · +15% Giảm sát thương' },
  { id: 'tl_pants', slot: 'pants', slotLabel: 'Quần', tier: 'than_linh', requiredRace: 'all', name: 'Quần Thần Linh', rarity: 'legend', powerBonus: 9200, icon: '👖', desc: '+2.250 HP · +12% Hồi HP' },
  { id: 'tl_gloves', slot: 'gloves', slotLabel: 'Găng', tier: 'than_linh', requiredRace: 'all', name: 'Găng Thần Linh', rarity: 'legend', powerBonus: 12100, icon: '🧤', desc: '+1.550 Sức đánh · +19% Chí mạng' },
  { id: 'tl_boots', slot: 'boots', slotLabel: 'Giày', tier: 'than_linh', requiredRace: 'all', name: 'Giày Thần Linh', rarity: 'legend', powerBonus: 8800, icon: '👢', desc: '+26% Tốc độ · +13% ST chí mạng' },
  { id: 'tl_radar', slot: 'radar', slotLabel: 'Rađa', tier: 'than_linh', requiredRace: 'all', name: 'Rađa Thần Linh', rarity: 'legend', powerBonus: 8600, icon: '📡', desc: '+1.050 Ki · +19% Khí công' },

  // ================= 6. HỦY DIỆT (legend - bậc tối thượng) =================
  { id: 'hd_armor', slot: 'armor', slotLabel: 'Áo', tier: 'huy_diet', requiredRace: 'all', name: 'Áo Hủy Diệt', rarity: 'legend', powerBonus: 27600, icon: '🦺', desc: '+7.200 HP · +22% Giảm sát thương' },
  { id: 'hd_pants', slot: 'pants', slotLabel: 'Quần', tier: 'huy_diet', requiredRace: 'all', name: 'Quần Hủy Diệt', rarity: 'legend', powerBonus: 25400, icon: '👖', desc: '+6.400 HP · +18% Xuyên giáp' },
  { id: 'hd_gloves', slot: 'gloves', slotLabel: 'Găng', tier: 'huy_diet', requiredRace: 'all', name: 'Găng Hủy Diệt', rarity: 'legend', powerBonus: 33200, icon: '🧤', desc: '+4.500 Sức đánh · +26% Chí mạng' },
  { id: 'hd_boots', slot: 'boots', slotLabel: 'Giày', tier: 'huy_diet', requiredRace: 'all', name: 'Giày Hủy Diệt', rarity: 'legend', powerBonus: 24800, icon: '👢', desc: '+34% Tốc độ · +21% ST chí mạng' },
  { id: 'hd_radar', slot: 'radar', slotLabel: 'Rađa', tier: 'huy_diet', requiredRace: 'all', name: 'Rađa Hủy Diệt', rarity: 'legend', powerBonus: 24200, icon: '📡', desc: '+2.850 Ki · +28% Khí công' },

  // ================= SET KÍCH HOẠT THEO TỘC (SKH) =================
  // Songoku (Earth)
  { id: 'skh_songoku_armor', slot: 'armor', slotLabel: 'Áo', tier: 'kaio', requiredRace: 'earth', setId: 'songoku', setName: 'Kích Hoạt Songoku', setPieces: 5, name: 'Áo Songoku (SKH)', rarity: 'epic', powerBonus: 5300, icon: '🥋', desc: 'Set Songoku · +18% Khí công · +10% Giảm sát thương' },
  { id: 'skh_songoku_pants', slot: 'pants', slotLabel: 'Quần', tier: 'kaio', requiredRace: 'earth', setId: 'songoku', setName: 'Kích Hoạt Songoku', setPieces: 5, name: 'Quần Songoku (SKH)', rarity: 'epic', powerBonus: 4800, icon: '👖', desc: 'Set Songoku · +14% HP tối đa' },
  { id: 'skh_songoku_gloves', slot: 'gloves', slotLabel: 'Găng', tier: 'kaio', requiredRace: 'earth', setId: 'songoku', setName: 'Kích Hoạt Songoku', setPieces: 5, name: 'Găng Songoku (SKH)', rarity: 'epic', powerBonus: 6050, icon: '🧤', desc: 'Set Songoku · +22% ST Kamejoko' },
  { id: 'skh_songoku_boots', slot: 'boots', slotLabel: 'Giày', tier: 'kaio', requiredRace: 'earth', setId: 'songoku', setName: 'Kích Hoạt Songoku', setPieces: 5, name: 'Giày Songoku (SKH)', rarity: 'epic', powerBonus: 4550, icon: '👢', desc: 'Set Songoku · +17% Tốc độ & Né tránh' },
  { id: 'skh_songoku_radar', slot: 'radar', slotLabel: 'Rađa', tier: 'kaio', requiredRace: 'earth', setId: 'songoku', setName: 'Kích Hoạt Songoku', setPieces: 5, name: 'Rađa Songoku (SKH)', rarity: 'epic', powerBonus: 4450, icon: '📡', desc: 'Set Songoku · +16% Hồi Ki' },

  // Kakarot (Saiyan)
  { id: 'skh_kakarot_armor', slot: 'armor', slotLabel: 'Áo', tier: 'kaio', requiredRace: 'saiyan', setId: 'kakarot', setName: 'Kích Hoạt Kakarot', setPieces: 5, name: 'Áo Kakarot (SKH)', rarity: 'epic', powerBonus: 5500, icon: '🦺', desc: 'Set Kakarot · +16% Sức đánh · +12% HP tối đa' },
  { id: 'skh_kakarot_pants', slot: 'pants', slotLabel: 'Quần', tier: 'kaio', requiredRace: 'saiyan', setId: 'kakarot', setName: 'Kích Hoạt Kakarot', setPieces: 5, name: 'Quần Kakarot (SKH)', rarity: 'epic', powerBonus: 4950, icon: '👖', desc: 'Set Kakarot · +15% HP tối đa · +8% Giảm sát thương' },
  { id: 'skh_kakarot_gloves', slot: 'gloves', slotLabel: 'Găng', tier: 'kaio', requiredRace: 'saiyan', setId: 'kakarot', setName: 'Kích Hoạt Kakarot', setPieces: 5, name: 'Găng Kakarot (SKH)', rarity: 'epic', powerBonus: 6450, icon: '🧤', desc: 'Set Kakarot · +22% Chí mạng · +12% ST chí mạng' },
  { id: 'skh_kakarot_boots', slot: 'boots', slotLabel: 'Giày', tier: 'kaio', requiredRace: 'saiyan', setId: 'kakarot', setName: 'Kích Hoạt Kakarot', setPieces: 5, name: 'Giày Kakarot (SKH)', rarity: 'epic', powerBonus: 4750, icon: '👢', desc: 'Set Kakarot · +20% Tốc độ · +10% Sức đánh' },
  { id: 'skh_kakarot_radar', slot: 'radar', slotLabel: 'Rađa', tier: 'kaio', requiredRace: 'saiyan', setId: 'kakarot', setName: 'Kích Hoạt Kakarot', setPieces: 5, name: 'Rađa Kakarot (SKH)', rarity: 'epic', powerBonus: 4600, icon: '📡', desc: 'Set Kakarot · Giảm 10% hồi chiêu · +10% Hồi Ki' },

  // Pikkoro (Namek)
  { id: 'skh_pikkoro_armor', slot: 'armor', slotLabel: 'Áo', tier: 'kaio', requiredRace: 'namek', setId: 'pikkoro', setName: 'Kích Hoạt Pikkoro', setPieces: 5, name: 'Áo Pikkoro (SKH)', rarity: 'epic', powerBonus: 5600, icon: '🧥', desc: 'Set Pikkoro · +24% HP tối đa · +12% Giảm sát thương' },
  { id: 'skh_pikkoro_pants', slot: 'pants', slotLabel: 'Quần', tier: 'kaio', requiredRace: 'namek', setId: 'pikkoro', setName: 'Kích Hoạt Pikkoro', setPieces: 5, name: 'Quần Pikkoro (SKH)', rarity: 'epic', powerBonus: 5200, icon: '👖', desc: 'Set Pikkoro · +16% Giảm sát thương · +12% Hồi HP' },
  { id: 'skh_pikkoro_gloves', slot: 'gloves', slotLabel: 'Găng', tier: 'kaio', requiredRace: 'namek', setId: 'pikkoro', setName: 'Kích Hoạt Pikkoro', setPieces: 5, name: 'Găng Pikkoro (SKH)', rarity: 'epic', powerBonus: 5750, icon: '🧤', desc: 'Set Pikkoro · +24% Sức đánh · +10% Chí mạng' },
  { id: 'skh_pikkoro_boots', slot: 'boots', slotLabel: 'Giày', tier: 'kaio', requiredRace: 'namek', setId: 'pikkoro', setName: 'Kích Hoạt Pikkoro', setPieces: 5, name: 'Giày Pikkoro (SKH)', rarity: 'epic', powerBonus: 4700, icon: '👢', desc: 'Set Pikkoro · +15% Hồi HP · +14% Tốc độ' },
  { id: 'skh_pikkoro_radar', slot: 'radar', slotLabel: 'Rađa', tier: 'kaio', requiredRace: 'namek', setId: 'pikkoro', setName: 'Kích Hoạt Pikkoro', setPieces: 5, name: 'Rađa Pikkoro (SKH)', rarity: 'epic', powerBonus: 4600, icon: '📡', desc: 'Set Pikkoro · +18% Ki tối đa · +14% Hồi Ki' },

  // Frieza (Frieza)
  { id: 'skh_frieza_armor', slot: 'armor', slotLabel: 'Áo', tier: 'kaio', requiredRace: 'frieza', setId: 'frieza', setName: 'Kích Hoạt Frieza', setPieces: 5, name: 'Áo Frieza (SKH)', rarity: 'epic', powerBonus: 5450, icon: '🛡️', desc: 'Set Frieza · +20% Xuyên giáp · +8% Giảm sát thương' },
  { id: 'skh_frieza_pants', slot: 'pants', slotLabel: 'Quần', tier: 'kaio', requiredRace: 'frieza', setId: 'frieza', setName: 'Kích Hoạt Frieza', setPieces: 5, name: 'Quần Frieza (SKH)', rarity: 'epic', powerBonus: 4950, icon: '👖', desc: 'Set Frieza · +16% Khí công · +10% HP tối đa' },
  { id: 'skh_frieza_gloves', slot: 'gloves', slotLabel: 'Găng', tier: 'kaio', requiredRace: 'frieza', setId: 'frieza', setName: 'Kích Hoạt Frieza', setPieces: 5, name: 'Găng Frieza (SKH)', rarity: 'epic', powerBonus: 6350, icon: '🧤', desc: 'Set Frieza · +22% Khí công · +14% Chí mạng' },
  { id: 'skh_frieza_boots', slot: 'boots', slotLabel: 'Giày', tier: 'kaio', requiredRace: 'frieza', setId: 'frieza', setName: 'Kích Hoạt Frieza', setPieces: 5, name: 'Giày Frieza (SKH)', rarity: 'epic', powerBonus: 5100, icon: '👢', desc: 'Set Frieza · +22% Tốc độ bay/chạy' },
  { id: 'skh_frieza_radar', slot: 'radar', slotLabel: 'Rađa', tier: 'kaio', requiredRace: 'frieza', setId: 'frieza', setName: 'Kích Hoạt Frieza', setPieces: 5, name: 'Rađa Frieza (SKH)', rarity: 'epic', powerBonus: 4800, icon: '📡', desc: 'Set Frieza · +18% Hồi Ki · +12% Xuyên giáp' },

  // ================= CẢI TRANG & BÔNG TAI PORATA =================
  { id: 'ct_chien_than', slot: 'fashion', slotLabel: 'Cải trang', tier: 'kaio', requiredRace: 'all', name: 'Cải trang Chiến Thần', rarity: 'epic', powerBonus: 2600, icon: '🧥', desc: '+116% Zeni rơi · +6% Sát thương · Ngoại hình tách riêng' },
  { id: 'ct_broly_legend', slot: 'fashion', slotLabel: 'Cải trang', tier: 'than_linh', requiredRace: 'saiyan', name: 'Cải trang Broly Cuồng Nộ', rarity: 'legend', powerBonus: 9400, icon: '🟢', desc: '+24% Sát thương · +18% Chí mạng · Hào quang Lục Bạo' },
  { id: 'ct_golden_emperor', slot: 'fashion', slotLabel: 'Cải trang', tier: 'huy_diet', requiredRace: 'frieza', name: 'Cải trang Hoàng Kim Đế Vương', rarity: 'legend', powerBonus: 21500, icon: '👑', desc: '+30% Khí công · +16% Tốc độ · +15% Xuyên giáp' },
  { id: 'potara_c1', slot: 'potara', slotLabel: 'Porata', tier: 'kaio', requiredRace: 'all', name: 'Bông tai Porata Cấp 1', rarity: 'epic', powerBonus: 4500, icon: '💍', desc: '+15% Sát thương · +15% HP tối đa · Hợp thể Đệ tử' },
  { id: 'potara_c2', slot: 'potara', slotLabel: 'Porata', tier: 'than_linh', requiredRace: 'all', name: 'Bông tai Porata Cấp 2', rarity: 'legend', powerBonus: 13800, icon: '💠', desc: '+28% Sát thương · +28% HP tối đa · +12% Xuyên giáp' },
  { id: 'potara_c3', slot: 'potara', slotLabel: 'Porata', tier: 'huy_diet', requiredRace: 'all', name: 'Bông tai Porata Cấp 3 (Hủy Diệt)', rarity: 'legend', powerBonus: 31000, icon: '🌌', desc: '+45% Sát thương · +40% HP tối đa · +25% Xuyên giáp' },
];

/** Alias tên ngắn gọn theo chuẩn thiết kế (giữ NRO_* cho code cũ) */
export const SET_BONUSES = GEAR_SET_BONUSES;
export const EQUIPMENT_CATALOG = NRO_EQUIPMENT_CATALOG;

export const DROP_TABLES: DropTableEntry[] = [
  {
    sourceId: 'mob_beach',
    sourceName: 'Quái Bờ Biển Kame',
    isBoss: false,
    gearDropChance: 0.18,
    tierPool: ['tan_thu', 'vai_tho'],
    bonusDrops: [
      { itemId: 'copper_ore', chance: 0.25, minCount: 1, maxCount: 2 },
      { itemId: 'hp_pot', chance: 0.12, minCount: 1, maxCount: 2 },
    ],
  },
  {
    sourceId: 'mob_dragon_cave',
    sourceName: 'Quái Rừng Hang Rồng',
    isBoss: false,
    gearDropChance: 0.12,
    tierPool: ['vai_tho', 'luong_long'],
    bonusDrops: [
      { itemId: 'shard_forge', chance: 0.22, minCount: 1, maxCount: 3 },
      { itemId: 'capsule', chance: 0.06, minCount: 1, maxCount: 1 },
    ],
  },
  {
    sourceId: 'mob_namek_frieza',
    sourceName: 'Quân Đoàn Frieza / Namek',
    isBoss: false,
    gearDropChance: 0.07,
    tierPool: ['luong_long', 'kaio'],
    setPool: ['songoku', 'kakarot', 'pikkoro', 'frieza'],
    bonusDrops: [
      { itemId: 'gem_stun', chance: 0.05, minCount: 1, maxCount: 1 },
      { itemId: 'shard_pet', chance: 0.1, minCount: 1, maxCount: 2 },
      { itemId: 'disciple_skill_scroll', chance: 0.04, minCount: 1, maxCount: 1 },
    ],
  },
  {
    sourceId: 'boss_ancient_dragon',
    sourceName: 'BOSS · Rồng Đá Cổ Đại',
    isBoss: true,
    gearDropChance: 0.65,
    tierPool: ['kaio', 'than_linh'],
    setPool: ['songoku', 'kakarot', 'pikkoro', 'frieza'],
    bonusDrops: [
      { itemId: 'potara_shard', chance: 0.12, minCount: 1, maxCount: 2 },
      { itemId: 'shard_forge', chance: 0.85, minCount: 5, maxCount: 12 },
      { itemId: 'egg_normal', chance: 0.18, minCount: 1, maxCount: 1 },
      { itemId: 'disciple_skill_scroll', chance: 0.25, minCount: 1, maxCount: 2 },
      { itemId: 'mythic_egg_shard', chance: 0.5, minCount: 1, maxCount: 3 },
    ],
  },
  {
    sourceId: 'boss_destruction',
    sourceName: 'BOSS Thế Giới · Hủy Diệt',
    isBoss: true,
    gearDropChance: 1.0,
    tierPool: ['than_linh', 'huy_diet'],
    setPool: ['songoku', 'kakarot', 'pikkoro', 'frieza'],
    bonusDrops: [
      { itemId: 'potara_shard', chance: 0.35, minCount: 2, maxCount: 5 },
      { itemId: 'gem_stun', chance: 0.4, minCount: 1, maxCount: 3 },
      { itemId: 'egg_mythic', chance: 0.12, minCount: 1, maxCount: 1 },
      { itemId: 'mythic_egg_shard', chance: 0.8, minCount: 3, maxCount: 6 },
      { itemId: 'disciple_skill_scroll', chance: 0.5, minCount: 1, maxCount: 3 },
    ],
  },
];

/** Đường dẫn icon PNG thật của trang bị (58 icon trong public/assets/ui/gear/) */
export function gearIconSrc(id: string): string {
  return `/assets/ui/gear/${id}.png`;
}

export const GEAR_BAG_ITEMS: BagItem[] = [
  { id: 'potara_shard', name: 'Mảnh Bông tai Porata', category: 'material', count: 0, rarity: 'legend', icon: '💍', desc: 'Ghép Bông tai Porata Cấp 1–3 để hợp thể Đệ tử.' },
  { id: 'skh_chest', name: 'Rương Kích Hoạt Tộc', category: 'bag', count: 0, rarity: 'epic', icon: '📦', desc: 'Mở ra 1 món SKH đúng tộc (Songoku, Kakarot, Pikkoro, Frieza).' },
  { id: 'huy_diet_orb', name: 'Tinh Thể Hủy Diệt', category: 'material', count: 0, rarity: 'legend', icon: '🟣', desc: 'Dùng nâng cấp trang bị Thần Linh lên Hủy Diệt.' },
];