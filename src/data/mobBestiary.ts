/**
 * HỆ THỐNG QUÁI VẬT & BOSS (Bestiary + Spawn Ecology)
 * Ngọc Rồng Thế Giới Mở — TypeScript + HTML5 Canvas
 *
 * - Bao phủ đủ 13 khu vực Hành Tinh Trái Đất (Bậc 1 → 7)
 * - Kèm khung mở rộng Namek · Frieza/Saiyan · Thần Giới (Bậc 8 → 12)
 * - Mọi quái mới đều có `fallbackSprite` thuộc 7 sprite sẵn có để vẽ cuốn chiếu an toàn
 */

export type ExistingMobSpriteKind =
  | 'kame_crab'
  | 'kame_pirate'
  | 'dino'
  | 'bear'
  | 'pirate'
  | 'saibaman'
  | 'boss_dragon';

export type PlannedMobSpriteKind =
  | 'rr_robot'
  | 'aru_boar'
  | 'aru_octopus'
  | 'martial_fighter'
  | 'desert_scorpion'
  | 'rock_golem'
  | 'tao_boss'
  | 'android_hunter'
  | 'nappa_boss'
  | 'cell_jr'
  | 'perfect_cell';

export type MobSpriteKind = ExistingMobSpriteKind | PlannedMobSpriteKind;

export type MobAiStyle =
  | 'passive'
  | 'melee_chase'
  | 'charger'
  | 'ranged_ki'
  | 'boss_pattern';

export type MobDropCategory = 'normal' | 'elite' | 'miniboss' | 'worldboss';

export type ZoneSpawnPattern = 'outer_ring' | 'cluster' | 'wild_patrol' | 'arena_wave';

export type BossSkillKind = 'aoe_ring' | 'line_beam' | 'dash_slam' | 'summon' | 'enrage_nova';

export interface BossSkillDef {
  id: string;
  name: string;
  kind: BossSkillKind;
  /** Thời gian hiện vòng cảnh báo đỏ trước khi tung đòn (giây) */
  telegraphSec: number;
  /** Bán kính hoặc tầm dài đòn đánh (px world-space) */
  radius: number;
  /** Hệ số sát thương dựa trên `atk` của Boss */
  dmgMult: number;
  cooldownSec: number;
  /** Chỉ tung chiêu khi HP < enrageHpPct (mặc định 30%) */
  enrageOnly?: boolean;
}

export interface MobSpeciesDef {
  id: string;
  name: string;
  spriteKey: MobSpriteKind;
  fallbackSprite: ExistingMobSpriteKind;
  /** Màu nhuộm nhẹ khi tái sử dụng sprite (hex) */
  tintColor?: string;
  scale: number;
  powerTier: number;
  aiStyle: MobAiStyle;
  hp: number;
  atk: number;
  /** Tốc độ di chuyển (px/s) */
  speed: number;
  /** Tầm phát hiện người chơi (px); passive dùng làm tầm đuổi khi bị đánh */
  aggroRange: number;
  respawnSec: number;
  dropCategory: MobDropCategory;
  tnsmReward: number;
  zeniReward: number;
  isBoss?: boolean;
  /** Ngưỡng % HP vào trạng thái Cuồng Nộ (mặc định 30 cho Boss) */
  enrageHpPct?: number;
  bossSkills?: readonly BossSkillDef[];
}

export interface MobClusterDef {
  id: string;
  label: string;
  speciesId: string;
  count: number;
  /** Vị trí tương đối so với tâm map (px) */
  offsetX: number;
  offsetZ: number;
  /** Bán kính tản quái trong cụm (px) */
  spreadRadius: number;
}

export interface ZoneBossSpawnDef {
  speciesId: string;
  offsetX: number;
  offsetZ: number;
  respawnSec: number;
  announceGlobal?: boolean;
}

export interface ZoneMobRoster {
  zoneId: string;
  zoneName: string;
  minTier: number;
  maxTier: number;
  isSafeHub: boolean;
  /** Bán kính vùng quảng trường NPC cấm spawn quái (px) */
  safeRadius: number;
  spawnPattern: ZoneSpawnPattern;
  /** Tỉ lệ 0..1 khi spawn quái thường trở thành Siêu Quái / Tinh Anh */
  eliteChance: number;
  clusters: readonly MobClusterDef[];
  boss?: ZoneBossSpawnDef;
}

export interface ComputedMobStats {
  speciesId: string;
  name: string;
  spriteKey: MobSpriteKind;
  fallbackSprite: ExistingMobSpriteKind;
  tintColor?: string;
  auraColor?: string;
  isElite: boolean;
  isBoss: boolean;
  scale: number;
  powerTier: number;
  aiStyle: MobAiStyle;
  hp: number;
  atk: number;
  speed: number;
  aggroRange: number;
  respawnSec: number;
  dropCategory: MobDropCategory;
  tnsmReward: number;
  zeniReward: number;
  enrageHpPct: number;
  bossSkills: readonly BossSkillDef[];
}

export interface FuturePlanetTierDef {
  powerTier: number;
  planet: 'namek' | 'frieza_saiyan' | 'god_realm';
  regionName: string;
  baseMobHp: number;
  baseMobAtk: number;
  baseTnsm: number;
  plannedMobs: readonly string[];
  plannedBosses: readonly string[];
}

// ============================================================================
// CẤU HÌNH SIÊU QUÁI (ELITE) & LỘ TRÌNH BẬC 8 → 12
// ============================================================================

export const ELITE_MODIFIER = {
  hpMult: 3.2,
  atkMult: 1.65,
  speedMult: 1.12,
  scaleMult: 1.32,
  tnsmMult: 3,
  zeniMult: 2.5,
  auraColor: '#facc15',
  prefix: 'Siêu ',
} as const;

export const FUTURE_PLANET_TIERS: readonly FuturePlanetTierDef[] = [
  {
    powerTier: 8,
    planet: 'namek',
    regionName: 'Hành Tinh Namek · Làng Namek & Đầm Lầy',
    baseMobHp: 420_000,
    baseMobAtk: 10_000,
    baseTnsm: 95_000,
    plannedMobs: ['Lính Trinh Sát Frieza', 'Cự Thú Đầm Lầy Namek', 'Robot Thu Thập Ngọc'],
    plannedBosses: ['Dodoria', 'Zarbon Biến Hình'],
  },
  {
    powerTier: 9,
    planet: 'namek',
    regionName: 'Hành Tinh Namek · Chiến Trường Frieza',
    baseMobHp: 1_400_000,
    baseMobAtk: 26_000,
    baseTnsm: 310_000,
    plannedMobs: ['Cận Vệ Frieza', 'Đội Viên Hỏa Lực Ginyu', 'Quái Thú Điện Giật'],
    plannedBosses: ['Recoome', 'Đội Trưởng Ginyu'],
  },
  {
    powerTier: 10,
    planet: 'frieza_saiyan',
    regionName: 'Hành Tinh Frieza · Pháo Đài Vũ Trụ',
    baseMobHp: 5_000_000,
    baseMobAtk: 72_000,
    baseTnsm: 1_050_000,
    plannedMobs: ['Vệ Binh Hoàng Gia Frieza', 'Cyborg Vũ Trụ', 'Sát Thủ Thiên Hà'],
    plannedBosses: ['Cooler', 'Frieza Đại Đế 100%'],
  },
  {
    powerTier: 11,
    planet: 'frieza_saiyan',
    regionName: 'Hành Tinh Saiyan · Ngoại Vực Cuồng Nộ',
    baseMobHp: 18_000_000,
    baseMobAtk: 210_000,
    baseTnsm: 3_600_000,
    plannedMobs: ['Chiến Binh Saiyan Cổ Đại', 'Khỉ Đột Khổng Lồ', 'Kẻ Săn Tiền Thưởng Vũ Trụ'],
    plannedBosses: ['Vua Vegeta Ảo Ảnh', 'Broly Huyền Thoại'],
  },
  {
    powerTier: 12,
    planet: 'god_realm',
    regionName: 'Thần Giới · Hành Tinh Beerus & Vũ Trụ 11',
    baseMobHp: 70_000_000,
    baseMobAtk: 650_000,
    baseTnsm: 12_500_000,
    plannedMobs: ['Tinh Linh Thần Khí', 'Hộ Vệ Vũ Trụ', 'Chiến Binh Kiêu Hãnh'],
    plannedBosses: ['Thần Hủy Diệt Beerus', 'Jiren Toàn Lực'],
  },
] as const;

// ============================================================================
// TỪ ĐIỂN QUÁI VẬT & BOSS TRÁI ĐẤT (BẬC 1 → 7)
// ============================================================================

export const MOB_SPECIES: Record<string, MobSpeciesDef> = {
  // --------------------------------------------------------------------------
  // BẬC 1 — TÂN THỦ (LÀNG KHỞI HÀNH & ĐẢO KAME)
  // --------------------------------------------------------------------------
  baby_crab: {
    id: 'baby_crab',
    name: 'Cua Con Bãi Cỏ',
    spriteKey: 'kame_crab',
    fallbackSprite: 'kame_crab',
    tintColor: '#a7f3d0',
    scale: 0.85,
    powerTier: 1,
    aiStyle: 'passive',
    hp: 180,
    atk: 16,
    speed: 62,
    aggroRange: 140,
    respawnSec: 6,
    dropCategory: 'normal',
    tnsmReward: 38,
    zeniReward: 30,
  },
  wild_cub: {
    id: 'wild_cub',
    name: 'Gấu Con Tinh Nghịch',
    spriteKey: 'bear',
    fallbackSprite: 'bear',
    tintColor: '#d6a272',
    scale: 0.82,
    powerTier: 1,
    aiStyle: 'passive',
    hp: 240,
    atk: 20,
    speed: 68,
    aggroRange: 150,
    respawnSec: 7,
    dropCategory: 'normal',
    tnsmReward: 48,
    zeniReward: 38,
  },
  kame_sand_crab: {
    id: 'kame_sand_crab',
    name: 'Cua Đá Bãi Biển',
    spriteKey: 'kame_crab',
    fallbackSprite: 'kame_crab',
    scale: 1.0,
    powerTier: 1,
    aiStyle: 'passive',
    hp: 290,
    atk: 24,
    speed: 65,
    aggroRange: 160,
    respawnSec: 7,
    dropCategory: 'normal',
    tnsmReward: 56,
    zeniReward: 45,
  },

  // --------------------------------------------------------------------------
  // BẬC 2 — ĐẢO KAME · LÀNG ARU · RỪNG PAOZU · ĐỒI HOA CÚC
  // --------------------------------------------------------------------------
  kame_beach_pirate: {
    id: 'kame_beach_pirate',
    name: 'Hải Tặc Bãi Biển',
    spriteKey: 'kame_pirate',
    fallbackSprite: 'kame_pirate',
    scale: 1.0,
    powerTier: 2,
    aiStyle: 'melee_chase',
    hp: 580,
    atk: 45,
    speed: 88,
    aggroRange: 210,
    respawnSec: 8,
    dropCategory: 'normal',
    tnsmReward: 120,
    zeniReward: 95,
  },
  aru_wild_boar: {
    id: 'aru_wild_boar',
    name: 'Lợn Rừng Phá Làng',
    spriteKey: 'aru_boar',
    fallbackSprite: 'bear',
    tintColor: '#d97706',
    scale: 0.96,
    powerTier: 2,
    aiStyle: 'charger',
    hp: 660,
    atk: 50,
    speed: 90,
    aggroRange: 210,
    respawnSec: 8,
    dropCategory: 'normal',
    tnsmReward: 135,
    zeniReward: 110,
  },
  aru_reef_octopus: {
    id: 'aru_reef_octopus',
    name: 'Bạch Tuộc Bãi Cạn',
    spriteKey: 'aru_octopus',
    fallbackSprite: 'kame_crab',
    tintColor: '#a855f7',
    scale: 0.98,
    powerTier: 2,
    aiStyle: 'ranged_ki',
    hp: 600,
    atk: 54,
    speed: 78,
    aggroRange: 250,
    respawnSec: 8,
    dropCategory: 'normal',
    tnsmReward: 140,
    zeniReward: 115,
  },
  aru_bandit_bear: {
    id: 'aru_bandit_bear',
    name: 'Gấu Ăn Cướp',
    spriteKey: 'bear',
    fallbackSprite: 'bear',
    scale: 1.05,
    powerTier: 2,
    aiStyle: 'melee_chase',
    hp: 680,
    atk: 52,
    speed: 84,
    aggroRange: 210,
    respawnSec: 8,
    dropCategory: 'normal',
    tnsmReward: 135,
    zeniReward: 110,
  },
  rr_scout_bot: {
    id: 'rr_scout_bot',
    name: 'Robot Red Ribbon Do Thám',
    spriteKey: 'rr_robot',
    fallbackSprite: 'pirate',
    tintColor: '#e2e8f0',
    scale: 0.95,
    powerTier: 2,
    aiStyle: 'ranged_ki',
    hp: 620,
    atk: 56,
    speed: 82,
    aggroRange: 270,
    respawnSec: 9,
    dropCategory: 'normal',
    tnsmReward: 145,
    zeniReward: 120,
  },
  paozu_raptor: {
    id: 'paozu_raptor',
    name: 'Khủng Long Xanh Paozu',
    spriteKey: 'dino',
    fallbackSprite: 'dino',
    scale: 1.0,
    powerTier: 2,
    aiStyle: 'melee_chase',
    hp: 760,
    atk: 58,
    speed: 96,
    aggroRange: 220,
    respawnSec: 8,
    dropCategory: 'normal',
    tnsmReward: 155,
    zeniReward: 125,
  },
  paozu_wild_bear: {
    id: 'paozu_wild_bear',
    name: 'Gấu Rừng Paozu',
    spriteKey: 'bear',
    fallbackSprite: 'bear',
    tintColor: '#8c6239',
    scale: 1.1,
    powerTier: 2,
    aiStyle: 'melee_chase',
    hp: 840,
    atk: 62,
    speed: 86,
    aggroRange: 220,
    respawnSec: 9,
    dropCategory: 'normal',
    tnsmReward: 165,
    zeniReward: 130,
  },
  hill_saibaman: {
    id: 'hill_saibaman',
    name: 'Mầm Saibamen Dại',
    spriteKey: 'saibaman',
    fallbackSprite: 'saibaman',
    tintColor: '#86efac',
    scale: 0.95,
    powerTier: 2,
    aiStyle: 'melee_chase',
    hp: 790,
    atk: 64,
    speed: 102,
    aggroRange: 230,
    respawnSec: 8,
    dropCategory: 'normal',
    tnsmReward: 170,
    zeniReward: 135,
  },

  // --------------------------------------------------------------------------
  // BẬC 3 — PAOZU SÂU · ĐỒI HOA CÚC · TÂY ĐÔ
  // --------------------------------------------------------------------------
  paozu_charging_dino: {
    id: 'paozu_charging_dino',
    name: 'Khủng Long Sừng Húc',
    spriteKey: 'dino',
    fallbackSprite: 'dino',
    tintColor: '#fb923c',
    scale: 1.15,
    powerTier: 3,
    aiStyle: 'charger',
    hp: 1_850,
    atk: 132,
    speed: 98,
    aggroRange: 250,
    respawnSec: 9,
    dropCategory: 'normal',
    tnsmReward: 380,
    zeniReward: 290,
  },
  hill_raider: {
    id: 'hill_raider',
    name: 'Cướp Đồi Hoa',
    spriteKey: 'pirate',
    fallbackSprite: 'pirate',
    tintColor: '#4ade80',
    scale: 1.0,
    powerTier: 3,
    aiStyle: 'melee_chase',
    hp: 1_680,
    atk: 122,
    speed: 96,
    aggroRange: 230,
    respawnSec: 9,
    dropCategory: 'normal',
    tnsmReward: 350,
    zeniReward: 280,
  },
  moss_golem: {
    id: 'moss_golem',
    name: 'Cự Thạch Rêu Đồi Cúc',
    spriteKey: 'rock_golem',
    fallbackSprite: 'bear',
    tintColor: '#65a30d',
    scale: 1.15,
    powerTier: 3,
    aiStyle: 'charger',
    hp: 2_350,
    atk: 145,
    speed: 78,
    aggroRange: 230,
    respawnSec: 10,
    dropCategory: 'normal',
    tnsmReward: 440,
    zeniReward: 320,
  },
  city_street_punk: {
    id: 'city_street_punk',
    name: 'Côn Đồ Ngoại Ô Tây Đô',
    spriteKey: 'pirate',
    fallbackSprite: 'pirate',
    tintColor: '#60a5fa',
    scale: 1.0,
    powerTier: 3,
    aiStyle: 'melee_chase',
    hp: 1_950,
    atk: 138,
    speed: 100,
    aggroRange: 240,
    respawnSec: 9,
    dropCategory: 'normal',
    tnsmReward: 410,
    zeniReward: 340,
  },
  rr_assault_bot: {
    id: 'rr_assault_bot',
    name: 'Robot Đột Kích Red Ribbon',
    spriteKey: 'rr_robot',
    fallbackSprite: 'pirate',
    tintColor: '#94a3b8',
    scale: 1.05,
    powerTier: 3,
    aiStyle: 'ranged_ki',
    hp: 2_200,
    atk: 160,
    speed: 88,
    aggroRange: 290,
    respawnSec: 10,
    dropCategory: 'normal',
    tnsmReward: 470,
    zeniReward: 380,
  },

  // --------------------------------------------------------------------------
  // BẬC 4 — TÂY ĐÔ · TP SATAN · SA MẠC YAMCHA · HANG RỒNG
  // --------------------------------------------------------------------------
  rogue_fighter: {
    id: 'rogue_fighter',
    name: 'Võ Sĩ Nổi Loạn',
    spriteKey: 'martial_fighter',
    fallbackSprite: 'kame_pirate',
    tintColor: '#f87171',
    scale: 1.05,
    powerTier: 4,
    aiStyle: 'charger',
    hp: 5_200,
    atk: 310,
    speed: 112,
    aggroRange: 260,
    respawnSec: 10,
    dropCategory: 'normal',
    tnsmReward: 1_150,
    zeniReward: 850,
  },
  satan_brawler: {
    id: 'satan_brawler',
    name: 'Võ Sĩ Đường Phố',
    spriteKey: 'martial_fighter',
    fallbackSprite: 'pirate',
    tintColor: '#dc2626',
    scale: 1.05,
    powerTier: 4,
    aiStyle: 'melee_chase',
    hp: 5_600,
    atk: 330,
    speed: 108,
    aggroRange: 250,
    respawnSec: 10,
    dropCategory: 'normal',
    tnsmReward: 1_220,
    zeniReward: 920,
  },
  rr_heavy_bot: {
    id: 'rr_heavy_bot',
    name: 'Robot Hạng Nặng RR',
    spriteKey: 'rr_robot',
    fallbackSprite: 'pirate',
    tintColor: '#a855f7',
    scale: 1.15,
    powerTier: 4,
    aiStyle: 'ranged_ki',
    hp: 6_800,
    atk: 385,
    speed: 82,
    aggroRange: 310,
    respawnSec: 11,
    dropCategory: 'normal',
    tnsmReward: 1_420,
    zeniReward: 1_050,
  },
  desert_bandit: {
    id: 'desert_bandit',
    name: 'Đạo Tặc Sa Mạc',
    spriteKey: 'pirate',
    fallbackSprite: 'pirate',
    tintColor: '#eab308',
    scale: 1.05,
    powerTier: 4,
    aiStyle: 'melee_chase',
    hp: 5_400,
    atk: 340,
    speed: 110,
    aggroRange: 260,
    respawnSec: 10,
    dropCategory: 'normal',
    tnsmReward: 1_200,
    zeniReward: 960,
  },
  sand_scorpion: {
    id: 'sand_scorpion',
    name: 'Bọ Cạp Sa Mạc',
    spriteKey: 'desert_scorpion',
    fallbackSprite: 'kame_crab',
    tintColor: '#f59e0b',
    scale: 1.1,
    powerTier: 4,
    aiStyle: 'charger',
    hp: 6_200,
    atk: 375,
    speed: 115,
    aggroRange: 270,
    respawnSec: 10,
    dropCategory: 'normal',
    tnsmReward: 1_350,
    zeniReward: 980,
  },
  cave_crystal_scorpion: {
    id: 'cave_crystal_scorpion',
    name: 'Bọ Cạp Pha Lê Hang Rồng',
    spriteKey: 'desert_scorpion',
    fallbackSprite: 'kame_crab',
    tintColor: '#c084fc',
    scale: 1.12,
    powerTier: 4,
    aiStyle: 'charger',
    hp: 6_900,
    atk: 405,
    speed: 114,
    aggroRange: 270,
    respawnSec: 11,
    dropCategory: 'normal',
    tnsmReward: 1_480,
    zeniReward: 1_120,
  },

  // --------------------------------------------------------------------------
  // BẬC 5 — TP SATAN · SA MẠC · HANG RỒNG · THÁP KARIN · VÕ ĐÀI
  // --------------------------------------------------------------------------
  android_proto: {
    id: 'android_proto',
    name: 'Android Thử Nghiệm',
    spriteKey: 'android_hunter',
    fallbackSprite: 'pirate',
    tintColor: '#38bdf8',
    scale: 1.05,
    powerTier: 5,
    aiStyle: 'ranged_ki',
    hp: 15_500,
    atk: 740,
    speed: 112,
    aggroRange: 320,
    respawnSec: 11,
    dropCategory: 'normal',
    tnsmReward: 3_400,
    zeniReward: 2_400,
  },
  desert_saibaman: {
    id: 'desert_saibaman',
    name: 'Saibamen Bão Cát',
    spriteKey: 'saibaman',
    fallbackSprite: 'saibaman',
    tintColor: '#fcd34d',
    scale: 1.05,
    powerTier: 5,
    aiStyle: 'charger',
    hp: 14_800,
    atk: 790,
    speed: 124,
    aggroRange: 280,
    respawnSec: 10,
    dropCategory: 'normal',
    tnsmReward: 3_350,
    zeniReward: 2_300,
  },
  magma_golem: {
    id: 'magma_golem',
    name: 'Golem Nham Thạch',
    spriteKey: 'rock_golem',
    fallbackSprite: 'bear',
    tintColor: '#ef4444',
    scale: 1.25,
    powerTier: 5,
    aiStyle: 'melee_chase',
    hp: 20_500,
    atk: 820,
    speed: 86,
    aggroRange: 260,
    respawnSec: 12,
    dropCategory: 'normal',
    tnsmReward: 4_100,
    zeniReward: 2_700,
  },
  cave_drake: {
    id: 'cave_drake',
    name: 'Tiểu Long Hang Sâu',
    spriteKey: 'dino',
    fallbackSprite: 'dino',
    tintColor: '#c026d3',
    scale: 1.18,
    powerTier: 5,
    aiStyle: 'ranged_ki',
    hp: 18_200,
    atk: 910,
    speed: 106,
    aggroRange: 310,
    respawnSec: 12,
    dropCategory: 'normal',
    tnsmReward: 4_350,
    zeniReward: 2_900,
  },
  temple_stone_guardian: {
    id: 'temple_stone_guardian',
    name: 'Tượng Đá Thử Thách',
    spriteKey: 'rock_golem',
    fallbackSprite: 'bear',
    tintColor: '#fef08a',
    scale: 1.2,
    powerTier: 5,
    aiStyle: 'charger',
    hp: 19_800,
    atk: 860,
    speed: 92,
    aggroRange: 270,
    respawnSec: 11,
    dropCategory: 'normal',
    tnsmReward: 4_200,
    zeniReward: 2_850,
  },
  temple_monk_fighter: {
    id: 'temple_monk_fighter',
    name: 'Hộ Vệ Tháp Karin',
    spriteKey: 'martial_fighter',
    fallbackSprite: 'kame_pirate',
    tintColor: '#fb923c',
    scale: 1.05,
    powerTier: 5,
    aiStyle: 'melee_chase',
    hp: 17_400,
    atk: 880,
    speed: 118,
    aggroRange: 280,
    respawnSec: 11,
    dropCategory: 'normal',
    tnsmReward: 4_000,
    zeniReward: 2_750,
  },
  tourney_striker: {
    id: 'tourney_striker',
    name: 'Võ Sĩ Vòng Loại',
    spriteKey: 'martial_fighter',
    fallbackSprite: 'kame_pirate',
    tintColor: '#3b82f6',
    scale: 1.05,
    powerTier: 5,
    aiStyle: 'melee_chase',
    hp: 18_800,
    atk: 940,
    speed: 120,
    aggroRange: 290,
    respawnSec: 10,
    dropCategory: 'normal',
    tnsmReward: 4_450,
    zeniReward: 3_100,
  },

  // --------------------------------------------------------------------------
  // BẬC 6 — THÁP KARIN · VÕ ĐÀI · HỐ VA CHẠM SAIYAN · VÕ ĐÀI CELL
  // --------------------------------------------------------------------------
  sky_ki_sentinel: {
    id: 'sky_ki_sentinel',
    name: 'Vệ Binh Thần Khí',
    spriteKey: 'android_hunter',
    fallbackSprite: 'pirate',
    tintColor: '#2dd4bf',
    scale: 1.08,
    powerTier: 6,
    aiStyle: 'ranged_ki',
    hp: 46_000,
    atk: 1_820,
    speed: 118,
    aggroRange: 340,
    respawnSec: 12,
    dropCategory: 'normal',
    tnsmReward: 10_800,
    zeniReward: 6_800,
  },
  tourney_charger: {
    id: 'tourney_charger',
    name: 'Quyền Vương Xung Kích',
    spriteKey: 'martial_fighter',
    fallbackSprite: 'bear',
    tintColor: '#f97316',
    scale: 1.12,
    powerTier: 6,
    aiStyle: 'charger',
    hp: 54_000,
    atk: 2_050,
    speed: 126,
    aggroRange: 300,
    respawnSec: 12,
    dropCategory: 'normal',
    tnsmReward: 12_200,
    zeniReward: 7_500,
  },
  tourney_ki_master: {
    id: 'tourney_ki_master',
    name: 'Khí Công Sư Võ Đài',
    spriteKey: 'martial_fighter',
    fallbackSprite: 'pirate',
    tintColor: '#a855f7',
    scale: 1.08,
    powerTier: 6,
    aiStyle: 'ranged_ki',
    hp: 48_000,
    atk: 2_180,
    speed: 116,
    aggroRange: 350,
    respawnSec: 12,
    dropCategory: 'normal',
    tnsmReward: 12_600,
    zeniReward: 7_800,
  },
  elite_saibaman: {
    id: 'elite_saibaman',
    name: 'Saibamen Chiến Trận',
    spriteKey: 'saibaman',
    fallbackSprite: 'saibaman',
    tintColor: '#15803d',
    scale: 1.1,
    powerTier: 6,
    aiStyle: 'charger',
    hp: 52_000,
    atk: 2_100,
    speed: 132,
    aggroRange: 310,
    respawnSec: 11,
    dropCategory: 'normal',
    tnsmReward: 12_000,
    zeniReward: 7_200,
  },
  raditz_clone_scout: {
    id: 'raditz_clone_scout',
    name: 'Trinh Sát Vũ Trụ',
    spriteKey: 'android_hunter',
    fallbackSprite: 'pirate',
    tintColor: '#7e22ce',
    scale: 1.1,
    powerTier: 6,
    aiStyle: 'ranged_ki',
    hp: 58_000,
    atk: 2_280,
    speed: 124,
    aggroRange: 350,
    respawnSec: 12,
    dropCategory: 'normal',
    tnsmReward: 13_400,
    zeniReward: 8_200,
  },
  android_assassin: {
    id: 'android_assassin',
    name: 'Android Sát Thủ',
    spriteKey: 'android_hunter',
    fallbackSprite: 'pirate',
    tintColor: '#1f2937',
    scale: 1.1,
    powerTier: 6,
    aiStyle: 'melee_chase',
    hp: 62_000,
    atk: 2_350,
    speed: 130,
    aggroRange: 320,
    respawnSec: 12,
    dropCategory: 'normal',
    tnsmReward: 14_000,
    zeniReward: 8_800,
  },

  // --------------------------------------------------------------------------
  // BẬC 7 — ENDGAME TRÁI ĐẤT (HỐ VA CHẠM SAIYAN & VÕ ĐÀI CELL)
  // --------------------------------------------------------------------------
  mutant_crater_dino: {
    id: 'mutant_crater_dino',
    name: 'Quái Thú Hố Thiên Thạch',
    spriteKey: 'dino',
    fallbackSprite: 'dino',
    tintColor: '#581c87',
    scale: 1.28,
    powerTier: 7,
    aiStyle: 'melee_chase',
    hp: 155_000,
    atk: 4_400,
    speed: 118,
    aggroRange: 320,
    respawnSec: 13,
    dropCategory: 'normal',
    tnsmReward: 34_000,
    zeniReward: 19_500,
  },
  bio_charger: {
    id: 'bio_charger',
    name: 'Sinh Vật Sinh Học Đột Biến',
    spriteKey: 'saibaman',
    fallbackSprite: 'saibaman',
    tintColor: '#0f766e',
    scale: 1.2,
    powerTier: 7,
    aiStyle: 'charger',
    hp: 145_000,
    atk: 4_850,
    speed: 136,
    aggroRange: 330,
    respawnSec: 13,
    dropCategory: 'normal',
    tnsmReward: 36_500,
    zeniReward: 21_000,
  },
  cell_jr_unit: {
    id: 'cell_jr_unit',
    name: 'Cell Jr.',
    spriteKey: 'cell_jr',
    fallbackSprite: 'saibaman',
    tintColor: '#38bdf8',
    scale: 1.05,
    powerTier: 7,
    aiStyle: 'ranged_ki',
    hp: 175_000,
    atk: 5_350,
    speed: 142,
    aggroRange: 380,
    respawnSec: 14,
    dropCategory: 'normal',
    tnsmReward: 42_000,
    zeniReward: 24_000,
  },

  // --------------------------------------------------------------------------
  // BOSS KHU VỰC & WORLD BOSS TRÁI ĐẤT (BẬC 2 → 7)
  // --------------------------------------------------------------------------
  boss_giant_crab: {
    id: 'boss_giant_crab',
    name: 'Cua Đá Khổng Lồ',
    spriteKey: 'kame_crab',
    fallbackSprite: 'kame_crab',
    tintColor: '#ea580c',
    scale: 1.75,
    powerTier: 2,
    aiStyle: 'boss_pattern',
    hp: 7_500,
    atk: 98,
    speed: 82,
    aggroRange: 300,
    respawnSec: 120,
    dropCategory: 'miniboss',
    tnsmReward: 1_900,
    zeniReward: 1_800,
    isBoss: true,
    enrageHpPct: 30,
    bossSkills: [
      {
        id: 'crab_slam',
        name: 'Càng Đá Đập Sóng',
        kind: 'aoe_ring',
        telegraphSec: 0.9,
        radius: 150,
        dmgMult: 1.8,
        cooldownSec: 6,
      },
      {
        id: 'crab_rush',
        name: 'Xung Kích Vỏ Cứng',
        kind: 'dash_slam',
        telegraphSec: 0.75,
        radius: 220,
        dmgMult: 2.1,
        cooldownSec: 9,
        enrageOnly: true,
      },
    ],
  },
  boss_aru_boar_king: {
    id: 'boss_aru_boar_king',
    name: 'Heo Rừng Khổng Lồ',
    spriteKey: 'aru_boar',
    fallbackSprite: 'bear',
    tintColor: '#b45309',
    scale: 1.5,
    powerTier: 2,
    aiStyle: 'boss_pattern',
    hp: 8_500,
    atk: 110,
    speed: 96,
    aggroRange: 300,
    respawnSec: 120,
    dropCategory: 'miniboss',
    tnsmReward: 2_250,
    zeniReward: 2_100,
    isBoss: true,
    enrageHpPct: 30,
    bossSkills: [
      {
        id: 'boar_king_rush',
        name: 'Húc Đổ Cối Xay',
        kind: 'dash_slam',
        telegraphSec: 0.8,
        radius: 250,
        dmgMult: 1.95,
        cooldownSec: 5.5,
      },
      {
        id: 'boar_king_stomp',
        name: 'Dậm Đất Chấn Động',
        kind: 'aoe_ring',
        telegraphSec: 0.9,
        radius: 175,
        dmgMult: 2.1,
        cooldownSec: 7,
      },
    ],
  },
  boss_aru_pirate_captain: {
    id: 'boss_aru_pirate_captain',
    name: 'Thuyền Trưởng Hải Tặc',
    spriteKey: 'kame_pirate',
    fallbackSprite: 'kame_pirate',
    tintColor: '#f59e0b',
    scale: 1.48,
    powerTier: 2,
    aiStyle: 'boss_pattern',
    hp: 8_500,
    atk: 110,
    speed: 94,
    aggroRange: 300,
    respawnSec: 120,
    dropCategory: 'miniboss',
    tnsmReward: 2_250,
    zeniReward: 2_100,
    isBoss: true,
    enrageHpPct: 30,
    bossSkills: [
      {
        id: 'aru_pirate_dash',
        name: 'Xung Kích Kiếm Hải Tặc',
        kind: 'dash_slam',
        telegraphSec: 0.8,
        radius: 240,
        dmgMult: 1.9,
        cooldownSec: 5.5,
      },
      {
        id: 'aru_pirate_cannon',
        name: 'Pháo Kích Bờ Biển',
        kind: 'aoe_ring',
        telegraphSec: 0.9,
        radius: 175,
        dmgMult: 2.1,
        cooldownSec: 7,
      },
    ],
  },
  boss_rr_commander: {
    id: 'boss_rr_commander',
    name: 'Chỉ Huy Robot Red Ribbon',
    spriteKey: 'rr_robot',
    fallbackSprite: 'pirate',
    tintColor: '#ef4444',
    scale: 1.48,
    powerTier: 2,
    aiStyle: 'boss_pattern',
    hp: 8_500,
    atk: 110,
    speed: 90,
    aggroRange: 300,
    respawnSec: 120,
    dropCategory: 'miniboss',
    tnsmReward: 2_250,
    zeniReward: 2_100,
    isBoss: true,
    enrageHpPct: 30,
    bossSkills: [
      {
        id: 'rr_cmd_laser',
        name: 'Tia Laser Trinh Sát',
        kind: 'line_beam',
        telegraphSec: 0.8,
        radius: 300,
        dmgMult: 1.9,
        cooldownSec: 5.5,
      },
      {
        id: 'rr_cmd_emp',
        name: 'Xung Điện Red Ribbon',
        kind: 'aoe_ring',
        telegraphSec: 0.9,
        radius: 170,
        dmgMult: 2.1,
        cooldownSec: 7,
      },
    ],
  },
  boss_bear_thief: {
    id: 'boss_bear_thief',
    name: 'Thủ Lĩnh Gấu Cướp',
    spriteKey: 'bear',
    fallbackSprite: 'bear',
    tintColor: '#475569',
    scale: 1.65,
    powerTier: 2,
    aiStyle: 'boss_pattern',
    hp: 8_800,
    atk: 112,
    speed: 92,
    aggroRange: 310,
    respawnSec: 120,
    dropCategory: 'miniboss',
    tnsmReward: 2_250,
    zeniReward: 2_100,
    isBoss: true,
    enrageHpPct: 30,
    bossSkills: [
      {
        id: 'bear_cleave',
        name: 'Chém Rìu Chấn Động',
        kind: 'aoe_ring',
        telegraphSec: 0.85,
        radius: 160,
        dmgMult: 1.9,
        cooldownSec: 5.5,
      },
      {
        id: 'bear_roar_nova',
        name: 'Gầm Thét Cuồng Bạo',
        kind: 'enrage_nova',
        telegraphSec: 1.0,
        radius: 210,
        dmgMult: 2.3,
        cooldownSec: 10,
        enrageOnly: true,
      },
    ],
  },
  boss_tyrant_rex: {
    id: 'boss_tyrant_rex',
    name: 'Bạo Chúa Khủng Long Paozu',
    spriteKey: 'dino',
    fallbackSprite: 'dino',
    tintColor: '#b91c1c',
    scale: 1.85,
    powerTier: 3,
    aiStyle: 'boss_pattern',
    hp: 26_000,
    atk: 265,
    speed: 102,
    aggroRange: 330,
    respawnSec: 150,
    dropCategory: 'miniboss',
    tnsmReward: 6_200,
    zeniReward: 5_200,
    isBoss: true,
    enrageHpPct: 30,
    bossSkills: [
      {
        id: 'rex_stomp',
        name: 'Dẫm Nát Sơn Lâm',
        kind: 'aoe_ring',
        telegraphSec: 0.9,
        radius: 180,
        dmgMult: 1.95,
        cooldownSec: 6,
      },
      {
        id: 'rex_charge',
        name: 'Húc Đổ Cổ Thụ',
        kind: 'dash_slam',
        telegraphSec: 0.7,
        radius: 280,
        dmgMult: 2.25,
        cooldownSec: 8,
      },
    ],
  },
  boss_ancient_moss_golem: {
    id: 'boss_ancient_moss_golem',
    name: 'Hộ Thần Thạch Cổ',
    spriteKey: 'rock_golem',
    fallbackSprite: 'bear',
    tintColor: '#3f6212',
    scale: 1.8,
    powerTier: 3,
    aiStyle: 'boss_pattern',
    hp: 32_000,
    atk: 285,
    speed: 82,
    aggroRange: 320,
    respawnSec: 150,
    dropCategory: 'miniboss',
    tnsmReward: 7_000,
    zeniReward: 5_800,
    isBoss: true,
    enrageHpPct: 30,
    bossSkills: [
      {
        id: 'golem_quake',
        name: 'Địa Chấn Đồi Cúc',
        kind: 'aoe_ring',
        telegraphSec: 1.0,
        radius: 210,
        dmgMult: 2.1,
        cooldownSec: 6.5,
      },
      {
        id: 'golem_shatter',
        name: 'Bạo Liệt Nhũ Thạch',
        kind: 'enrage_nova',
        telegraphSec: 1.1,
        radius: 250,
        dmgMult: 2.4,
        cooldownSec: 10,
        enrageOnly: true,
      },
    ],
  },
  boss_rr_commander_mech: {
    id: 'boss_rr_commander_mech',
    name: 'Cỗ Máy Tướng Quân Black',
    spriteKey: 'rr_robot',
    fallbackSprite: 'boss_dragon',
    tintColor: '#facc15',
    scale: 1.85,
    powerTier: 4,
    aiStyle: 'boss_pattern',
    hp: 82_000,
    atk: 690,
    speed: 94,
    aggroRange: 360,
    respawnSec: 180,
    dropCategory: 'miniboss',
    tnsmReward: 20_500,
    zeniReward: 16_000,
    isBoss: true,
    enrageHpPct: 30,
    bossSkills: [
      {
        id: 'rr_laser',
        name: 'Pháo Laser Red Ribbon',
        kind: 'line_beam',
        telegraphSec: 0.8,
        radius: 360,
        dmgMult: 2.15,
        cooldownSec: 5.5,
      },
      {
        id: 'rr_missile_barrage',
        name: 'Mưa Tên Lửa Hủy Diệt',
        kind: 'aoe_ring',
        telegraphSec: 1.0,
        radius: 220,
        dmgMult: 2.35,
        cooldownSec: 9,
      },
    ],
  },
  boss_masked_champion: {
    id: 'boss_masked_champion',
    name: 'Võ Sĩ Mặt Nạ Đen',
    spriteKey: 'martial_fighter',
    fallbackSprite: 'kame_pirate',
    tintColor: '#1e1b4b',
    scale: 1.55,
    powerTier: 5,
    aiStyle: 'boss_pattern',
    hp: 215_000,
    atk: 1_580,
    speed: 128,
    aggroRange: 350,
    respawnSec: 210,
    dropCategory: 'miniboss',
    tnsmReward: 54_000,
    zeniReward: 42_000,
    isBoss: true,
    enrageHpPct: 30,
    bossSkills: [
      {
        id: 'masked_dash',
        name: 'Hắc Ảnh Liên Hoàn Quyền',
        kind: 'dash_slam',
        telegraphSec: 0.65,
        radius: 290,
        dmgMult: 2.1,
        cooldownSec: 5,
      },
      {
        id: 'masked_shockwave',
        name: 'Bạo Khí Tứ Phương',
        kind: 'enrage_nova',
        telegraphSec: 0.9,
        radius: 230,
        dmgMult: 2.5,
        cooldownSec: 9,
        enrageOnly: true,
      },
    ],
  },
  boss_scorpion_king: {
    id: 'boss_scorpion_king',
    name: 'Vua Bọ Cạp Sa Mạc',
    spriteKey: 'desert_scorpion',
    fallbackSprite: 'kame_crab',
    tintColor: '#dc2626',
    scale: 1.8,
    powerTier: 5,
    aiStyle: 'boss_pattern',
    hp: 235_000,
    atk: 1_650,
    speed: 118,
    aggroRange: 360,
    respawnSec: 210,
    dropCategory: 'miniboss',
    tnsmReward: 58_000,
    zeniReward: 45_000,
    isBoss: true,
    enrageHpPct: 30,
    bossSkills: [
      {
        id: 'scorp_sting_dash',
        name: 'Độc Châm Xuyên Cát',
        kind: 'dash_slam',
        telegraphSec: 0.7,
        radius: 310,
        dmgMult: 2.2,
        cooldownSec: 5.5,
      },
      {
        id: 'scorp_sandstorm',
        name: 'Lốc Cát Độc Tố',
        kind: 'aoe_ring',
        telegraphSec: 1.0,
        radius: 240,
        dmgMult: 2.35,
        cooldownSec: 8.5,
      },
    ],
  },
  boss_ancient_dragon: {
    id: 'boss_ancient_dragon',
    name: 'Cổ Long Hang Rồng',
    spriteKey: 'boss_dragon',
    fallbackSprite: 'boss_dragon',
    scale: 1.9,
    powerTier: 5,
    aiStyle: 'boss_pattern',
    hp: 270_000,
    atk: 1_780,
    speed: 108,
    aggroRange: 380,
    respawnSec: 240,
    dropCategory: 'miniboss',
    tnsmReward: 68_000,
    zeniReward: 55_000,
    isBoss: true,
    enrageHpPct: 30,
    bossSkills: [
      {
        id: 'dragon_breath',
        name: 'Long Tức Hủy Diệt',
        kind: 'line_beam',
        telegraphSec: 0.85,
        radius: 400,
        dmgMult: 2.35,
        cooldownSec: 6,
      },
      {
        id: 'dragon_meteor',
        name: 'Cổ Long Chấn Thiên',
        kind: 'enrage_nova',
        telegraphSec: 1.1,
        radius: 270,
        dmgMult: 2.6,
        cooldownSec: 10,
        enrageOnly: true,
      },
    ],
  },
  boss_mercenary_tao: {
    id: 'boss_mercenary_tao',
    name: 'Sát Thủ Tàu Pảy Pảy',
    spriteKey: 'tao_boss',
    fallbackSprite: 'kame_pirate',
    scale: 1.45,
    powerTier: 6,
    aiStyle: 'boss_pattern',
    hp: 650_000,
    atk: 3_950,
    speed: 138,
    aggroRange: 380,
    respawnSec: 270,
    dropCategory: 'miniboss',
    tnsmReward: 185_000,
    zeniReward: 125_000,
    isBoss: true,
    enrageHpPct: 30,
    bossSkills: [
      {
        id: 'tao_dodonpa',
        name: 'Động Ba Công (Dodonpa)',
        kind: 'line_beam',
        telegraphSec: 0.65,
        radius: 420,
        dmgMult: 2.4,
        cooldownSec: 5,
      },
      {
        id: 'tao_pillar_dash',
        name: 'Phi Trụ Sát Thủ',
        kind: 'dash_slam',
        telegraphSec: 0.7,
        radius: 340,
        dmgMult: 2.3,
        cooldownSec: 7.5,
      },
    ],
  },
  boss_grand_master_shadow: {
    id: 'boss_grand_master_shadow',
    name: 'Ảo Ảnh Quán Quân Võ Đạo',
    spriteKey: 'martial_fighter',
    fallbackSprite: 'kame_pirate',
    tintColor: '#facc15',
    scale: 1.55,
    powerTier: 6,
    aiStyle: 'boss_pattern',
    hp: 720_000,
    atk: 4_200,
    speed: 142,
    aggroRange: 380,
    respawnSec: 270,
    dropCategory: 'miniboss',
    tnsmReward: 205_000,
    zeniReward: 145_000,
    isBoss: true,
    enrageHpPct: 30,
    bossSkills: [
      {
        id: 'gm_kame_beam',
        name: 'Quy Phái Khí Công Pháo',
        kind: 'line_beam',
        telegraphSec: 0.75,
        radius: 430,
        dmgMult: 2.45,
        cooldownSec: 5.5,
      },
      {
        id: 'gm_afterimage_nova',
        name: 'Tàn Ảnh Bách Quyền',
        kind: 'enrage_nova',
        telegraphSec: 0.9,
        radius: 260,
        dmgMult: 2.7,
        cooldownSec: 9,
        enrageOnly: true,
      },
    ],
  },
  boss_nappa: {
    id: 'boss_nappa',
    name: 'Chiến Binh Saiyan Nappa',
    spriteKey: 'nappa_boss',
    fallbackSprite: 'bear',
    scale: 1.65,
    powerTier: 7,
    aiStyle: 'boss_pattern',
    hp: 2_600_000,
    atk: 10_500,
    speed: 132,
    aggroRange: 420,
    respawnSec: 360,
    dropCategory: 'worldboss',
    tnsmReward: 950_000,
    zeniReward: 620_000,
    isBoss: true,
    enrageHpPct: 30,
    bossSkills: [
      {
        id: 'nappa_volcano',
        name: 'Bộc Phá Đại Địa (Volcano Explosion)',
        kind: 'aoe_ring',
        telegraphSec: 0.95,
        radius: 290,
        dmgMult: 2.5,
        cooldownSec: 6.5,
      },
      {
        id: 'nappa_bomber_dx',
        name: 'Bomber DX',
        kind: 'line_beam',
        telegraphSec: 0.8,
        radius: 460,
        dmgMult: 2.75,
        cooldownSec: 8,
      },
      {
        id: 'nappa_summon_saiba',
        name: 'Gieo Hạt Saibamen',
        kind: 'summon',
        telegraphSec: 1.0,
        radius: 200,
        dmgMult: 1.0,
        cooldownSec: 18,
        enrageOnly: true,
      },
    ],
  },
  boss_perfect_cell: {
    id: 'boss_perfect_cell',
    name: 'Cell Hoàn Hảo',
    spriteKey: 'perfect_cell',
    fallbackSprite: 'boss_dragon',
    scale: 1.75,
    powerTier: 7,
    aiStyle: 'boss_pattern',
    hp: 3_800_000,
    atk: 13_200,
    speed: 150,
    aggroRange: 460,
    respawnSec: 420,
    dropCategory: 'worldboss',
    tnsmReward: 1_550_000,
    zeniReward: 980_000,
    isBoss: true,
    enrageHpPct: 30,
    bossSkills: [
      {
        id: 'cell_solar_kame',
        name: 'Thái Dương Hệ Kamehameha',
        kind: 'line_beam',
        telegraphSec: 0.9,
        radius: 520,
        dmgMult: 2.9,
        cooldownSec: 7,
      },
      {
        id: 'cell_barrier_nova',
        name: 'Kết Giới Hoàn Mỹ Bộc Phát',
        kind: 'enrage_nova',
        telegraphSec: 1.0,
        radius: 310,
        dmgMult: 2.8,
        cooldownSec: 10,
        enrageOnly: true,
      },
      {
        id: 'cell_spawn_jr',
        name: 'Sinh Sản Cell Jr.',
        kind: 'summon',
        telegraphSec: 1.1,
        radius: 240,
        dmgMult: 1.0,
        cooldownSec: 20,
        enrageOnly: true,
      },
    ],
  },
};

// ============================================================================
// PHÂN BỐ SINH THÁI QUÁI & BOSS CHO 13 KHU VỰC TRÁI ĐẤT
// ============================================================================

export const ZONE_MOB_ROSTERS: Record<string, ZoneMobRoster> = {
  village_arrival: {
    zoneId: 'village_arrival',
    zoneName: 'Làng Khởi Hành',
    minTier: 1,
    maxTier: 1,
    isSafeHub: true,
    safeRadius: 320,
    spawnPattern: 'outer_ring',
    eliteChance: 0.08,
    clusters: [
      { id: 'arr_east_crabs', label: 'Bãi Cỏ Đông', speciesId: 'baby_crab', count: 5, offsetX: 520, offsetZ: 80, spreadRadius: 150 },
      { id: 'arr_west_cubs', label: 'Bãi Cỏ Tây', speciesId: 'wild_cub', count: 4, offsetX: -520, offsetZ: 120, spreadRadius: 160 },
      { id: 'arr_north_mixed', label: 'Cửa Ngõ Rừng Bắc', speciesId: 'wild_cub', count: 4, offsetX: 120, offsetZ: -480, spreadRadius: 150 },
    ],
  },

  kame_island: {
    zoneId: 'kame_island',
    zoneName: 'Đảo Kame',
    minTier: 1,
    maxTier: 2,
    isSafeHub: true,
    safeRadius: 280,
    spawnPattern: 'outer_ring',
    eliteChance: 0.08,
    clusters: [
      { id: 'kame_west_shore', label: 'Bãi Cát Tây', speciesId: 'kame_sand_crab', count: 5, offsetX: -430, offsetZ: 140, spreadRadius: 140 },
      { id: 'kame_east_shore', label: 'Bãi Đá Đông', speciesId: 'kame_beach_pirate', count: 4, offsetX: 460, offsetZ: 110, spreadRadius: 150 },
      { id: 'kame_south_cove', label: 'Vịnh Nam Đảo', speciesId: 'kame_beach_pirate', count: 4, offsetX: 40, offsetZ: 420, spreadRadius: 140 },
    ],
    boss: {
      speciesId: 'boss_giant_crab',
      offsetX: 520,
      offsetZ: -260,
      respawnSec: 120,
    },
  },

  village_aru: {
    zoneId: 'village_aru',
    zoneName: 'Làng Aru',
    minTier: 1,
    maxTier: 2,
    isSafeHub: true,
    safeRadius: 340,
    spawnPattern: 'outer_ring',
    eliteChance: 0.1,
    clusters: [
      { id: 'aru_east_reef', label: 'Bãi Cạn Bờ Đông', speciesId: 'aru_reef_octopus', count: 3, offsetX: 560, offsetZ: 120, spreadRadius: 170 },
      { id: 'aru_west_meadow', label: 'Bãi Cỏ Tây', speciesId: 'aru_wild_boar', count: 3, offsetX: -560, offsetZ: 140, spreadRadius: 170 },
    ],
    boss: {
      speciesId: 'boss_aru_boar_king',
      offsetX: -540,
      offsetZ: -380,
      respawnSec: 120,
    },
  },

  paozu_forest: {
    zoneId: 'paozu_forest',
    zoneName: 'Rừng Paozu & Nhà Goku',
    minTier: 1,
    maxTier: 3,
    isSafeHub: true,
    safeRadius: 260,
    spawnPattern: 'outer_ring',
    eliteChance: 0.08,
    clusters: [
      { id: 'paozu_south_glade', label: 'Bìa Rừng Nam', speciesId: 'paozu_raptor', count: 5, offsetX: -360, offsetZ: 360, spreadRadius: 170 },
      { id: 'paozu_east_woods', label: 'Rừng Gấu Đông', speciesId: 'paozu_wild_bear', count: 5, offsetX: 480, offsetZ: 140, spreadRadius: 170 },
      { id: 'paozu_north_ridge', label: 'Đỉnh Đá Bắc', speciesId: 'paozu_charging_dino', count: 4, offsetX: 240, offsetZ: -480, spreadRadius: 180 },
    ],
    boss: {
      speciesId: 'boss_tyrant_rex',
      offsetX: -480,
      offsetZ: -460,
      respawnSec: 150,
    },
  },

  chrysanthemum_hill: {
    zoneId: 'chrysanthemum_hill',
    zoneName: 'Đồi Hoa Cúc',
    minTier: 2,
    maxTier: 3,
    isSafeHub: false,
    safeRadius: 140,
    spawnPattern: 'cluster',
    eliteChance: 0.08,
    clusters: [
      { id: 'hill_west_bloom', label: 'Triền Cúc Tây', speciesId: 'hill_saibaman', count: 5, offsetX: -420, offsetZ: 180, spreadRadius: 170 },
      { id: 'hill_center_camp', label: 'Trại Cướp Giữa Đồi', speciesId: 'hill_raider', count: 5, offsetX: 180, offsetZ: 240, spreadRadius: 170 },
      { id: 'hill_north_stones', label: 'Bãi Đá Cổ Bắc', speciesId: 'moss_golem', count: 4, offsetX: -120, offsetZ: -400, spreadRadius: 180 },
    ],
    boss: {
      speciesId: 'boss_ancient_moss_golem',
      offsetX: 460,
      offsetZ: -380,
      respawnSec: 150,
    },
  },

  west_city: {
    zoneId: 'west_city',
    zoneName: 'Thành Phố Tây Đô',
    minTier: 2,
    maxTier: 4,
    isSafeHub: true,
    safeRadius: 360,
    spawnPattern: 'outer_ring',
    eliteChance: 0.08,
    clusters: [
      { id: 'wc_south_alley', label: 'Ngoại Ô Nam', speciesId: 'city_street_punk', count: 5, offsetX: -480, offsetZ: 420, spreadRadius: 170 },
      { id: 'wc_east_factory', label: 'Khu Xưởng Đông', speciesId: 'rr_assault_bot', count: 5, offsetX: 560, offsetZ: 80, spreadRadius: 180 },
      { id: 'wc_north_highway', label: 'Đại Lộ Bắc', speciesId: 'rogue_fighter', count: 4, offsetX: 120, offsetZ: -540, spreadRadius: 170 },
    ],
    boss: {
      speciesId: 'boss_rr_commander_mech',
      offsetX: 600,
      offsetZ: -440,
      respawnSec: 180,
    },
  },

  satan_city: {
    zoneId: 'satan_city',
    zoneName: 'Thành Phố Satan',
    minTier: 3,
    maxTier: 5,
    isSafeHub: true,
    safeRadius: 360,
    spawnPattern: 'outer_ring',
    eliteChance: 0.09,
    clusters: [
      { id: 'sc_west_ring', label: 'Phố Võ Đường Tây', speciesId: 'satan_brawler', count: 5, offsetX: -540, offsetZ: 200, spreadRadius: 170 },
      { id: 'sc_east_depot', label: 'Kho Robot Đông', speciesId: 'rr_heavy_bot', count: 4, offsetX: 560, offsetZ: 180, spreadRadius: 180 },
      { id: 'sc_north_lab', label: 'Vành Đai Bắc', speciesId: 'android_proto', count: 4, offsetX: -80, offsetZ: -550, spreadRadius: 180 },
    ],
    boss: {
      speciesId: 'boss_masked_champion',
      offsetX: 520,
      offsetZ: -480,
      respawnSec: 210,
    },
  },

  yamcha_desert: {
    zoneId: 'yamcha_desert',
    zoneName: 'Sa Mạc Yamcha & Ốc Đảo',
    minTier: 3,
    maxTier: 5,
    isSafeHub: true,
    safeRadius: 200,
    spawnPattern: 'cluster',
    eliteChance: 0.09,
    clusters: [
      { id: 'yd_west_dunes', label: 'Đụn Cát Tây', speciesId: 'desert_bandit', count: 5, offsetX: -480, offsetZ: 140, spreadRadius: 180 },
      { id: 'yd_south_nest', label: 'Ổ Bọ Cạp Nam', speciesId: 'sand_scorpion', count: 5, offsetX: 160, offsetZ: 430, spreadRadius: 180 },
      { id: 'yd_north_storm', label: 'Vùng Bão Cát Bắc', speciesId: 'desert_saibaman', count: 5, offsetX: 460, offsetZ: -260, spreadRadius: 190 },
    ],
    boss: {
      speciesId: 'boss_scorpion_king',
      offsetX: -460,
      offsetZ: -420,
      respawnSec: 210,
    },
  },

  dragon_cave: {
    zoneId: 'dragon_cave',
    zoneName: 'Hang Rồng',
    minTier: 4,
    maxTier: 5,
    isSafeHub: false,
    safeRadius: 130,
    spawnPattern: 'wild_patrol',
    eliteChance: 0.09,
    clusters: [
      { id: 'dc_entry_crystals', label: 'Sảnh Pha Lê', speciesId: 'cave_crystal_scorpion', count: 5, offsetX: -380, offsetZ: 280, spreadRadius: 170 },
      { id: 'dc_lava_hall', label: 'Hành Lang Nham Thạch', speciesId: 'magma_golem', count: 4, offsetX: 380, offsetZ: 140, spreadRadius: 180 },
      { id: 'dc_inner_nest', label: 'Ổ Tiểu Long', speciesId: 'cave_drake', count: 4, offsetX: -140, offsetZ: -340, spreadRadius: 180 },
    ],
    boss: {
      speciesId: 'boss_ancient_dragon',
      offsetX: 320,
      offsetZ: -440,
      respawnSec: 240,
      announceGlobal: true,
    },
  },

  karin_tower: {
    zoneId: 'karin_tower',
    zoneName: 'Tháp Karin & Thần Điện',
    minTier: 4,
    maxTier: 6,
    isSafeHub: true,
    safeRadius: 260,
    spawnPattern: 'outer_ring',
    eliteChance: 0.09,
    clusters: [
      { id: 'kt_west_pillars', label: 'Trụ Đá Tây', speciesId: 'temple_stone_guardian', count: 4, offsetX: -480, offsetZ: 160, spreadRadius: 170 },
      { id: 'kt_east_courtyard', label: 'Sân Tập Đông', speciesId: 'temple_monk_fighter', count: 5, offsetX: 480, offsetZ: 140, spreadRadius: 170 },
      { id: 'kt_north_sky', label: 'Thềm Thần Khí', speciesId: 'sky_ki_sentinel', count: 4, offsetX: 80, offsetZ: -480, spreadRadius: 180 },
    ],
    boss: {
      speciesId: 'boss_mercenary_tao',
      offsetX: -440,
      offsetZ: -440,
      respawnSec: 270,
      announceGlobal: true,
    },
  },

  world_tournament: {
    zoneId: 'world_tournament',
    zoneName: 'Võ Đài Thiên Hạ Đệ Nhất',
    minTier: 5,
    maxTier: 6,
    isSafeHub: true,
    safeRadius: 240,
    spawnPattern: 'arena_wave',
    eliteChance: 0.1,
    clusters: [
      { id: 'wt_west_ring', label: 'Vòng Loại Tây', speciesId: 'tourney_striker', count: 5, offsetX: -460, offsetZ: 120, spreadRadius: 160 },
      { id: 'wt_east_ring', label: 'Sàn Xung Kích Đông', speciesId: 'tourney_charger', count: 4, offsetX: 460, offsetZ: 120, spreadRadius: 160 },
      { id: 'wt_north_stage', label: 'Sân Khí Công Bắc', speciesId: 'tourney_ki_master', count: 4, offsetX: 0, offsetZ: -460, spreadRadius: 170 },
    ],
    boss: {
      speciesId: 'boss_grand_master_shadow',
      offsetX: 0,
      offsetZ: -560,
      respawnSec: 270,
      announceGlobal: true,
    },
  },

  saiyan_crater: {
    zoneId: 'saiyan_crater',
    zoneName: 'Hố Va Chạm Saiyan',
    minTier: 5,
    maxTier: 7,
    isSafeHub: false,
    safeRadius: 140,
    spawnPattern: 'cluster',
    eliteChance: 0.1,
    clusters: [
      { id: 'crater_south_pods', label: 'Vành Hố Nam', speciesId: 'elite_saibaman', count: 6, offsetX: -280, offsetZ: 360, spreadRadius: 190 },
      { id: 'crater_east_scouts', label: 'Vách Đá Đông', speciesId: 'raditz_clone_scout', count: 5, offsetX: 460, offsetZ: 80, spreadRadius: 190 },
      { id: 'crater_west_beasts', label: 'Hẻm Thiên Thạch Tây', speciesId: 'mutant_crater_dino', count: 4, offsetX: -480, offsetZ: -200, spreadRadius: 190 },
    ],
    boss: {
      speciesId: 'boss_nappa',
      offsetX: 120,
      offsetZ: -420,
      respawnSec: 360,
      announceGlobal: true,
    },
  },

  cell_arena: {
    zoneId: 'cell_arena',
    zoneName: 'Võ Đài Cell',
    minTier: 6,
    maxTier: 7,
    isSafeHub: false,
    safeRadius: 150,
    spawnPattern: 'arena_wave',
    eliteChance: 0.1,
    clusters: [
      { id: 'cell_west_sector', label: 'Vành Đai Android Tây', speciesId: 'android_assassin', count: 5, offsetX: -480, offsetZ: 200, spreadRadius: 180 },
      { id: 'cell_east_sector', label: 'Khu Đột Biến Đông', speciesId: 'bio_charger', count: 5, offsetX: 480, offsetZ: 200, spreadRadius: 180 },
      { id: 'cell_north_swarm', label: 'Đàn Cell Jr.', speciesId: 'cell_jr_unit', count: 5, offsetX: -120, offsetZ: -380, spreadRadius: 190 },
    ],
    boss: {
      speciesId: 'boss_perfect_cell',
      offsetX: 0,
      offsetZ: -520,
      respawnSec: 420,
      announceGlobal: true,
    },
  },
};

// ============================================================================
// HÀM THUẦN (PURE FUNCTIONS)
// ============================================================================

/**
 * Tính chỉ số chiến đấu cuối cùng của 1 loài quái (hỗ trợ biến thể Siêu Quái / Tinh Anh).
 * Boss giữ nguyên chỉ số Boss (không bị nhân chồng hệ số Tinh Anh).
 */
export function getMobStatsForZone(
  speciesId: string,
  isElite = false,
): ComputedMobStats | null {
  const species = MOB_SPECIES[speciesId];
  if (!species) return null;

  const isBoss = Boolean(species.isBoss);
  const applyElite = isElite && !isBoss;

  const hp = applyElite ? Math.round(species.hp * ELITE_MODIFIER.hpMult) : species.hp;
  const atk = applyElite ? Math.round(species.atk * ELITE_MODIFIER.atkMult) : species.atk;
  const speed = applyElite ? Math.round(species.speed * ELITE_MODIFIER.speedMult) : species.speed;
  const scale = applyElite
    ? Number((species.scale * ELITE_MODIFIER.scaleMult).toFixed(2))
    : species.scale;
  const tnsmReward = applyElite
    ? Math.round(species.tnsmReward * ELITE_MODIFIER.tnsmMult)
    : species.tnsmReward;
  const zeniReward = applyElite
    ? Math.round(species.zeniReward * ELITE_MODIFIER.zeniMult)
    : species.zeniReward;

  return {
    speciesId: species.id,
    name: applyElite ? `${ELITE_MODIFIER.prefix}${species.name}` : species.name,
    spriteKey: species.spriteKey,
    fallbackSprite: species.fallbackSprite,
    tintColor: species.tintColor,
    auraColor: applyElite ? ELITE_MODIFIER.auraColor : isBoss ? '#ef4444' : undefined,
    isElite: applyElite,
    isBoss,
    scale,
    powerTier: species.powerTier,
    aiStyle: species.aiStyle,
    hp,
    atk,
    speed,
    aggroRange: applyElite ? Math.round(species.aggroRange * 1.15) : species.aggroRange,
    respawnSec: species.respawnSec,
    dropCategory: applyElite ? 'elite' : species.dropCategory,
    tnsmReward,
    zeniReward,
    enrageHpPct: species.enrageHpPct ?? (isBoss ? 30 : 0),
    bossSkills: species.bossSkills ?? [],
  };
}

/**
 * Lấy cấu hình sinh thái bãi quái & Boss theo `zoneId`.
 */
export function getZoneMobRoster(zoneId: string): ZoneMobRoster | null {
  return ZONE_MOB_ROSTERS[zoneId] ?? null;
}