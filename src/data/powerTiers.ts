import type { Rarity } from '../types';

/**
 * Hệ thống Cột mốc Sức mạnh & Cảnh giới.
 * File này cung cấp POWER_TIERS / DISCIPLE_POWER_TIERS / getPowerTierInfo /
 * getDisciplePowerTierInfo / computeCombatTnAndPowerGain và được re-export từ gameData.ts.
 */

export interface PowerTierRewardItem {
  id: string;
  name: string;
  icon: string;
  rarity: Rarity;
  category: 'consumable' | 'material' | 'bag';
  count: number;
  desc: string;
}

/** Quà đột phá 1 lần khi lần đầu chạm cảnh giới mới */
export interface PowerTierMilestoneReward {
  zeni?: number;
  diamonds?: number;
  senzu?: number;
  shardForge?: number;
  potaraShard?: number;
  skhChest?: number;
  eggNormal?: number;
  eggMythic?: number;
  mythicEggShard?: number;
  skillScroll?: number;
  items?: PowerTierRewardItem[];
}

export interface PowerTierDef {
  tier: number;
  name: string;
  minPower: number;
  color: string;
  /** % thưởng vĩnh viễn vào HP tối đa */
  hpPct: number;
  /** % thưởng vĩnh viễn vào KI tối đa */
  kiPct: number;
  /** % thưởng vĩnh viễn vào Sức đánh & Công Ki */
  atkPct: number;
  /** Quyền lợi mở khóa */
  perks: string[];
  /** Quà đột phá 1 lần */
  reward?: PowerTierMilestoneReward;
}

export const POWER_TIERS: PowerTierDef[] = [
  {
    tier: 1,
    name: 'Võ Sĩ Khởi Đầu',
    minPower: 0,
    color: '#94a3b8',
    hpPct: 0,
    kiPct: 0,
    atkPct: 0,
    perks: ['Mở khóa Túi đồ & Nhiệm vụ tân thủ', 'Học chiêu cơ bản theo tộc'],
  },
  {
    tier: 2,
    name: 'Chiến Binh Đảo Kame',
    minPower: 150_000,
    color: '#4ade80',
    hpPct: 5,
    kiPct: 5,
    atkPct: 5,
    perks: ['+5% HP / KI / Sức đánh', 'Mở khóa đệ tử dự bị', 'Quái Bờ Biển Kame rớt thêm Zeni'],
    reward: { zeni: 10_000, senzu: 1, shardForge: 3 },
  },
  {
    tier: 3,
    name: 'Võ Sư Hang Rồng',
    minPower: 1_500_000,
    color: '#38bdf8',
    hpPct: 10,
    kiPct: 10,
    atkPct: 10,
    perks: ['+10% HP / KI / Sức đánh', 'Mở khóa Lò rèn cường hóa', 'Mốc 1,5 triệu Sức mạnh nhận Trứng Đệ Tử Thường'],
    reward: { zeni: 30_000, senzu: 2, shardForge: 5, eggNormal: 1 },
  },
  {
    tier: 4,
    name: 'Cao Thủ Trái Đất',
    minPower: 5_000_000,
    color: '#22d3ee',
    hpPct: 18,
    kiPct: 18,
    atkPct: 15,
    perks: ['+18% HP / KI · +15% Sức đánh', 'Mở khóa Boss trung cấp', 'Tỉ lệ rơi trang bị Lưỡng Long tăng'],
    reward: { zeni: 60_000, diamonds: 2, senzu: 2 },
  },
  {
    tier: 5,
    name: 'Chiến Binh Namek',
    minPower: 15_000_000,
    color: '#34d399',
    hpPct: 25,
    kiPct: 25,
    atkPct: 22,
    perks: ['+25% HP / KI · +22% Sức đánh', 'Mở khóa Hành Tinh Namek', 'Boss rớt Mảnh Bông tai Porata'],
    reward: { zeni: 120_000, shardForge: 8, potaraShard: 1, eggNormal: 1 },
  },
  {
    tier: 6,
    name: 'Đối Thủ Đội Ginyu',
    minPower: 50_000_000,
    color: '#a78bfa',
    hpPct: 35,
    kiPct: 35,
    atkPct: 30,
    perks: ['+35% HP / KI · +30% Sức đánh', 'Mở khóa trang bị Kaio', 'Rương Kích Hoạt Tộc rơi từ Boss'],
    reward: { zeni: 250_000, diamonds: 5, senzu: 3, skhChest: 1 },
  },
  {
    tier: 7,
    name: 'Siêu Chiến Binh',
    minPower: 150_000_000,
    color: '#fde047',
    hpPct: 50,
    kiPct: 50,
    atkPct: 45,
    perks: ['+50% HP / KI · +45% Sức đánh', 'Mở khóa trang bị Thần Linh', 'Mốc 150 triệu Sức mạnh thưởng Trứng Đệ Tử Thường'],
    reward: { zeni: 500_000, diamonds: 8, eggNormal: 1, skillScroll: 1 },
  },
  {
    tier: 8,
    name: 'Chiến Binh Huyền Thoại',
    minPower: 500_000_000,
    color: '#fb923c',
    hpPct: 70,
    kiPct: 70,
    atkPct: 65,
    perks: ['+70% HP / KI · +65% Sức đánh', 'Drop trang bị Sử thi tăng mạnh', 'Boss lớn bắt đầu rớt Mảnh Trứng Thần Thoại'],
    reward: { zeni: 1_000_000, diamonds: 12, senzu: 5, mythicEggShard: 2 },
  },
  {
    tier: 9,
    name: 'Thần Vũ Trụ',
    minPower: 1_500_000_000,
    color: '#f472b6',
    hpPct: 95,
    kiPct: 95,
    atkPct: 90,
    perks: ['+95% HP / KI · +90% Sức đánh', 'Mở khóa trang bị Hủy Diệt', 'Mảnh Trứng Thần Thoại rơi nhiều hơn'],
    reward: { zeni: 2_500_000, diamonds: 18, potaraShard: 3, shardForge: 20, mythicEggShard: 3 },
  },
  {
    tier: 10,
    name: 'Hủy Diệt Thần',
    minPower: 5_000_000_000,
    color: '#c084fc',
    hpPct: 130,
    kiPct: 130,
    atkPct: 125,
    perks: ['+130% HP / KI · +125% Sức đánh', 'Tỉ lệ rơi Trứng Đệ Tử Xịn tăng', 'Hoàn toàn miễn nhiễm choáng nhẹ'],
    reward: { zeni: 6_000_000, diamonds: 25, mythicEggShard: 4, eggMythic: 0 },
  },
  {
    tier: 11,
    name: 'Thiên Thần Hủy Diệt',
    minPower: 20_000_000_000,
    color: '#f87171',
    hpPct: 180,
    kiPct: 180,
    atkPct: 170,
    perks: ['+180% HP / KI · +170% Sức đánh', 'Mốc 20 tỷ Sức mạnh thưởng Mảnh Trứng Thần Thoại', 'Boss endgame rớt Trứng Đệ Tử Xịn'],
    reward: { zeni: 15_000_000, diamonds: 40, mythicEggShard: 5, skillScroll: 2 },
  },
  {
    tier: 12,
    name: 'Goku Tự Do',
    minPower: 100_000_000_000,
    color: '#ffffff',
    hpPct: 250,
    kiPct: 250,
    atkPct: 240,
    perks: ['+250% HP / KI · +240% Sức đánh', 'Đỉnh cao sức mạnh vũ trụ', 'Thưởng Trứng Đệ Tử Xịn + Rương SKH'],
    reward: { zeni: 50_000_000, diamonds: 80, eggMythic: 1, skhChest: 1, senzu: 10 },
  },
];

/** Tạo mốc NPC/quái theo bậc để tính chênh lệch Sức mạnh khi chiến đấu */
export function getPowerTierByPower(power: number, tiers: { minPower: number }[]): number {
  let idx = 0;
  for (let i = 0; i < tiers.length; i++) {
    if (power >= tiers[i].minPower) idx = i;
  }
  return idx + 1;
}

export interface PowerTierInfo<T extends { tier: number; minPower: number; name: string; color: string }> {
  current: T;
  next: T | null;
  /** Tiến độ 0..100 từ mốc hiện tại tới mốc kế (mốc tối đa = 100) */
  pct: number;
  isMax: boolean;
  /** Sức mạnh cần đạt tới mốc kế (bằng mốc hiện tại nếu đã tối đa) */
  nextAt: number;
}

export function getPowerTierInfo(power: number): PowerTierInfo<PowerTierDef> {
  const p = Math.max(0, power);
  let idx = 0;
  for (let i = 0; i < POWER_TIERS.length; i++) {
    if (p >= POWER_TIERS[i].minPower) idx = i;
  }
  const current = POWER_TIERS[idx];
  const next = POWER_TIERS[idx + 1] ?? null;
  if (!next) {
    return { current, next: null, pct: 100, isMax: true, nextAt: current.minPower };
  }
  const span = Math.max(1, next.minPower - current.minPower);
  const pct = Math.max(0, Math.min(100, Math.round(((p - current.minPower) / span) * 100)));
  return { current, next, pct, isMax: false, nextAt: next.minPower };
}

// =====================================================================================
// BẬC SỨC MẠNH CỦA ĐỆ TỬ
// =====================================================================================
export interface DisciplePowerTierDef {
  tier: number;
  name: string;
  minPower: number;
  color: string;
  /** Điểm Huấn Luyện thưởng thêm khi đệ tử đạt bậc này */
  trainPointsBonus: number;
}

export const DISCIPLE_POWER_TIERS: DisciplePowerTierDef[] = [
  { tier: 1, name: 'Đồ Đệ Nhập Môn', minPower: 0, color: '#94a3b8', trainPointsBonus: 0 },
  { tier: 2, name: 'Đệ Tử Tinh Anh', minPower: 50_000, color: '#4ade80', trainPointsBonus: 3 },
  { tier: 3, name: 'Đệ Tử Cao Cấp', minPower: 300_000, color: '#38bdf8', trainPointsBonus: 6 },
  { tier: 4, name: 'Đệ Tử Siêu Cấp', minPower: 1_000_000, color: '#a78bfa', trainPointsBonus: 10 },
  { tier: 5, name: 'Đệ Tử Huyền Thoại', minPower: 5_000_000, color: '#fde047', trainPointsBonus: 16 },
  { tier: 6, name: 'Đệ Tử Thần Thoại', minPower: 20_000_000, color: '#fb923c', trainPointsBonus: 24 },
  { tier: 7, name: 'Đệ Tử Hủy Diệt', minPower: 100_000_000, color: '#f472b6', trainPointsBonus: 35 },
  { tier: 8, name: 'Đệ Tử Thần Vũ Trụ', minPower: 1_000_000_000, color: '#f87171', trainPointsBonus: 50 },
];

export function getDisciplePowerTierInfo(power: number): PowerTierInfo<DisciplePowerTierDef> {
  const p = Math.max(0, power);
  let idx = 0;
  for (let i = 0; i < DISCIPLE_POWER_TIERS.length; i++) {
    if (p >= DISCIPLE_POWER_TIERS[i].minPower) idx = i;
  }
  const current = DISCIPLE_POWER_TIERS[idx];
  const next = DISCIPLE_POWER_TIERS[idx + 1] ?? null;
  if (!next) {
    return { current, next: null, pct: 100, isMax: true, nextAt: current.minPower };
  }
  const span = Math.max(1, next.minPower - current.minPower);
  const pct = Math.max(0, Math.min(100, Math.round(((p - current.minPower) / span) * 100)));
  return { current, next, pct, isMax: false, nextAt: next.minPower };
}

// =====================================================================================
// TÍNH SỨC MẠNH / TIỀM NĂNG NHẬN ĐƯỢC KHI HẠ QUÁI
// =====================================================================================

export interface CombatPowerGainInput {
  /** Sức mạnh hiện tại của người chơi (state.power) */
  playerPower: number;
  /** Sức mạnh ước tính của quái */
  mobPower: number;
  /** Sức mạnh gốc nhận được khi cùng bậc */
  basePower?: number;
  /** Tiềm năng gốc nhận được khi cùng bậc */
  basePotential?: number;
  isBoss?: boolean;
  /** Bậc cảnh giới người chơi (nếu không truyền sẽ tự suy từ playerPower) */
  playerTier?: number;
  /** Bậc của quái (nếu không truyền sẽ tự suy từ mobPower) */
  mobTier?: number;
}

export interface CombatPowerGainResult {
  powerGain: number;
  potential: number;
  /** Hệ số hiệu suất 0.1..1.5 */
  efficiency: number;
  /** Số bậc chênh lệch: dương = người chơi mạnh hơn */
  tierDiff: number;
  /** Có bị giảm vì đánh quái quá yếu hay không */
  reduced: boolean;
}

/**
 * Tính Sức mạnh & Tiềm năng nhận được khi hạ quái/boss theo chênh lệch bậc cảnh giới.
 * Đánh quái quá yếu (thấp hơn nhiều bậc) sẽ giảm dần hiệu suất tới sàn 10%.
 */
export function computeCombatTnAndPowerGain(input: CombatPowerGainInput): CombatPowerGainResult {
  const basePower = input.basePower ?? 1000;
  const basePotential = input.basePotential ?? basePower;
  const playerTier = input.playerTier ?? getPowerTierByPower(Math.max(1, input.playerPower), POWER_TIERS);
  const mobTier = input.mobTier ?? getPowerTierByPower(Math.max(1, input.mobPower), POWER_TIERS);
  const tierDiff = playerTier - mobTier;
  let efficiency = 1;
  if (tierDiff > 0) {
    // Người chơi cao bậc hơn quái: giảm 15% mỗi bậc chênh lệch
    efficiency = Math.max(0.1, 1 - tierDiff * 0.15);
  } else if (tierDiff < 0) {
    // Đánh quái mạnh hơn: thưởng nhẹ 10%/bậc, tối đa 1.5x
    efficiency = Math.min(1.5, 1 + -tierDiff * 0.1);
  }
  // Nếu chênh lệch sức mạnh quá lớn dù cùng bậc, giảm thêm nhẹ
  const powerRatio = input.mobPower / Math.max(1, input.playerPower);
  if (powerRatio < 0.05) efficiency = Math.min(efficiency, Math.max(0.1, powerRatio / 0.05));
  efficiency = Math.round(efficiency * 100) / 100;
  const bossMult = input.isBoss ? 1.25 : 1;
  const powerGain = Math.max(1, Math.round(basePower * efficiency * bossMult));
  const potential = Math.max(1, Math.round(basePotential * efficiency * bossMult));
  return { powerGain, potential, efficiency, tierDiff, reduced: efficiency < 1 };
}

/** Tooltip nhanh cho thanh SỨC MẠNH · BẬC X */
export function buildPowerTierTooltip(power: number): string {
  const info = getPowerTierInfo(power);
  const tiers = [info.current, ...(info.next ? [info.next] : [])];
  const lines: string[] = [];
  for (const t of tiers) {
    const tag = t.tier === info.current.tier ? 'HIỆN TẠI' : 'KẾ TIẾP';
    lines.push(`[${tag}] Bậc ${t.tier} · ${t.name} (mốc ${t.minPower.toLocaleString('vi-VN')})`);
    lines.push(`  Thưởng: +${t.hpPct}% HP · +${t.kiPct}% KI · +${t.atkPct}% Sức đánh`);
    if (t.perks.length) lines.push(`  Mở khóa: ${t.perks.join(' · ')}`);
  }
  return lines.join('\n');
}
