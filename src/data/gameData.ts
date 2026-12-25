import {
  BagItem,
  DiscipleDef,
  DiscipleFaction,
  DiscipleSkillKind,
  DiscipleSkillSlot,
  DiscipleTrainAlloc,
  DragonBallState,
  EquipmentItem,
  EquippedMap,
  EquipSlot,
  GameSettings,
  GameState,
  GearTierId,
  QuestDef,
  RaceId,
  RaceInfo,
  Rarity,
  SkillDef,
  WaypointDef,
} from '../types';
import {
  DROP_TABLES,
  EQUIPMENT_CATALOG,
  GEAR_BAG_ITEMS,
  GEAR_SET_BONUSES,
  NRO_EQUIPMENT_CATALOG,
  SET_BONUSES,
  type DropTableEntry,
  type GearCatalogEntry,
  type SetActivationId,
} from './equipmentData';

export {
  DROP_TABLES,
  EQUIPMENT_CATALOG,
  GEAR_BAG_ITEMS,
  GEAR_SET_BONUSES,
  NRO_EQUIPMENT_CATALOG,
  SET_BONUSES,
  type DropTableEntry,
  type GearCatalogEntry,
  type SetActivationId,
};

export {
  DISCIPLE_STAT_PROFILES,
  calcBalancedDiscipleStats,
  type DiscipleProfileId,
  type DiscipleStatProfile,
  type DiscipleGearBonuses,
  type BalancedDiscipleStats,
} from './discipleProfiles';

export {
  PLANET_TABS,
  EXPANDED_WAYPOINTS,
  ZONE_CONNECTIONS,
  LEGACY_ZONE_PLANET,
  getPlanetForZoneId,
  getWaypointById,
  getWaypointsForPlanet,
  getWaypointWarpCost,
  getPlanetRouteEdges,
  getSpaceRoutesFrom,
  planetLabel,
  type PlanetId,
  type ZoneKind,
  type PlanetTab,
  type Waypoint,
  type SpaceRoute,
} from './worldMapData';

export {
  POWER_TIERS,
  DISCIPLE_POWER_TIERS,
  getPowerTierInfo,
  getDisciplePowerTierInfo,
  computeCombatTnAndPowerGain,
  buildPowerTierTooltip,
  getPowerTierByPower,
  type PowerTierDef,
  type PowerTierMilestoneReward,
  type DisciplePowerTierDef,
  type PowerTierInfo,
  type CombatPowerGainInput,
  type CombatPowerGainResult,
} from './powerTiers';

export {
  POWER_GAIN_CONFIG,
  HARDCORE_POWER_GAIN_CONFIG,
  ACTIVE_POWER_GAIN_CONFIG,
  applyPowerGainSoftCap,
  computeTierGapEfficiency,
  computeHitAndKillPowerGain,
  formatPowerGainCompact,
  getTotalUpgradedStatPoints,
  getStatPointTnCost,
  computeProgressiveStatTnCost,
  computeBuyableStatPointsFromTn,
  type PowerGainConfig,
  type CombatAttackerKind,
  type CombatHitGainInput,
  type CombatHitGainResult,
} from './powerGainSystem';

export {
  DROP_RATE_BY_TIER,
  getDropPenaltyMultiplier,
  rollMobGroundDrops,
  type MobDropCategory,
  type GearTierNumber,
  type DropItemId,
  type GearCatalogEntry as DropGearCatalogEntry,
  type TierCategoryDropRate,
  type GroundDropItem,
  type BossPityState,
  type RollMobGroundDropsInput,
  type RollMobGroundDropsResult,
} from './dropBalance';

import { getSkillProgressionMeta } from './skillProgression';

export {
  SKILL_MAX_LEVEL,
  SKILL_LEVEL_REQUIREMENTS,
  SKILL_MASTERY_TIERS,
  SKILL_PROGRESSION_META,
  SKILL_UNLOCK_POWER_HARDCORE,
  getSkillProgressionMeta,
  isSkillUnlockedByPower,
  getSkillMasteryInfo,
  getSkillEffectiveStats,
  canUpgradeSkillLevel,
  buildCompactSkillTooltip,
  getSkillBookOffer,
  type SkillLevel,
  type SkillLevelRequirement,
  type SkillMasteryTier,
  type SkillPlanetId,
  type SkillProgressionDef,
  type SkillMasteryInfo,
  type SkillEffectiveStats,
  type UpgradeCheckResult,
  type CompactSkillTooltip,
  type SkillBookOffer,
} from './skillProgression';

export {
  MENTOR_TREE_CONFIG,
  MENTOR_BRANCHES,
  MENTOR_BRANCH_BY_ID,
  MENTOR_NODE_BY_ID,
  createEmptyMentorState,
  getNodeRank,
  getBranchSpentPoints,
  getTotalSpentPoints,
  canInvestMentorNode,
  canRemoveMentorNode,
  computeMentorBonuses,
  type MentorBranchId,
  type MentorTierReq,
  type MentorNodeCol,
  type MentorKeystoneId,
  type MentorNodeEffectPerRank,
  type MentorNode,
  type MentorBranch,
  type MentorTreeState,
  type MentorTotalBonuses,
} from './mentorTreeData';

export {
  NPC_PROFILES,
  pickNpcTalkLine,
  type PlayableRace,
  type NpcQuestState,
  type NpcActionId,
  type NpcAction,
  type NpcQuestLines,
  type NpcDialogueProfile,
  type NpcTalkContext,
  type NpcTalkResult,
} from './npcDialogues';

export const RACES: Record<RaceId, RaceInfo> = {
  saiyan: {
    id: 'saiyan',
    name: 'SAIYAN',
    title: 'Xayda',
    bodyColor: 0xf49d37,
    accentColor: 0x1d4ed8,
    hairColor: 0x18181b,
    auraColor: 0xfbbf24,
    transformAuraColor: 0xfde047,
    hasTail: true,
    bonusDesc: 'HP & Sức đánh/Chí mạng bùng nổ, SSJ & Biến Khỉ mạnh khi kéo dài giao tranh.',
  },
  frieza: {
    id: 'frieza',
    name: 'FRIEZA',
    title: 'Băng Giá',
    bodyColor: 0xf8fafc,
    accentColor: 0x7e22ce,
    hairColor: 0x7e22ce,
    auraColor: 0xa855f7,
    transformAuraColor: 0xf59e0b,
    hasTail: true,
    bonusDesc: 'KI & hồi KI cao nhất, hồi chiêu ngắn, xuyên giáp tầm xa & Golden Frieza cơ động.',
  },
  namek: {
    id: 'namek',
    name: 'NAMEK',
    title: 'Namếc',
    bodyColor: 0x4ade80,
    accentColor: 0x7c3aed,
    hairColor: 0x16a34a,
    auraColor: 0x34d399,
    transformAuraColor: 0xf97316,
    hasTail: false,
    bonusDesc: 'Bền bỉ & hồi phục số 1, giảm sát thương cao, khống chế vùng & tối ưu đệ tử.',
  },
  earth: {
    id: 'earth',
    name: 'TRÁI ĐẤT',
    title: 'Nhân Loại',
    bodyColor: 0x6d28d9,
    accentColor: 0xdc2626,
    hairColor: 0x18181b,
    auraColor: 0xa855f7,
    transformAuraColor: 0xc084fc,
    hasTail: false,
    bonusDesc: 'Khống chế đa dạng (Choáng/Ngủ/Dịch chuyển), Kamejoko nhịp nhanh & Kênh Khi AoE đỉnh.',
  },
};

/** Bộ trang bị Tân Thủ + Bông tai Porata C1 dành cho tài khoản test */
export const STARTER_GEAR_IDS: string[] = ['tt_armor', 'tt_pants', 'tt_gloves', 'tt_boots', 'tt_radar', 'potara_c1'];

/** Tạo bản đồ trang bị Tân Thủ (armor / pants / gloves / boots / radar + potara) từ catalog */
export function buildStarterEquipped(): EquippedMap {
  const out: EquippedMap = {};
  for (const id of STARTER_GEAR_IDS) {
    const entry = NRO_EQUIPMENT_CATALOG.find((g) => g.id === id);
    if (!entry) continue;
    const item = makeEquippedItemFromCatalog(entry);
    out[entry.slot as EquipSlot] = item;
  }
  return out;
}

/** @deprecated Đồ khởi đầu kiểu cũ đã thay bằng bộ Tân Thủ trong EQUIPMENT_CATALOG */
export const INITIAL_EQUIPMENT: EquipmentItem[] = [];

/** Tài khoản test: nếu chưa có bất kỳ trang bị nào (cả đang mặc lẫn trong túi) thì tặng bộ Tân Thủ + Porata C1 */
export function ensureStarterGear(state: GameState): boolean {
  const hasEquipped = state.equipped && Object.values(state.equipped).some(Boolean);
  const hasGearInBag = state.bag && state.bag.some((b) => b.category === 'gear');
  if (hasEquipped || hasGearInBag) return false;
  state.equipped = buildStarterEquipped();
  return true;
}

export const INITIAL_BAG: BagItem[] = [
  { id: 'hp_pot', name: 'Thuốc hồi máu lớn', category: 'consumable', count: 93, rarity: 'uncommon', icon: '🧪', desc: 'Hồi ngay 50% HP tối đa (phím 4).' },
  { id: 'senzu', name: 'Đậu Thần', category: 'consumable', count: 5, rarity: 'legend', icon: '🌿', desc: 'Hồi đầy 100% HP & Ki tức thì (phím 0).' },
  { id: 'ki_pot', name: 'Bình tinh khí', category: 'consumable', count: 40, rarity: 'uncommon', icon: '💧', desc: 'Hồi nhanh 60% Ki.' },
  { id: 'db4', name: 'Sūshinchū · Ngọc Rồng 4 sao', category: 'material', count: 1, rarity: 'legend', icon: '🟠', desc: 'Báu vật gắn liền với tuổi thơ Goku.' },
  { id: 'gem_stun', name: 'Ngọc Choáng SS1', category: 'material', count: 6, rarity: 'epic', icon: '💎', desc: 'Khảm vào găng tay tăng tỉ lệ choáng.' },
  { id: 'shard_forge', name: 'Mảnh rèn tuyệt phẩm', category: 'material', count: 48, rarity: 'rare', icon: '🔩', desc: 'Dùng nâng cấp trang bị tại Lò rèn.' },
  { id: 'shard_pet', name: 'Mảnh đệ tử', category: 'material', count: 50, rarity: 'epic', icon: '🧩', desc: 'Đổi gói mảnh hồn đệ Hiếm (200) / Sử thi (600).' },
  { id: 'egg_normal', name: 'Trứng Đệ Tử Thường', category: 'consumable', count: 1, rarity: 'rare', icon: '🥚', desc: 'Nở ngẫu nhiên 1 trong 4 hành tinh: Đệ tử Xayda, Namek, Trái Đất hoặc Frieza (Hiếm / Sử thi).' },
  { id: 'egg_mythic', name: 'Trứng Đệ Tử Xịn', category: 'consumable', count: 1, rarity: 'legend', icon: '🌟', desc: 'Nở ngẫu nhiên 1 trong 3 Đệ tử Thần Thoại: Mabư Jin, Broly hoặc Super Buu.' },
  { id: 'disciple_skill_scroll', name: 'Sách Đổi Chiêu Đệ', category: 'consumable', count: 3, rarity: 'epic', icon: '📜', desc: 'Dùng để đổi ngẫu nhiên chiêu trong Ô chiêu đã mở của Đệ tử (cùng pool 4 hành tinh).' },
];

export const INITIAL_SKILLS: SkillDef[] = [
  {
    id: 'galick_punch', name: 'Đấm Galick', category: 'melee', icon: '👊', kiCost: 5, cooldown: 0.38, mastery: 5, maxMastery: 5,
    level: 1, maxLevel: 7, castType: 'Cận chiến', rangeLabel: 'Cận chiến · 4.8m (kết liễu 5.6m)', damageLabel: '130% Sức đánh (Lv1→7: 130%→190%)', hotkey: '1',
    desc: 'Đòn cận chiến nhịp nhanh của Xayda (130% Sức đánh, tăng dần theo cấp). Đòn thứ 3 vươn xa hơn và chắc chắn Chí Mạng; khi hóa Khỉ Đột kèm chấn động mặt đất.',
    color: '#f97316', unlocked: true, powerMult: 1.3,
  },
  {
    id: 'atomic', name: 'Atomic', category: 'ki', icon: '🟣', kiCost: 24, cooldown: 1.45, mastery: 5, maxMastery: 5,
    level: 2, maxLevel: 7, castType: 'Định hướng (Giữ ngắm)', rangeLabel: 'Chưởng cầu · 28m', damageLabel: '265% Sức đánh (Lv1→7: 265%→365%)', hotkey: '2',
    desc: 'Cầu khí nguyên tử bay thẳng theo hướng ngắm, gây 265% Sức đánh. Khi đang Biến khỉ, mọi phát Atomic đều chắc chắn Chí Mạng.',
    color: '#c084fc', unlocked: true, powerMult: 2.65,
  },
  {
    id: 'regen_energy', name: 'Tái tạo năng lượng', category: 'support', icon: '💚', kiCost: 0, cooldown: 10.5, mastery: 5, maxMastery: 5,
    level: 3, maxLevel: 7, castType: 'Hồi phục / Hỗ trợ', rangeLabel: 'Bản thân', damageLabel: '+15% HP/s · +25% KI/s (3s) · 3 đòn Chí Mạng', hotkey: '3',
    desc: 'Tái tạo HP và KI trong 3 giây không tốn KI; 3 đòn kế tiếp chắc chắn Chí Mạng.',
    color: '#4ade80', unlocked: true,
  },
  {
    id: 'giant_ape', name: 'Biến khỉ', category: 'transform', icon: '🦍', kiCost: 45, cooldown: 28, mastery: 5, maxMastery: 5,
    level: 4, maxLevel: 7, castType: 'Biến hình / Cường hóa', rangeLabel: 'Bản thân', damageLabel: '+75% HP tối đa · +75% Sát thương · Chưởng luôn Chí Mạng (18s)', hotkey: '4',
    desc: 'Hóa Đại Khỉ Đột 18 giây, tăng mạnh HP tối đa và sát thương; đổi lại tốn KI nhanh và dễ bị bắt góc nếu thiếu khiên.',
    color: '#b45309', unlocked: true, transformTier: 1,
  },
  {
    id: 'self_destruct', name: 'Tự phát nổ', category: 'ki', icon: '💥', kiCost: 58, cooldown: 34, mastery: 4, maxMastery: 5,
    level: 5, maxLevel: 7, castType: 'Diện rộng quanh người', rangeLabel: 'Quanh người · 10.5m', damageLabel: '360% HP hiến tế + 440% Khí công · Hố dung nham 9s', hotkey: '5',
    desc: 'Hy sinh HP hiện tại (giữ 1 HP) để kích nổ diện rộng kèm hố dung nham 9 giây, tối ưu dứt điểm Boss/PK.',
    color: '#ef4444', unlocked: true, powerMult: 6.2,
  },
  {
    id: 'energy_shield', name: 'Khiên năng lượng', category: 'support', icon: '🛡️', kiCost: 30, cooldown: 14.5, mastery: 5, maxMastery: 5,
    level: 4, maxLevel: 7, castType: 'Hồi phục / Hỗ trợ', rangeLabel: 'Bản thân', damageLabel: 'Miễn nhiễm 100% sát thương (4.5s)', hotkey: '6',
    desc: 'Tạo màng khí bảo vệ 4.5 giây, chặn toàn bộ sát thương nhận vào.',
    color: '#38bdf8', unlocked: true,
  },
  {
    id: 'energy_bind', name: 'Trói', category: 'support', icon: '⛓️', kiCost: 28, cooldown: 12.5, mastery: 5, maxMastery: 5,
    level: 5, maxLevel: 7, castType: 'Định hướng (Giữ ngắm)', rangeLabel: 'Tia vàng · 16m', damageLabel: 'Trói cứng 4.0s', hotkey: '7',
    desc: 'Khóa mục tiêu đầu tiên trúng tia trong 4.0 giây để mở combo chưởng.',
    color: '#facc15', unlocked: true,
  },
  {
    id: 'whistle_buff', name: 'Huýt sáo', category: 'support', icon: '🎵', kiCost: 24, cooldown: 22, mastery: 5, maxMastery: 5,
    level: 3, maxLevel: 7, castType: 'Hồi phục / Hỗ trợ', rangeLabel: 'Bản thân & đệ tử', damageLabel: '+35% HP tối đa (20s)', hotkey: '8',
    desc: 'Tăng +35% HP tối đa cho bản thân và đệ tử trong 20 giây.',
    color: '#22d3ee', unlocked: true,
  },
  {
    id: 'cadic_barrage', name: 'Cadic Liên Hoàn Chưởng', category: 'ki', icon: '⚡', kiCost: 32, cooldown: 3, mastery: 5, maxMastery: 5,
    level: 6, maxLevel: 7, castType: 'Định hướng (Giữ ngắm)', rangeLabel: 'Định hướng · 6 cầu bám mục tiêu', damageLabel: '6 × 54% Sức đánh (tổng ~325%)', hotkey: '9',
    desc: 'Phóng 6 cầu năng lượng liên tiếp theo hướng ngắm; hóa Khỉ Đột sẽ tăng tỉ lệ nổ Chí Mạng.',
    color: '#facc15', unlocked: true, powerMult: 3.25,
  },
  {
    id: 'fly', name: 'Bay bằng Ki', category: 'support', icon: '🕊️', kiCost: 0, cooldown: 0.2, mastery: 5, maxMastery: 5,
    level: 1, maxLevel: 7, castType: 'Di chuyển / Hỗ trợ', rangeLabel: 'Bản thân', damageLabel: 'Bay tự do 8 hướng', hotkey: 'F',
    desc: 'Bật/tắt bay bằng KI không tiêu hao năng lượng duy trì.',
    color: '#22c55e', unlocked: true,
  },
  {
    id: 'ssj_gold', name: 'Super Saiyan (C)', category: 'transform', icon: '🔥', kiCost: 48, cooldown: 2.5, mastery: 4, maxMastery: 5,
    level: 7, maxLevel: 7, castType: 'Biến hình / Cường hóa', rangeLabel: 'Bản thân', damageLabel: '+58% Sát thương · +18% Tốc độ', hotkey: 'C',
    desc: 'Biến hình Super Saiyan cân bằng tốc độ và sát thương; chuyển đổi linh hoạt giữa farm và PvP.',
    color: '#fbbf24', unlocked: false, transformTier: 2,
  },
];

export const NAMEK_SKILLS: SkillDef[] = [
  {
    id: 'demon_punch', name: 'Đấm Demon', category: 'melee', icon: '👊', kiCost: 4, cooldown: 0.35, mastery: 5, maxMastery: 5,
    level: 1, maxLevel: 7, castType: 'Cận chiến', rangeLabel: 'Cận chiến · 4.8m', damageLabel: '115% Sức đánh (kết liễu Chí Mạng)', hotkey: '1',
    desc: 'Đòn cận chiến nhịp gọn của Namek, giữ combo ổn định và hỗ trợ hồi nhịp triệu hồi.',
    color: '#22c55e', unlocked: true, powerMult: 1.15,
  },
  {
    id: 'masenko', name: 'Masenko', category: 'ki', icon: '⚡', kiCost: 23, cooldown: 1.45, mastery: 5, maxMastery: 5,
    level: 2, maxLevel: 7, castType: 'Định hướng (Giữ ngắm)', rangeLabel: 'Chưởng cầu · 27m', damageLabel: '250% Sức đánh', hotkey: '2',
    desc: 'Chưởng vàng ổn định tầm xa, cấu rỉa an toàn trước khi mở giao tranh lớn.',
    color: '#facc15', unlocked: true, powerMult: 2.5,
  },
  {
    id: 'heal_namek', name: 'Trị thương', category: 'support', icon: '💚', kiCost: 22, cooldown: 9.5, mastery: 5, maxMastery: 5,
    level: 3, maxLevel: 7, castType: 'Hồi phục / Hỗ trợ', rangeLabel: 'Bản thân, đệ tử & triệu hồi', damageLabel: '+42% HP bản thân · +50% HP đệ tử', hotkey: '3',
    desc: 'Hồi phục trực tiếp cho bản thân, đệ tử và toàn bộ triệu hồi đang hoạt động.',
    color: '#4ade80', unlocked: true,
  },
  {
    id: 'demon_egg', name: 'Demon Egg', category: 'support', icon: '🥚', kiCost: 36, cooldown: 20, mastery: 5, maxMastery: 5,
    level: 4, maxLevel: 7, castType: 'Triệu hồi', rangeLabel: 'Triệu hồi · 1.6m', damageLabel: 'Tambourine · 65% HP · 30s', hotkey: '4',
    desc: 'Triệu hồi Tambourine cận chiến tốc độ cao quấy rối mục tiêu.',
    color: '#84cc16', unlocked: true,
  },
  {
    id: 'giant_namek', name: 'Giant Namek', category: 'transform', icon: '🟢', kiCost: 44, cooldown: 28, mastery: 5, maxMastery: 5,
    level: 5, maxLevel: 7, castType: 'Biến hình / Cường hóa', rangeLabel: 'Bản thân', damageLabel: '+75% HP · +50% KI · +65% Sát thương (18s)', hotkey: '5',
    desc: 'Phóng đại thể trạng chống chịu cực mạnh, giữ nhịp Boss và bảo kê đồng đội.',
    color: '#16a34a', unlocked: true, transformTier: 1,
  },
  {
    id: 'multi_form', name: 'Multi-form', category: 'support', icon: '👥', kiCost: 35, cooldown: 23, mastery: 5, maxMastery: 5,
    level: 5, maxLevel: 7, castType: 'Triệu hồi', rangeLabel: 'Bản thân · 18m', damageLabel: '2 phân thân · 75% Sức đánh · 30s', hotkey: '6',
    desc: 'Tách 2 phân thân tự săn mục tiêu, tăng DPS tổng và chia lửa trong PvE/PvP.',
    color: '#38bdf8', unlocked: true,
  },
  {
    id: 'combo_flurry', name: 'Liên hoàn', category: 'melee', icon: '💥', kiCost: 25, cooldown: 0.55, mastery: 5, maxMastery: 5,
    level: 4, maxLevel: 7, castType: 'Cận chiến', rangeLabel: 'Quạt · 4.4m', damageLabel: '3 đòn · tổng ~300% Sức đánh', hotkey: '7',
    desc: 'Chuỗi đòn quạt dồn dập hiệu quả cho lối xây dựng Sức Đánh.',
    color: '#f97316', unlocked: true, powerMult: 3,
  },
  {
    id: 'chocolate_beam', name: 'Sô cô la', category: 'support', icon: '🍫', kiCost: 30, cooldown: 15, mastery: 5, maxMastery: 5,
    level: 5, maxLevel: 7, castType: 'Định hướng (Giữ ngắm)', rangeLabel: 'Tia phép · 16m', damageLabel: 'Biến kẹo vô hại 3.8s', hotkey: '8',
    desc: 'Vô hiệu hóa mục tiêu đầu tiên trúng tia trong 3.8 giây (giảm thời lượng trên Boss).',
    color: '#a16207', unlocked: true,
  },
  {
    id: 'dragon_egg', name: 'Dragon Egg', category: 'support', icon: '🐉', kiCost: 40, cooldown: 22, mastery: 5, maxMastery: 5,
    level: 6, maxLevel: 7, castType: 'Triệu hồi', rangeLabel: 'Triệu hồi · 1.8m', damageLabel: 'Cymbal · 85% HP · bắn sét 7.5m', hotkey: '9',
    desc: 'Triệu hồi Cymbal hỗ trợ hỏa lực tầm trung liên tục trong 30 giây.',
    color: '#14b8a6', unlocked: true,
  },
  {
    id: 'mafuba', name: 'Ma Phong Ba', category: 'ki', icon: '🏺', kiCost: 68, cooldown: 32, mastery: 5, maxMastery: 5,
    level: 7, maxLevel: 7, castType: 'Chọn vùng AoE (Giữ)', rangeLabel: 'Tầm 12m · Hút 9m', damageLabel: '590% Sức đánh · Phong ấn 2.0s', hotkey: 'Y',
    desc: 'Hút gom và phong ấn mục tiêu diện rộng, gây sát thương chí mạng lớn.',
    color: '#10b981', unlocked: true, powerMult: 5.9,
  },
  {
    id: 'fly', name: 'Bay bằng Ki', category: 'support', icon: '🕊️', kiCost: 0, cooldown: 0.2, mastery: 5, maxMastery: 5,
    level: 1, maxLevel: 7, castType: 'Di chuyển / Hỗ trợ', rangeLabel: 'Bản thân', damageLabel: 'Bay tự do 8 hướng', hotkey: 'F',
    desc: 'Bùng khí công dưới chân để lơ lửng và bay tự do theo 8 hướng giữa bản đồ mở. Bật hoặc tắt bằng phím F, không tốn KI khi bay. Lưu ý: khi đang bay sẽ không thể tung chiêu tấn công, hãy hạ cánh trước khi giao chiến. Ngoài ra có thể gọi Cân Đẩu Vân bằng phím N để di chuyển nhanh trên không.',
    color: '#22c55e', unlocked: true,
  },
];

export const EARTH_SKILLS: SkillDef[] = [
  {
    id: 'earth_dragon_punch', name: 'Đấm Dragon', category: 'melee', icon: '👊', kiCost: 4, cooldown: 0.35, mastery: 5, maxMastery: 5,
    level: 1, maxLevel: 7, castType: 'Cận chiến', rangeLabel: 'Cận chiến · 4.8m', damageLabel: '118% Sức đánh', hotkey: '1',
    desc: 'Đòn cận chiến nhanh để nối nhịp giữa các chiêu khống chế và chưởng.',
    color: '#f97316', unlocked: true, powerMult: 1.18,
  },
  {
    id: 'earth_kame', name: 'Kamejoko', category: 'ki', icon: '🌊', kiCost: 23, cooldown: 1.65, mastery: 5, maxMastery: 5,
    level: 2, maxLevel: 7, castType: 'Định hướng (Giữ ngắm)', rangeLabel: 'Luồng chưởng · 28m', damageLabel: '295% Sức đánh', hotkey: '2',
    desc: 'Chưởng chủ lực hồi nhanh, dễ dồn sát thương sau khống chế.',
    color: '#38bdf8', unlocked: true, powerMult: 2.95,
  },
  {
    id: 'earth_solar_flare', name: 'Thái Dương Hạ San', category: 'ki', icon: '☀️', kiCost: 28, cooldown: 15, mastery: 5, maxMastery: 5,
    level: 3, maxLevel: 7, castType: 'Diện rộng quanh người', rangeLabel: 'Quanh người · 8.5m', damageLabel: 'Choáng & mù 3.0s', hotkey: '3',
    desc: 'Làm choáng và mù diện rộng quanh người, mở combo hoặc thoát hiểm.',
    color: '#fde047', unlocked: true,
  },
  {
    id: 'earth_kaioken', name: 'Kaioken', category: 'support', icon: '🔥', kiCost: 28, cooldown: 18, mastery: 5, maxMastery: 5,
    level: 4, maxLevel: 7, castType: 'Biến hình / Cường hóa', rangeLabel: 'Bản thân', damageLabel: '+60% Sát thương (12s) · Tốn 12% HP hiện tại', hotkey: '4',
    desc: 'Đốt nhẹ HP để bùng sát thương dồn combo trong 12 giây.',
    color: '#ef4444', unlocked: true,
  },
  {
    id: 'earth_spirit_bomb', name: 'Quả Cầu Kênh Khi', category: 'ki', icon: '🔵', kiCost: 55, cooldown: 24, mastery: 5, maxMastery: 5,
    level: 5, maxLevel: 7, castType: 'Chọn vùng AoE (Giữ)', rangeLabel: 'Tầm 18m · Nổ 8m', damageLabel: '510% Sức đánh AoE', hotkey: '5',
    desc: 'Cầu năng lượng diện rộng lớn nhất game khi tụ lực đúng vị trí.',
    color: '#2563eb', unlocked: true, powerMult: 5.1,
  },
  {
    id: 'earth_shield', name: 'Khiên Năng Lượng', category: 'support', icon: '🛡️', kiCost: 30, cooldown: 16, mastery: 5, maxMastery: 5,
    level: 4, maxLevel: 7, castType: 'Hồi phục / Hỗ trợ', rangeLabel: 'Bản thân', damageLabel: 'Chặn 100% sát thương (5.0s)', hotkey: '6',
    desc: 'Bảo vệ an toàn trong lúc tụ chiêu lớn hoặc né đòn Boss.',
    color: '#38bdf8', unlocked: true,
  },
  {
    id: 'earth_teleport', name: 'Dịch Chuyển Tức Thời', category: 'ki', icon: '💫', kiCost: 22, cooldown: 9.5, mastery: 5, maxMastery: 5,
    level: 5, maxLevel: 7, castType: 'Chọn mục tiêu (Giữ)', rangeLabel: '18m · Sau lưng mục tiêu', damageLabel: '145% Sức đánh · Choáng 1.1s', hotkey: '7',
    desc: 'Áp sát sau lưng mục tiêu kèm choáng ngắn để bắt bài PvP.',
    color: '#a855f7', unlocked: true, powerMult: 1.45,
  },
  {
    id: 'earth_hypnosis', name: 'Thôi Miên', category: 'support', icon: '😵‍💫', kiCost: 26, cooldown: 16, mastery: 5, maxMastery: 5,
    level: 5, maxLevel: 7, castType: 'Định hướng (Giữ ngắm)', rangeLabel: 'Sóng · 17m', damageLabel: 'Ru ngủ bất động 4.2s', hotkey: '8',
    desc: 'Khống chế đơn mục tiêu dài để câu thời gian hồi chiêu.',
    color: '#c084fc', unlocked: true,
  },
  {
    id: 'earth_super_kame', name: 'Super Kamejoko', category: 'ki', icon: '⚡', kiCost: 64, cooldown: 28, mastery: 5, maxMastery: 5,
    level: 7, maxLevel: 7, castType: 'Định hướng (Giữ ngắm)', rangeLabel: 'Luồng xuyên · 26m', damageLabel: '595% Sức đánh · Xuyên mục tiêu', hotkey: '9',
    desc: 'Luồng chưởng xuyên phá tối thượng của Trái Đất.',
    color: '#7dd3fc', unlocked: true, powerMult: 5.95,
  },
];

export const FRIEZA_SKILLS: SkillDef[] = [
  {
    id: 'frieza_tail_strike', name: 'Quật Đuôi', category: 'melee', icon: '👊', kiCost: 4, cooldown: 0.34, mastery: 5, maxMastery: 5,
    level: 1, maxLevel: 7, castType: 'Cận chiến', rangeLabel: 'Cận chiến · 4.8m', damageLabel: '118% Sức đánh', hotkey: '1',
    desc: 'Quật đuôi tốc độ cao giữ cự ly và bồi đòn kết liễu.',
    color: '#a855f7', unlocked: true, powerMult: 1.18,
  },
  {
    id: 'frieza_death_beam', name: 'Death Beam', category: 'ki', icon: '💜', kiCost: 20, cooldown: 1.35, mastery: 5, maxMastery: 5,
    level: 2, maxLevel: 7, castType: 'Định hướng (Giữ ngắm)', rangeLabel: 'Tia xuyên · 24m', damageLabel: '275% Sức đánh', hotkey: '2',
    desc: 'Tia xuyên giáp đơn mục tiêu nhịp ngắn, tối ưu cấu rỉa Boss/PK.',
    color: '#d946ef', unlocked: true, powerMult: 2.75,
  },
  {
    id: 'frieza_death_saucer', name: 'Đĩa Tử Thần', category: 'ki', icon: '💿', kiCost: 26, cooldown: 4.2, mastery: 5, maxMastery: 5,
    level: 3, maxLevel: 7, castType: 'Định hướng (Giữ ngắm)', rangeLabel: '2 đĩa song song · ~30m', damageLabel: '230% Sức đánh/đĩa · Xuyên 6 mục tiêu', hotkey: '3',
    desc: 'Đĩa năng lượng cắt xuyên hàng quái, mạnh khi farm bãi thẳng hàng.',
    color: '#c084fc', unlocked: true, powerMult: 2.3,
  },
  {
    id: 'frieza_golden', name: 'Golden Frieza', category: 'transform', icon: '🌟', kiCost: 40, cooldown: 26, mastery: 5, maxMastery: 5,
    level: 5, maxLevel: 7, castType: 'Biến hình / Cường hóa', rangeLabel: 'Bản thân', damageLabel: '+72% Sát thương · +25% Tốc độ (18s)', hotkey: '4',
    desc: 'Bùng nổ Khí công và tốc độ di chuyển để giữ khoảng cách thả diều.',
    color: '#facc15', unlocked: true, transformTier: 2,
  },
  {
    id: 'frieza_death_ball', name: 'Death Ball', category: 'ki', icon: '🟣', kiCost: 46, cooldown: 19.5, mastery: 5, maxMastery: 5,
    level: 4, maxLevel: 7, castType: 'Chọn vùng AoE (Giữ)', rangeLabel: 'Tầm 16m · Nổ 7.5m', damageLabel: '450% Sức đánh AoE', hotkey: '5',
    desc: 'Cầu hủy diệt tầm trung dọn quái và ép góc nhanh.',
    color: '#7c3aed', unlocked: true, powerMult: 4.5,
  },
  {
    id: 'frieza_shield', name: 'Khiên Năng Lượng', category: 'support', icon: '🛡️', kiCost: 30, cooldown: 15.5, mastery: 5, maxMastery: 5,
    level: 4, maxLevel: 7, castType: 'Hồi phục / Hỗ trợ', rangeLabel: 'Bản thân', damageLabel: 'Chặn 100% sát thương (5.0s)', hotkey: '6',
    desc: 'Khiên phòng thủ giúp Frieza trụ vững khi bị áp sát.',
    color: '#38bdf8', unlocked: true,
  },
  {
    id: 'frieza_telekinesis', name: 'Niệm Lực Bóp Nghẹt', category: 'support', icon: '🌀', kiCost: 25, cooldown: 14.5, mastery: 5, maxMastery: 5,
    level: 5, maxLevel: 7, castType: 'Chọn mục tiêu (Giữ)', rangeLabel: '18m · Khóa mục tiêu', damageLabel: 'Khóa 3.6s · 8 đợt × 32% Sức đánh', hotkey: '7',
    desc: 'Nhấc bổng cách ly mục tiêu kèm sát thương duy trì.',
    color: '#e879f9', unlocked: true,
  },
  {
    id: 'frieza_nova_strike', name: 'Nova Strike', category: 'ki', icon: '☄️', kiCost: 24, cooldown: 7.5, mastery: 5, maxMastery: 5,
    level: 5, maxLevel: 7, castType: 'Định hướng (Giữ ngắm)', rangeLabel: 'Lướt 14m · Rộng 2.7m', damageLabel: '315% Sức đánh · Hất tung 0.85s', hotkey: '8',
    desc: 'Lướt xuyên phá vừa gây sát thương vừa tái định vị.',
    color: '#f472b6', unlocked: true, powerMult: 3.15,
  },
  {
    id: 'frieza_supernova', name: 'Supernova', category: 'ki', icon: '💥', kiCost: 66, cooldown: 29, mastery: 5, maxMastery: 5,
    level: 7, maxLevel: 7, castType: 'Chọn vùng AoE (Giữ)', rangeLabel: 'Tầm 18m · Nổ 10m', damageLabel: '610% Sức đánh · Hố dung nham 14s', hotkey: '9',
    desc: 'Tuyệt kỹ diện rộng tối thượng của Frieza, kết hợp cấu rỉa vùng.',
    color: '#fb7185', unlocked: true, powerMult: 6.1,
  },
];

export function getSkillsForRace(race: RaceId): SkillDef[] {
  const list = race === 'namek' ? NAMEK_SKILLS : race === 'earth' ? EARTH_SKILLS : race === 'frieza' ? FRIEZA_SKILLS : INITIAL_SKILLS;
  return list.map((s) => {
    const meta = getSkillProgressionMeta(s.id);
    return {
      ...s,
      level: 1,
      masteryExp: 0,
      unlocked: meta.unlockPower <= 0,
    };
  });
}

export const INITIAL_DISCIPLES: DiscipleDef[] = [
  // Thường (10)
  { id: 'krillin', name: 'Krillin', race: 'Trái Đất', role: 'Tấn công', rarity: 'common', shards: 20, shardsRequired: 20, skillName: 'Kienzan · bậc 1/5', passiveName: 'Nội tại · Tụ khí', color: '#f97316', unlocked: true },
  { id: 'goten', name: 'Goten', race: 'Saiyan lai', role: 'Khí công', rarity: 'common', shards: 3, shardsRequired: 20, skillName: 'Kamehameha', passiveName: 'Nhanh nhẹn', color: '#ef4444', unlocked: false },
  { id: 'trunks_kid', name: 'Trunks nhí', race: 'Saiyan lai', role: 'Tốc đánh', rarity: 'common', shards: 5, shardsRequired: 20, skillName: 'Finish Buster', passiveName: 'Chí mạng', color: '#a855f7', unlocked: false },
  { id: 'videl', name: 'Videl', race: 'Trái Đất', role: 'Cân bằng', rarity: 'common', shards: 4, shardsRequired: 20, skillName: 'Combo đá xoay', passiveName: 'Hồi Ki', color: '#ec4899', unlocked: false },
  { id: 'yamcha', name: 'Yamcha', race: 'Trái Đất', role: 'Tấn công', rarity: 'common', shards: 7, shardsRequired: 20, skillName: 'Lang Nha Phong', passiveName: 'Né tránh', color: '#f59e0b', unlocked: false },
  { id: 'tien', name: 'Thiên Tân Phạn', race: 'Trái Đất', role: 'Khí công', rarity: 'common', shards: 2, shardsRequired: 20, skillName: 'Kikoho', passiveName: 'Xuyên giáp', color: '#22c55e', unlocked: false },
  { id: 'roshi', name: 'Quy Lão', race: 'Trái Đất', role: 'Hỗ trợ', rarity: 'common', shards: 6, shardsRequired: 20, skillName: 'Ma Phong Ba', passiveName: 'Tăng phòng thủ', color: '#64748b', unlocked: false },
  { id: 'a19', name: 'Android 19', race: 'Người máy', role: 'Chống chịu', rarity: 'common', shards: 1, shardsRequired: 20, skillName: 'Hấp thụ Ki', passiveName: 'Giáp sắt', color: '#cbd5e1', unlocked: false },
  { id: 'gero', name: 'Dr. Gero', race: 'Người máy', role: 'Hút Ki', rarity: 'common', shards: 2, shardsRequired: 20, skillName: 'Tia mắt đỏ', passiveName: 'Hút năng lượng', color: '#94a3b8', unlocked: false },
  { id: 'tao', name: 'Tao Pai Pai', race: 'Trái Đất', role: 'Sát thủ', rarity: 'common', shards: 4, shardsRequired: 20, skillName: 'Dodonpa', passiveName: 'Chí mạng', color: '#e11d48', unlocked: false },
  // Hiếm (7)
  { id: 'gohan', name: 'Gohan', race: 'Saiyan lai', role: 'Bùng nổ', rarity: 'rare', shards: 14, shardsRequired: 40, skillName: 'Masenko', passiveName: 'Nộ khí', color: '#6366f1', unlocked: false },
  { id: 'piccolo', name: 'Piccolo', race: 'Namek', role: 'Hỗ trợ', rarity: 'rare', shards: 11, shardsRequired: 40, skillName: 'Ma Quán Quang Sát', passiveName: 'Tái tạo', color: '#22c55e', unlocked: false },
  { id: 'uub', name: 'Uub', race: 'Trái Đất', role: 'Cận chiến', rarity: 'rare', shards: 6, shardsRequired: 40, skillName: 'Sóng chưởng thuần', passiveName: 'Bền bỉ', color: '#06b6d4', unlocked: false },
  { id: 'a16', name: 'Android 16', race: 'Người máy', role: 'Đỡ đòn', rarity: 'rare', shards: 8, shardsRequired: 40, skillName: 'Hell Flash', passiveName: 'Khiên thép', color: '#16a34a', unlocked: false },
  { id: 'a17', name: 'Android 17', race: 'Người máy', role: 'Bền bỉ', rarity: 'rare', shards: 10, shardsRequired: 40, skillName: 'Barrier Shot', passiveName: 'Ki vô hạn', color: '#0ea5e9', unlocked: false },
  { id: 'a18', name: 'Android 18', race: 'Người máy', role: 'Khí công', rarity: 'rare', shards: 9, shardsRequired: 40, skillName: 'Power Blitz', passiveName: 'Hồi chiêu', color: '#38bdf8', unlocked: false },
  { id: 'cell_jr', name: 'Cell Jr.', race: 'Sinh học', role: 'Phá giáp', rarity: 'rare', shards: 5, shardsRequired: 40, skillName: 'Mini Kamehameha', passiveName: 'Tốc độ', color: '#3b82f6', unlocked: false },
  // Sử thi (6)
  { id: 'goku', name: 'Goku', race: 'Saiyan', role: 'Chủ lực', rarity: 'epic', shards: 18, shardsRequired: 70, skillName: 'Siêu Kamehameha', passiveName: 'Tinh thần Saiyan', color: '#f97316', unlocked: false },
  { id: 'vegeta', name: 'Vegeta', race: 'Saiyan', role: 'Sát thương', rarity: 'epic', shards: 15, shardsRequired: 70, skillName: 'Final Flash', passiveName: 'Kiêu hãnh Saiyan', color: '#2563eb', unlocked: false },
  { id: 'trunks_future', name: 'Trunks tương lai', race: 'Saiyan lai', role: 'Kiếm khí', rarity: 'epic', shards: 9, shardsRequired: 70, skillName: 'Burning Attack', passiveName: 'Xuyên thủ', color: '#8b5cf6', unlocked: false },
  { id: 'gotenks', name: 'Gotenks', race: 'Hợp thể', role: 'Diện rộng', rarity: 'epic', shards: 12, shardsRequired: 70, skillName: 'Ghost Kamikaze', passiveName: 'Hào hứng', color: '#facc15', unlocked: false },
  { id: 'cell', name: 'Cell hoàn hảo', race: 'Sinh học', role: 'Toàn diện', rarity: 'epic', shards: 7, shardsRequired: 70, skillName: 'Solar Kamehameha', passiveName: 'Tái sinh tế bào', color: '#10b981', unlocked: false },
  { id: 'frieza_d', name: 'Frieza', race: 'Băng Giá', role: 'Khí công', rarity: 'epic', shards: 22, shardsRequired: 70, skillName: 'Death Ball', passiveName: 'Bá chủ vũ trụ', color: '#a855f7', unlocked: false },
  // Huyền thoại (3)
  { id: 'broly', name: 'Broly', race: 'Saiyan Huyền Thoại', role: 'Hủy diệt', rarity: 'legend', shards: 12, shardsRequired: 100, skillName: 'Omega Blaster', passiveName: 'Sức mạnh vô biên', color: '#84cc16', unlocked: false, faction: 'saiyan', origin: 'egg_mythic', sprite: 'broly', portrait: '/assets/sprites/disciples/broly/portrait.png', fusionPerk: 'broly' },
  { id: 'majin_buu', name: 'Majin Buu', race: 'Ma nhân', role: 'Hồi phục', rarity: 'legend', shards: 8, shardsRequired: 100, skillName: 'Angry Explosion', passiveName: 'Thân thể cao su', color: '#f472b6', unlocked: false },
  { id: 'kid_buu', name: 'Kid Buu', race: 'Ma nhân', role: 'Sát thương', rarity: 'legend', shards: 5, shardsRequired: 100, skillName: 'Planet Burst', passiveName: 'Cuồng nộ', color: '#ec4899', unlocked: false },
];

// =====================================================================================
// HỆ THỐNG ĐỆ TỬ NRO: TRỨNG · 4 Ô CHIÊU · HỢP THỂ · ĐIỂM HUẤN LUYỆN
// =====================================================================================

/** Mốc Sức mạnh mở khóa 4 ô chiêu của đệ tử */
export const DISCIPLE_SKILL_UNLOCK_POWERS: readonly number[] = [0, 150_000_000, 1_500_000_000, 20_000_000_000];
export const DISCIPLE_SKILL_SLOT_LABELS: readonly string[] = ['Cận chiến', 'Chưởng Ki', 'Hỗ trợ / Khống chế', 'Tối thượng'];
export const DISCIPLE_SKILL_KINDS: readonly DiscipleSkillKind[] = ['melee', 'ki', 'support', 'ultimate'];
export const DISCIPLE_PLANETS: readonly ('Xayda' | 'Namek' | 'Trái Đất' | 'Frieza')[] = ['Xayda', 'Namek', 'Trái Đất', 'Frieza'];
export const FACTION_PLANET: Record<DiscipleFaction, 'Xayda' | 'Namek' | 'Trái Đất' | 'Frieza' | null> = {
  saiyan: 'Xayda',
  namek: 'Namek',
  earth: 'Trái Đất',
  frieza: 'Frieza',
  majin: null,
};

type DiscipleSkillSeed = Omit<DiscipleSkillSlot, 'slot'>;
/** Pool chiêu theo từng loại ô — mỗi loại gồm 4 chiêu của 4 hành tinh */
export const DISCIPLE_SKILL_POOLS: Record<DiscipleSkillKind, DiscipleSkillSeed[]> = {
  melee: [
    { id: 'd_galick_punch', name: 'Đấm Galick', planet: 'Xayda', kind: 'melee', kiCost: 5, cooldown: 0.4, desc: 'Đòn đấm nhanh chuẩn Xayda, gây 130% Sức đánh.', color: '#f97316' },
    { id: 'd_demon_punch', name: 'Đấm Demon', planet: 'Namek', kind: 'melee', kiCost: 5, cooldown: 0.45, desc: 'Cú đấm nặng của tộc Namek, gây 135% Sức đánh và đẩy lùi mục tiêu.', color: '#22c55e' },
    { id: 'd_dragon_punch', name: 'Đấm Dragon', planet: 'Trái Đất', kind: 'melee', kiCost: 5, cooldown: 0.4, desc: 'Quyền pháp Trái Đất, gây 128% Sức đánh, có tỉ lệ choáng nhẹ.', color: '#38bdf8' },
    { id: 'd_tail_whip', name: 'Quất Đuôi Băng', planet: 'Frieza', kind: 'melee', kiCost: 5, cooldown: 0.42, desc: 'Quất đuôi của tộc Băng Giá, gây 132% Sức đánh theo vòng cung.', color: '#c084fc' },
  ],
  ki: [
    { id: 'd_atomic', name: 'Antomic', planet: 'Xayda', kind: 'ki', kiCost: 20, cooldown: 3.0, desc: 'Chưởng cầu nguyên tử Xayda, gây 230% Công Ki.', color: '#fb923c' },
    { id: 'd_masenko', name: 'Masenko', planet: 'Namek', kind: 'ki', kiCost: 20, cooldown: 3.2, desc: 'Chưởng Masenko của Namek, gây 220% Công Ki.', color: '#4ade80' },
    { id: 'd_kamejoko', name: 'Kamejoko', planet: 'Trái Đất', kind: 'ki', kiCost: 20, cooldown: 3.4, desc: 'Sóng Kamejoko Trái Đất, gây 225% Công Ki theo hàng.', color: '#38bdf8' },
    { id: 'd_death_beam', name: 'Death Beam', planet: 'Frieza', kind: 'ki', kiCost: 18, cooldown: 2.4, desc: 'Tia chết chóc lao nhanh, gây 200% Công Ki xuyên mục tiêu.', color: '#e879f9' },
  ],
  support: [
    { id: 'd_solar_flare', name: 'Thái Dương Hạ San', planet: 'Trái Đất', kind: 'support', kiCost: 24, cooldown: 12, desc: 'Lóe sáng làm choáng quái xung quanh 2.5 giây.', color: '#fde047' },
    { id: 'd_regen_energy', name: 'Tái Tạo Năng Lượng', planet: 'Namek', kind: 'support', kiCost: 18, cooldown: 14, desc: 'Hồi 25% HP và 30% KI cho đệ tử.', color: '#4ade80' },
    { id: 'd_energy_bind', name: 'Trói / Khiên Năng Lượng', planet: 'Xayda', kind: 'support', kiCost: 22, cooldown: 13, desc: 'Trói 1 mục tiêu 2 giây hoặc tạo khiên giảm 30% sát thương.', color: '#60a5fa' },
    { id: 'd_death_saucer', name: 'Đĩa Hủy Diệt', planet: 'Frieza', kind: 'support', kiCost: 22, cooldown: 10, desc: 'Phóng đĩa cắt xoáy gây 160% Công Ki liên tục.', color: '#f472b6' },
  ],
  ultimate: [
    { id: 'd_spirit_bomb', name: 'Quả Cầu Kênh Khi', planet: 'Trái Đất', kind: 'ultimate', kiCost: 50, cooldown: 24, desc: 'Tuyệt kỹ Trái Đất: quả cầu năng lượng diện rộng gây 420% Công Ki.', color: '#93c5fd' },
    { id: 'd_makankosappo', name: 'Makankosappo', planet: 'Namek', kind: 'ultimate', kiCost: 48, cooldown: 22, desc: 'Tia xoắn xuyên phá của Namek, gây 450% Công Ki.', color: '#86efac' },
    { id: 'd_ape_suicide', name: 'Hóa Khỉ / Tự Sát', planet: 'Xayda', kind: 'ultimate', kiCost: 55, cooldown: 28, desc: 'Xayda bùng nổ: gây 400% Sức đánh diện rộng quanh đệ tử.', color: '#fbbf24' },
    { id: 'd_supernova', name: 'Supernova', planet: 'Frieza', kind: 'ultimate', kiCost: 52, cooldown: 26, desc: 'Siêu tân tinh Frieza, gây 460% Công Ki trong vùng nổ lớn.', color: '#fb7185' },
  ],
};

/** Roll ngẫu nhiên 1 chiêu trong pool 4 hành tinh cho ô tương ứng */
export function rollDiscipleSkill(
  slot: number,
  faction: DiscipleFaction | undefined,
  excludeId?: string,
  rng: () => number = Math.random
): DiscipleSkillSlot | null {
  const kind = DISCIPLE_SKILL_KINDS[slot];
  if (!kind) return null;
  const planet = faction ? FACTION_PLANET[faction] : null;
  let pool = DISCIPLE_SKILL_POOLS[kind];
  if (planet) {
    const filtered = pool.filter((s) => s.planet === planet);
    if (filtered.length) pool = filtered;
  }
  let candidates = excludeId ? pool.filter((s) => s.id !== excludeId) : pool;
  if (!candidates.length) candidates = pool;
  const pick = candidates[Math.floor(rng() * candidates.length)];
  return { slot, ...pick };
}

/** Tạo bộ 4 ô chiêu ban đầu theo Sức mạnh hiện tại (ô chưa đủ mốc để null) */
export function buildDiscipleSkills(faction: DiscipleFaction | undefined, power: number, rng: () => number = Math.random): (DiscipleSkillSlot | null)[] {
  const out: (DiscipleSkillSlot | null)[] = [null, null, null, null];
  for (let i = 0; i < 4; i++) {
    if (power >= DISCIPLE_SKILL_UNLOCK_POWERS[i]) out[i] = rollDiscipleSkill(i, faction, undefined, rng);
  }
  return out;
}

/** Hằng số cộng Điểm Huấn Luyện */
export const DISCIPLE_TRAIN_RESET_COST = 11_300;
export const DISCIPLE_TRAIN_HP_PER_POINT = 40;
export const DISCIPLE_TRAIN_KI_PER_POINT = 20;
export const DISCIPLE_TRAIN_ATK_PCT_PER_POINT = 1.5;

/** Điều kiện Hợp thể & Biến hình khi hợp thể */
export const FUSION_REQ_PLAYER_POWER = 7_500;
export const FUSION_REQ_DISCIPLE_POWER = 3_000;
export const FUSION_REQ_FUSED_POWER = 10_000;

export interface RaceTransformInfo {
  name: string;
  minScouter: number;
}
/** Tên biến hình tộc & mốc Sức chiến đấu mở khóa */
export const RACE_TRANSFORM_INFO: Record<RaceId, RaceTransformInfo> = {
  saiyan: { name: 'Siêu Saiyan', minScouter: 12_000 },
  namek: { name: 'Khổng Lồ Hóa', minScouter: 10_000 },
  earth: { name: 'Kaioken', minScouter: 9_000 },
  frieza: { name: 'Golden Frieza', minScouter: 12_000 },
};
export function isRaceTransformUnlocked(race: RaceId, scouterPower: number): boolean {
  return scouterPower >= (RACE_TRANSFORM_INFO[race]?.minScouter ?? 10_000);
}

/** Suy ra hệ / hành tinh của đệ tử từ chuỗi race */
export function inferDiscipleFaction(race: string): DiscipleFaction {
  const r = (race || '').toLowerCase();
  if (r.includes('majin') || r.includes('ma nhân') || r.includes('ma nhan')) return 'majin';
  if (r.includes('namek')) return 'namek';
  if (r.includes('frieza') || r.includes('băng giá') || r.includes('bang gia')) return 'frieza';
  if (r.includes('saiyan') || r.includes('xayda') || r.includes('hợp thể')) return 'saiyan';
  return 'earth';
}

/** Chuẩn hóa 1 hồ sơ đệ tử: bổ sung các trường mới nếu thiếu (dùng cho dữ liệu cũ & khi mở trứng) */
export function normalizeDisciple(d: DiscipleDef, defaultPower?: number): DiscipleDef {
  if (!d.faction) d.faction = inferDiscipleFaction(d.race);
  if (!d.sprite) d.sprite = d.faction === 'majin' ? (d.fusionPerk === 'super_buu' ? 'super_buu' : 'mabuu_jin') : d.faction;
  if (!d.portrait) d.portrait = `/assets/sprites/disciples/${d.sprite}/portrait.png`;
  if (typeof d.power !== 'number') d.power = defaultPower ?? 0;
  if (!d.trainAlloc) d.trainAlloc = { hp: 0, ki: 0, atk: 0 };
  if (!d.equipped) d.equipped = {};
  if (typeof d.maxStamina !== 'number') d.maxStamina = 100;
  if (typeof d.stamina !== 'number') d.stamina = d.maxStamina;
  if (!d.skills || d.skills.length !== 4) d.skills = buildDiscipleSkills(d.faction, d.power ?? 0);
  return d;
}

// ---- Trứng Đệ Tử Thường (4 hành tinh) ----
export interface DiscipleTemplate {
  id: string;
  name: string;
  race: string;
  role: string;
  rarity: Rarity;
  faction: DiscipleFaction;
  color: string;
  skillName: string;
  passiveName: string;
  sprite?: string;
  portrait?: string;
  fusionPerk?: 'mabuu_jin' | 'broly' | 'super_buu';
  desc: string;
}
export const EGG_NORMAL_POOL: DiscipleTemplate[] = [
  { id: 'disc_saiyan', name: 'Đệ tử Xayda', race: 'Xayda', role: 'Cận chiến', rarity: 'rare', faction: 'saiyan', color: '#f97316', skillName: 'Đấm Galick', passiveName: 'Chiến ý Saiyan', sprite: 'saiyan', portrait: '/assets/sprites/disciples/saiyan/portrait.png', desc: 'Đệ tử hành tinh Xayda — sức đánh cận chiến mạnh, hợp thể cộng thêm Sức đánh.' },
  { id: 'disc_namek', name: 'Đệ tử Namek', race: 'Namek', role: 'Hỗ trợ', rarity: 'rare', faction: 'namek', color: '#22c55e', skillName: 'Đấm Demon', passiveName: 'Tái tạo Namek', sprite: 'namek', portrait: '/assets/sprites/disciples/namek/portrait.png', desc: 'Đệ tử hành tinh Namek — hồi phục tốt, hợp thể cộng thêm HP & KI.' },
  { id: 'disc_earth', name: 'Đệ tử Trái Đất', race: 'Trái Đất', role: 'Cân bằng', rarity: 'rare', faction: 'earth', color: '#38bdf8', skillName: 'Đấm Dragon', passiveName: 'Tinh thần võ sư', sprite: 'earth', portrait: '/assets/sprites/disciples/earth/portrait.png', desc: 'Đệ tử Trái Đất — cân bằng Công và Công Ki, hợp thể cộng thêm Công Ki.' },
  { id: 'disc_frieza', name: 'Đệ tử Frieza', race: 'Frieza', role: 'Khí công', rarity: 'rare', faction: 'frieza', color: '#a855f7', skillName: 'Quất Đuôi Băng', passiveName: 'Huyết mạch Băng Giá', sprite: 'frieza', portrait: '/assets/sprites/disciples/frieza/portrait.png', desc: 'Đệ tử hành tinh Frieza — Công Ki cao, hợp thể cộng thêm Công Ki.' },
];
export const EGG_NORMAL_RARITY: Rarity[] = ['rare', 'epic'];

// ---- Trứng Đệ Tử Xịn (3 Đệ Tử Thần Thoại) ----
export const EGG_MYTHIC_POOL: DiscipleTemplate[] = [
  {
    id: 'mabuu_jin', name: 'Mabư Jin', race: 'Majin', role: 'Hồi phục', rarity: 'legend', faction: 'majin', color: '#f472b6',
    skillName: 'Đấm Demon', passiveName: 'Thân thể phục hồi', sprite: 'mabuu_jin', portrait: '/assets/sprites/disciples/mabuu_jin/portrait.png',
    fusionPerk: 'mabuu_jin', desc: 'Hệ Majin · HP trâu & hồi phục mạnh, +25% bonus khi Hợp thể (+35% HP tối đa, hồi 2% HP/giây).',
  },
  {
    id: 'broly', name: 'Broly', race: 'Saiyan Huyền Thoại', role: 'Hủy diệt', rarity: 'legend', faction: 'saiyan', color: '#84cc16',
    skillName: 'Đấm Galick', passiveName: 'Sức mạnh vô biên', sprite: 'broly', portrait: '/assets/sprites/disciples/broly/portrait.png',
    fusionPerk: 'broly', desc: 'Hệ Saiyan Huyền Thoại · Sức đánh & Chí mạng cực cao, +30% Công khi Hợp thể (+15% tỉ lệ chí mạng).',
  },
  {
    id: 'super_buu', name: 'Super Buu', race: 'Majin', role: 'Hấp thụ', rarity: 'legend', faction: 'majin', color: '#c084fc',
    skillName: 'Đấm Dragon', passiveName: 'Hấp thụ vượt trội', sprite: 'super_buu', portrait: '/assets/sprites/disciples/super_buu/portrait.png',
    fusionPerk: 'super_buu', desc: 'Hệ Majin · Công Ki & Hấp thụ vượt trội, +30% chỉ số tổng khi Hợp thể (+30% Khí công, +25% KI, hút 5% HP).',
  },
];

/** Tạo bản ghi đệ tử mới từ template (khi nở trứng) */
export function createDiscipleFromTemplate(tpl: DiscipleTemplate, rarityOverride?: Rarity, rng: () => number = Math.random): DiscipleDef {
  const power = 0;
  return normalizeDisciple(
    {
      id: tpl.id,
      name: tpl.name,
      race: tpl.race,
      role: tpl.role,
      rarity: rarityOverride ?? tpl.rarity,
      shards: 0,
      shardsRequired: tpl.rarity === 'legend' ? 100 : 40,
      skillName: tpl.skillName,
      passiveName: tpl.passiveName,
      color: tpl.color,
      unlocked: true,
      source: tpl.rarity === 'legend' ? 'Trứng Đệ Tử Xịn' : 'Trứng Đệ Tử Thường',
      power,
      faction: tpl.faction,
      origin: tpl.rarity === 'legend' ? 'egg_mythic' : 'egg_normal',
      sprite: tpl.sprite,
      portrait: tpl.portrait,
      fusionPerk: tpl.fusionPerk,
      skills: buildDiscipleSkills(tpl.faction, power, rng),
    },
    power
  );
}

/** Nội tại hợp thể riêng của 3 Đệ Tử Thần Thoại */
export const MYTHIC_FUSION_PERKS: Record<
  'mabuu_jin' | 'broly' | 'super_buu',
  { title: string; hpMultPct: number; regenHpPctPerSec: number; atkPct: number; critPct: number; kiAtkPct: number; kiMaxPct: number; lifestealPct: number; desc: string }
> = {
  mabuu_jin: {
    title: 'Mabư Jin', hpMultPct: 35, regenHpPctPerSec: 2, atkPct: 0, critPct: 0, kiAtkPct: 0, kiMaxPct: 0, lifestealPct: 0,
    desc: '+35% HP tối đa và tự hồi 2% HP/giây khi hợp thể.',
  },
  broly: {
    title: 'Broly', hpMultPct: 0, regenHpPctPerSec: 0, atkPct: 30, critPct: 15, kiAtkPct: 0, kiMaxPct: 0, lifestealPct: 0,
    desc: '+30% Sức đánh và +15% tỉ lệ chí mạng khi hợp thể.',
  },
  super_buu: {
    title: 'Super Buu', hpMultPct: 0, regenHpPctPerSec: 0, atkPct: 0, critPct: 0, kiAtkPct: 30, kiMaxPct: 25, lifestealPct: 5,
    desc: '+30% Khí công, +25% KI tối đa và hút 5% HP theo sát thương chiêu thức khi hợp thể.',
  },
};

/** Tên tiêu đề khung Hợp thể theo hệ đệ tử */
export function getFusionTitle(d: DiscipleDef | undefined | null): string {
  if (!d) return 'Hợp thể Porata';
  if ((d.faction ?? inferDiscipleFaction(d.race)) === 'majin') return 'Hấp thụ Majin';
  return 'Hợp thể Porata';
}

/** Icon đệ tử (portrait thật nếu có, còn lại emoji theo hệ) */
export function getDisciplePortrait(d: DiscipleDef): string | null {
  if (d.portrait) return d.portrait;
  if (d.sprite) return `/assets/sprites/disciples/${d.sprite}/portrait.png`;
  return null;
}

export function getDiscipleAllocTotal(d: DiscipleDef): number {
  const a = d.trainAlloc || { hp: 0, ki: 0, atk: 0 };
  return a.hp + a.ki + a.atk;
}

export function emptyTrainAlloc(): DiscipleTrainAlloc {
  return { hp: 0, ki: 0, atk: 0 };
}

/** 9 ô trang bị của đệ tử (sub-tab Đồ) */
export const DISCIPLE_GEAR_SLOTS: { slot: EquipSlot; label: string; ico: string }[] = [
  { slot: 'armor', label: 'Giáp', ico: '🛡' },
  { slot: 'pants', label: 'Quần', ico: '👖' },
  { slot: 'gloves', label: 'Găng', ico: '🧤' },
  { slot: 'boots', label: 'Giày', ico: '🥾' },
  { slot: 'radar', label: 'Rađa', ico: '📡' },
  { slot: 'fashion', label: 'Cải trang', ico: '🧥' },
  { slot: 'potara', label: 'Bông tai', ico: '📿' },
  { slot: 'aura', label: 'Hào quang', ico: '✨' },
  { slot: 'wing', label: 'Cánh', ico: '🎒' },
];

/** Icon item cho item mới của hệ thống đệ tử */
export const DISCIPLE_ITEM_ICONS: Record<string, string> = {
  egg_normal: '🥚',
  egg_mythic: '🌟',
  mythic_egg_shard: '🔮',
  disciple_skill_scroll: '📜',
};

export const WAYPOINTS: WaypointDef[] = [
  { id: 'kame', name: 'Đảo Kame', region: 'Bờ biển Quy Lão', minPower: 0, cost: 40, mapX: 38, mapY: 79, kind: 'town', major: true, sceneTheme: 'kame' },
  { id: 'start', name: 'Làng Khởi Hành', region: 'Bờ biển Quy Lão', minPower: 0, cost: 30, mapX: 25, mapY: 68, kind: 'warp', sceneTheme: 'kame' },
  { id: 'paozu', name: 'Quảng trường Paozu', region: 'Rừng Paozu', minPower: 1420, cost: 25, mapX: 34, mapY: 54, kind: 'shop', major: true, sceneTheme: 'hang-rong' },
  { id: 'goku_house', name: 'Nhà Goku', region: 'Rừng Paozu', minPower: 1420, cost: 25, mapX: 22, mapY: 52, kind: 'craft', sceneTheme: 'hang-rong' },
  { id: 'satan', name: 'Thành phố Satan', region: 'Trung tâm Hercule', minPower: 1870, cost: 35, mapX: 35, mapY: 25, kind: 'bank', major: true, sceneTheme: 'hang-rong' },
  { id: 'hang_rong', name: 'Hang Rồng', region: 'Bí cảnh 1–4 người', minPower: 1930, cost: 0, mapX: 46, mapY: 42, kind: 'dungeon', major: true, sceneTheme: 'hang-rong' },
  { id: 'oasis', name: 'Ốc Đảo Thất Lạc', region: 'Sa mạc Yamcha', minPower: 2110, cost: 30, mapX: 16, mapY: 59, kind: 'auction', major: true, sceneTheme: 'desert' },
  { id: 'farm', name: 'Nông Trại Ông Lão', region: 'Dãy núi phía Bắc', minPower: 2710, cost: 35, mapX: 24, mapY: 31, kind: 'warp', sceneTheme: 'mountain' },
  { id: 'tower', name: 'Lòng Chảo Tháp Đá', region: 'Tháp Karin', minPower: 2710, cost: 30, mapX: 31, mapY: 37, kind: 'boss', major: true, sceneTheme: 'mountain' },
  { id: 'crater', name: 'Hố Va Chạm Saiyan', region: 'Vùng Đất Giáng Lâm', minPower: 3970, cost: 35, mapX: 14, mapY: 34, kind: 'boss', major: true, sceneTheme: 'desert' },
  { id: 'namek', name: 'Hành Tinh Namek', region: 'Sự kiện 13:00 & 21:30', minPower: 5000, cost: 100, mapX: 74, mapY: 45, kind: 'dungeon', major: true, sceneTheme: 'namek' },
];

export const INITIAL_QUESTS: QuestDef[] = [
  // ======================= CHÍNH TUYẾN 12 CHƯƠNG =======================
  {
    id: 'q_story_1',
    chapter: 1,
    title: 'Thức Tỉnh Tại Đảo Kame',
    type: 'main',
    zone: 'Bờ Biển Đảo Kame',
    npcName: 'Quy Lão Kame',
    objective: 'Nói chuyện với Quy Lão Kame (phím G) trước Nhà Quy Lão',
    storyIntro: 'Khà khà, con tỉnh rồi à! Sóng biển đánh dạt con vào bãi cát Đảo Kame đấy. Lại đây gặp ta, ta truyền cho ít bí kíp sinh tồn của võ sư!',
    storyComplete: 'Tốt lắm! Ta đã hồi đầy HP & KI cho con. Ngoài bãi cát đang có bọn Cua Đá và Hải Tặc quấy phá, ra dọn dẹp chúng đi!',
    progress: 0,
    target: 1,
    rewardZeni: 5000,
    rewardPower: 1500,
    rewardItems: [
      { id: 'senzu', name: 'Đậu Thần', icon: '🫘', rarity: 'epic', category: 'consumable', count: 2, desc: 'Hồi đầy 100% HP & KI' },
    ],
    done: false,
    claimed: false,
    unlocked: true,
    nextQuestId: 'q_story_2',
  },
  {
    id: 'q_story_2',
    chapter: 2,
    title: 'Quét Sạch Bờ Biển Đảo Kame',
    type: 'main',
    zone: 'Bờ Biển Đảo Kame',
    npcName: 'Quy Lão Kame',
    objective: 'Hạ 6 quái tân thủ (Cua Đá Khổng Lồ / Hải Tặc Bãi Biển)',
    storyIntro: 'Bọn Cua Đá Khổng Lồ và Hải Tặc Bãi Biển đang chiếm bãi cát. Dùng đấm (Chuột trái / E) hoặc chưởng (phím 1–9) hạ 6 tên!',
    storyComplete: 'Giỏi lắm! Bãi biển Đảo Kame đã yên bình. Giờ hãy tập sống chậm lại như một võ sư thật thụ.',
    progress: 0,
    target: 6,
    rewardZeni: 15000,
    rewardPower: 4500,
    rewardItems: [
      { id: 'capsule', name: 'Viên Nang Capsule', icon: '💊', rarity: 'rare', category: 'bag', count: 1, desc: 'Mở trong Xưởng (K) nhận quà ngẫu nhiên' },
      { id: 'copper_ore', name: 'Quặng Đồng', icon: '🪨', rarity: 'uncommon', category: 'material', count: 2, desc: 'Nguyên liệu rèn đồ' },
    ],
    done: false,
    claimed: false,
    unlocked: false,
    nextQuestId: 'q_story_3',
  },
  {
    id: 'q_story_3',
    chapter: 3,
    title: 'Đời Sống Võ Sư Đảo Kame',
    type: 'main',
    zone: 'Bờ Biển Đảo Kame',
    npcName: 'Quy Lão Kame',
    objective: 'Câu cá ngoài mép biển (G) hoặc hái Đậu Thần bên hông nhà (G) 2 lần',
    storyIntro: 'Võ sư chân chính không chỉ biết đánh nhau! Ra mép biển câu cá cho tâm tĩnh, rồi hái ít Đậu Thần từ Cây Đậu Thần cạnh nhà ta.',
    storyComplete: 'Tuyệt vời! Sức bền và sự điềm tĩnh của con đã tăng rõ rệt. Phía Bắc Đảo Kame là Hang Rồng — nơi rèn luyện đấy!',
    progress: 0,
    target: 2,
    rewardZeni: 22000,
    rewardPower: 6500,
    rewardDiamonds: 10,
    done: false,
    claimed: false,
    unlocked: false,
    nextQuestId: 'q_story_4',
  },
  {
    id: 'q_story_4',
    chapter: 4,
    title: 'Tiến Vào Rừng Hang Rồng',
    type: 'main',
    zone: 'Hang Rồng',
    npcName: 'Quy Lão Kame',
    objective: 'Đi lên phía Bắc hạ 5 quái rừng Hang Rồng (Saibaman / Khủng long / Hải tặc / Gấu)',
    storyIntro: 'Phía Bắc Đảo Kame là cửa Hang Rồng đầy quái mạnh. Bay bằng Ki (F) hoặc gọi Cân Đẩu Vân (N) lên đó thử sức!',
    storyComplete: 'Con đã vượt qua lũ tay sai ngoài Hang Rồng! Ta cảm nhận được một luồng khí cuồng nộ đang trỗi dậy trong con...',
    progress: 0,
    target: 5,
    rewardZeni: 45000,
    rewardPower: 14000,
    rewardItems: [
      { id: 'copper_ore', name: 'Quặng Đồng', icon: '🪨', rarity: 'uncommon', category: 'material', count: 3, desc: 'Nguyên liệu rèn đồ' },
      { id: 'capsule', name: 'Viên Nang Capsule', icon: '💊', rarity: 'epic', category: 'bag', count: 2, desc: 'Mở nhận quà ngẫu nhiên' },
    ],
    done: false,
    claimed: false,
    unlocked: false,
    nextQuestId: 'q_story_5',
  },
  {
    id: 'q_story_5',
    chapter: 5,
    title: 'Thức Tỉnh Sức Mạnh & Rèn Trang Bị',
    type: 'main',
    zone: 'Hang Rồng / Xưởng Rèn',
    npcName: 'Quy Lão Kame',
    objective: 'Kích hoạt Biến Hình (Z / C / V / B) và cường hóa 1 món đồ trong Xưởng (K)',
    storyIntro: 'Muốn đối đầu Cổ Long thì thân thể phải rắn như thép! Hãy bung hết sức mạnh tiềm ẩn bằng phím Biến Hình, rồi vào Xưởng (K) rèn cường hóa một món đồ!',
    storyComplete: 'Khí tức thật kinh khủng! Núi rừng Hang Rồng cũng phải rung chuyển. Con đã đủ tư cách khiêu chiến Trùm Cuối rồi!',
    progress: 0,
    target: 2,
    rewardZeni: 65000,
    rewardPower: 22000,
    rewardDiamonds: 25,
    rewardItems: [
      { id: 'senzu', name: 'Đậu Thần', icon: '🫘', rarity: 'epic', category: 'consumable', count: 2, desc: 'Hồi đầy 100% HP & KI' },
    ],
    done: false,
    claimed: false,
    unlocked: false,
    nextQuestId: 'q_story_6',
  },
  {
    id: 'q_story_6',
    chapter: 6,
    title: 'Sát Long Cổ Đại',
    type: 'main',
    zone: 'Hang Rồng',
    npcName: 'Quy Lão Kame',
    objective: 'Đánh bại BOSS · Rồng Đá Cổ Đại trước cửa Hang Rồng',
    storyIntro: 'Rồng Đá Cổ Đại đã thức giấc trước cổng Hang Rồng! Dồn toàn lực chiêu mạnh nhất, dùng Đậu Thần (phím 0) khi cần và hạ gục nó!',
    storyComplete: 'Huyền thoại mới đã ra đời! Đảo Kame và cả thế giới sẽ nhớ mãi chiến công của con. Nhưng khoan... ta vừa bắt được tín hiệu lạ từ thành phố!',
    progress: 0,
    target: 1,
    rewardZeni: 200000,
    rewardPower: 65000,
    rewardDiamonds: 50,
    rewardTitle: 'Sát Long Đảo Kame',
    rewardItems: [
      { id: 'capsule', name: 'Viên Nang Capsule', icon: '💊', rarity: 'epic', category: 'bag', count: 3, desc: 'Mở nhận quà ngẫu nhiên' },
    ],
    done: false,
    claimed: false,
    unlocked: false,
    nextQuestId: 'q_story_7',
  },
  {
    id: 'q_story_7',
    chapter: 7,
    title: 'Ngọc Rồng Thức Giấc',
    type: 'main',
    zone: 'Hang Rồng · Đảo Kame',
    npcName: 'Bulma',
    objective: 'Mở Ra đa (X) và nhặt 3 viên Ngọc Rồng trên bản đồ',
    storyIntro: 'A lô! Bulma đây! Rồng Đá vừa thức tỉnh nghĩa là 7 viên Ngọc Rồng cũng đang lấp lánh quanh Hang Rồng. Nhặt 3 viên đầu tiên giúp chị xem sóng năng lượng thế nào nào!',
    storyComplete: 'Ối giời ơi, sóng năng lượng Ngọc Rồng mạnh thế này! Chắc chắn có bàn tay của Frieza nhúng vào. Cậu phải tới Hành Tinh Namek ngay!',
    progress: 0,
    target: 3,
    rewardZeni: 120000,
    rewardPower: 45000,
    rewardDiamonds: 15,
    rewardItems: [
      { id: 'capsule', name: 'Viên Nang Capsule', icon: '💊', rarity: 'epic', category: 'bag', count: 2, desc: 'Mở nhận quà ngẫu nhiên' },
      { id: 'senzu', name: 'Đậu Thần', icon: '🫘', rarity: 'epic', category: 'consumable', count: 2, desc: 'Hồi đầy 100% HP & KI' },
    ],
    done: false,
    claimed: false,
    unlocked: false,
    nextQuestId: 'q_story_8',
  },
  {
    id: 'q_story_8',
    chapter: 8,
    title: 'Hành Tinh Xanh · Namek',
    type: 'main',
    zone: 'Hành Tinh Namek',
    npcName: 'Trưởng Lão Guru',
    objective: 'Mở Bản đồ (M) và du hành tới Hành Tinh Namek',
    storyIntro: 'Ta là Trưởng Lão Guru của tộc Namek... Quân đoàn Frieza đang càn quét hành tinh của ta. Hãy đến đây, ta sẽ truyền lời cầu cứu qua hào quang của ngươi!',
    storyComplete: 'Ngươi đã đặt chân lên Namek! Cảm nhận được khí tức băng giá kia chưa? Lũ lính Frieza đang tràn vào làng — hãy đứng lên vì Namek!',
    progress: 0,
    target: 1,
    rewardZeni: 150000,
    rewardPower: 60000,
    rewardDiamonds: 20,
    rewardItems: [
      { id: 'capsule', name: 'Viên Nang Capsule', icon: '💊', rarity: 'epic', category: 'bag', count: 2, desc: 'Mở nhận quà ngẫu nhiên' },
    ],
    done: false,
    claimed: false,
    unlocked: false,
    nextQuestId: 'q_story_9',
  },
  {
    id: 'q_story_9',
    chapter: 9,
    title: 'Thanh Tẩy Quân Đoàn Frieza',
    type: 'main',
    zone: 'Hành Tinh Namek',
    npcName: 'Trưởng Lão Guru',
    objective: 'Hạ 8 chiến binh đối địch (trừ quái tân thủ Bờ Biển Kame)',
    storyIntro: 'Bọn tay sai Frieza đông lắm... nhưng Namek đang cần một anh hùng. Hạ 8 tên đi, ta sẽ trao cho ngươi tinh hoa của dòng dõi Namek!',
    storyComplete: 'Tuyệt diệu! Năng lượng của ngươi rực sáng hơn cả mặt trời Namek. Hãy trở về gặp Ông Gohan để học bí kíp xưa...',
    progress: 0,
    target: 8,
    rewardZeni: 180000,
    rewardPower: 75000,
    rewardDiamonds: 25,
    rewardItems: [
      { id: 'senzu', name: 'Đậu Thần', icon: '🫘', rarity: 'epic', category: 'consumable', count: 3, desc: 'Hồi đầy 100% HP & KI' },
      { id: 'copper_ore', name: 'Quặng Đồng', icon: '🪨', rarity: 'uncommon', category: 'material', count: 5, desc: 'Nguyên liệu rèn đồ' },
    ],
    done: false,
    claimed: false,
    unlocked: false,
    nextQuestId: 'q_story_10',
  },
  {
    id: 'q_story_10',
    chapter: 10,
    title: 'Bí Kíp Chữ Vàng Của Ông Gohan',
    type: 'main',
    zone: 'Hang Rồng / Đảo Kame',
    npcName: 'Ông Gohan',
    objective: 'Kích hoạt Biến Hình (Z / C / V / B) 3 lần',
    storyIntro: 'Cháu ta! Ta là Ông Gohan — ông nội của Goku. Sức mạnh chỉ bung nở khi tinh thần hòa làm một với khí. Hãy kích hoạt biến hình 3 lần cho ta xem!',
    storyComplete: 'Khà khà, khí thế ngút trời! Cháu đã hiểu được lẽ sống của võ giả. Lên gặp Thần Mèo ở Tháp Karin để thử thách bản thân đi!',
    progress: 0,
    target: 3,
    rewardZeni: 200000,
    rewardPower: 90000,
    rewardDiamonds: 25,
    rewardItems: [
      { id: 'capsule', name: 'Viên Nang Capsule', icon: '💊', rarity: 'epic', category: 'bag', count: 3, desc: 'Mở nhận quà ngẫu nhiên' },
    ],
    done: false,
    claimed: false,
    unlocked: false,
    nextQuestId: 'q_story_11',
  },
  {
    id: 'q_story_11',
    chapter: 11,
    title: 'Thử Thách Thần Mèo',
    type: 'main',
    zone: 'Hang Rồng / Tháp Karin',
    npcName: 'Thần Mèo',
    objective: 'Đánh bại BOSS · Rồng Đá Cổ Đại 2 lần',
    storyIntro: 'Meo~ Ta là Thần Mèo Karin. Muốn vượt qua giới hạn phải dám đối đầu với kẻ mạnh hơn mình. Hạ Rồng Đá Cổ Đại 2 lần ta mới cho qua!',
    storyComplete: 'Meo! Rồng Đá đã khuất phục trước ngươi. Ta ban cho ngươi lời chúc của Tháp Karin. Giờ về gặp Bulma, chuẩn bị cho cuộc triệu hồi đi!',
    progress: 0,
    target: 2,
    rewardZeni: 260000,
    rewardPower: 120000,
    rewardDiamonds: 35,
    rewardTitle: 'Săn Trùm Hang Rồng',
    rewardItems: [
      { id: 'capsule', name: 'Viên Nang Capsule', icon: '💊', rarity: 'epic', category: 'bag', count: 3, desc: 'Mở nhận quà ngẫu nhiên' },
      { id: 'senzu', name: 'Đậu Thần', icon: '🫘', rarity: 'epic', category: 'consumable', count: 2, desc: 'Hồi đầy 100% HP & KI' },
    ],
    done: false,
    claimed: false,
    unlocked: false,
    nextQuestId: 'q_story_12',
  },
  {
    id: 'q_story_12',
    chapter: 12,
    title: 'Hiệu Triệu Rồng Thần',
    type: 'main',
    zone: 'Toàn bản đồ',
    npcName: 'Bulma',
    objective: 'Thu thập đủ 7 viên Ngọc Rồng (mở Ra đa X)',
    storyIntro: 'Đây rồi! Bảy viên Ngọc Rồng đang hội tụ. Nhặt đủ cả 7 viên, ta sẽ giúp cậu đọc thần chú triệu hồi Rồng Thần!',
    storyComplete: 'Bảy viên Ngọc Rồng đã lấp lánh! Rồng Thần ơi, hãy ban cho anh hùng của chúng ta một điều ước... Cảm ơn cậu, người bảo vệ Namek và cả Trái Đất!',
    progress: 0,
    target: 7,
    rewardZeni: 500000,
    rewardPower: 250000,
    rewardDiamonds: 80,
    rewardTitle: 'Anh hùng Hang Rồng',
    rewardItems: [
      { id: 'capsule', name: 'Viên Nang Capsule', icon: '💊', rarity: 'epic', category: 'bag', count: 5, desc: 'Mở nhận quà ngẫu nhiên' },
      { id: 'senzu', name: 'Đậu Thần', icon: '🫘', rarity: 'epic', category: 'consumable', count: 5, desc: 'Hồi đầy 100% HP & KI' },
    ],
    done: false,
    claimed: false,
    unlocked: false,
  },
  // ======================= PHỤ TUYẾN / HỢP ĐỒNG =======================
  {
    id: 'q_db',
    chapter: 1,
    title: 'Truy Tìm Ngọc Rồng',
    type: 'side',
    zone: 'Hang Rồng',
    npcName: 'Bulma',
    objective: 'Mở Ra đa (X) và nhặt 1 viên Ngọc Rồng trên bản đồ',
    storyIntro: 'Ngọc Rồng không tự đến tay đâu! Mở Ra đa (X), đi theo chấm đỏ và nhặt một viên về cho chị xem nào!',
    storyComplete: 'Ánh sáng cam tuyệt đẹp! Gom đủ 7 viên là có thể gọi Rồng Thần đấy nhé!',
    progress: 0,
    target: 1,
    rewardZeni: 30000,
    rewardPower: 8000,
    rewardDiamonds: 15,
    done: false,
    claimed: false,
    unlocked: true,
  },
  {
    id: 'q_side_gather',
    chapter: 1,
    title: 'Thợ Mỏ & Tiều Phu',
    type: 'contract',
    zone: 'Hang Rồng / Đảo Kame',
    npcName: 'Quy Lão Kame',
    objective: 'Chặt cây hoặc đào Quặng Đồng 3 lần',
    storyIntro: 'Muốn rèn đồ xịn phải có nguyên liệu! Chặt cây hoặc đào Quặng Đồng giúp làng 3 lần ta trả công hậu hĩnh.',
    storyComplete: 'Chăm chỉ lắm! Gỗ và quặng này đủ để rèn mấy món ngon lành rồi.',
    progress: 0,
    target: 3,
    rewardZeni: 18000,
    rewardPower: 4000,
    rewardItems: [
      { id: 'senzu', name: 'Đậu Thần', icon: '🫘', rarity: 'epic', category: 'consumable', count: 2, desc: 'Hồi đầy 100% HP & KI' },
    ],
    done: false,
    claimed: false,
    unlocked: true,
  },
  {
    id: 'q_kame_beach',
    chapter: 2,
    title: 'Dẹp Loạn Bãi Biển Kame',
    type: 'side',
    zone: 'Bờ Biển Đảo Kame',
    npcName: 'Quy Lão Kame',
    objective: 'Hạ 10 quái tân thủ Bờ Biển Kame (Cua Đá / Hải Tặc)',
    storyIntro: 'Bọn cua đá và hải tặc cứ bò lên bãi cát hoài, làm ta không ngắm... à nhầm, không tập võ được! Dẹp 10 tên giúp ta!',
    storyComplete: 'Bãi biển lại sạch bong! Để ta thưởng cho con ít thuốc men bên Xưởng.',
    progress: 0,
    target: 10,
    rewardZeni: 25000,
    rewardPower: 9000,
    rewardItems: [
      { id: 'capsule', name: 'Viên Nang Capsule', icon: '💊', rarity: 'rare', category: 'bag', count: 1, desc: 'Mở nhận quà ngẫu nhiên' },
      { id: 'hp_pot', name: 'Thuốc hồi máu lớn', icon: '🧪', rarity: 'uncommon', category: 'consumable', count: 3, desc: 'Hồi ngay 50% HP tối đa' },
    ],
    done: false,
    claimed: false,
    unlocked: true,
  },
  {
    id: 'q_side_auto',
    chapter: 5,
    title: 'Khơi Nguồn Biến Hình',
    type: 'side',
    zone: 'Hang Rồng',
    npcName: 'Quy Lão Kame',
    objective: 'Kích hoạt Biến Hình (Z / C / V / B) lần đầu',
    storyIntro: 'Mỗi tộc đều có một dạng biến hình giấu kín. Thử bấm Z, C, V hoặc B một lần xem khí tức đổi khác thế nào!',
    storyComplete: 'Ồ, hào quang đẹp lắm! Nhớ đừng lạm dụng kẻo hết Ki đấy nhé.',
    progress: 0,
    target: 1,
    rewardZeni: 40000,
    rewardPower: 15000,
    rewardDiamonds: 10,
    done: false,
    claimed: false,
    unlocked: true,
  },
  {
    id: 'q_hangrong',
    chapter: 4,
    title: 'Diệt Trừ Hang Rồng',
    type: 'side',
    zone: 'Hang Rồng',
    npcName: 'Quy Lão Kame',
    objective: 'Hạ 10 quái rừng Hang Rồng (Saibaman / Khủng long / Hải tặc / Gấu)',
    storyIntro: 'Lũ quái trong rừng Hang Rồng ngày càng lộng hành. Hạ 10 tên để giữ yên bình cho tuyến đường phía Bắc!',
    storyComplete: 'Rừng lại yên ắng rồi! Phần thưởng này là công sức của con.',
    progress: 0,
    target: 10,
    rewardZeni: 70000,
    rewardPower: 25000,
    rewardItems: [
      { id: 'capsule', name: 'Viên Nang Capsule', icon: '💊', rarity: 'epic', category: 'bag', count: 2, desc: 'Mở nhận quà ngẫu nhiên' },
      { id: 'copper_ore', name: 'Quặng Đồng', icon: '🪨', rarity: 'uncommon', category: 'material', count: 3, desc: 'Nguyên liệu rèn đồ' },
    ],
    done: false,
    claimed: false,
    unlocked: false,
  },
  {
    id: 'q_daily_contract',
    chapter: 6,
    title: 'Hợp Đồng Săn Trùm',
    type: 'contract',
    zone: 'Hang Rồng',
    npcName: 'Quy Lão Kame',
    objective: 'Đánh bại BOSS · Rồng Đá Cổ Đại 1 lần',
    storyIntro: 'Hội Võ Sư treo thưởng khủng cho ai hạ được Rồng Đá Cổ Đại. Con thử sức không?',
    storyComplete: 'Hợp đồng hoàn tất! Tiền thưởng chuyển khoản... à, ta đưa Zeni mặt cho con đây!',
    progress: 0,
    target: 1,
    rewardZeni: 150000,
    rewardPower: 50000,
    rewardDiamonds: 20,
    rewardItems: [
      { id: 'capsule', name: 'Viên Nang Capsule', icon: '💊', rarity: 'epic', category: 'bag', count: 3, desc: 'Mở nhận quà ngẫu nhiên' },
    ],
    done: false,
    claimed: false,
    unlocked: false,
  },
];

// ======================= BỘ LỜI THOẠI NPC (THEO TỘC + TIẾN ĐỘ NHIỆM VỤ) =======================
export type NpcRaceKey = 'saiyan' | 'namek' | 'earth';
export interface NpcDialogueDef {
  name: string;
  title: string;
  /** Câu mở đầu khi vừa nhận chương mới */
  greeting: Record<NpcRaceKey, string>;
  /** Câu động viên khi đang làm dở nhiệm vụ */
  encourage: Record<NpcRaceKey, string>;
  /** Câu chúc mừng khi đã hoàn thành, chờ nhận thưởng */
  complete: Record<NpcRaceKey, string>;
  /** Câu thoại tự do theo từng tộc */
  idle: Record<NpcRaceKey, string[]>;
  /** Gợi ý mục tiêu riêng cho từng nhiệm vụ chính tuyến */
  questHints?: Record<string, string>;
}

export const NPC_DIALOGUES: Record<string, NpcDialogueDef> = {
  'Quy Lão Kame': {
    name: 'Quy Lão Kame',
    title: 'Võ Sư Đảo Kame · Người Sáng Lập Trường Phái Kame',
    greeting: {
      saiyan: 'Khà khà, dòng máu Xayda trong con đang sôi lên rồi đấy! Đấu pháp mạnh mẽ nhưng phải giữ cái đầu lạnh, con ạ.',
      namek: 'Chiến binh Namek chính trực và bền bỉ, ta quý lắm! Cứ bình tĩnh, Đảo Kame luôn là nhà của con.',
      earth: 'Người Trái Đất như con mới là niềm kiêu hãnh của ta! Không có đuôi, không có tộc đặc biệt, nhưng ý chí thì không ai bằng.',
    },
    encourage: {
      saiyan: 'Chưa xong đâu, Xayda nhỏ! Sức mạnh của con chỉ thật sự bùng nổ khi dám theo đuổi đến cùng!',
      namek: 'Kiên nhẫn lên con. Tộc Namek nổi tiếng với sự điềm tĩnh, đừng bỏ dở giữa chừng nhé.',
      earth: 'Cố lên người Trái Đất! Ta tin con làm được — Quy Lão Kame chưa bao giờ nhìn lầm người!',
    },
    complete: {
      saiyan: 'Ha ha! Một Xayda thứ thiệt! Khí tức của con làm ta nhớ lại thời trai trẻ đấy!',
      namek: 'Ta biết ngay mà, chiến binh Namek chưa bao giờ làm ta thất vọng.',
      earth: 'Tuyệt vời! Một võ sư Trái Đất đích thực! Ta tự hào về con!',
    },
    idle: {
      saiyan: [
        'Khà khà! Nhớ tập combo đấm liên hoàn rồi kết thúc bằng chưởng — Xayda là vua của lối đánh bùng nổ!',
        'Biến khỉ mạnh lắm nhưng tốn Ki. Hết Ki thì bấm phím 0 ăn Đậu Thần, đừng có gồng rồi ngã đấy nhé!',
        'Ta đã hồi đầy HP & KI cho con rồi. Ra mép biển bấm G câu cá, hoặc bấm K mở Xưởng Rèn đi!',
      ],
      namek: [
        'Tộc Namek các con có khả năng tái tạo hiếm có. Chiêu Trị thương của con dùng khéo còn cứu cả tổ đội đấy!',
        'Đánh nhau không cần ồn ào, cứ như sóng biển — âm thầm mà mãnh liệt. Ta thích cái phong thái đó!',
        'Ra bờ biển bấm G câu cá thư giãn, hoặc gọi Cân Đẩu Vân (N) lượn một vòng quanh đảo nhé.',
      ],
      earth: [
        'Kamejoko của con là tuyệt kỹ bất hủ của Trường phái Kame! Chưởng xanh lam đó ta nâng niu cả đời.',
        'Người Trái Đất có nhiều chiêu kỳ dị hay ho lắm. Thử Thái Dương Hạ San rồi dịch chuyển tức thời xem — biến hóa khôn lường!',
        'Nghỉ chân chút đi. Bấm K rèn đồ, hoặc ra bờ biển câu cá lấy tinh thần cho chiến đấu tiếp!',
      ],
    },
    questHints: {
      q_story_1: 'Lại đây cái đã nào! Ngồi xuống uống ngụm trà, ta kể cho nghe chuyện Đảo Kame và bí kíp sinh tồn của võ sư.',
      q_story_2: 'Cua Đá Khổng Lồ và Hải Tặc Bãi Biển cứ bò đầy bãi cát. Hạ 6 tên đi, ta đứng đây cổ vũ!',
      q_story_3: 'Võ sư giỏi phải biết sống chậm. Câu cá ở mép biển hay hái Đậu Thần cạnh nhà đều được, làm 2 lần nhé.',
      q_story_4: 'Phía Bắc đảo là rừng Hang Rồng. Bay lên đó hạ 5 con quái rừng — Saibaman, Khủng long, Hải tặc hay Gấu đều tính!',
      q_story_5: 'Bung hết sức mạnh tiềm ẩn bằng phím Biến Hình (Z/C/V/B), rồi vào Xưởng (K) rèn cường hóa một món đồ. Hai việc đó thôi!',
      q_story_6: 'Rồng Đá Cổ Đại đang đứng trước cửa Hang Rồng. Nó trâu lắm, nhớ mang theo Đậu Thần và tung chiêu mạnh nhất vào mặt nó!',
    },
  },
  Bulma: {
    name: 'Bulma',
    title: 'Thiên Tài Capsule Corp · Chuyên Gia Ngọc Rồng',
    greeting: {
      saiyan: 'Xayda gì mà ăn hại thế, tưởng các người chỉ biết đấm nhau thôi chứ? May mà còn biết nghe lời chị!',
      namek: 'Namek à? Tộc các người thông minh thật đấy — mấy cái tàu vũ trụ các người từng chế tạo làm chị mê mẩn!',
      earth: 'Người Trái Đất đồng hương với chị đây! Cố lên cưng, đừng để bọn ngoài hành tinh coi thường chúng ta!',
    },
    encourage: {
      saiyan: 'Này Xayda kia, sao còn lề mề vậy? Ra đa Ngọc Rồng chỉ đường rõ thế còn gì nữa!',
      namek: 'Làm nhanh lên nào, chị còn phải nghiên cứu sóng năng lượng Ngọc Rồng nữa đấy!',
      earth: 'Cố lên đồng hương! Ra đa của chị không bao giờ sai đâu, cứ theo chấm đỏ mà chạy!',
    },
    complete: {
      saiyan: 'Hừm, cũng không tệ với một Xayda. Chị công nhận cậu có ích đấy!',
      namek: 'Giỏi lắm! Tộc Namek đúng là có khiếu với năng lượng cao siêu.',
      earth: 'Xuất sắc! Đúng là người Trái Đất nhà chị!',
    },
    idle: {
      saiyan: [
        'Này, cậu có biết Capsule Corp thu nhỏ cả một ngôi nhà vào viên nang không? Công nghệ của chị đấy, đừng có xem thường!',
        'Rồng Thần chỉ hiện ra khi gom đủ 7 viên Ngọc Rồng. Mở Ra đa (X) lên, chị đã cài sẵn hết rồi!',
        'Xayda các cậu cứ thích đấm nhau nhỉ? Thử dùng đầu óc đi, bấm M xem bản đồ rồi tính đường!',
      ],
      namek: [
        'Hành Tinh Namek có trọng lực cao hơn Trái Đất đấy. Cậu chịu được là giỏi lắm đó nha!',
        'Ngọc Rồng Namek khác Ngọc Rồng Trái Đất, nhưng chị nghiên cứu được cả hai loại. Thiên tài mà!',
        'Mở Ra đa (X) lên đi, chị gắn cảm biến tối tân lắm, chấm đỏ nào cũng không thoát!',
      ],
      earth: [
        'Ở Trái Đất, ai cũng biết Bulma của Capsule Corp! Viên nang thu nhỏ đồ đạc là phát minh của chị đó!',
        'Gom đủ 7 viên Ngọc Rồng là gọi được Rồng Thần. Mở Ra đa (X) lên, chị dẫn đường cho!',
        'Người Trái Đất bọn mình không có sức mạnh bẩm sinh, nhưng có công nghệ và lòng dũng cảm. Thế là đủ!',
      ],
    },
    questHints: {
      q_story_7: 'Mở Ra đa (X), nhìn chấm vàng cam trên bản đồ rồi chạy tới nhặt. Ba viên đầu tiên thôi, nhanh lên kẻo bọn xấu nẫng mất!',
      q_story_12: 'Chỉ còn bước cuối! Nhặt đủ 7 viên Ngọc Rồng trên toàn bản đồ, chị sẽ đứng đây đọc thần chú triệu hồi Rồng Thần!',
    },
  },
  'Ông Gohan': {
    name: 'Ông Gohan',
    title: 'Võ Sư Ẩn Cư · Ông Nội Của Goku',
    greeting: {
      saiyan: 'Cháu ta! Dòng máu Xayda cuồn cuộn trong huyết quản, nhưng muốn mạnh phải có tấm lòng thuần khiết.',
      namek: 'Tộc Namek các cháu điềm đạm và thông tuệ. Hãy dùng cái đầu và trái tim cùng lúc khi chiến đấu nhé.',
      earth: 'Cháu của ta! Người Trái Đất chính là gốc rễ của võ đạo. Đừng bao giờ quên vì sao mình nắm đấm.',
    },
    encourage: {
      saiyan: 'Cháu à, buông lỏng cơ thể một chút. Khí chỉ chảy khi tâm không vướng bận.',
      namek: 'Kiên trì nhé cháu. Từng bước một, võ đạo không có đường tắt.',
      earth: 'Cố lên cháu của ta! Ông tin vào trái tim của cháu.',
    },
    complete: {
      saiyan: 'Khà khà, sức mạnh của cháu đã thức tỉnh thật rồi! Ông tự hào về cháu!',
      namek: 'Tốt lắm cháu! Khí tức trong lành và mạnh mẽ biết bao.',
      earth: 'Đúng là cháu của ta! Trái tim và nắm đấm đều vững vàng.',
    },
    idle: {
      saiyan: [
        'Ta từng gặp một Xayda rất đặc biệt... tính tình ngây ngô nhưng sức mạnh vô biên. Cháu cũng vậy cả thôi!',
        'Không cần hóa khỉ thì vẫn mạnh được. Quan trọng là giữ được lý trí khi cơn giận ập tới.',
        'Lúc rảnh hãy về thăm quê Paozu, ngắm rừng núi cho lòng thanh thản nhé.',
      ],
      namek: [
        'Tộc Namek các cháu có thể tái tạo cơ thể, nhưng vết thương lòng thì cần thời gian chữa lành. Hãy dịu dàng với bản thân.',
        'Dùng chiêu hỗ trợ đúng lúc cũng là một loại võ công. Đừng xem nhẹ nó nhé.',
        'Có thời gian thì về Paozu chơi, nơi đó yên bình lắm.',
      ],
      earth: [
        'Ngày xưa ta bắt được một cái đuôi khỉ rồi biến thành khỉ khổng lồ... Cháu nhớ đừng bao giờ nhìn trăng tròn lúc tức giận nhé!',
        'Võ công Trái Đất của chúng ta lấy nhu thắng cương. Cứ luyện tập đều đặn, cháu sẽ thành tài.',
        'Cháu có biết chiêu Biến Hình không? Thử bấm Z, C, V hay B xem, mà nhớ đừng để cạn Ki.',
      ],
    },
    questHints: {
      q_story_10: 'Cháu hãy kích hoạt Biến Hình (Z / C / V / B) 3 lần cho ông xem. Mỗi lần biến hình là một lần tinh thần chạm tới khí!',
    },
  },
  'Trưởng Lão Guru': {
    name: 'Trưởng Lão Guru',
    title: 'Đại Trưởng Lão Tộc Namek',
    greeting: {
      saiyan: 'Ngươi là chiến binh Xayda... ta không phân biệt tộc, chỉ nhìn vào trái tim. Hành tinh Namek đang cần ngươi.',
      namek: 'Con của tộc Namek, ta đã cảm nhận được hào quang của con từ xa. Hãy đứng lên vì quê hương!',
      earth: 'Người Trái Đất dũng cảm... ta đã nghe danh những võ sư từng che chở Namek. Giờ đến lượt ngươi tỏa sáng.',
    },
    encourage: {
      saiyan: 'Cơn giận là ngọn lửa, nhưng đừng để nó thiêu rụi lý trí. Tiếp tục đi, chiến binh Xayda.',
      namek: 'Hãy kiên định, con của ta. Dòng máu Namek trong con đang thức tỉnh.',
      earth: 'Ta tin vào trái tim con người. Từng bước tiến lên đi, người Trái Đất.',
    },
    complete: {
      saiyan: 'Ta đã nhìn thấy ánh sáng trong ngươi. Quân đoàn Frieza sẽ phải run sợ!',
      namek: 'Thật tuyệt vời, con của tộc Namek! Ta truyền cho con lời chúc của toàn hành tinh!',
      earth: 'Một trái tim vĩ đại! Loài người của hành tinh xanh quả nhiên không tầm thường.',
    },
    idle: {
      saiyan: [
        'Sức mạnh của Xayda vốn vô hạn, nhưng kẻ mạnh thật sự là kẻ biết bảo vệ kẻ yếu.',
        'Nếu cần phục hồi, hãy nghỉ ngơi thật sâu. Ta sẽ cảm nhận từng nhịp thở của ngươi.',
        'Frieza sợ nhất là một chiến binh không bao giờ bỏ cuộc. Hãy là người đó nhé.',
      ],
      namek: [
        'Ngày xưa tộc ta sống yên vui dưới những cánh đồng Ajisa. Một ngày nào đó, nó sẽ xanh lại.',
        'Khả năng tái tạo và sức mạnh tiềm ẩn của tộc Namek là món quà của hành tinh này.',
        'Đừng quên: dù đi đến đâu, Namek luôn là nhà của con.',
      ],
      earth: [
        'Namek chúng ta từng nhận được sự giúp đỡ từ những người bạn Trái Đất. Hôm nay ta lại thấy điều đó nơi ngươi.',
        'Trái Đất xanh tươi ấy hẳn đẹp lắm. Khi xong việc, hãy kể cho ta nghe về biển xanh ở Đảo Kame nhé.',
        'Hãy bảo vệ những người thân yêu của ngươi. Đó là nguồn sức mạnh lớn nhất.',
      ],
    },
    questHints: {
      q_story_8: 'Hãy mở Bản đồ (M) và du hành tới Hành Tinh Namek. Ta đang đợi ngươi ở đây!',
      q_story_9: 'Quân đoàn Frieza đông như kiến cỏ, nhưng hạ 8 tên thôi là đủ để ta truyền cho ngươi tinh hoa Namek!',
    },
  },
  'Thần Mèo': {
    name: 'Thần Mèo',
    title: 'Thần Mèo Karin · Người Canh Giữ Tháp Karin',
    greeting: {
      saiyan: 'Meo! Một chú khỉ con Xayda à? Khỉ mà trèo nhầm tháp của mèo thì phải ngoan ngoãn nghe lời meo đấy nhé!',
      namek: 'Meo~ Tộc Namek thanh tao thật. Nhưng thanh tao không có nghĩa là yếu, đúng không?',
      earth: 'Meo! Người Trái Đất à, muốn lên đỉnh Tháp Karin thì phải bỏ hết cái tôi xuống đất trước đã!',
    },
    encourage: {
      saiyan: 'Meo! Khỉ con lười biếng! Leo tháp Karin không khó đến thế chứ?',
      namek: 'Meo~ Chậm mà chắc. Thở đều, giữ nhịp, rồi tiến lên!',
      earth: 'Meo! Đừng ngồi đó ngắm mèo, làm cho xong đi nào!',
    },
    complete: {
      saiyan: 'Meo meo! Khỉ con này cũng có chút bản lĩnh đấy!',
      namek: 'Meo~ Tốt lắm! Hào quang của ngươi êm ái như suối nguồn.',
      earth: 'Meo! Người Trái Đất này đáng được thưởng một ly nước Thánh Thơm... à, Thánh Thủy!',
    },
    idle: {
      saiyan: [
        'Meo~ Rồng Đá Cổ Đại ngoan cố lắm, nhưng Khỉ Đột Xayda các ngươi chắc chắn có cửa với nó.',
        'Muốn mạnh hơn? Hãy đấu với kẻ mạnh hơn mình. Đơn giản vậy thôi, meo!',
        'Đừng chỉ biết lao vào đánh. Quan sát hướng đòn, rồi ra tay đúng lúc, meo!',
      ],
      namek: [
        'Meo~ Ta thích sự tĩnh lặng của tộc Namek. Chậm rãi mà vẫn áp đảo đối thủ.',
        'Khả năng phân thân của ngươi thú vị đấy, meo! Nhiều góc đánh, khó đoán hơn nhiều!',
        'Uống một ngụm Thánh Thủy mỗi ngày... ồ mà thôi, ở đây không bán, meo!',
      ],
      earth: [
        'Meo! Trường phái Kame có mối lương duyên sâu nặng với Tháp Karin này. Ta quý con người các ngươi.',
        'Kaioken là một kỹ thuật táo bạo đấy. Nhưng nhớ đừng đánh đổi quá nhiều sức khỏe, meo!',
        'Meo~ Từ trên Tháp Karin nhìn xuống, thế giới nhỏ bé lắm. Hãy sống lớn như chính con người ngươi.',
      ],
    },
    questHints: {
      q_story_11: 'Meo! Hạ BOSS · Rồng Đá Cổ Đại 2 lần cho ta xem. Không được ăn gian, mỗi lần phải để nó ngã hẳn xuống đất!',
    },
  },
};

/** Chọn lời thoại NPC theo tộc người chơi + tiến độ nhiệm vụ hiện tại */
export function pickNpcDialogue(
  npcName: string | undefined,
  race: RaceId,
  activeQuest?: QuestDef,
  nextQuest?: QuestDef
): string {
  const npc = NPC_DIALOGUES[npcName || 'Quy Lão Kame'] || NPC_DIALOGUES['Quy Lão Kame'];
  const raceKey: NpcRaceKey = race === 'namek' ? 'namek' : race === 'earth' ? 'earth' : 'saiyan';
  if (activeQuest && activeQuest.unlocked !== false && !activeQuest.claimed) {
    const hint = npc.questHints?.[activeQuest.id];
    if (activeQuest.done) {
      const tail = nextQuest
        ? ` Chương kế tiếp [Ch.${nextQuest.chapter} · ${nextQuest.title}] đang chờ con — bấm L rồi 🎁 NHẬN THƯỞNG để mở khóa!`
        : ' Hãy bấm L và 🎁 NHẬN THƯỞNG để khép lại chương sử thi này nhé!';
      const completeLine = activeQuest.storyComplete ? ` "${activeQuest.storyComplete}"` : '';
      return `${npc.complete[raceKey]}${completeLine}${tail}`;
    }
    if (activeQuest.progress > 0) {
      return `${npc.encourage[raceKey]} Mục tiêu: ${hint || activeQuest.objective} — tiến độ ${activeQuest.progress}/${activeQuest.target}.`;
    }
    return `${npc.greeting[raceKey]} ${hint || activeQuest.storyIntro || activeQuest.objective}`;
  }
  const lines = npc.idle[raceKey];
  return lines[Math.floor(Math.random() * lines.length)];
}

export const INITIAL_DRAGON_BALLS: DragonBallState[] = [
  { star: 1, name: 'Īshinchū', zone: 'Hang Rồng', channel: 'Khu 2', x: -16, z: 12, collected: false },
  { star: 2, name: 'Ryanshinchū', zone: 'Hang Rồng', channel: 'Khu 2', x: 22, z: 18, collected: false },
  { star: 3, name: 'Sanshinchū', zone: 'Vùng đồng bằng', channel: 'Khu 1', x: -48, z: -26, collected: false },
  { star: 4, name: 'Sūshinchū', zone: 'Hang Rồng', channel: 'Khu 2', x: 10, z: 26, collected: false },
  { star: 5, name: 'Ūshinchū', zone: 'Rừng nấm', channel: 'Khu 1', x: 75, z: -38, collected: false },
  { star: 6, name: 'Ryūshinchū', zone: 'Sa mạc Yamcha', channel: 'Khu 2', x: -115, z: 42, collected: false },
  { star: 7, name: 'Chīshinchū', zone: 'Rừng nấm', channel: 'Khu 1', x: -68, z: -12, collected: false },
];

export const TITLES = [
  'Anh hùng Hang Rồng',
  'Chiến binh Alpha',
  'Bậc thầy Rèn vũ khí',
  'Đội trưởng Ruy Băng Đỏ',
  'Sát thủ Frieza',
  'Kẻ săn Ngọc Rồng',
];

export const FRAMES = [
  'Ấn Babidi',
  'Bảy Viên Ngọc Rồng',
  'Băng giá Frieza',
  'Máy đo sức mạnh',
];

export const GAME_SETTINGS_STORAGE_KEY = 'nro_game_settings_v1';

export const DEFAULT_KEYBINDS: Record<string, string> = {
  attack: 'KeyE',
  guard: 'KeyQ',
  charge: 'KeyR',
  dash: 'ShiftLeft',
  boost: 'Space',
  fly: 'KeyF',
  nimbus: 'KeyN',
  interact: 'KeyG',
  inventory: 'KeyI',
  skills: 'KeyT',
  mentor: 'KeyP',
  quests: 'KeyL',
  map: 'KeyM',
  radar: 'KeyX',
  economy: 'KeyK',
  senzu: 'KeyU',
  options: 'KeyO',
};

/** Chuyển KeyboardEvent.code thành nhãn hiển thị gọn trên UI */
export function formatKeyCode(code: string): string {
  if (!code) return '—';
  if (code.startsWith('Key') && code.length === 4) return code.slice(3);
  if (code.startsWith('Digit') && code.length === 6) return code.slice(5);
  if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
  if (code === 'ControlLeft' || code === 'ControlRight') return 'Ctrl';
  if (code === 'AltLeft' || code === 'AltRight') return 'Alt';
  if (code === 'Space') return 'Space';
  if (code === 'Backquote') return '`';
  if (code === 'Minus') return '-';
  if (code === 'Equal') return '=';
  if (code === 'BracketLeft') return '[';
  if (code === 'BracketRight') return ']';
  if (code === 'Semicolon') return ';';
  if (code === 'Quote') return "'";
  if (code === 'Comma') return ',';
  if (code === 'Period') return '.';
  if (code === 'Slash') return '/';
  return code;
}

/** Chuẩn hóa mã phím về KeyboardEvent.code chuẩn (tự sửa save cũ kiểu 'I', 'F', 'Shift' -> 'KeyI', 'KeyF', 'ShiftLeft') */
function normalizeKeyCode(v: unknown): string | null {
  if (typeof v !== 'string') return null;
  const s = v.trim();
  if (!s) return null;
  // Save cũ lưu 1 chữ cái 'A'..'Z' -> 'KeyA'..'KeyZ'
  if (/^[A-Za-z]$/.test(s)) return `Key${s.toUpperCase()}`;
  if (/^[0-9]$/.test(s)) return `Digit${s}`;
  if (s === 'Shift') return 'ShiftLeft';
  if (s === 'Ctrl') return 'ControlLeft';
  if (s === 'Alt') return 'AltLeft';
  // KeyboardEvent.code hợp lệ chuẩn trình duyệt
  if (/^(Key[A-Z]|Digit[0-9]|F([1-9]|1[0-2])|Numpad[0-9A-Za-z]+|Shift(Left|Right)|Control(Left|Right)|Alt(Left|Right)|Space|Backquote|Minus|Equal|Bracket(Left|Right)|Semicolon|Quote|Comma|Period|Slash|Backslash)$/.test(s)) {
    return s;
  }
  return null;
}

/** So khớp KeyboardEvent.code với phím đã cài (hỗ trợ cả Shift/Ctrl/Alt trái-phải) */
export function matchesKeybind(code: string, bound?: string): boolean {
  const norm = normalizeKeyCode(bound);
  if (!norm) return false;
  if (code === norm) return true;
  if ((norm === 'ShiftLeft' || norm === 'ShiftRight') && (code === 'ShiftLeft' || code === 'ShiftRight')) return true;
  if ((norm === 'ControlLeft' || norm === 'ControlRight') && (code === 'ControlLeft' || code === 'ControlRight')) return true;
  if ((norm === 'AltLeft' || norm === 'AltRight') && (code === 'AltLeft' || code === 'AltRight')) return true;
  return false;
}

export const DEFAULT_SETTINGS: GameSettings = {
  rightClickMove: false,
  autoAim: true,
  autoTarget: true,
  keepTargetOnGround: false,
  typewriterDialogue: true,
  largePanels: false,
  showFps: true,
  overheadSelfName: false,
  overheadSelfHp: false,
  overheadPlayerName: true,
  overheadPlayerHp: true,
  overheadMobName: true,
  overheadMobHp: true,
  overheadNpcName: true,
  graphicsPreset: 'high',
  fpsLimit: 60,
  lighting: true,
  cameraEffects: true,
  otherPlayerSkills: 'crowded',
  worldZoom: 1.0,
  musicVol: 20,
  sfxVol: 65,
  keybinds: { ...DEFAULT_KEYBINDS },
};

export function loadGameSettings(): GameSettings {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(GAME_SETTINGS_STORAGE_KEY) : null;
    if (!raw) return structuredClone(DEFAULT_SETTINGS);
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    const mergedKeys: Record<string, string> = { ...DEFAULT_KEYBINDS };
    let migrated = false;
    if (parsed.keybinds && typeof parsed.keybinds === 'object') {
      for (const k of Object.keys(DEFAULT_KEYBINDS)) {
        const rawVal = parsed.keybinds[k];
        const norm = normalizeKeyCode(rawVal);
        if (norm) {
          mergedKeys[k] = norm;
          if (norm !== rawVal) migrated = true;
        } else if (rawVal !== undefined) {
          migrated = true;
        }
      }
    }
    const result: GameSettings = {
      ...DEFAULT_SETTINGS,
      ...parsed,
      worldZoom: Math.max(0.7, Math.min(1.6, Number(parsed.worldZoom ?? DEFAULT_SETTINGS.worldZoom))),
      musicVol: Math.max(0, Math.min(100, Number(parsed.musicVol ?? DEFAULT_SETTINGS.musicVol))),
      sfxVol: Math.max(0, Math.min(100, Number(parsed.sfxVol ?? DEFAULT_SETTINGS.sfxVol))),
      keybinds: mergedKeys,
    };
    if (migrated) saveGameSettings(result);
    return result;
  } catch {
    return structuredClone(DEFAULT_SETTINGS);
  }
}

export function saveGameSettings(settings: GameSettings): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(GAME_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    }
  } catch {
    // ignore storage quota errors
  }
}

export function createInitialState(): GameState {
  return {
    playerName: 'VinhGoku',
    race: 'saiyan',
    tier: 2,
    tierLabel: 'Đầy bậc · hạ Đội Ginyu',
    power: 2_000_000,
    scouterPower: 19_182,
    karma: 1000,
    zeni: 347_323_102,
    diamonds: 0,
    hp: 598,
    maxHp: 598,
    ki: 288,
    maxKi: 288,
    flying: false,
    charging: false,
    guarding: false,
    transformed: false,
    fused: false,
    autoFarm: false,
    autoFarmRadius: 22,
    channel: 'Khu 2',
    zoneId: 'dao_kame',
    zoneName: 'BỜ BIỂN ĐẢO KAME',
    zoneSubtitle: 'Nhà Quy Lão · Bãi Cát Vàng',
    isSafe: true,
    weather: 'Nắng',
    onlineCount: 14,
    statPoints: 25,
    stats: {
      str: 264,
      kiPow: 862,
      vit: 280,
      hpMaxStat: 598,
      kiMaxStat: 288,
    },
    equipped: buildStarterEquipped(),
    bag: INITIAL_BAG.map((b) => ({ ...b })),
    showFashion: true,
    activeTitle: TITLES[0],
    activeFrame: FRAMES[2],
    skills: getSkillsForRace('saiyan'),
    activeDiscipleId: 'krillin',
    discipleMode: 'attack',
    disciplePower: 230_041,
    discipleCombatPower: 12_066,
    discipleHp: 598,
    discipleMaxHp: 613,
    discipleKi: 235,
    discipleMaxKi: 235,
    discipleTrainPoints: 48,
    discipleShardsHeld: 50,
    discipleStamina: 100,
    discipleMaxStamina: 100,
    claimedPowerTiers: [],
    disciples: INITIAL_DISCIPLES.map((d) => ({ ...d })),
    quests: INITIAL_QUESTS,
    dragonBalls: INITIAL_DRAGON_BALLS,
    radarRange: 160,
    chat: [
      { id: 1, channel: 'Hệ thống', text: 'Chào mừng đến với Ngọc Rồng Thế Giới Mở 2D Top-Down! Dùng WASD / mũi tên di chuyển 8 hướng.', time: '20:30' },
      { id: 2, channel: 'Hệ thống', text: 'Mẹo: E / Chuột trái đánh combo, giữ Q đỡ đòn, F bay, phím 1–9 / Y dùng chiêu thức, phím 0 ăn Đậu Thần!', time: '20:30' },
      { id: 3, channel: 'Thế giới', sender: '57dsg', text: 'vừa hạ Người máy hải tặc tại Hang Rồng!', time: '20:31' },
    ],
    activePanel: null,
    inventoryTab: 'bag',
    discipleTab: 'stats',
    skillTab: 'ki',
    optionTab: 'game',
    settings: loadGameSettings(),
  };
}

// =====================================================================================
// HỆ THỐNG TRANG BỊ NGỌC RỒNG ONLINE (bắc cầu từ equipmentData.ts sang engine/HUD)
// =====================================================================================

/** Ánh xạ tên slot trong NRO_EQUIPMENT_CATALOG → vị trí ô lục giác (state.equipment[idx]) trên Paperdoll của HUD */
/** 11 slot trang bị được hỗ trợ */
export const EQUIP_SLOTS: readonly EquipSlot[] = [
  'armor',
  'pants',
  'gloves',
  'boots',
  'radar',
  'fashion',
  'potara',
  'aura',
  'wing',
  'pet',
  'mount',
];

export const EQUIP_SLOT_META: Record<EquipSlot, { label: string; hexLabel: string; icon: string }> = {
  armor: { label: 'Áo giáp', hexLabel: 'Áo giáp', icon: '🦺' },
  pants: { label: 'Quần chiến đấu', hexLabel: 'Quần chiến đấu', icon: '👖' },
  boots: { label: 'Giày chiến đấu', hexLabel: 'Giày chiến đấu', icon: '👢' },
  wing: { label: 'Lưng', hexLabel: 'Lưng', icon: '🎒' },
  gloves: { label: 'Găng tay', hexLabel: 'Găng tay', icon: '🥊' },
  fashion: { label: 'Nón / Cải trang', hexLabel: 'Nón', icon: '👑' },
  mount: { label: 'Thú cưỡi', hexLabel: 'Thú cưỡi', icon: '🛸' },
  aura: { label: 'Hào quang', hexLabel: 'Hào quang', icon: '✨' },
  radar: { label: 'Máy dò / Rađa', hexLabel: 'Máy dò / Rađa', icon: '📡' },
  pet: { label: 'Thú cưng', hexLabel: 'Thú cưng', icon: '🐾' },
  special_aura: { label: 'Hào quang đặc biệt', hexLabel: 'Hào quang ĐB', icon: '🌟' },
  core: { label: 'Lõi', hexLabel: 'Lõi', icon: '☯️' },
  potara: { label: 'Bông tai Porata', hexLabel: 'Bông tai Porata', icon: '💎' },
};

/** Bố cục 13 ô lục giác trên Paperdoll: cột trái 4 ô · cột phải 4 ô · hàng dưới 5 ô */
export const EQUIP_HEX_LAYOUT: { left: EquipSlot[]; right: EquipSlot[]; bottom: EquipSlot[] } = {
  left: ['fashion', 'armor', 'pants', 'boots'],
  right: ['wing', 'gloves', 'aura', 'core'],
  bottom: ['radar', 'mount', 'pet', 'special_aura', 'potara'],
};

/** Thứ tự 11 ô lục giác (0..10) */
export const EQUIP_HEX_SLOTS: EquipSlot[] = [
  ...EQUIP_HEX_LAYOUT.left,
  ...EQUIP_HEX_LAYOUT.right,
  ...EQUIP_HEX_LAYOUT.bottom,
];

/** Ánh xạ tên slot → vị trí ô lục giác (0..10), giữ tương thích code cũ */
export const NRO_SLOT_HEX_INDEX: Record<string, number> = {};
EQUIP_HEX_SLOTS.forEach((s, i) => {
  NRO_SLOT_HEX_INDEX[s] = i;
});
NRO_SLOT_HEX_INDEX.wings = NRO_SLOT_HEX_INDEX.wing;

/** Thông tin hiển thị cho từng bậc trang bị */
export const GEAR_TIERS: Record<GearTierId, { name: string; color: string }> = {
  tan_thu: { name: 'Tân Thủ', color: '#94a3b8' },
  vai_tho: { name: 'Vải Thô', color: '#4ade80' },
  luong_long: { name: 'Lưỡng Long', color: '#38bdf8' },
  kaio: { name: 'Kaio', color: '#c084fc' },
  than_linh: { name: 'Thần Linh', color: '#fbbf24' },
  huy_diet: { name: 'Hủy Diệt', color: '#fb7185' },
};

/** Nhãn + màu độ hiếm */
export const GEAR_RARITY_META: Record<Rarity, { label: string; color: string }> = {
  common: { label: 'Thường', color: '#cbd5e1' },
  uncommon: { label: 'Khá', color: '#4ade80' },
  rare: { label: 'Hiếm', color: '#38bdf8' },
  epic: { label: 'Sử thi', color: '#c084fc' },
  legend: { label: 'Huyền thoại', color: '#fde047' },
};

/** Tên tộc hiển thị */
export function raceDisplayName(race: RaceId | 'all' | undefined): string {
  if (!race || race === 'all') return 'Mọi tộc';
  if (race === 'saiyan') return 'Xayda';
  if (race === 'namek') return 'Namek';
  if (race === 'earth') return 'Trái Đất';
  return 'Frieza';
}

/** Chuẩn hóa trang bị đang mặc (bản đồ theo slot hoặc mảng cũ) thành danh sách món */
export function getEquippedItems(equipped: EquippedMap | EquipmentItem[] | undefined | null): EquipmentItem[] {
  if (!equipped) return [];
  if (Array.isArray(equipped)) return equipped.filter(Boolean) as EquipmentItem[];
  return Object.values(equipped).filter(Boolean) as EquipmentItem[];
}

/** Toàn bộ chỉ số cộng thêm từ trang bị đang mặc + set kích hoạt (đã gộp sẵn để engine dùng) */
export interface GearBonusStats {
  /** HP cộng thẳng */
  hp: number;
  /** Ki cộng thẳng */
  ki: number;
  /** Sức đánh (cận chiến) cộng thẳng */
  str: number;
  /** Khí công cộng thẳng */
  kiPow: number;
  /** % tăng sát thương chung (Sức đánh / Sát thương / ST ...) */
  dmgPct: number;
  /** % tăng sát thương chưởng khí (Khí công) */
  kiDmgPct: number;
  /** % tỉ lệ Chí mạng */
  critPct: number;
  /** % tăng sát thương đòn Chí mạng */
  critDmgPct: number;
  /** % giảm sát thương nhận vào */
  drPct: number;
  /** % hồi HP thụ động */
  hpRegenPct: number;
  /** % tăng tốc độ hồi Ki */
  kiRegenPct: number;
  /** % tăng tốc độ chạy/bay */
  speedPct: number;
  /** % xuyên giáp */
  piercePct: number;
  /** % né tránh */
  dodgePct: number;
  /** % tăng HP tối đa */
  hpMaxPct: number;
  /** % tăng Ki tối đa */
  kiMaxPct: number;
  /** Tổng Lực chiến (powerBonus) của trang bị đang mặc */
  powerBonus: number;
  /** Hệ số nhân sát thương chiêu cuối (set 5 món Songoku: X2) */
  ultDmgMult: number;
  /** % giảm hồi chiêu (set 5 món Kakarot) */
  cdReducePct: number;
  /** % sát thương hút thành Ki (set 5 món Frieza) */
  kiStealPct: number;
}

export function createEmptyGearBonus(): GearBonusStats {
  return {
    hp: 0,
    ki: 0,
    str: 0,
    kiPow: 0,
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
    hpMaxPct: 0,
    kiMaxPct: 0,
    powerBonus: 0,
    ultDmgMult: 1,
    cdReducePct: 0,
    kiStealPct: 0,
  };
}

/** Đổi số viết kiểu Việt Nam ('1.450' → 1450) */
function parseViNumber(raw: string): number {
  return parseInt(raw.replace(/\./g, ''), 10) || 0;
}

/**
 * Phân tích chuỗi mô tả tiếng Việt của trang bị / set bonus (vd: '+320 HP · +5% Giảm sát thương')
 * rồi cộng dồn các chỉ số nhận diện được vào `bonus`.
 */
export function applyGearTextToBonus(bonus: GearBonusStats, text: string): void {
  if (!text) return;
  const scan = (re: RegExp, fn: (m: RegExpExecArray) => void) => {
    re.lastIndex = 0;
    let m: RegExpExecArray | null;
    while ((m = re.exec(text)) !== null) fn(m);
  };

  // ---- Chỉ số cộng thẳng ----
  // '+2.400 HP' (không nhầm với '+12% HP tối đa')
  scan(/\+([\d.]+)\s*HP\b(?!\s*tối đa)/gi, (m) => { bonus.hp += parseViNumber(m[1]); });
  // '+360 Ki', '+14.800 Ki' (không nhầm với '+10% Hồi Ki' hay '+12% Ki tối đa')
  scan(/\+([\d.]+)\s*Ki\b(?!\s*tối đa)/g, (m) => { bonus.ki += parseViNumber(m[1]); });
  // '+520 Sức đánh', '+18 Sức đánh cơ bản', '+4.500 Sức đánh' (không nhầm với '+15% Sức đánh')
  scan(/\+([\d.]+)\s*Sức đánh/gi, (m) => { bonus.str += parseViNumber(m[1]); });
  // '+28 Khí công', '+1.450 Khí công', '+5.200 Khí công' (không nhầm với '+16% Khí công')
  scan(/\+([\d.]+)\s*Khí công/gi, (m) => { bonus.kiPow += parseViNumber(m[1]); });

  // ---- Chỉ số phần trăm ----
  scan(/\+(\d+)%\s*HP\s+tối đa/gi, (m) => { bonus.hpMaxPct += Number(m[1]); });
  // '+14% HP & Bền bỉ' (SKH Kakarot) — % HP không kèm 'tối đa'
  scan(/\+(\d+)%\s*HP\b(?!\s*tối đa)/gi, (m) => { bonus.hpMaxPct += Number(m[1]); });
  // '+6% Ki tối đa', '+26% Ki tối đa'
  scan(/\+(\d+)%\s*Ki\s+tối đa/gi, (m) => { bonus.kiMaxPct += Number(m[1]); });
  // '+18% Ki & Tái tạo' (SKH Pikkoro) — % Ki không kèm 'tối đa'
  scan(/\+(\d+)%\s*Ki\b(?!\s*tối đa)/g, (m) => { bonus.kiMaxPct += Number(m[1]); });
  scan(/\+(\d+)%\s*Khí công/gi, (m) => { bonus.kiDmgPct += Number(m[1]); });
  // '+3% Sát thương Ki', '+28% Sát thương Ki'
  scan(/\+(\d+)%\s*(?:Sát thương|ST)\s+Ki\b/gi, (m) => { bonus.kiDmgPct += Number(m[1]); });
  scan(/\+(\d+)%\s*Sức đánh/gi, (m) => { bonus.dmgPct += Number(m[1]); });
  scan(/\+(\d+)%\s*ST\s+chí mạng/gi, (m) => { bonus.critDmgPct += Number(m[1]); });
  scan(/\+(\d+)%\s*Chí mạng/gi, (m) => { bonus.critPct += Number(m[1]); });
  scan(/\+(\d+)%\s*Giảm sát thương/gi, (m) => { bonus.drPct += Number(m[1]); });
  scan(/Giảm\s+(\d+)%\s*sát thương nhận/gi, (m) => { bonus.drPct += Number(m[1]); });
  scan(/\+(\d+)%\s*Hồi HP/gi, (m) => { bonus.hpRegenPct += Number(m[1]); });
  scan(/\+(\d+)%\s*Hồi Ki/gi, (m) => { bonus.kiRegenPct += Number(m[1]); });
  // '+4% Tốc chạy', '+18% Tốc độ', '+15% Tốc độ bay/chạy'
  scan(/\+(\d+)%\s*(?:Tốc độ|Tốc bay|Tốc chạy)/gi, (m) => { bonus.speedPct += Number(m[1]); });
  scan(/\+(\d+)%\s*Xuyên giáp/gi, (m) => { bonus.piercePct += Number(m[1]); });
  scan(/\+(\d+)%\s*Né(?:\s|$|·)/gi, (m) => { bonus.dodgePct += Number(m[1]); });
  // Sát thương chung: '+28% Sát thương Kamejoko & Chưởng Ki', '+30% ST Đấm Galick', '+32% ST Death Beam', '+25% ST lên mục tiêu <40% HP'
  scan(/\+(\d+)%\s*(?:Sát thương|ST)(?!\s*(?:chí mạng|Ki\b))/gi, (m) => { bonus.dmgPct += Number(m[1]); });

  // ---- Hiệu ứng đặc biệt của set 2/4/5 món ----
  if (/X2\s+sát thương chiêu cuối/i.test(text)) bonus.ultDmgMult = Math.max(bonus.ultDmgMult, 2);
  scan(/Giảm\s+(\d+)%\s*hồi chiêu/gi, (m) => { bonus.cdReducePct += Number(m[1]); });
  scan(/Hút\s+(\d+)%\s*sát thương thành Ki/gi, (m) => { bonus.kiStealPct += Number(m[1]); });
  // 'Hồi 3% HP/s khi biến hình', 'Tự hồi 5% HP mỗi 3s'
  scan(/Hồi\s+(\d+)%\s*HP(?:\/s|\s+mỗi\s+3s)/gi, (m) => { bonus.hpRegenPct += Number(m[1]); });

  // Không để hệ số nhân chiêu cuối bị cộng dồn
  if (bonus.ultDmgMult < 1) bonus.ultDmgMult = 1;
}

export function getGearCatalogById(id: string): GearCatalogEntry | undefined {
  return NRO_EQUIPMENT_CATALOG.find((g) => g.id === id);
}

/** Lấy gearId của một món trong túi đồ (ưu tiên trường gearId, fallback theo id/ tên) */
export function getGearIdFromBagItem(item: BagItem): string | null {
  if (!item || item.category !== 'gear') return null;
  if (item.gearId && getGearCatalogById(item.gearId)) return item.gearId;
  if (item.id.startsWith('gear_')) {
    const gid = item.id.slice(5);
    if (getGearCatalogById(gid)) return gid;
  }
  const byName = NRO_EQUIPMENT_CATALOG.find((g) => g.name === item.name);
  return byName ? byName.id : null;
}

/** Tạo BagItem (category: 'gear') từ một món trong NRO_EQUIPMENT_CATALOG, có lưu gearId để mặc lại */
export function makeGearBagItem(entry: GearCatalogEntry, count = 1): BagItem {
  return {
    id: `gear_${entry.id}`,
    gearId: entry.id,
    name: entry.name,
    category: 'gear',
    count,
    rarity: entry.rarity,
    icon: entry.icon,
    desc: entry.desc,
    tier: entry.tier,
  };
}

/** Tạo EquipmentItem để gắn vào state.equipped[slot] từ một món trong NRO_EQUIPMENT_CATALOG */
export function makeEquippedItemFromCatalog(entry: GearCatalogEntry): EquipmentItem {
  return {
    slot: entry.slot,
    slotLabel: entry.slotLabel,
    name: entry.name,
    setName: entry.setName ?? (entry.setId ? GEAR_SET_BONUSES[entry.setId]?.name : undefined),
    rarity: entry.rarity,
    powerBonus: entry.powerBonus,
    icon: entry.icon,
    desc: entry.desc,
    gearId: entry.id,
    tier: entry.tier,
    requiredRace: entry.requiredRace ?? 'all',
    setId: entry.setId,
    setPieces: entry.setPieces,
    setBonusDesc: entry.setBonusDesc,
  };
}

/** Tách chuỗi desc trang bị thành các dòng: dòng bắt đầu bằng '+' là chỉ số cộng thêm, còn lại là hiệu ứng */
export function splitGearDesc(desc: string): { text: string; isStat: boolean }[] {
  if (!desc) return [];
  return desc
    .split('·')
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && !/^Set\s+\w+$/i.test(s))
    .map((text) => ({ text, isStat: /^\+/.test(text) }));
}

/** Danh sách các món catalog đang mặc trong state.equipped */
export function getEquippedCatalogEntries(equipped: EquippedMap | EquipmentItem[] | undefined | null): GearCatalogEntry[] {
  const out: GearCatalogEntry[] = [];
  const seen = new Set<string>();
  for (const eq of getEquippedItems(equipped)) {
    if (!eq || !eq.gearId || seen.has(eq.gearId)) continue;
    const entry = getGearCatalogById(eq.gearId);
    if (entry) {
      seen.add(eq.gearId);
      out.push(entry);
    }
  }
  return out;
}

/** Đếm số món cùng setId đang mặc */
export function countEquippedSetPieces(equipped: EquippedMap | EquipmentItem[] | undefined | null): Partial<Record<SetActivationId, number>> {
  const counts: Partial<Record<SetActivationId, number>> = {};
  for (const entry of getEquippedCatalogEntries(equipped)) {
    if (entry.setId) counts[entry.setId] = (counts[entry.setId] ?? 0) + 1;
  }
  return counts;
}

export interface ActiveSetBonusInfo {
  setId: SetActivationId;
  name: string;
  race: RaceId;
  /** Số món cùng set đang mặc */
  pieces: number;
  maxPieces: number;
  /** Mốc kích hoạt cao nhất hiện tại: 0 | 2 | 4 | 5 */
  tier: 0 | 2 | 4 | 5;
  piece2Active: boolean;
  piece4Active: boolean;
  piece5Active: boolean;
  /** Các dòng bonus đang có hiệu lực */
  activeBonuses: string[];
  /** Bonus kế tiếp (nếu chưa đủ 5 món) */
  nextBonus: string | null;
  nextAt: number | null;
}

function buildSetInfo(setId: SetActivationId, pieces: number): ActiveSetBonusInfo {
  const def = GEAR_SET_BONUSES[setId];
  const piece2Active = pieces >= 2;
  const piece4Active = pieces >= 4;
  const piece5Active = pieces >= 5;
  const activeBonuses: string[] = [];
  if (piece2Active) activeBonuses.push(def.piece2);
  if (piece4Active) activeBonuses.push(def.piece4);
  if (piece5Active) activeBonuses.push(def.piece5);
  const tier: 0 | 2 | 4 | 5 = piece5Active ? 5 : piece4Active ? 4 : piece2Active ? 2 : 0;
  const nextBonus = piece5Active ? null : piece4Active ? def.piece5 : piece2Active ? def.piece4 : def.piece2;
  const nextAt = piece5Active ? null : piece4Active ? 5 : piece2Active ? 4 : 2;
  return {
    setId,
    name: def.name,
    race: def.race,
    pieces,
    maxPieces: 5,
    tier,
    piece2Active,
    piece4Active,
    piece5Active,
    activeBonuses,
    nextBonus,
    nextAt,
  };
}

/** Tất cả set đang kích hoạt (từ 2 món trở lên), sắp xếp theo số món giảm dần */
export function getActiveSetBonuses(equipped: EquippedMap | EquipmentItem[] | undefined | null): ActiveSetBonusInfo[] {
  const counts = countEquippedSetPieces(equipped);
  const res: ActiveSetBonusInfo[] = [];
  (Object.keys(counts) as SetActivationId[]).forEach((setId) => {
    const pieces = counts[setId] ?? 0;
    if (pieces >= 2 && GEAR_SET_BONUSES[setId]) res.push(buildSetInfo(setId, pieces));
  });
  res.sort((a, b) => b.pieces - a.pieces);
  return res;
}

/** Set chính đang kích hoạt (nhiều món nhất, ≥2 món) hoặc null */
export function getActiveSetBonusSummary(equipped: EquippedMap | EquipmentItem[] | undefined | null): ActiveSetBonusInfo | null {
  return getActiveSetBonuses(equipped)[0] ?? null;
}

/** Tính toàn bộ chỉ số cộng thêm từ trang bị catalog đang mặc + set bonus đang kích hoạt */
export function computeGearBonuses(equipped: EquippedMap | EquipmentItem[] | undefined | null): GearBonusStats {
  const bonus = createEmptyGearBonus();
  const entries = getEquippedCatalogEntries(equipped);
  for (const entry of entries) {
    bonus.powerBonus += entry.powerBonus;
    applyGearTextToBonus(bonus, entry.desc);
  }
  const counts = countEquippedSetPieces(equipped);
  (Object.keys(counts) as SetActivationId[]).forEach((setId) => {
    const pieces = counts[setId] ?? 0;
    const def = GEAR_SET_BONUSES[setId];
    if (!def) return;
    if (pieces >= 2) applyGearTextToBonus(bonus, def.piece2);
    if (pieces >= 4) applyGearTextToBonus(bonus, def.piece4);
    if (pieces >= 5) applyGearTextToBonus(bonus, def.piece5);
  });
  return bonus;
}

/** Xác định bảng drop trang bị phù hợp với quái/Boss vừa bị hạ */
export function resolveDropTableForMob(mobId: string, mobName: string, isBoss: boolean, theme: string): DropTableEntry | null {
  const find = (id: string) => DROP_TABLES.find((t) => t.sourceId === id) ?? null;
  if (isBoss) {
    if (/Hủy Diệt/i.test(mobName)) return find('boss_destruction');
    return find('boss_ancient_dragon');
  }
  if (mobId.startsWith('mob_kame_')) return find('mob_beach');
  if (theme === 'namek' || theme === 'desert' || theme === 'mountain') return find('mob_namek_frieza');
  return find('mob_dragon_cave');
}

/** Tung xúc xắc rơi trang bị theo bảng drop; trả về món catalog rơi được hoặc null */
export function rollGearDrop(
  table: DropTableEntry | null,
  race: RaceId,
  rng: () => number = Math.random
): GearCatalogEntry | null {
  if (!table) return null;
  if (rng() >= table.gearDropChance) return null;
  const pool = NRO_EQUIPMENT_CATALOG.filter((g) => {
    if (!table.tierPool.includes(g.tier)) return false;
    if (g.requiredRace && g.requiredRace !== 'all' && g.requiredRace !== race) return false;
    // Món SKH (có setId) chỉ rơi từ bảng drop có setPool tương ứng
    if (g.setId) {
      if (!table.setPool && !table.isBoss) return false;
      if (table.setPool && !table.setPool.includes(g.setId)) return false;
    }
    return true;
  });
  if (pool.length === 0) return null;
  return pool[Math.floor(rng() * pool.length)] ?? null;
}

/** Nhãn + màu thông báo theo độ hiếm (vàng: legend, tím: epic) */
export function gearRarityTag(rarity: string): { label: string; color: string } {
  switch (rarity) {
    case 'legend':
      return { label: '🌟 [VÀNG]', color: '#fde047' };
    case 'epic':
      return { label: '🟣 [TÍM]', color: '#c084fc' };
    case 'rare':
      return { label: '🔷 [HIẾM]', color: '#38bdf8' };
    case 'uncommon':
      return { label: '🟢 [KHÁ]', color: '#4ade80' };
    default:
      return { label: '⚪ [CƠ BẢN]', color: '#cbd5e1' };
  }
}

/** Vật phẩm KHÔNG cộng dồn trong túi: trang bị / cải trang / bông tai thuộc catalog (mỗi món 1 ô riêng) */
export function isGearCatalogId(idOrGearId: string): boolean {
  const gid = idOrGearId.startsWith('gear_') ? idOrGearId.slice(5) : idOrGearId;
  return Boolean(getGearCatalogById(gid));
}

/** Trả về ID ảnh icon PNG trong /assets/ui/gear/ nếu vật phẩm có icon thật (null = dùng emoji) */
export function getGearIconId(idOrGearId: string): string | null {
  if (!idOrGearId) return null;
  const gid = idOrGearId.startsWith('gear_') ? idOrGearId.slice(5) : idOrGearId;
  if (gid === 'potara_shard' || gid === 'skh_chest') return gid;
  return getGearCatalogById(gid) ? gid : null;
}

/** Metadata các nguyên liệu rơi thêm theo DROP_TABLES.bonusDrops */
export const BONUS_DROP_META: Record<
  string,
  { name: string; icon: string; rarity: Rarity; category: 'consumable' | 'material' | 'bag'; desc: string }
> = {
  copper_ore: { name: 'Quặng Đồng', icon: '🪨', rarity: 'uncommon', category: 'material', desc: 'Nguyên liệu rèn cường hóa trang bị.' },
  hp_pot: { name: 'Thuốc hồi máu', icon: '🧪', rarity: 'common', category: 'consumable', desc: 'Hồi 50% HP (phím 4).' },
  shard_forge: { name: 'Mảnh rèn tuyệt phẩm', icon: '🔩', rarity: 'rare', category: 'material', desc: 'Dùng nâng cấp trang bị tại Lò rèn.' },
  capsule: { name: 'Viên Nang Capsule', icon: '💊', rarity: 'rare', category: 'bag', desc: 'Mở trong mục Xưởng (K) nhận quà ngẫu nhiên.' },
  gem_stun: { name: 'Ngọc Choáng SS1', icon: '💎', rarity: 'epic', category: 'material', desc: 'Khảm vào găng tay tăng tỉ lệ choáng.' },
  shard_pet: { name: 'Mảnh đệ tử', icon: '🧩', rarity: 'epic', category: 'material', desc: 'Đổi gói mảnh hồn đệ Hiếm (200) / Sử thi (600).' },
  potara_shard: { name: 'Mảnh Bông tai Porata', icon: '💍', rarity: 'legend', category: 'material', desc: 'Ghép Bông tai Porata Cấp 1–3 để hợp thể Đệ tử.' },
  egg_normal: { name: 'Trứng Đệ Tử Thường', icon: '🥚', rarity: 'rare', category: 'consumable', desc: 'Nở ngẫu nhiên 1 trong 4 hành tinh: Đệ tử Xayda, Namek, Trái Đất hoặc Frieza.' },
  egg_mythic: { name: 'Trứng Đệ Tử Xịn', icon: '🌟', rarity: 'legend', category: 'consumable', desc: 'Nở ngẫu nhiên 1 trong 3 Đệ tử Thần Thoại: Mabư Jin, Broly hoặc Super Buu.' },
  mythic_egg_shard: { name: 'Mảnh Trứng Thần Thoại', icon: '🔮', rarity: 'legend', category: 'material', desc: 'Ghép 10 mảnh thành 1 Trứng Đệ Tử Xịn trong tab Đệ tử → Dự bị.' },
  disciple_skill_scroll: { name: 'Sách Đổi Chiêu Đệ', icon: '📜', rarity: 'epic', category: 'consumable', desc: 'Đổi ngẫu nhiên chiêu trong Ô chiêu đã mở của Đệ tử.' },
};

export interface BonusDropRoll {
  id: string;
  name: string;
  icon: string;
  rarity: Rarity;
  category: 'consumable' | 'material' | 'bag';
  desc: string;
  count: number;
}

/** Tung xúc xắc các nguyên liệu rơi thêm (bonusDrops) của bảng drop */
export function rollBonusDrops(table: DropTableEntry | null, rng: () => number = Math.random): BonusDropRoll[] {
  if (!table) return [];
  const out: BonusDropRoll[] = [];
  for (const b of table.bonusDrops || []) {
    if (rng() >= b.chance) continue;
    const meta = BONUS_DROP_META[b.itemId];
    if (!meta) continue;
    const count = b.minCount + Math.floor(rng() * (b.maxCount - b.minCount + 1));
    if (count <= 0) continue;
    out.push({ id: b.itemId, ...meta, count });
  }
  return out;
}

/** Mở rương SKH: chọn ngẫu nhiên 1 món Set Kích Hoạt đúng tộc nhân vật */
export function rollSkhPiece(race: RaceId, rng: () => number = Math.random): GearCatalogEntry | null {
  const pool = NRO_EQUIPMENT_CATALOG.filter((g) => Boolean(g.setId) && g.requiredRace === race);
  if (pool.length === 0) return null;
  return pool[Math.floor(rng() * pool.length)] ?? null;
}

/** Tên set kích hoạt theo tộc (Songoku / Kakarot / Pikkoro / Frieza) */
export const SET_ID_BY_RACE: Record<RaceId, 'songoku' | 'kakarot' | 'pikkoro' | 'frieza'> = {
  earth: 'songoku',
  saiyan: 'kakarot',
  namek: 'pikkoro',
  frieza: 'frieza',
};
