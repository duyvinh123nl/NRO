import type { DiscipleTrainAlloc, EquippedMap } from '../types';

export type DiscipleProfileId =
  | 'earth'
  | 'saiyan'
  | 'namek'
  | 'frieza'
  | 'mabuu_jin'
  | 'broly'
  | 'super_buu';

export interface DiscipleStatProfile {
  id: DiscipleProfileId;
  tierGroup: 'normal' | 'mythic';
  powerBudgetMult: number; // ~1.0 thường, ~1.35 thần thoại
  hpMult: number;
  kiMult: number;
  atkMult: number;
  kiAtkMult: number;
  defMult: number;
  baseDodge: number;        // % nền (0..100)
  baseCrit: number;         // % nền (0..100)
  staminaDrainMult: number; // < 1 ít đói đậu thần hơn
  attackSpeedMult: number;  // > 1 ra đòn / spam chiêu nhanh hơn
  roleTag: string;
  fusionBonusDesc: string;
  fusionBuffs?: {
    hpPct?: number;
    kiPct?: number;
    atkPct?: number;
    kiAtkPct?: number;
    critPct?: number;
    regenHpPerSecPct?: number;
    skillLifestealPct?: number;
  };
}

export const DISCIPLE_STAT_PROFILES: Record<DiscipleProfileId, DiscipleStatProfile> = {
  earth: {
    id: 'earth',
    tierGroup: 'normal',
    powerBudgetMult: 1.0,
    hpMult: 1.0,
    kiMult: 1.0,
    atkMult: 1.0,
    kiAtkMult: 0.96,
    defMult: 1.0,
    baseDodge: 7,
    baseCrit: 6,
    staminaDrainMult: 0.95,
    attackSpeedMult: 1.12,
    roleTag: 'Cân bằng · Khống chế · Dọn quái',
    fusionBonusDesc: 'Hợp thể: +10% Tốc đánh & +6% Né tránh.',
    fusionBuffs: { hpPct: 5, kiPct: 5, atkPct: 5, kiAtkPct: 5 },
  },
  saiyan: {
    id: 'saiyan',
    tierGroup: 'normal',
    powerBudgetMult: 1.0,
    hpMult: 1.1,
    kiMult: 0.91,
    atkMult: 1.25,
    kiAtkMult: 0.87,
    defMult: 0.92,
    baseDodge: 5,
    baseCrit: 11,
    staminaDrainMult: 1.05,
    attackSpeedMult: 1.04,
    roleTag: 'Cận chiến · Chí mạng · Săn Boss',
    fusionBonusDesc: 'Hợp thể: +12% Công cận chiến & +8% Chí mạng.',
    fusionBuffs: { hpPct: 8, atkPct: 12, critPct: 8 },
  },
  namek: {
    id: 'namek',
    tierGroup: 'normal',
    powerBudgetMult: 1.0,
    hpMult: 1.21,
    kiMult: 1.06,
    atkMult: 0.83,
    kiAtkMult: 0.96,
    defMult: 1.33,
    baseDodge: 4,
    baseCrit: 4,
    staminaDrainMult: 0.72,
    attackSpeedMult: 0.98,
    roleTag: 'Bền bỉ · Hỗ trợ · Tiết kiệm Đậu',
    fusionBonusDesc: 'Hợp thể: +15% HP & hồi 1% HP/giây.',
    fusionBuffs: { hpPct: 15, regenHpPerSecPct: 1 },
  },
  frieza: {
    id: 'frieza',
    tierGroup: 'normal',
    powerBudgetMult: 1.0,
    hpMult: 0.93,
    kiMult: 1.31,
    atkMult: 0.88,
    kiAtkMult: 1.35,
    defMult: 0.83,
    baseDodge: 10,
    baseCrit: 7,
    staminaDrainMult: 0.9,
    attackSpeedMult: 1.22,
    roleTag: 'Tốc độ · Công Ki · Spam Chiêu 2',
    fusionBonusDesc: 'Hợp thể: +15% KI & +12% Công Ki.',
    fusionBuffs: { kiPct: 15, kiAtkPct: 12 },
  },
  mabuu_jin: {
    id: 'mabuu_jin',
    tierGroup: 'mythic',
    powerBudgetMult: 1.35,
    hpMult: 1.75,
    kiMult: 1.28,
    atkMult: 1.0,
    kiAtkMult: 1.13,
    defMult: 2.08,
    baseDodge: 5,
    baseCrit: 5,
    staminaDrainMult: 0.65,
    attackSpeedMult: 0.96,
    roleTag: 'Tanker · Siêu Hồi Phục (Endgame)',
    fusionBonusDesc: 'Hợp thể: +35% HP & hồi 2% HP/giây.',
    fusionBuffs: { hpPct: 35, regenHpPerSecPct: 2 },
  },
  broly: {
    id: 'broly',
    tierGroup: 'mythic',
    powerBudgetMult: 1.35,
    hpMult: 1.48,
    kiMult: 1.17,
    atkMult: 1.83,
    kiAtkMult: 1.09,
    defMult: 1.33,
    baseDodge: 6,
    baseCrit: 16,
    staminaDrainMult: 1.08,
    attackSpeedMult: 1.08,
    roleTag: 'Đấu Sĩ Cận Chiến · Bùng Nổ Chí Mạng',
    fusionBonusDesc: 'Hợp thể: +30% Công & +15% Chí mạng.',
    fusionBuffs: { atkPct: 30, critPct: 15 },
  },
  super_buu: {
    id: 'super_buu',
    tierGroup: 'mythic',
    powerBudgetMult: 1.35,
    hpMult: 1.35,
    kiMult: 1.83,
    atkMult: 1.08,
    kiAtkMult: 1.96,
    defMult: 1.17,
    baseDodge: 9,
    baseCrit: 10,
    staminaDrainMult: 0.85,
    attackSpeedMult: 1.18,
    roleTag: 'Pháp Sư Công Ki · Hút Máu',
    fusionBonusDesc: 'Hợp thể: +30% Công Ki, +25% KI & hút 5% HP theo sát thương chiêu.',
    fusionBuffs: { kiAtkPct: 30, kiPct: 25, skillLifestealPct: 5 },
  },
};

export interface DiscipleGearBonuses {
  hp?: number;
  ki?: number;
  atk?: number;
  kiAtk?: number;
  def?: number;
  dodgePct?: number;
  critPct?: number;
}

export interface BalancedDiscipleStats {
  maxHp: number;
  maxKi: number;
  atk: number;
  kiAtk: number;
  def: number;
  dodgePct: number;
  critPct: number;
  staminaDrainMult: number;
  attackSpeedMult: number;
  combatPower: number;
}

export function calcBalancedDiscipleStats(
  profile: DiscipleStatProfile,
  power: number,
  alloc: DiscipleTrainAlloc = { hp: 0, ki: 0, atk: 0 },
  gear: DiscipleGearBonuses = {},
  _equipped?: EquippedMap,
): BalancedDiscipleStats {
  const s = Math.pow(Math.max(0, power), 0.4);
  const scale = 1 + s * 0.15;

  const baseHp = 120 * scale;
  const baseKi = 90 * scale;
  const baseAtk = 24 * scale;
  const baseKiAtk = 24 * scale;
  const baseDef = 12 * scale;

  const allocHp = Math.max(0, alloc.hp) * 18;
  const allocKi = Math.max(0, alloc.ki) * 12;
  const allocAtk = Math.max(0, alloc.atk) * 4;

  const maxHp = Math.round(baseHp * profile.hpMult + allocHp + (gear.hp ?? 0));
  const maxKi = Math.round(baseKi * profile.kiMult + allocKi + (gear.ki ?? 0));
  const atk = Math.round(baseAtk * profile.atkMult + allocAtk * 0.65 + (gear.atk ?? 0));
  const kiAtk = Math.round(baseKiAtk * profile.kiAtkMult + allocAtk * 0.55 + (gear.kiAtk ?? 0));
  const def = Math.round(baseDef * profile.defMult + allocHp * 0.08 + (gear.def ?? 0));

  const tierBonus = Math.min(8, s * 0.0006);
  const dodgePct = Math.min(45, +(profile.baseDodge + tierBonus + (gear.dodgePct ?? 0)).toFixed(1));
  const critPct = Math.min(65, +(profile.baseCrit + tierBonus + (gear.critPct ?? 0)).toFixed(1));

  const combatPower = Math.round(
    maxHp * 0.8 +
      maxKi * 0.5 +
      atk * 4.2 +
      kiAtk * 4.0 +
      def * 3.5 +
      dodgePct * 120 +
      critPct * 140,
  );

  return {
    maxHp,
    maxKi,
    atk,
    kiAtk,
    def,
    dodgePct,
    critPct,
    staminaDrainMult: profile.staminaDrainMult,
    attackSpeedMult: profile.attackSpeedMult,
    combatPower,
  };
}