import {
  DISCIPLE_POWER_TIERS,
  POWER_TIERS,
  getPowerTierByPower,
} from './powerTiers';

/**
 * Hệ thống tính Sức mạnh (+SM) & Tiềm năng (+TN) theo từng đòn đánh + kết liễu,
 * chống kéo acc (carry clamp), chống 1-shot nổ pool (maxSingleHitPoolShare),
 * Soft Cap buff, và chia sẻ Sư phụ <-> Đệ tử chuẩn Ngọc Rồng Online.
 */

export interface PowerGainConfig {
  /** Tỉ lệ pool SM/TN của quái được giải phóng dần theo sát thương từng đòn đánh (0..1) */
  perHitShare: number;
  /** Tỉ lệ thưởng thêm khi kết liễu quái (0..1) */
  killBonusShare: number;
  /** Một đòn đánh tối đa chỉ rút được bao nhiêu % pool per-hit của quái (chống 1-shot) */
  maxSingleHitPoolShare: number;
  /** Giới hạn vượt bậc tối đa khi đánh quái cấp cao hơn (chống kéo acc) */
  carryClampTierGap: number;

  /** Sàn hiệu suất khi đánh quái quá yếu (thấp bậc hơn nhiều) */
  gapFloorMult: number;
  /** Thưởng hiệu suất mỗi bậc khi đánh quái mạnh hơn (trong phạm vi carryClampTierGap) */
  gapOverTierBonusPerTier: number;
  /** Hệ số tối đa khi đánh quái mạnh hơn */
  gapOverTierMaxMult: number;

  /** Khi Sư phụ đánh trúng: tỉ lệ SM chia sang Đệ tử đang ra trận */
  masterHitDisciplePowerShare: number;
  /** Khi Sư phụ đánh trúng: tỉ lệ TN chia sang Đệ tử đang ra trận */
  masterHitDisciplePotentialShare: number;
  /** Khi Đệ tử đánh trúng: tỉ lệ TN chia về cho Sư phụ */
  discipleHitMasterPotentialShare: number;
  /** Khi Đệ tử đánh trúng: tỉ lệ SM chia về cho Sư phụ (0 = đệ tự cày SM, chỉ bơm TN cho sư phụ) */
  discipleHitMasterPowerShare: number;
  /** Hệ số bắt kịp tối đa cho Đệ tử khi bậc Đệ tử thấp hơn Sư phụ */
  discipleCatchupMaxMult: number;

  /** Ngưỡng Soft Cap tổng hệ số buff SM/TN cho Người chơi */
  softCapPlayerMult: number;
  /** Ngưỡng Soft Cap tổng hệ số buff SM/TN cho Đệ tử */
  softCapDiscipleMult: number;

  /** Hệ số luyện tập nhàn rỗi (auto/idle) so với đánh chủ động */
  idleTrainRateVsActive: number;
  /** Hệ số luyện tập offline so với đánh chủ động */
  offlineTrainRateVsActive: number;
  /** Tỉ lệ thưởng thêm khi kết liễu Boss */
  bossKillBonusShare: number;
  /** Hệ số tăng trưởng thưởng nhiệm vụ theo bậc */
  questScaleFactor: number;

  /** Tổng TN/SM gốc của 1 con quái thường theo bậc 1..12 */
  tierBaseKillTn: Record<number, number>;
  /** Trần SM/TN tối đa nhận được từ 1 đòn đánh theo bậc người chơi 1..12 */
  perHitCapByPlayerTier: Record<number, number>;
}

/** Cấu hình chuẩn (Standard) */
export const POWER_GAIN_CONFIG: PowerGainConfig = {
  perHitShare: 0.85,
  killBonusShare: 0.15,
  maxSingleHitPoolShare: 0.85,
  carryClampTierGap: 3,

  gapFloorMult: 0.1,
  gapOverTierBonusPerTier: 0.15,
  gapOverTierMaxMult: 1.35,

  masterHitDisciplePowerShare: 0.35,
  masterHitDisciplePotentialShare: 0.35,
  discipleHitMasterPotentialShare: 0.2,
  discipleHitMasterPowerShare: 0,
  discipleCatchupMaxMult: 1.5,

  softCapPlayerMult: 4.0,
  softCapDiscipleMult: 4.5,

  idleTrainRateVsActive: 0.28,
  offlineTrainRateVsActive: 0.18,
  bossKillBonusShare: 0.3,
  questScaleFactor: 1.25,

  tierBaseKillTn: {
    1: 2_800,
    2: 20_000,
    3: 58_000,
    4: 150_000,
    5: 420_000,
    6: 1_050_000,
    7: 2_600_000,
    8: 6_000_000,
    9: 14_000_000,
    10: 34_000_000,
    11: 90_000_000,
    12: 250_000_000,
  },

  perHitCapByPlayerTier: {
    1: 2_200,
    2: 16_000,
    3: 48_000,
    4: 130_000,
    5: 380_000,
    6: 960_000,
    7: 2_400_000,
    8: 5_500_000,
    9: 13_000_000,
    10: 32_000_000,
    11: 88_000_000,
    12: 280_000_000,
  },
};

/** Cấu hình Hardcore — chống kéo acc & neo pacing 100 tỷ chặt chẽ */
export const HARDCORE_POWER_GAIN_CONFIG: PowerGainConfig = {
  ...POWER_GAIN_CONFIG,
  // Chống kéo acc & 1-shot chặt hơn
  perHitShare: 0.8,
  killBonusShare: 0.2,
  maxSingleHitPoolShare: 0.75,
  carryClampTierGap: 2,

  // Đường cong chênh bậc khắt khe hơn ở vùng thấp
  gapFloorMult: 0.05,
  gapOverTierBonusPerTier: 0.12,
  gapOverTierMaxMult: 1.25,

  // Chia sẻ Sư phụ <-> Đệ tử: nuôi đệ lâu hơn ở endgame
  masterHitDisciplePowerShare: 0.28,
  masterHitDisciplePotentialShare: 0.3,
  discipleHitMasterPotentialShare: 0.15,
  discipleHitMasterPowerShare: 0,
  discipleCatchupMaxMult: 1.35,

  // Soft Cap buff để người nạp có lợi thế nhưng không phá vỡ pacing 100B
  softCapPlayerMult: 3.4,
  softCapDiscipleMult: 3.8,

  // Nhàn rỗi / offline nhẹ hơn để giữ giá trị cày tay & Boss
  idleTrainRateVsActive: 0.22,
  offlineTrainRateVsActive: 0.14,
  bossKillBonusShare: 0.25,
  questScaleFactor: 1.22,

  // Neo pacing 11 -> 12 vào ~4-7 tháng (1x)
  tierBaseKillTn: {
    1: 2_200,
    2: 16_000,
    3: 46_000,
    4: 120_000,
    5: 340_000,
    6: 850_000,
    7: 2_100_000,
    8: 4_800_000,
    9: 11_500_000,
    10: 28_000_000,
    11: 75_000_000,
    12: 210_000_000,
  },

  perHitCapByPlayerTier: {
    1: 1_600,
    2: 12_000,
    3: 38_000,
    4: 105_000,
    5: 300_000,
    6: 780_000,
    7: 1_900_000,
    8: 4_400_000,
    9: 10_500_000,
    10: 26_000_000,
    11: 72_000_000,
    12: 240_000_000,
  },
};

/** Preset đang kích hoạt mặc định cho toàn game */
export const ACTIVE_POWER_GAIN_CONFIG: PowerGainConfig = HARDCORE_POWER_GAIN_CONFIG;

export type CombatAttackerKind = 'player' | 'disciple';

export interface CombatHitGainInput {
  attacker: CombatAttackerKind;
  playerPower: number;
  disciplePower: number;
  hasActiveDisciple: boolean;
  /** Bậc của quái (1..12) */
  mobTier: number;
  isBoss: boolean;
  /** Sát thương thực tế gây lên HP quái ở đòn này (đã clamp <= hp còn lại) */
  damageDealt: number;
  mobMaxHp: number;
  /** Tỉ lệ pool per-hit của con quái này đã được rút trước đòn đánh (0..1) */
  poolClaimedRatio?: number;
  /** Đòn đánh này có kết liễu quái không */
  isKill: boolean;
  /** Hệ số buff tổng của người chơi (mặc định 1.0) */
  playerBuffMult?: number;
  /** Hệ số buff tổng của đệ tử (mặc định 1.0) */
  discipleBuffMult?: number;
  /** Có đang auto/idle farm không */
  isIdleAuto?: boolean;
}

export interface CombatHitGainResult {
  masterPowerGain: number;
  masterPotentialGain: number;
  disciplePowerGain: number;
  disciplePotentialGain: number;
  /** Tỉ lệ pool mới của quái sau đòn đánh (lưu lại vào mob.gainPoolClaimed) */
  nextPoolClaimedRatio: number;
  /** Hiệu suất chênh bậc (gapFloorMult..gapOverTierMaxMult) */
  efficiency: number;
  /** Chênh lệch bậc: dương = người đánh cao bậc hơn quái */
  tierDiff: number;
  /** Có bị giảm hiệu suất do đánh quái quá yếu không */
  reduced: boolean;
  /** Có bị kẹp chống kéo acc không */
  carryClamped: boolean;
}

function clampTier(tier: number): number {
  return Math.max(1, Math.min(12, Math.round(tier)));
}

/** Áp dụng Soft Cap mượt khi tổng hệ số buff vượt quá 1x */
export function applyPowerGainSoftCap(rawMult: number, softCap: number): number {
  const m = Math.max(0.1, rawMult);
  if (m <= 1 || softCap <= 1) return Math.min(m, softCap);
  const headroom = softCap - 1;
  const excess = m - 1;
  return 1 + headroom * (1 - Math.exp(-excess / headroom));
}

/** Tính hệ số chênh lệch bậc giữa người đánh và quái */
export function computeTierGapEfficiency(
  attackerTier: number,
  rawMobTier: number,
  cfg: PowerGainConfig = ACTIVE_POWER_GAIN_CONFIG
): {
  efficiency: number;
  effectiveMobTier: number;
  tierDiff: number;
  reduced: boolean;
  carryClamped: boolean;
} {
  const aTier = clampTier(attackerTier);
  const mTier = clampTier(rawMobTier);
  const maxAllowedMobTier = clampTier(aTier + cfg.carryClampTierGap);
  const carryClamped = mTier > maxAllowedMobTier;
  const effectiveMobTier = carryClamped ? maxAllowedMobTier : mTier;
  const tierDiff = aTier - effectiveMobTier;

  let efficiency = 1;
  if (tierDiff > 0) {
    // Đánh quái yếu hơn: giảm nhanh theo bậc tới sàn gapFloorMult
    efficiency = Math.max(cfg.gapFloorMult, Math.pow(0.62, tierDiff));
  } else if (tierDiff < 0) {
    // Đánh quái mạnh hơn (đã qua carryClamp): thưởng nhẹ tới gapOverTierMaxMult
    efficiency = Math.min(cfg.gapOverTierMaxMult, 1 + -tierDiff * cfg.gapOverTierBonusPerTier);
  }
  efficiency = Math.round(efficiency * 1000) / 1000;
  return {
    efficiency,
    effectiveMobTier,
    tierDiff,
    reduced: efficiency < 0.999,
    carryClamped,
  };
}

/**
 * Tính +SM và +TN cho cả Sư phụ & Đệ tử sau mỗi đòn đánh (và thưởng kết liễu nếu isKill = true).
 */
export function computeHitAndKillPowerGain(
  input: CombatHitGainInput,
  cfg: PowerGainConfig = ACTIVE_POWER_GAIN_CONFIG
): CombatHitGainResult {
  const playerTier = clampTier(getPowerTierByPower(Math.max(1, input.playerPower), POWER_TIERS));
  const discipleTierRaw = getPowerTierByPower(Math.max(1, input.disciplePower), DISCIPLE_POWER_TIERS);
  const discipleTier = clampTier(Math.min(12, Math.round(discipleTierRaw * 1.4)));

  const attackerTier = input.attacker === 'disciple' ? discipleTier : playerTier;
  const gap = computeTierGapEfficiency(attackerTier, input.mobTier, cfg);

  // Pool gốc của quái dựa trên effectiveMobTier (Boss có pool lớn hơn 3.2x)
  const baseMobTn = cfg.tierBaseKillTn[gap.effectiveMobTier] ?? cfg.tierBaseKillTn[1];
  const bossPoolMult = input.isBoss ? 3.2 : 1;
  const totalMobPool = baseMobTn * bossPoolMult;

  // 1. Phần thưởng theo đòn đánh (chống 1-shot bằng maxSingleHitPoolShare + giới hạn pool 100%)
  const prevClaimed = Math.max(0, Math.min(1, input.poolClaimedRatio ?? 0));
  const rawDmgRatio = input.mobMaxHp > 0 ? Math.max(0, input.damageDealt) / input.mobMaxHp : 0;
  const cappedHitRatio = Math.min(rawDmgRatio, cfg.maxSingleHitPoolShare);
  const remainingPoolRatio = Math.max(0, 1 - prevClaimed);
  const claimRatio = Math.min(cappedHitRatio, remainingPoolRatio);
  const nextPoolClaimedRatio = Math.min(1, prevClaimed + claimRatio);

  const hitPoolRaw = totalMobPool * cfg.perHitShare * claimRatio;

  // 2. Phần thưởng kết liễu (killBonusShare + bossKillBonusShare nếu là Boss)
  const killShare = input.isKill
    ? cfg.killBonusShare + (input.isBoss ? cfg.bossKillBonusShare : 0)
    : 0;
  const killPoolRaw = totalMobPool * killShare;

  // 3. Áp dụng hiệu suất chênh bậc & hệ số idle/auto
  const modeMult = input.isIdleAuto ? cfg.idleTrainRateVsActive : 1;
  const rawAttackerBuff = input.attacker === 'disciple'
    ? (input.discipleBuffMult ?? 1)
    : (input.playerBuffMult ?? 1);
  const softCap = input.attacker === 'disciple' ? cfg.softCapDiscipleMult : cfg.softCapPlayerMult;
  const buffMult = applyPowerGainSoftCap(rawAttackerBuff, softCap);

  // Áp trần per-hit cap cho phần hit (phần kill bonus cho phép vượt nhẹ 1.5x trần để cảm giác hạ quái đã tay)
  const perHitCap = cfg.perHitCapByPlayerTier[attackerTier] ?? cfg.perHitCapByPlayerTier[1];
  const hitGain = Math.min(perHitCap, hitPoolRaw * gap.efficiency * modeMult * buffMult);
  const killGain = Math.min(perHitCap * (input.isBoss ? 4 : 1.5), killPoolRaw * gap.efficiency * modeMult * buffMult);
  const totalGain = hitGain + killGain;

  if (totalGain <= 0) {
    return {
      masterPowerGain: 0,
      masterPotentialGain: 0,
      disciplePowerGain: 0,
      disciplePotentialGain: 0,
      nextPoolClaimedRatio,
      efficiency: gap.efficiency,
      tierDiff: gap.tierDiff,
      reduced: gap.reduced,
      carryClamped: gap.carryClamped,
    };
  }

  // Hệ số bắt kịp cho đệ tử nếu yếu hơn sư phụ
  const tierBehind = Math.max(0, playerTier - discipleTier);
  const catchupMult = input.hasActiveDisciple
    ? Math.min(cfg.discipleCatchupMaxMult, 1 + tierBehind * 0.12)
    : 1;

  let masterPowerGain = 0;
  let masterPotentialGain = 0;
  let disciplePowerGain = 0;
  let disciplePotentialGain = 0;

  if (input.attacker === 'player') {
    masterPowerGain = Math.max(1, Math.round(totalGain));
    masterPotentialGain = Math.max(1, Math.round(totalGain));
    if (input.hasActiveDisciple) {
      disciplePowerGain = Math.max(1, Math.round(totalGain * cfg.masterHitDisciplePowerShare * catchupMult));
      disciplePotentialGain = Math.max(1, Math.round(totalGain * cfg.masterHitDisciplePotentialShare * catchupMult));
    }
  } else {
    // Đệ tử trực tiếp đánh quái: đệ nhận trọn SM/TN (có catchup), sư phụ nhận phần chia theo config
    disciplePowerGain = Math.max(1, Math.round(totalGain * catchupMult));
    disciplePotentialGain = Math.max(1, Math.round(totalGain * catchupMult));
    masterPowerGain = Math.round(totalGain * cfg.discipleHitMasterPowerShare);
    masterPotentialGain = Math.max(1, Math.round(totalGain * cfg.discipleHitMasterPotentialShare));
  }

  return {
    masterPowerGain,
    masterPotentialGain,
    disciplePowerGain,
    disciplePotentialGain,
    nextPoolClaimedRatio,
    efficiency: gap.efficiency,
    tierDiff: gap.tierDiff,
    reduced: gap.reduced,
    carryClamped: gap.carryClamped,
  };
}

/** Định dạng gọn số +SM / +TN cho chữ bay trên màn hình */
export function formatPowerGainCompact(value: number): string {
  const n = Math.max(0, Math.round(value));
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2).replace(/\.00$/, '')}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2).replace(/\.00$/, '')}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return n.toLocaleString('vi-VN');
}

/**
 * Tổng số điểm chỉ số đã cộng thêm so với mốc khởi đầu Tân Thủ.
 */
export function getTotalUpgradedStatPoints(stats: {
  str: number;
  kiPow: number;
  vit: number;
  hpMaxStat: number;
  kiMaxStat: number;
}): number {
  const spent =
    Math.max(0, stats.str - 15) +
    Math.max(0, stats.kiPow - 15) +
    Math.max(0, stats.vit - 15) +
    Math.max(0, stats.hpMaxStat - 150) +
    Math.max(0, stats.kiMaxStat - 100);
  return Math.max(0, Math.floor(spent));
}

/**
 * Chi phí Tiềm năng cho điểm chỉ số thứ `spentPoints + 1` (tăng lũy tiến sau mỗi lần cộng).
 * - Điểm đầu: 500 TN
 * - Điểm 10: ~5.250 TN · Điểm 50: ~114K TN · Điểm 100: ~655K TN · Điểm 500: ~60,8M TN
 */
export function getStatPointTnCost(spentPoints: number): number {
  const k = Math.max(0, Math.floor(spentPoints));
  return Math.round(500 + k * 250 + k * k * 18 + k * k * k * 0.45);
}

/**
 * Tính tổng chi phí Tiềm năng để mua `count` điểm liên tiếp bắt đầu từ `spentPoints`.
 */
export function computeProgressiveStatTnCost(spentPoints: number, count: number): number {
  const n = Math.max(0, Math.floor(count));
  let total = 0;
  for (let i = 0; i < n; i++) {
    total += getStatPointTnCost(spentPoints + i);
  }
  return total;
}

/**
 * Tính số điểm chỉ số tối đa có thể mua bằng Tiềm năng hiện có theo giá tăng dần từng điểm.
 */
export function computeBuyableStatPointsFromTn(
  potential: number,
  spentPoints: number,
  maxCheck = 500
): {
  buyable: number;
  nextCost: number;
  totalCostForMax: number;
} {
  let rem = Math.max(0, Math.floor(potential));
  let buyable = 0;
  let totalCostForMax = 0;
  const base = Math.max(0, Math.floor(spentPoints));
  while (buyable < maxCheck) {
    const cost = getStatPointTnCost(base + buyable);
    if (rem < cost) break;
    rem -= cost;
    totalCostForMax += cost;
    buyable++;
  }
  return {
    buyable,
    nextCost: getStatPointTnCost(base),
    totalCostForMax,
  };
}
