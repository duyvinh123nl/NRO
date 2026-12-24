import type { Rarity } from '../types';
import { POWER_TIERS, getPowerTierByPower } from './powerTiers';

export type MobDropCategory = 'normal' | 'elite' | 'miniboss' | 'worldboss';
export type GearTierNumber = 1 | 2 | 3 | 4 | 5 | 6;

export type DropItemId =
  | 'zeni'
  | 'diamond'
  | 'hp_pot'
  | 'ki_pot'
  | 'senzu'
  | 'copper_ore'
  | 'shard_forge'
  | 'capsule'
  | 'gem_stun'
  | 'shard_pet'
  | 'potara_shard'
  | 'egg_normal'
  | 'egg_mythic'
  | 'mythic_egg_shard'
  | 'disciple_skill_scroll'
  | 'dragon_ball'
  | 'skh_chest';

export interface GearCatalogEntry {
  id: string;
  name: string;
  gearTier: GearTierNumber;
  rarity: Rarity;
}

export interface TierCategoryDropRate {
  zeniMin: number;
  zeniMax: number;
  diamondChance: number;
  hpPotChance: number;
  kiPotChance: number;
  senzuChance: number;
  copperOreChance: number;
  shardForgeChance: number;
  capsuleChance: number;
  gemStunChance: number;
  shardPetChance: number;
  potaraShardChance: number;
  eggNormalChance: number;
  mythicEggShardChance: number;
  eggMythicChance: number;
  skillScrollChance: number;
  gearChance: number;
  guaranteedGearCount: number;
  rareOrEpicGearShare: number; // 0..1 trong số trang bị rơi
  skhChestChance: number;
  highDragonBallChance: number; // 4-7 sao
  lowDragonBallChance: number; // 1-3 sao
}

export interface GroundDropItem {
  id: string;
  kind: 'zeni' | 'gear' | 'item';
  iconPath: string;
  name: string;
  rarity: Rarity;
  count: number;
  meta?: {
    itemId?: DropItemId;
    star?: number;
    gearTier?: GearTierNumber;
    pityTriggered?: boolean;
  };
}

export interface BossPityState {
  missesSinceRare: number;
}

export interface RollMobGroundDropsInput {
  mobTier: number;
  playerPower: number;
  category: MobDropCategory;
  /** Danh sách 58 trang bị theo bậc (1..6) từ catalog game */
  gearCatalog?: readonly GearCatalogEntry[];
  /** Hệ số sự kiện (vd: 1.5 cho x1.5 drop) */
  eventMult?: number;
  /** Trạng thái pity hiện tại của người chơi cho Boss */
  pity?: BossPityState;
  /** RNG tùy chỉnh để test deterministic (mặc định Math.random) */
  rng?: () => number;
}

export interface RollMobGroundDropsResult {
  drops: GroundDropItem[];
  penaltyMult: number;
  nextPity: BossPityState;
}

const ITEM_META: Record<
  Exclude<DropItemId, 'zeni'>,
  { name: string; rarity: Rarity; minCount: number; maxCount: number }
> = {
  diamond: { name: 'Kim Cương', rarity: 'rare', minCount: 1, maxCount: 2 },
  hp_pot: { name: 'Bình HP', rarity: 'common', minCount: 1, maxCount: 3 },
  ki_pot: { name: 'Bình KI', rarity: 'common', minCount: 1, maxCount: 3 },
  senzu: { name: 'Đậu Thần', rarity: 'uncommon', minCount: 1, maxCount: 3 },
  copper_ore: { name: 'Quặng Đồng', rarity: 'common', minCount: 1, maxCount: 4 },
  shard_forge: { name: 'Mảnh Rèn', rarity: 'uncommon', minCount: 1, maxCount: 3 },
  capsule: { name: 'Capsule Hoi-Poi', rarity: 'uncommon', minCount: 1, maxCount: 2 },
  gem_stun: { name: 'Ngọc Choáng', rarity: 'rare', minCount: 1, maxCount: 1 },
  shard_pet: { name: 'Mảnh Hồn Đệ', rarity: 'rare', minCount: 1, maxCount: 2 },
  potara_shard: { name: 'Mảnh Bông Tai Potara', rarity: 'epic', minCount: 1, maxCount: 2 },
  egg_normal: { name: 'Trứng Đệ Tử Thường', rarity: 'rare', minCount: 1, maxCount: 1 },
  egg_mythic: { name: 'Trứng Đệ Tử Thần Thoại', rarity: 'legend', minCount: 1, maxCount: 1 },
  mythic_egg_shard: { name: 'Mảnh Trứng Thần Thoại', rarity: 'epic', minCount: 1, maxCount: 3 },
  disciple_skill_scroll: { name: 'Cuộn Chiêu Đệ Tử', rarity: 'epic', minCount: 1, maxCount: 1 },
  dragon_ball: { name: 'Ngọc Rồng', rarity: 'legend', minCount: 1, maxCount: 1 },
  skh_chest: { name: 'Rương Set Kích Hoạt', rarity: 'legend', minCount: 1, maxCount: 1 },
};

const FALLBACK_GEAR_BY_TIER: Record<GearTierNumber, GearCatalogEntry[]> = {
  1: [
    { id: 'tan_thu_armor', name: 'Giáp Tân Thủ', gearTier: 1, rarity: 'common' },
    { id: 'tan_thu_pants', name: 'Quần Tân Thủ', gearTier: 1, rarity: 'common' },
  ],
  2: [
    { id: 'luong_long_armor', name: 'Giáp Lưỡng Long', gearTier: 2, rarity: 'uncommon' },
    { id: 'luong_long_gloves', name: 'Găng Lưỡng Long', gearTier: 2, rarity: 'uncommon' },
  ],
  3: [
    { id: 'kaio_armor', name: 'Giáp Kaio', gearTier: 3, rarity: 'rare' },
    { id: 'kaio_boots', name: 'Giày Kaio', gearTier: 3, rarity: 'rare' },
  ],
  4: [
    { id: 'than_linh_armor', name: 'Giáp Thần Linh', gearTier: 4, rarity: 'epic' },
    { id: 'than_linh_pants', name: 'Quần Thần Linh', gearTier: 4, rarity: 'epic' },
  ],
  5: [
    { id: 'huy_diet_armor', name: 'Giáp Hủy Diệt', gearTier: 5, rarity: 'legend' },
    { id: 'huy_diet_gloves', name: 'Găng Hủy Diệt', gearTier: 5, rarity: 'legend' },
  ],
  6: [
    { id: 'thien_su_armor', name: 'Giáp Thiên Sứ', gearTier: 6, rarity: 'legend' },
    { id: 'thien_su_boots', name: 'Giày Thiên Sứ', gearTier: 6, rarity: 'legend' },
  ],
};

function mapPlayerTierToGearTier(playerTier: number): GearTierNumber {
  if (playerTier <= 2) return 1;
  if (playerTier <= 4) return 2;
  if (playerTier <= 6) return 3;
  if (playerTier <= 8) return 4;
  if (playerTier <= 10) return 5;
  return 6;
}

function buildTierRates(tier: number): Record<MobDropCategory, TierCategoryDropRate> {
  const t = Math.max(1, Math.min(12, Math.round(tier)));
  const scale = Math.pow(2.15, t - 1);
  const hasPotara = t >= 5;
  const hasSkhMini = t >= 6;
  const hasMythicEgg = t >= 9;
  const endScale = Math.max(0, t - 4) / 8; // 0..1

  const normal: TierCategoryDropRate = {
    zeniMin: Math.round(45 * scale),
    zeniMax: Math.round(110 * scale),
    diamondChance: 0,
    hpPotChance: 0,
    kiPotChance: 0,
    senzuChance: 0,
    copperOreChance: 0.2,
    shardForgeChance: 0,
    capsuleChance: 0,
    gemStunChance: 0,
    shardPetChance: 0,
    potaraShardChance: 0,
    eggNormalChance: 0,
    mythicEggShardChance: 0,
    eggMythicChance: 0,
    skillScrollChance: 0,
    gearChance: 0.06,
    guaranteedGearCount: 0,
    rareOrEpicGearShare: 0.08,
    skhChestChance: 0,
    highDragonBallChance: 0,
    lowDragonBallChance: 0,
  };

  const elite: TierCategoryDropRate = {
    zeniMin: Math.round(normal.zeniMin * 2.5),
    zeniMax: Math.round(normal.zeniMax * 2.6),
    diamondChance: 0,
    hpPotChance: 0,
    kiPotChance: 0,
    senzuChance: 0,
    copperOreChance: 0.4,
    shardForgeChance: 0,
    capsuleChance: 0,
    gemStunChance: 0,
    shardPetChance: 0,
    potaraShardChance: 0,
    eggNormalChance: 0,
    mythicEggShardChance: 0,
    eggMythicChance: 0,
    skillScrollChance: 0,
    gearChance: 0.16,
    guaranteedGearCount: 0,
    rareOrEpicGearShare: 0.22,
    skhChestChance: 0,
    highDragonBallChance: 0,
    lowDragonBallChance: 0,
  };

  const miniboss: TierCategoryDropRate = {
    zeniMin: Math.round(normal.zeniMin * 4.5),
    zeniMax: Math.round(normal.zeniMax * 5.0),
    diamondChance: 0,
    hpPotChance: 0,
    kiPotChance: 0,
    senzuChance: 0,
    copperOreChance: 0.55,
    shardForgeChance: 0,
    capsuleChance: 0,
    gemStunChance: 0,
    shardPetChance: 0,
    potaraShardChance: 0,
    eggNormalChance: 0,
    mythicEggShardChance: 0,
    eggMythicChance: 0,
    skillScrollChance: 0,
    gearChance: 0.45,
    guaranteedGearCount: 0,
    rareOrEpicGearShare: 0.45,
    skhChestChance: 0,
    highDragonBallChance: 0,
    lowDragonBallChance: 0,
  };

  const worldboss: TierCategoryDropRate = {
    zeniMin: Math.round(normal.zeniMin * 12),
    zeniMax: Math.round(normal.zeniMax * 16),
    diamondChance: 0.45,
    hpPotChance: 0,
    kiPotChance: 0,
    senzuChance: 0.65,
    copperOreChance: 0.9,
    shardForgeChance: 0.75,
    capsuleChance: 0.6,
    gemStunChance: 0.35,
    shardPetChance: 0.45,
    potaraShardChance: hasPotara ? 0.42 : 0.1,
    eggNormalChance: 0.22,
    mythicEggShardChance: t >= 6 ? 0.22 + endScale * 0.28 : 0.05,
    eggMythicChance: hasMythicEgg ? 0.03 + ((t - 9) / 3) * 0.05 : 0,
    skillScrollChance: 0.25,
    gearChance: 1,
    guaranteedGearCount: t >= 10 ? 2 : 1,
    rareOrEpicGearShare: 0.75,
    skhChestChance: t >= 5 ? 0.15 + endScale * 0.22 : 0.05,
    highDragonBallChance: 0.22,
    lowDragonBallChance: 0.06 + endScale * 0.08,
  };

  return { normal, elite, miniboss, worldboss };
}

export const DROP_RATE_BY_TIER: Record<
  number,
  Record<MobDropCategory, TierCategoryDropRate>
> = Object.fromEntries(
  Array.from({ length: POWER_TIERS.length }, (_, i) => [i + 1, buildTierRates(i + 1)]),
);

/**
 * Hệ số chống farm quái cấp thấp:
 * Khi playerTier - mobTier >= 3, giảm mạnh tỉ lệ rớt đồ quý / trang bị / ngọc rồng.
 */
export function getDropPenaltyMultiplier(playerTier: number, mobTier: number): number {
  const diff = playerTier - mobTier;
  if (diff < 3) return 1;
  if (diff === 3) return 0.35;
  if (diff === 4) return 0.15;
  return 0.05;
}

function randInt(rng: () => number, min: number, max: number): number {
  if (max <= min) return min;
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pickGearForTier(
  gearTier: GearTierNumber,
  preferHighRarity: boolean,
  gearCatalog: readonly GearCatalogEntry[] | undefined,
  rng: () => number,
): GearCatalogEntry {
  const pool =
    gearCatalog && gearCatalog.length > 0
      ? gearCatalog.filter((g) => g.gearTier === gearTier)
      : FALLBACK_GEAR_BY_TIER[gearTier];
  const candidates = pool && pool.length > 0 ? pool : FALLBACK_GEAR_BY_TIER[gearTier];

  if (preferHighRarity) {
    const high = candidates.filter(
      (g) => g.rarity === 'rare' || g.rarity === 'epic' || g.rarity === 'legend',
    );
    if (high.length > 0) {
      return high[Math.floor(rng() * high.length)];
    }
  }
  return candidates[Math.floor(rng() * candidates.length)];
}

export function rollMobGroundDrops(input: RollMobGroundDropsInput): RollMobGroundDropsResult {
  const rng = input.rng ?? Math.random;
  const mobTier = Math.max(1, Math.min(POWER_TIERS.length, Math.round(input.mobTier)));
  const playerTier = getPowerTierByPower(Math.max(0, input.playerPower), POWER_TIERS);
  const rates = DROP_RATE_BY_TIER[mobTier]?.[input.category] ?? DROP_RATE_BY_TIER[1].normal;

  const penaltyMult = getDropPenaltyMultiplier(playerTier, mobTier);
  const eventMult = Math.max(0.1, input.eventMult ?? 1);
  const rareMult = penaltyMult * eventMult;

  const isBoss = input.category === 'worldboss' || input.category === 'miniboss';
  const misses = input.pity?.missesSinceRare ?? 0;
  // Pity: mỗi lần miss tăng +1.5% (boss thế giới) hoặc +0.6% (mini-boss), trần +25%
  const pityBonus = isBoss
    ? Math.min(0.25, misses * (input.category === 'worldboss' ? 0.015 : 0.006))
    : 0;

  const drops: GroundDropItem[] = [];

  const pushItem = (
    itemId: Exclude<DropItemId, 'zeni'>,
    countOverride?: number,
    star?: number,
    pityTriggered = false,
  ) => {
    const meta = ITEM_META[itemId];
    const count = countOverride ?? randInt(rng, meta.minCount, meta.maxCount);
    const label = star ? `${meta.name} ${star}★` : meta.name;
    drops.push({
      id: star ? `${itemId}_${star}s` : itemId,
      kind: 'item',
      iconPath: `public/assets/ui/drops/${itemId}.png`,
      name: label,
      rarity: meta.rarity,
      count,
      meta: { itemId, star, pityTriggered },
    });
  };

  // 1. Zeni (giữ cảm giác rớt đều, giảm nhẹ nếu lệch bậc quá sâu)
  const zeniScale = penaltyMult < 1 ? Math.max(0.25, penaltyMult) : 1;
  const zeniAmount = Math.max(1, Math.round(randInt(rng, rates.zeniMin, rates.zeniMax) * zeniScale));
  drops.push({
    id: 'zeni',
    kind: 'zeni',
    iconPath: 'public/assets/ui/drops/zeni.png',
    name: 'Zeni',
    rarity: 'common',
    count: zeniAmount,
  });

  // 2. Tiền tệ & hồi phục
  if (rng() < Math.min(0.95, rates.diamondChance * rareMult)) pushItem('diamond');
  if (rng() < Math.min(0.95, rates.hpPotChance * eventMult)) pushItem('hp_pot');
  if (rng() < Math.min(0.95, rates.kiPotChance * eventMult)) pushItem('ki_pot');
  if (rng() < Math.min(0.95, rates.senzuChance * eventMult)) pushItem('senzu');

  // 3. Nguyên liệu rèn & đệ tử
  if (rng() < Math.min(0.95, rates.copperOreChance * rareMult)) pushItem('copper_ore');
  if (rng() < Math.min(0.95, rates.shardForgeChance * rareMult)) pushItem('shard_forge');
  if (rng() < Math.min(0.95, rates.capsuleChance * rareMult)) pushItem('capsule');
  if (rng() < Math.min(0.95, rates.gemStunChance * rareMult)) pushItem('gem_stun');
  if (rng() < Math.min(0.95, rates.shardPetChance * rareMult)) pushItem('shard_pet');
  if (rng() < Math.min(0.95, rates.potaraShardChance * rareMult)) pushItem('potara_shard');
  if (rng() < Math.min(0.95, rates.eggNormalChance * rareMult)) pushItem('egg_normal');
  if (rng() < Math.min(0.95, rates.skillScrollChance * rareMult)) pushItem('disciple_skill_scroll');

  // 4. Báu vật hiếm + Pity cho Boss
  let hitRareBossLoot = false;

  const mythicShardProb = Math.min(0.95, (rates.mythicEggShardChance + pityBonus * 0.5) * rareMult);
  if (rates.mythicEggShardChance > 0 && rng() < mythicShardProb) {
    pushItem('mythic_egg_shard', undefined, undefined, pityBonus > 0);
    hitRareBossLoot = true;
  }

  const mythicEggProb = Math.min(0.9, (rates.eggMythicChance + pityBonus * 0.25) * rareMult);
  if (rates.eggMythicChance > 0 && rng() < mythicEggProb) {
    pushItem('egg_mythic', 1, undefined, pityBonus > 0);
    hitRareBossLoot = true;
  }

  const skhProb = Math.min(0.9, (rates.skhChestChance + pityBonus * 0.4) * rareMult);
  if (rates.skhChestChance > 0 && rng() < skhProb) {
    pushItem('skh_chest', 1, undefined, pityBonus > 0);
    hitRareBossLoot = true;
  }

  const lowDbProb = Math.min(0.85, (rates.lowDragonBallChance + pityBonus * 0.2) * rareMult);
  if (rates.lowDragonBallChance > 0 && rng() < lowDbProb) {
    const star = randInt(rng, 1, 3);
    pushItem('dragon_ball', 1, star, pityBonus > 0);
    hitRareBossLoot = true;
  }

  const highDbProb = Math.min(0.9, rates.highDragonBallChance * rareMult);
  if (rates.highDragonBallChance > 0 && rng() < highDbProb) {
    const star = randInt(rng, 4, 7);
    pushItem('dragon_ball', 1, star);
  }

  // 5. Trang bị theo bậc (1..6)
  const targetGearTier = mapPlayerTierToGearTier(mobTier);
  const gearRolls =
    rates.guaranteedGearCount > 0
      ? rates.guaranteedGearCount
      : rng() < Math.min(0.95, rates.gearChance * rareMult)
        ? 1
        : 0;

  for (let i = 0; i < gearRolls; i++) {
    const preferHigh = rng() < rates.rareOrEpicGearShare;
    const gear = pickGearForTier(targetGearTier, preferHigh, input.gearCatalog, rng);
    drops.push({
      id: gear.id,
      kind: 'gear',
      iconPath: `public/assets/ui/gear/${gear.id}.png`,
      name: gear.name,
      rarity: gear.rarity,
      count: 1,
      meta: { gearTier: gear.gearTier },
    });
    if (gear.rarity === 'epic' || gear.rarity === 'legend') {
      hitRareBossLoot = true;
    }
  }

  const nextPity: BossPityState = isBoss
    ? { missesSinceRare: hitRareBossLoot ? 0 : misses + 1 }
    : { missesSinceRare: misses };

  return { drops, penaltyMult, nextPity };
}