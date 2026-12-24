export const SKILL_MAX_LEVEL = 7 as const;

export type SkillLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export interface SkillLevelRequirement {
  level: SkillLevel;
  reqPower: number;
  tnCost: number;
  zeniCost: number;
}

export const SKILL_LEVEL_REQUIREMENTS: Record<SkillLevel, SkillLevelRequirement> = {
  1: { level: 1, reqPower: 0, tnCost: 0, zeniCost: 0 },
  2: { level: 2, reqPower: 150_000, tnCost: 120_000, zeniCost: 25_000 },
  3: { level: 3, reqPower: 1_500_000, tnCost: 1_100_000, zeniCost: 120_000 },
  4: { level: 4, reqPower: 5_000_000, tnCost: 3_800_000, zeniCost: 450_000 },
  5: { level: 5, reqPower: 50_000_000, tnCost: 35_000_000, zeniCost: 2_500_000 },
  6: { level: 6, reqPower: 500_000_000, tnCost: 320_000_000, zeniCost: 18_000_000 },
  7: { level: 7, reqPower: 5_000_000_000, tnCost: 3_200_000_000, zeniCost: 120_000_000 },
};

export interface SkillMasteryTier {
  id: 'novice' | 'adept' | 'expert' | 'master' | 'supreme';
  name: string;
  minPct: number;
  maxPct: number;
  color: string;
  dmgBonusShare: number; // 0..1 nhân với masteryMaxDmgBonusPct
  kiDiscountPct: number; // % giảm KI ở mốc này
}

export const SKILL_MASTERY_TIERS: readonly SkillMasteryTier[] = [
  { id: 'novice', name: 'Sơ Cấp', minPct: 0, maxPct: 19, color: '#94a3b8', dmgBonusShare: 0, kiDiscountPct: 0 },
  { id: 'adept', name: 'Thành Thạo', minPct: 20, maxPct: 44, color: '#4ade80', dmgBonusShare: 0.18, kiDiscountPct: 0 },
  { id: 'expert', name: 'Tinh Thông', minPct: 45, maxPct: 69, color: '#38bdf8', dmgBonusShare: 0.38, kiDiscountPct: 0 },
  { id: 'master', name: 'Đại Sư', minPct: 70, maxPct: 99, color: '#c084fc', dmgBonusShare: 0.65, kiDiscountPct: 0 },
  { id: 'supreme', name: 'Tối Thượng', minPct: 100, maxPct: 100, color: '#fde047', dmgBonusShare: 1.0, kiDiscountPct: 10 },
];

export type SkillPlanetId = 'saiyan' | 'namek' | 'earth' | 'frieza';

export interface SkillProgressionDef {
  id: string;
  planet: SkillPlanetId;
  unlockPower: number;
  shortDesc: string;
  effectTags: string[];
  maxLevel: 7;
  baseDmgMult: number;
  dmgPerLevelPct: number;
  cdReducePerLevelPct: number;
  kiScalePerLevel: number;
  masteryMaxDmgBonusPct: number;
  masteryExpPerUse: number;
  masteryExpToMax: number;
  hitRequired: boolean;
}

const DEFAULT_META_FALLBACK: SkillProgressionDef = {
  id: 'fallback',
  planet: 'earth',
  unlockPower: 0,
  shortDesc: 'Đòn đánh cơ bản.',
  effectTags: ['Cơ bản'],
  maxLevel: 7,
  baseDmgMult: 1,
  dmgPerLevelPct: 12,
  cdReducePerLevelPct: 2,
  kiScalePerLevel: 0.05,
  masteryMaxDmgBonusPct: 35,
  masteryExpPerUse: 15,
  masteryExpToMax: 1000,
  hitRequired: true,
};

export const SKILL_PROGRESSION_META: Record<string, SkillProgressionDef> = {
  // === XAYDA (SAIYAN) ===
  galick_punch: {
    id: 'galick_punch',
    planet: 'saiyan',
    unlockPower: 0,
    shortDesc: 'Đấm cận chiến mạnh, hồi nhanh.',
    effectTags: ['Cận chiến', 'Hồi nhanh'],
    maxLevel: 7,
    baseDmgMult: 1.25,
    dmgPerLevelPct: 14,
    cdReducePerLevelPct: 2.5,
    kiScalePerLevel: 0.03,
    masteryMaxDmgBonusPct: 35,
    masteryExpPerUse: 18,
    masteryExpToMax: 900,
    hitRequired: true,
  },
  atomic: {
    id: 'atomic',
    planet: 'saiyan',
    unlockPower: 25_000,
    shortDesc: 'Bắn cầu Ki nổ diện hẹp.',
    effectTags: ['Chưởng Ki', 'AoE'],
    maxLevel: 7,
    baseDmgMult: 1.6,
    dmgPerLevelPct: 16,
    cdReducePerLevelPct: 2,
    kiScalePerLevel: 0.06,
    masteryMaxDmgBonusPct: 35,
    masteryExpPerUse: 16,
    masteryExpToMax: 1100,
    hitRequired: true,
  },
  regen_energy: {
    id: 'regen_energy',
    planet: 'saiyan',
    unlockPower: 150_000,
    shortDesc: 'Hồi nhanh HP và KI tại chỗ.',
    effectTags: ['Hồi phục', 'Tự buff'],
    maxLevel: 7,
    baseDmgMult: 0.22,
    dmgPerLevelPct: 12,
    cdReducePerLevelPct: 3,
    kiScalePerLevel: 0,
    masteryMaxDmgBonusPct: 30,
    masteryExpPerUse: 20,
    masteryExpToMax: 1000,
    hitRequired: false,
  },
  giant_ape: {
    id: 'giant_ape',
    planet: 'saiyan',
    unlockPower: 5_000_000,
    shortDesc: 'Hóa Khỉ Khổng Lồ, tăng trâu & đấm.',
    effectTags: ['Biến hình', '+Công/Thủ'],
    maxLevel: 7,
    baseDmgMult: 1.8,
    dmgPerLevelPct: 10,
    cdReducePerLevelPct: 1.5,
    kiScalePerLevel: 0.05,
    masteryMaxDmgBonusPct: 25,
    masteryExpPerUse: 35,
    masteryExpToMax: 1800,
    hitRequired: false,
  },
  self_destruct: {
    id: 'self_destruct',
    planet: 'saiyan',
    unlockPower: 50_000_000,
    shortDesc: 'Kích nổ Ki cực lớn quanh bản thân.',
    effectTags: ['Tuyệt kỹ', 'AoE nổ'],
    maxLevel: 7,
    baseDmgMult: 4.4,
    dmgPerLevelPct: 24,
    cdReducePerLevelPct: 2,
    kiScalePerLevel: 0.08,
    masteryMaxDmgBonusPct: 35,
    masteryExpPerUse: 40,
    masteryExpToMax: 2200,
    hitRequired: true,
  },
  energy_shield: {
    id: 'energy_shield',
    planet: 'saiyan',
    unlockPower: 1_500_000,
    shortDesc: 'Bật khiên Ki chặn sát thương.',
    effectTags: ['Phòng thủ', 'Khiên'],
    maxLevel: 7,
    baseDmgMult: 0.3,
    dmgPerLevelPct: 12,
    cdReducePerLevelPct: 3,
    kiScalePerLevel: 0.04,
    masteryMaxDmgBonusPct: 30,
    masteryExpPerUse: 20,
    masteryExpToMax: 1100,
    hitRequired: false,
  },
  energy_bind: {
    id: 'energy_bind',
    planet: 'saiyan',
    unlockPower: 5_000_000,
    shortDesc: 'Trói mục tiêu, làm chậm mạnh.',
    effectTags: ['Khống chế', 'Trói'],
    maxLevel: 7,
    baseDmgMult: 1.15,
    dmgPerLevelPct: 10,
    cdReducePerLevelPct: 2.5,
    kiScalePerLevel: 0.05,
    masteryMaxDmgBonusPct: 28,
    masteryExpPerUse: 22,
    masteryExpToMax: 1300,
    hitRequired: true,
  },
  whistle_buff: {
    id: 'whistle_buff',
    planet: 'saiyan',
    unlockPower: 15_000_000,
    shortDesc: 'Gọi chiến ý, tăng chí mạng & tốc.',
    effectTags: ['Buff', '+Chí mạng'],
    maxLevel: 7,
    baseDmgMult: 0.35,
    dmgPerLevelPct: 10,
    cdReducePerLevelPct: 2.5,
    kiScalePerLevel: 0.04,
    masteryMaxDmgBonusPct: 28,
    masteryExpPerUse: 22,
    masteryExpToMax: 1400,
    hitRequired: false,
  },
  cadic_barrage: {
    id: 'cadic_barrage',
    planet: 'saiyan',
    unlockPower: 50_000_000,
    shortDesc: 'Xả loạt đạn Ki liên hoàn.',
    effectTags: ['Chưởng Ki', 'Liên hoàn'],
    maxLevel: 7,
    baseDmgMult: 2.7,
    dmgPerLevelPct: 18,
    cdReducePerLevelPct: 2,
    kiScalePerLevel: 0.07,
    masteryMaxDmgBonusPct: 35,
    masteryExpPerUse: 25,
    masteryExpToMax: 1600,
    hitRequired: true,
  },
  fly: {
    id: 'fly',
    planet: 'saiyan',
    unlockPower: 0,
    shortDesc: 'Bay lượn bằng Ki, vượt địa hình.',
    effectTags: ['Di chuyển', 'Tự do'],
    maxLevel: 7,
    baseDmgMult: 0,
    dmgPerLevelPct: 0,
    cdReducePerLevelPct: 4,
    kiScalePerLevel: -0.04,
    masteryMaxDmgBonusPct: 0,
    masteryExpPerUse: 10,
    masteryExpToMax: 800,
    hitRequired: false,
  },
  ssj_gold: {
    id: 'ssj_gold',
    planet: 'saiyan',
    unlockPower: 50_000_000,
    shortDesc: 'Biến hình Super Saiyan, bùng nổ sức mạnh.',
    effectTags: ['Biến hình', '+Sát thương'],
    maxLevel: 7,
    baseDmgMult: 2.1,
    dmgPerLevelPct: 12,
    cdReducePerLevelPct: 1.5,
    kiScalePerLevel: 0.04,
    masteryMaxDmgBonusPct: 32,
    masteryExpPerUse: 40,
    masteryExpToMax: 2400,
    hitRequired: false,
  },
  book_supernova: {
    id: 'book_supernova',
    planet: 'saiyan',
    unlockPower: 500_000_000,
    shortDesc: 'Thả cầu lửa hủy diệt diện rộng.',
    effectTags: ['Tuyệt kỹ', 'AoE lớn'],
    maxLevel: 7,
    baseDmgMult: 5.2,
    dmgPerLevelPct: 25,
    cdReducePerLevelPct: 1.8,
    kiScalePerLevel: 0.08,
    masteryMaxDmgBonusPct: 35,
    masteryExpPerUse: 45,
    masteryExpToMax: 2800,
    hitRequired: true,
  },
  book_deathball: {
    id: 'book_deathball',
    planet: 'saiyan',
    unlockPower: 150_000_000,
    shortDesc: 'Ném cầu tử thần dồn sát thương.',
    effectTags: ['Tuyệt kỹ', 'Dồn dmg'],
    maxLevel: 7,
    baseDmgMult: 4.1,
    dmgPerLevelPct: 22,
    cdReducePerLevelPct: 2,
    kiScalePerLevel: 0.07,
    masteryMaxDmgBonusPct: 35,
    masteryExpPerUse: 35,
    masteryExpToMax: 2200,
    hitRequired: true,
  },

  // === NAMEK ===
  demon_punch: {
    id: 'demon_punch',
    planet: 'namek',
    unlockPower: 0,
    shortDesc: 'Đấm vươn tay tầm trung, ổn định.',
    effectTags: ['Cận chiến', 'Tầm xa'],
    maxLevel: 7,
    baseDmgMult: 1.22,
    dmgPerLevelPct: 14,
    cdReducePerLevelPct: 2.5,
    kiScalePerLevel: 0.03,
    masteryMaxDmgBonusPct: 35,
    masteryExpPerUse: 18,
    masteryExpToMax: 900,
    hitRequired: true,
  },
  masenko: {
    id: 'masenko',
    planet: 'namek',
    unlockPower: 25_000,
    shortDesc: 'Phóng tia Ki thẳng, xuyên nhẹ.',
    effectTags: ['Chưởng Ki', 'Tia thẳng'],
    maxLevel: 7,
    baseDmgMult: 1.62,
    dmgPerLevelPct: 16,
    cdReducePerLevelPct: 2,
    kiScalePerLevel: 0.06,
    masteryMaxDmgBonusPct: 35,
    masteryExpPerUse: 16,
    masteryExpToMax: 1100,
    hitRequired: true,
  },
  heal_namek: {
    id: 'heal_namek',
    planet: 'namek',
    unlockPower: 150_000,
    shortDesc: 'Trị thương nhanh cho bản thân & đồng minh.',
    effectTags: ['Hồi máu', 'Hỗ trợ'],
    maxLevel: 7,
    baseDmgMult: 0.32,
    dmgPerLevelPct: 15,
    cdReducePerLevelPct: 3,
    kiScalePerLevel: 0.04,
    masteryMaxDmgBonusPct: 32,
    masteryExpPerUse: 24,
    masteryExpToMax: 1100,
    hitRequired: false,
  },
  demon_egg: {
    id: 'demon_egg',
    planet: 'namek',
    unlockPower: 5_000_000,
    shortDesc: 'Triệu hồi đệ tử quỷ hỗ trợ đánh.',
    effectTags: ['Triệu hồi', 'Hỗ trợ'],
    maxLevel: 7,
    baseDmgMult: 1.5,
    dmgPerLevelPct: 15,
    cdReducePerLevelPct: 2,
    kiScalePerLevel: 0.06,
    masteryMaxDmgBonusPct: 30,
    masteryExpPerUse: 25,
    masteryExpToMax: 1500,
    hitRequired: false,
  },
  giant_namek: {
    id: 'giant_namek',
    planet: 'namek',
    unlockPower: 15_000_000,
    shortDesc: 'Khổng lồ hóa, tăng HP & càn quét.',
    effectTags: ['Biến hình', '+HP/AoE'],
    maxLevel: 7,
    baseDmgMult: 1.95,
    dmgPerLevelPct: 12,
    cdReducePerLevelPct: 1.5,
    kiScalePerLevel: 0.05,
    masteryMaxDmgBonusPct: 30,
    masteryExpPerUse: 38,
    masteryExpToMax: 2000,
    hitRequired: false,
  },
  multi_form: {
    id: 'multi_form',
    planet: 'namek',
    unlockPower: 1_500_000,
    shortDesc: 'Phân thân đánh phụ, chia áp lực.',
    effectTags: ['Phân thân', 'Né đòn'],
    maxLevel: 7,
    baseDmgMult: 1.35,
    dmgPerLevelPct: 13,
    cdReducePerLevelPct: 2.5,
    kiScalePerLevel: 0.05,
    masteryMaxDmgBonusPct: 30,
    masteryExpPerUse: 22,
    masteryExpToMax: 1300,
    hitRequired: false,
  },
  combo_flurry: {
    id: 'combo_flurry',
    planet: 'namek',
    unlockPower: 50_000_000,
    shortDesc: 'Chuỗi đòn liên hoàn dồn mục tiêu.',
    effectTags: ['Cận chiến', 'Combo'],
    maxLevel: 7,
    baseDmgMult: 2.85,
    dmgPerLevelPct: 18,
    cdReducePerLevelPct: 2.2,
    kiScalePerLevel: 0.06,
    masteryMaxDmgBonusPct: 35,
    masteryExpPerUse: 28,
    masteryExpToMax: 1700,
    hitRequired: true,
  },
  chocolate_beam: {
    id: 'chocolate_beam',
    planet: 'namek',
    unlockPower: 15_000_000,
    shortDesc: 'Tia biến kẹo làm choáng & giảm thủ.',
    effectTags: ['Khống chế', 'Choáng'],
    maxLevel: 7,
    baseDmgMult: 1.45,
    dmgPerLevelPct: 12,
    cdReducePerLevelPct: 2.5,
    kiScalePerLevel: 0.05,
    masteryMaxDmgBonusPct: 28,
    masteryExpPerUse: 24,
    masteryExpToMax: 1400,
    hitRequired: true,
  },
  dragon_egg: {
    id: 'dragon_egg',
    planet: 'namek',
    unlockPower: 50_000_000,
    shortDesc: 'Đặt trứng rồng hồi sinh & buff khu.',
    effectTags: ['Triệu hồi', 'Hồi phục'],
    maxLevel: 7,
    baseDmgMult: 1.2,
    dmgPerLevelPct: 14,
    cdReducePerLevelPct: 2,
    kiScalePerLevel: 0.06,
    masteryMaxDmgBonusPct: 30,
    masteryExpPerUse: 30,
    masteryExpToMax: 1900,
    hitRequired: false,
  },
  mafuba: {
    id: 'mafuba',
    planet: 'namek',
    unlockPower: 150_000_000,
    shortDesc: 'Phong ấn mục tiêu, gây sát thương lớn.',
    effectTags: ['Tuyệt kỹ', 'Khống chế'],
    maxLevel: 7,
    baseDmgMult: 4.3,
    dmgPerLevelPct: 22,
    cdReducePerLevelPct: 1.8,
    kiScalePerLevel: 0.08,
    masteryMaxDmgBonusPct: 35,
    masteryExpPerUse: 38,
    masteryExpToMax: 2400,
    hitRequired: true,
  },

  // === TRÁI ĐẤT (EARTH) ===
  earth_dragon_punch: {
    id: 'earth_dragon_punch',
    planet: 'earth',
    unlockPower: 0,
    shortDesc: 'Cú đấm rồng gọn, phản xạ nhanh.',
    effectTags: ['Cận chiến', 'Hồi nhanh'],
    maxLevel: 7,
    baseDmgMult: 1.28,
    dmgPerLevelPct: 14,
    cdReducePerLevelPct: 2.5,
    kiScalePerLevel: 0.03,
    masteryMaxDmgBonusPct: 35,
    masteryExpPerUse: 18,
    masteryExpToMax: 900,
    hitRequired: true,
  },
  earth_kame: {
    id: 'earth_kame',
    planet: 'earth',
    unlockPower: 25_000,
    shortDesc: 'Kamehameha chưởng thẳng cân bằng.',
    effectTags: ['Chưởng Ki', 'Tầm xa'],
    maxLevel: 7,
    baseDmgMult: 1.65,
    dmgPerLevelPct: 16,
    cdReducePerLevelPct: 2,
    kiScalePerLevel: 0.06,
    masteryMaxDmgBonusPct: 35,
    masteryExpPerUse: 16,
    masteryExpToMax: 1100,
    hitRequired: true,
  },
  earth_solar_flare: {
    id: 'earth_solar_flare',
    planet: 'earth',
    unlockPower: 150_000,
    shortDesc: 'Lóe sáng làm choáng địch quanh ta.',
    effectTags: ['Khống chế', 'AoE'],
    maxLevel: 7,
    baseDmgMult: 0.9,
    dmgPerLevelPct: 10,
    cdReducePerLevelPct: 3,
    kiScalePerLevel: 0.04,
    masteryMaxDmgBonusPct: 25,
    masteryExpPerUse: 20,
    masteryExpToMax: 1100,
    hitRequired: true,
  },
  earth_kaioken: {
    id: 'earth_kaioken',
    planet: 'earth',
    unlockPower: 1_500_000,
    shortDesc: 'Đốt KI tăng mạnh Công & tốc đánh.',
    effectTags: ['Biến hình', '+Sát thương'],
    maxLevel: 7,
    baseDmgMult: 1.75,
    dmgPerLevelPct: 14,
    cdReducePerLevelPct: 2,
    kiScalePerLevel: 0.06,
    masteryMaxDmgBonusPct: 32,
    masteryExpPerUse: 30,
    masteryExpToMax: 1600,
    hitRequired: false,
  },
  earth_spirit_bomb: {
    id: 'earth_spirit_bomb',
    planet: 'earth',
    unlockPower: 50_000_000,
    shortDesc: 'Quả cầu năng lượng nổ cực rộng.',
    effectTags: ['Tuyệt kỹ', 'AoE lớn'],
    maxLevel: 7,
    baseDmgMult: 4.6,
    dmgPerLevelPct: 23,
    cdReducePerLevelPct: 1.8,
    kiScalePerLevel: 0.08,
    masteryMaxDmgBonusPct: 35,
    masteryExpPerUse: 38,
    masteryExpToMax: 2300,
    hitRequired: true,
  },
  earth_shield: {
    id: 'earth_shield',
    planet: 'earth',
    unlockPower: 1_500_000,
    shortDesc: 'Khiên võ đạo hấp thụ sát thương.',
    effectTags: ['Phòng thủ', 'Khiên'],
    maxLevel: 7,
    baseDmgMult: 0.3,
    dmgPerLevelPct: 12,
    cdReducePerLevelPct: 3,
    kiScalePerLevel: 0.04,
    masteryMaxDmgBonusPct: 30,
    masteryExpPerUse: 20,
    masteryExpToMax: 1100,
    hitRequired: false,
  },
  earth_teleport: {
    id: 'earth_teleport',
    planet: 'earth',
    unlockPower: 5_000_000,
    shortDesc: 'Dịch chuyển tức thời sau lưng địch.',
    effectTags: [' cơ động', 'Né đòn'],
    maxLevel: 7,
    baseDmgMult: 1.2,
    dmgPerLevelPct: 11,
    cdReducePerLevelPct: 3.5,
    kiScalePerLevel: 0.03,
    masteryMaxDmgBonusPct: 25,
    masteryExpPerUse: 22,
    masteryExpToMax: 1300,
    hitRequired: false,
  },
  earth_hypnosis: {
    id: 'earth_hypnosis',
    planet: 'earth',
    unlockPower: 15_000_000,
    shortDesc: 'Niệm lực khống chế, ngắt đòn địch.',
    effectTags: ['Khống chế', 'Ngắt chiêu'],
    maxLevel: 7,
    baseDmgMult: 1.1,
    dmgPerLevelPct: 10,
    cdReducePerLevelPct: 2.5,
    kiScalePerLevel: 0.04,
    masteryMaxDmgBonusPct: 28,
    masteryExpPerUse: 22,
    masteryExpToMax: 1400,
    hitRequired: true,
  },
  earth_super_kame: {
    id: 'earth_super_kame',
    planet: 'earth',
    unlockPower: 150_000_000,
    shortDesc: 'Siêu Kamehameha quét thẳng đường.',
    effectTags: ['Tuyệt kỹ', 'Tia lớn'],
    maxLevel: 7,
    baseDmgMult: 4.8,
    dmgPerLevelPct: 24,
    cdReducePerLevelPct: 2,
    kiScalePerLevel: 0.07,
    masteryMaxDmgBonusPct: 35,
    masteryExpPerUse: 40,
    masteryExpToMax: 2500,
    hitRequired: true,
  },

  // === FRIEZA ===
  frieza_tail_strike: {
    id: 'frieza_tail_strike',
    planet: 'frieza',
    unlockPower: 0,
    shortDesc: 'Quất đuôi tốc độ cao, hất nhẹ.',
    effectTags: ['Cận chiến', 'Tốc độ'],
    maxLevel: 7,
    baseDmgMult: 1.26,
    dmgPerLevelPct: 14,
    cdReducePerLevelPct: 2.8,
    kiScalePerLevel: 0.03,
    masteryMaxDmgBonusPct: 35,
    masteryExpPerUse: 18,
    masteryExpToMax: 900,
    hitRequired: true,
  },
  frieza_death_beam: {
    id: 'frieza_death_beam',
    planet: 'frieza',
    unlockPower: 25_000,
    shortDesc: 'Tia tử thần xuyên nhanh, tốn ít KI.',
    effectTags: ['Chưởng Ki', 'Xuyên'],
    maxLevel: 7,
    baseDmgMult: 1.68,
    dmgPerLevelPct: 16,
    cdReducePerLevelPct: 2.2,
    kiScalePerLevel: 0.05,
    masteryMaxDmgBonusPct: 35,
    masteryExpPerUse: 16,
    masteryExpToMax: 1100,
    hitRequired: true,
  },
  frieza_death_saucer: {
    id: 'frieza_death_saucer',
    planet: 'frieza',
    unlockPower: 150_000,
    shortDesc: 'Phóng đĩa năng lượng cắt mục tiêu.',
    effectTags: ['Chưởng Ki', 'Chảy máu'],
    maxLevel: 7,
    baseDmgMult: 1.85,
    dmgPerLevelPct: 17,
    cdReducePerLevelPct: 2.4,
    kiScalePerLevel: 0.05,
    masteryMaxDmgBonusPct: 32,
    masteryExpPerUse: 20,
    masteryExpToMax: 1200,
    hitRequired: true,
  },
  frieza_golden: {
    id: 'frieza_golden',
    planet: 'frieza',
    unlockPower: 50_000_000,
    shortDesc: 'Hóa Vàng, bùng nổ Công Ki & tốc.',
    effectTags: ['Biến hình', '+Công Ki'],
    maxLevel: 7,
    baseDmgMult: 2.15,
    dmgPerLevelPct: 12,
    cdReducePerLevelPct: 1.5,
    kiScalePerLevel: 0.04,
    masteryMaxDmgBonusPct: 32,
    masteryExpPerUse: 40,
    masteryExpToMax: 2400,
    hitRequired: false,
  },
  frieza_death_ball: {
    id: 'frieza_death_ball',
    planet: 'frieza',
    unlockPower: 50_000_000,
    shortDesc: 'Cầu hủy diệt nổ mạnh vùng đích.',
    effectTags: ['Tuyệt kỹ', 'AoE'],
    maxLevel: 7,
    baseDmgMult: 4.2,
    dmgPerLevelPct: 22,
    cdReducePerLevelPct: 2,
    kiScalePerLevel: 0.07,
    masteryMaxDmgBonusPct: 35,
    masteryExpPerUse: 36,
    masteryExpToMax: 2200,
    hitRequired: true,
  },
  frieza_shield: {
    id: 'frieza_shield',
    planet: 'frieza',
    unlockPower: 1_500_000,
    shortDesc: 'Kén năng lượng chắn sát thương.',
    effectTags: ['Phòng thủ', 'Khiên'],
    maxLevel: 7,
    baseDmgMult: 0.3,
    dmgPerLevelPct: 12,
    cdReducePerLevelPct: 3,
    kiScalePerLevel: 0.04,
    masteryMaxDmgBonusPct: 30,
    masteryExpPerUse: 20,
    masteryExpToMax: 1100,
    hitRequired: false,
  },
  frieza_telekinesis: {
    id: 'frieza_telekinesis',
    planet: 'frieza',
    unlockPower: 5_000_000,
    shortDesc: 'Niệm lực nhấc & làm choáng địch.',
    effectTags: ['Khống chế', 'Choáng'],
    maxLevel: 7,
    baseDmgMult: 1.35,
    dmgPerLevelPct: 12,
    cdReducePerLevelPct: 2.5,
    kiScalePerLevel: 0.05,
    masteryMaxDmgBonusPct: 28,
    masteryExpPerUse: 22,
    masteryExpToMax: 1350,
    hitRequired: true,
  },
  frieza_nova_strike: {
    id: 'frieza_nova_strike',
    planet: 'frieza',
    unlockPower: 15_000_000,
    shortDesc: 'Lao thẳng bọc Ki xuyên phá.',
    effectTags: ['Lướt', 'Xuyên giáp'],
    maxLevel: 7,
    baseDmgMult: 2.4,
    dmgPerLevelPct: 17,
    cdReducePerLevelPct: 2.5,
    kiScalePerLevel: 0.06,
    masteryMaxDmgBonusPct: 34,
    masteryExpPerUse: 26,
    masteryExpToMax: 1600,
    hitRequired: true,
  },
  frieza_supernova: {
    id: 'frieza_supernova',
    planet: 'frieza',
    unlockPower: 500_000_000,
    shortDesc: 'Siêu tân tinh san phẳng chiến trường.',
    effectTags: ['Tuyệt kỹ', 'AoE tối đa'],
    maxLevel: 7,
    baseDmgMult: 5.4,
    dmgPerLevelPct: 25,
    cdReducePerLevelPct: 1.8,
    kiScalePerLevel: 0.08,
    masteryMaxDmgBonusPct: 35,
    masteryExpPerUse: 45,
    masteryExpToMax: 2800,
    hitRequired: true,
  },
};

export function getSkillProgressionMeta(skillId: string): SkillProgressionDef {
  return SKILL_PROGRESSION_META[skillId] ?? { ...DEFAULT_META_FALLBACK, id: skillId };
}

export function isSkillUnlockedByPower(skillId: string, playerPower: number): boolean {
  const meta = getSkillProgressionMeta(skillId);
  return Math.max(0, playerPower) >= meta.unlockPower;
}

export interface SkillMasteryInfo {
  pct: number;
  tierName: string;
  tierColor: string;
  dmgBonusPct: number;
  kiDiscountPct: number;
}

export function getSkillMasteryInfo(skillId: string, masteryExp: number): SkillMasteryInfo {
  const meta = getSkillProgressionMeta(skillId);
  const maxExp = Math.max(1, meta.masteryExpToMax);
  const pct = Math.max(0, Math.min(100, Math.round((Math.max(0, masteryExp) / maxExp) * 100)));

  let tier = SKILL_MASTERY_TIERS[0];
  for (const t of SKILL_MASTERY_TIERS) {
    if (pct >= t.minPct) tier = t;
  }

  const dmgBonusPct = +(meta.masteryMaxDmgBonusPct * tier.dmgBonusShare).toFixed(1);
  return {
    pct,
    tierName: tier.name,
    tierColor: tier.color,
    dmgBonusPct,
    kiDiscountPct: tier.kiDiscountPct,
  };
}

export interface SkillEffectiveStats {
  dmgMult: number;
  kiCost: number;
  cooldown: number;
  nextLevelCost: SkillLevelRequirement | null;
}

export function getSkillEffectiveStats(
  skillId: string,
  level: number,
  masteryExp: number,
  baseKi: number,
  baseCd: number,
): SkillEffectiveStats {
  const meta = getSkillProgressionMeta(skillId);
  const lv = Math.max(1, Math.min(SKILL_MAX_LEVEL, Math.round(level))) as SkillLevel;
  const lvOffset = lv - 1;

  const mastery = getSkillMasteryInfo(skillId, masteryExp);
  const levelDmgMult = meta.baseDmgMult * (1 + (lvOffset * meta.dmgPerLevelPct) / 100);
  const dmgMult = +(levelDmgMult * (1 + mastery.dmgBonusPct / 100)).toFixed(2);

  const rawKi = Math.max(0, baseKi) * (1 + lvOffset * meta.kiScalePerLevel);
  const kiCost = Math.max(0, Math.round(rawKi * (1 - mastery.kiDiscountPct / 100)));

  const cdFactor = Math.max(0.55, 1 - (lvOffset * meta.cdReducePerLevelPct) / 100);
  const cooldown = +(Math.max(0.2, baseCd) * cdFactor).toFixed(2);

  const nextLevel = lv < SKILL_MAX_LEVEL ? ((lv + 1) as SkillLevel) : null;
  const nextLevelCost = nextLevel ? SKILL_LEVEL_REQUIREMENTS[nextLevel] : null;

  return { dmgMult, kiCost, cooldown, nextLevelCost };
}

export interface UpgradeCheckResult {
  canUpgrade: boolean;
  reason?: 'max_level' | 'need_power' | 'need_tn' | 'need_zeni';
  requirement: SkillLevelRequirement | null;
}

export function canUpgradeSkillLevel(
  skillId: string,
  currentLevel: number,
  playerPower: number,
  potential: number,
  zeni: number,
): UpgradeCheckResult {
  const lv = Math.max(1, Math.min(SKILL_MAX_LEVEL, Math.round(currentLevel))) as SkillLevel;
  if (lv >= SKILL_MAX_LEVEL) {
    return { canUpgrade: false, reason: 'max_level', requirement: null };
  }
  const req = SKILL_LEVEL_REQUIREMENTS[(lv + 1) as SkillLevel];
  if (playerPower < req.reqPower) {
    return { canUpgrade: false, reason: 'need_power', requirement: req };
  }
  if (potential < req.tnCost) {
    return { canUpgrade: false, reason: 'need_tn', requirement: req };
  }
  if (zeni < req.zeniCost) {
    return { canUpgrade: false, reason: 'need_zeni', requirement: req };
  }
  return { canUpgrade: true, requirement: req };
}

export interface CompactSkillTooltip {
  shortDesc: string;
  tags: string[];
  levelLabel: string;
  masteryLabel: string;
  masteryColor: string;
  unlocked: boolean;
  unlockPower: number;
  statsLine: string;
  text: string;
}

export function buildCompactSkillTooltip(
  skillId: string,
  level: number,
  masteryExp: number,
  playerPower: number,
  baseKi: number,
  baseCd: number,
): CompactSkillTooltip {
  const meta = getSkillProgressionMeta(skillId);
  const unlocked = isSkillUnlockedByPower(skillId, playerPower);
  const mastery = getSkillMasteryInfo(skillId, masteryExp);
  const eff = getSkillEffectiveStats(skillId, level, masteryExp, baseKi, baseCd);

  const lv = Math.max(1, Math.min(SKILL_MAX_LEVEL, Math.round(level)));
  const levelLabel = `Lv.${lv}/${SKILL_MAX_LEVEL}`;
  const masteryLabel = `${mastery.tierName} ${mastery.pct}% (+${mastery.dmgBonusPct}%)`;
  const statsLine = `Dmg ${eff.dmgMult}x · KI ${eff.kiCost} · CD ${eff.cooldown}s`;

  const statusLine = unlocked
    ? `${levelLabel} | ${masteryLabel}`
    : `Khóa: cần ${meta.unlockPower.toLocaleString('vi-VN')} SM`;

  const text = `${meta.shortDesc} [${meta.effectTags.join(', ')}] · ${statsLine} · ${statusLine}`;

  return {
    shortDesc: meta.shortDesc,
    tags: meta.effectTags,
    levelLabel,
    masteryLabel,
    masteryColor: mastery.tierColor,
    unlocked,
    unlockPower: meta.unlockPower,
    statsLine,
    text,
  };
}
// === PATCH UNLOCK POWER HARDCORE ===

export const SKILL_UNLOCK_POWER_HARDCORE: Record<string, number> = {
  // Xayda
  galick_punch: 0,
  fly: 0,
  atomic: 150_000,
  regen_energy: 1_500_000,
  energy_shield: 5_000_000,
  giant_ape: 50_000_000,
  energy_bind: 15_000_000,
  whistle_buff: 150_000_000,
  cadic_barrage: 500_000_000,
  self_destruct: 1_500_000_000,
  ssj_gold: 1_500_000_000,
  book_deathball: 5_000_000_000,
  book_supernova: 20_000_000_000,

  // Namek
  demon_punch: 0,
  masenko: 150_000,
  heal_namek: 1_500_000,
  multi_form: 5_000_000,
  demon_egg: 15_000_000,
  giant_namek: 1_500_000_000,
  chocolate_beam: 150_000_000,
  combo_flurry: 500_000_000,
  dragon_egg: 500_000_000,
  mafuba: 5_000_000_000,

  // TrÃ¡i Äáº¥t
  earth_dragon_punch: 0,
  earth_kame: 150_000,
  earth_solar_flare: 1_500_000,
  earth_shield: 5_000_000,
  earth_kaioken: 50_000_000,
  earth_teleport: 15_000_000,
  earth_hypnosis: 150_000_000,
  earth_spirit_bomb: 1_500_000_000,
  earth_super_kame: 5_000_000_000,

  // Frieza
  frieza_tail_strike: 0,
  frieza_death_beam: 150_000,
  frieza_death_saucer: 1_500_000,
  frieza_shield: 5_000_000,
  frieza_telekinesis: 15_000_000,
  frieza_nova_strike: 150_000_000,
  frieza_golden: 1_500_000_000,
  frieza_death_ball: 500_000_000,
  frieza_supernova: 20_000_000_000,
};

// Ãp vÃ o SKILL_PROGRESSION_META sau khi khai bÃ¡o meta:
for (const [id, power] of Object.entries(SKILL_UNLOCK_POWER_HARDCORE)) {
  if (SKILL_PROGRESSION_META[id]) {
    SKILL_PROGRESSION_META[id].unlockPower = power;
  }
}


// Chỉnh nhịp Độ Thông Thạo đầm tay hơn (x5 EXP cần để đạt 100% Tối Thượng)
for (const meta of Object.values(SKILL_PROGRESSION_META)) {
  meta.masteryExpToMax = Math.round(meta.masteryExpToMax * 5);
}

export interface SkillBookOffer {
  /** 'unlock_lv1' = mua sách học Lv.1 (Zeni hoặc KC); 'upgrade_next' = mua sách bậc kế tiếp Lv.(X+1) bằng KC; 'max' = đã Lv.7 */
  mode: 'unlock_lv1' | 'upgrade_next' | 'max';
  targetLevel: number;
  reqPower: number;
  powerMet: boolean;
  /** Chỉ có ở mode 'unlock_lv1' (Lv.2..7 chỉ bán bằng Kim Cương) */
  zeniCost: number | null;
  diamondCost: number;
}

const LV1_BOOK_PRICES: { minPower: number; zeni: number; diamond: number }[] = [
  { minPower: 20_000_000_000, zeni: 250_000_000, diamond: 260 },
  { minPower: 5_000_000_000, zeni: 100_000_000, diamond: 180 },
  { minPower: 1_500_000_000, zeni: 35_000_000, diamond: 120 },
  { minPower: 500_000_000, zeni: 12_000_000, diamond: 80 },
  { minPower: 150_000_000, zeni: 4_000_000, diamond: 50 },
  { minPower: 50_000_000, zeni: 1_500_000, diamond: 30 },
  { minPower: 15_000_000, zeni: 500_000, diamond: 18 },
  { minPower: 5_000_000, zeni: 180_000, diamond: 10 },
  { minPower: 1_500_000, zeni: 60_000, diamond: 5 },
  { minPower: 150_000, zeni: 15_000, diamond: 2 },
  { minPower: 0, zeni: 5_000, diamond: 1 },
];

const NEXT_LEVEL_BOOK_DIAMONDS: Record<number, number> = {
  2: 8,
  3: 16,
  4: 30,
  5: 55,
  6: 95,
  7: 160,
};

/**
 * Thông tin Sách Kỹ Năng đang mở bán cho 1 chiêu thức:
 * - Chưa học (unlocked = false): bán sách Lv.1 bằng Zeni hoặc Kim Cương khi đạt mốc unlockPower.
 * - Đã học Lv.1..6: tự động mở bán sách bậc kế tiếp Lv.(X+1) bằng Kim Cương.
 */
export function getSkillBookOffer(
  skillId: string,
  unlocked: boolean,
  currentLevel: number,
  playerPower: number
): SkillBookOffer {
  const meta = getSkillProgressionMeta(skillId);
  if (!unlocked) {
    const tier = LV1_BOOK_PRICES.find((p) => meta.unlockPower >= p.minPower) ?? LV1_BOOK_PRICES[LV1_BOOK_PRICES.length - 1];
    return {
      mode: 'unlock_lv1',
      targetLevel: 1,
      reqPower: meta.unlockPower,
      powerMet: Math.max(0, playerPower) >= meta.unlockPower,
      zeniCost: tier.zeni,
      diamondCost: tier.diamond,
    };
  }
  const lv = Math.max(1, Math.min(SKILL_MAX_LEVEL, Math.round(currentLevel)));
  if (lv >= SKILL_MAX_LEVEL) {
    return {
      mode: 'max',
      targetLevel: SKILL_MAX_LEVEL,
      reqPower: 0,
      powerMet: true,
      zeniCost: null,
      diamondCost: 0,
    };
  }
  const nextLv = (lv + 1) as SkillLevel;
  const req = SKILL_LEVEL_REQUIREMENTS[nextLv];
  return {
    mode: 'upgrade_next',
    targetLevel: nextLv,
    reqPower: req.reqPower,
    powerMet: Math.max(0, playerPower) >= req.reqPower,
    zeniCost: null,
    diamondCost: NEXT_LEVEL_BOOK_DIAMONDS[nextLv] ?? 20,
  };
}
