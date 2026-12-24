/**
 * TRUYỀN THỤ VÕ ĐẠO (Mastery / Mentor Talent Tree)
 * Ngọc Rồng Thế Giới Mở — TypeScript + HTML5 Canvas
 *
 * Quy tắc lõi:
 * - Chọn 1 Phái Chính (tối đa 50 điểm, mở tới Tầng 6 Keystone)
 * - Chọn 1 Phái Phụ (tối đa 20 điểm, dừng ở Tầng 3 — tierReq <= 15)
 * - Tổng trần 70 điểm (28 điểm miễn phí từ 12 Bậc Sức Mạnh + tối đa 42 điểm mua bằng TN)
 */

export type MentorBranchId = 'tank' | 'melee' | 'ki' | 'support';

export type MentorTierReq = 0 | 5 | 15 | 25 | 35 | 45;

export type MentorNodeCol = 'left' | 'right' | 'center';

export type MentorKeystoneId =
  | 'tank_t6_keystone'
  | 'melee_t6_keystone'
  | 'ki_t6_keystone'
  | 'sup_t6_keystone';

/**
 * Hiệu ứng mỗi bậc nâng cấp của 1 ô Truyền Thụ.
 * Các key phần trăm chuẩn đồng bộ trực tiếp với GearBonusStats trong game.
 */
export interface MentorNodeEffectPerRank {
  // --- Chỉ số đồng bộ GearBonusStats ---
  hpPct?: number;
  kiPct?: number;
  dmgPct?: number;
  kiDmgPct?: number;
  critPct?: number;
  critDmgPct?: number;
  drPct?: number;
  hpRegenPct?: number;
  kiRegenPct?: number;
  speedPct?: number;
  piercePct?: number;
  dodgePct?: number;
  cdReducePct?: number;
  kiStealPct?: number;
  /** Cộng thẳng vào hệ số chiêu cuối (vd: 0.08 = +8% ultDmgMult) */
  ultDmgMult?: number;

  // --- Chỉ số chiến đấu mở rộng ---
  attackSpeedPct?: number;
  lifeStealPct?: number;
  /** Tăng % ST lên mục tiêu dưới 30% HP */
  executeDmgPct?: number;
  ccResistPct?: number;
  /** Phản ST bằng % HP tối đa khi bị đánh */
  reflectMaxHpPct?: number;
  /** Phản % ST nhận vào */
  reflectDmgPct?: number;
  /** Giảm ST cộng thêm khi HP < 35% */
  lowHpDrPct?: number;
  /** Hồi HP/s cộng thêm khi HP < 35% */
  lowHpRegenPct?: number;
  bossDrPct?: number;
  bossDmgPct?: number;
  healReceivePct?: number;
  /** Làm chậm tốc đánh kẻ địch khi chúng tấn công mình */
  attackerSlowPct?: number;
  /** Giảm % Ki tiêu hao mỗi giây khi Biến hình (Khỉ/SSJ/Khổng lồ/Golden) */
  transformKiDrainReducePct?: number;
  aoeRadiusPct?: number;
  aoeDmgPct?: number;

  // --- Chỉ số Đệ tử & Hợp thể Porata ---
  discipleDmgPct?: number;
  discipleHpPct?: number;
  discipleAttackSpeedPct?: number;
  discipleLifeStealPct?: number;
  /** % ST Sư phụ nhận vào được chuyển sang Đệ tử gánh */
  discipleDmgSharePct?: number;
  /** Tăng % toàn bộ chỉ số khi Hợp thể Porata */
  porataStatPct?: number;
  /** Đệ tử kế thừa % Crit, CritDmg và Pierce của Sư phụ */
  discipleInheritCritPiercePct?: number;

  // --- Chỉ số Đậu Thần & Farm ---
  senzuEffectPct?: number;
  senzuCdReducePct?: number;
  tnsmGainPct?: number;
  dropRatePct?: number;

  // --- Cơ chế Keystone đặc biệt ---
  /** Tank Keystone: chuyển % HP tối đa thành Sức đánh (str) */
  tankHpToStrPct?: number;
  /** Melee Keystone: mỗi 1% critPct chuyển thành X% ST xuyên giáp chuẩn */
  critToTrueDmgPctPerCrit?: number;
}

export interface MentorNode {
  id: string;
  branchId: MentorBranchId;
  tierReq: MentorTierReq;
  col: MentorNodeCol;
  name: string;
  icon: string;
  maxRank: number;
  shortEffect: string;
  isKeystone?: boolean;
  effectsPerRank: MentorNodeEffectPerRank;
}

export interface MentorBranch {
  id: MentorBranchId;
  name: string;
  mentorName: string;
  title: string;
  color: string;
  accentColor: string;
  description: string;
  keystoneId: MentorKeystoneId;
  nodes: readonly MentorNode[];
}

export interface MentorTreeState {
  primaryBranchId: MentorBranchId | null;
  secondaryBranchId: MentorBranchId | null;
  /** Map nodeId -> số bậc đã cộng (0..maxRank) */
  ranks: Partial<Record<string, number>>;
  /** Tổng điểm Truyền Thụ đã mở khóa (miễn phí từ Bậc SM + đã mua bằng TN) */
  totalUnlockedPoints: number;
}

/**
 * Kết quả tổng hợp để world2d.ts đọc trực tiếp trong vòng lặp combat / đệ tử / farm.
 */
export interface MentorTotalBonuses {
  // --- Nhóm đồng bộ GearBonusStats ---
  hpPct: number;
  kiPct: number;
  dmgPct: number;
  kiDmgPct: number;
  critPct: number;
  critDmgPct: number;
  drPct: number;
  hpRegenPct: number;
  kiRegenPct: number;
  speedPct: number;
  piercePct: number;
  dodgePct: number;
  cdReducePct: number;
  kiStealPct: number;
  ultDmgMult: number;

  // --- Nhóm chiến đấu mở rộng ---
  attackSpeedPct: number;
  lifeStealPct: number;
  executeDmgPct: number;
  ccResistPct: number;
  reflectMaxHpPct: number;
  reflectDmgPct: number;
  lowHpDrPct: number;
  lowHpRegenPct: number;
  bossDrPct: number;
  bossDmgPct: number;
  healReceivePct: number;
  attackerSlowPct: number;
  transformKiDrainReducePct: number;
  aoeRadiusPct: number;
  aoeDmgPct: number;

  // --- Nhóm Đệ tử & Porata ---
  discipleDmgPct: number;
  discipleHpPct: number;
  discipleAttackSpeedPct: number;
  discipleLifeStealPct: number;
  discipleDmgSharePct: number;
  porataStatPct: number;
  discipleInheritCritPiercePct: number;

  // --- Nhóm Đậu Thần & Farm ---
  senzuEffectPct: number;
  senzuCdReducePct: number;
  tnsmGainPct: number;
  dropRatePct: number;

  // --- Cờ & thông số Tuyệt Kỹ Cuối (Keystone) ---
  keystones: {
    activeKeystoneId: MentorKeystoneId | null;
    rank: number;
    /** Tank Keystone: % HP tối đa chuyển thành Sức đánh (str) */
    tankHpToStrPct: number;
    /** Tank Keystone: tắt hoàn toàn khả năng Né tránh */
    disableDodge: boolean;
    /** Melee Keystone: tắt hoàn toàn khả năng Chí mạng */
    disableCrit: boolean;
    /** Melee Keystone: mỗi 1% critPct cộng thêm % ST xuyên giáp chuẩn */
    critToTrueDmgPctPerCrit: number;
    /** Ki Keystone: kỹ năng & chưởng Ki không tiêu hao Ki */
    zeroSkillKiCost: boolean;
    /** Support Keystone: Đệ tử kế thừa % Crit, CritDmg, Pierce của Sư phụ */
    discipleInheritCritPiercePct: number;
  };
}

// ============================================================================
// CẤU HÌNH KINH TẾ & GIỚI HẠN CÂY TRUYỀN THỤ
// ============================================================================

/**
 * Điểm Truyền Thụ miễn phí nhận được khi đột phá từng Bậc Sức Mạnh (12 bậc: index 0..11).
 * Tổng = 28 điểm miễn phí → còn tối đa 42 điểm mua bằng Tiềm Năng để đạt trần 70 điểm.
 */
const FREE_POINTS_BY_POWER_TIER = [1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3] as const;

export const MENTOR_TREE_CONFIG = {
  maxPrimaryPoints: 50,
  maxSecondaryPoints: 20,
  maxTotalPoints: 70,
  secondaryMaxTierReq: 15 as MentorTierReq,
  tiers: [0, 5, 15, 25, 35, 45] as readonly MentorTierReq[],
  freePointsByPowerTier: FREE_POINTS_BY_POWER_TIER,
  totalFreePoints: FREE_POINTS_BY_POWER_TIER.reduce((sum, v) => sum + v, 0),
  maxBuyablePoints: 70 - FREE_POINTS_BY_POWER_TIER.reduce((sum, v) => sum + v, 0),

  /**
   * Giá Tiềm Năng (TN) để mua điểm Truyền Thụ tiếp theo.
   * Scale mượt theo quy mô 0 → 100B:
   * - Điểm 1 (boughtPoints = 0): 5,000 TN
   * - Điểm 11 (boughtPoints = 10): ~167,000 TN
   * - Điểm 21 (boughtPoints = 20): ~5.58M TN
   * - Điểm 31 (boughtPoints = 30): ~186M TN
   * - Điểm 42 (boughtPoints = 41): ~8.85B TN
   */
  getNextMentorPointTnCost(boughtPoints: number): number {
    const n = Math.max(0, Math.floor(boughtPoints));
    return Math.floor(5_000 * Math.pow(1.42, n));
  },

  /**
   * Giá Zeni để Đặt lại (Reset) toàn bộ bảng Truyền Thụ theo số điểm đã cộng.
   * - 0 điểm: 0 Zeni
   * - 10 điểm: 400,000 Zeni
   * - 35 điểm: 2,712,500 Zeni
   * - 70 điểm: 9,100,000 Zeni
   */
  getMentorResetZeniCost(usedPoints: number): number {
    const pts = Math.max(0, Math.floor(usedPoints));
    if (pts === 0) return 0;
    return pts * 25_000 + Math.floor(pts * pts * 1_500);
  },

  /**
   * Tính tổng điểm miễn phí đã nhận theo Bậc Sức Mạnh hiện tại (1..12, hoặc 0 nếu chưa đột phá).
   */
  getFreePointsForPowerTier(powerTier: number): number {
    const clamped = Math.max(0, Math.min(FREE_POINTS_BY_POWER_TIER.length, Math.floor(powerTier)));
    let total = 0;
    for (let i = 0; i < clamped; i++) {
      total += FREE_POINTS_BY_POWER_TIER[i] ?? 0;
    }
    return total;
  },
} as const;

// ============================================================================
// DỮ LIỆU 4 NHÁNH VÕ PHÁI × 11 Ô = 44 Ô
// ============================================================================

export const MENTOR_BRANCHES: readonly MentorBranch[] = [
  // --------------------------------------------------------------------------
  // NHÁNH 1: ĐỠ ĐÒN (PICCOLO · CƯƠNG THỂ)
  // --------------------------------------------------------------------------
  {
    id: 'tank',
    name: 'Đỡ Đòn',
    mentorName: 'Piccolo',
    title: 'Cương Thể',
    color: '#22c55e',
    accentColor: '#86efac',
    description: 'Chuyên Tank, phản sát thương theo % HP tối đa, tái tạo máu thấp và kháng khống chế.',
    keystoneId: 'tank_t6_keystone',
    nodes: [
      {
        id: 'tank_t1_hp',
        branchId: 'tank',
        tierReq: 0,
        col: 'left',
        name: 'Huyết Khí Namek',
        icon: '💚',
        maxRank: 5,
        shortEffect: '+3% HP tối đa / bậc',
        effectsPerRank: { hpPct: 3 },
      },
      {
        id: 'tank_t1_dr',
        branchId: 'tank',
        tierReq: 0,
        col: 'right',
        name: 'Giáp Cương Thể',
        icon: '🛡️',
        maxRank: 5,
        shortEffect: '+2% Giảm ST nhận vào / bậc',
        effectsPerRank: { drPct: 2 },
      },
      {
        id: 'tank_t2_regen',
        branchId: 'tank',
        tierReq: 5,
        col: 'left',
        name: 'Tái Tạo Tế Bào',
        icon: '🧬',
        maxRank: 5,
        shortEffect: '+1.5% Hồi HP/s / bậc',
        effectsPerRank: { hpRegenPct: 1.5 },
      },
      {
        id: 'tank_t2_cc',
        branchId: 'tank',
        tierReq: 5,
        col: 'right',
        name: 'Ý Chí Sắt Đá',
        icon: '🗿',
        maxRank: 5,
        shortEffect: '+8% Kháng khống chế / bậc',
        effectsPerRank: { ccResistPct: 8 },
      },
      {
        id: 'tank_t3_thorns',
        branchId: 'tank',
        tierReq: 15,
        col: 'left',
        name: 'Phản Chấn Cương Khí',
        icon: '🌵',
        maxRank: 5,
        shortEffect: 'Phản ST = 1.2% HP tối đa / bậc',
        effectsPerRank: { reflectMaxHpPct: 1.2 },
      },
      {
        id: 'tank_t3_lowhp',
        branchId: 'tank',
        tierReq: 15,
        col: 'right',
        name: 'Bất Khuất Tái Sinh',
        icon: '❤️‍🔥',
        maxRank: 5,
        shortEffect: 'HP < 35%: +5% Giảm ST & +4% Hồi HP / bậc',
        effectsPerRank: { lowHpDrPct: 5, lowHpRegenPct: 4 },
      },
      {
        id: 'tank_t4_shield',
        branchId: 'tank',
        tierReq: 25,
        col: 'left',
        name: 'Hộ Thuẫn Nội Lực',
        icon: '🔰',
        maxRank: 5,
        shortEffect: '+3% HP tối đa & +2% Né tránh / bậc',
        effectsPerRank: { hpPct: 3, dodgePct: 2 },
      },
      {
        id: 'tank_t4_bossdr',
        branchId: 'tank',
        tierReq: 25,
        col: 'right',
        name: 'Khắc Chế Cự Thú',
        icon: '🐉',
        maxRank: 5,
        shortEffect: '+3% Giảm ST Boss & +3% Phản ST nhận / bậc',
        effectsPerRank: { bossDrPct: 3, reflectDmgPct: 3 },
      },
      {
        id: 'tank_t5_undying',
        branchId: 'tank',
        tierReq: 35,
        col: 'left',
        name: 'Huyết Mạch Bất Diệt',
        icon: '🩸',
        maxRank: 5,
        shortEffect: '+3% Hồi HP/s & +15% Hiệu quả hồi máu / bậc',
        effectsPerRank: { hpRegenPct: 3, healReceivePct: 15 },
      },
      {
        id: 'tank_t5_counter',
        branchId: 'tank',
        tierReq: 35,
        col: 'right',
        name: 'Lôi Chấn Hộ Thể',
        icon: '⚡',
        maxRank: 5,
        shortEffect: '+1.5% Phản HP tối đa & -3% Tốc đánh kẻ địch / bậc',
        effectsPerRank: { reflectMaxHpPct: 1.5, attackerSlowPct: 3 },
      },
      {
        id: 'tank_t6_keystone',
        branchId: 'tank',
        tierReq: 45,
        col: 'center',
        name: 'Thân Thể Ma Vương',
        icon: '👹',
        maxRank: 5,
        isKeystone: true,
        shortEffect: 'Chuyển 1.2% HP thành Sức đánh & +3% Giảm ST / bậc; -3% Tốc chạy & tắt Né tránh',
        effectsPerRank: {
          tankHpToStrPct: 1.2,
          drPct: 3,
          speedPct: -3,
        },
      },
    ],
  },

  // --------------------------------------------------------------------------
  // NHÁNH 2: CẬN CHIẾN (QUY LÃO · BÁ QUYỀN)
  // --------------------------------------------------------------------------
  {
    id: 'melee',
    name: 'Cận Chiến',
    mentorName: 'Quy Lão',
    title: 'Bá Quyền',
    color: '#ef4444',
    accentColor: '#fca5a5',
    description: 'Chuyên đánh thường cận chiến, tốc đánh, chí mạng, phá giáp, hút máu và kết liễu.',
    keystoneId: 'melee_t6_keystone',
    nodes: [
      {
        id: 'melee_t1_dmg',
        branchId: 'melee',
        tierReq: 0,
        col: 'left',
        name: 'Quyền Lực Căn Bản',
        icon: '👊',
        maxRank: 5,
        shortEffect: '+3% ST vật lý / bậc',
        effectsPerRank: { dmgPct: 3 },
      },
      {
        id: 'melee_t1_aspd',
        branchId: 'melee',
        tierReq: 0,
        col: 'right',
        name: 'Tốc Quyền Quy Lão',
        icon: '💨',
        maxRank: 5,
        shortEffect: '+3% Tốc độ đánh / bậc',
        effectsPerRank: { attackSpeedPct: 3 },
      },
      {
        id: 'melee_t2_crit',
        branchId: 'melee',
        tierReq: 5,
        col: 'left',
        name: 'Điểm Huyệt Chí Mạng',
        icon: '🎯',
        maxRank: 5,
        shortEffect: '+2.5% Tỉ lệ Chí mạng / bậc',
        effectsPerRank: { critPct: 2.5 },
      },
      {
        id: 'melee_t2_pierce',
        branchId: 'melee',
        tierReq: 5,
        col: 'right',
        name: 'Phá Giáp Quyền',
        icon: '🗡️',
        maxRank: 5,
        shortEffect: '+3% Xuyên giáp / bậc',
        effectsPerRank: { piercePct: 3 },
      },
      {
        id: 'melee_t3_lifesteal',
        branchId: 'melee',
        tierReq: 15,
        col: 'left',
        name: 'Huyết Chiến Bền Bỉ',
        icon: '🧛',
        maxRank: 5,
        shortEffect: '+1.6% Hút máu đánh thường / bậc',
        effectsPerRank: { lifeStealPct: 1.6 },
      },
      {
        id: 'melee_t3_critdmg',
        branchId: 'melee',
        tierReq: 15,
        col: 'right',
        name: 'Bạo Kích Liên Hoàn',
        icon: '💥',
        maxRank: 5,
        shortEffect: '+8% ST Chí mạng / bậc',
        effectsPerRank: { critDmgPct: 8 },
      },
      {
        id: 'melee_t4_execute',
        branchId: 'melee',
        tierReq: 25,
        col: 'left',
        name: 'Án Tử Dứt Điểm',
        icon: '☠️',
        maxRank: 5,
        shortEffect: '+6% ST lên mục tiêu < 30% HP / bậc',
        effectsPerRank: { executeDmgPct: 6 },
      },
      {
        id: 'melee_t4_combo',
        branchId: 'melee',
        tierReq: 25,
        col: 'right',
        name: 'Liên Kích Tàn Phá',
        icon: '⚔️',
        maxRank: 5,
        shortEffect: '+3% Tốc đánh & +2.5% Xuyên giáp / bậc',
        effectsPerRank: { attackSpeedPct: 3, piercePct: 2.5 },
      },
      {
        id: 'melee_t5_berserk',
        branchId: 'melee',
        tierReq: 35,
        col: 'left',
        name: 'Bá Quyền Cuồng Nộ',
        icon: '🔥',
        maxRank: 5,
        shortEffect: '+4% ST vật lý & +1.2% Hút máu / bậc',
        effectsPerRank: { dmgPct: 4, lifeStealPct: 1.2 },
      },
      {
        id: 'melee_t5_finisher',
        branchId: 'melee',
        tierReq: 35,
        col: 'right',
        name: 'Phá Hủy Hộ Giáp',
        icon: '🪓',
        maxRank: 5,
        shortEffect: '+4% Xuyên giáp & +6% ST Chí mạng / bậc',
        effectsPerRank: { piercePct: 4, critDmgPct: 6 },
      },
      {
        id: 'melee_t6_keystone',
        branchId: 'melee',
        tierReq: 45,
        col: 'center',
        name: 'Bá Đạo Tuyệt Tình Quyền',
        icon: '☄️',
        maxRank: 5,
        isKeystone: true,
        shortEffect: 'Tắt Chí mạng; +5% ST, +5% Xuyên giáp, +1.8% Hút máu & mỗi 1% Crit thành +0.3% ST chuẩn / bậc',
        effectsPerRank: {
          dmgPct: 5,
          piercePct: 5,
          lifeStealPct: 1.8,
          critToTrueDmgPctPerCrit: 0.3,
        },
      },
    ],
  },

  // --------------------------------------------------------------------------
  // NHÁNH 3: KHÍ CÔNG (THẦN VŨ TRỤ KAIO · HUYỀN KHÍ)
  // --------------------------------------------------------------------------
  {
    id: 'ki',
    name: 'Khí Công',
    mentorName: 'Thần Vũ Trụ Kaio',
    title: 'Huyền Khí',
    color: '#3b82f6',
    accentColor: '#93c5fd',
    description: 'Chuyên Chưởng Ki, giảm hồi chiêu, hút Ki, giảm hao Ki biến hình, tăng AoE & chiêu cuối.',
    keystoneId: 'ki_t6_keystone',
    nodes: [
      {
        id: 'ki_t1_kidmg',
        branchId: 'ki',
        tierReq: 0,
        col: 'left',
        name: 'Huyền Khí Tụ Nguyên',
        icon: '🔵',
        maxRank: 5,
        shortEffect: '+3% ST Chưởng Ki / bậc',
        effectsPerRank: { kiDmgPct: 3 },
      },
      {
        id: 'ki_t1_kiregen',
        branchId: 'ki',
        tierReq: 0,
        col: 'right',
        name: 'Hô Hấp Giới Vương',
        icon: '💧',
        maxRank: 5,
        shortEffect: '+3% Hồi Ki/s & +2% Ki tối đa / bậc',
        effectsPerRank: { kiRegenPct: 3, kiPct: 2 },
      },
      {
        id: 'ki_t2_cdr',
        branchId: 'ki',
        tierReq: 5,
        col: 'left',
        name: 'Chuyển Hóa Nhanh Nhạy',
        icon: '⏱️',
        maxRank: 5,
        shortEffect: '+2.5% Giảm hồi chiêu / bậc',
        effectsPerRank: { cdReducePct: 2.5 },
      },
      {
        id: 'ki_t2_steal',
        branchId: 'ki',
        tierReq: 5,
        col: 'right',
        name: 'Hấp Tinh Khí Công',
        icon: '🌀',
        maxRank: 5,
        shortEffect: '+1.6% Hút Ki khi gây ST / bậc',
        effectsPerRank: { kiStealPct: 1.6 },
      },
      {
        id: 'ki_t3_transform',
        branchId: 'ki',
        tierReq: 15,
        col: 'left',
        name: 'Điều Khí Biến Hình',
        icon: '✨',
        maxRank: 5,
        shortEffect: '-6% Ki tiêu hao khi Biến hình / bậc',
        effectsPerRank: { transformKiDrainReducePct: 6 },
      },
      {
        id: 'ki_t3_aoe',
        branchId: 'ki',
        tierReq: 15,
        col: 'right',
        name: 'Khuếch Tán Năng Lượng',
        icon: '💫',
        maxRank: 5,
        shortEffect: '+5% Bán kính & +3% ST kỹ năng AoE / bậc',
        effectsPerRank: { aoeRadiusPct: 5, aoeDmgPct: 3 },
      },
      {
        id: 'ki_t4_ult',
        branchId: 'ki',
        tierReq: 25,
        col: 'left',
        name: 'Cực Hạn Tuyệt Chiêu',
        icon: '🌟',
        maxRank: 5,
        shortEffect: '+8% Hệ số ST Chiêu cuối / bậc',
        effectsPerRank: { ultDmgMult: 0.08 },
      },
      {
        id: 'ki_t4_kipierce',
        branchId: 'ki',
        tierReq: 25,
        col: 'right',
        name: 'Khí Kình Xuyên Phá',
        icon: '🔱',
        maxRank: 5,
        shortEffect: '+3% Xuyên giáp & +2.5% Giảm hồi chiêu / bậc',
        effectsPerRank: { piercePct: 3, cdReducePct: 2.5 },
      },
      {
        id: 'ki_t5_overload',
        branchId: 'ki',
        tierReq: 35,
        col: 'left',
        name: 'Bùng Nổ Giới Vương Quyền',
        icon: '🌋',
        maxRank: 5,
        shortEffect: '+4% ST Chưởng Ki & -5% Hao Ki Biến hình / bậc',
        effectsPerRank: { kiDmgPct: 4, transformKiDrainReducePct: 5 },
      },
      {
        id: 'ki_t5_nova',
        branchId: 'ki',
        tierReq: 35,
        col: 'right',
        name: 'Vũ Trụ Chân Khí',
        icon: '🌌',
        maxRank: 5,
        shortEffect: '+10% Hệ số Chiêu cuối & +2% Hút Ki / bậc',
        effectsPerRank: { ultDmgMult: 0.1, kiStealPct: 2 },
      },
      {
        id: 'ki_t6_keystone',
        branchId: 'ki',
        tierReq: 45,
        col: 'center',
        name: 'Vô Cực Nguyên Khí',
        icon: '☀️',
        maxRank: 5,
        isKeystone: true,
        shortEffect: 'Kỹ năng tốn 0 Ki; +8% ST Ki & +6% ST AoE / bậc; +4% Hồi chiêu & -3% HP tối đa / bậc',
        effectsPerRank: {
          kiDmgPct: 8,
          aoeDmgPct: 6,
          cdReducePct: -4,
          hpPct: -3,
        },
      },
    ],
  },

  // --------------------------------------------------------------------------
  // NHÁNH 4: HỖ TRỢ & ĐỆ TỬ (THƯỢNG ĐẾ / WHIS · THIÊN MỆNH)
  // --------------------------------------------------------------------------
  {
    id: 'support',
    name: 'Hỗ Trợ & Đệ Tử',
    mentorName: 'Thượng Đế / Whis',
    title: 'Thiên Mệnh',
    color: '#eab308',
    accentColor: '#fde047',
    description: 'Buff Đệ tử & Hợp thể Porata, tối ưu Đậu Thần, né tránh/tốc chạy và tăng hiệu suất Farm/Boss.',
    keystoneId: 'sup_t6_keystone',
    nodes: [
      {
        id: 'sup_t1_petdmg',
        branchId: 'support',
        tierReq: 0,
        col: 'left',
        name: 'Huấn Luyện Đệ Tử',
        icon: '🤝',
        maxRank: 5,
        shortEffect: '+6% ST & +6% HP cho Đệ tử / bậc',
        effectsPerRank: { discipleDmgPct: 6, discipleHpPct: 6 },
      },
      {
        id: 'sup_t1_agility',
        branchId: 'support',
        tierReq: 0,
        col: 'right',
        name: 'Thân Pháp Thiên Sứ',
        icon: '🪽',
        maxRank: 5,
        shortEffect: '+3% Tốc chạy & +2% Né tránh / bậc',
        effectsPerRank: { speedPct: 3, dodgePct: 2 },
      },
      {
        id: 'sup_t2_senzu',
        branchId: 'support',
        tierReq: 5,
        col: 'left',
        name: 'Bí Thuật Đậu Thần',
        icon: '🫘',
        maxRank: 5,
        shortEffect: '+12% Hiệu quả & -5% Hồi chiêu Đậu Thần / bậc',
        effectsPerRank: { senzuEffectPct: 12, senzuCdReducePct: 5 },
      },
      {
        id: 'sup_t2_farm',
        branchId: 'support',
        tierReq: 5,
        col: 'right',
        name: 'Thiên Mệnh Tu Luyện',
        icon: '📜',
        maxRank: 5,
        shortEffect: '+6% TNSM nhận được / bậc',
        effectsPerRank: { tnsmGainPct: 6 },
      },
      {
        id: 'sup_t3_porata',
        branchId: 'support',
        tierReq: 15,
        col: 'left',
        name: 'Cộng Hưởng Porata',
        icon: '💍',
        maxRank: 5,
        shortEffect: '+5% Toàn bộ chỉ số khi Hợp thể Porata / bậc',
        effectsPerRank: { porataStatPct: 5 },
      },
      {
        id: 'sup_t3_hunter',
        branchId: 'support',
        tierReq: 15,
        col: 'right',
        name: 'Thợ Săn Vũ Trụ',
        icon: '👑',
        maxRank: 5,
        shortEffect: '+5% ST Boss & +6% Tỉ lệ rớt đồ / bậc',
        effectsPerRank: { bossDmgPct: 5, dropRatePct: 6 },
      },
      {
        id: 'sup_t4_petaspd',
        branchId: 'support',
        tierReq: 25,
        col: 'left',
        name: 'Đệ Tử Siêu Phàm',
        icon: '⚡',
        maxRank: 5,
        shortEffect: '+5% Tốc đánh & +4% Hút máu Đệ tử / bậc',
        effectsPerRank: { discipleAttackSpeedPct: 5, discipleLifeStealPct: 4 },
      },
      {
        id: 'sup_t4_evasion',
        branchId: 'support',
        tierReq: 25,
        col: 'right',
        name: 'Bản Năng Cực Hạn',
        icon: '👁️',
        maxRank: 5,
        shortEffect: '+3% Né, +3% Tốc chạy & +2% Giảm hồi chiêu / bậc',
        effectsPerRank: { dodgePct: 3, speedPct: 3, cdReducePct: 2 },
      },
      {
        id: 'sup_t5_bond',
        branchId: 'support',
        tierReq: 35,
        col: 'left',
        name: 'Khế Ước Sư Đồ',
        icon: '🔗',
        maxRank: 5,
        shortEffect: 'Đệ tử gánh 3% ST thay Sư phụ & +6% Porata / bậc',
        effectsPerRank: { discipleDmgSharePct: 3, porataStatPct: 6 },
      },
      {
        id: 'sup_t5_fortune',
        branchId: 'support',
        tierReq: 35,
        col: 'right',
        name: 'Phúc Lợi Thần Điện',
        icon: '🍀',
        maxRank: 5,
        shortEffect: '+8% TNSM, +8% Rớt đồ & +5% ST Boss / bậc',
        effectsPerRank: { tnsmGainPct: 8, dropRatePct: 8, bossDmgPct: 5 },
      },
      {
        id: 'sup_t6_keystone',
        branchId: 'support',
        tierReq: 45,
        col: 'center',
        name: 'Thiên Mệnh Đồng Tâm',
        icon: '👼',
        maxRank: 5,
        isKeystone: true,
        shortEffect: 'Đệ tử kế thừa 20% Crit/CritDmg/Xuyên giáp & +10% ST / bậc; Sư phụ -4% ST bản thân / bậc',
        effectsPerRank: {
          discipleInheritCritPiercePct: 20,
          discipleDmgPct: 10,
          dmgPct: -4,
          kiDmgPct: -4,
        },
      },
    ],
  },
] as const;

// ============================================================================
// TRA CỨU NHANH (INDEX MAPS)
// ============================================================================

export const MENTOR_BRANCH_BY_ID: Record<MentorBranchId, MentorBranch> = {
  tank: MENTOR_BRANCHES[0]!,
  melee: MENTOR_BRANCHES[1]!,
  ki: MENTOR_BRANCHES[2]!,
  support: MENTOR_BRANCHES[3]!,
};

export const MENTOR_NODE_BY_ID: Readonly<Record<string, MentorNode>> = (() => {
  const map: Record<string, MentorNode> = {};
  for (const branch of MENTOR_BRANCHES) {
    for (const node of branch.nodes) {
      map[node.id] = node;
    }
  }
  return map;
})();

// ============================================================================
// HÀM THUẦN (PURE FUNCTIONS) — VALIDATION & TỔNG HỢP CHỈ SỐ
// ============================================================================

export function createEmptyMentorState(totalUnlockedPoints = 0): MentorTreeState {
  return {
    primaryBranchId: null,
    secondaryBranchId: null,
    ranks: {},
    totalUnlockedPoints: Math.max(0, Math.min(MENTOR_TREE_CONFIG.maxTotalPoints, Math.floor(totalUnlockedPoints))),
  };
}

export function getNodeRank(state: MentorTreeState, nodeId: string): number {
  const raw = state.ranks[nodeId] ?? 0;
  const node = MENTOR_NODE_BY_ID[nodeId];
  if (!node) return 0;
  return Math.max(0, Math.min(node.maxRank, Math.floor(raw)));
}

export function getBranchSpentPoints(state: MentorTreeState, branchId: MentorBranchId): number {
  const branch = MENTOR_BRANCH_BY_ID[branchId];
  let sum = 0;
  for (const node of branch.nodes) {
    sum += getNodeRank(state, node.id);
  }
  return sum;
}

export function getTotalSpentPoints(state: MentorTreeState): number {
  let sum = 0;
  for (const branch of MENTOR_BRANCHES) {
    sum += getBranchSpentPoints(state, branch.id);
  }
  return sum;
}

function getPointsInLowerTiers(
  state: MentorTreeState,
  branchId: MentorBranchId,
  tierReq: MentorTierReq,
  overrideNodeId?: string,
  overrideRank?: number,
): number {
  const branch = MENTOR_BRANCH_BY_ID[branchId];
  let sum = 0;
  for (const node of branch.nodes) {
    if (node.tierReq < tierReq) {
      sum += node.id === overrideNodeId && overrideRank !== undefined ? overrideRank : getNodeRank(state, node.id);
    }
  }
  return sum;
}

/**
 * Kiểm tra có thể cộng thêm 1 điểm vào `nodeId` hay không.
 */
export function canInvestMentorNode(state: MentorTreeState, nodeId: string): boolean {
  const node = MENTOR_NODE_BY_ID[nodeId];
  if (!node) return false;

  // Phái chính và phái phụ không được trùng nhau
  if (state.primaryBranchId && state.primaryBranchId === state.secondaryBranchId) {
    return false;
  }

  const isPrimary = node.branchId === state.primaryBranchId;
  const isSecondary = node.branchId === state.secondaryBranchId;
  if (!isPrimary && !isSecondary) return false;

  // Phái phụ chỉ mở tới Tầng 3 (tierReq <= 15)
  if (isSecondary && node.tierReq > MENTOR_TREE_CONFIG.secondaryMaxTierReq) {
    return false;
  }

  // Kiểm tra trần bậc của node
  const currentRank = getNodeRank(state, nodeId);
  if (currentRank >= node.maxRank) return false;

  // Kiểm tra tổng điểm còn lại & trần 70 điểm
  const usableTotal = Math.min(state.totalUnlockedPoints, MENTOR_TREE_CONFIG.maxTotalPoints);
  if (getTotalSpentPoints(state) >= usableTotal) return false;

  // Kiểm tra trần điểm của nhánh (Chính 50 / Phụ 20)
  const branchCap = isPrimary ? MENTOR_TREE_CONFIG.maxPrimaryPoints : MENTOR_TREE_CONFIG.maxSecondaryPoints;
  if (getBranchSpentPoints(state, node.branchId) >= branchCap) return false;

  // Kiểm tra điều kiện điểm ở các tầng thấp hơn
  const lowerTierPts = getPointsInLowerTiers(state, node.branchId, node.tierReq);
  return lowerTierPts >= node.tierReq;
}

/**
 * Kiểm tra có thể trừ 1 điểm ở `nodeId` mà KHÔNG làm vỡ điều kiện mở tầng của các ô tầng trên.
 */
export function canRemoveMentorNode(state: MentorTreeState, nodeId: string): boolean {
  const node = MENTOR_NODE_BY_ID[nodeId];
  if (!node) return false;

  const currentRank = getNodeRank(state, nodeId);
  if (currentRank <= 0) return false;

  const nextRank = currentRank - 1;
  const branch = MENTOR_BRANCH_BY_ID[node.branchId];

  // Mọi ô đang có điểm ở tầng cao hơn phải vẫn đủ điểm từ các tầng thấp hơn sau khi trừ
  for (const other of branch.nodes) {
    if (other.tierReq > node.tierReq && getNodeRank(state, other.id) > 0) {
      const simulatedLowerPts = getPointsInLowerTiers(state, node.branchId, other.tierReq, nodeId, nextRank);
      if (simulatedLowerPts < other.tierReq) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Tổng hợp toàn bộ chỉ số & cờ Keystone đang kích hoạt cho `world2d.ts`.
 * Tự động bỏ qua dữ liệu sai nhánh hoặc vượt tầng của Phái Phụ để chống lỗi save.
 */
export function computeMentorBonuses(state: MentorTreeState): MentorTotalBonuses {
  const bonuses: MentorTotalBonuses = {
    hpPct: 0,
    kiPct: 0,
    dmgPct: 0,
    kiDmgPct: 0,
    critPct: 0,
    critDmgPct: 0,
    drPct: 0,
    hpRegenPct: 0,
    kiRegenPct: 0,
    speedPct: 0,
    piercePct: 0,
    dodgePct: 0,
    cdReducePct: 0,
    kiStealPct: 0,
    ultDmgMult: 0,

    attackSpeedPct: 0,
    lifeStealPct: 0,
    executeDmgPct: 0,
    ccResistPct: 0,
    reflectMaxHpPct: 0,
    reflectDmgPct: 0,
    lowHpDrPct: 0,
    lowHpRegenPct: 0,
    bossDrPct: 0,
    bossDmgPct: 0,
    healReceivePct: 0,
    attackerSlowPct: 0,
    transformKiDrainReducePct: 0,
    aoeRadiusPct: 0,
    aoeDmgPct: 0,

    discipleDmgPct: 0,
    discipleHpPct: 0,
    discipleAttackSpeedPct: 0,
    discipleLifeStealPct: 0,
    discipleDmgSharePct: 0,
    porataStatPct: 0,
    discipleInheritCritPiercePct: 0,

    senzuEffectPct: 0,
    senzuCdReducePct: 0,
    tnsmGainPct: 0,
    dropRatePct: 0,

    keystones: {
      activeKeystoneId: null,
      rank: 0,
      tankHpToStrPct: 0,
      disableDodge: false,
      disableCrit: false,
      critToTrueDmgPctPerCrit: 0,
      zeroSkillKiCost: false,
      discipleInheritCritPiercePct: 0,
    },
  };

  const activeBranches: Array<{ branchId: MentorBranchId; isPrimary: boolean }> = [];
  if (state.primaryBranchId) {
    activeBranches.push({ branchId: state.primaryBranchId, isPrimary: true });
  }
  if (state.secondaryBranchId && state.secondaryBranchId !== state.primaryBranchId) {
    activeBranches.push({ branchId: state.secondaryBranchId, isPrimary: false });
  }

  for (const { branchId, isPrimary } of activeBranches) {
    const branch = MENTOR_BRANCH_BY_ID[branchId];
    for (const node of branch.nodes) {
      if (!isPrimary && node.tierReq > MENTOR_TREE_CONFIG.secondaryMaxTierReq) {
        continue;
      }
      const rank = getNodeRank(state, node.id);
      if (rank <= 0) continue;

      const fx = node.effectsPerRank;
      if (fx.hpPct) bonuses.hpPct += fx.hpPct * rank;
      if (fx.kiPct) bonuses.kiPct += fx.kiPct * rank;
      if (fx.dmgPct) bonuses.dmgPct += fx.dmgPct * rank;
      if (fx.kiDmgPct) bonuses.kiDmgPct += fx.kiDmgPct * rank;
      if (fx.critPct) bonuses.critPct += fx.critPct * rank;
      if (fx.critDmgPct) bonuses.critDmgPct += fx.critDmgPct * rank;
      if (fx.drPct) bonuses.drPct += fx.drPct * rank;
      if (fx.hpRegenPct) bonuses.hpRegenPct += fx.hpRegenPct * rank;
      if (fx.kiRegenPct) bonuses.kiRegenPct += fx.kiRegenPct * rank;
      if (fx.speedPct) bonuses.speedPct += fx.speedPct * rank;
      if (fx.piercePct) bonuses.piercePct += fx.piercePct * rank;
      if (fx.dodgePct) bonuses.dodgePct += fx.dodgePct * rank;
      if (fx.cdReducePct) bonuses.cdReducePct += fx.cdReducePct * rank;
      if (fx.kiStealPct) bonuses.kiStealPct += fx.kiStealPct * rank;
      if (fx.ultDmgMult) bonuses.ultDmgMult += fx.ultDmgMult * rank;

      if (fx.attackSpeedPct) bonuses.attackSpeedPct += fx.attackSpeedPct * rank;
      if (fx.lifeStealPct) bonuses.lifeStealPct += fx.lifeStealPct * rank;
      if (fx.executeDmgPct) bonuses.executeDmgPct += fx.executeDmgPct * rank;
      if (fx.ccResistPct) bonuses.ccResistPct += fx.ccResistPct * rank;
      if (fx.reflectMaxHpPct) bonuses.reflectMaxHpPct += fx.reflectMaxHpPct * rank;
      if (fx.reflectDmgPct) bonuses.reflectDmgPct += fx.reflectDmgPct * rank;
      if (fx.lowHpDrPct) bonuses.lowHpDrPct += fx.lowHpDrPct * rank;
      if (fx.lowHpRegenPct) bonuses.lowHpRegenPct += fx.lowHpRegenPct * rank;
      if (fx.bossDrPct) bonuses.bossDrPct += fx.bossDrPct * rank;
      if (fx.bossDmgPct) bonuses.bossDmgPct += fx.bossDmgPct * rank;
      if (fx.healReceivePct) bonuses.healReceivePct += fx.healReceivePct * rank;
      if (fx.attackerSlowPct) bonuses.attackerSlowPct += fx.attackerSlowPct * rank;
      if (fx.transformKiDrainReducePct) bonuses.transformKiDrainReducePct += fx.transformKiDrainReducePct * rank;
      if (fx.aoeRadiusPct) bonuses.aoeRadiusPct += fx.aoeRadiusPct * rank;
      if (fx.aoeDmgPct) bonuses.aoeDmgPct += fx.aoeDmgPct * rank;

      if (fx.discipleDmgPct) bonuses.discipleDmgPct += fx.discipleDmgPct * rank;
      if (fx.discipleHpPct) bonuses.discipleHpPct += fx.discipleHpPct * rank;
      if (fx.discipleAttackSpeedPct) bonuses.discipleAttackSpeedPct += fx.discipleAttackSpeedPct * rank;
      if (fx.discipleLifeStealPct) bonuses.discipleLifeStealPct += fx.discipleLifeStealPct * rank;
      if (fx.discipleDmgSharePct) bonuses.discipleDmgSharePct += fx.discipleDmgSharePct * rank;
      if (fx.porataStatPct) bonuses.porataStatPct += fx.porataStatPct * rank;
      if (fx.discipleInheritCritPiercePct) {
        bonuses.discipleInheritCritPiercePct += fx.discipleInheritCritPiercePct * rank;
      }

      if (fx.senzuEffectPct) bonuses.senzuEffectPct += fx.senzuEffectPct * rank;
      if (fx.senzuCdReducePct) bonuses.senzuCdReducePct += fx.senzuCdReducePct * rank;
      if (fx.tnsmGainPct) bonuses.tnsmGainPct += fx.tnsmGainPct * rank;
      if (fx.dropRatePct) bonuses.dropRatePct += fx.dropRatePct * rank;

      // Kích hoạt cờ Keystone (chỉ có ở Phái Chính)
      if (isPrimary && node.isKeystone) {
        const ksId = node.id as MentorKeystoneId;
        bonuses.keystones.activeKeystoneId = ksId;
        bonuses.keystones.rank = rank;

        if (ksId === 'tank_t6_keystone') {
          bonuses.keystones.tankHpToStrPct = (fx.tankHpToStrPct ?? 0) * rank;
          bonuses.keystones.disableDodge = true;
        } else if (ksId === 'melee_t6_keystone') {
          bonuses.keystones.disableCrit = true;
          bonuses.keystones.critToTrueDmgPctPerCrit = (fx.critToTrueDmgPctPerCrit ?? 0) * rank;
        } else if (ksId === 'ki_t6_keystone') {
          bonuses.keystones.zeroSkillKiCost = true;
        } else if (ksId === 'sup_t6_keystone') {
          bonuses.keystones.discipleInheritCritPiercePct = (fx.discipleInheritCritPiercePct ?? 0) * rank;
        }
      }
    }
  }

  return bonuses;
}