import {
  BagItem,
  DiscipleDef,
  EquipmentItem,
  EquipSlot,
  FloatingDamage,
  GameState,
  LootBagView,
  LootEntry,
  MinimapSnapshot,
  MobHudProjection,
  RaceId,
  Rarity,
} from '../types';
import {
  computeGearBonuses,
  ensureStarterGear,
  EQUIP_SLOTS,
  getActiveSetBonusSummary,
  getActiveSetBonuses,
  getGearCatalogById,
  getGearIdFromBagItem,
  gearRarityTag,
  makeEquippedItemFromCatalog,
  makeGearBagItem,
  pickNpcDialogue,
  raceDisplayName,
  RACES,
  resolveDropTableForMob,
  rollBonusDrops,
  rollGearDrop,
  rollSkhPiece,
  buildDiscipleSkills,
  computeCombatTnAndPowerGain,
  createDiscipleFromTemplate,
  BONUS_DROP_META,
  calcBalancedDiscipleStats,
  DISCIPLE_STAT_PROFILES,
  type DiscipleGearBonuses,
  type DiscipleProfileId,
  DISCIPLE_GEAR_SLOTS,
  EXPANDED_WAYPOINTS,
  getPlanetForZoneId,
  getWaypointById,
  getWaypointWarpCost,
  getWaypointsForPlanet,
  PLANET_TABS,
  WAYPOINTS,
  DISCIPLE_POWER_TIERS,
  DISCIPLE_SKILL_UNLOCK_POWERS,
  DISCIPLE_TRAIN_ATK_PCT_PER_POINT,
  DISCIPLE_TRAIN_HP_PER_POINT,
  DISCIPLE_TRAIN_KI_PER_POINT,
  DISCIPLE_TRAIN_RESET_COST,
  EGG_MYTHIC_POOL,
  EGG_NORMAL_POOL,
  EGG_NORMAL_RARITY,
  FUSION_REQ_DISCIPLE_POWER,
  FUSION_REQ_PLAYER_POWER,
  getDisciplePowerTierInfo,
  getFusionTitle,
  getPowerTierInfo,
  inferDiscipleFaction,
  MYTHIC_FUSION_PERKS,
  normalizeDisciple,
  POWER_TIERS,
  rollDiscipleSkill,
  type ActiveSetBonusInfo,
  type GearBonusStats,
  type GearCatalogEntry,
} from '../data/gameData';
import type { RemotePlayerState } from '../net/multiplayer';
import { SoundEngine } from './sound';
import { KI_RAMPS, PixelFXLayer } from './pixelfx';

const DIR8_NAMES = [
  'front',
  'front_left',
  'left',
  'back_left',
  'back',
  'back_right',
  'right',
  'front_right',
] as const;

const EARTH_SUPER_KAME_RAMP: readonly string[] = ['#1e3a8a', '#2563eb', '#60a5fa', '#bfdbfe', '#eff6ff', '#ffffff'];

let earthSpritesCache: Record<string, HTMLImageElement> | null = null;
function getEarthSprites(): Record<string, HTMLImageElement> {
  if (earthSpritesCache) return earthSpritesCache;
  earthSpritesCache = {};
  for (const name of DIR8_NAMES) {
    const img = new Image();
    img.src = `/assets/sprites/earth/${name}.png`;
    earthSpritesCache[name] = img;
  }
  return earthSpritesCache;
}

// Bộ 10 dải sprite 16-bit chiến binh Namek (4 frame ngang / file)
type NamekSheetKey = 'down' | 'up' | 'right' | 'action' | 'giant_transform' | 'flurry' | 'cast_masenko' | 'cast_heal' | 'cast_chocolate' | 'cast_mafuba';
const NAMEK_SPRITE_SHEETS: Record<NamekSheetKey, { src: string; cw: number; ch: number }> = {
  down: { src: '/assets/sprites/namek/walk_down.png', cw: 162, ch: 219 },
  up: { src: '/assets/sprites/namek/walk_up.png', cw: 151, ch: 220 },
  right: { src: '/assets/sprites/namek/walk_right.png', cw: 180, ch: 215 },
  action: { src: '/assets/sprites/namek/action.png', cw: 230, ch: 216 },
  giant_transform: { src: '/assets/sprites/namek/giant_transform.png', cw: 231, ch: 246 },
  flurry: { src: '/assets/sprites/namek/flurry.png', cw: 216, ch: 219 },
  cast_masenko: { src: '/assets/sprites/namek/cast_masenko.png', cw: 238, ch: 221 },
  cast_heal: { src: '/assets/sprites/namek/cast_heal.png', cw: 184, ch: 236 },
  cast_chocolate: { src: '/assets/sprites/namek/cast_chocolate.png', cw: 240, ch: 228 },
  cast_mafuba: { src: '/assets/sprites/namek/cast_mafuba.png', cw: 232, ch: 226 },
};
const NAMEK_SHEET_FRAMES = 4;
const namekSpriteCache: Partial<Record<NamekSheetKey, HTMLImageElement>> = {};
function getNamekSprite(key: NamekSheetKey): HTMLImageElement {
  if (!namekSpriteCache[key]) {
    const im = new Image();
    im.src = NAMEK_SPRITE_SHEETS[key].src;
    namekSpriteCache[key] = im;
  }
  return namekSpriteCache[key]!;
}
function preloadNamekAssets() {
  (Object.keys(NAMEK_SPRITE_SHEETS) as NamekSheetKey[]).forEach((k) => getNamekSprite(k));
  (Object.keys(SUMMON_SPRITE_SRCS) as SummonSpriteKey[]).forEach((k) => getSummonSprite(k));
}

// Bộ 10 sprite sheet 16-bit chiến binh Trái Đất (4 dải đi/đánh + 6 dải tung chiêu)
type EarthSheetKey =
  | 'walk_down'
  | 'walk_up'
  | 'walk_right'
  | 'action'
  | 'cast_kame'
  | 'cast_solar'
  | 'cast_teleport'
  | 'cast_spirit_bomb'
  | 'cast_kaioken'
  | 'cast_hypnosis'
  | 'hurt';
const EARTH_SPRITE_SHEETS: Record<EarthSheetKey, { src: string; cw: number; ch: number; frames: number }> = {
  walk_down: { src: '/assets/sprites/earth/walk_down.png', cw: 132, ch: 232, frames: 4 },
  walk_up: { src: '/assets/sprites/earth/walk_up.png', cw: 122, ch: 233, frames: 4 },
  walk_right: { src: '/assets/sprites/earth/walk_right.png', cw: 164, ch: 222, frames: 4 },
  action: { src: '/assets/sprites/earth/action.png', cw: 233, ch: 228, frames: 4 },
  cast_kame: { src: '/assets/sprites/earth/cast_kame.png', cw: 240, ch: 228, frames: 4 },
  cast_solar: { src: '/assets/sprites/earth/cast_solar.png', cw: 152, ch: 229, frames: 2 },
  cast_teleport: { src: '/assets/sprites/earth/cast_teleport.png', cw: 177, ch: 233, frames: 2 },
  cast_spirit_bomb: { src: '/assets/sprites/earth/cast_spirit_bomb.png', cw: 184, ch: 227, frames: 4 },
  cast_kaioken: { src: '/assets/sprites/earth/cast_kaioken.png', cw: 172, ch: 229, frames: 2 },
  cast_hypnosis: { src: '/assets/sprites/earth/cast_hypnosis.png', cw: 175, ch: 230, frames: 2 },
  hurt: { src: '/assets/sprites/earth/hurt.png', cw: 208, ch: 230, frames: 4 },
};
const earthSpriteCache: Partial<Record<EarthSheetKey, HTMLImageElement>> = {};
function getEarthSprite(key: EarthSheetKey): HTMLImageElement {
  if (!earthSpriteCache[key]) {
    const im = new Image();
    im.src = EARTH_SPRITE_SHEETS[key].src;
    earthSpriteCache[key] = im;
  }
  return earthSpriteCache[key]!;
}
function preloadEarthAssets() {
  (Object.keys(EARTH_SPRITE_SHEETS) as EarthSheetKey[]).forEach((k) => getEarthSprite(k));
}

// Bộ sprite sheet 16-bit tộc Frieza (Băng Giá): đi 8 frame + idle + action/hurt/các dáng tung chiêu (fallback về idle nếu chưa tải xong)
type FriezaSheetKey =
  | 'walk_down'
  | 'walk_up'
  | 'walk_right'
  | 'idle'
  | 'action'
  | 'hurt'
  | 'cast_beam'
  | 'cast_saucer'
  | 'cast_sky'
  | 'cast_telekinesis';
const FRIEZA_SPRITE_SHEETS: Record<FriezaSheetKey, { src: string; cw: number; ch: number; frames: number }> = {
  walk_down: { src: '/assets/sprites/frieza/walk_down.png', cw: 149, ch: 238, frames: 8 },
  walk_up: { src: '/assets/sprites/frieza/walk_up.png', cw: 138, ch: 238, frames: 8 },
  walk_right: { src: '/assets/sprites/frieza/walk_right.png', cw: 157, ch: 238, frames: 8 },
  idle: { src: '/assets/sprites/frieza/idle.png', cw: 193, ch: 238, frames: 1 },
  action: { src: '/assets/sprites/frieza/action.png', cw: 288, ch: 238, frames: 4 },
  hurt: { src: '/assets/sprites/frieza/hurt.png', cw: 266, ch: 238, frames: 4 },
  cast_beam: { src: '/assets/sprites/frieza/cast_beam.png', cw: 256, ch: 238, frames: 2 },
  cast_saucer: { src: '/assets/sprites/frieza/cast_saucer.png', cw: 314, ch: 238, frames: 2 },
  cast_sky: { src: '/assets/sprites/frieza/cast_sky.png', cw: 198, ch: 238, frames: 3 },
  cast_telekinesis: { src: '/assets/sprites/frieza/cast_telekinesis.png', cw: 204, ch: 238, frames: 1 },
};
const friezaSpriteCache: Partial<Record<FriezaSheetKey, HTMLImageElement>> = {};
const friezaGoldenSpriteCache: Partial<Record<FriezaSheetKey, HTMLImageElement>> = {};

// ---- Bộ Bay 4 hướng (phím F) cho Namek, Trái Đất, Frieza & Golden Frieza ----
type RaceFlyGroup = 'namek' | 'earth' | 'frieza' | 'frieza_golden';
type RaceFlyDir = 'hover' | 'right' | 'front' | 'back';
const RACE_FLY_SHEETS: Record<RaceFlyGroup, Record<RaceFlyDir, { src: string; cw: number; ch: number; scale: number }>> = {
  earth: {
    hover: { src: '/assets/sprites/earth/fly_hover.png', cw: 131, ch: 232, scale: 0.96 },
    right: { src: '/assets/sprites/earth/fly_right.png', cw: 231, ch: 188, scale: 0.72 },
    front: { src: '/assets/sprites/earth/fly_front.png', cw: 184, ch: 193, scale: 0.80 },
    back:  { src: '/assets/sprites/earth/fly_back.png',  cw: 155, ch: 225, scale: 0.92 },
  },
  namek: {
    hover: { src: '/assets/sprites/namek/fly_hover.png', cw: 188, ch: 254, scale: 1.00 },
    right: { src: '/assets/sprites/namek/fly_right.png', cw: 248, ch: 155, scale: 0.58 },
    front: { src: '/assets/sprites/namek/fly_front.png', cw: 233, ch: 195, scale: 0.78 },
    back:  { src: '/assets/sprites/namek/fly_back.png',  cw: 213, ch: 245, scale: 0.94 },
  },
  frieza: {
    hover: { src: '/assets/sprites/frieza/fly_hover.png', cw: 128, ch: 224, scale: 0.96 },
    right: { src: '/assets/sprites/frieza/fly_right.png', cw: 232, ch: 105, scale: 0.43 },
    front: { src: '/assets/sprites/frieza/fly_front.png', cw: 193, ch: 197, scale: 0.80 },
    back:  { src: '/assets/sprites/frieza/fly_back.png',  cw: 148, ch: 227, scale: 0.94 },
  },
  frieza_golden: {
    hover: { src: '/assets/sprites/frieza_golden/fly_hover.png', cw: 138, ch: 241, scale: 0.96 },
    right: { src: '/assets/sprites/frieza_golden/fly_right.png', cw: 238, ch: 122, scale: 0.47 },
    front: { src: '/assets/sprites/frieza_golden/fly_front.png', cw: 212, ch: 216, scale: 0.82 },
    back:  { src: '/assets/sprites/frieza_golden/fly_back.png',  cw: 138, ch: 234, scale: 0.94 },
  },
};
const raceFlyImgCache = new Map<string, HTMLImageElement>();
function getRaceFlyImg(group: RaceFlyGroup, dir: RaceFlyDir): HTMLImageElement {
  const k = `${group}_${dir}`;
  let im = raceFlyImgCache.get(k);
  if (!im) {
    im = new Image();
    im.src = RACE_FLY_SHEETS[group][dir].src;
    raceFlyImgCache.set(k, im);
  }
  return im;
}
function getFriezaSprite(key: FriezaSheetKey, golden = false): HTMLImageElement {
  const cache = golden ? friezaGoldenSpriteCache : friezaSpriteCache;
  if (!cache[key]) {
    const im = new Image();
    im.src = golden
      ? FRIEZA_SPRITE_SHEETS[key].src.replace('/sprites/frieza/', '/sprites/frieza_golden/')
      : FRIEZA_SPRITE_SHEETS[key].src;
    cache[key] = im;
  }
  return cache[key]!;
}
function preloadFriezaAssets() {
  (Object.keys(FRIEZA_SPRITE_SHEETS) as FriezaSheetKey[]).forEach((k) => {
    getFriezaSprite(k, false);
    getFriezaSprite(k, true);
  });
}
/** Lấy ảnh sheet Frieza (hoặc bản Hoàng Kim vàng-tím thật) kèm fallback về idle nếu chưa tải xong */
function getFriezaSheetOrIdle(key: FriezaSheetKey, golden = false): { key: FriezaSheetKey; img: HTMLImageElement } {
  const img = getFriezaSprite(key, golden);
  if (img.complete && img.naturalWidth > 0) return { key, img };
  if (golden) {
    const baseImg = getFriezaSprite(key, false);
    if (baseImg.complete && baseImg.naturalWidth > 0) return { key, img: baseImg };
  }
  return { key: 'idle', img: getFriezaSprite('idle', golden) };
}

// ---- Bộ sprite 7 loại đệ tử: /assets/sprites/disciples/{super_buu,mabuu_jin,broly,saiyan,namek,earth,frieza}/ ----
export type DiscipleSheetName = 'walk_down' | 'walk_up' | 'walk_right' | 'combat';
export const DISCIPLE_SPRITE_KEYS = ['saiyan', 'namek', 'earth', 'frieza', 'mabuu_jin', 'broly', 'super_buu'] as const;
export const DISCIPLE_SPRITE_SHEET_DEFS: Record<DiscipleSheetName, { src: (key: string) => string; cw: number; ch: number; frames: number }> = {
  walk_down: { src: (k) => `/assets/sprites/disciples/${k}/walk_down.png`, cw: 128, ch: 128, frames: 4 },
  walk_up: { src: (k) => `/assets/sprites/disciples/${k}/walk_up.png`, cw: 128, ch: 128, frames: 4 },
  walk_right: { src: (k) => `/assets/sprites/disciples/${k}/walk_right.png`, cw: 128, ch: 128, frames: 4 },
  combat: { src: (k) => `/assets/sprites/disciples/${k}/combat.png`, cw: 128, ch: 128, frames: 4 },
};
const discipleSpriteCache = new Map<string, HTMLImageElement>();
export function getDiscipleSprite(spriteKey: string, sheet: DiscipleSheetName): HTMLImageElement {
  const key = `${spriteKey}/${sheet}`;
  let im = discipleSpriteCache.get(key);
  if (!im) {
    im = new Image();
    im.src = `/assets/sprites/disciples/${spriteKey}/${sheet}.png`;
    discipleSpriteCache.set(key, im);
  }
  return im;
}
export function preloadDiscipleSprites(): void {
  for (const k of DISCIPLE_SPRITE_KEYS) {
    for (const sh of Object.keys(DISCIPLE_SPRITE_SHEET_DEFS) as DiscipleSheetName[]) getDiscipleSprite(k, sh);
  }
}
export function getDisciplePortraitSrc(spriteKey: string): string {
  return `/assets/sprites/disciples/${spriteKey}/portrait.png`;
}

// Bộ 9 sprite sheet RGBA triệu hồi Tambourine (Demon Egg) & Cymbal (Dragon Egg)
const SUMMON_SPRITE_SRCS = {
  tambourine_idle: '/assets/sprites/summons/tambourine_idle.png',
  tambourine_walk: '/assets/sprites/summons/tambourine_walk.png',
  tambourine_attack: '/assets/sprites/summons/tambourine_attack.png',
  tambourine_hatch: '/assets/sprites/summons/tambourine_hatch.png',
  cymbal_idle: '/assets/sprites/summons/cymbal_idle.png',
  cymbal_walk: '/assets/sprites/summons/cymbal_walk.png',
  cymbal_attack: '/assets/sprites/summons/cymbal_attack.png',
  cymbal_roar: '/assets/sprites/summons/cymbal_roar.png',
  cymbal_hatch: '/assets/sprites/summons/cymbal_hatch.png',
} as const;
type SummonSpriteKey = keyof typeof SUMMON_SPRITE_SRCS;
const summonSpriteCache = new Map<SummonSpriteKey, HTMLImageElement>();
function getSummonSprite(key: SummonSpriteKey): HTMLImageElement {
  let im = summonSpriteCache.get(key);
  if (!im) {
    im = new Image();
    im.src = SUMMON_SPRITE_SRCS[key];
    summonSpriteCache.set(key, im);
  }
  return im;
}

// 8-direction dedicated Goku walk strips v2 (exact 2.8-head proportions)
type GokuWalkSheetKey = 'front' | 'back' | 'right' | 'front_right' | 'back_right';
const GOKU_WALK_SHEETS: Record<GokuWalkSheetKey, { src: string; cw: number; ch: number }> = {
  front: { src: '/assets/sprites/goku_walk_v2/front/atlas.png', cw: 269, ch: 457 },
  back: { src: '/assets/sprites/goku_walk_v2/back/atlas.png', cw: 253, ch: 432 },
  right: { src: '/assets/sprites/goku_walk_right_v2/atlas.png', cw: 261, ch: 425 },
  front_right: { src: '/assets/sprites/goku_walk_v2/front_right/atlas.png', cw: 262, ch: 485 },
  back_right: { src: '/assets/sprites/goku_walk_v2/back_right/atlas.png', cw: 258, ch: 460 },
};
const GOKU_WALK_ROWS: Record<
  (typeof DIR8_NAMES)[number],
  { sheet: GokuWalkSheetKey; scale: number; scaleX?: number; flipX?: boolean }
> = {
  front: { sheet: 'front', scale: 0.905 },
  back: { sheet: 'back', scale: 0.917 },
  right: { sheet: 'right', scale: 0.910 },
  left: { sheet: 'right', scale: 0.910, flipX: true },
  front_right: { sheet: 'front_right', scale: 0.885, scaleX: 1.07 },
  front_left: { sheet: 'front_right', scale: 0.885, scaleX: 1.07, flipX: true },
  back_right: { sheet: 'back_right', scale: 0.895, scaleX: 1.04 },
  back_left: { sheet: 'back_right', scale: 0.895, scaleX: 1.04, flipX: true },
};
const gokuWalkV2Cache: Partial<Record<GokuWalkSheetKey, HTMLImageElement>> = {};
function getGokuWalkV2(key: GokuWalkSheetKey): HTMLImageElement {
  if (!gokuWalkV2Cache[key]) {
    const im = new Image();
    im.src = GOKU_WALK_SHEETS[key].src;
    gokuWalkV2Cache[key] = im;
  }
  return gokuWalkV2Cache[key]!;
}

type GokuFlySheetKey = 'right' | 'front_right' | 'front' | 'back' | 'back_right' | 'hover';
const GOKU_FLY_SHEETS: Record<GokuFlySheetKey, { src: string; cw: number; ch: number; scale: number }> = {
  right: { src: '/assets/sprites/goku_fly/fly_right.png', cw: 233, ch: 164, scale: 0.64 },
  front_right: { src: '/assets/sprites/goku_fly/fly_front_right.png', cw: 212, ch: 162, scale: 0.65 },
  front: { src: '/assets/sprites/goku_fly/fly_front.png', cw: 190, ch: 231, scale: 0.68 },
  back: { src: '/assets/sprites/goku_fly/fly_back.png', cw: 166, ch: 264, scale: 0.82 },
  back_right: { src: '/assets/sprites/goku_fly/fly_back_right.png', cw: 200, ch: 246, scale: 0.78 },
  hover: { src: '/assets/sprites/goku_fly/fly_hover.png', cw: 160, ch: 267, scale: 0.91 },
};
const gokuFlyCache: Partial<Record<GokuFlySheetKey, HTMLImageElement>> = {};
function getGokuFlySheet(key: GokuFlySheetKey): HTMLImageElement {
  if (!gokuFlyCache[key]) {
    const im = new Image();
    im.src = GOKU_FLY_SHEETS[key].src;
    gokuFlyCache[key] = im;
  }
  return gokuFlyCache[key]!;
}

let gokuKameCache: Record<string, HTMLImageElement> | null = null;
function getGokuKameSprites(): Record<'side0' | 'side1' | 'side2' | 'side3' | 'frontC' | 'frontF' | 'backC' | 'backF', HTMLImageElement> {
  if (!gokuKameCache) {
    const mk = (src: string) => { const im = new Image(); im.src = src; return im; };
    gokuKameCache = {
      side0: mk('/assets/sprites/goku_kame_v3_side/frames/kame_0.png'),
      side1: mk('/assets/sprites/goku_kame_v3_side/frames/kame_1.png'),
      side2: mk('/assets/sprites/goku_kame_v3_side/frames/kame_2.png'),
      side3: mk('/assets/sprites/goku_kame_v3_side/frames/kame_3.png'),
      frontC: mk('/assets/sprites/goku_kame_v2_ud/frames/front_0.png'),
      frontF: mk('/assets/sprites/goku_kame_v2_ud/frames/front_1.png'),
      backC: mk('/assets/sprites/goku_kame_v2_ud/frames/back_0.png'),
      backF: mk('/assets/sprites/goku_kame_v2_ud/frames/back_1.png'),
    };
  }
  return gokuKameCache as Record<'side0' | 'side1' | 'side2' | 'side3' | 'frontC' | 'frontF' | 'backC' | 'backF', HTMLImageElement>;
}

const GOKU_HURT_W = 281;
const GOKU_HURT_H = 290;
let gokuHurtAtlasCache: HTMLImageElement | null = null;
function getGokuHurtAtlas(): HTMLImageElement {
  if (!gokuHurtAtlasCache) {
    gokuHurtAtlasCache = new Image();
    gokuHurtAtlasCache.src = '/assets/sprites/goku_hurt_v2/atlas.png';
  }
  return gokuHurtAtlasCache;
}

type GokuMeleeKey = 'right' | 'front' | 'back';
const GOKU_MELEE_SHEETS: Record<GokuMeleeKey, { src: string; cw: number; ch: number; scale: number }> = {
  right: { src: '/assets/sprites/goku_melee_v2/right/atlas.png', cw: 282, ch: 389, scale: 0.927 },
  front: { src: '/assets/sprites/goku_melee_v2/front/atlas.png', cw: 269, ch: 489, scale: 0.902 },
  back: { src: '/assets/sprites/goku_melee_v2/back/atlas.png', cw: 278, ch: 460, scale: 0.931 },
};
const gokuMeleeV2Cache: Partial<Record<GokuMeleeKey, HTMLImageElement>> = {};
function getGokuMeleeV2(key: GokuMeleeKey): HTMLImageElement {
  if (!gokuMeleeV2Cache[key]) {
    const im = new Image();
    im.src = GOKU_MELEE_SHEETS[key].src;
    gokuMeleeV2Cache[key] = im;
  }
  return gokuMeleeV2Cache[key]!;
}

export type TransformForm = 'none' | 'kaioken' | 'ssj' | 'ssg' | 'ui';
const TRANSFORM_DEFS: Record<
  Exclude<TransformForm, 'none'>,
  {
    label: string;
    viDesc: string;
    dmgMult: number;
    speedMult: number;
    color: string;
    glow: string;
    flashRgb: string;
    hairPal: [[number, number, number], [number, number, number], [number, number, number]];
  }
> = {
  kaioken: {
    label: 'KAIOKEN',
    viDesc: 'Giới Vương Quyền (+35% ST · +12% Tốc)',
    dmgMult: 1.35,
    speedMult: 1.12,
    color: '#ef4444',
    glow: '#fca5a5',
    flashRgb: '239, 68, 68',
    hairPal: [[52, 14, 18], [116, 24, 34], [218, 56, 64]],
  },
  ssj: {
    label: 'SUPER SAIYAN',
    viDesc: 'Siêu Xayda (+65% ST · +18% Tốc)',
    dmgMult: 1.65,
    speedMult: 1.18,
    color: '#facc15',
    glow: '#fef08a',
    flashRgb: '254, 240, 138',
    hairPal: [[182, 122, 10], [248, 202, 28], [254, 246, 154]],
  },
  ssg: {
    label: 'SUPER SAIYAN GOD',
    viDesc: 'Siêu Xayda Thần (+110% ST · +24% Tốc)',
    dmgMult: 2.1,
    speedMult: 1.24,
    color: '#f43f5e',
    glow: '#fda4af',
    flashRgb: '244, 63, 94',
    hairPal: [[134, 18, 48], [224, 28, 72], [253, 132, 156]],
  },
  ui: {
    label: 'ULTRA INSTINCT',
    viDesc: 'Bản Năng Vô Cực (+160% ST · +30% Tốc)',
    dmgMult: 2.6,
    speedMult: 1.3,
    color: '#e0f2fe',
    glow: '#7dd3fc',
    flashRgb: '224, 231, 255',
    hairPal: [[126, 146, 178], [214, 228, 246], [248, 252, 255]],
  },
};

const gokuTransformedSpriteCache = new Map<string, HTMLCanvasElement>();

type FormDirKey = 'right' | 'front' | 'back' | 'front_right' | 'back_right';
interface FormWalkSheetDef {
  src: string;
  cw: number;
  ch: number;
  idleCol: number;
  scale: number;
}
const FORM_WALK_SHEETS: Partial<Record<Exclude<TransformForm, 'none'>, Partial<Record<FormDirKey, FormWalkSheetDef>>>> = {
  ssj: {
    right: {
      src: '/assets/sprites/goku_ssj/right/atlas.png',
      cw: 236,
      ch: 414,
      idleCol: 0,
      scale: 0.93,
    },
    front: {
      src: '/assets/sprites/goku_ssj/front/atlas.png',
      cw: 210,
      ch: 418,
      idleCol: 0,
      scale: 0.93,
    },
    back: {
      src: '/assets/sprites/goku_ssj/back/atlas.png',
      cw: 208,
      ch: 414,
      idleCol: 0,
      scale: 0.93,
    },
    front_right: {
      src: '/assets/sprites/goku_ssj/front_right/atlas.png',
      cw: 236,
      ch: 414,
      idleCol: 0,
      scale: 0.93,
    },
    back_right: {
      src: '/assets/sprites/goku_ssj/back_right/atlas.png',
      cw: 220,
      ch: 416,
      idleCol: 0,
      scale: 0.93,
    },
  },
};

const FORM_HURT_SHEETS: Partial<Record<Exclude<TransformForm, 'none'>, { src: string; cw: number; ch: number; scale: number }>> = {
  ssj: {
    src: '/assets/sprites/goku_ssj/hurt/atlas.png',
    cw: 310,
    ch: 412,
    scale: 0.93,
  },
};

const FORM_MELEE_SHEETS: Partial<
  Record<Exclude<TransformForm, 'none'>, Record<GokuMeleeKey, { src: string; cw: number; ch: number; scale: number }>>
> = {
  ssj: {
    right: { src: '/assets/sprites/goku_ssj/melee_right/atlas.png', cw: 266, ch: 412, scale: 0.93 },
    front: { src: '/assets/sprites/goku_ssj/melee_front/atlas.png', cw: 212, ch: 412, scale: 0.93 },
    back: { src: '/assets/sprites/goku_ssj/melee_back/atlas.png', cw: 260, ch: 406, scale: 0.93 },
  },
};

const FORM_KAME_SHEETS: Partial<
  Record<
    Exclude<TransformForm, 'none'>,
    {
      side: { src: string; cw: number; ch: number; scale: number };
      ud: { src: string; cw: number; ch: number; scale: number };
    }
  >
> = {
  ssj: {
    side: { src: '/assets/sprites/goku_ssj/kame_side/atlas.png', cw: 242, ch: 408, scale: 0.93 },
    ud: { src: '/assets/sprites/goku_ssj/kame_ud/atlas.png', cw: 224, ch: 410, scale: 0.93 },
  },
};

const AURA_VFX_SHEETS: Partial<Record<Exclude<TransformForm, 'none'>, { src: string; cw: number; ch: number; height: number }>> = {
  ssj: {
    src: '/assets/vfx/aura_ssj/atlas.png',
    cw: 272,
    ch: 412,
    height: 186,
  },
};

const LEVITATE_ROCK_CELL = 174;
let levitateRocksCache: HTMLImageElement | null = null;
function getLevitateRocksAtlas(): HTMLImageElement {
  if (!levitateRocksCache) {
    levitateRocksCache = new Image();
    levitateRocksCache.src = '/assets/vfx/levitate_rocks/atlas.png';
  }
  return levitateRocksCache;
}

const KAME_CHARGE_CELL = 262;
let kameChargeVfxCache: HTMLImageElement | null = null;
function getKameChargeVfx(): HTMLImageElement {
  if (!kameChargeVfxCache) {
    kameChargeVfxCache = new Image();
    kameChargeVfxCache.src = '/assets/vfx/kame_charge/atlas.png';
  }
  return kameChargeVfxCache;
}

const KAME_BEAM_W = 926;
const KAME_BEAM_H = 146;
let kameBeamVfxCache: HTMLImageElement | null = null;
function getKameBeamVfx(): HTMLImageElement {
  if (!kameBeamVfxCache) {
    kameBeamVfxCache = new Image();
    kameBeamVfxCache.src = '/assets/vfx/kame_beam/atlas.png';
  }
  return kameBeamVfxCache;
}

const AURA_CYAN_W = 262;
const AURA_CYAN_H = 394;
let auraCyanVfxCache: HTMLImageElement | null = null;
function getAuraCyanVfx(): HTMLImageElement {
  if (!auraCyanVfxCache) {
    auraCyanVfxCache = new Image();
    auraCyanVfxCache.src = '/assets/vfx/aura_cyan/atlas.png';
  }
  return auraCyanVfxCache;
}

let beamTrenchVfxCache: HTMLImageElement | null = null;
function getBeamTrenchVfx(): HTMLImageElement {
  if (!beamTrenchVfxCache) {
    beamTrenchVfxCache = new Image();
    beamTrenchVfxCache.src = '/assets/vfx/beam_trench/trench.png';
  }
  return beamTrenchVfxCache;
}

const GOKU_POWERUP_W = 258;
const GOKU_POWERUP_H = 462;
let gokuPowerupCache: HTMLImageElement | null = null;
function getGokuPowerupAtlas(): HTMLImageElement {
  if (!gokuPowerupCache) {
    gokuPowerupCache = new Image();
    gokuPowerupCache.src = '/assets/sprites/goku_powerup/atlas.png';
  }
  return gokuPowerupCache;
}
const formWalkImgCache = new Map<string, HTMLImageElement>();
function getFormWalkImg(src: string): HTMLImageElement {
  let im = formWalkImgCache.get(src);
  if (!im) {
    im = new Image();
    im.src = src;
    formWalkImgCache.set(src, im);
  }
  return im;
}
// ---- Bộ VFX 16-bit cho 9 chiêu Xayda + sprite Biến Khỉ Khổng Lồ ----
const SKILL_VFX_SRCS = {
  atomic: '/assets/vfx/skills/atomic.png',
  self_destruct: '/assets/vfx/skills/self_destruct.png',
  energy_shield: '/assets/vfx/skills/energy_shield.png',
  cadic_barrage: '/assets/vfx/skills/cadic_barrage.png',
} as const;
type SkillVfxKey = keyof typeof SKILL_VFX_SRCS;
const skillVfxImgCache = new Map<SkillVfxKey, HTMLImageElement>();
function getSkillVfxImg(key: SkillVfxKey): HTMLImageElement {
  let im = skillVfxImgCache.get(key);
  if (!im) {
    im = new Image();
    im.src = SKILL_VFX_SRCS[key];
    skillVfxImgCache.set(key, im);
  }
  return im;
}
const SKILL_VFX_ANIM_SRCS = {
  atomic: '/assets/vfx/skills/atomic_anim.png',
  atomic_trail: '/assets/vfx/skills/atomic_trail_anim.png',
  atomic_impact: '/assets/vfx/skills/atomic_impact_anim.png',
  regen: '/assets/vfx/skills/regen_anim.png',
  self_destruct: '/assets/vfx/skills/self_destruct_anim.png',
  sd_ground: '/assets/vfx/skills/sd_ground_anim.png',
  sd_crater: '/assets/vfx/skills/sd_crater.png',
  shield: '/assets/vfx/skills/shield_anim.png',
  bind: '/assets/vfx/skills/bind_anim.png',
  bind_beam: '/assets/vfx/skills/bind_beam_anim.png',
  whistle: '/assets/vfx/skills/whistle_anim.png',
  whistle_buff: '/assets/vfx/skills/whistle_buff_anim.png',
  cadic: '/assets/vfx/skills/cadic_anim.png',
  cadic_trail: '/assets/vfx/skills/cadic_trail_anim.png',
  cadic_impact: '/assets/vfx/skills/cadic_impact_anim.png',
  ape_stomp: '/assets/vfx/skills/ape_stomp_anim.png',
  masenko: '/assets/vfx/skills/masenko_anim.png',
  masenko_trail: '/assets/vfx/skills/masenko_trail_anim.png',
  masenko_impact: '/assets/vfx/skills/masenko_impact_anim.png',
  namek_heal: '/assets/vfx/skills/namek_heal_anim.png',
  mafuba: '/assets/vfx/skills/mafuba_anim.png',
  flurry_vfx: '/assets/vfx/skills/flurry_vfx_anim.png',
  chocolate: '/assets/vfx/skills/chocolate_anim.png',
  chocolate_beam: '/assets/vfx/skills/chocolate_beam_anim.png',
  spirit_bomb: '/assets/vfx/skills/spirit_bomb_anim.png',
  solar_flare: '/assets/vfx/skills/solar_flare_anim.png',
  solar_stun: '/assets/vfx/skills/solar_stun_anim.png',
  hypnosis: '/assets/vfx/skills/hypnosis_anim.png',
  hypnosis_wave: '/assets/vfx/skills/hypnosis_wave_anim.png',
  hypnosis_sleep: '/assets/vfx/skills/hypnosis_sleep_anim.png',
  kaioken_aura: '/assets/vfx/skills/kaioken_aura_anim.png',
  teleport: '/assets/vfx/skills/teleport_anim.png',
  super_kame: '/assets/vfx/skills/super_kame_anim.png',
  frieza_death_beam: '/assets/vfx/skills/frieza_death_beam_anim.png',
  frieza_saucer: '/assets/vfx/skills/frieza_saucer_anim.png',
  frieza_death_ball: '/assets/vfx/skills/frieza_death_ball_anim.png',
  frieza_golden_aura: '/assets/vfx/skills/frieza_golden_aura_anim.png',
  frieza_telekinesis: '/assets/vfx/skills/frieza_telekinesis_anim.png',
  frieza_nova_strike: '/assets/vfx/skills/frieza_nova_strike_anim.png',
  frieza_supernova: '/assets/vfx/skills/frieza_supernova_anim.png',
  kame_orb: '/assets/vfx/skills/kame_orb_anim.png',
  kame_trail: '/assets/vfx/skills/kame_trail_anim.png',
  kame_impact: '/assets/vfx/skills/kame_impact_anim.png',
  spirit_gather: '/assets/vfx/skills/spirit_gather_anim.png',
  spirit_updraft: '/assets/vfx/skills/spirit_updraft_anim.png',
  spirit_fall_trail: '/assets/vfx/skills/spirit_fall_trail_anim.png',
  spirit_crater: '/assets/vfx/skills/spirit_crater.png',
} as const;
type SkillVfxAnimKey = keyof typeof SKILL_VFX_ANIM_SRCS;
const SKILL_VFX_ANIM_SIZE = 256;
const skillVfxAnimCache = new Map<SkillVfxAnimKey, HTMLImageElement>();
function getSkillVfxAnimImg(key: SkillVfxAnimKey): HTMLImageElement {
  let im = skillVfxAnimCache.get(key);
  if (!im) {
    im = new Image();
    im.src = SKILL_VFX_ANIM_SRCS[key];
    skillVfxAnimCache.set(key, im);
  }
  return im;
}
const GOKU_SKILL_CAST_SHEETS = {
  atomic: { src: '/assets/sprites/goku_skills/cast_atomic.png', cw: 187, ch: 226, dur: 0.56 },
  regen: { src: '/assets/sprites/goku_skills/cast_regen.png', cw: 195, ch: 362, dur: 3.0 },
  self_destruct: { src: '/assets/sprites/goku_skills/cast_self_destruct.png', cw: 192, ch: 239, dur: 0.86 },
  shield: { src: '/assets/sprites/goku_skills/cast_shield.png', cw: 195, ch: 227, dur: 0.54 },
  bind: { src: '/assets/sprites/goku_skills/cast_bind.png', cw: 192, ch: 226, dur: 0.58 },
  whistle: { src: '/assets/sprites/goku_skills/cast_whistle.png', cw: 132, ch: 239, dur: 0.68 },
  cadic: { src: '/assets/sprites/goku_skills/cast_cadic.png', cw: 193, ch: 221, dur: 0.44 },
} as const;
type GokuSkillCastKey = keyof typeof GOKU_SKILL_CAST_SHEETS;
const gokuSkillCastCache = new Map<GokuSkillCastKey, HTMLImageElement>();
function getGokuSkillCastImg(key: GokuSkillCastKey): HTMLImageElement {
  let im = gokuSkillCastCache.get(key);
  if (!im) {
    im = new Image();
    im.src = GOKU_SKILL_CAST_SHEETS[key].src;
    gokuSkillCastCache.set(key, im);
  }
  return im;
}
const APE_SKILL_SHEETS = {
  galick: { src: '/assets/sprites/goku_ape/ape_galick.png', cw: 265, ch: 235, dur: 0.42 },
  atomic: { src: '/assets/sprites/goku_ape/ape_atomic.png', cw: 261, ch: 236, dur: 0.56 },
  regen: { src: '/assets/sprites/goku_ape/ape_regen.png', cw: 245, ch: 237, dur: 0.78 },
  self_destruct: { src: '/assets/sprites/goku_ape/ape_self_destruct.png', cw: 259, ch: 235, dur: 0.86 },
  shield: { src: '/assets/sprites/goku_ape/ape_shield.png', cw: 268, ch: 235, dur: 0.54 },
  bind: { src: '/assets/sprites/goku_ape/ape_bind.png', cw: 260, ch: 231, dur: 0.58 },
  whistle: { src: '/assets/sprites/goku_ape/ape_whistle.png', cw: 249, ch: 244, dur: 0.68 },
  cadic: { src: '/assets/sprites/goku_ape/ape_cadic.png', cw: 272, ch: 231, dur: 0.44 },
} as const;
type ApeSkillKey = keyof typeof APE_SKILL_SHEETS;
const apeSkillCache = new Map<ApeSkillKey, HTMLImageElement>();
function getApeSkillImg(key: ApeSkillKey): HTMLImageElement {
  let im = apeSkillCache.get(key);
  if (!im) {
    im = new Image();
    im.src = APE_SKILL_SHEETS[key].src;
    apeSkillCache.set(key, im);
  }
  return im;
}
const silhouetteCache = new WeakMap<object, HTMLCanvasElement>();
function getBlackSilhouette(img: CanvasImageSource): HTMLCanvasElement | null {
  const cached = silhouetteCache.get(img as object);
  if (cached) return cached;
  let w = 0;
  let h = 0;
  if (img instanceof HTMLImageElement) {
    if (!img.complete || img.naturalWidth <= 0) return null;
    w = img.naturalWidth;
    h = img.naturalHeight;
  } else if (img instanceof HTMLCanvasElement) {
    if (img.width <= 0 || img.height <= 0) return null;
    w = img.width;
    h = img.height;
  } else {
    return null;
  }
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const cctx = c.getContext('2d');
  if (!cctx) return null;
  cctx.drawImage(img, 0, 0);
  cctx.globalCompositeOperation = 'source-in';
  cctx.fillStyle = '#000000';
  cctx.fillRect(0, 0, w, h);
  silhouetteCache.set(img as object, c);
  return c;
}

const APE_SPRITE_SRCS = {
  walk: '/assets/sprites/goku_ape/ape_walk.png',
  action: '/assets/sprites/goku_ape/ape_action.png',
  transform: '/assets/sprites/goku_ape/ape_transform.png',
} as const;
const APE_WALK_FW = 261;
const APE_WALK_FH = 298;
const APE_WALK_FRAMES = 8;
const APE_ACTION_FW = 262;
const APE_ACTION_FH = 250;
const APE_TRANSFORM_FW = 312;
const APE_TRANSFORM_FH = 339;
const APE_FRAMES = 4;
const apeSpriteImgCache = new Map<'walk' | 'action' | 'transform', HTMLImageElement>();
function getApeSpriteImg(kind: 'walk' | 'action' | 'transform'): HTMLImageElement {
  let im = apeSpriteImgCache.get(kind);
  if (!im) {
    im = new Image();
    im.src = APE_SPRITE_SRCS[kind];
    apeSpriteImgCache.set(kind, im);
  }
  return im;
}
/** Preload toàn bộ 23 dải animation & VFX Xayda ngay lúc khởi tạo để không bao giờ giật/nháy frame đầu! */
function preloadSaiyanAssets() {
  (Object.keys(SKILL_VFX_ANIM_SRCS) as SkillVfxAnimKey[]).forEach((k) => getSkillVfxAnimImg(k));
  (Object.keys(GOKU_SKILL_CAST_SHEETS) as GokuSkillCastKey[]).forEach((k) => getGokuSkillCastImg(k));
  (Object.keys(APE_SKILL_SHEETS) as ApeSkillKey[]).forEach((k) => getApeSkillImg(k));
  (['walk', 'action', 'transform'] as const).forEach((k) => getApeSpriteImg(k));
}
/** Vẽ dải 4-frame chuyển tiếp siêu mượt (giữ thân nhân vật đặc 100%, không nháy mờ giữa các frame) */
function drawSmoothStripFrame(
  ctx: CanvasRenderingContext2D,
  img: CanvasImageSource,
  cw: number,
  ch: number,
  frameCount: number,
  floatFrame: number,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  loop = false,
  baseAlpha = 1
) {
  const f0 = loop
    ? ((Math.floor(floatFrame) % frameCount) + frameCount) % frameCount
    : Math.max(0, Math.min(frameCount - 1, Math.floor(floatFrame)));
  const f1 = loop ? (f0 + 1) % frameCount : Math.min(frameCount - 1, f0 + 1);
  const frac = floatFrame - Math.floor(floatFrame);
  // Smoothstep blend mềm mại 55% cuối mỗi frame; giữ f0 đủ đậm để không bị trong suốt/nháy khi chuyển dáng
  const rawB = f0 === f1 ? 0 : Math.max(0, Math.min(1, (frac - 0.45) / 0.55));
  const blend = rawB * rawB * (3 - 2 * rawB);
  if (blend <= 0.01) {
    ctx.globalAlpha = baseAlpha;
    ctx.drawImage(img, f0 * cw, 0, cw, ch, dx, dy, dw, dh);
  } else {
    ctx.globalAlpha = baseAlpha * (1 - blend * 0.35);
    ctx.drawImage(img, f0 * cw, 0, cw, ch, dx, dy, dw, dh);
    ctx.globalAlpha = baseAlpha * blend;
    ctx.drawImage(img, f1 * cw, 0, cw, ch, dx, dy, dw, dh);
    ctx.globalAlpha = baseAlpha;
  }
}
/** Recolors ONLY Goku's dark spiky hair interior in the head region into the active transformation palette,
 *  preserving his crisp 1px outer black outline, eyebrows, eyes, gi, and boots! Cached once per sheet+form. */
function getTransformedGokuSprite(
  img: HTMLImageElement,
  cellW: number,
  cellH: number,
  form: TransformForm
): CanvasImageSource {
  if (form === 'none' || !img.complete || img.naturalWidth === 0) return img;
  const key = `${img.src}|${form}|${cellW}x${cellH}`;
  const cached = gokuTransformedSpriteCache.get(key);
  if (cached) return cached;

  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d');
  if (!c) return img;
  c.drawImage(img, 0, 0);
  const id = c.getImageData(0, 0, w, h);
  const d = id.data;
  const pal = TRANSFORM_DEFS[form].hairPal;

  const isSkin = (idx: number) => {
    const a = d[idx + 3];
    if (a < 128) return false;
    const r = d[idx], g = d[idx + 1], b = d[idx + 2];
    return r > 155 && g > 95 && r - b > 26;
  };
  const isTransparent = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return true;
    return d[(y * w + x) * 4 + 3] < 128;
  };

  // Copy original pixel buffer so neighbor checks read unmodified data
  const orig = new Uint8ClampedArray(d);
  const origIsSkin = (x: number, y: number) => {
    if (x < 0 || y < 0 || x >= w || y >= h) return false;
    const idx = (y * w + x) * 4;
    if (orig[idx + 3] < 128) return false;
    const r = orig[idx], g = orig[idx + 1], b = orig[idx + 2];
    return r > 155 && g > 95 && r - b > 26;
  };
  void isSkin;

  const maxHairY = Math.round(cellH * 0.47);
  for (let y = 0; y < h; y++) {
    const localY = y % cellH;
    if (localY > maxHairY) continue;
    for (let x = 0; x < w; x++) {
      const idx = (y * w + x) * 4;
      if (orig[idx + 3] < 128) continue;
      const r = orig[idx], g = orig[idx + 1], b = orig[idx + 2];
      const maxC = Math.max(r, g, b);
      const minC = Math.min(r, g, b);
      const sat = maxC - minC;
      // Dark charcoal/slate hair pixels (ignore orange gi, blue undershirt, white eye scleras)
      if (maxC > 92 || sat > 32) continue;
      // Keep 1px crisp outer outline touching transparent background
      if (
        isTransparent(x - 1, y) ||
        isTransparent(x + 1, y) ||
        isTransparent(x, y - 1) ||
        isTransparent(x, y + 1)
      ) {
        continue;
      }
      // Keep eyes & eyebrows touching skin pixels
      if (
        origIsSkin(x - 1, y) ||
        origIsSkin(x + 1, y) ||
        origIsSkin(x, y - 1) ||
        origIsSkin(x, y + 1) ||
        origIsSkin(x - 1, y - 1) ||
        origIsSkin(x + 1, y - 1) ||
        origIsSkin(x - 1, y + 1) ||
        origIsSkin(x + 1, y + 1)
      ) {
        continue;
      }

      // Map 3 cel-shaded luminance tiers cleanly to the transformed hair palette
      const lum = (r + g + b) / 3;
      const tier = lum > 54 ? pal[2] : lum > 26 ? pal[1] : pal[0];
      d[idx] = tier[0];
      d[idx + 1] = tier[1];
      d[idx + 2] = tier[2];
    }
  }

  c.putImageData(id, 0, 0);
  gokuTransformedSpriteCache.set(key, cv);
  return cv;
}

type MobSpriteKind =
  | 'saibaman'
  | 'dino'
  | 'pirate'
  | 'bear'
  | 'boss_dragon'
  | 'kame_crab'
  | 'kame_pirate';
const MOB_SPRITE_DEFS: Record<
  MobSpriteKind,
  { walkSrc: string; actSrc: string; wcw: number; wch: number; acw: number; ach: number; height: number }
> = {
  saibaman: {
    walkSrc: '/assets/sprites/mobs/saibaman_walk/atlas.png',
    actSrc: '/assets/sprites/mobs/saibaman_action/atlas.png',
    wcw: 248,
    wch: 277,
    acw: 280,
    ach: 279,
    height: 74,
  },
  dino: {
    walkSrc: '/assets/sprites/mobs/dino_walk/atlas.png',
    actSrc: '/assets/sprites/mobs/dino_action/atlas.png',
    wcw: 268,
    wch: 226,
    acw: 291,
    ach: 221,
    height: 76,
  },
  pirate: {
    walkSrc: '/assets/sprites/mobs/pirate_walk/atlas.png',
    actSrc: '/assets/sprites/mobs/pirate_action/atlas.png',
    wcw: 240,
    wch: 328,
    acw: 276,
    ach: 324,
    height: 92,
  },
  bear: {
    walkSrc: '/assets/sprites/mobs/bear_walk/atlas.png',
    actSrc: '/assets/sprites/mobs/bear_action/atlas.png',
    wcw: 230,
    wch: 342,
    acw: 270,
    ach: 366,
    height: 96,
  },
  boss_dragon: {
    walkSrc: '/assets/sprites/mobs/boss_dragon_walk.png',
    actSrc: '/assets/sprites/mobs/boss_dragon_attack.png',
    wcw: 264,
    wch: 243,
    acw: 270,
    ach: 244,
    height: 158,
  },
  kame_crab: {
    walkSrc: '/assets/sprites/mobs/kame_crab_walk.png',
    actSrc: '/assets/sprites/mobs/kame_crab_action.png',
    wcw: 241,
    wch: 173,
    acw: 242,
    ach: 223,
    height: 64,
  },
  kame_pirate: {
    walkSrc: '/assets/sprites/mobs/kame_pirate_walk.png',
    actSrc: '/assets/sprites/mobs/kame_pirate_action.png',
    wcw: 198,
    wch: 215,
    acw: 236,
    ach: 232,
    height: 82,
  },
};
const mobSpritesCache: Partial<Record<MobSpriteKind, { walk: HTMLImageElement; act: HTMLImageElement }>> = {};
function getMobSprites(kind: MobSpriteKind) {
  if (!mobSpritesCache[kind]) {
    const def = MOB_SPRITE_DEFS[kind];
    const walk = new Image();
    walk.src = def.walkSrc;
    const act = new Image();
    act.src = def.actSrc;
    mobSpritesCache[kind] = { walk, act };
  }
  return mobSpritesCache[kind]!;
}

const PORTRAIT_CACHE: Record<string, HTMLImageElement> = {};
function getPortraitImg(src: string): HTMLImageElement {
  if (!PORTRAIT_CACHE[src]) {
    const img = new Image();
    img.src = src;
    PORTRAIT_CACHE[src] = img;
  }
  return PORTRAIT_CACHE[src];
}

// Forged 16-bit 2D pixel-art map assets (agent-sprite-forge: binary alpha, 1px dark outline, seamless tiles)
type MapAssetKey =
  | 'grass'
  | 'dirt'
  | 'cliff'
  | 'cobble'
  | 'cave'
  | 'treeRound'
  | 'treePine'
  | 'treeRoundSway'
  | 'treePineSway'
  | 'tusk'
  | 'tuskBroken'
  | 'treeRoundStump'
  | 'treePineStump'
  | 'treeRoundBurnt'
  | 'treePineBurnt'
  | 'scorch'
  | 'mushroom'
  | 'mushroomSway'
  | 'sand'
  | 'ocean'
  | 'kameHouse'
  | 'palm1Sway'
  | 'palm2Sway'
  | 'beachProp'
  | 'cloud0'
  | 'cloud1'
  | 'cloud2'
  | 'birdFly'
  | 'crab'
  | 'masterRoshi'
  | 'nimbus'
  | 'oreCopper'
  | 'fishingPost'
  | 'chestMob'
  | 'chestBoss'
  | 'gokuFish'
  | 'senzuTree0'
  | 'senzuTree1'
  | 'senzuTree2';
const MAP_ASSET_SRCS: Record<MapAssetKey, string> = {
  grass: '/assets/map/tiles/grass.png',
  dirt: '/assets/map/tiles/dirt.png',
  cliff: '/assets/map/tiles/cliff.png',
  cobble: '/assets/map/tiles/cobble.png',
  cave: '/assets/map/dragon_cave/frames/cave_0.png',
  treeRound: '/assets/map/props/frames/prop_0.png',
  treePine: '/assets/map/props/frames/prop_1.png',
  treeRoundSway: '/assets/map/props_anim/tree_round_sway.png',
  treePineSway: '/assets/map/props_anim/tree_pine_sway.png',
  tusk: '/assets/map/props/frames/prop_2.png',
  tuskBroken: '/assets/map/props_destroyed/tusk_broken.png',
  treeRoundStump: '/assets/map/props_destroyed/tree_round_stump.png',
  treePineStump: '/assets/map/props_destroyed/tree_pine_stump.png',
  treeRoundBurnt: '/assets/map/props_destroyed/tree_round_burnt.png',
  treePineBurnt: '/assets/map/props_destroyed/tree_pine_burnt.png',
  scorch: '/assets/map/props_destroyed/scorch_mark.png',
  mushroom: '/assets/map/props/frames/prop_3.png',
  mushroomSway: '/assets/map/props_anim/mushroom_sway.png',
  sand: '/assets/map/tiles/sand.png',
  ocean: '/assets/map/tiles/ocean.png',
  kameHouse: '/assets/map/kame/kame_house.png',
  palm1Sway: '/assets/map/kame/palm1_sway.png',
  palm2Sway: '/assets/map/kame/palm2_sway.png',
  beachProp: '/assets/map/kame/beach_prop.png',
  cloud0: '/assets/map/ambient/cloud_0.png',
  cloud1: '/assets/map/ambient/cloud_1.png',
  cloud2: '/assets/map/ambient/cloud_2.png',
  birdFly: '/assets/map/ambient/bird_fly.png',
  crab: '/assets/map/ambient/crab.png',
  masterRoshi: '/assets/sprites/npcs/master_roshi.png',
  nimbus: '/assets/vfx/nimbus/nimbus.png',
  oreCopper: '/assets/map/economy/ore_copper.png',
  fishingPost: '/assets/map/economy/fishing_post.png',
  chestMob: '/assets/map/economy/chest_mob.png',
  chestBoss: '/assets/map/economy/chest_boss.png',
  gokuFish: '/assets/sprites/goku_fish/atlas.png',
  senzuTree0: '/assets/map/economy/senzu_tree_0.png',
  senzuTree1: '/assets/map/economy/senzu_tree_1.png',
  senzuTree2: '/assets/map/economy/senzu_tree_2.png',
};
let mapAssetsCache: Record<MapAssetKey, HTMLImageElement> | null = null;
function getMapAssets(): Record<MapAssetKey, HTMLImageElement> {
  if (!mapAssetsCache) {
    const out = {} as Record<MapAssetKey, HTMLImageElement>;
    for (const k of Object.keys(MAP_ASSET_SRCS) as MapAssetKey[]) {
      const im = new Image();
      im.src = MAP_ASSET_SRCS[k];
      out[k] = im;
    }
    mapAssetsCache = out;
  }
  return mapAssetsCache;
}

function getDir8FromVector(dx: number, dz: number): (typeof DIR8_NAMES)[number] {
  // In top-down 2D: +dz = down (toward viewer = front), -dz = up (away = back), -dx = left, +dx = right
  let angle = Math.atan2(-dx, dz); // 0 = front (down), PI/2 = left, PI = back (up), -PI/2 = right
  if (angle < 0) angle += Math.PI * 2;
  const idx = Math.round(angle / (Math.PI / 4)) % 8;
  return DIR8_NAMES[idx];
}

interface MobEntity {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  x: number;
  z: number;
  homeX: number;
  homeZ: number;
  speed: number;
  isBoss: boolean;
  color: string;
  respawnTimer: number;
  hitFlash: number;
  attackCd: number;
  spriteKind?: MobSpriteKind;
  facingX: number;
  moving: boolean;
  vx: number;
  vz: number;
  kbVx: number;
  kbVz: number;
  walkPhase: number;
  animSpeed: number;
  patrolPhase: number;
  attackAnimTimer: number;
  attackAnimDur: number;
  deathAnimTimer: number;
  deathAnimDur: number;
  /** Bị Trói (skill 7): đứng im hoàn toàn, không di chuyển, không tấn công */
  stunTimer: number;
  /** Bị Thói Miên (Earth skill 8): ngủ sâu bất động hoàn toàn */
  hypnosisTimer?: number;
  /** Bị Thái Dương Hạ San (Earth skill 3): choáng/mù */
  solarBlindTimer?: number;
  /** Bị Niệm Lực Bóp Nghẹt (Frieza): độ cao pixel được nhấc bổng */
  liftY?: number;
  /** Bị niệm lực khóa cứng (id phiên) */
  friezaGripId?: number;
  /** Bị biến thành kẹo Sô cô la (Namek skill 8) */
  chocolateTimer?: number;
}

interface RemotePlayerView {
  id: string;
  playerName: string;
  race: string;
  /** Vị trí nội suy hiện tại (mượt) */
  x: number;
  z: number;
  /** Vị trí đích mới nhất từ mạng */
  tx: number;
  tz: number;
  facingDir: string;
  moving: boolean;
  hp: number;
  maxHp: number;
  power: number;
  flying: boolean;
  transformForm: string;
  giantNamek: boolean;
  apeActive: boolean;
  /** Pha đi bộ / hoạt cảnh */
  walkPhase: number;
  /** Hoạt cảnh tung chiêu gần nhất */
  castSlot: number;
  castTimer: number;
  castDur: number;
  lastSeen: number;
}

interface Projectile {
  x: number;
  z: number;
  vx: number;
  vz: number;
  life: number;
  dmg: number;
  fromDisciple?: boolean;
  radius: number;
  color: string;
  kind: 'orb' | 'beam' | 'disk';
  /** Chắc chắn Chí Mạng (Atomic khi Biến Khỉ / còn critCharges, Cadic Liên Hoàn Chưởng) */
  forceCrit?: boolean;
  /** VFX 16-bit gắn kèm viên đạn */
  vfx?: 'atomic' | 'cadic' | 'masenko' | 'kame' | 'hypnosis';
  /** Góc xoay ban đầu cho VFX */
  spin?: number;
  /** Độ cao pixel so với mặt đất để đạn bay đúng từ tầm bàn tay Goku (46) / Khỉ Đột (74) */
  yOff?: number;
  /** Số mục tiêu còn có thể xuyên qua (Đĩa Tử Thần) */
  pierceLeft?: number;
  /** Các mob đã bị đạn này trúng (tránh trúng lặp 1 mob nhiều lần) */
  piercedIds?: string[];
  /** Đĩa Tử Thần Frieza (vẽ VFX frieza_saucer) */
  friezaSaucer?: boolean;
}

interface TreeProp {
  x: number;
  z: number;
  scale: number;
  variant: number;
  hp: number;
  maxHp: number;
  burnTimer: number;
  hitShake: number;
  state: 'intact' | 'falling' | 'stump';
  fallProgress: number;
  fallDir: number;
  respawnTimer: number;
}

interface MushroomProp {
  x: number;
  z: number;
  hp: number;
  destroyed: boolean;
  respawnTimer: number;
}

interface TuskProp {
  x: number;
  z: number;
  side: number;
  hp: number;
  maxHp: number;
  hitShake: number;
  burnTimer: number;
  broken: boolean;
  respawnTimer: number;
}

interface DebrisParticle {
  x: number;
  z: number;
  y: number;
  vx: number;
  vz: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  kind: 'shard' | 'leaf' | 'smoke' | 'ember';
  rockVariant?: number;
  rot?: number;
  rotSpd?: number;
}

interface ScorchMark {
  x: number;
  z: number;
  r: number;
  life: number;
  maxLife: number;
}

interface ThemePalette {
  grass1: string;
  grass2: string;
  road: string;
  roadEdge: string;
  cliff: string;
  cliffTop: string;
  leaf1: string;
  leaf2: string;
  trunk: string;
}

const THEMES: Record<string, ThemePalette> = {
  'hang-rong': {
    grass1: '#2e6f31',
    grass2: '#37823a',
    road: '#8b6240',
    roadEdge: '#6d4b2f',
    cliff: '#6b4730',
    cliffTop: '#8c6142',
    leaf1: '#15803d',
    leaf2: '#22c55e',
    trunk: '#5c3a21',
  },
  kame: {
    grass1: '#e6c88a',
    grass2: '#f0d8a3',
    road: '#f7e6bd',
    roadEdge: '#d4b472',
    cliff: '#0284c7',
    cliffTop: '#38bdf8',
    leaf1: '#15803d',
    leaf2: '#4ade80',
    trunk: '#78350f',
  },
  namek: {
    grass1: '#218c64',
    grass2: '#2ca376',
    road: '#1b6f55',
    roadEdge: '#155440',
    cliff: '#326d7c',
    cliffTop: '#4c94a6',
    leaf1: '#1d4ed8',
    leaf2: '#38bdf8',
    trunk: '#57534e',
  },
  desert: {
    grass1: '#b87d43',
    grass2: '#c98e52',
    road: '#945d2a',
    roadEdge: '#73461e',
    cliff: '#8c3718',
    cliffTop: '#b84a22',
    leaf1: '#4d7c0f',
    leaf2: '#84cc16',
    trunk: '#6b4226',
  },
  mountain: {
    grass1: '#3f6e49',
    grass2: '#4c8056',
    road: '#6b7280',
    roadEdge: '#4b5563',
    cliff: '#475569',
    cliffTop: '#64748b',
    leaf1: '#166534',
    leaf2: '#16a34a',
    trunk: '#5c3a21',
  },
};

export class World2D {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  private playerX = 0.8;
  private playerZ = 56.2;
  private playerYaw = 0; // facing front on Kame House Beach
  private facingDir: (typeof DIR8_NAMES)[number] = 'front';
  private moveDirX = 0;
  private moveDirZ = 1;

  private discipleX = -2.2;
  private discipleZ = 56.8;
  private discipleFace: 'down' | 'up' | 'left' | 'right' = 'down';
  private discipleMoving = false;
  private discipleAttackAnim = 0;
  private discipleAnimTime = 0;
  private tierBonusHpApplied = 0;
  private tierBonusKiApplied = 0;
  private fusionHpAdded = 0;
  private fusionKiAdded = 0;
  private lastDiscipleTierIndex = 1;

  private camX = 3.2;
  private camZ = 54.0;
  private pxPerUnit = 26; // zoomed nicely for crisp 2D top-down
  private screenShake = 0;

  private keys = new Set<string>();
  private attackCd = 0;
  // ---- Bộ 9 chiêu tộc Xayda (slot 0..8) + Đậu Thần (slot 9); riêng Namek có thêm slot 10 (Ma Phong Ba · phím Y) ----
  private skillCds: number[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
  private critCharges = 0;
  private regenTimer = 0;
  private regenTickTimer = 0;
  private apeTimer = 0;
  private apeTransformTimer = 0;
  private apeVisualScale = 1;
  private apeActionTimer = 0;
  // ---- Giant Namek (Khổng lồ hóa 18s): +75% Max HP, +50% Max KI, +65% sức đánh, phóng to ~1.65x ----
  private giantNamekTimer = 0;
  private giantNamekTransformTimer = 0;
  private giantNamekScale = 1;
  private namekSummons: {
    kind: 'tambourine' | 'cymbal';
    x: number;
    z: number;
    hp: number;
    maxHp: number;
    life: number;
    hatchTimer: number;
    hatchDur: number;
    dirRow: number; // 0=Down, 1=Left, 2=Right, 3=Up
    moving: boolean;
    attackTimer: number;
    attackCd: number;
  }[] = [];
  private namekClones: {
    x: number;
    z: number;
    life: number;
    facingX: number;
    facingZ: number;
    moving: boolean;
    attackTimer: number;
    attackCd: number;
  }[] = [];
  private flurryLeft = 0;
  private flurryTimer = 0;
  private flurryDir = { dx: 1, dz: 0 };
  private chocoBeamFx: { tx: number; tz: number; timer: number; dur: number } | null = null;
  private mafubaFx: { x: number; z: number; timer: number; dur: number; exploded: boolean; trappedIds: string[] } | null = null;
  private namekCastAnim: { key: 'cast_masenko' | 'cast_heal' | 'cast_chocolate' | 'cast_mafuba'; timer: number; dur: number; flipX: boolean } | null = null;
  // ---- Bộ 9 kỹ năng tộc Trái Đất ----
  private earthCastAnim: { key: EarthSheetKey; timer: number; dur: number; flipX: boolean } | null = null;
  /** Kaioken (Earth skill 3): buff +65% sát thương trong 12s */
  private earthKaiokenTimer = 0;
  private earthSolarFx: { x: number; z: number; timer: number; dur: number } | null = null;
  private earthHypnosisFx: { x: number; z: number; timer: number; dur: number; hit: boolean } | null = null;
  private earthTeleportFx: { fromX: number; fromZ: number; toX: number; toZ: number; timer: number; dur: number } | null = null;
  /** Quả Cầu Kênh Khi: tụ 0.6s -> bay tới điểm rơi -> nổ AoE bán kính 8m */
  private earthSpiritBomb: {
    timer: number;
    chargeDur: number;
    sx: number;
    sz: number;
    tx: number;
    tz: number;
    fx: number;
    fz: number;
    flyTimer: number;
    flyDur: number;
    launched: boolean;
    exploded: boolean;
    radius: number;
  } | null = null;
  private earthSpiritExplodeFx: { x: number; z: number; timer: number; dur: number } | null = null;
  // ---- Bộ 9 kỹ năng tộc Frieza (Băng Giá) ----
  private friezaCastAnim: { key: FriezaSheetKey; timer: number; dur: number; flipX: boolean } | null = null;
  private friezaGoldenTimer = 0;
  private friezaDeathBall: {
    timer: number;
    chargeDur: number;
    tx: number;
    tz: number;
    fx: number;
    fz: number;
    flyTimer: number;
    flyDur: number;
    launched: boolean;
    exploded: boolean;
    radius: number;
  } | null = null;
  private friezaDeathBallExplodeFx: { x: number; z: number; timer: number; dur: number } | null = null;
  private friezaGrip: { mobId: string; timer: number; dur: number; tick: number; gripId: number } | null = null;
  private friezaGripSeq = 0;
  private friezaNova: { timer: number; dur: number; dx: number; dz: number; speed: number; hitIds: string[] } | null = null;
  private friezaSupernova: {
    timer: number;
    chargeDur: number;
    tx: number;
    tz: number;
    flyTimer: number;
    flyDur: number;
    phase: 'charge' | 'fall' | 'exploded';
    radius: number;
  } | null = null;
  private friezaNovaTrailFx: { x: number; z: number; timer: number; dur: number } | null = null;
  private energyShieldTimer = 0;
  private energyShieldMaxTimer = 5.0;
  private whistleTimer = 0;
  private barrageShotsLeft = 0;
  private barrageTimer = 0;
  private skillBursts: { x: number; z: number; vfx: SkillVfxKey; life: number; maxLife: number; seed: number; size: number }[] = [];
  private selfDestructFx: { x: number; z: number; timer: number; dur: number } | null = null;
  private magmaCraters: { x: number; z: number; life: number; maxLife: number; kind?: 'magma' | 'spirit' }[] = [];
  private whistleFx: { x: number; z: number; timer: number; dur: number } | null = null;
  private bindBeamFx: { mobId: string; timer: number; dur: number } | null = null;
  private bindMissFx: { tx: number; tz: number; timer: number; dur: number } | null = null;
  private pendingAtomic: { timer: number; dur: number; dx: number; dz: number; forceCrit: boolean } | null = null;
  private atomicImpacts: { x: number; z: number; yOff: number; timer: number; dur: number; kind: 'atomic_impact' | 'cadic_impact' | 'masenko_impact' | 'kame_impact' }[] = [];
  private namekHealFx: { x: number; z: number; timer: number; dur: number }[] = [];
  private apeStomps: { x: number; z: number; timer: number; dur: number }[] = [];
  private apeLastStepHalf = -1;
  private skillCastAnim: { key: GokuSkillCastKey; timer: number; dur: number; flipX: boolean } | null = null;
  private apeSkillAnim: { key: ApeSkillKey; timer: number; dur: number; flipX: boolean } | null = null;
  private comboStep = 0;
  private dashTimer = 0;
  private dashDx = 0;
  private dashDz = 0;
  private animTime = 0;
  private meleeSlashTimer = 0;
  private meleeSlashDur = 0.2;
  private meleeDirX = 1;
  private meleeDirZ = 0;
  private meleeSeed = 1;
  private playerHurtTimer = 0;
  private playerHurtDur = 0.32;
  private playerHurtDir = 1;
  private knockbackVx = 0;
  private knockbackVz = 0;
  private playerDead = false;
  private deathTimer = 0;
  private flyTakeoffTimer = 0;
  private readonly flyTakeoffDur = 0.56;
  private flyLandTimer = 0;
  private readonly flyLandDur = 0.26;
  private flyLiftCur = 0;
  private flyLaunchRing: { x: number; z: number; life: number; maxLife: number } | null = null;
  private flyNotifyCd = 0;
  private ridingNimbus = false;
  private nimLeanCur = 0;
  private nimSparkTimer = 0;
  private flyAfterimages: {
    x: number;
    z: number;
    lift: number;
    img: CanvasImageSource;
    sx: number;
    sy: number;
    sw: number;
    sh: number;
    dw: number;
    dh: number;
    footPad: number;
    flip: boolean;
    lean: number;
    life: number;
    maxLife: number;
    filter: string;
  }[] = [];
  private flyAfterimageTimer = 0;
  private roshiBubble: { text: string; timer: number } | null = null;
  private readonly roshiPos = { x: 3.1, z: 54.6 };
  // Nhóm 4: Life Skills — Gathering Nodes (Ore/Wood/Mushroom), Fishing Spots, and Ground Loot Bags!
  private resourceNodes: {
    id: string;
    kind: 'ore' | 'wood' | 'mushroom';
    name: string;
    x: number;
    z: number;
    respawn: number;
  }[] = [
    { id: 'ore_1', kind: 'ore', name: 'Mỏ Quặng Đồng', x: -12.5, z: 6.5, respawn: 0 },
    { id: 'ore_2', kind: 'ore', name: 'Mỏ Quặng Đồng', x: 13.0, z: 8.2, respawn: 0 },
    { id: 'ore_3', kind: 'ore', name: 'Mỏ Quặng Đồng', x: -16.5, z: 25.0, respawn: 0 },
    { id: 'mush_1', kind: 'mushroom', name: 'Nấm Linh Chi', x: -6.2, z: 15.5, respawn: 0 },
    { id: 'mush_2', kind: 'mushroom', name: 'Nấm Linh Chi', x: 6.8, z: 27.5, respawn: 0 },
    { id: 'mush_3', kind: 'mushroom', name: 'Nấm Linh Chi', x: -10.5, z: 44.5, respawn: 0 },
  ];
  private gatherCast: { nodeId: string; timer: number; dur: number } | null = null;
  private readonly fishingSpots: { id: string; x: number; z: number }[] = [
    { id: 'fish_1', x: -7.5, z: 62.6 },
    { id: 'fish_2', x: 10.5, z: 62.2 },
  ];
  private fishingState: {
    spotX: number;
    spotZ: number;
    phase: 'waiting' | 'bite';
    timer: number;
  } | null = null;
  private fishCelebrateTimer = 0;
  private lootBags: {
    id: string;
    sourceName: string;
    isBoss: boolean;
    x: number;
    z: number;
    life: number;
    items: LootEntry[];
  }[] = [];
  private activeLootBagId: string | null = null;
  private nextLootId = 1;
  // NRO-style Cây Đậu Thần right beside Kame House!
  private readonly senzuTreePos = { x: 13.6, z: 51.6 };
  private senzuTree = {
    level: 1,
    maxLevel: 5,
    beans: 3,
    growTimer: 0,
    waterCd: 0,
  };
  private transformForm: TransformForm = 'none';
  private transformSeq: {
    targetForm: Exclude<TransformForm, 'none'>;
    timer: number;
    chargeDur: number;
    flashDur: number;
    bannerDur: number;
    applied: boolean;
    pebbles: { ang: number; dist: number; h: number; spd: number; size: number; color: string; variant: number; rot: number; rotSpd: number }[];
  } | null = null;
  private auraTrails: { x: number; z: number; form: Exclude<TransformForm, 'none'>; life: number; maxLife: number; seed: number }[] = [];
  private auraTrailTimer = 0;

  private mobs: MobEntity[] = [];
  private projectiles: Projectile[] = [];
  private trees: TreeProp[] = [];
  private mushrooms: MushroomProp[] = [];
  private tusks: TuskProp[] = [];
  private debris: DebrisParticle[] = [];
  private scorchMarks: ScorchMark[] = [];
  private beamTrenches: {
    x0: number;
    z0: number;
    dx: number;
    dz: number;
    len: number;
    maxLen: number;
    halfW: number;
    life: number;
    maxLife: number;
    heat: number;
    isPurple: boolean;
    seed: number;
  }[] = [];
  private currentTheme = 'hang-rong';
  private activeRegion: 'hang-rong' | 'kame-beach' = 'kame-beach';
  private zoneBanner: { title: string; sub: string; timer: number; dur: number } | null = null;
  private kamePalms: { x: number; z: number; variant: 0 | 1; scale: number }[] = [
    { x: -13.5, z: 43.5, variant: 0, scale: 1.05 },
    { x: -5.8, z: 47.5, variant: 1, scale: 0.96 },
    { x: 16.8, z: 44.5, variant: 0, scale: 1.08 },
    { x: 19.2, z: 54.5, variant: 1, scale: 1.0 },
    { x: -15.8, z: 56.5, variant: 0, scale: 1.02 },
    { x: -2.8, z: 58.2, variant: 1, scale: 0.94 },
  ];
  private kameBeachProps: { x: number; z: number; scale: number }[] = [
    { x: -9.2, z: 54.5, scale: 1.0 },
    { x: 14.5, z: 58.5, scale: 0.94 },
  ];
  // Nhóm 1: Living World — Day/Night clock, Weather, Flight Parallax Clouds, Wildlife (Birds & Beach Crabs)
  private worldClockHours = 12.0;
  private isStormWeather = false;
  private lightningFlash = 0;
  private lightningCd = 5.5;
  private flightCloudAlpha = 0;
  private flightClouds: { x: number; y: number; w: number; h: number; speed: number; alpha: number; variant: 0 | 1 | 2 }[] = [
    { x: 120, y: 110, w: 170, h: 74, speed: 24, alpha: 0.42, variant: 0 },
    { x: 520, y: 210, w: 230, h: 118, speed: 18, alpha: 0.36, variant: 1 },
    { x: 960, y: 95, w: 280, h: 160, speed: 26, alpha: 0.34, variant: 2 },
    { x: 280, y: 420, w: 240, h: 124, speed: 21, alpha: 0.35, variant: 1 },
    { x: 780, y: 480, w: 180, h: 78, speed: 28, alpha: 0.40, variant: 0 },
    { x: 1220, y: 340, w: 265, h: 152, speed: 19, alpha: 0.34, variant: 2 },
    { x: 60, y: 620, w: 175, h: 76, speed: 23, alpha: 0.38, variant: 0 },
    { x: 640, y: 690, w: 236, h: 122, speed: 17, alpha: 0.35, variant: 1 },
  ];
  private ambientBirds: { x: number; z: number; vx: number; vz: number; alt: number; wingPhase: number }[] = [
    { x: -24, z: 12, vx: 3.6, vz: 0.7, alt: 46, wingPhase: 0.0 },
    { x: -26, z: 13.5, vx: 3.5, vz: 0.65, alt: 43, wingPhase: 1.4 },
    { x: 22, z: 28, vx: -3.2, vz: 0.9, alt: 52, wingPhase: 2.2 },
    { x: -18, z: 48, vx: 4.0, vz: -0.6, alt: 54, wingPhase: 0.8 },
    { x: -20.5, z: 49.5, vx: 3.9, vz: -0.55, alt: 50, wingPhase: 2.7 },
    { x: 26, z: 58, vx: -3.7, vz: -0.4, alt: 48, wingPhase: 3.9 },
  ];
  private beachCrabs: { x: number; z: number; vx: number; stateTimer: number; moving: boolean; dir: 1 | -1 }[] = [
    { x: -12, z: 51, vx: 0, stateTimer: 1.2, moving: true, dir: 1 },
    { x: -4.5, z: 59.5, vx: 0, stateTimer: 2.1, moving: false, dir: -1 },
    { x: 3.5, z: 60.8, vx: 0, stateTimer: 0.9, moving: true, dir: -1 },
    { x: 12.5, z: 56.2, vx: 0, stateTimer: 1.7, moving: false, dir: 1 },
    { x: 19.5, z: 60.2, vx: 0, stateTimer: 1.4, moving: true, dir: -1 },
  ];
  private targetedMobId: string | null = null;
  /** Các nhiệm vụ đã xử lý mở khóa chương kế (tránh lặp thông báo mỗi frame) */
  private claimedQuestWatch = new Set<string>();
  /** Người chơi online khác trong cùng khu (đồng bộ qua Socket.IO) */
  private remotePlayers = new Map<string, RemotePlayerView>();
  private autoFarmAttackCd = 0;
  private discipleAttackCd = 0;

  private floatingDamages: (FloatingDamage & { wx: number; wz: number; lift: number })[] = [];
  private hitBursts: { x: number; z: number; life: number; maxLife: number; ramp: readonly string[]; seed: number }[] = [];
  private mobSlashes: { x: number; z: number; dx: number; dz: number; life: number; maxLife: number; ramp: readonly string[]; scale: number }[] = [];
  private playerImpacts: { x: number; z: number; life: number; maxLife: number; guarded: boolean; seed: number }[] = [];
  private guardRipples: { life: number; maxLife: number; dx: number; dz: number }[] = [];
  private activeBeam: {
    timer: number;
    chargeDur: number;
    fireDur: number;
    fadeDur: number;
    dx: number;
    dz: number;
    rangeUnits: number;
    halfH: number;
    ramp: readonly string[];
    color: string;
    dmgTick: number;
    dmg: number;
    trenchIdx?: number;
    /** Độ dày hiển thị thêm (Super Kamejoko dày hơn hẳn Kamejoko thường) */
    widthScale?: number;
    /** Pha màu CSS cho sprite chùm tia (vd xanh lam-trắng cho Super Kamejoko) */
    tintFilter?: string;
  } | null = null;
  private kameRecover: { timer: number; dur: number; dx: number; dz: number } | null = null;
  private pfxBack = new PixelFXLayer(3);
  private pfxFront = new PixelFXLayer(3);
  private propAlpha = new Map<string, number>();
  private mouseX = 0;
  private mouseY = 0;
  private hasMouseMoved = false;
  private aimingSkill: {
    code: string;
    slot: number;
    label: string;
    color: string;
    glow: string;
    range: number;
    halfWidth: number;
    mode?: 'line' | 'ground' | 'target';
    aoeRadius?: number;
    dx: number;
    dz: number;
  } | null = null;
  private nextDmgId = 1;
  private lastFrameTime = performance.now();
  private fpsAccum = 0;
  private fpsFrames = 0;
  private currentFps = 60;
  private chargeSfxTimer = 0;
  private stepDustTimer = 0;
  private autoSaveTimer = 0;

  // ===== Hệ thống trang bị NRO =====
  /** Cache chỉ số cộng thêm từ trang bị + set (null = cần tính lại) */
  private gearBonusCache: GearBonusStats | null = null;
  /** Tổng HP/KI/Lực chiến đã cộng vào state từ trang bị (để chỉ cộng phần chênh lệch khi mặc/tháo) */
  private gearAppliedTotals = { hp: 0, ki: 0, power: 0 };
  private gearBaselineReady = true;
  private gearCellSeq = 0;

  private state: GameState;
  private sound: SoundEngine;
  private onHudSync: (mobs: MobHudProjection[], damages: FloatingDamage[], minimap: MinimapSnapshot) => void;
  private onNotify: (msg: string, channel?: 'Hệ thống' | 'Thế giới') => void;
  private onStateChange: () => void;
  private rafId = 0;
  private running = true;

  constructor(
    canvas: HTMLCanvasElement,
    state: GameState,
    sound: SoundEngine,
    callbacks: {
      onHudSync: (mobs: MobHudProjection[], damages: FloatingDamage[], minimap: MinimapSnapshot) => void;
      onNotify: (msg: string, channel?: 'Hệ thống' | 'Thế giới') => void;
      onStateChange: () => void;
    }
  ) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.state = state;
    this.sound = sound;
    this.onHudSync = callbacks.onHudSync;
    this.onNotify = callbacks.onNotify;
    this.onStateChange = callbacks.onStateChange;

    getEarthSprites();
    preloadNamekAssets();
    preloadEarthAssets();
    preloadFriezaAssets();
    preloadSaiyanAssets();
    preloadDiscipleSprites();
    this.buildProps();
    this.spawnMobs();
    this.handleResize();
    this.bindEvents();
    this.applyGraphicsSettings();
    // Áp dụng chỉ số bộ trang bị Tân Thủ đang mặc sẵn của tài khoản test
    this.syncEquipmentStats();
    this.initDiscipleSystem();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private buildProps() {
    const rawTrees = [
      { x: -13, z: 2, scale: 1.05, variant: 0 }, { x: -18, z: 7, scale: 1.2, variant: 1 },
      { x: -12, z: 14, scale: 0.95, variant: 0 }, { x: -20, z: 18, scale: 1.15, variant: 1 },
      { x: -15, z: 24, scale: 1.1, variant: 0 }, { x: -24, z: 26, scale: 1.25, variant: 1 },
      { x: 13, z: 2, scale: 1.15, variant: 1 }, { x: 18, z: 8, scale: 1.0, variant: 0 },
      { x: 13, z: 15, scale: 1.2, variant: 1 }, { x: 20, z: 21, scale: 1.08, variant: 0 },
      { x: 14, z: 27, scale: 1.0, variant: 1 }, { x: 24, z: 28, scale: 1.22, variant: 0 },
      { x: -10, z: 33, scale: 1.1, variant: 0 }, { x: 11, z: 34, scale: 1.05, variant: 1 },
      { x: -28, z: 10, scale: 1.3, variant: 0 }, { x: 28, z: 12, scale: 1.28, variant: 1 },
    ];
    this.trees = rawTrees.map((t) => ({
      ...t,
      hp: 100,
      maxHp: 100,
      burnTimer: 0,
      hitShake: 0,
      state: 'intact',
      fallProgress: 0,
      fallDir: 1,
      respawnTimer: 0,
    }));
    const rawMush = [
      { x: -8.5, z: 5.5 }, { x: -7.6, z: 6.1 }, { x: 8.4, z: 6.8 },
      { x: -9.8, z: 13.5 }, { x: 9.2, z: 19.8 }, { x: -6.2, z: 23.4 },
    ];
    this.mushrooms = rawMush.map((m) => ({ ...m, hp: 40, destroyed: false, respawnTimer: 0 }));
    this.tusks = [
      { x: -5.2, z: 13, side: -1, hp: 140, maxHp: 140, hitShake: 0, burnTimer: 0, broken: false, respawnTimer: 0 },
      { x: 5.2, z: 13, side: 1, hp: 140, maxHp: 140, hitShake: 0, burnTimer: 0, broken: false, respawnTimer: 0 },
      { x: -5.2, z: 22, side: -1, hp: 140, maxHp: 140, hitShake: 0, burnTimer: 0, broken: false, respawnTimer: 0 },
      { x: 5.2, z: 22, side: 1, hp: 140, maxHp: 140, hitShake: 0, burnTimer: 0, broken: false, respawnTimer: 0 },
    ];
  }

  private spawnMobs() {
    const defs: { id: string; name: string; x: number; z: number; maxHp: number; color: string; isBoss: boolean; spriteKind?: MobSpriteKind }[] = [
      { id: 'mob_1', name: 'Khủng long con', x: -8.0, z: 11, maxHp: 650, color: '#22c55e', isBoss: false, spriteKind: 'dino' },
      { id: 'mob_2', name: 'Người máy hải tặc', x: 8.5, z: 10.5, maxHp: 900, color: '#64748b', isBoss: false, spriteKind: 'pirate' },
      { id: 'mob_3', name: 'Saibaman Xanh', x: -9.5, z: 22.5, maxHp: 780, color: '#84cc16', isBoss: false, spriteKind: 'saibaman' },
      { id: 'mob_4', name: 'Chiến binh Ruy Băng Đỏ', x: 9.8, z: 23.0, maxHp: 950, color: '#ef4444', isBoss: false, spriteKind: 'bear' },
      { id: 'boss_1', name: 'BOSS · Rồng Đá Cổ Đại', x: 0, z: 3.5, maxHp: 4200, color: '#9333ea', isBoss: true, spriteKind: 'boss_dragon' },
      // Quái tân thủ quanh Bờ Biển Đảo Kame (tránh Nhà Quy Lão 7.5/50.8, Quy Lão 3.1/54.6, Cây Đậu Thần 13.6/51.6)
      { id: 'mob_kame_1', name: 'Cua Đá Khổng Lồ', x: -12.5, z: 46.5, maxHp: 220, color: '#f97316', isBoss: false, spriteKind: 'kame_crab' },
      { id: 'mob_kame_2', name: 'Cua Đá Khổng Lồ', x: -16.0, z: 54.0, maxHp: 220, color: '#f97316', isBoss: false, spriteKind: 'kame_crab' },
      { id: 'mob_kame_3', name: 'Cua Đá Khổng Lồ', x: 18.0, z: 58.0, maxHp: 220, color: '#f97316', isBoss: false, spriteKind: 'kame_crab' },
      { id: 'mob_kame_4', name: 'Hải Tặc Bãi Biển', x: -8.5, z: 42.5, maxHp: 280, color: '#38bdf8', isBoss: false, spriteKind: 'kame_pirate' },
      { id: 'mob_kame_5', name: 'Hải Tặc Bãi Biển', x: 16.5, z: 47.0, maxHp: 280, color: '#38bdf8', isBoss: false, spriteKind: 'kame_pirate' },
      { id: 'mob_kame_6', name: 'Hải Tặc Bãi Biển', x: -10.5, z: 59.5, maxHp: 280, color: '#38bdf8', isBoss: false, spriteKind: 'kame_pirate' },
    ];
    this.mobs = defs.map((d) => ({
      ...d,
      hp: d.maxHp,
      homeX: d.x,
      homeZ: d.z,
      speed: d.isBoss ? 2.2 : 3.2,
      respawnTimer: 0,
      hitFlash: 0,
      attackCd: 1.5,
      facingX: 1,
      moving: false,
      vx: 0,
      vz: 0,
      kbVx: 0,
      kbVz: 0,
      walkPhase: 0,
      animSpeed: 0,
      patrolPhase: Math.abs(d.x * 1.3 + d.z * 0.7),
      attackAnimTimer: 0,
      attackAnimDur: 0.52,
      deathAnimTimer: 0,
      deathAnimDur: 1.9,
      stunTimer: 0,
    }));
  }

  public setTheme(theme: 'hang-rong' | 'kame' | 'namek' | 'desert' | 'mountain') {
    this.currentTheme = theme;
    // Cốt truyện Ch.8: đặt chân tới Hành Tinh Namek
    if (theme === 'namek') this.advanceQuest('q_story_8', 1);
    if (theme === 'kame') {
      this.playerX = 1.5;
      this.playerZ = 54.5;
      this.discipleX = -1.8;
      this.discipleZ = 55.5;
      this.camX = 1.5;
      this.camZ = 52;
      this.activeRegion = 'kame-beach';
    } else {
      this.playerX = 0;
      this.playerZ = 18;
      this.discipleX = -3.2;
      this.discipleZ = 19.2;
      this.camX = 0;
      this.camZ = 14;
      this.activeRegion = 'hang-rong';
    }
  }

  public rebuildPlayerRace(raceId: RaceId) {
    this.state.race = raceId;
    this.onStateChange();
  }

  public applyTransformVisuals() {
    this.onStateChange();
  }

  public applyGraphicsSettings() {
    this.pxPerUnit = 26 * Math.max(0.7, Math.min(1.6, this.state.settings.worldZoom));
  }

  /**
   * Dịch chuyển / bay tới ngay 1 khu vực (hỗ trợ cả bản đồ 4 hành tinh mới & WAYPOINTS cổ điển).
   * Trả về true nếu dịch chuyển thành công.
   */
  public warpToWaypoint(id: string): boolean {
    const wp = getWaypointById(id);
    if (wp) {
      const cost = getWaypointWarpCost(wp);
      if (this.state.zeni < cost) {
        this.onNotify(`❌ Không đủ ${cost.toLocaleString('vi-VN')} Zeni để dịch chuyển tới ${wp.vietnameseName}!`, 'Hệ thống');
        return false;
      }
      this.state.zeni -= cost;
      const theme: 'hang-rong' | 'kame' | 'namek' | 'desert' | 'mountain' =
        wp.planet === 'earth'
          ? wp.id === 'kame_island' || wp.id === 'village_arrival'
            ? 'kame'
            : 'hang-rong'
          : wp.planet === 'namek'
          ? 'namek'
          : wp.planet === 'frieza_saiyan'
          ? 'desert'
          : 'mountain';
      this.setTheme(theme);
      this.state.zoneId = wp.id;
      this.state.zoneName = wp.vietnameseName.toUpperCase();
      this.state.zoneSubtitle = `${wp.region} · ${wp.recommendedTier}`;
      this.state.isSafe = wp.kind.includes('safe_hub') || wp.kind.includes('town');
      this.spawnDamage(this.playerX, this.playerZ - 1.8, `🚀 ${wp.vietnameseName.toUpperCase()}`, '#67e8f9', true);
      this.sound.dash();
      this.onNotify(`🚀 Đã dịch chuyển tới ${wp.vietnameseName} · ${PLANET_TABS[wp.planet].vietnameseName}!`, 'Hệ thống');
      this.onStateChange();
      return true;
    }
    const w = WAYPOINTS.find((x) => x.id === id);
    if (!w) return false;
    if (this.state.zeni < w.cost) {
      this.onNotify(`❌ Không đủ ${w.cost.toLocaleString('vi-VN')} Zeni để dịch chuyển tới ${w.name}!`, 'Hệ thống');
      return false;
    }
    this.state.zeni = Math.max(0, this.state.zeni - w.cost);
    this.state.zoneId = w.id;
    this.state.zoneName = w.name.toUpperCase();
    this.state.zoneSubtitle = `${w.region} · Dịch chuyển 3D hoàn tất`;
    this.setTheme(w.sceneTheme);
    this.sound.dash();
    this.onNotify(`🚀 Đã dịch chuyển tới ${w.name}!`, 'Hệ thống');
    this.onStateChange();
    return true;
  }

  public rescueUnstuck() {
    this.playerX = 0.8;
    this.playerZ = 56.2;
    this.state.flying = false;
    this.ridingNimbus = false;
    this.state.hp = this.state.maxHp;
    this.state.ki = this.state.maxKi;
    this.sound.pickup();
    this.onNotify('Cứu kẹt thành công! Đã trở về Bờ Biển Đảo Kame (Nhà Quy Lão).', 'Hệ thống');
    this.onStateChange();
  }

  public toggleFly() {
    if (this.playerDead) return;
    if (this.state.flying) {
      // Smooth glide landing!
      this.state.flying = false;
      this.ridingNimbus = false;
      this.flyTakeoffTimer = 0;
      this.flyLandTimer = this.flyLandDur;
      this.sound.dash();
      this.onNotify('Đang hạ cánh...');
      this.onStateChange();
      return;
    }
    // Cancel any active attack/aiming/charging cleanly before liftoff
    this.state.flying = true;
    this.flyLandTimer = 0;
    this.flyTakeoffTimer = this.flyTakeoffDur;
    this.aimingSkill = null;
    this.activeBeam = null;
    this.state.charging = false;
    this.flyLaunchRing = { x: this.playerX, z: this.playerZ, life: 0.48, maxLife: 0.48 };
    // Subtle dust ring burst under boots on liftoff
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2 + Math.random() * 0.4;
      const spd = 2.0 + Math.random() * 1.4;
      this.debris.push({
        x: this.playerX + Math.cos(ang) * 0.35,
        z: this.playerZ + Math.sin(ang) * 0.18,
        vx: Math.cos(ang) * spd,
        vz: Math.sin(ang) * spd * 0.5,
        y: 0.08,
        vy: 0.7 + Math.random() * 0.5,
        size: 3.5 + Math.random() * 2.2,
        rot: Math.random() * 6,
        color: '#e2e8f0',
        life: 0.38,
        maxLife: 0.38,
        kind: 'smoke',
      });
    }
    this.sound.dash();
    this.onNotify('Đã bật Bay bằng Ki (tăng tốc di chuyển & lướt qua quái).');
    this.onStateChange();
  }

  public toggleNimbus() {
    if (this.playerDead) return;
    if (this.ridingNimbus) {
      this.ridingNimbus = false;
      this.state.flying = false;
      this.flyTakeoffTimer = 0;
      this.flyLandTimer = this.flyLandDur;
      this.sound.dash();
      this.onNotify('Đã thu hồi Cân Đẩu Vân.');
      this.onStateChange();
      return;
    }
    this.ridingNimbus = true;
    this.state.flying = true;
    this.flyLandTimer = 0;
    this.flyTakeoffTimer = 0;
    this.aimingSkill = null;
    this.activeBeam = null;
    this.state.charging = false;
    this.spawnDebrisBurst(this.playerX, this.playerZ, 6, ['#fef08a', '#facc15', '#ffffff'], 'smoke', 0);
    this.sound.pickup();
    this.spawnDamage(this.playerX, this.playerZ - 1.0, 'CÂN ĐẨU VÂN!', '#fde047', true);
    this.onNotify('Đã triệu hồi Cân Đẩu Vân (bấm N hoặc F để xuống mây)!');
    this.onStateChange();
  }

  // =====================================================================================
  // HỆ THỐNG TRANG BỊ NGỌC RỒNG ONLINE (NRO_EQUIPMENT_CATALOG / GEAR_SET_BONUSES / DROP_TABLES)
  // =====================================================================================

  /** Chỉ số cộng thêm hiện tại từ trang bị đang mặc + set kích hoạt (được cache tới lần mặc/tháo kế tiếp) */
  private getGearBonus(): GearBonusStats {
    if (!this.gearBonusCache) this.gearBonusCache = computeGearBonuses(this.state.equipped || {});
    return this.gearBonusCache;
  }

  public getGearBonusStats(): GearBonusStats {
    return { ...this.getGearBonus() };
  }

  /** Set đang kích hoạt mạnh nhất (2/4/5 món). Trả null nếu chưa đủ 2 món cùng set. */
  public getActiveSetBonus(): ActiveSetBonusInfo | null {
    return getActiveSetBonusSummary(this.state.equipped || {});
  }

  /** Toàn bộ set đang kích hoạt (nếu người chơi mặc nhiều set cùng lúc) */
  public getAllActiveSetBonuses(): ActiveSetBonusInfo[] {
    return getActiveSetBonuses(this.state.equipped || {});
  }

  /** Gọi sau khi thay thế toàn bộ state (load save): ghi nhận lại mốc chỉ số trang bị mà KHÔNG cộng thêm lần nữa */
  public onStateReplaced(): void {
    this.gearBonusCache = null;
    const bonus = this.getGearBonus();
    this.gearAppliedTotals = this.computeGearDerivedTotals(bonus);
    this.gearBaselineReady = true;
  }

  /** Tài khoản test: nếu chưa có trang bị nào (cả đang mặc lẫn trong túi) thì tặng bộ Tân Thủ + Porata C1 */
  public grantStarterGearIfNeeded(): boolean {
    const granted = ensureStarterGear(this.state);
    if (granted) {
      this.gearBonusCache = null;
      this.syncEquipmentStats();
      this.onNotify('🎁 Tài khoản test được tặng bộ trang bị Tân Thủ + Bông tai Porata C1!', 'Hệ thống');
      this.onStateChange();
    }
    return granted;
  }

  /**
   * Đồng bộ chỉ số phái sinh từ trang bị (HP tối đa / Ki tối đa / Lực chiến máy dò) vào state.
   * Chỉ cộng phần chênh lệch so với lần đồng bộ trước.
   */
  public syncEquipmentStats(): GearBonusStats {
    this.gearBonusCache = null;
    const bonus = this.getGearBonus();
    const totals = this.computeGearDerivedTotals(bonus);
    if (!this.gearBaselineReady) {
      this.gearBaselineReady = true;
      this.gearAppliedTotals = totals;
      return bonus;
    }
    const dHp = totals.hp - this.gearAppliedTotals.hp;
    const dKi = totals.ki - this.gearAppliedTotals.ki;
    const dPower = totals.power - this.gearAppliedTotals.power;
    if (dHp !== 0) {
      this.state.maxHp = Math.max(1, this.state.maxHp + dHp);
      this.state.hp = Math.min(this.state.maxHp, Math.max(dHp > 0 ? this.state.hp + dHp : this.state.hp, 1));
    }
    if (dKi !== 0) {
      this.state.maxKi = Math.max(1, this.state.maxKi + dKi);
      this.state.ki = Math.min(this.state.maxKi, Math.max(dKi > 0 ? this.state.ki + dKi : this.state.ki, 0));
    }
    if (dPower !== 0) {
      this.state.scouterPower = Math.max(0, this.state.scouterPower + dPower);
    }
    this.gearAppliedTotals = totals;
    return bonus;
  }

  private computeGearDerivedTotals(bonus: GearBonusStats): { hp: number; ki: number; power: number } {
    const baseHp = this.state.stats?.hpMaxStat ?? 0;
    const baseKi = this.state.stats?.kiMaxStat ?? 0;
    return {
      hp: Math.round(bonus.hp + baseHp * (bonus.hpMaxPct / 100)),
      ki: Math.round(bonus.ki + baseKi * (bonus.kiMaxPct / 100)),
      power: Math.round(bonus.powerBonus),
    };
  }

  // =====================================================================================
  // HỆ THỐNG ĐỆ TỬ NRO: 2 LOẠI TRỨNG · 4 Ô CHIÊU · HUẤN LUYỆN · HỢP THỂ · TRANG BỊ · THỂ LỰC
  // =====================================================================================

  public getActiveDisciple(): DiscipleDef | undefined {
    const list = this.state.disciples || (this.state.disciples = []);
    let d = list.find((x) => x.id === this.state.activeDiscipleId);
    if (!d) {
      d = list.find((x) => x.unlocked) || list[0];
      if (d) this.state.activeDiscipleId = d.id;
    }
    if (d) normalizeDisciple(d);
    return d;
  }

  private initDiscipleSystem() {
    const list = this.state.disciples || (this.state.disciples = []);
    for (const d of list) normalizeDisciple(d);
    const active = this.getActiveDisciple();
    if (active) {
      if (typeof active.power !== 'number' || active.power <= 0) active.power = this.state.disciplePower;
      this.state.disciplePower = Math.max(0, active.power);
      active.maxStamina = active.maxStamina ?? 100;
      active.stamina = active.stamina ?? active.maxStamina;
      this.lastDiscipleTierIndex = getDisciplePowerTierInfo(this.state.disciplePower).current.tier;
      this.syncActiveDiscipleStats(true);
      this.checkDiscipleProgression();
    }
    this.syncPowerTier(true);
  }

  /** Tra hồ sơ hệ số phân hóa của đệ tử theo bộ sprite (7 profile) */
  public getDiscipleProfile(d: DiscipleDef | undefined) {
    const key = (d?.sprite || 'earth') as DiscipleProfileId;
    return DISCIPLE_STAT_PROFILES[key] || DISCIPLE_STAT_PROFILES.earth;
  }

  /** Tính toàn bộ chỉ số hiện tại của 1 đệ tử bằng hệ số phân hóa riêng của 7 profile + Điểm Huấn Luyện + trang bị */
  public computeDiscipleStats(d: DiscipleDef | undefined): {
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
    profile: (typeof DISCIPLE_STAT_PROFILES)[DiscipleProfileId];
  } {
    const fallbackProfile = DISCIPLE_STAT_PROFILES.earth;
    if (!d) {
      const st = calcBalancedDiscipleStats(fallbackProfile, 0);
      return { ...st, profile: fallbackProfile };
    }
    normalizeDisciple(d);
    const profile = this.getDiscipleProfile(d);
    const p = Math.max(0, d.power ?? 0);
    const alloc = d.trainAlloc || { hp: 0, ki: 0, atk: 0 };
    const gearRaw = computeGearBonuses(d.equipped || {});
    // Quy đổi chỉ số trang bị sư phụ (HP/KI/Sức đánh/Khí công/Lực chiến/Né/Chí mạng) sang chỉ số đệ tử
    const gear: DiscipleGearBonuses = {
      hp: Math.round(gearRaw.hp * (1 + gearRaw.hpMaxPct / 100)),
      ki: Math.round(gearRaw.ki * (1 + gearRaw.kiMaxPct / 100)),
      atk: Math.round(gearRaw.str * 1.6 + gearRaw.powerBonus * 0.12),
      kiAtk: Math.round(gearRaw.kiPow * 1.6 + gearRaw.powerBonus * 0.12),
      def: Math.round(gearRaw.powerBonus * 0.1 + gearRaw.str * 0.35),
      dodgePct: gearRaw.dodgePct,
      critPct: gearRaw.critPct,
    };
    const st = calcBalancedDiscipleStats(profile, p, alloc, gear, d.equipped);
    return { ...st, profile };
  }

  /** Đồng bộ chỉ số đệ tử đang ra trận vào state (HP/KI tối đa, Lực chiến...) */
  public syncActiveDiscipleStats(fullHeal = false) {
    const d = this.getActiveDisciple();
    if (!d) return;
    d.power = this.state.disciplePower;
    const st = this.computeDiscipleStats(d);
    this.state.discipleCombatPower = st.combatPower;
    this.state.discipleMaxHp = st.maxHp;
    this.state.discipleMaxKi = st.maxKi;
    d.maxStamina = d.maxStamina ?? 100;
    d.stamina = Math.max(0, Math.min(d.maxStamina, d.stamina ?? d.maxStamina));
    this.state.discipleMaxStamina = d.maxStamina;
    this.state.discipleStamina = d.stamina;
    if (fullHeal) {
      this.state.discipleHp = st.maxHp;
      this.state.discipleKi = st.maxKi;
      d.stamina = d.maxStamina;
      this.state.discipleStamina = d.stamina;
      this.state.discipleHungry = false;
    } else {
      this.state.discipleHp = Math.max(1, Math.min(st.maxHp, this.state.discipleHp || st.maxHp));
      this.state.discipleKi = Math.max(0, Math.min(st.maxKi, this.state.discipleKi));
      this.state.discipleHungry = d.stamina / d.maxStamina < 0.15;
    }
  }

  /** Cộng Điểm Huấn Luyện vào 1 trong 3 chỉ số đệ tử */
  public trainDiscipleStat(stat: 'hp' | 'ki' | 'atk', amt = 1): boolean {
    const d = this.getActiveDisciple();
    if (!d) return false;
    const n = Math.min(Math.max(0, Math.floor(amt)), this.state.discipleTrainPoints);
    if (n <= 0) {
      this.onNotify('❌ Không còn Điểm Huấn Luyện để cộng!', 'Hệ thống');
      return false;
    }
    if (!d.trainAlloc) d.trainAlloc = { hp: 0, ki: 0, atk: 0 };
    const hpRatio = this.state.discipleMaxHp > 0 ? this.state.discipleHp / this.state.discipleMaxHp : 1;
    d.trainAlloc[stat] += n;
    this.state.discipleTrainPoints -= n;
    this.syncActiveDiscipleStats(false);
    if (stat === 'hp') this.state.discipleHp = Math.min(this.state.discipleMaxHp, Math.max(1, Math.round(this.state.discipleMaxHp * hpRatio)));
    this.sound.click();
    this.onStateChange();
    return true;
  }

  /** Đặt lại toàn bộ Điểm Huấn Luyện của đệ tử (trừ Zeni, hoàn lại điểm, tính lại chỉ số) */
  public resetDiscipleTraining(): boolean {
    const d = this.getActiveDisciple();
    if (!d) return false;
    const a = d.trainAlloc || { hp: 0, ki: 0, atk: 0 };
    const total = a.hp + a.ki + a.atk;
    if (total <= 0) {
      this.onNotify('Đệ tử chưa cộng điểm huấn luyện nào để đặt lại!', 'Hệ thống');
      return false;
    }
    if (this.state.zeni < DISCIPLE_TRAIN_RESET_COST) {
      this.onNotify(`❌ Không đủ ${DISCIPLE_TRAIN_RESET_COST.toLocaleString('vi-VN')} Zeni để đặt lại điểm huấn luyện đệ tử!`, 'Hệ thống');
      return false;
    }
    this.state.zeni -= DISCIPLE_TRAIN_RESET_COST;
    d.trainAlloc = { hp: 0, ki: 0, atk: 0 };
    this.state.discipleTrainPoints += total;
    this.syncActiveDiscipleStats(false);
    this.sound.pickup();
    this.onNotify(`🔄 Đã đặt lại điểm huấn luyện cho ${d.name}! Hoàn lại ${total} điểm, HP/KI/Công/Lực chiến đã tính lại.`, 'Hệ thống');
    this.onStateChange();
    return true;
  }

  /** Tăng Sức mạnh đệ tử & kiểm tra mở khóa ô chiêu / lên bậc */
  public addDisciplePower(amount: number): void {
    const d = this.getActiveDisciple();
    if (!d) return;
    this.state.disciplePower = Math.max(0, this.state.disciplePower + amount);
    d.power = this.state.disciplePower;
    this.syncActiveDiscipleStats(false);
    this.checkDiscipleProgression();
  }

  /** Kiểm tra mốc Sức mạnh mở khóa 4 Ô chiêu + bậc đệ tử (tự cấp Điểm Huấn Luyện) */
  public checkDiscipleProgression(): void {
    const d = this.getActiveDisciple();
    if (!d) return;
    if (!d.skills || d.skills.length !== 4) d.skills = [null, null, null, null];
    const p = this.state.disciplePower;
    for (let i = 0; i < 4; i++) {
      if (p >= DISCIPLE_SKILL_UNLOCK_POWERS[i] && !d.skills[i]) {
        const sk = rollDiscipleSkill(i, d.faction);
        if (!sk) continue;
        d.skills[i] = sk;
        d.skillName = sk.name;
        this.onNotify(`✨ Đệ tử đã mở Ô chiêu ${i + 1}: ${sk.name} (${sk.planet})!`, 'Hệ thống');
        this.spawnDamage(this.discipleX, this.discipleZ - 1.4, `MỞ Ô CHIÊU ${i + 1}: ${sk.name.toUpperCase()}`, '#38bdf8', true);
      }
    }
    const tInfo = getDisciplePowerTierInfo(p);
    if (tInfo.current.tier > this.lastDiscipleTierIndex) {
      let bonus = 0;
      for (const t of DISCIPLE_POWER_TIERS) {
        if (t.tier > this.lastDiscipleTierIndex && t.tier <= tInfo.current.tier) bonus += t.trainPointsBonus;
      }
      this.lastDiscipleTierIndex = tInfo.current.tier;
      if (bonus > 0) {
        this.state.discipleTrainPoints += bonus;
        this.onNotify(`⬆️ Đệ tử lên Bậc ${tInfo.current.tier} · ${tInfo.current.name}! Nhận +${bonus} Điểm Huấn Luyện.`, 'Hệ thống');
      }
    }
  }

  /** Đổi ngẫu nhiên chiêu của 1 Ô chiêu đã mở (tốn 1 Sách Đổi Chiêu Đệ) */
  public rerollDiscipleSkill(slot: number): boolean {
    if (this.state.fused) {
      this.onNotify('❌ Không thể đổi chiêu khi đang hợp thể!', 'Hệ thống');
      return false;
    }
    const d = this.getActiveDisciple();
    if (!d || !d.skills || !d.skills[slot]) {
      this.onNotify('Ô chiêu này chưa được mở khóa!', 'Hệ thống');
      return false;
    }
    const idx = this.state.bag.findIndex((b) => b.id === 'disciple_skill_scroll' && b.count > 0);
    if (idx < 0) {
      this.onNotify('❌ Không còn Sách Đổi Chiêu Đệ trong túi! (Mua ở Shop hoặc săn Boss)', 'Hệ thống');
      return false;
    }
    const cur = d.skills[slot]!;
    const next = rollDiscipleSkill(slot, d.faction, cur.id);
    if (!next) return false;
    const scroll = this.state.bag[idx];
    scroll.count -= 1;
    if (scroll.count <= 0) this.state.bag.splice(idx, 1);
    d.skills[slot] = next;
    d.skillName = next.name;
    this.sound.pickup();
    this.onNotify(`🎲 Đổi chiêu Ô ${slot + 1}: ${cur.name} → ${next.name} (${next.planet})!`, 'Hệ thống');
    this.onStateChange();
    return true;
  }

  /** Mở trứng Đệ Tử (egg_normal / egg_mythic) trong túi */
  public hatchEgg(eggId: string): DiscipleDef | null {
    if (eggId !== 'egg_normal' && eggId !== 'egg_mythic') return null;
    const egg = this.state.bag.find((b) => b.id === eggId && b.count > 0);
    if (!egg) {
      this.onNotify(`❌ Không có ${eggId === 'egg_mythic' ? 'Trứng Đệ Tử Xịn' : 'Trứng Đệ Tử Thường'} trong túi!`, 'Hệ thống');
      return null;
    }
    egg.count -= 1;
    if (egg.count <= 0) this.state.bag.splice(this.state.bag.indexOf(egg), 1);
    const mythic = eggId === 'egg_mythic';
    const pool = mythic ? EGG_MYTHIC_POOL : EGG_NORMAL_POOL;
    const tpl = pool[Math.floor(Math.random() * pool.length)];
    const rarity = mythic ? 'legend' : EGG_NORMAL_RARITY[Math.random() < 0.4 ? 1 : 0];
    const existing = this.state.disciples.find((x) => x.id === tpl.id && x.unlocked);
    if (existing) {
      existing.shards += 10;
      this.onNotify(`🥚 ${tpl.name} đã có trong đội — chuyển thành +10 mảnh hồn ${tpl.name}!`, 'Hệ thống');
      this.sound.pickup();
      this.onStateChange();
      return existing;
    }
    const hatchPower = 0;
    // Nếu hồ sơ cũ (chưa chiêu mộ) trùng id thì nâng cấp tại chỗ thay vì tạo trùng
    let d = this.state.disciples.find((x) => x.id === tpl.id);
    if (d) {
      d.name = tpl.name;
      d.race = tpl.race;
      d.role = tpl.role;
      d.rarity = rarity;
      d.color = tpl.color;
      d.skillName = tpl.skillName;
      d.passiveName = tpl.passiveName;
      d.source = mythic ? 'Trứng Đệ Tử Xịn' : 'Trứng Đệ Tử Thường';
      d.faction = tpl.faction;
      d.origin = mythic ? 'egg_mythic' : 'egg_normal';
      d.sprite = tpl.sprite;
      d.portrait = tpl.portrait;
      d.fusionPerk = tpl.fusionPerk;
      d.unlocked = true;
      d.power = hatchPower;
      d.trainAlloc = { hp: 0, ki: 0, atk: 0 };
      d.stamina = 100;
      d.maxStamina = 100;
      d.skills = buildDiscipleSkills(tpl.faction, hatchPower);
    } else {
      d = createDiscipleFromTemplate(tpl, rarity);
      d.unlocked = true;
      d.power = hatchPower;
      d.skills = buildDiscipleSkills(d.faction, hatchPower);
      this.state.disciples.push(d);
    }
    const curActive = this.state.disciples.find((x) => x.id === this.state.activeDiscipleId);
    const needActive = !curActive || !curActive.unlocked;
    if (needActive) {
      this.state.activeDiscipleId = d.id;
      this.state.disciplePower = d.power ?? 0;
      this.lastDiscipleTierIndex = getDisciplePowerTierInfo(this.state.disciplePower).current.tier;
      this.syncActiveDiscipleStats(true);
      this.checkDiscipleProgression();
    } else {
      this.onNotify(`🥚 Nở trứng: ${d.name} (${rarity === 'legend' ? 'THẦN THOẠI' : rarity === 'epic' ? 'SỬ THI' : 'HIẾM'}) đã vào Đệ Dự Bị!`, 'Hệ thống');
    }
    if (needActive) this.onNotify(`🥚 Nở trứng: ${d.name} — đã tự chọn làm đệ tử chính!`, 'Hệ thống');
    this.spawnDamage(this.playerX, this.playerZ - 1.6, `🥚 ${d.name.toUpperCase()}!`, d.color, true);
    this.sound.questComplete();
    this.onStateChange();
    return d;
  }

  /** Ghép 10 Mảnh Trứng Thần Thoại thành 1 Trứng Đệ Tử Xịn */
  public craftMythicEgg(): boolean {
    const idx = this.state.bag.findIndex((b) => b.id === 'mythic_egg_shard' && b.count > 0);
    const shard = idx >= 0 ? this.state.bag[idx] : null;
    if (!shard || shard.count < 10) {
      this.onNotify(`❌ Cần 10 Mảnh Trứng Thần Thoại để ghép (hiện có ${shard?.count ?? 0}/10)!`, 'Hệ thống');
      return false;
    }
    shard.count -= 10;
    if (shard.count <= 0) this.state.bag.splice(idx, 1);
    this.addBagItem('egg_mythic', 'Trứng Đệ Tử Xịn', '🌟', 'legend', 'consumable', 'Nở ngẫu nhiên 1 trong 3 Đệ tử Thần Thoại: Mabư Jin, Broly hoặc Super Buu.', 1);
    this.sound.questComplete();
    this.onNotify('🌟 Đã ghép thành công Trứng Đệ Tử Xịn!', 'Hệ thống');
    this.onStateChange();
    return true;
  }

  /** Mua trứng / sách bằng Zeni hoặc Kim Cương ngay trong tab Dự bị */
  public buyDiscipleShopItem(item: 'egg_normal' | 'egg_mythic' | 'disciple_skill_scroll'): boolean {
    const price =
      item === 'egg_normal'
        ? { zeni: 250_000, diamonds: 0 }
        : item === 'egg_mythic'
        ? { zeni: 0, diamonds: 150 }
        : { zeni: 60_000, diamonds: 0 };
    if (this.state.zeni < price.zeni || this.state.diamonds < price.diamonds) {
      this.onNotify(
        `❌ Không đủ ${price.diamonds > 0 ? `${price.diamonds} Kim Cương` : `${price.zeni.toLocaleString('vi-VN')} Zeni`}!`,
        'Hệ thống'
      );
      return false;
    }
    this.state.zeni -= price.zeni;
    this.state.diamonds -= price.diamonds;
    if (item === 'egg_normal') {
      this.addBagItem('egg_normal', 'Trứng Đệ Tử Thường', '🥚', 'rare', 'consumable', 'Nở ngẫu nhiên 1 trong 4 hành tinh: Đệ tử Xayda, Namek, Trái Đất hoặc Frieza.', 1);
    } else if (item === 'egg_mythic') {
      this.addBagItem('egg_mythic', 'Trứng Đệ Tử Xịn', '🌟', 'legend', 'consumable', 'Nở ngẫu nhiên 1 trong 3 Đệ tử Thần Thoại: Mabư Jin, Broly hoặc Super Buu.', 1);
    } else {
      this.addBagItem('disciple_skill_scroll', 'Sách Đổi Chiêu Đệ', '📜', 'epic', 'consumable', 'Đổi ngẫu nhiên chiêu trong Ô chiêu đã mở của Đệ tử.', 1);
    }
    this.sound.pickup();
    this.onNotify(`🛒 Đã mua ${BONUS_DROP_META[item]?.name ?? item}!`, 'Hệ thống');
    this.onStateChange();
    return true;
  }

  /** Đổi đệ tử ra trận (chỉ khi chưa hợp thể) */
  public switchDisciple(id: string): boolean {
    if (this.state.fused) {
      this.onNotify('❌ Không thể đổi đệ tử khi đang hợp thể! Hãy Tách thể trước.', 'Hệ thống');
      return false;
    }
    const target = this.state.disciples.find((d) => d.id === id);
    if (!target || !target.unlocked) return false;
    const cur = this.getActiveDisciple();
    if (cur && cur.id === target.id) return true;
    if (cur) {
      normalizeDisciple(cur);
      cur.power = this.state.disciplePower;
      cur.stamina = this.state.discipleStamina;
    }
    normalizeDisciple(target);
    this.state.activeDiscipleId = target.id;
    this.state.disciplePower = Math.max(0, target.power ?? 0);
    const tInfo = getDisciplePowerTierInfo(this.state.disciplePower);
    this.lastDiscipleTierIndex = tInfo.current.tier;
    this.syncActiveDiscipleStats(true);
    this.checkDiscipleProgression();
    this.sound.click();
    this.onNotify(`🔄 Đã đổi ra trận: ${target.name}!`, 'Hệ thống');
    this.onStateChange();
    return true;
  }

  /** Mặc trang bị trong túi sư phụ cho đệ tử (chỉ khi chưa hợp thể) */
  public equipDiscipleItem(bagIndex: number): boolean {
    if (this.state.fused) {
      this.onNotify('❌ Chỉ đổi được trang bị đệ tử khi chưa hợp thể!', 'Hệ thống');
      return false;
    }
    const d = this.getActiveDisciple();
    const bagItem = this.state.bag[bagIndex];
    if (!d || !bagItem) return false;
    const gearId = getGearIdFromBagItem(bagItem);
    const entry = gearId ? getGearCatalogById(gearId) : undefined;
    const legacy = !entry ? bagItem.equipData : undefined;
    if (!entry && !legacy) {
      this.onNotify('Vật phẩm này không phải trang bị!', 'Hệ thống');
      return false;
    }
    const slot = (entry ? entry.slot : legacy!.slot) as EquipSlot;
    if (!DISCIPLE_GEAR_SLOTS.some((s) => s.slot === slot)) {
      this.onNotify(`❌ Đệ tử không có ô trang bị cho ${bagItem.name}!`, 'Hệ thống');
      return false;
    }
    if (!d.equipped) d.equipped = {};
    const oldItem = d.equipped[slot];
    const newItem: EquipmentItem = entry ? makeEquippedItemFromCatalog(entry) : { ...legacy! };
    this.state.bag.splice(bagIndex, 1);
    if (oldItem) this.pushEquippedItemToBag(oldItem);
    d.equipped[slot] = newItem;
    if (d.id === this.state.activeDiscipleId) this.syncActiveDiscipleStats(false);
    this.sound.pickup();
    this.onNotify(`🛡️ ${d.name} đã mặc ${newItem.name}!`, 'Hệ thống');
    this.onStateChange();
    return true;
  }

  /** Tháo trang bị đệ tử trả về túi sư phụ */
  public unequipDiscipleItem(slot: EquipSlot): boolean {
    if (this.state.fused) {
      this.onNotify('❌ Chỉ đổi được trang bị đệ tử khi chưa hợp thể!', 'Hệ thống');
      return false;
    }
    const d = this.getActiveDisciple();
    if (!d || !d.equipped || !d.equipped[slot]) return false;
    const oldItem = d.equipped[slot]!;
    delete d.equipped[slot];
    this.pushEquippedItemToBag(oldItem);
    if (d.id === this.state.activeDiscipleId) this.syncActiveDiscipleStats(false);
    this.sound.click();
    this.onNotify(`↩️ Đã tháo ${oldItem.name} của ${d.name} về túi đồ!`, 'Hệ thống');
    this.onStateChange();
    return true;
  }

  // ---- HỢP THỂ ----
  public canFuse(): boolean {
    return this.state.scouterPower >= FUSION_REQ_PLAYER_POWER && this.state.disciplePower >= FUSION_REQ_DISCIPLE_POWER;
  }

  private getFusionPerk(): (typeof MYTHIC_FUSION_PERKS)['mabuu_jin'] | null {
    if (!this.state.fused) return null;
    const d = this.getActiveDisciple();
    return d?.fusionPerk ? MYTHIC_FUSION_PERKS[d.fusionPerk] : null;
  }

  /** Bật/tắt hợp thể: cộng dồn chỉ số đệ vào nhân vật chính + nội tại 3 đệ thần thoại */
  public setFused(on: boolean): boolean {
    const d = this.getActiveDisciple();
    if (on) {
      if (this.state.fused) return true;
      if (!this.canFuse()) {
        this.onNotify(
          `❌ Chưa đủ điều kiện hợp thể! Cần Lực chiến nhân vật ≥ ${FUSION_REQ_PLAYER_POWER.toLocaleString('vi-VN')} và Lực chiến đệ tử ≥ ${FUSION_REQ_DISCIPLE_POWER.toLocaleString('vi-VN')}.`,
          'Hệ thống'
        );
        return false;
      }
      const st = this.computeDiscipleStats(d);
      const perk = d?.fusionPerk ? MYTHIC_FUSION_PERKS[d.fusionPerk] : null;
      let hpAdd = Math.round(this.state.maxHp * 0.15 + st.maxHp * 0.6);
      let kiAdd = Math.round(this.state.maxKi * 0.15 + st.maxKi * 0.6);
      if (perk) {
        hpAdd += Math.round(this.state.maxHp * (perk.hpMultPct / 100));
        kiAdd += Math.round(this.state.maxKi * (perk.kiMaxPct / 100));
      }
      this.fusionHpAdded = hpAdd;
      this.fusionKiAdded = kiAdd;
      this.state.fused = true;
      this.state.maxHp += hpAdd;
      this.state.hp = Math.min(this.state.maxHp, this.state.hp + hpAdd);
      this.state.maxKi += kiAdd;
      this.state.ki = Math.min(this.state.maxKi, this.state.ki + kiAdd);
      this.spawnDamage(this.playerX, this.playerZ - 1.8, `${getFusionTitle(d).toUpperCase()}!`, '#fde047', true);
      this.onNotify(
        `⚡ ${getFusionTitle(d)} thành công! +${hpAdd.toLocaleString('vi-VN')} HP tối đa, +${kiAdd.toLocaleString('vi-VN')} KI tối đa${perk ? ` · Nội tại: ${perk.desc}` : ''}`,
        'Hệ thống'
      );
      this.sound.transform();
    } else {
      if (!this.state.fused) return true;
      this.state.fused = false;
      this.state.maxHp = Math.max(1, this.state.maxHp - this.fusionHpAdded);
      this.state.hp = Math.min(this.state.hp, this.state.maxHp);
      this.state.maxKi = Math.max(0, this.state.maxKi - this.fusionKiAdded);
      this.state.ki = Math.min(this.state.ki, this.state.maxKi);
      this.fusionHpAdded = 0;
      this.fusionKiAdded = 0;
      this.onNotify('💨 Đã tách thể! Chỉ số nhân vật trở về bình thường.', 'Hệ thống');
      this.sound.dash();
    }
    this.onStateChange();
    return true;
  }

  // ---- CỘT MỐC SỨC MẠNH & CẢNH GIỚI ----
  /** Hệ số Sức đánh từ cảnh giới hiện tại */
  public getTierAtkMult(): number {
    return 1 + getPowerTierInfo(this.state.power).current.atkPct / 100;
  }

  /** Đồng bộ state.tier theo Cột mốc Sức mạnh, áp chỉ số thưởng vĩnh viễn & trao quà đột phá 1 lần */
  public syncPowerTier(grantRewards = true): void {
    const info = getPowerTierInfo(this.state.power);
    const cur = info.current;
    this.state.tier = cur.tier;
    this.state.tierLabel = cur.name;
    // % HP / KI vĩnh viễn của cảnh giới
    const baseHp = Math.max(1, this.state.maxHp - this.tierBonusHpApplied);
    const targetHp = Math.round(baseHp * (cur.hpPct / 100));
    const dHp = targetHp - this.tierBonusHpApplied;
    if (dHp !== 0) {
      this.state.maxHp = Math.max(1, this.state.maxHp + dHp);
      this.state.hp = Math.min(this.state.maxHp, Math.max(1, this.state.hp + Math.max(0, dHp)));
      this.tierBonusHpApplied = targetHp;
    }
    const baseKi = Math.max(0, this.state.maxKi - this.tierBonusKiApplied);
    const targetKi = Math.round(baseKi * (cur.kiPct / 100));
    const dKi = targetKi - this.tierBonusKiApplied;
    if (dKi !== 0) {
      this.state.maxKi = Math.max(0, this.state.maxKi + dKi);
      this.state.ki = Math.min(this.state.maxKi, Math.max(0, this.state.ki + Math.max(0, dKi)));
      this.tierBonusKiApplied = targetKi;
    }
    if (!grantRewards) return;
    const claimed = this.state.claimedPowerTiers || (this.state.claimedPowerTiers = []);
    let lastRewarded: typeof cur | null = null;
    for (const t of POWER_TIERS) {
      if (t.tier > cur.tier || !t.reward || claimed.includes(t.tier)) continue;
      this.grantTierReward(t.reward);
      claimed.push(t.tier);
      lastRewarded = t;
    }
    if (lastRewarded) {
      this.onNotify(`🌟 Đột phá cảnh giới Bậc ${lastRewarded.tier}: ${lastRewarded.name}!`, 'Hệ thống');
      this.spawnDamage(this.playerX, this.playerZ - 1.9, `ĐỘT PHÁ BẬC ${lastRewarded.tier}: ${lastRewarded.name.toUpperCase()}!`, '#fde047', true);
      this.sound.questComplete();
    }
  }

  private grantTierReward(r: { zeni?: number; diamonds?: number; senzu?: number; shardForge?: number; potaraShard?: number; skhChest?: number; eggNormal?: number; eggMythic?: number; mythicEggShard?: number; skillScroll?: number }): void {
    const add = (id: string, qty: number) => {
      if (qty <= 0) return;
      const meta = BONUS_DROP_META[id];
      if (meta) this.addBagItem(id, meta.name, meta.icon, meta.rarity, meta.category, meta.desc, qty);
    };
    if (r.zeni) this.state.zeni += r.zeni;
    if (r.diamonds) this.state.diamonds += r.diamonds;
    add('senzu', r.senzu ?? 0);
    add('shard_forge', r.shardForge ?? 0);
    add('potara_shard', r.potaraShard ?? 0);
    add('skh_chest', r.skhChest ?? 0);
    add('egg_normal', r.eggNormal ?? 0);
    add('egg_mythic', r.eggMythic ?? 0);
    add('mythic_egg_shard', r.mythicEggShard ?? 0);
    add('disciple_skill_scroll', r.skillScroll ?? 0);
  }

  /**
   * Thêm trang bị catalog vào túi đồ: LUÔN là 1 ô riêng (count: 1, category: 'gear', lưu gearId),
   * KHÔNG cộng dồn vào ô cũ.
   */
  public addGearItemToBag(entry: GearCatalogEntry, qty = 1): void {
    const n = Math.max(1, Math.floor(qty));
    for (let i = 0; i < n; i++) this.state.bag.push(makeGearBagItem(entry, 1));
  }

  /** Trả một món trang bị đang mặc về 1 ô riêng trong túi đồ (count: 1) */
  private pushEquippedItemToBag(eq: EquipmentItem): void {
    const entry = eq.gearId ? getGearCatalogById(eq.gearId) : undefined;
    if (entry) {
      this.state.bag.push(makeGearBagItem(entry, 1));
      return;
    }
    // Đồ không thuộc catalog: lưu kèm equipData để mặc lại được
    this.state.bag.push({
      id: `gear_legacy_${eq.slot}_${++this.gearCellSeq}`,
      name: eq.name,
      category: 'gear',
      count: 1,
      rarity: eq.rarity,
      icon: eq.icon,
      desc: eq.desc,
      equipData: { ...eq },
    });
  }

  /**
   * Mặc món trang bị ở vị trí `bagIndex` trong state.bag vào state.equipped[slot].
   * - Kiểm tra requiredRace (khác tộc → toast tiếng Việt, không mặc).
   * - Ô slot đang mặc đồ: trả món cũ về 1 ô riêng trong state.bag.
   * - Xóa ô vừa mặc khỏi state.bag, mặc món mới & tính lại chỉ số + set kích hoạt.
   */
  public equipBagItem(bagIndex: number): boolean {
    const bagItem = this.state.bag[bagIndex];
    if (!bagItem) {
      this.onNotify('Không tìm thấy vật phẩm trong túi đồ!', 'Hệ thống');
      return false;
    }
    if (bagItem.id === 'skh_chest') return this.openSkhChest(bagIndex);
    const gearId = getGearIdFromBagItem(bagItem);
    const entry = gearId ? getGearCatalogById(gearId) : undefined;
    const legacy = !entry ? bagItem.equipData : undefined;
    if (!entry && !legacy) {
      this.onNotify('Vật phẩm này không phải trang bị!', 'Hệ thống');
      return false;
    }
    const reqRace = entry ? (entry.requiredRace ?? 'all') : (legacy!.requiredRace ?? 'all');
    if (reqRace !== 'all' && reqRace !== this.state.race) {
      this.onNotify(`❌ Không thể mặc ${bagItem.name}: trang bị chỉ dành cho tộc ${raceDisplayName(reqRace)}!`, 'Hệ thống');
      return false;
    }
    const slot = (entry ? entry.slot : legacy!.slot) as EquipSlot;
    if (!EQUIP_SLOTS.includes(slot)) {
      this.onNotify(`Không có ô trang bị phù hợp cho ${bagItem.name}!`, 'Hệ thống');
      return false;
    }
    if (!this.state.equipped) this.state.equipped = {};
    const equipped = this.state.equipped;
    const oldItem = equipped[slot];
    const newItem: EquipmentItem = entry ? makeEquippedItemFromCatalog(entry) : { ...legacy! };

    // Xóa ô vừa mặc khỏi túi đồ
    this.state.bag.splice(bagIndex, 1);
    // Trả món cũ về 1 ô riêng
    if (oldItem) this.pushEquippedItemToBag(oldItem);
    // Mặc món mới vào slot
    equipped[slot] = newItem;

    const bonus = this.syncEquipmentStats();
    const setInfo = getActiveSetBonusSummary(equipped);
    const gainText = `+${newItem.powerBonus.toLocaleString('vi-VN')} LC`;
    const setText = setInfo ? ` · ${setInfo.name} (${setInfo.pieces}/5)` : '';
    const swapText = oldItem ? ` (trả ${oldItem.name} về túi)` : '';
    this.onNotify(`✅ Đã mặc ${newItem.name} (${gainText})${setText}${swapText}!`, 'Hệ thống');
    this.spawnDamage(this.playerX, this.playerZ - 1.2, `+${newItem.powerBonus.toLocaleString('vi-VN')} LC`, gearRarityTag(newItem.rarity).color, true);
    this.hitBursts.push({
      x: this.playerX,
      z: this.playerZ,
      life: 0.45,
      maxLife: 0.45,
      ramp: KI_RAMPS.auraGold,
      seed: Math.random() * 100,
    });
    if (bonus.powerBonus > 0 || bonus.hp > 0) this.sound.pickup();
    this.onStateChange();
    return true;
  }

  /**
   * Tháo món trang bị ở state.equipped[slot] trả về 1 ô riêng trong state.bag (count: 1) và tính lại chỉ số.
   */
  public unequipSlot(slot: EquipSlot): boolean {
    const equipped = this.state.equipped;
    const item = equipped ? equipped[slot] : undefined;
    if (!item) {
      this.onNotify('Ô trang bị này đang trống!', 'Hệ thống');
      return false;
    }
    delete equipped[slot];
    this.pushEquippedItemToBag(item);
    this.syncEquipmentStats();
    const setInfo = getActiveSetBonusSummary(equipped);
    this.onNotify(`Đã tháo ${item.name} về túi đồ!${setInfo ? ` ${setInfo.name} còn ${setInfo.pieces}/5 món.` : ''}`, 'Hệ thống');
    this.sound.click();
    this.onStateChange();
    return true;
  }

  /**
   * Mở Rương Kích Hoạt Tộc (skh_chest) trong túi: nhận ngẫu nhiên 1 món Set Kích Hoạt đúng tộc nhân vật
   * (Xayda → Kakarot, Trái Đất → Songoku, Namek → Pikkoro, Frieza → Frieza).
   */
  public openSkhChest(bagIndex: number): boolean {
    const bagItem = this.state.bag[bagIndex];
    if (!bagItem || bagItem.id !== 'skh_chest') {
      this.onNotify('Vật phẩm này không phải Rương Kích Hoạt Tộc!', 'Hệ thống');
      return false;
    }
    bagItem.count -= 1;
    if (bagItem.count <= 0) this.state.bag.splice(bagIndex, 1);
    const piece = rollSkhPiece(this.state.race);
    if (!piece) {
      this.onNotify('Không có món Set Kích Hoạt nào phù hợp với tộc của bạn!', 'Hệ thống');
      this.onStateChange();
      return false;
    }
    this.addGearItemToBag(piece, 1);
    const tag = gearRarityTag(piece.rarity);
    this.onNotify(
      `📦 ${tag.label} Mở Rương Kích Hoạt Tộc nhận ${piece.name} (${piece.setName ?? 'SKH'}) — đã cất vào Túi Đồ!`,
      'Hệ thống'
    );
    this.spawnDamage(this.playerX, this.playerZ - 1.4, `${tag.label} ${piece.name}!`, tag.color, true);
    this.hitBursts.push({ x: this.playerX, z: this.playerZ, life: 0.6, maxLife: 0.6, ramp: KI_RAMPS.auraGold, seed: Math.random() * 100 });
    this.sound.transform();
    this.onStateChange();
    return true;
  }

  /** Hạ quái/Boss: rơi trang bị theo DROP_TABLES.gearDropChance + nguyên liệu theo DROP_TABLES.bonusDrops */
  private tryRollGearDrop(mob: MobEntity): void {
    const table = resolveDropTableForMob(mob.id, mob.name, mob.isBoss, this.currentTheme);
    if (!table) return;
    const entry = rollGearDrop(table, this.state.race);
    if (entry) {
      this.addGearItemToBag(entry, 1);
      const tag = gearRarityTag(entry.rarity);
      const setText = entry.setId ? ` · ${entry.setName ?? ''} (SKH)` : '';
      this.onNotify(
        `${tag.label} ${mob.name} rơi ${entry.name} (+${entry.powerBonus.toLocaleString('vi-VN')} LC${setText}) — đã cất vào Túi Đồ! ${entry.desc}`,
        'Hệ thống'
      );
      this.spawnDamage(mob.x, mob.z - 1.5, `${tag.label} ${entry.name}!`, tag.color, true);
      this.hitBursts.push({ x: mob.x, z: mob.z, life: 0.6, maxLife: 0.6, ramp: KI_RAMPS.auraGold, seed: Math.random() * 100 });
    }
    const bonusDrops = rollBonusDrops(table);
    for (const b of bonusDrops) {
      this.addBagItem(b.id, b.name, b.icon, b.rarity, b.category, b.desc, b.count);
      this.onNotify(`✨ ${mob.name} rơi ${b.name} x${b.count} — đã cất vào Túi Đồ!`, 'Hệ thống');
      this.spawnDamage(mob.x, mob.z - 1.8, `+${b.count} ${b.name}`, gearRarityTag(b.rarity).color, false);
    }
  }

  public addBagItem(
    id: string,
    name: string,
    icon: string,
    rarity: Rarity,
    category: 'gear' | 'consumable' | 'material' | 'bag',
    desc: string,
    qty = 1
  ) {
    // QUY TẮC KHÔNG CỘNG DỒN: mọi vật phẩm là trang bị / cải trang / bông tai có trong EQUIPMENT_CATALOG
    // (category 'gear' hoặc id trùng catalog) LUÔN thêm thành từng ô riêng biệt (count: 1).
    const rawId = id.startsWith('gear_') ? id.slice(5) : id;
    const catalogEntry = getGearCatalogById(rawId);
    if (catalogEntry) {
      const n = Math.max(1, Math.floor(qty));
      for (let i = 0; i < n; i++) this.state.bag.push(makeGearBagItem(catalogEntry, 1));
      return;
    }
    if (category === 'gear') {
      const n = Math.max(1, Math.floor(qty));
      for (let i = 0; i < n; i++) {
        this.state.bag.push({
          id: `gear_custom_${++this.gearCellSeq}`,
          name,
          category: 'gear',
          count: 1,
          rarity,
          icon,
          desc,
        });
      }
      return;
    }
    // Tiêu hao / nguyên liệu / đậu thần / ngọc rồng...: cộng dồn bình thường
    const existing = this.state.bag.find((b) => b.id === id);
    if (existing) {
      existing.count += qty;
    } else {
      this.state.bag.push({ id, name, icon, rarity, category, desc, count: qty });
    }
  }

  // =====================================================================================
  // BÁN / VỨT BỎ VẬT PHẨM
  // =====================================================================================

  /** Vật phẩm quý KHÔNG cho bán nhanh / bán hàng loạt (Ngọc Rồng, Rương SKH, Mảnh Porata) */
  public isProtectedBagItem(item: BagItem): boolean {
    if (!item) return false;
    const gid = item.gearId || getGearIdFromBagItem(item) || item.id;
    if (gid.startsWith('ngoc_rong') || gid.startsWith('db') || gid === 'skh_chest' || gid === 'potara_shard') return true;
    return item.rarity === 'legend' && item.category !== 'gear';
  }

  /** Giá bán 1 món (Zeni). Trang bị tính theo độ hiếm + bậc + powerBonus; vẫn cho bán lẻ Ngọc Rồng / Rương SKH. */
  public getItemSellPrice(item: BagItem): number {
    if (!item) return 0;
    const gid = item.id.startsWith('gear_') ? item.id.slice(5) : item.gearId || item.id;
    const rawKey = gid;
    if (rawKey.startsWith('ngoc_rong') || rawKey === 'db4' || rawKey.startsWith('db')) return 50_000;
    if (rawKey === 'skh_chest') return 5_000;
    if (rawKey === 'potara_shard') return 2_000;
    const entry = getGearCatalogById(rawKey);
    if (item.category === 'gear' || entry) {
      const rarityBase: Record<string, number> = { common: 300, uncommon: 700, rare: 2000, epic: 8000, legend: 25000 };
      const tierFactor: Record<string, number> = { tan_thu: 1, vai_tho: 1.2, luong_long: 1.6, kaio: 2.4, than_linh: 3.5, huy_diet: 5 };
      const base = rarityBase[item.rarity] ?? 300;
      const pb = entry?.powerBonus ?? (item.equipData?.powerBonus ?? 0);
      const tier = entry?.tier ?? item.tier ?? 'tan_thu';
      const factor = tierFactor[tier] ?? 1;
      const raw = (base + pb * 0.04) * factor;
      return Math.max(100, Math.round(raw / 10) * 10);
    }
    const fixed: Record<string, number> = {
      hp_pot: 60,
      senzu: 500,
      ki_pot: 80,
      capsule: 250,
      copper_ore: 40,
      forest_wood: 35,
      shard_forge: 120,
      shard_pet: 150,
      gem_stun: 300,
      spirit_mushroom: 90,
      fish_paozu: 120,
      fish_gold: 300,
      fish_dragon: 1200,
      egg_normal: 60_000,
      egg_mythic: 500_000,
      mythic_egg_shard: 5_000,
      disciple_skill_scroll: 25_000,
    };
    if (fixed[item.id] !== undefined) return fixed[item.id];
    const byRarity: Record<string, number> = { common: 50, uncommon: 120, rare: 260, epic: 500, legend: 900 };
    return byRarity[item.rarity] ?? 50;
  }

  /**
   * Bán `qty` món ở ô `bagIndex` để nhận Zeni.
   * Trả về tổng Zeni nhận được (0 nếu không bán được).
   */
  public sellBagItem(bagIndex: number, qty = 1): number {
    const item = this.state.bag[bagIndex];
    if (!item) return 0;
    const price = this.getItemSellPrice(item);
    if (price <= 0) {
      this.onNotify(`❌ Không thể bán ${item.name}!`, 'Hệ thống');
      return 0;
    }
    // Vật phẩm được bảo vệ (Ngọc Rồng / Rương SKH / Mảnh Porata...): chỉ bán lẻ từng món
    const n = this.isProtectedBagItem(item) ? 1 : Math.max(1, Math.min(item.count, Math.floor(qty)));
    const total = price * n;
    item.count -= n;
    if (item.count <= 0) this.state.bag.splice(bagIndex, 1);
    this.state.zeni += total;
    this.onNotify(`💰 Đã bán ${item.name}${n > 1 ? ` x${n}` : ''} (+${total.toLocaleString('vi-VN')} Zeni)`, 'Hệ thống');
    this.spawnDamage(this.playerX, this.playerZ - 1.0, `+${total.toLocaleString('vi-VN')} Z`, '#fde047', false);
    this.sound.pickup();
    this.onStateChange();
    return total;
  }

  /** Vứt bỏ `qty` món ở ô `bagIndex` (không cộng Zeni) */
  public discardBagItem(bagIndex: number, qty = 1): boolean {
    const item = this.state.bag[bagIndex];
    if (!item) return false;
    const n = Math.max(1, Math.min(item.count, Math.floor(qty)));
    item.count -= n;
    if (item.count <= 0) this.state.bag.splice(bagIndex, 1);
    this.onNotify(`🗑️ Đã vứt bỏ ${item.name}${n > 1 ? ` x${n}` : ''}`, 'Hệ thống');
    this.sound.click();
    this.onStateChange();
    return true;
  }

  /** Bán nhanh toàn bộ trang bị phẩm chất Thường (common / Tân Thủ) trong túi */
  public sellJunkGear(): { count: number; zeni: number } {
    let count = 0;
    let zeni = 0;
    for (let i = this.state.bag.length - 1; i >= 0; i--) {
      const b = this.state.bag[i];
      if (!b || b.category !== 'gear' || b.rarity !== 'common') continue;
      if (this.isProtectedBagItem(b)) continue;
      const price = this.getItemSellPrice(b) * b.count;
      if (price <= 0) continue;
      zeni += price;
      count += b.count;
      this.state.bag.splice(i, 1);
    }
    if (count === 0) {
      this.onNotify('Không có trang bị Thường / Tân Thủ nào trong túi để bán!', 'Hệ thống');
      return { count: 0, zeni: 0 };
    }
    this.state.zeni += zeni;
    this.onNotify(`💰 Đã bán ${count} món đồ thường (+${zeni.toLocaleString('vi-VN')} Zeni)`, 'Hệ thống');
    this.spawnDamage(this.playerX, this.playerZ - 1.0, `+${zeni.toLocaleString('vi-VN')} Z`, '#fde047', true);
    this.sound.pickup();
    this.onStateChange();
    return { count, zeni };
  }

  /** Dùng nhanh vật phẩm tiêu hao trong túi (Thuốc hồi máu / Bình tinh khí / Đậu Thần) */
  public useConsumableBagItem(bagIndex: number): boolean {
    const item = this.state.bag[bagIndex];
    if (!item || item.category !== 'consumable') return false;
    if (item.id === 'egg_normal' || item.id === 'egg_mythic') {
      return Boolean(this.hatchEgg(item.id));
    }
    let ok = false;
    if (item.id === 'senzu') {
      this.state.hp = this.state.maxHp;
      this.state.ki = this.state.maxKi;
      this.refillDiscipleAfterSenzu();
      ok = true;
    } else if (item.id === 'hp_pot') {
      this.state.hp = Math.min(this.state.maxHp, this.state.hp + Math.round(this.state.maxHp * 0.5));
      ok = true;
    } else if (item.id === 'ki_pot') {
      this.state.ki = Math.min(this.state.maxKi, this.state.ki + Math.round(this.state.maxKi * 0.6));
      ok = true;
    }
    if (!ok) {
      this.onNotify(`${item.name} chưa thể dùng trực tiếp từ túi đồ!`, 'Hệ thống');
      return false;
    }
    item.count -= 1;
    if (item.count <= 0) this.state.bag.splice(bagIndex, 1);
    this.onNotify(`✨ Đã dùng ${item.name}!`, 'Hệ thống');
    this.sound.pickup();
    this.onStateChange();
    return true;
  }

  public getOpenLootBag(): LootBagView | null {
    if (!this.activeLootBagId) return null;
    const bag = this.lootBags.find((b) => b.id === this.activeLootBagId);
    if (!bag || bag.items.length === 0) {
      this.activeLootBagId = null;
      return null;
    }
    return {
      id: bag.id,
      sourceName: bag.sourceName,
      isBoss: bag.isBoss,
      items: bag.items,
    };
  }

  public closeLootBag() {
    this.activeLootBagId = null;
  }

  public takeLootItem(bagId: string, itemIndex: number) {
    const bagIdx = this.lootBags.findIndex((b) => b.id === bagId);
    if (bagIdx < 0) return;
    const bag = this.lootBags[bagIdx];
    const entry = bag.items[itemIndex];
    if (!entry) return;
    if (entry.category === 'zeni') {
      this.state.zeni += entry.count;
      this.spawnDamage(this.playerX, this.playerZ - 0.8, `+${entry.count.toLocaleString('vi-VN')} Z`, '#fde047', false);
    } else if (entry.category === 'gear' && entry.gearId) {
      const gEntry = getGearCatalogById(entry.gearId);
      if (gEntry) {
        this.addGearItemToBag(gEntry, entry.count);
        const tag = gearRarityTag(gEntry.rarity);
        this.onNotify(`${tag.label} Đã nhặt ${gEntry.name} (+${gEntry.powerBonus.toLocaleString('vi-VN')} LC) vào Túi Đồ!`, 'Hệ thống');
      } else {
        this.addBagItem(entry.id, entry.name, entry.icon, entry.rarity, entry.category, entry.desc, entry.count);
      }
      this.spawnDamage(this.playerX, this.playerZ - 0.8, `+${entry.count} ${entry.name}`, '#fde047', true);
    } else {
      this.addBagItem(entry.id, entry.name, entry.icon, entry.rarity, entry.category, entry.desc, entry.count);
      this.spawnDamage(this.playerX, this.playerZ - 0.8, `+${entry.count} ${entry.name}`, '#4ade80', entry.rarity === 'epic' || entry.rarity === 'legend');
    }
    bag.items.splice(itemIndex, 1);
    this.sound.pickup();
    if (bag.items.length === 0) {
      this.lootBags.splice(bagIdx, 1);
      if (this.activeLootBagId === bagId) this.activeLootBagId = null;
    }
    this.onStateChange();
  }

  public takeAllLoot(bagId: string) {
    const bag = this.lootBags.find((b) => b.id === bagId);
    if (!bag) return;
    while (bag.items.length > 0) {
      this.takeLootItem(bagId, 0);
    }
  }

  public getSenzuTreeInfo() {
    const lv = this.senzuTree.level;
    const maxBeans = 4 + lv * 2; // Lv1: 6, Lv2: 8, Lv3: 10, Lv4: 12, Lv5: 14
    const growSec = Math.max(8, 22 - (lv - 1) * 3.5); // Lv1: 22s -> Lv5: 8s
    const upgradeCost = lv * 15000;
    const remSec = this.senzuTree.beans >= maxBeans ? 0 : Math.max(0, Math.ceil(growSec - this.senzuTree.growTimer));
    return {
      level: lv,
      maxLevel: this.senzuTree.maxLevel,
      beans: this.senzuTree.beans,
      maxBeans,
      growSec,
      remSec,
      upgradeCost,
      waterCd: Math.ceil(this.senzuTree.waterCd),
    };
  }

  public harvestSenzuTree(): number {
    if (this.senzuTree.beans <= 0) return 0;
    const harvested = this.senzuTree.beans;
    this.senzuTree.beans = 0;
    this.addBagItem('senzu', 'Đậu Thần', '🫘', 'epic', 'consumable', 'Hồi đầy 100% HP & KI', harvested);
    this.spawnDebrisBurst(this.senzuTreePos.x, this.senzuTreePos.z, 8, ['#4ade80', '#fde047', '#bbf7d0'], 'leaf', 0);
    this.spawnDamage(this.senzuTreePos.x, this.senzuTreePos.z - 1.4, `+${harvested} Đậu Thần!`, '#4ade80', true);
    this.sound.pickup();
    this.onNotify(`Đã hái +${harvested} hạt Đậu Thần từ Cây Đậu Thần Cấp ${this.senzuTree.level}!`, 'Thế giới');
    this.advanceQuest('q_story_3', 1);
    this.onStateChange();
    return harvested;
  }

  public waterSenzuTree(): string {
    const info = this.getSenzuTreeInfo();
    if (info.beans >= info.maxBeans) return '🌱 Cây Đậu Thần đã đầy hạt chín rồi, hãy hái trước nhé!';
    if (this.senzuTree.waterCd > 0) return `💧 Cần chờ ${Math.ceil(this.senzuTree.waterCd)}s nữa để tưới tiếp!`;
    if (this.state.zeni < 1500) return '❌ Cần 1.500 Zeni để tưới nước thần!';
    this.state.zeni -= 1500;
    this.senzuTree.beans = Math.min(info.maxBeans, this.senzuTree.beans + 2);
    this.senzuTree.waterCd = 12;
    this.spawnDebrisBurst(this.senzuTreePos.x, this.senzuTreePos.z, 8, ['#38bdf8', '#bae6fd', '#4ade80'], 'leaf', 0);
    this.spawnDamage(this.senzuTreePos.x, this.senzuTreePos.z - 1.4, '+2 HẠT ĐẬU CHÍN!', '#38bdf8', true);
    this.sound.pickup();
    this.onStateChange();
    return '💧 Đã tưới Nước Thần! Cây kết thêm +2 hạt Đậu Thần ngay lập tức!';
  }

  public upgradeSenzuTree(): string {
    const info = this.getSenzuTreeInfo();
    if (info.level >= info.maxLevel) return '🌟 Cây Đậu Thần đã đạt cấp tối đa!';
    if (this.state.zeni < info.upgradeCost) {
      return `❌ Không đủ Zeni (cần ${info.upgradeCost.toLocaleString('vi-VN')} Z)!`;
    }
    this.state.zeni -= info.upgradeCost;
    this.senzuTree.level++;
    const nextInfo = this.getSenzuTreeInfo();
    this.senzuTree.beans = nextInfo.maxBeans; // Full harvest bonus on level-up just like NRO!
    this.spawnDebrisBurst(this.senzuTreePos.x, this.senzuTreePos.z, 12, ['#fde047', '#4ade80', '#ffffff'], 'leaf', 0);
    this.spawnDamage(this.senzuTreePos.x, this.senzuTreePos.z - 1.6, `CÂY ĐẬU CẤP ${this.senzuTree.level}!`, '#fde047', true);
    this.sound.transform();
    this.onNotify(`Đã nâng cấp Cây Đậu Thần lên Cấp ${this.senzuTree.level} (đầy ${nextInfo.maxBeans} hạt)!`, 'Thế giới');
    this.onStateChange();
    return `✅ Nâng cấp thành công lên Cấp ${this.senzuTree.level}! Tốc độ mọc ${nextInfo.growSec}s/hạt & đầy ngay ${nextInfo.maxBeans} hạt!`;
  }

  public interactNearestNpc() {
    if (this.playerDead) return;
    // 1) Active Fishing: reel in on bite or cancel!
    if (this.fishingState) {
      if (this.fishingState.phase === 'bite') {
        const roll = Math.random();
        if (roll < 0.16) {
          this.addBagItem('fish_dragon', 'Cá Rồng Biển', '🐉', 'epic', 'material', 'Cá quý hiếm Bờ Biển Kame · Bán 1.800 Zeni', 1);
          this.addBagItem('senzu', 'Đậu Thần', '🫘', 'epic', 'consumable', 'Hồi đầy 100% HP & KI', 1);
          this.spawnDamage(this.playerX, this.playerZ - 1.0, 'CÂU ĐƯỢC CÁ RỒNG BIỂN!', '#c084fc', true);
          this.onNotify('Câu được Cá Rồng Biển quý hiếm (+1 Đậu Thần)!', 'Thế giới');
        } else if (roll < 0.52) {
          this.addBagItem('fish_gold', 'Cá Vàng Kame', '🐠', 'rare', 'material', 'Cá ngon vùng biển Kame · Bán 650 Zeni', 1);
          this.spawnDamage(this.playerX, this.playerZ - 1.0, '+1 Cá Vàng Kame!', '#fde047', true);
          this.onNotify('Câu được Cá Vàng Kame!', 'Thế giới');
        } else {
          this.addBagItem('fish_paozu', 'Cá Paozu', '🐟', 'common', 'material', 'Cá tươi sống · Bán 250 Zeni', 1);
          this.spawnDamage(this.playerX, this.playerZ - 1.0, '+1 Cá Paozu', '#38bdf8', false);
          this.onNotify('Câu được Cá Paozu tươi!');
        }
        this.sound.pickup();
        this.fishingState = null;
        this.fishCelebrateTimer = 0.85;
        this.advanceQuest('q_story_3', 1);
        this.onStateChange();
      } else {
        this.fishingState = null;
        this.onNotify('Đã thu cần câu.');
      }
      return;
    }

    // 2) Nearby Loot Bag -> Open Loot Window (or Take All if already open!)
    if (this.activeLootBagId) {
      this.takeAllLoot(this.activeLootBagId);
      return;
    }
    let bestBag: (typeof this.lootBags)[number] | null = null;
    let bestBagD = 3.8;
    for (const lb of this.lootBags) {
      const d = Math.hypot(this.playerX - lb.x, this.playerZ - lb.z);
      if (d < bestBagD) { bestBagD = d; bestBag = lb; }
    }
    if (bestBag) {
      this.activeLootBagId = bestBag.id;
      this.sound.click();
      this.onStateChange();
      return;
    }

    // 3) Nearby Cây Đậu Thần -> Harvest ready beans immediately (or open Senzu Tree upgrade panel if empty!)
    const dSenzu = Math.hypot(this.playerX - this.senzuTreePos.x, this.playerZ - this.senzuTreePos.z);
    if (dSenzu <= 4.4) {
      if (this.senzuTree.beans > 0) {
        this.harvestSenzuTree();
      } else {
        this.state.activePanel = 'senzu_tree';
        this.sound.click();
        this.onStateChange();
      }
      return;
    }

    // 4) Nearby NPC Master Roshi
    const dRoshi = Math.hypot(this.playerX - this.roshiPos.x, this.playerZ - this.roshiPos.z);
    if (dRoshi <= 4.6) {
      this.state.hp = this.state.maxHp;
      this.state.ki = this.state.maxKi;
      this.advanceQuest('q_story_1', 1);
      // Lời thoại động theo tộc hiện tại + tiến độ nhiệm vụ chính tuyến đang làm
      const pendingClaims = this.state.quests.filter((q) => q.done && !q.claimed);
      const mainQuests = this.state.quests
        .filter((q) => q.type === 'main' && q.unlocked !== false && !q.claimed)
        .sort((a, b) => a.chapter - b.chapter);
      const activeMain = mainQuests.find((q) => q.done) || mainQuests.find((q) => !q.done) || mainQuests[0];
      const nextAfterActive = activeMain?.nextQuestId
        ? this.state.quests.find((q) => q.id === activeMain.nextQuestId)
        : undefined;
      const speaker = activeMain?.npcName || 'Quy Lão Kame';
      const dynamicLine = pickNpcDialogue(speaker, this.state.race, activeMain, nextAfterActive);
      let msg: string;
      if (activeMain) {
        const relay = speaker !== 'Quy Lão Kame' ? `📨 Lời nhắn từ ${speaker}: ` : '';
        msg = `${relay}${dynamicLine}`;
        if (pendingClaims.length > 1) {
          msg += ` (Còn ${pendingClaims.length} nhiệm vụ đã xong đang chờ nhận thưởng!)`;
        }
      } else {
        const lines = pendingClaims.length > 0 ? [] : [pickNpcDialogue('Quy Lão Kame', this.state.race)];
        msg = lines[0] || 'Con đã đi hết cốt truyện chính rồi! Ta tự hào về con lắm.';
        if (pendingClaims.length > 0) {
          const names = pendingClaims.slice(0, 3).map((q) => `[${q.title}]`).join(', ');
          msg = `Con đã hoàn thành ${pendingClaims.length} nhiệm vụ (${names}${pendingClaims.length > 3 ? '…' : ''})! Bấm nút "🎁 NHẬN THƯỞNG" trên bảng Nhiệm vụ (L) để nhận phần thưởng ngay nhé!`;
        }
      }
      const bubbleText = msg.length > 84 ? `${msg.slice(0, 82)}…` : msg;
      this.roshiBubble = { text: bubbleText, timer: 4.5 };
      this.sound.pickup();
      this.spawnDamage(this.playerX, this.playerZ - 0.8, 'HỒI ĐẦY HP & KI!', '#4ade80', true);
      this.onNotify(`Quy Lão Kame: "${msg}"`, 'Thế giới');
      this.onStateChange();
      return;
    }

    // 4) Nearby Gatherable Resource Node (Ore / Wood / Mushroom)
    if (!this.state.flying && !this.gatherCast) {
      let bestNode: (typeof this.resourceNodes)[number] | null = null;
      let bestNodeD = 3.8;
      for (const rn of this.resourceNodes) {
        if (rn.respawn > 0) continue;
        const d = Math.hypot(this.playerX - rn.x, this.playerZ - rn.z);
        if (d < bestNodeD) { bestNodeD = d; bestNode = rn; }
      }
      if (bestNode) {
        this.gatherCast = { nodeId: bestNode.id, timer: 0, dur: 0.55 };
        this.sound.melee();
        return;
      }
    }

    // 5) Nearby Fishing Spot on Kame Beach shoreline
    if (!this.state.flying) {
      for (const fs of this.fishingSpots) {
        if (Math.hypot(this.playerX - fs.x, this.playerZ - fs.z) <= 4.4) {
          this.facingDir = 'front';
          this.fishingState = {
            spotX: fs.x,
            spotZ: fs.z + 2.2,
            phase: 'waiting',
            timer: 1.5 + Math.random() * 1.4,
          };
          this.sound.dash();
          this.onNotify('Đã thả cần câu! Đợi cá cắn rồi bấm G hoặc Space...');
          return;
        }
      }
    }
  }

  private notifyCannotAttackWhileFlying() {
    if (this.flyNotifyCd <= 0) {
      this.flyNotifyCd = 1.6;
      this.onNotify('Hãy hạ cánh (phím F) để dùng chiêu thức hoặc đánh thường!');
    }
  }

  public getTransformForm(): TransformForm {
    return this.transformForm;
  }

  public cycleTargetMob() {
    const alive = this.mobs
      .filter((m) => m.hp > 0)
      .map((m) => ({ m, d: Math.hypot(m.x - this.playerX, m.z - this.playerZ) }))
      .filter((x) => x.d <= 36)
      .sort((a, b) => a.d - b.d);
    if (alive.length === 0) {
      this.targetedMobId = null;
      return;
    }
    const idx = alive.findIndex((x) => x.m.id === this.targetedMobId);
    const next = alive[(idx + 1) % alive.length].m;
    this.targetedMobId = next.id;
    this.sound.click();
  }

  public getTargetedMobInfo(): {
    id: string;
    name: string;
    hp: number;
    maxHp: number;
    isBoss: boolean;
    dist: number;
    powerLevel: number;
  } | null {
    if (!this.targetedMobId) return null;
    const m = this.mobs.find((x) => x.id === this.targetedMobId && x.hp > 0);
    if (!m) {
      this.targetedMobId = null;
      return null;
    }
    const dist = Math.hypot(m.x - this.playerX, m.z - this.playerZ);
    if (dist > 42) {
      this.targetedMobId = null;
      return null;
    }
    const powerLevel = m.isBoss ? 48500 : Math.round(m.maxHp * 2.4 + 1200);
    return {
      id: m.id,
      name: m.name,
      hp: m.hp,
      maxHp: m.maxHp,
      isBoss: m.isBoss,
      dist: Math.round(dist),
      powerLevel,
    };
  }

  public getAtmosphereInfo(): { timeStr: string; icon: string; weather: string; nightAmt: number; sunsetAmt: number; storm: boolean } {
    const h = ((this.worldClockHours % 24) + 24) % 24;
    const hh = Math.floor(h);
    const mm = Math.floor((h - hh) * 60);
    const timeStr = `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    let nightAmt = 0;
    let sunsetAmt = 0;
    if (h >= 19.5 || h < 5.0) {
      nightAmt = 1;
    } else if (h >= 17.0 && h < 19.5) {
      nightAmt = (h - 17.0) / 2.5;
      sunsetAmt = Math.sin(((h - 17.0) / 2.5) * Math.PI);
    } else if (h >= 5.0 && h < 7.0) {
      nightAmt = 1 - (h - 5.0) / 2.0;
      sunsetAmt = Math.sin(((h - 5.0) / 2.0) * Math.PI) * 0.65;
    } else if (h >= 16.0 && h < 17.0) {
      sunsetAmt = (h - 16.0) * 0.55;
    }
    const icon = this.isStormWeather ? '⛈' : nightAmt > 0.55 ? '🌙' : sunsetAmt > 0.35 ? '🌅' : '☀';
    const weather = this.isStormWeather ? 'Mưa giông' : nightAmt > 0.55 ? 'Đêm quang' : sunsetAmt > 0.35 ? 'Hoàng hôn' : 'Nắng';
    return { timeStr, icon, weather, nightAmt, sunsetAmt, storm: this.isStormWeather };
  }

  public cycleWeatherPreset() {
    // Cycle cleanly: Nắng trưa -> Hoàng hôn -> Đêm -> Mưa giông -> Nắng trưa
    const h = ((this.worldClockHours % 24) + 24) % 24;
    if (this.isStormWeather) {
      this.isStormWeather = false;
      this.worldClockHours = 12.0;
    } else if (h >= 7 && h < 16.5) {
      this.worldClockHours = 17.9;
    } else if (h >= 16.5 && h < 20.0) {
      this.worldClockHours = 22.25;
    } else {
      this.worldClockHours = 15.5;
      this.isStormWeather = true;
    }
    const info = this.getAtmosphereInfo();
    this.state.weather = info.weather;
    this.sound.click();
    this.onNotify(`Thời gian & Thời tiết: ${info.icon} ${info.timeStr} · ${info.weather}`);
    this.onStateChange();
  }

  public activateTransformForm(form: Exclude<TransformForm, 'none'>) {
    if (this.playerDead) return;
    if (this.state.flying || this.flyLandTimer > 0) {
      this.notifyCannotAttackWhileFlying();
      return;
    }
    if (this.transformSeq && !this.transformSeq.applied) return; // already powering up!

    // Pressing the SAME form skill again cleanly reverts to Base Goku
    if (this.transformForm === form) {
      this.transformForm = 'none';
      this.transformSeq = null;
      this.state.transformed = false;
      this.onNotify(`Đã thu hồi trạng thái ${TRANSFORM_DEFS[form].label}.`);
      this.onStateChange();
      return;
    }

    // Start dramatic 3-phase transformation sequence with dedicated Power-Up Stance!
    const pebbles = Array.from({ length: 10 }, (_, i) => ({
      ang: (i / 10) * Math.PI * 2 + (Math.random() - 0.5) * 0.35,
      dist: 1.8 + Math.random() * 2.1,
      h: Math.random() * 0.22,
      spd: 1.0 + Math.random() * 1.0,
      size: 8 + Math.random() * 6,
      color: i % 3 === 0 ? '#57534e' : i % 3 === 1 ? '#78716c' : '#44403c',
      variant: i % 6,
      rot: (Math.random() - 0.5) * 0.5,
      rotSpd: (Math.random() < 0.5 ? -1 : 1) * (0.45 + Math.random() * 0.9),
    }));
    this.transformSeq = {
      targetForm: form,
      timer: 0,
      chargeDur: 1.15,
      flashDur: 0.72,
      bannerDur: 1.6,
      applied: false,
      pebbles,
    };
    this.activeBeam = null;
    this.aimingSkill = null;
    this.dashTimer = 0;
    this.sound.chargeTick();
    this.spawnDamage(this.playerX, this.playerZ - 1.2, 'BIẾN HÌNH!', TRANSFORM_DEFS[form].color, true);
    const q = this.state.quests.find((x) => x.id === 'q_side_auto');
    if (q && !q.done) { q.progress = 1; q.done = true; }
    this.advanceQuest('q_story_5', 1);
    // Cốt truyện Ch.10: luyện Biến Hình cùng Ông Gohan (3 lần)
    this.advanceQuest('q_story_10', 1);
    this.onStateChange();
  }

  public toggleTransform(revertToBase = false) {
    if (revertToBase || this.transformForm !== 'none') {
      this.transformForm = 'none';
      this.transformSeq = null;
      this.state.transformed = false;
      this.onNotify('Đã thu hồi hào quang biến hình.');
      this.onStateChange();
      return;
    }
    this.activateTransformForm('ssj');
  }

  public triggerDash() {
    if (this.dashTimer > 0 || this.activeBeam) return;
    this.dashTimer = 0.2;
    const len = Math.hypot(this.moveDirX, this.moveDirZ) || 1;
    this.dashDx = this.moveDirX / len;
    this.dashDz = this.moveDirZ / len;
    this.sound.dash();
    this.spawnDamage(this.playerX, this.playerZ, 'LƯỚT!', '#e2e8f0', false);
  }

  // ======================= BỘ 9 CHIÊU XAYDA + ĐẬU THẦN =======================
  private spendKiForSkill(kiCost: number): boolean {
    if (this.state.ki < kiCost) {
      this.onNotify('Không đủ Ki! Dùng Đậu Thần (phím 0) hoặc kỹ năng hồi phục.');
      return false;
    }
    this.state.ki = Math.max(0, this.state.ki - kiCost);
    return true;
  }

  /** Hệ số sát thương Biến Khỉ (+70%) */
  private getApeDamageMult(): number {
    return this.apeTimer > 0 ? 1.7 : 1;
  }

  /** Hệ số sát thương Giant Namek / Khổng lồ hóa (+65%) */
  private getGiantNamekDamageMult(): number {
    return this.giantNamekTimer > 0 ? 1.65 : 1;
  }

  /** Tiêu 1 tầng critCharges (nếu còn) -> đòn hiện tại chắc chắn Chí Mạng */
  private consumeCritCharge(): boolean {
    if (this.critCharges > 0) {
      this.critCharges--;
      return true;
    }
    return false;
  }

  /** Hệ số sát thương Kaioken của tộc Trái Đất (+65%) */
  private getEarthKaiokenDamageMult(): number {
    return this.earthKaiokenTimer > 0 ? 1.65 : 1;
  }

  /** Hệ số sát thương Golden Frieza (+75%) */
  private getFriezaGoldenDamageMult(): number {
    return this.friezaGoldenTimer > 0 ? 1.75 : 1;
  }

  /** Hệ số tốc độ Golden Frieza (+25%) */
  private getFriezaGoldenSpeedMult(): number {
    return this.friezaGoldenTimer > 0 ? 1.25 : 1;
  }

  /** Công thức sát thương chưởng chuẩn (đã tính biến hình, hợp thể, Biến Khỉ / Giant Namek / Kaioken) */
  private computeSkillDamage(mult: number): number {
    // Chỉ số trang bị NRO đang mặc + set kích hoạt (Sức đánh/Khí công cộng thẳng & % tăng sát thương)
    const gear = this.getGearBonus();
    const perk = this.getFusionPerk();
    const effKiPow = (this.state.stats.kiPow + gear.kiPow) * (1 + (perk?.kiAtkPct ?? 0) / 100);
    const effStr = (this.state.stats.str + gear.str) * (1 + (perk?.atkPct ?? 0) / 100);
    const base = (effKiPow * 0.45 + effStr * 0.25) * mult;
    return Math.round(
      base *
        (1 + (gear.dmgPct + gear.kiDmgPct) / 100) *
        this.getTierAtkMult() *
        (this.state.transformed ? 1.65 : 1) *
        (this.state.fused ? 1.35 : 1) *
        this.getApeDamageMult() *
        this.getGiantNamekDamageMult() *
        this.getEarthKaiokenDamageMult() *
        this.getFriezaGoldenDamageMult()
    );
  }

  public getSkillCooldown(slotIndex: number): { rem: number; max: number } {
    const namekMaxes = [0.35, 1.5, 9, 20, 28, 24, 0.5, 14, 22, 0, 32];
    const earthMaxes = [0.35, 1.8, 14, 18, 24, 16, 9, 15, 28];
    const friezaMaxes = [0.35, 1.5, 4.5, 26, 20, 16, 14, 8, 30];
    const saiyanMaxes = [0.4, 1.6, 10, 28, 35, 14, 12, 22, 3.2, 0, 0];
    const maxes =
      this.state.race === 'namek' ? namekMaxes : this.state.race === 'earth' ? earthMaxes : this.state.race === 'frieza' ? friezaMaxes : saiyanMaxes;
    const max = maxes[slotIndex] ?? 0;
    const rem = Math.max(0, this.skillCds[slotIndex] ?? 0);
    return { rem, max };
  }

  public triggerSkill(slotIndex: number, aimDir?: { dx: number; dz: number }, targetPos?: { x: number; z: number }) {
    if (this.playerDead) return;
    // Slot 9 (Phím 0) — Đậu Thần: hồi đầy 100% HP & KI (không tốn Ki, không hồi chiêu, dùng được cả khi bay)
    if (slotIndex === 9) {
      this.eatSenzuBean();
      return;
    }
    // Tộc Namek: tách hẳn sang bộ 10 chiêu riêng (slot 0..8 + slot 10 Ma Phong Ba · phím Y)
    if (this.state.race === 'namek') {
      this.triggerNamekSkill(slotIndex, aimDir, targetPos);
      return;
    }
    // Tộc Trái Đất: bộ 9 kỹ năng riêng (slot 0..8 · phím 1..9)
    if (this.state.race === 'earth') {
      this.triggerEarthSkill(slotIndex, aimDir, targetPos);
      return;
    }
    // Tộc Frieza (Băng Giá): bộ 9 kỹ năng riêng (slot 0..8 · phím 1..9)
    if (this.state.race === 'frieza') {
      this.triggerFriezaSkill(slotIndex, aimDir, targetPos);
      return;
    }
    const isCombatSlot = slotIndex >= 0 && slotIndex <= 8;
    if (isCombatSlot && (this.state.flying || this.flyLandTimer > 0)) {
      this.notifyCannotAttackWhileFlying();
      return;
    }
    if (!isCombatSlot) return;
    if (this.skillCds[slotIndex] > 0) return; // đang hồi chiêu

    switch (slotIndex) {
      case 0: {
        // Đấm Galick: cận chiến hướng chuột, 5 KI, CD 0.4s, mult 1.25, critCharges -> chắc chắn Chí Mạng
        this.meleeAttack(1.25, aimDir);
        if (this.apeTimer > 0) this.startSkillCastAnim('galick', aimDir);
        return;
      }
      case 1: {
        // Atomic: 26 KI, CD 1.6s — tụ cầu tím giữa 2 bàn tay trong 0.22s (frame 0..1) rồi đẩy thẳng ra từ lòng bàn tay ở frame 2!
        if (this.state.ki < 26) {
          this.onNotify('Không đủ Ki! Dùng Đậu Thần (phím 0) hoặc kỹ năng hồi phục.');
          return;
        }
        this.state.ki = Math.max(0, this.state.ki - 26);
        const dir = aimDir ?? this.computeAimDir();
        const len = Math.hypot(dir.dx, dir.dz) || 1;
        const dx = dir.dx / len;
        const dz = dir.dz / len;
        this.moveDirX = dx;
        this.moveDirZ = dz;
        this.facingDir = getDir8FromVector(dx, dz);
        const forceCrit = this.apeTimer > 0 ? true : this.consumeCritCharge();
        this.skillCds[1] = 1.6;
        this.apeActionTimer = Math.max(this.apeActionTimer, 0.52);
        this.startSkillCastAnim('atomic', { dx, dz });
        this.pendingAtomic = { timer: 0, dur: 0.22, dx, dz, forceCrit };
        this.sound.chargeTick();
        this.onStateChange();
        return;
      }
      case 2: {
        // Tái tạo năng lượng: 0 KI, CD 10s, hồi HP/KI trong 3s + 3 tầng critCharges
        this.skillCds[2] = 10.0;
        this.regenTimer = 3.0;
        this.critCharges = 3;
        this.startSkillCastAnim('regen');
        if (this.skillCastAnim && this.skillCastAnim.key === 'regen') this.skillCastAnim.dur = 3.0;
        if (this.apeSkillAnim && this.apeSkillAnim.key === 'regen') this.apeSkillAnim.dur = 3.0;
        this.spawnDamage(this.playerX, this.playerZ - 1.1, 'TÁI TẠO · CRIT x3!', '#4ade80', true);
        this.hitBursts.push({ x: this.playerX, z: this.playerZ, life: 0.5, maxLife: 0.5, ramp: KI_RAMPS.auraGreen, seed: Math.random() * 100 });
        this.sound.transform();
        this.onNotify('Tái tạo năng lượng: hồi mạnh HP/KI trong 3s + 3 đòn đánh/chưởng tiếp theo chắc chắn Chí Mạng!');
        this.onStateChange();
        return;
      }
      case 3: {
        // Biến khỉ: 45 KI, CD 28s, Khỉ Đột khổng lồ 18s
        if (!this.spendKiForSkill(45)) return;
        this.skillCds[3] = 28.0;
        this.activateGiantApe();
        return;
      }
      case 4: {
        // Tự phát nổ: 60 KI, CD 35s, hy sinh HP hiện tại (còn 1 HP) -> nổ diện rộng bán kính 10.5
        if (this.state.hp <= 1) {
          this.onNotify('HP quá thấp để Tự phát nổ!');
          return;
        }
        if (!this.spendKiForSkill(60)) return;
        this.skillCds[4] = 35.0;
        this.startSkillCastAnim('self_destruct');
        this.selfDestruct();
        return;
      }
      case 5: {
        // Khiên năng lượng: 30 KI, CD 14s, miễn nhiễm 100% sát thương 5s
        if (!this.spendKiForSkill(30)) return;
        this.skillCds[5] = 14.0;
        this.energyShieldMaxTimer = 5.0;
        this.energyShieldTimer = 5.0;
        this.startSkillCastAnim('shield');
        this.spawnDamage(this.playerX, this.playerZ - 1.1, 'KHIÊN NĂNG LƯỢNG!', '#38bdf8', true);
        this.sound.guard();
        this.onNotify('Khiên năng lượng: miễn nhiễm 100% sát thương từ quái/Boss trong 5s!');
        this.onStateChange();
        return;
      }
      case 6: {
        // Trói (định hướng 16m): bắn tia vàng theo đúng hướng nhắm — trúng quái đầu tiên trên đường bay sẽ trói 4.5s!
        if (!this.spendKiForSkill(28)) return;
        const dir = aimDir ?? this.computeAimDir();
        const len = Math.hypot(dir.dx, dir.dz) || 1;
        const dx = dir.dx / len;
        const dz = dir.dz / len;
        this.moveDirX = dx;
        this.moveDirZ = dz;
        this.facingDir = getDir8FromVector(dx, dz);
        this.skillCds[6] = 12.0;

        // Tìm quái/boss đầu tiên nằm trên đường tia định hướng (dài 16m)
        const MAX_RANGE = 16;
        let hitMob: MobEntity | null = null;
        let bestAlong = Infinity;
        for (const m of this.mobs) {
          if (m.hp <= 0) continue;
          const rx = m.x - this.playerX;
          const rz = m.z - this.playerZ;
          const along = rx * dx + rz * dz;
          if (along < 0.3 || along > MAX_RANGE) continue;
          const perp = Math.abs(rx * -dz + rz * dx);
          const hitW = 1.35 + (m.isBoss ? 1.1 : 0.45);
          if (perp <= hitW && along < bestAlong) {
            bestAlong = along;
            hitMob = m;
          }
        }

        if (hitMob) {
          hitMob.stunTimer = 4.5;
          hitMob.vx = 0;
          hitMob.vz = 0;
          hitMob.kbVx = 0;
          hitMob.kbVz = 0;
          hitMob.moving = false;
          hitMob.animSpeed = 0;
          hitMob.attackAnimTimer = 0;
          hitMob.attackCd = Math.max(hitMob.attackCd, 1.0);
          this.targetedMobId = hitMob.id;
          this.bindBeamFx = { mobId: hitMob.id, timer: 0, dur: 4.5 };
          this.bindMissFx = null;
          this.startSkillCastAnim('bind', { dx, dz });
          if (this.skillCastAnim && this.skillCastAnim.key === 'bind') this.skillCastAnim.dur = 4.5;
          if (this.apeSkillAnim && this.apeSkillAnim.key === 'bind') this.apeSkillAnim.dur = 4.5;
          this.spawnDamage(hitMob.x, hitMob.z - 1.0, 'TRÓI 4.5s!', '#facc15', true);
          this.hitBursts.push({ x: hitMob.x, z: hitMob.z, life: 0.4, maxLife: 0.4, ramp: KI_RAMPS.auraGold, seed: Math.random() * 100 });
          this.sound.chargeTick();
          this.onNotify(`Đã Trói ${hitMob.name} trong 4.5s!`);
        } else {
          // Bắn trượt: vẫn phóng tia vàng ngắn 0.4s theo đúng hướng đã định hướng
          this.bindBeamFx = null;
          this.bindMissFx = { tx: this.playerX + dx * MAX_RANGE, tz: this.playerZ + dz * MAX_RANGE, timer: 0, dur: 0.4 };
          this.startSkillCastAnim('bind', { dx, dz });
          if (this.skillCastAnim && this.skillCastAnim.key === 'bind') this.skillCastAnim.dur = 0.42;
          if (this.apeSkillAnim && this.apeSkillAnim.key === 'bind') this.apeSkillAnim.dur = 0.42;
          this.sound.chargeTick();
          this.onNotify('Trói trượt mục tiêu!');
        }
        this.onStateChange();
        return;
      }
      case 7: {
        // Huýt sáo: 24 KI, CD 22s, +35% Max HP cho bản thân & đệ tử Krillin trong 20s
        if (!this.spendKiForSkill(24)) return;
        this.skillCds[7] = 22.0;
        this.startSkillCastAnim('whistle');
        this.activateWhistle();
        return;
      }
      case 8: {
        // Cadic Liên Hoàn Chưởng: 34 KI, CD 3.2s, bắn 6 quả cầu liên hoàn mỗi 0.09s
        if (!this.spendKiForSkill(34)) return;
        this.skillCds[8] = 3.2;
        this.barrageShotsLeft = 6;
        this.barrageTimer = 0;
        this.apeActionTimer = Math.max(this.apeActionTimer, 0.6);
        this.startSkillCastAnim('cadic', aimDir);
        this.onNotify('Cadic Liên Hoàn Chưởng! Bắn 6 quả cầu năng lượng liên hoàn!');
        this.onStateChange();
        return;
      }
    }
  }

  // ======================= BỘ 10 CHIÊU TỘC NAMEK (slot 0..8 + slot 10 · phím Y) =======================
  private triggerNamekSkill(slotIndex: number, aimDir?: { dx: number; dz: number }, targetPos?: { x: number; z: number }) {
    const isCombatSlot = (slotIndex >= 0 && slotIndex <= 8) || slotIndex === 10;
    if (!isCombatSlot) return;
    if (this.state.flying || this.flyLandTimer > 0) {
      this.notifyCannotAttackWhileFlying();
      return;
    }
    if ((this.skillCds[slotIndex] ?? 0) > 0) return; // đang hồi chiêu

    switch (slotIndex) {
      case 0: {
        // Đấm Demon: cận chiến nhanh hướng chuột — 4 KI, CD 0.35s, mult 1.1
        if (this.meleeAttack(1.1, aimDir, { kiCost: 4, cd: 0.35, slashDur: 0.2 })) {
          this.skillCds[0] = 0.35;
        }
        return;
      }
      case 1: {
        // Masenko: 24 KI, CD 1.5s — chưởng cầu vàng rực định hướng theo aimDir (speed 30, mult 2.45)
        if (this.state.ki < 24) {
          this.onNotify('Không đủ Ki! Dùng Đậu Thần (phím 0) hoặc kỹ năng hồi phục.');
          return;
        }
        const dir = aimDir ?? this.computeAimDir();
        const len = Math.hypot(dir.dx, dir.dz) || 1;
        const dx = dir.dx / len;
        const dz = dir.dz / len;
        if (!this.castProjectile('Masenko', '#facc15', 24, 2.45, 0.65, 30, 'orb', { dx, dz }, { life: 0.9, vfx: 'masenko' })) return;
        this.skillCds[1] = 1.5;
        this.moveDirX = dx;
        this.moveDirZ = dz;
        this.facingDir = getDir8FromVector(dx, dz);
        this.namekCastAnim = { key: 'cast_masenko', timer: 0, dur: 0.48, flipX: dx < -0.05 };
        this.hitBursts.push({
          x: this.playerX + dx * 1.1,
          z: this.playerZ + dz * 1.1,
          life: 0.28,
          maxLife: 0.28,
          ramp: KI_RAMPS.kienzan,
          seed: Math.random() * 100,
        });
        this.onStateChange();
        return;
      }
      case 2: {
        // Trị thương: 22 KI, CD 9s — hồi tức thì +42% Max HP bản thân & +50% Max HP đệ tử Krillin
        if (!this.spendKiForSkill(22)) return;
        this.skillCds[2] = 9.0;
        this.namekCastAnim = { key: 'cast_heal', timer: 0, dur: 0.65, flipX: this.facingDir === 'left' || this.facingDir === 'front_left' || this.facingDir === 'back_left' };
        const selfHeal = Math.max(1, Math.round(this.state.maxHp * 0.42));
        this.state.hp = Math.min(this.state.maxHp, this.state.hp + selfHeal);
        const discipleHeal = Math.max(1, Math.round(this.state.discipleMaxHp * 0.5));
        this.state.discipleHp = Math.min(this.state.discipleMaxHp, this.state.discipleHp + discipleHeal);
        this.spawnDamage(this.playerX, this.playerZ - 1.1, `+${selfHeal} HP`, '#4ade80', true);
        this.spawnDamage(this.discipleX, this.discipleZ - 1.0, `+${discipleHeal} HP`, '#4ade80', true);
        this.namekHealFx.push({ x: this.playerX, z: this.playerZ, timer: 0, dur: 0.95 });
        this.namekHealFx.push({ x: this.discipleX, z: this.discipleZ, timer: 0, dur: 0.95 });
        for (const sm of this.namekSummons) {
          sm.hp = sm.maxHp;
          this.namekHealFx.push({ x: sm.x, z: sm.z, timer: 0, dur: 0.95 });
        }
        this.sound.pickup();
        this.onNotify(`Trị thương! Hồi +${selfHeal} HP cho bản thân và +${discipleHeal} HP cho đệ tử Krillin!`);
        this.onStateChange();
        return;
      }
      case 3: {
        // Demon Egg: 38 KI, CD 20s — đẻ trứng triệu hồi Tambourine cận chiến cực nhanh trong 30s
        if (!this.spendKiForSkill(38)) return;
        this.skillCds[3] = 20.0;
        const sx = this.playerX + this.moveDirX * 1.6;
        const sz = this.playerZ + this.moveDirZ * 1.6;
        const tHp = Math.max(400, Math.round(this.state.maxHp * 0.65));
        this.namekSummons.push({
          kind: 'tambourine',
          x: sx,
          z: sz,
          hp: tHp,
          maxHp: tHp,
          life: 30,
          hatchTimer: 0.9,
          hatchDur: 0.9,
          dirRow: 0,
          moving: false,
          attackTimer: 0,
          attackCd: 0.4,
        });
        if (this.namekSummons.length > 4) this.namekSummons.shift();
        this.spawnDamage(sx, sz - 1.1, '🥚 DEMON EGG · TAMBOURINE!', '#84cc16', true);
        this.sound.transform();
        this.onNotify('Demon Egg! Đang ấp nở Tambourine chiến đấu cùng trong 30s!');
        this.onStateChange();
        return;
      }
      case 4: {
        // Giant Namek (Khổng lồ hóa): 45 KI, CD 28s — +75% Max HP, +50% Max KI, +65% sát thương, to ~1.65x trong 18s
        if (!this.spendKiForSkill(45)) return;
        this.skillCds[4] = 28.0;
        this.activateGiantNamek();
        return;
      }
      case 5: {
        // Multi-form: 36 KI, CD 24s — tạo 2 bản sao Namek tồn tại 30s tự lao vào dùng Đấm Demon
        if (!this.spendKiForSkill(36)) return;
        this.skillCds[5] = 24.0;
        this.namekClones = [
          { x: this.playerX - 1.6, z: this.playerZ + 0.4, life: 30, facingX: 1, facingZ: 0, moving: false, attackTimer: 0, attackCd: 0.3 },
          { x: this.playerX + 1.6, z: this.playerZ + 0.4, life: 30, facingX: -1, facingZ: 0, moving: false, attackTimer: 0, attackCd: 0.3 },
        ];
        this.spawnDamage(this.playerX, this.playerZ - 1.3, 'MULTI-FORM · x2 PHÂN THÂN!', '#38bdf8', true);
        this.hitBursts.push({ x: this.playerX, z: this.playerZ, life: 0.45, maxLife: 0.45, ramp: KI_RAMPS.auraBlue, seed: Math.random() * 100 });
        this.sound.transform();
        this.onNotify('Multi-form! Tạo 2 phân thân Namek tự động tung Đấm Demon trong 30s!');
        this.onStateChange();
        return;
      }
      case 6: {
        // Liên hoàn (cận chiến): 26 KI, CD 0.5s — chuỗi 3 đòn đấm cực nhanh cấu rỉa máu Boss
        if (!this.spendKiForSkill(26)) return;
        this.skillCds[6] = 0.5;
        const dir = aimDir ?? this.computeAimDir();
        const len = Math.hypot(dir.dx, dir.dz) || 1;
        this.flurryDir = { dx: dir.dx / len, dz: dir.dz / len };
        this.flurryLeft = 3;
        this.flurryTimer = 0;
        this.moveDirX = this.flurryDir.dx;
        this.moveDirZ = this.flurryDir.dz;
        this.facingDir = getDir8FromVector(this.flurryDir.dx, this.flurryDir.dz);
        this.spawnDamage(this.playerX, this.playerZ - 1.1, 'LIÊN HOÀN x3!', '#22c55e', true);
        this.onStateChange();
        return;
      }
      case 7: {
        // Sô cô la: 30 KI, CD 14s — tia phép hồng định hướng 16m biến mục tiêu thành kẹo Sô cô la vô hại 4.5s
        if (!this.spendKiForSkill(30)) return;
        this.skillCds[7] = 14.0;
        const dir = aimDir ?? this.computeAimDir();
        const len = Math.hypot(dir.dx, dir.dz) || 1;
        const dx = dir.dx / len;
        const dz = dir.dz / len;
        this.moveDirX = dx;
        this.moveDirZ = dz;
        this.facingDir = getDir8FromVector(dx, dz);
        this.namekCastAnim = { key: 'cast_chocolate', timer: 0, dur: 0.52, flipX: dx < -0.05 };
        const MAX_R = 16;
        let hitMob: MobEntity | null = null;
        let bestAlong = Infinity;
        for (const m of this.mobs) {
          if (m.hp <= 0) continue;
          const rx = m.x - this.playerX;
          const rz = m.z - this.playerZ;
          const along = rx * dx + rz * dz;
          if (along < 0.3 || along > MAX_R) continue;
          const perp = Math.abs(rx * -dz + rz * dx);
          if (perp <= 1.4 + (m.isBoss ? 1.1 : 0.45) && along < bestAlong) {
            bestAlong = along;
            hitMob = m;
          }
        }
        if (hitMob) {
          hitMob.chocolateTimer = 4.5;
          hitMob.stunTimer = Math.max(hitMob.stunTimer, 4.5);
          hitMob.vx = 0;
          hitMob.vz = 0;
          hitMob.moving = false;
          this.targetedMobId = hitMob.id;
          this.chocoBeamFx = { tx: hitMob.x, tz: hitMob.z, timer: 0, dur: 0.45 };
          this.spawnDamage(hitMob.x, hitMob.z - 1.0, '🍫 SÔ CÔ LA 4.5s!', '#f472b6', true);
          this.hitBursts.push({ x: hitMob.x, z: hitMob.z, life: 0.4, maxLife: 0.4, ramp: KI_RAMPS.deathBeam, seed: Math.random() * 100 });
          this.sound.pickup();
          this.onNotify(`Đã biến ${hitMob.name} thành kẹo Sô cô la vô hại trong 4.5s!`);
        } else {
          this.chocoBeamFx = { tx: this.playerX + dx * MAX_R, tz: this.playerZ + dz * MAX_R, timer: 0, dur: 0.35 };
          this.sound.kiBlast();
          this.onNotify('Tia Sô cô la bắn trượt mục tiêu!');
        }
        this.onStateChange();
        return;
      }
      case 8: {
        // Dragon Egg: 42 KI, CD 22s — đẻ trứng Rồng triệu hồi Cymbal bắn sét tầm xa trong 30s
        if (!this.spendKiForSkill(42)) return;
        this.skillCds[8] = 22.0;
        const sx = this.playerX + this.moveDirX * 1.8;
        const sz = this.playerZ + this.moveDirZ * 1.8;
        const cHp = Math.max(500, Math.round(this.state.maxHp * 0.85));
        this.namekSummons.push({
          kind: 'cymbal',
          x: sx,
          z: sz,
          hp: cHp,
          maxHp: cHp,
          life: 30,
          hatchTimer: 0.95,
          hatchDur: 0.95,
          dirRow: 0,
          moving: false,
          attackTimer: 0,
          attackCd: 0.5,
        });
        if (this.namekSummons.length > 4) this.namekSummons.shift();
        this.spawnDamage(sx, sz - 1.1, '🐉 DRAGON EGG · CYMBAL!', '#14b8a6', true);
        this.sound.transform();
        this.onNotify('Dragon Egg! Đang ấp nở Cymbal hỗ trợ bắn sét trong 30s!');
        this.onStateChange();
        return;
      }
      case 10: {
        // Tuyệt kỹ Ma Phong Ba (Phím Y): 70 KI, CD 32s — đặt bình tại vị trí đã chọn (tối đa 12m), hút quái bán kính 9m trong 2.3s rồi nổ!
        if (!this.spendKiForSkill(70)) return;
        this.skillCds[10] = 32.0;
        const pos = targetPos ?? this.computeAimGroundPos(12);
        const cx = pos.x;
        const cz = pos.z;
        const aimDx = cx - this.playerX;
        const aimDz = cz - this.playerZ;
        if (Math.hypot(aimDx, aimDz) > 0.1) {
          this.facingDir = getDir8FromVector(aimDx, aimDz);
        }
        const trappedIds: string[] = [];
        for (const m of this.mobs) {
          if (m.hp <= 0) continue;
          if (Math.hypot(m.x - cx, m.z - cz) <= 9.0) {
            m.stunTimer = Math.max(m.stunTimer, 2.3);
            trappedIds.push(m.id);
          }
        }
        this.mafubaFx = { x: cx, z: cz, timer: 0, dur: 2.3, exploded: false, trappedIds };
        this.namekCastAnim = { key: 'cast_mafuba', timer: 0, dur: 0.9, flipX: aimDx < -0.05 };
        this.spawnDamage(cx, cz - 1.5, `🏺 MA PHONG BA! (${trappedIds.length} mục tiêu)`, '#10b981', true);
        if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 10);
        this.sound.transform();
        this.onNotify(`Tuyệt kỹ Ma Phong Ba! Hút ${trappedIds.length} đối thủ vào bình phong ấn!`);
        this.onStateChange();
        return;
      }
    }
  }

  // ======================= BỘ 9 CHIÊU TỘC TRÁI ĐẤT (slot 0..8 · phím 1..9) =======================
  private setEarthCastAnim(key: EarthSheetKey, dur: number, flipX: boolean) {
    this.earthCastAnim = { key, timer: 0, dur, flipX };
  }

  private triggerEarthSkill(slotIndex: number, aimDir?: { dx: number; dz: number }, targetPos?: { x: number; z: number }) {
    if (slotIndex < 0 || slotIndex > 8) return;
    if (this.state.flying || this.flyLandTimer > 0) {
      this.notifyCannotAttackWhileFlying();
      return;
    }
    if ((this.skillCds[slotIndex] ?? 0) > 0) return; // đang hồi chiêu

    switch (slotIndex) {
      case 0: {
        // Đấm Dragon: cận chiến nhanh hướng chuột — 4 KI, CD 0.35s, mult 1.15
        if (this.meleeAttack(1.15, aimDir, { kiCost: 4, cd: 0.35, slashDur: 0.2 })) {
          this.skillCds[0] = 0.35;
        }
        return;
      }
      case 1: {
        // Kamejoko: 24 KI, CD 1.8s — chưởng cầu năng lượng xanh lam bay định hướng (mult 2.9, speed 32) kèm đuôi & nổ trúng mục tiêu!
        if (this.state.ki < 24) {
          this.onNotify('Không đủ Ki! Dùng Đậu Thần (phím 0) hoặc kỹ năng hồi phục.');
          return;
        }
        const dir = aimDir ?? this.computeAimDir();
        const len = Math.hypot(dir.dx, dir.dz) || 1;
        const dx = dir.dx / len;
        const dz = dir.dz / len;
        if (!this.castProjectile('Kamejoko', '#38bdf8', 24, 2.9, 0.7, 32, 'orb', { dx, dz }, { life: 0.9, vfx: 'kame' })) return;
        this.skillCds[1] = 1.8;
        this.moveDirX = dx;
        this.moveDirZ = dz;
        this.facingDir = getDir8FromVector(dx, dz);
        this.setEarthCastAnim('cast_kame', 0.48, dx < -0.05);
        this.hitBursts.push({
          x: this.playerX + dx * 1.1,
          z: this.playerZ + dz * 1.1,
          life: 0.3,
          maxLife: 0.3,
          ramp: KI_RAMPS.kame,
          seed: Math.random() * 100,
        });
        this.onNotify('KAMEJOKO!');
        this.onStateChange();
        return;
      }
      case 2: {
        // Thái Dương Hạ San: 28 KI, CD 14s — AoE bán kính 8.5m quanh người, choáng/mù toàn bộ quái 3.5s
        if (!this.spendKiForSkill(28)) return;
        this.skillCds[2] = 14.0;
        const RADIUS = 8.5;
        let hitCount = 0;
        for (const m of this.mobs) {
          if (m.hp <= 0) continue;
          if (Math.hypot(m.x - this.playerX, m.z - this.playerZ) <= RADIUS + (m.isBoss ? 1.2 : 0.4)) {
            m.stunTimer = Math.max(m.stunTimer, 3.5);
            m.solarBlindTimer = 3.5;
            m.vx = 0;
            m.vz = 0;
            m.kbVx = 0;
            m.kbVz = 0;
            m.moving = false;
            m.animSpeed = 0;
            m.attackAnimTimer = 0;
            m.attackCd = Math.max(m.attackCd, 1.0);
            hitCount++;
          }
        }
        this.earthSolarFx = { x: this.playerX, z: this.playerZ, timer: 0, dur: 1.05 };
        this.setEarthCastAnim(
          'cast_solar',
          0.6,
          this.facingDir === 'left' || this.facingDir === 'front_left' || this.facingDir === 'back_left'
        );
        this.spawnDamage(this.playerX, this.playerZ - 1.4, `THÁI DƯƠNG HẠ SAN! (${hitCount})`, '#fde047', true);
        this.hitBursts.push({ x: this.playerX, z: this.playerZ, life: 0.6, maxLife: 0.6, ramp: KI_RAMPS.auraGold, seed: Math.random() * 100 });
        if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 10);
        this.sound.transform();
        this.onNotify(`Thái Dương Hạ San! Làm choáng/mù ${hitCount} mục tiêu trong bán kính ${RADIUS}m (3.5s)!`);
        this.onStateChange();
        return;
      }
      case 3: {
        // Kaioken: 30 KI + 15% HP hiện tại, CD 18s — +65% sát thương trong 12s, hào quang đỏ
        if (!this.spendKiForSkill(30)) return;
        const hpCost = Math.round(this.state.hp * 0.15);
        this.state.hp = Math.max(1, this.state.hp - hpCost);
        this.skillCds[3] = 18.0;
        this.earthKaiokenTimer = 12.0;
        this.setEarthCastAnim(
          'cast_kaioken',
          0.7,
          this.facingDir === 'left' || this.facingDir === 'front_left' || this.facingDir === 'back_left'
        );
        this.spawnDamage(this.playerX, this.playerZ - 1.4, 'KAIOKEN · +65% ST!', '#ef4444', true);
        this.hitBursts.push({ x: this.playerX, z: this.playerZ, life: 0.55, maxLife: 0.55, ramp: KI_RAMPS.kaioken, seed: Math.random() * 100 });
        if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 8);
        this.sound.transform();
        this.onNotify(`Kaioken! Hiến tế ${hpCost} HP: +65% sát thương trong 12s!`);
        this.onStateChange();
        return;
      }
      case 4: {
        // Quả Cầu Kênh Khi: 55 KI, CD 24s — tụ 0.6s tại chỗ rồi ném cầu xanh khổng lồ tới điểm rơi, nổ AoE bán kính 8m (mult 4.8)
        if (!this.spendKiForSkill(55)) return;
        this.skillCds[4] = 24.0;
        const pos = targetPos ?? this.computeAimGroundPos(18);
        const adx = pos.x - this.playerX;
        const adz = pos.z - this.playerZ;
        if (Math.hypot(adx, adz) > 0.1) this.facingDir = getDir8FromVector(adx, adz);
        const dist = Math.hypot(adx, adz);
        this.earthSpiritBomb = {
          timer: 0,
          chargeDur: 1.15,
          sx: this.playerX,
          sz: this.playerZ,
          tx: pos.x,
          tz: pos.z,
          fx: this.playerX,
          fz: this.playerZ,
          flyTimer: 0,
          flyDur: Math.max(0.32, Math.min(0.85, dist / 18)),
          launched: false,
          exploded: false,
          radius: 8,
        };
        this.setEarthCastAnim('cast_spirit_bomb', 1.65, adx < -0.05);
        this.sound.chargeTick();
        this.onNotify('Quả Cầu Kênh Khi! Đang tụ năng lượng...');
        this.onStateChange();
        return;
      }
      case 5: {
        // Khiên Năng Lượng: 32 KI, CD 16s — chặn 100% sát thương trong 5.5s (dùng chung shield_anim.png)
        if (!this.spendKiForSkill(32)) return;
        this.skillCds[5] = 16.0;
        this.energyShieldMaxTimer = 5.5;
        this.energyShieldTimer = 5.5;
        this.setEarthCastAnim(
          'cast_kaioken',
          0.5,
          this.facingDir === 'left' || this.facingDir === 'front_left' || this.facingDir === 'back_left'
        );
        this.spawnDamage(this.playerX, this.playerZ - 1.4, 'KHIÊN NĂNG LƯỢNG!', '#38bdf8', true);
        this.hitBursts.push({ x: this.playerX, z: this.playerZ, life: 0.45, maxLife: 0.45, ramp: KI_RAMPS.auraBlue, seed: Math.random() * 100 });
        this.sound.guard();
        this.onNotify('Khiên Năng Lượng: chặn 100% sát thương trong 5.5s!');
        this.onStateChange();
        return;
      }
      case 6: {
        // Dịch Chuyển Tức Thời: 22 KI, CD 9s — tới sát mục tiêu gần chuột nhất trong 16m, choáng 1.2s + 1.4x sát thương
        if (this.state.ki < 22) {
          this.onNotify('Không đủ Ki! Dùng Đậu Thần (phím 0) hoặc kỹ năng hồi phục.');
          return;
        }
        const RANGE = 18;
        const cursor = this.getAimWorldPos() ?? { x: this.playerX, z: this.playerZ };
        let target: MobEntity | null = null;
        let bestD = Infinity;
        for (const m of this.mobs) {
          if (m.hp <= 0) continue;
          if (Math.hypot(m.x - this.playerX, m.z - this.playerZ) > RANGE) continue;
          const dCursor = Math.hypot(m.x - cursor.x, m.z - cursor.z);
          if (dCursor < bestD) {
            bestD = dCursor;
            target = m;
          }
        }
        if (!target) {
          this.onNotify('Dịch Chuyển Tức Thời: không có mục tiêu nào trong 18m quanh con trỏ!');
          return;
        }
        this.state.ki = Math.max(0, this.state.ki - 22);
        this.skillCds[6] = 9.0;
        const fromX = this.playerX;
        const fromZ = this.playerZ;
        let ox = fromX - target.x;
        let oz = fromZ - target.z;
        const ol = Math.hypot(ox, oz) || 1;
        ox /= ol;
        oz /= ol;
        const destX = target.x + ox * 1.8;
        const destZ = target.z + oz * 1.8;
        this.playerX = destX;
        this.playerZ = destZ;
        this.moveDirX = -ox;
        this.moveDirZ = -oz;
        this.facingDir = getDir8FromVector(-ox, -oz);
        this.earthTeleportFx = { fromX, fromZ, toX: destX, toZ: destZ, timer: 0, dur: 0.45 };
        this.setEarthCastAnim('cast_teleport', 0.42, -ox < -0.05);
        target.stunTimer = Math.max(target.stunTimer, 1.2);
        this.targetedMobId = target.id;
        const dmg = this.computeSkillDamage(1.4);
        const isCrit = this.consumeCritCharge() || Math.random() < 0.25;
        this.damageMob(target, dmg, isCrit, '#a855f7');
        this.spawnDamage(target.x, target.z - 1.1, 'DỊCH CHUYỂN!', '#a855f7', true);
        this.hitBursts.push({ x: destX, z: destZ, life: 0.42, maxLife: 0.42, ramp: KI_RAMPS.auraPurple, seed: Math.random() * 100 });
        if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 6);
        this.sound.dash();
        this.onNotify(`Dịch Chuyển Tức Thời tới ${target.name}! Choáng 1.2s + ${dmg} sát thương.`);
        this.onStateChange();
        return;
      }
      case 7: {
        // Thôi Miên: 26 KI, CD 15s — bắn sóng thôi miên tím-hồng bay định hướng 16m, trúng mục tiêu ru ngủ bất động hoàn toàn 5.0s!
        if (this.state.ki < 26) {
          this.onNotify('Không đủ Ki! Dùng Đậu Thần (phím 0) hoặc kỹ năng hồi phục.');
          return;
        }
        const dir = aimDir ?? this.computeAimDir();
        const len = Math.hypot(dir.dx, dir.dz) || 1;
        const dx = dir.dx / len;
        const dz = dir.dz / len;
        if (!this.castProjectile('Thôi Miên', '#c084fc', 26, 0, 0.85, 24, 'orb', { dx, dz }, { life: 0.72, vfx: 'hypnosis' })) return;
        this.skillCds[7] = 15.0;
        this.moveDirX = dx;
        this.moveDirZ = dz;
        this.facingDir = getDir8FromVector(dx, dz);
        this.setEarthCastAnim('cast_hypnosis', 0.55, dx < -0.05);
        this.hitBursts.push({ x: this.playerX + dx * 1.1, z: this.playerZ + dz * 1.1, life: 0.28, maxLife: 0.28, ramp: KI_RAMPS.auraPurple, seed: Math.random() * 100 });
        this.onStateChange();
        return;
      }
      case 8: {
        // Super Kamejoko (Tuyệt kỹ): 65 KI, CD 28s — luồng chưởng xanh lam-trắng cực đại, dày hơn hẳn Kamejoko (mult 5.8)
        if (this.activeBeam) return;
        if (this.state.ki < 65) {
          this.onNotify('Không đủ Ki! Dùng Đậu Thần (phím 0) hoặc kỹ năng hồi phục.');
          return;
        }
        const dir = aimDir ?? this.computeAimDir();
        const len = Math.hypot(dir.dx, dir.dz) || 1;
        const dx = dir.dx / len;
        const dz = dir.dz / len;
        this.startKameBeam(EARTH_SUPER_KAME_RAMP, '#7dd3fc', 65, 5.8, 26, 26, 0.5, 0.68, { dx, dz }, {
          tickFrac: 1 / 4,
          widthScale: 1.7,
          tintFilter: 'brightness(1.35) saturate(0.85)',
        });
        if (!this.activeBeam) return;
        this.skillCds[8] = 28.0;
        this.moveDirX = dx;
        this.moveDirZ = dz;
        this.facingDir = getDir8FromVector(dx, dz);
        this.setEarthCastAnim('cast_kame', 1.2, dx < -0.05);
        this.hitBursts.push({
          x: this.playerX + dx * 1.2,
          z: this.playerZ + dz * 1.2,
          life: 0.45,
          maxLife: 0.45,
          ramp: EARTH_SUPER_KAME_RAMP,
          seed: Math.random() * 100,
        });
        if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 10);
        this.onNotify('SUPER KAMEJOKO! Luồng chưởng xanh lam-trắng cực đại!');
        this.onStateChange();
        return;
      }
    }
  }

  // ======================= BỘ 9 CHIÊU TỘC FRIEZA (slot 0..8 · phím 1..9) =======================
  private setFriezaCastAnim(key: FriezaSheetKey, dur: number, flipX: boolean) {
    this.friezaCastAnim = { key, timer: 0, dur, flipX };
  }

  private triggerFriezaSkill(slotIndex: number, aimDir?: { dx: number; dz: number }, targetPos?: { x: number; z: number }) {
    if (slotIndex < 0 || slotIndex > 8) return;
    if (this.state.flying || this.flyLandTimer > 0) {
      this.notifyCannotAttackWhileFlying();
      return;
    }
    if ((this.skillCds[slotIndex] ?? 0) > 0) return; // đang hồi chiêu

    switch (slotIndex) {
      case 0: {
        // Quật Đuôi: cận chiến nhanh hướng chuột — 4 KI, CD 0.35s, mult 1.15
        if (this.meleeAttack(1.15, aimDir, { kiCost: 4, cd: 0.35, slashDur: 0.2 })) {
          this.skillCds[0] = 0.35;
        }
        return;
      }
      case 1: {
        // Death Beam: 22 KI, CD 1.5s — chưởng tia tím cực nhanh định hướng (mult 2.7)
        if (this.activeBeam) return;
        if (this.state.ki < 22) {
          this.onNotify('Không đủ Ki! Dùng Đậu Thần (phím 0) hoặc kỹ năng hồi phục.');
          return;
        }
        const dir = aimDir ?? this.computeAimDir();
        const len = Math.hypot(dir.dx, dir.dz) || 1;
        const dx = dir.dx / len;
        const dz = dir.dz / len;
        this.startKameBeam(KI_RAMPS.deathBeam, '#d946ef', 22, 2.7, 24, 7, 0.1, 0.34, { dx, dz }, { tickFrac: 1 / 2, widthScale: 0.72 });
        if (!this.activeBeam) return;
        this.skillCds[1] = 1.5;
        this.moveDirX = dx;
        this.moveDirZ = dz;
        this.facingDir = getDir8FromVector(dx, dz);
        this.setFriezaCastAnim('cast_beam', 0.42, dx < -0.05);
        this.hitBursts.push({
          x: this.playerX + dx * 1.1,
          z: this.playerZ + dz * 1.1,
          life: 0.22,
          maxLife: 0.22,
          ramp: KI_RAMPS.deathBeam,
          seed: Math.random() * 100,
        });
        this.onNotify('DEATH BEAM!');
        this.onStateChange();
        return;
      }
      case 2: {
        // Đĩa Tử Thần: 28 KI, CD 4.5s — phóng 2 đĩa tím song song, xuyên tối đa 6 mục tiêu mỗi đĩa (mult 2.2)
        if (!this.spendKiForSkill(28)) return;
        this.skillCds[2] = 4.5;
        const dir = aimDir ?? this.computeAimDir();
        const len = Math.hypot(dir.dx, dir.dz) || 1;
        const dx = dir.dx / len;
        const dz = dir.dz / len;
        this.moveDirX = dx;
        this.moveDirZ = dz;
        this.facingDir = getDir8FromVector(dx, dz);
        this.setFriezaCastAnim('cast_saucer', 0.5, dx < -0.05);
        const px = -dz;
        const pz = dx;
        const dmg = this.computeSkillDamage(2.2);
        for (const side of [-1, 1]) {
          this.projectiles.push({
            x: this.playerX + dx * 1.2 + px * 0.55 * side,
            z: this.playerZ + dz * 1.2 + pz * 0.55 * side,
            vx: dx * 26,
            vz: dz * 26,
            life: 1.15,
            dmg,
            radius: 0.85,
            color: '#c084fc',
            kind: 'disk',
            pierceLeft: 6,
            piercedIds: [],
            friezaSaucer: true,
            spin: Math.random() * Math.PI * 2,
            yOff: 42,
          });
        }
        this.hitBursts.push({
          x: this.playerX + dx * 1.2,
          z: this.playerZ + dz * 1.2,
          life: 0.3,
          maxLife: 0.3,
          ramp: KI_RAMPS.deathBeam,
          seed: Math.random() * 100,
        });
        this.sound.kiBlast();
        this.onNotify('ĐĨA TỬ THẦN!');
        this.onStateChange();
        return;
      }
      case 3: {
        // Golden Frieza: 42 KI, CD 26s — +75% sát thương, +25% tốc độ trong 18s
        if (!this.spendKiForSkill(42)) return;
        this.skillCds[3] = 26.0;
        this.friezaGoldenTimer = 18.0;
        this.setFriezaCastAnim('cast_sky', 0.75, this.facingDir === 'left' || this.facingDir === 'front_left' || this.facingDir === 'back_left');
        this.spawnDamage(this.playerX, this.playerZ - 1.5, 'GOLDEN FRIEZA!', '#facc15', true);
        this.hitBursts.push({ x: this.playerX, z: this.playerZ, life: 0.65, maxLife: 0.65, ramp: KI_RAMPS.auraGold, seed: Math.random() * 100 });
        this.hitBursts.push({ x: this.playerX, z: this.playerZ, life: 0.65, maxLife: 0.65, ramp: KI_RAMPS.auraPurple, seed: Math.random() * 100 });
        this.spawnDebrisBurst(this.playerX, this.playerZ, 10, ['#facc15', '#e879f9', '#fde047'], 'smoke', 0);
        if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 10);
        this.sound.transform();
        this.onNotify('Golden Frieza! +75% sát thương và +25% tốc độ trong 18s!');
        this.onStateChange();
        return;
      }
      case 4: {
        // Death Ball: 48 KI, CD 20s — tụ 0.8s rồi ném cầu đen-tím tới điểm rơi, nổ AoE bán kính 7.5m (mult 4.4)
        if (!this.spendKiForSkill(48)) return;
        this.skillCds[4] = 20.0;
        const pos = targetPos ?? this.computeAimGroundPos(16);
        const adx = pos.x - this.playerX;
        const adz = pos.z - this.playerZ;
        if (Math.hypot(adx, adz) > 0.1) this.facingDir = getDir8FromVector(adx, adz);
        const dist = Math.hypot(adx, adz);
        this.friezaDeathBall = {
          timer: 0,
          chargeDur: 0.8,
          tx: pos.x,
          tz: pos.z,
          fx: this.playerX,
          fz: this.playerZ,
          flyTimer: 0,
          flyDur: Math.max(0.24, Math.min(0.95, dist / 17)),
          launched: false,
          exploded: false,
          radius: 7.5,
        };
        this.setFriezaCastAnim('cast_sky', 0.8, adx < -0.05);
        this.sound.chargeTick();
        this.onNotify('Death Ball! Đang tụ năng lượng...');
        this.onStateChange();
        return;
      }
      case 5: {
        // Khiên Năng Lượng: 32 KI, CD 16s — chặn 100% sát thương 5.5s (shield_anim.png)
        if (!this.spendKiForSkill(32)) return;
        this.skillCds[5] = 16.0;
        this.energyShieldMaxTimer = 5.5;
        this.energyShieldTimer = 5.5;
        this.spawnDamage(this.playerX, this.playerZ - 1.4, 'KHIÊN NĂNG LƯỢNG!', '#38bdf8', true);
        this.hitBursts.push({ x: this.playerX, z: this.playerZ, life: 0.45, maxLife: 0.45, ramp: KI_RAMPS.auraBlue, seed: Math.random() * 100 });
        this.sound.guard();
        this.onNotify('Khiên Năng Lượng: chặn 100% sát thương trong 5.5s!');
        this.onStateChange();
        return;
      }
      case 6: {
        // Niệm Lực Bóp Nghẹt: 26 KI, CD 14s — chọn mục tiêu trong 18m, nhấc bổng & khóa cứng 4.0s + sát thương nén liên tục
        if (this.state.ki < 26) {
          this.onNotify('Không đủ Ki! Dùng Đậu Thần (phím 0) hoặc kỹ năng hồi phục.');
          return;
        }
        const RANGE = 18;
        const cursor = this.getAimWorldPos() ?? { x: this.playerX, z: this.playerZ };
        let target: MobEntity | null = null;
        let bestD = Infinity;
        for (const m of this.mobs) {
          if (m.hp <= 0) continue;
          if (Math.hypot(m.x - this.playerX, m.z - this.playerZ) > RANGE) continue;
          const dCursor = Math.hypot(m.x - cursor.x, m.z - cursor.z);
          if (dCursor < bestD) {
            bestD = dCursor;
            target = m;
          }
        }
        if (!target) {
          this.onNotify('Niệm Lực: không có mục tiêu nào trong 18m quanh con trỏ!');
          return;
        }
        this.state.ki = Math.max(0, this.state.ki - 26);
        this.skillCds[6] = 14.0;
        // Nhả mục tiêu cũ nếu đang bóp mục tiêu khác
        if (this.friezaGrip) {
          const oldMob = this.mobs.find((m) => m.id === this.friezaGrip?.mobId);
          if (oldMob) oldMob.liftY = 0;
        }
        const gripId = ++this.friezaGripSeq;
        target.stunTimer = Math.max(target.stunTimer, 4.0);
        target.friezaGripId = gripId;
        target.vx = 0;
        target.vz = 0;
        target.kbVx = 0;
        target.kbVz = 0;
        target.moving = false;
        target.animSpeed = 0;
        target.attackAnimTimer = 0;
        target.attackCd = Math.max(target.attackCd, 1.0);
        this.targetedMobId = target.id;
        this.friezaGrip = { mobId: target.id, timer: 0, dur: 4.0, tick: 0, gripId };
        const tdx = target.x - this.playerX;
        const tdz = target.z - this.playerZ;
        if (Math.hypot(tdx, tdz) > 0.05) this.facingDir = getDir8FromVector(tdx, tdz);
        this.setFriezaCastAnim('cast_telekinesis', 0.8, tdx < -0.05);
        this.spawnDamage(target.x, target.z - 2.4, 'NIỆM LỰC · 4s!', '#e879f9', true);
        this.hitBursts.push({ x: target.x, z: target.z, life: 0.45, maxLife: 0.45, ramp: KI_RAMPS.auraPurple, seed: Math.random() * 100 });
        this.sound.transform();
        this.onNotify(`Niệm Lực Bóp Nghẹt! Nhấc bổng ${target.name} và khóa cứng 4.0s!`);
        this.onStateChange();
        return;
      }
      case 7: {
        // Nova Strike: 26 KI, CD 8s — lướt bọc cầu khí tím 14m, đâm xuyên & hất tung mọi quái trên đường (mult 3.1)
        if (!this.spendKiForSkill(26)) return;
        this.skillCds[7] = 8.0;
        const dir = aimDir ?? this.computeAimDir();
        const len = Math.hypot(dir.dx, dir.dz) || 1;
        const dx = dir.dx / len;
        const dz = dir.dz / len;
        this.moveDirX = dx;
        this.moveDirZ = dz;
        this.facingDir = getDir8FromVector(dx, dz);
        const dur = 0.32;
        this.friezaNova = { timer: 0, dur, dx, dz, speed: 14 / dur, hitIds: [] };
        this.friezaNovaTrailFx = { x: this.playerX, z: this.playerZ, timer: 0, dur: 0.5 };
        this.setFriezaCastAnim('cast_beam', 0.42, dx < -0.05);
        this.hitBursts.push({ x: this.playerX + dx * 0.8, z: this.playerZ + dz * 0.8, life: 0.35, maxLife: 0.35, ramp: KI_RAMPS.deathBeam, seed: Math.random() * 100 });
        if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 6);
        this.sound.dash();
        this.onNotify('NOVA STRIKE!');
        this.onStateChange();
        return;
      }
      case 8: {
        // Supernova (Tuyệt kỹ): 68 KI, CD 30s — bay lên tụ mặt trời lửa 1.25s rồi lao xuống nổ AoE bán kính 10m (mult 6.2) + hố dung nham
        if (!this.spendKiForSkill(68)) return;
        this.skillCds[8] = 30.0;
        const pos = targetPos ?? this.computeAimGroundPos(18);
        const adx = pos.x - this.playerX;
        const adz = pos.z - this.playerZ;
        if (Math.hypot(adx, adz) > 0.1) this.facingDir = getDir8FromVector(adx, adz);
        this.friezaSupernova = {
          timer: 0,
          chargeDur: 1.25,
          tx: pos.x,
          tz: pos.z,
          flyTimer: 0,
          flyDur: 0.32,
          phase: 'charge',
          radius: 10,
        };
        this.setFriezaCastAnim('cast_sky', 1.25, adx < -0.05);
        this.sound.chargeTick();
        this.hitBursts.push({ x: this.playerX, z: this.playerZ, life: 0.9, maxLife: 0.9, ramp: KI_RAMPS.fire, seed: Math.random() * 100 });
        this.onNotify('SUPERNOVA! Đang tụ mặt trời lửa hủy diệt...');
        this.onStateChange();
        return;
      }
    }
  }

  private activateGiantNamek() {
    if (this.giantNamekTimer <= 0) {
      const hpBonus = Math.round(this.state.maxHp * 0.75);
      this.state.maxHp += hpBonus;
      this.state.hp = Math.min(this.state.maxHp, this.state.hp + hpBonus);
      const kiBonus = Math.round(this.state.maxKi * 0.5);
      this.state.maxKi += kiBonus;
      this.state.ki = Math.min(this.state.maxKi, this.state.ki + kiBonus);
      this.giantNamekTransformTimer = 0.72;
    }
    this.giantNamekTimer = 18.0;
    this.spawnDamage(this.playerX, this.playerZ - 1.6, 'KHỔNG LỒ HÓA!', '#4ade80', true);
    this.hitBursts.push({
      x: this.playerX,
      z: this.playerZ,
      life: 0.6,
      maxLife: 0.6,
      ramp: KI_RAMPS.auraGreen,
      seed: Math.random() * 100,
    });
    this.spawnDebrisBurst(this.playerX, this.playerZ, 10, ['#16a34a', '#4ade80', '#bbf7d0'], 'smoke', 0);
    if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 9);
    this.sound.transform();
    this.onNotify('Giant Namek! +75% HP tối đa, +50% KI tối đa, +65% sát thương và cơ thể khổng lồ trong 18s!');
    this.onStateChange();
  }

  private eatSenzuBean() {
    const senzu = this.state.bag.find((b) => b.id === 'senzu');
    if (!senzu || senzu.count <= 0) {
      this.onNotify('Không còn Đậu Thần trong túi!');
      return;
    }
    senzu.count--;
    this.state.hp = this.state.maxHp;
    this.state.ki = this.state.maxKi;
    this.refillDiscipleAfterSenzu();
    this.spawnDamage(this.playerX, this.playerZ - 1.0, 'HỒI ĐẦY!', '#fde047', true);
    this.sound.pickup();
    this.onStateChange();
  }

  /** Đậu Thần hồi đầy HP, KI và 100% Thể lực cho đệ tử đang xuất trận */
  public refillDiscipleAfterSenzu(): void {
    const d = this.getActiveDisciple();
    if (!d) return;
    d.maxStamina = d.maxStamina ?? 100;
    d.stamina = d.maxStamina;
    this.state.discipleMaxStamina = d.maxStamina;
    this.state.discipleStamina = d.maxStamina;
    this.state.discipleHp = this.state.discipleMaxHp;
    this.state.discipleKi = this.state.discipleMaxKi;
    this.state.discipleHungry = false;
    this.spawnDamage(this.discipleX, this.discipleZ - 1.4, 'ĐỆ TỬ HỒI ĐẦY!', '#4ade80', false);
  }

  private startSkillCastAnim(key: ApeSkillKey, aimDir?: { dx: number; dz: number }) {
    const faceLeft = aimDir
      ? aimDir.dx < -0.05
      : this.facingDir === 'left' || this.facingDir === 'front_left' || this.facingDir === 'back_left';
    if (this.apeTimer > 0) {
      this.apeSkillAnim = { key, timer: 0, dur: APE_SKILL_SHEETS[key].dur, flipX: faceLeft };
    } else if (key !== 'galick') {
      const gk = key as GokuSkillCastKey;
      this.skillCastAnim = { key: gk, timer: 0, dur: GOKU_SKILL_CAST_SHEETS[gk].dur, flipX: faceLeft };
    }
  }

  private activateGiantApe() {
    if (this.apeTimer <= 0) {
      const bonus = Math.round(this.state.maxHp * 0.8);
      this.state.maxHp += bonus;
      this.state.hp = Math.min(this.state.maxHp, this.state.hp + bonus);
      this.apeTransformTimer = 0.82;
    }
    this.apeTimer = 18.0;
    this.apeActionTimer = Math.max(this.apeActionTimer, 0.45);
    this.skillCastAnim = null;
    this.apeSkillAnim = null;
    this.spawnDamage(this.playerX, this.playerZ - 1.6, 'BIẾN KHỈ!', '#f59e0b', true);
    this.hitBursts.push({ x: this.playerX, z: this.playerZ, life: 0.6, maxLife: 0.6, ramp: KI_RAMPS.auraGold, seed: Math.random() * 100 });
    this.spawnDebrisBurst(this.playerX, this.playerZ, 10, ['#b45309', '#f59e0b', '#78350f'], 'smoke', 0);
    if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 9);
    this.sound.transform();
    this.onNotify('Biến khỉ! +80% HP tối đa, +70% sát thương, mọi đòn chưởng luôn Chí Mạng trong 18s!');
    this.onStateChange();
  }

  private selfDestruct() {
    const hpSacrificed = Math.max(0, this.state.hp - 1);
    const dmg = Math.round(hpSacrificed * 3.8 + this.state.stats.kiPow * 4.5);
    this.state.hp = 1;
    const RADIUS = 10.5;
    let hitCount = 0;
    for (const m of this.mobs) {
      if (m.hp <= 0) continue;
      if (Math.hypot(m.x - this.playerX, m.z - this.playerZ) <= RADIUS + (m.isBoss ? 1.4 : 0.5)) {
        this.damageMob(m, dmg, true, '#ef4444');
        hitCount++;
      }
    }
    this.spawnDamage(this.playerX, this.playerZ - 1.6, `TỰ PHÁT NỔ! ${dmg}`, '#ef4444', true);
    this.selfDestructFx = { x: this.playerX, z: this.playerZ, timer: 0, dur: 1.25 };
    this.magmaCraters.push({ x: this.playerX, z: this.playerZ, life: 9.0, maxLife: 9.0 });
    if (this.magmaCraters.length > 6) this.magmaCraters.shift();
    this.spawnDebrisBurst(this.playerX, this.playerZ, 8, ['#ef4444', '#f97316', '#fde047'], 'ember', 0);
    if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 22);
    this.sound.transform();
    if (this.apeTimer <= 0) {
      this.playerHurtDur = 0.22;
      this.playerHurtTimer = Math.max(this.playerHurtTimer, 0.22);
    }
    this.onNotify(`Tự phát nổ! Hy sinh ${hpSacrificed} HP, gây ${dmg} sát thương lên ${hitCount} mục tiêu trong bán kính ${RADIUS}!`);
    this.onStateChange();
  }

  private pickBindTarget(maxDist: number): MobEntity | null {
    const locked = this.targetedMobId
      ? this.mobs.find(
          (m) => m.id === this.targetedMobId && m.hp > 0 && Math.hypot(m.x - this.playerX, m.z - this.playerZ) <= maxDist
        )
      : undefined;
    if (locked) return locked;
    return this.getNearestMob(maxDist);
  }

  private activateWhistle() {
    if (this.whistleTimer <= 0) {
      // Bản thân +35% Max HP
      const pBonus = Math.round(this.state.maxHp * 0.35);
      this.state.maxHp += pBonus;
      this.state.hp = Math.min(this.state.maxHp, this.state.hp + pBonus);
      // Đệ tử Krillin +35% Max HP
      const dBonus = Math.round(this.state.discipleMaxHp * 0.35);
      this.state.discipleMaxHp += dBonus;
      this.state.discipleHp = Math.min(this.state.discipleMaxHp, this.state.discipleHp + dBonus);
    }
    this.whistleTimer = 20.0;
    this.whistleFx = { x: this.playerX, z: this.playerZ, timer: 0, dur: 0.78 };
    this.spawnDamage(this.playerX, this.playerZ - 1.1, 'HUÝT SÁO · +35% HP!', '#22d3ee', true);
    this.hitBursts.push({ x: this.playerX, z: this.playerZ, life: 0.5, maxLife: 0.5, ramp: KI_RAMPS.auraBlue, seed: Math.random() * 100 });
    this.sound.pickup();
    this.onNotify('Huýt sáo! Bản thân và đệ tử Krillin được +35% HP tối đa trong 20s!');
    this.onStateChange();
  }

  /** Reset toàn bộ hồi chiêu + đầy HP/KI để test skill nhanh */
  public resetAllCooldowns() {
    for (let i = 0; i < this.skillCds.length; i++) this.skillCds[i] = 0;
    this.attackCd = 0;
    this.state.hp = this.state.maxHp;
    this.state.ki = this.state.maxKi;
    this.spawnDamage(this.playerX, this.playerZ - 1.2, '⚡ RESET CD · FULL HP/KI!', '#fde047', true);
    this.sound.pickup();
    this.onNotify('Đã reset toàn bộ hồi chiêu (CD = 0) và hồi đầy HP/KI!');
    this.onStateChange();
  }

  /** Hoàn nguyên mọi buff tạm thời (khi chết / hồi sinh) */
  private clearTemporaryBuffs() {
    if (this.apeTimer > 0) {
      this.apeTimer = 0;
      this.state.maxHp = Math.max(1, Math.round(this.state.maxHp / 1.8));
      this.state.hp = Math.min(this.state.hp, this.state.maxHp);
    }
    if (this.whistleTimer > 0) {
      this.whistleTimer = 0;
      this.state.maxHp = Math.max(1, Math.round(this.state.maxHp / 1.35));
      this.state.discipleMaxHp = Math.max(1, Math.round(this.state.discipleMaxHp / 1.35));
      this.state.hp = Math.min(this.state.hp, this.state.maxHp);
      this.state.discipleHp = Math.min(this.state.discipleHp, this.state.discipleMaxHp);
    }
    this.regenTimer = 0;
    this.energyShieldTimer = 0;
    this.critCharges = 0;
    this.barrageShotsLeft = 0;
    this.barrageTimer = 0;
    this.selfDestructFx = null;
    this.whistleFx = null;
    this.bindBeamFx = null;
    this.bindMissFx = null;
    this.pendingAtomic = null;
    this.skillCastAnim = null;
    this.apeSkillAnim = null;
    this.apeTransformTimer = 0;
    this.apeActionTimer = 0;
    this.apeVisualScale = 1;
    if (this.giantNamekTimer > 0) {
      this.giantNamekTimer = 0;
      this.state.maxHp = Math.max(1, Math.round(this.state.maxHp / 1.75));
      this.state.maxKi = Math.max(1, Math.round(this.state.maxKi / 1.5));
      this.state.hp = Math.min(this.state.hp, this.state.maxHp);
      this.state.ki = Math.min(this.state.ki, this.state.maxKi);
    }
    this.giantNamekScale = 1;
    // Tộc Trái Đất
    this.earthKaiokenTimer = 0;
    this.earthCastAnim = null;
    this.earthSolarFx = null;
    this.earthHypnosisFx = null;
    this.earthTeleportFx = null;
    this.earthSpiritBomb = null;
    this.earthSpiritExplodeFx = null;
    // Tộc Frieza
    this.friezaCastAnim = null;
    this.friezaGoldenTimer = 0;
    this.friezaDeathBall = null;
    this.friezaDeathBallExplodeFx = null;
    if (this.friezaGrip) {
      const gm = this.mobs.find((m) => m.id === this.friezaGrip?.mobId);
      if (gm) {
        gm.liftY = 0;
        gm.friezaGripId = undefined;
      }
      this.friezaGrip = null;
    }
    this.friezaNova = null;
    this.friezaSupernova = null;
    this.friezaNovaTrailFx = null;
    this.energyShieldMaxTimer = 5.0;
  }

  /** Cập nhật cooldown, buff & trạng thái chiến đấu mỗi frame */
  private updateSkillStatus(dt: number) {
    for (let i = 0; i < this.skillCds.length; i++) {
      if (this.skillCds[i] > 0) this.skillCds[i] = Math.max(0, this.skillCds[i] - dt);
    }
    if (this.apeActionTimer > 0) this.apeActionTimer = Math.max(0, this.apeActionTimer - dt);
    if (this.apeTransformTimer > 0) this.apeTransformTimer = Math.max(0, this.apeTransformTimer - dt);
    if (this.whistleFx) {
      this.whistleFx.timer += dt;
      if (this.whistleFx.timer >= this.whistleFx.dur) this.whistleFx = null;
    }
    if (this.pendingAtomic) {
      this.pendingAtomic.timer += dt;
      if (this.playerDead || this.state.flying) {
        this.pendingAtomic = null;
      } else if (this.pendingAtomic.timer >= this.pendingAtomic.dur) {
        const pa = this.pendingAtomic;
        this.pendingAtomic = null;
        const isApe = this.apeTimer > 0;
        const dmg = this.computeSkillDamage(2.55);
        const speed = 28;
        const palmReach = isApe ? 1.45 : 0.95;
        this.projectiles.push({
          x: this.playerX + pa.dx * palmReach,
          z: this.playerZ + pa.dz * palmReach,
          vx: pa.dx * speed,
          vz: pa.dz * speed,
          life: 1.6,
          dmg,
          radius: 0.62,
          color: '#c084fc',
          kind: 'orb',
          forceCrit: pa.forceCrit,
          vfx: 'atomic',
          spin: Math.random() * Math.PI * 2,
          yOff: isApe ? 74 : 46,
        });
        this.sound.kiBlast();
      }
    }
    if (this.bindMissFx) {
      this.bindMissFx.timer += dt;
      if (this.bindMissFx.timer >= this.bindMissFx.dur) this.bindMissFx = null;
    }
    if (this.bindBeamFx) {
      this.bindBeamFx.timer += dt;
      const bm = this.mobs.find((m) => m.id === this.bindBeamFx?.mobId && m.hp > 0 && m.stunTimer > 0);
      if (!bm || this.playerDead || this.state.flying || this.bindBeamFx.timer >= this.bindBeamFx.dur) {
        this.bindBeamFx = null;
    this.bindMissFx = null;
    this.pendingAtomic = null;
        if (this.skillCastAnim?.key === 'bind') this.skillCastAnim = null;
        if (this.apeSkillAnim?.key === 'bind') this.apeSkillAnim = null;
      }
    }
    if (this.skillCastAnim) {
      this.skillCastAnim.timer += dt;
      if (this.skillCastAnim.key === 'cadic' && this.barrageShotsLeft > 0) {
        if (this.skillCastAnim.timer >= this.skillCastAnim.dur) this.skillCastAnim.timer %= this.skillCastAnim.dur;
      } else if (this.skillCastAnim.timer >= this.skillCastAnim.dur) {
        this.skillCastAnim = null;
      }
    }
    if (this.apeSkillAnim) {
      this.apeSkillAnim.timer += dt;
      if (this.apeSkillAnim.key === 'cadic' && this.barrageShotsLeft > 0) {
        if (this.apeSkillAnim.timer >= this.apeSkillAnim.dur) this.apeSkillAnim.timer %= this.apeSkillAnim.dur;
      } else if (this.apeSkillAnim.timer >= this.apeSkillAnim.dur) {
        this.apeSkillAnim = null;
      }
    }

    // Hình dạng Khỉ Đột: phóng to dần ~1.55x (cao 102 * 1.55 ≈ 158, bằng Boss Rồng Đá Cổ Đại) rồi thu về bình thường
    const targetScale = this.apeTimer > 0 ? 1.55 : 1;
    this.apeVisualScale += (targetScale - this.apeVisualScale) * Math.min(1, dt * 9);

    // Giant Namek: phóng to nhân vật Namek lên ~1.65x rồi thu về khi hết 18s
    if (this.giantNamekTransformTimer > 0) this.giantNamekTransformTimer = Math.max(0, this.giantNamekTransformTimer - dt);
    const giantNamekTargetScale = this.giantNamekTimer > 0 ? 1.65 : 1;
    this.giantNamekScale += (giantNamekTargetScale - this.giantNamekScale) * Math.min(1, dt * 9);

    // Giant Namek: hết 18s tự hoàn nguyên maxHp / maxKi / kích thước
    if (this.giantNamekTimer > 0) {
      this.giantNamekTimer = Math.max(0, this.giantNamekTimer - dt);
      if (this.giantNamekTimer <= 0) {
        this.giantNamekTimer = 0;
        this.state.maxHp = Math.max(1, Math.round(this.state.maxHp / 1.75));
        this.state.maxKi = Math.max(1, Math.round(this.state.maxKi / 1.5));
        this.state.hp = Math.min(this.state.hp, this.state.maxHp);
        this.state.ki = Math.min(this.state.ki, this.state.maxKi);
        this.onNotify('Hết thời gian Giant Namek, đã hoàn nguyên chỉ số và kích thước!');
        this.onStateChange();
      }
    }

    // Cập nhật chocolateTimer của quái bị biến thành Sô cô la
    for (const m of this.mobs) {
      if (m.chocolateTimer && m.chocolateTimer > 0) {
        m.chocolateTimer = Math.max(0, m.chocolateTimer - dt);
      }
    }
    if (this.chocoBeamFx) {
      this.chocoBeamFx.timer += dt;
      if (this.chocoBeamFx.timer >= this.chocoBeamFx.dur) this.chocoBeamFx = null;
    }
    if (this.namekCastAnim) {
      this.namekCastAnim.timer += dt;
      if (this.namekCastAnim.timer >= this.namekCastAnim.dur) this.namekCastAnim = null;
    }
    // ---- Tộc Trái Đất: cast anim, Kaioken, VFX & Quả Cầu Kênh Khi ----
    if (this.earthCastAnim) {
      this.earthCastAnim.timer += dt;
      if (this.earthCastAnim.timer >= this.earthCastAnim.dur) this.earthCastAnim = null;
    }
    if (this.earthKaiokenTimer > 0) {
      this.earthKaiokenTimer = Math.max(0, this.earthKaiokenTimer - dt);
      if (this.earthKaiokenTimer <= 0) {
        this.onNotify('Kaioken đã kết thúc!');
        this.onStateChange();
      }
    }
    for (const m of this.mobs) {
      if (m.hypnosisTimer && m.hypnosisTimer > 0) m.hypnosisTimer = Math.max(0, m.hypnosisTimer - dt);
      if (m.solarBlindTimer && m.solarBlindTimer > 0) m.solarBlindTimer = Math.max(0, m.solarBlindTimer - dt);
    }
    if (this.earthSolarFx) {
      this.earthSolarFx.timer += dt;
      if (this.earthSolarFx.timer >= this.earthSolarFx.dur) this.earthSolarFx = null;
    }
    if (this.earthHypnosisFx) {
      this.earthHypnosisFx.timer += dt;
      if (this.earthHypnosisFx.timer >= this.earthHypnosisFx.dur) this.earthHypnosisFx = null;
    }
    if (this.earthTeleportFx) {
      this.earthTeleportFx.timer += dt;
      if (this.earthTeleportFx.timer >= this.earthTeleportFx.dur) this.earthTeleportFx = null;
    }
    if (this.earthSpiritExplodeFx) {
      this.earthSpiritExplodeFx.timer += dt;
      if (this.earthSpiritExplodeFx.timer >= this.earthSpiritExplodeFx.dur) this.earthSpiritExplodeFx = null;
    }
    if (this.earthSpiritBomb) {
      const sb = this.earthSpiritBomb;
      if (this.playerDead) {
        this.earthSpiritBomb = null;
      } else if (!sb.launched) {
        // Tụ năng lượng 0.6s
        sb.timer += dt;
        sb.fx = this.playerX;
        sb.fz = this.playerZ;
        if (sb.timer >= sb.chargeDur) {
          sb.launched = true;
          sb.sx = this.playerX;
          sb.sz = this.playerZ;
          sb.flyTimer = 0;
          this.sound.kiBlast();
          if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 5);
        }
      } else if (!sb.exploded) {
        // Lao cắm xuống điểm rơi với gia tốc nặng (ease-in) như thiên thạch
        sb.flyTimer += dt;
        const p = Math.min(1, sb.flyTimer / Math.max(0.01, sb.flyDur));
        const posEase = Math.pow(p, 1.35);
        sb.fx = sb.sx + (sb.tx - sb.sx) * posEase;
        sb.fz = sb.sz + (sb.tz - sb.sz) * posEase;
        if (p >= 1) {
          sb.exploded = true;
          const cx = sb.tx;
          const cz = sb.tz;
          const dmg = this.computeSkillDamage(4.8);
          let hitCount = 0;
          for (const m of this.mobs) {
            if (m.hp <= 0) continue;
            if (Math.hypot(m.x - cx, m.z - cz) <= sb.radius + (m.isBoss ? 1.4 : 0.4)) {
              this.damageMob(m, dmg, Math.random() < 0.25, '#2563eb');
              hitCount++;
            }
          }
          this.earthSpiritExplodeFx = { x: cx, z: cz, timer: 0, dur: 1.1 };
          this.magmaCraters.push({ x: cx, z: cz, life: 14.0, maxLife: 14.0, kind: 'spirit' });
          if (this.magmaCraters.length > 6) this.magmaCraters.shift();
          this.spawnDamage(cx, cz - 1.6, `QUẢ CẦU KÊNH KHI! ${dmg}`, '#60a5fa', true);
          this.hitBursts.push({ x: cx, z: cz, life: 0.75, maxLife: 0.75, ramp: KI_RAMPS.kame, seed: Math.random() * 100 });
          this.addScorch(cx, cz, 4.6);
          this.spawnDebrisBurst(cx, cz, 10, ['#93c5fd', '#e0f2fe', '#64748b'], 'smoke', 0);
          if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 18);
          this.sound.transform();
          this.onNotify(`Quả Cầu Kênh Khi phát nổ! Gây ${dmg} sát thương lên ${hitCount} mục tiêu trong bán kính ${sb.radius}m!`);
          this.onStateChange();
        }
      } else {
        // Đã nổ: giữ chút thời gian cho VFX rồi dọn
        sb.timer += dt;
        if (sb.timer >= sb.chargeDur + 0.3) this.earthSpiritBomb = null;
      }
    }

    // ---- Tộc Frieza: cast anim, Golden Frieza, Death Ball, Niệm Lực, Nova Strike, Supernova ----
    if (this.friezaCastAnim) {
      this.friezaCastAnim.timer += dt;
      if (this.friezaCastAnim.timer >= this.friezaCastAnim.dur) this.friezaCastAnim = null;
    }
    if (this.friezaGoldenTimer > 0) {
      this.friezaGoldenTimer = Math.max(0, this.friezaGoldenTimer - dt);
      if (this.friezaGoldenTimer <= 0) {
        this.onNotify('Golden Frieza đã kết thúc!');
        this.onStateChange();
      }
    }
    if (this.friezaDeathBallExplodeFx) {
      this.friezaDeathBallExplodeFx.timer += dt;
      if (this.friezaDeathBallExplodeFx.timer >= this.friezaDeathBallExplodeFx.dur) this.friezaDeathBallExplodeFx = null;
    }
    if (this.friezaNovaTrailFx) {
      this.friezaNovaTrailFx.timer += dt;
      if (this.friezaNovaTrailFx.timer >= this.friezaNovaTrailFx.dur) this.friezaNovaTrailFx = null;
    }
    if (this.friezaDeathBall) {
      const db = this.friezaDeathBall;
      if (this.playerDead) {
        this.friezaDeathBall = null;
      } else if (!db.launched) {
        // Tụ năng lượng 0.8s trên đầu
        db.timer += dt;
        db.fx = this.playerX;
        db.fz = this.playerZ;
        if (db.timer >= db.chargeDur) {
          db.launched = true;
          db.flyTimer = 0;
          if (this.friezaCastAnim && this.friezaCastAnim.key === 'cast_sky') this.friezaCastAnim = null;
          this.sound.kiBlast();
          if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 5);
        }
      } else if (!db.exploded) {
        db.flyTimer += dt;
        const p = Math.min(1, db.flyTimer / Math.max(0.01, db.flyDur));
        const ease = p * p * (3 - 2 * p);
        db.fx = this.playerX + (db.tx - this.playerX) * ease;
        db.fz = this.playerZ + (db.tz - this.playerZ) * ease;
        if (p >= 1) {
          db.exploded = true;
          const cx = db.tx;
          const cz = db.tz;
          const dmg = this.computeSkillDamage(4.4);
          let hitCount = 0;
          for (const m of this.mobs) {
            if (m.hp <= 0) continue;
            if (Math.hypot(m.x - cx, m.z - cz) <= db.radius + (m.isBoss ? 1.4 : 0.4)) {
              this.damageMob(m, dmg, Math.random() < 0.25, '#7c3aed');
              hitCount++;
            }
          }
          this.friezaDeathBallExplodeFx = { x: cx, z: cz, timer: 0, dur: 1.1 };
          this.spawnDamage(cx, cz - 1.6, `DEATH BALL! ${dmg}`, '#c084fc', true);
          this.hitBursts.push({ x: cx, z: cz, life: 0.75, maxLife: 0.75, ramp: KI_RAMPS.deathBeam, seed: Math.random() * 100 });
          this.addScorch(cx, cz, 4.2);
          this.spawnDebrisBurst(cx, cz, 10, ['#c084fc', '#1e1b4b', '#64748b'], 'smoke', 0);
          if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 16);
          this.sound.transform();
          this.onNotify(`Death Ball phát nổ! Gây ${dmg} sát thương lên ${hitCount} mục tiêu trong bán kính ${db.radius}m!`);
          this.onStateChange();
        }
      } else {
        db.timer += dt;
        if (db.timer >= db.chargeDur + 0.3) this.friezaDeathBall = null;
      }
    }
    if (this.friezaGrip) {
      const gr = this.friezaGrip;
      const gm = this.mobs.find((m) => m.id === gr.mobId && m.hp > 0);
      if (!gm || this.playerDead || gr.timer >= gr.dur) {
        if (gm) {
          gm.liftY = 0;
          gm.friezaGripId = undefined;
        }
        this.friezaGrip = null;
      } else {
        gr.timer += dt;
        gm.liftY = Math.min(1.6, (gm.liftY ?? 0) + dt * 9);
        gm.stunTimer = Math.max(gm.stunTimer, 0.2);
        gm.vx = 0;
        gm.vz = 0;
        gm.kbVx = 0;
        gm.kbVz = 0;
        gr.tick -= dt;
        if (gr.tick <= 0) {
          gr.tick = 0.5;
          const dmg = this.computeSkillDamage(0.32);
          this.damageMob(gm, dmg, Math.random() < 0.2, '#e879f9');
          this.hitBursts.push({ x: gm.x, z: gm.z, life: 0.26, maxLife: 0.26, ramp: KI_RAMPS.auraPurple, seed: Math.random() * 100 });
          this.sound.melee();
        }
      }
    }
    if (this.friezaNova) {
      const nv = this.friezaNova;
      if (this.playerDead) {
        this.friezaNova = null;
      } else {
        nv.timer += dt;
        const step = Math.min(dt, Math.max(0, nv.dur - Math.max(0, nv.timer - dt)));
        this.playerX += nv.dx * nv.speed * step;
        this.playerZ += nv.dz * nv.speed * step;
        for (const m of this.mobs) {
          if (m.hp <= 0 || nv.hitIds.includes(m.id)) continue;
          if (Math.hypot(m.x - this.playerX, m.z - this.playerZ) <= 2.7 + (m.isBoss ? 1.0 : 0.2)) {
            nv.hitIds.push(m.id);
            const dmg = this.computeSkillDamage(3.1);
            this.damageMob(m, dmg, Math.random() < 0.25, '#f472b6');
            m.stunTimer = Math.max(m.stunTimer, 0.9);
            m.kbVx = nv.dx * 9.5;
            m.kbVz = nv.dz * 9.5;
            this.spawnDamage(m.x, m.z - 1.3, `NOVA! ${dmg}`, '#f472b6', true);
            this.hitBursts.push({ x: m.x, z: m.z, life: 0.4, maxLife: 0.4, ramp: KI_RAMPS.deathBeam, seed: Math.random() * 100 });
          }
        }
        if (nv.timer >= nv.dur) this.friezaNova = null;
      }
    }
    if (this.friezaSupernova) {
      const sn = this.friezaSupernova;
      if (this.playerDead) {
        this.friezaSupernova = null;
      } else if (sn.phase === 'charge') {
        sn.timer += dt;
        if (sn.timer >= sn.chargeDur) {
          sn.phase = 'fall';
          sn.flyTimer = 0;
          if (this.friezaCastAnim && this.friezaCastAnim.key === 'cast_sky') this.friezaCastAnim = null;
          this.sound.kiBlast();
        }
      } else if (sn.phase === 'fall') {
        sn.flyTimer += dt;
        const p = Math.min(1, sn.flyTimer / Math.max(0.01, sn.flyDur));
        if (p >= 1) {
          sn.phase = 'exploded';
          sn.timer = 0;
          const cx = sn.tx;
          const cz = sn.tz;
          const dmg = this.computeSkillDamage(6.2);
          let hitCount = 0;
          for (const m of this.mobs) {
            if (m.hp <= 0) continue;
            if (Math.hypot(m.x - cx, m.z - cz) <= sn.radius + (m.isBoss ? 1.6 : 0.5)) {
              this.damageMob(m, dmg, Math.random() < 0.35, '#fb7185');
              hitCount++;
            }
          }
          this.magmaCraters.push({ x: cx, z: cz, life: 14.0, maxLife: 14.0 });
          if (this.magmaCraters.length > 6) this.magmaCraters.shift();
          this.addScorch(cx, cz, 6.2);
          this.spawnDamage(cx, cz - 1.8, `SUPERNOVA! ${dmg}`, '#fb7185', true);
          this.hitBursts.push({ x: cx, z: cz, life: 0.9, maxLife: 0.9, ramp: KI_RAMPS.fire, seed: Math.random() * 100 });
          this.hitBursts.push({ x: cx, z: cz, life: 0.9, maxLife: 0.9, ramp: KI_RAMPS.deathBeam, seed: Math.random() * 100 });
          this.spawnDebrisBurst(cx, cz, 14, ['#f97316', '#fb7185', '#fde047', '#64748b'], 'smoke', 0);
          if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 24);
          this.sound.transform();
          this.onNotify(`Supernova giáng xuống! Gây ${dmg} sát thương lên ${hitCount} mục tiêu trong bán kính ${sn.radius}m!`);
          this.onStateChange();
        }
      } else {
        sn.timer += dt;
        if (sn.timer >= 1.2) this.friezaSupernova = null;
      }
    }
    // Hạ dần độ cao nhấc bổng các quái không còn bị Niệm Lực khóa
    for (const m of this.mobs) {
      if ((m.liftY ?? 0) > 0 && (!this.friezaGrip || this.friezaGrip.mobId !== m.id || m.hp <= 0)) {
        m.liftY = Math.max(0, (m.liftY ?? 0) - dt * 10);
      }
    }

    // Liên hoàn Namek (slot 6): 6 đòn cận chiến cực nhanh mỗi 0.085s
    if (this.flurryLeft > 0 && !this.playerDead) {
      this.flurryTimer -= dt;
      if (this.flurryTimer <= 0) {
        this.flurryLeft--;
        this.flurryTimer = 0.085;
        this.meleeSlashDur = 0.14;
        this.meleeSlashTimer = 0.14;
        this.meleeDirX = this.flurryDir.dx;
        this.meleeDirZ = this.flurryDir.dz;
        this.comboStep = (this.comboStep + 1) % 3;
        this.meleeSeed = Math.random() * 1000;
        this.sound.melee();
        const dmg = Math.max(24, Math.round(this.computeSkillDamage(2.9) * 0.42));
        for (const m of this.mobs) {
          if (m.hp <= 0) continue;
          const d = Math.hypot(m.x - this.playerX, m.z - this.playerZ);
          if (d <= 4.4 + (m.isBoss ? 1.5 : 0.4)) {
            this.damageMob(m, dmg, Math.random() < 0.35, '#f97316');
          }
        }
      }
    }

    // Tuyệt kỹ Ma Phong Ba: hút quái về tâm bình 2.2s rồi nổ sát thương cực lớn (mult 6.2)
    if (this.mafubaFx) {
      this.mafubaFx.timer += dt;
      const mf = this.mafubaFx;
      for (const id of mf.trappedIds) {
        const m = this.mobs.find((x) => x.id === id && x.hp > 0);
        if (!m) continue;
        m.x += (mf.x - m.x) * Math.min(1, dt * 6);
        m.z += (mf.z - m.z) * Math.min(1, dt * 6);
        m.vx = 0;
        m.vz = 0;
      }
      if (!mf.exploded && mf.timer >= mf.dur - 0.18) {
        mf.exploded = true;
        const dmg = Math.round(this.computeSkillDamage(6.2));
        for (const id of mf.trappedIds) {
          const m = this.mobs.find((x) => x.id === id && x.hp > 0);
          if (m) this.damageMob(m, dmg, true, '#10b981');
        }
        this.hitBursts.push({ x: mf.x, z: mf.z, life: 0.65, maxLife: 0.65, ramp: KI_RAMPS.auraGreen, seed: Math.random() * 100 });
        if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 16);
        this.sound.transform();
      }
      if (mf.timer >= mf.dur) this.mafubaFx = null;
    }

    // AI Quái triệu hồi Demon Egg (Tambourine) & Dragon Egg (Cymbal)
    for (let i = this.namekSummons.length - 1; i >= 0; i--) {
      const sm = this.namekSummons[i];
      sm.life -= dt;
      if (sm.life <= 0) {
        this.namekSummons.splice(i, 1);
        continue;
      }
      if (sm.hatchTimer > 0) {
        sm.hatchTimer = Math.max(0, sm.hatchTimer - dt);
        continue;
      }
      if (sm.attackTimer > 0) sm.attackTimer = Math.max(0, sm.attackTimer - dt);
      if (sm.attackCd > 0) sm.attackCd = Math.max(0, sm.attackCd - dt);
      const tgt = this.mobs
        .filter((m) => m.hp > 0 && Math.hypot(m.x - sm.x, m.z - sm.z) <= 18)
        .sort((a, b) => Math.hypot(a.x - sm.x, a.z - sm.z) - Math.hypot(b.x - sm.x, b.z - sm.z))[0];
      const range = sm.kind === 'cymbal' ? 7.5 : 2.1;
      const spd = sm.kind === 'tambourine' ? 9.2 : 6.2;
      if (tgt) {
        const dx = tgt.x - sm.x;
        const dz = tgt.z - sm.z;
        const d = Math.hypot(dx, dz) || 1;
        sm.dirRow = Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 1 : 2) : (dz < 0 ? 3 : 0);
        if (d > range) {
          sm.x += (dx / d) * spd * dt;
          sm.z += (dz / d) * spd * dt;
          sm.moving = true;
        } else {
          sm.moving = false;
          if (sm.attackCd <= 0) {
            sm.attackTimer = 0.45;
            sm.attackCd = sm.kind === 'tambourine' ? 0.65 : 1.15;
            const dmg = Math.max(25, Math.round(this.computeSkillDamage(sm.kind === 'tambourine' ? 0.95 : 1.25)));
            if (sm.kind === 'tambourine') {
              this.damageMob(tgt, dmg, Math.random() < 0.25, '#84cc16');
              this.sound.melee();
            } else {
              this.projectiles.push({
                x: sm.x + (dx / d) * 0.9,
                z: sm.z + (dz / d) * 0.9,
                vx: (dx / d) * 26,
                vz: (dz / d) * 26,
                life: 0.9,
                dmg,
                fromDisciple: true,
                radius: 0.45,
                color: '#14b8a6',
                kind: 'orb',
                yOff: 38,
              });
              this.sound.kiBlast();
            }
          }
        }
      } else {
        const dx = this.playerX + (i % 2 === 0 ? -2.0 : 2.0) - sm.x;
        const dz = this.playerZ + 1.2 - sm.z;
        const d = Math.hypot(dx, dz);
        if (d > 1.8) {
          sm.x += (dx / d) * spd * dt;
          sm.z += (dz / d) * spd * dt;
          sm.dirRow = Math.abs(dx) > Math.abs(dz) ? (dx < 0 ? 1 : 2) : (dz < 0 ? 3 : 0);
          sm.moving = true;
        } else {
          sm.moving = false;
        }
      }
    }

    // AI 2 Phân thân Multi-form (tự lao vào dùng Đấm Demon trong 30s)
    for (let i = this.namekClones.length - 1; i >= 0; i--) {
      const cl = this.namekClones[i];
      cl.life -= dt;
      if (cl.life <= 0) {
        this.namekClones.splice(i, 1);
        continue;
      }
      if (cl.attackTimer > 0) cl.attackTimer = Math.max(0, cl.attackTimer - dt);
      if (cl.attackCd > 0) cl.attackCd = Math.max(0, cl.attackCd - dt);
      const tgt = this.mobs
        .filter((m) => m.hp > 0 && Math.hypot(m.x - cl.x, m.z - cl.z) <= 18)
        .sort((a, b) => Math.hypot(a.x - cl.x, a.z - cl.z) - Math.hypot(b.x - cl.x, b.z - cl.z))[0];
      if (tgt) {
        const dx = tgt.x - cl.x;
        const dz = tgt.z - cl.z;
        const d = Math.hypot(dx, dz) || 1;
        cl.facingX = dx / d;
        cl.facingZ = dz / d;
        if (d > 2.0) {
          cl.x += (dx / d) * 8.6 * dt;
          cl.z += (dz / d) * 8.6 * dt;
          cl.moving = true;
        } else {
          cl.moving = false;
          if (cl.attackCd <= 0) {
            cl.attackTimer = 0.25;
            cl.attackCd = 0.55;
            const dmg = Math.max(20, Math.round(this.computeSkillDamage(0.75)));
            this.damageMob(tgt, dmg, Math.random() < 0.2, '#38bdf8');
            this.sound.melee();
          }
        }
      } else {
        const tx = this.playerX + (i === 0 ? -1.8 : 1.8);
        const tz = this.playerZ + 0.6;
        const dx = tx - cl.x;
        const dz = tz - cl.z;
        const d = Math.hypot(dx, dz);
        if (d > 1.2) {
          cl.x += (dx / d) * 8.2 * dt;
          cl.z += (dz / d) * 8.2 * dt;
          cl.facingX = dx / d;
          cl.facingZ = dz / d;
          cl.moving = true;
        } else {
          cl.moving = false;
        }
      }
    }

    // Tái tạo năng lượng: hồi +15% maxHp/s và +25% maxKi/s trong 3s + nhảy chữ +HP / +KI mỗi 0.48s!
    if (this.regenTimer > 0 && !this.playerDead) {
      this.regenTimer = Math.max(0, this.regenTimer - dt);
      const hpGain = this.state.maxHp * 0.15 * dt;
      const kiGain = this.state.maxKi * 0.25 * dt;
      this.state.hp = Math.min(this.state.maxHp, this.state.hp + hpGain);
      this.state.ki = Math.min(this.state.maxKi, this.state.ki + kiGain);
      this.regenTickTimer -= dt;
      if (this.regenTickTimer <= 0) {
        this.regenTickTimer = 0.48;
        const hpTick = Math.max(1, Math.round(this.state.maxHp * 0.15 * 0.48));
        const kiTick = Math.max(1, Math.round(this.state.maxKi * 0.25 * 0.48));
        this.spawnDamage(this.playerX - 0.55 + (Math.random() - 0.5) * 0.3, this.playerZ - 0.7, `+${hpTick} HP`, '#4ade80', false);
        this.spawnDamage(this.playerX + 0.55 + (Math.random() - 0.5) * 0.3, this.playerZ - 1.0, `+${kiTick} KI`, '#38bdf8', false);
      }
      if (this.regenTimer <= 0) {
        this.regenTimer = 0;
        this.regenTickTimer = 0;
        this.onStateChange();
      }
    }

    // Biến khỉ: hết 18s tự hoàn nguyên maxHp
    if (this.apeTimer > 0) {
      this.apeTimer = Math.max(0, this.apeTimer - dt);
      if (this.apeTimer <= 0) {
        this.apeTimer = 0;
        this.state.maxHp = Math.max(1, Math.round(this.state.maxHp / 1.8));
        this.state.hp = Math.min(this.state.hp, this.state.maxHp);
        this.onNotify('Hết thời gian Biến khỉ, đã hoàn nguyên hình dạng và HP tối đa!');
        this.onStateChange();
      }
    }

    // Khiên năng lượng: hết 5s tắt
    if (this.energyShieldTimer > 0) {
      this.energyShieldTimer = Math.max(0, this.energyShieldTimer - dt);
      if (this.energyShieldTimer <= 0) this.onStateChange();
    }

    // Huýt sáo: hết 20s trừ lại +35% Max HP bản thân & đệ tử
    if (this.whistleTimer > 0) {
      this.whistleTimer = Math.max(0, this.whistleTimer - dt);
      if (this.whistleTimer <= 0) {
        this.state.maxHp = Math.max(1, Math.round(this.state.maxHp / 1.35));
        this.state.discipleMaxHp = Math.max(1, Math.round(this.state.discipleMaxHp / 1.35));
        this.state.hp = Math.min(this.state.hp, this.state.maxHp);
        this.state.discipleHp = Math.min(this.state.discipleHp, this.state.discipleMaxHp);
        this.onNotify('Hết thời gian Huýt sáo, đã hoàn nguyên HP tối đa!');
        this.onStateChange();
      }
    }

    // Tự phát nổ: hiệu ứng nổ lan & hố đất lõm dung nham trên mặt đất
    if (this.selfDestructFx) {
      this.selfDestructFx.timer += dt;
      if (this.selfDestructFx.timer >= this.selfDestructFx.dur) this.selfDestructFx = null;
    }
    for (let i = this.magmaCraters.length - 1; i >= 0; i--) {
      this.magmaCraters[i].life -= dt;
      if (this.magmaCraters[i].life <= 0) this.magmaCraters.splice(i, 1);
    }
    for (let i = this.atomicImpacts.length - 1; i >= 0; i--) {
      this.atomicImpacts[i].timer += dt;
      if (this.atomicImpacts[i].timer >= this.atomicImpacts[i].dur) this.atomicImpacts.splice(i, 1);
    }
    for (let i = this.namekHealFx.length - 1; i >= 0; i--) {
      this.namekHealFx[i].timer += dt;
      if (this.namekHealFx[i].timer >= this.namekHealFx[i].dur) this.namekHealFx.splice(i, 1);
    }
    for (let i = this.apeStomps.length - 1; i >= 0; i--) {
      this.apeStomps[i].timer += dt;
      if (this.apeStomps[i].timer >= this.apeStomps[i].dur) this.apeStomps.splice(i, 1);
    }
    for (let i = this.skillBursts.length - 1; i >= 0; i--) {
      this.skillBursts[i].life -= dt;
      if (this.skillBursts[i].life <= 0) this.skillBursts.splice(i, 1);
    }

    // Cadic Liên Hoàn Chưởng: bắn 1 quả mỗi 0.09s
    if (this.barrageShotsLeft > 0 && !this.playerDead) {
      this.barrageTimer -= dt;
      let guard = 0;
      while (this.barrageTimer <= 0 && this.barrageShotsLeft > 0 && guard++ < 4) {
        this.fireCadicOrb();
        this.barrageShotsLeft--;
        this.barrageTimer += 0.09;
      }
      if (this.barrageShotsLeft <= 0) this.barrageTimer = 0;
    } else if (this.playerDead) {
      this.barrageShotsLeft = 0;
      this.barrageTimer = 0;
    }
  }

  /** Bắn 1 quả cầu vàng-tím trong loạt Cadic Liên Hoàn Chưởng — luôn bám hướng con trỏ chuột (360°) và chụm vào mục tiêu! */
  private fireCadicOrb() {
    const aim = this.computeAimDir();
    let dx = aim.dx;
    let dz = aim.dz;
    const len = Math.hypot(dx, dz) || 1;
    dx /= len;
    dz /= len;

    // Lệch ngang 2 bên tay luân phiên rồi chụm nhẹ về đúng điểm nhắm (tạo cảm giác bắn 1 loạt chưởng hội tụ cực đã!)
    const sideSign = this.barrageShotsLeft % 2 === 0 ? 1 : -1;
    const perpX = -dz * sideSign * 0.52;
    const perpZ = dx * sideSign * 0.52;
    const jitter = (Math.random() * 2 - 1) * 0.045 - sideSign * 0.032;
    const cosJ = Math.cos(jitter);
    const sinJ = Math.sin(jitter);
    const jx = dx * cosJ - dz * sinJ;
    const jz = dx * sinJ + dz * cosJ;

    const forceCrit = this.apeTimer > 0 ? true : this.consumeCritCharge();
    const dmg = Math.max(20, Math.round(this.computeSkillDamage(3.1) * 0.55));
    const speed = 32;
    this.projectiles.push({
      x: this.playerX + dx * 1.15 + perpX,
      z: this.playerZ + dz * 1.15 + perpZ,
      vx: jx * speed,
      vz: jz * speed,
      life: 1.05,
      dmg,
      radius: 0.62,
      color: '#facc15',
      kind: 'orb',
      forceCrit,
      vfx: 'cadic',
      spin: Math.random() * Math.PI * 2,
      yOff: this.apeTimer > 0 ? 74 : 46,
    });
    this.moveDirX = dx;
    this.moveDirZ = dz;
    this.facingDir = getDir8FromVector(dx, dz);
    if (this.skillCastAnim && this.skillCastAnim.key === 'cadic') this.skillCastAnim.flipX = dx < -0.05;
    if (this.apeSkillAnim && this.apeSkillAnim.key === 'cadic') this.apeSkillAnim.flipX = dx < -0.05;
    this.sound.kiBlast();
  }

  private startKameBeam(
    ramp: readonly string[],
    color: string,
    kiCost: number,
    mult: number,
    rangeUnits: number,
    halfH: number,
    chargeDur: number,
    fireDur: number,
    aimDir?: { dx: number; dz: number },
    opts?: { tickFrac?: number; widthScale?: number; tintFilter?: string }
  ) {
    if (this.activeBeam) return;
    if (this.state.ki < kiCost) {
      this.onNotify('Không đủ Ki! Dùng Đậu Thần (phím 0) hoặc kỹ năng hồi phục.');
      return;
    }
    this.state.ki = Math.max(0, this.state.ki - kiCost);

    let dx = this.moveDirX;
    let dz = this.moveDirZ;
    if (aimDir) {
      dx = aimDir.dx;
      dz = aimDir.dz;
      this.moveDirX = dx;
      this.moveDirZ = dz;
      this.facingDir = getDir8FromVector(dx, dz);
    } else {
      const target = this.state.settings.autoAim ? this.getNearestMob(rangeUnits + 4) : null;
      if (target) {
        const len = Math.hypot(target.x - this.playerX, target.z - this.playerZ) || 1;
        dx = (target.x - this.playerX) / len;
        dz = (target.z - this.playerZ) / len;
        this.moveDirX = dx;
        this.moveDirZ = dz;
        this.facingDir = getDir8FromVector(dx, dz);
        this.targetedMobId = target.id;
      }
    }
    const gearBeam = this.getGearBonus();
    const beamPerk = this.getFusionPerk();
    const baseDmg =
      ((this.state.stats.kiPow + gearBeam.kiPow) * (1 + (beamPerk?.kiAtkPct ?? 0) / 100) * 0.45 +
        (this.state.stats.str + gearBeam.str) * (1 + (beamPerk?.atkPct ?? 0) / 100) * 0.25) *
      mult *
      (1 + (gearBeam.dmgPct + gearBeam.kiDmgPct) / 100) *
      this.getTierAtkMult();
    const totalDmg = Math.round(
      baseDmg *
        (this.state.transformed ? 1.65 : 1) *
        (this.state.fused ? 1.35 : 1) *
        this.getApeDamageMult() *
        this.getGiantNamekDamageMult()
    );
    this.activeBeam = {
      timer: 0,
      chargeDur,
      fireDur,
      fadeDur: 0.2,
      dx,
      dz,
      rangeUnits,
      halfH,
      ramp,
      color,
      dmgTick: 0,
      dmg: Math.max(40, Math.round(totalDmg * (opts?.tickFrac ?? 0.36))),
      widthScale: opts?.widthScale,
      tintFilter: opts?.tintFilter,
    };
    this.sound.chargeTick();
    this.onStateChange();
  }

  private getNearestMob(maxDist: number): MobEntity | null {
    let best: MobEntity | null = null;
    let bestD = maxDist;
    for (const m of this.mobs) {
      if (m.hp <= 0) continue;
      const d = Math.hypot(m.x - this.playerX, m.z - this.playerZ);
      if (d < bestD) { bestD = d; best = m; }
    }
    return best;
  }

  private castProjectile(
    name: string,
    color: string,
    kiCost: number,
    mult: number,
    radius: number,
    speed: number,
    kind: Projectile['kind'],
    aimDir?: { dx: number; dz: number },
    opts?: { forceCrit?: boolean; vfx?: Projectile['vfx']; life?: number }
  ): boolean {
    if (this.state.ki < kiCost) {
      this.onNotify('Không đủ Ki! Dùng Đậu Thần (phím 0) hoặc kỹ năng hồi phục.');
      return false;
    }
    this.state.ki = Math.max(0, this.state.ki - kiCost);

    let dx = this.moveDirX;
    let dz = this.moveDirZ;
    if (aimDir) {
      dx = aimDir.dx;
      dz = aimDir.dz;
      this.moveDirX = dx;
      this.moveDirZ = dz;
      this.facingDir = getDir8FromVector(dx, dz);
    } else {
      const target = this.state.settings.autoAim ? this.getNearestMob(24) : null;
      if (target) {
        const len = Math.hypot(target.x - this.playerX, target.z - this.playerZ) || 1;
        dx = (target.x - this.playerX) / len;
        dz = (target.z - this.playerZ) / len;
        this.facingDir = getDir8FromVector(dx, dz);
        this.targetedMobId = target.id;
      }
    }
    const dmg = this.computeSkillDamage(mult);
    this.projectiles.push({
      x: this.playerX + dx * 1.1,
      z: this.playerZ + dz * 1.1,
      vx: dx * speed,
      vz: dz * speed,
      life: opts?.life ?? 1.5,
      dmg,
      radius,
      color,
      kind,
      forceCrit: opts?.forceCrit,
      vfx: opts?.vfx,
      spin: Math.random() * Math.PI * 2,
    });
    this.sound.kiBlast();
    this.onStateChange();
    return true;
  }

  public getMeleeCooldown(): { rem: number; max: number } {
    return { rem: Math.max(0, this.attackCd), max: this.state.race === 'namek' || this.state.race === 'earth' || this.state.race === 'frieza' ? 0.35 : 0.4 };
  }

  /**
   * Đấm Galick (Xayda): cận chiến theo hướng chuột/aim, tốn 5 KI, CD 0.4s, mult 1.25.
   * Đấm Demon (Namek): cùng cơ chế nhưng nhanh hơn — 4 KI, CD 0.35s, mult 1.1.
   * Trả về true nếu đòn đấm thực sự được tung ra.
   */
  public meleeAttack(
    mult?: number,
    aimDir?: { dx: number; dz: number },
    opts?: { kiCost?: number; cd?: number; slashDur?: number }
  ): boolean {
    const isNamek = this.state.race === 'namek';
    const multVal = mult ?? (isNamek ? 1.1 : 1.25);
    const kiCost = opts?.kiCost ?? (isNamek ? 4 : 5);
    const cd = opts?.cd ?? (isNamek ? 0.35 : 0.4);
    const slashDur = opts?.slashDur ?? (isNamek ? 0.2 : 0.22);
    if (this.state.flying || this.flyLandTimer > 0) {
      this.notifyCannotAttackWhileFlying();
      return false;
    }
    if (this.attackCd > 0 || this.activeBeam || this.playerDead) return false;
    if (!this.spendKiForSkill(kiCost)) return false;
    this.attackCd = cd;
    this.meleeSlashDur = slashDur;
    this.meleeSlashTimer = this.meleeSlashDur;
    this.meleeSeed = Math.random() * 1000;
    this.comboStep = (this.comboStep + 1) % 3;
    this.sound.melee();

    // Always punch toward the live mouse cursor direction (or provided aimDir)!
    const aim = aimDir ?? this.computeAimDir();
    this.moveDirX = aim.dx;
    this.moveDirZ = aim.dz;
    this.meleeDirX = aim.dx;
    this.meleeDirZ = aim.dz;
    this.facingDir = getDir8FromVector(aim.dx, aim.dz);
    if (this.apeTimer > 0) this.startSkillCastAnim('galick', aim);

    // Hit mobs inside the forward punch cone along the aimed direction
    const isFinisher = this.comboStep === 2;
    const meleeGear = this.getGearBonus();
    const meleePerk = this.getFusionPerk();
    const meleeCritChance = 0.22 + meleeGear.critPct / 100 + (meleePerk?.critPct ?? 0) / 100;
    const reach = isFinisher ? 5.6 : 4.8;
    for (const m of this.mobs) {
      if (m.hp <= 0) continue;
      const dx = m.x - this.playerX;
      const dz = m.z - this.playerZ;
      const d = Math.hypot(dx, dz);
      const mobPad = m.isBoss ? 1.4 : 0.7;
      if (d > reach + mobPad) continue;
      const dot = d > 0.05 ? (dx * aim.dx + dz * aim.dz) / d : 1;
      if (dot >= 0.22 || d < 2.1) {
        this.targetedMobId = m.id;
        let isCrit = isFinisher || Math.random() < meleeCritChance;
        // Buff critCharges: chắc chắn Chí Mạng và trừ 1 tầng
        if (this.critCharges > 0) {
          this.critCharges--;
          isCrit = true;
        }
        const dmg = Math.round(
          ((this.state.stats.str + meleeGear.str) * (1 + (meleePerk?.atkPct ?? 0) / 100) * 0.8 + 85) *
            multVal *
            (1 + meleeGear.dmgPct / 100) *
            this.getTierAtkMult() *
            (isFinisher ? 1.45 : 1) *
            (this.state.transformed ? 1.65 : 1) *
            this.getApeDamageMult() *
            this.getGiantNamekDamageMult() *
            this.getEarthKaiokenDamageMult() *
            this.getFriezaGoldenDamageMult()
        );
        this.damageMob(m, dmg, isCrit, '#fde047');
      }
    }
    // Also shake/damage nearby trees, tusks & mushrooms right in front of Goku's punch!
    this.damagePropsAtPoint(
      this.playerX + aim.dx * 1.9,
      this.playerZ + aim.dz * 1.9,
      1.7,
      36 * multVal,
      aim.dx,
      false
    );
    return true;
  }

  /** Cộng tiến độ nhiệm vụ (bỏ qua nếu khóa hoặc đã hoàn thành). Hoàn thành -> done + thông báo nhận thưởng. */
  // ======================= MULTIPLAYER: NGƯỜI CHƠI ONLINE KHÁC =======================
  /** Thay toàn bộ danh sách remote (khi nhận player:list lúc vào phòng) */
  public setRemotePlayers(list: RemotePlayerState[]) {
    const keep = new Set<string>();
    for (const pl of list || []) {
      if (!pl || !pl.id) continue;
      keep.add(pl.id);
      this.upsertRemotePlayer(pl, true);
    }
    for (const id of [...this.remotePlayers.keys()]) {
      if (!keep.has(id)) this.remotePlayers.delete(id);
    }
  }

  /** Cập nhật / thêm mới một người chơi online khác */
  public upsertRemotePlayer(p: RemotePlayerState, snap = false) {
    if (!p || !p.id) return;
    const now = performance.now();
    let rp = this.remotePlayers.get(p.id);
    if (!rp) {
      rp = {
        id: p.id,
        playerName: p.playerName || 'Khách',
        race: p.race || 'saiyan',
        x: p.x,
        z: p.z,
        tx: p.x,
        tz: p.z,
        facingDir: p.facingDir || 'front',
        moving: Boolean(p.moving),
        hp: p.hp ?? 100,
        maxHp: Math.max(1, p.maxHp ?? 100),
        power: p.power ?? 0,
        flying: Boolean(p.flying),
        transformForm: p.transformForm || 'none',
        giantNamek: Boolean(p.giantNamek),
        apeActive: Boolean(p.apeActive),
        walkPhase: 0,
        castSlot: -1,
        castTimer: 0,
        castDur: 0,
        lastSeen: now,
      };
      this.remotePlayers.set(p.id, rp);
    }
    rp.playerName = p.playerName || rp.playerName;
    rp.race = p.race || rp.race;
    rp.tx = Number.isFinite(p.x) ? p.x : rp.tx;
    rp.tz = Number.isFinite(p.z) ? p.z : rp.tz;
    if (snap || Math.hypot(rp.tx - rp.x, rp.tz - rp.z) > 14) {
      rp.x = rp.tx;
      rp.z = rp.tz;
    }
    rp.facingDir = p.facingDir || rp.facingDir;
    rp.moving = Boolean(p.moving);
    if (Number.isFinite(p.hp)) rp.hp = p.hp;
    if (Number.isFinite(p.maxHp)) rp.maxHp = Math.max(1, p.maxHp);
    if (Number.isFinite(p.power)) rp.power = p.power;
    rp.flying = Boolean(p.flying);
    rp.transformForm = p.transformForm || 'none';
    rp.giantNamek = Boolean(p.giantNamek);
    rp.apeActive = Boolean(p.apeActive);
    rp.lastSeen = now;
  }

  public removeRemotePlayer(id: string) {
    this.remotePlayers.delete(id);
  }

  /** Chạy hoạt cảnh + VFX chiêu thức của người chơi khác */
  public playRemoteSkillFx(playerId: string, slotIndex: number, dx: number, dz: number, tx?: number, tz?: number) {
    const rp = this.remotePlayers.get(playerId);
    const race = rp?.race || 'saiyan';
    const ox = rp ? rp.x : 0;
    const oz = rp ? rp.z : 0;
    const len = Math.hypot(dx, dz) || 1;
    const ndx = dx / len;
    const ndz = dz / len;
    if (rp) {
      rp.castSlot = slotIndex;
      rp.castDur = 0.45;
      rp.castTimer = 0.45;
      rp.facingDir = getDir8FromVector(ndx, ndz);
    }
    const skills =
      race === 'namek'
        ? ['Đấm Demon', 'Masenko', 'Trị thương', 'Demon Egg', 'Giant Namek', 'Multi-form', 'Liên hoàn', 'Sô cô la', 'Dragon Egg']
        : race === 'earth'
        ? ['Đấm Dragon', 'Kamejoko', 'Thái Dương Hạ San', 'Kaioken', 'Quả Cầu Kênh Khi', 'Khiên Năng Lượng', 'Dịch Chuyển Tức Thời', 'Thôi Miên', 'Super Kamejoko']
        : race === 'frieza'
        ? ['Quật Đuôi', 'Death Beam', 'Đĩa Tử Thần', 'Golden Frieza', 'Death Ball', 'Khiên Năng Lượng', 'Niệm Lực Bóp Nghẹt', 'Nova Strike', 'Supernova']
        : ['Đấm Galick', 'Atomic', 'Tái tạo', 'Biến khỉ', 'Tự phát nổ', 'Khiên năng lượng', 'Trói', 'Huýt sáo', 'Cadic Liên Hoàn Chưởng'];
    const label = skills[slotIndex] || 'Chiêu thức';
    const ramp =
      race === 'namek' ? KI_RAMPS.auraGreen : race === 'earth' ? KI_RAMPS.kame : race === 'frieza' ? KI_RAMPS.deathBeam : KI_RAMPS.auraPurple;
    this.hitBursts.push({ x: ox + ndx * 0.9, z: oz + ndz * 0.9, life: 0.38, maxLife: 0.38, ramp, seed: Math.random() * 100 });
    if (tx !== undefined && tz !== undefined && Number.isFinite(tx) && Number.isFinite(tz)) {
      const d = Math.hypot(tx - ox, tz - oz);
      if (d > 1.5) {
        this.hitBursts.push({ x: tx, z: tz, life: 0.55, maxLife: 0.55, ramp, seed: Math.random() * 100 });
        this.spawnDamage(tx, tz - 0.8, `⚡ ${label}`, '#7dd3fc', false);
      } else {
        this.spawnDamage(ox + ndx * 1.6, oz + ndz * 1.6 - 0.9, `⚡ ${label}`, '#7dd3fc', false);
      }
    } else {
      this.spawnDamage(ox + ndx * 1.8, oz + ndz * 1.8 - 0.9, `⚡ ${label}`, '#7dd3fc', false);
    }
  }

  /** Ảnh chụp trạng thái cục bộ để gửi lên server (sendMove) */
  public getLocalSyncSnapshot() {
    return {
      x: this.playerX,
      z: this.playerZ,
      facingDir: this.facingDir,
      moving:
        this.keys.has('KeyW') || this.keys.has('KeyA') || this.keys.has('KeyS') || this.keys.has('KeyD') ||
        this.keys.has('ArrowUp') || this.keys.has('ArrowDown') || this.keys.has('ArrowLeft') || this.keys.has('ArrowRight'),
      race: this.state.race,
      hp: this.state.hp,
      maxHp: this.state.maxHp,
      power: this.state.power,
      playerName: this.state.playerName,
      flying: this.state.flying || this.flyLiftCur > 0.05,
      transformForm: this.state.race === 'frieza' && this.friezaGoldenTimer > 0 ? 'golden' : this.transformForm,
      giantNamek: this.giantNamekTimer > 0,
      apeActive: this.apeTimer > 0,
    };
  }

  /** Nội suy vị trí remote mỗi frame + dọn người chơi mất kết nối quá lâu */
  private updateRemotePlayers(dt: number) {
    if (this.remotePlayers.size === 0) return;
    const now = performance.now();
    const k = 1 - Math.exp(-10 * dt);
    for (const [id, rp] of this.remotePlayers) {
      const px = rp.x;
      const pz = rp.z;
      rp.x += (rp.tx - rp.x) * k;
      rp.z += (rp.tz - rp.z) * k;
      const spd = Math.hypot(rp.x - px, rp.z - pz) / Math.max(0.001, dt);
      if (rp.moving || spd > 0.25) rp.walkPhase += Math.max(0.9, Math.min(12, spd * 1.6)) * dt;
      if (rp.castTimer > 0) rp.castTimer = Math.max(0, rp.castTimer - dt);
      if (now - rp.lastSeen > 20000) {
        this.remotePlayers.delete(id);
      }
    }
  }

  private advanceQuest(id: string, amt = 1) {
    const q = this.state.quests.find((x) => x.id === id && x.unlocked !== false && !x.done);
    if (!q) return;
    q.progress = Math.min(q.target, q.progress + amt);
    if (q.progress >= q.target) {
      q.done = true;
      this.sound.pickup();
      this.onNotify(
        `Hoàn thành nhiệm vụ [${q.title}]! Bấm Nhận thưởng ở bảng Nhiệm vụ (L) hoặc gặp Quy Lão!`,
        'Hệ thống'
      );
    }
    this.onStateChange();
  }

  /**
   * Theo dõi các nhiệm vụ vừa được nhận thưởng: tự động mở khóa nhiệm vụ chính tuyến kế tiếp
   * (cùng các phụ tuyến cùng chương) và hiện thông báo dẫn truyện súc tích.
   */
  private checkQuestClaimUnlocks() {
    const quests = this.state.quests;
    for (const q of quests) {
      if (!q.claimed || this.claimedQuestWatch.has(q.id)) continue;
      this.claimedQuestWatch.add(q.id);
      if (q.type !== 'main' || !q.nextQuestId) continue;
      const nextQ = quests.find((x) => x.id === q.nextQuestId);
      if (!nextQ) continue;
      let unlockedSide = 0;
      if (nextQ.unlocked === false) nextQ.unlocked = true;
      for (const s of quests) {
        if (s.type !== 'main' && s.unlocked === false && s.chapter === nextQ.chapter) {
          s.unlocked = true;
          unlockedSide++;
        }
      }
      if (q.rewardTitle) this.state.activeTitle = q.rewardTitle;
      const speaker = nextQ.npcName || 'Quy Lão Kame';
      const intro = nextQ.storyIntro ? ` ${speaker}: "${nextQ.storyIntro}"` : '';
      this.onNotify(
        `📖 Chương ${nextQ.chapter} mở khóa: [${nextQ.title}] — ${speaker}${intro}${unlockedSide > 0 ? ` (+${unlockedSide} phụ tuyến mới)` : ''}`,
        'Hệ thống'
      );
      this.sound.questComplete();
      this.onStateChange();
    }
  }

  private damageMob(mob: MobEntity, dmg: number, isCrit: boolean, color: string) {
    // Trang bị NRO: % ST chí mạng & hút sát thương thành Ki (set Frieza 5 món)
    const gearHit = this.getGearBonus();
    if (isCrit && gearHit.critDmgPct > 0) dmg = Math.round(dmg * (1 + gearHit.critDmgPct / 100));
    if (gearHit.kiStealPct > 0 && dmg > 0 && !this.playerDead) {
      this.state.ki = Math.min(this.state.maxKi, this.state.ki + Math.max(1, Math.round((dmg * gearHit.kiStealPct) / 100)));
    }
    mob.hp = Math.max(0, mob.hp - dmg);
    mob.hitFlash = 0.24;
    // Nội tại Super Buu khi hợp thể: hút 5% HP theo sát thương chiêu thức
    const fusionPerk = this.getFusionPerk();
    if (fusionPerk && fusionPerk.lifestealPct > 0 && dmg > 0 && !this.playerDead) {
      this.state.hp = Math.min(this.state.maxHp, this.state.hp + Math.max(1, Math.round((dmg * fusionPerk.lifestealPct) / 100)));
    }
    const kdx = mob.x - this.playerX;
    const kdz = mob.z - this.playerZ;
    const kd = Math.hypot(kdx, kdz) || 1;
    const kbPower = (mob.isBoss ? 1.4 : isCrit ? 6.0 : 3.6) * (mob.hp <= 0 ? 1.35 : 1.0);
    mob.kbVx = (kdx / kd) * kbPower;
    mob.kbVz = (kdz / kd) * kbPower;
    const burstRamp =
      color === '#d946ef' ? KI_RAMPS.deathBeam :
      color === '#facc15' ? KI_RAMPS.kienzan :
      isCrit ? KI_RAMPS.auraGold : KI_RAMPS.kame;
    this.hitBursts.push({
      x: mob.x,
      z: mob.z,
      life: 0.32,
      maxLife: 0.32,
      ramp: burstRamp,
      seed: this.nextDmgId * 3.7,
    });
    if (isCrit && this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 5);
    this.spawnDamage(mob.x, mob.z - (mob.isBoss ? 1.2 : 0.6), isCrit ? `${dmg}!` : `${dmg}`, isCrit ? '#fb923c' : color, isCrit);

    if (mob.hp <= 0) {
      mob.respawnTimer = mob.isBoss ? 14 : 6;
      mob.deathAnimDur = 1.9;
      mob.deathAnimTimer = 1.9;
      mob.attackAnimTimer = 0;
      this.spawnDebrisBurst(mob.x, mob.z, 6, ['#e6c88a', '#cbd5e1'], 'smoke', kdx >= 0 ? 1 : -1);
      const isKameStarter = mob.id.startsWith('mob_kame_');
      const zeniGain = mob.isBoss ? 120000 : isKameStarter ? 3000 : 12000;
      const basePowerGain = mob.isBoss ? 35000 : isKameStarter ? 1200 : 4200;
      // Sức mạnh nhận được tính theo chênh lệch bậc cảnh giới (giảm dần khi đánh quái quá yếu)
      const mobPowerEst = mob.isBoss ? 5_000_000 : isKameStarter ? 4_000 : 350_000;
      const gainRes = computeCombatTnAndPowerGain({
        playerPower: this.state.power,
        mobPower: mobPowerEst,
        basePower: basePowerGain,
        basePotential: basePowerGain,
        isBoss: mob.isBoss,
      });
      const powerGain = gainRes.powerGain;
      this.state.zeni += zeniGain;
      this.state.power += powerGain;
      this.state.scouterPower += mob.isBoss ? 120 : isKameStarter ? 5 : 18;
      this.syncPowerTier();
      // Đệ tử tích lũy Sức mạnh & tự mở Ô chiêu / lên bậc
      this.addDisciplePower(Math.max(20, Math.round(powerGain * 0.35)));
      if (gainRes.reduced) this.spawnDamage(mob.x, mob.z - 1.5, `Hiệu suất ${Math.round(gainRes.efficiency * 100)}%`, '#94a3b8', false);
      if (mob.isBoss) {
        this.state.discipleShardsHeld += 5;
        this.onNotify(`Hạ ${mob.name}! Rơi Túi Chiến Lợi Phẩm (bấm G nhặt)!`, 'Thế giới');
        const qBoss = this.state.quests.find((q) => q.id === 'q_daily_contract');
        if (qBoss && !qBoss.done) { qBoss.progress = 1; qBoss.done = true; }
        this.advanceQuest('q_story_6', 1);
        this.advanceQuest('q_story_11', 1);
      } else {
        const q = this.state.quests.find((x) => x.id === 'q_hangrong');
        if (q && !q.done) {
          q.progress = Math.min(q.target, q.progress + 1);
          if (q.progress >= q.target) {
            q.done = true;
            this.onNotify(`Hoàn thành nhiệm vụ: ${q.title}!`, 'Hệ thống');
          }
        }
        // Cốt truyện ch.4: hạ quái thường Hang Rồng (không phải quái tân thủ Bờ Biển Kame)
        if (!isKameStarter) {
          this.advanceQuest('q_story_4', 1);
          // Ch.9: Thanh tẩy quân đoàn Frieza — hạ 8 chiến binh đối địch
          this.advanceQuest('q_story_9', 1);
        }
      }
      // Tiến độ nhiệm vụ tân thủ Bờ Biển Đảo Kame
      if (isKameStarter) {
        this.advanceQuest('q_story_2', 1);
        const qk = this.state.quests.find((q) => q.id === 'q_kame_beach');
        if (qk && !qk.done) {
          qk.progress = Math.min(qk.target, qk.progress + 1);
          if (qk.progress >= qk.target) {
            qk.done = true;
            this.onNotify(`Hoàn thành nhiệm vụ: ${qk.title}!`, 'Hệ thống');
          }
        }
      }
      // Drop interactive Ground Loot Bag (Hộp nhặt đồ)!
      const dropItems: LootEntry[] = [];
      if (mob.isBoss) {
        dropItems.push({ id: 'zeni_drop', name: 'Túi Vàng Boss', icon: '🟡', rarity: 'epic', category: 'zeni', count: 45000, desc: 'Zeni rơi từ Boss' });
        dropItems.push({ id: 'capsule', name: 'Viên Nang Capsule', icon: '💊', rarity: 'epic', category: 'bag', count: 2, desc: 'Mở trong mục Xưởng (K) nhận quà ngẫu nhiên' });
        dropItems.push({ id: 'copper_ore', name: 'Quặng Đồng', icon: '🪨', rarity: 'uncommon', category: 'material', count: 4, desc: 'Nguyên liệu rèn cường hóa trang bị' });
        dropItems.push({ id: 'senzu', name: 'Đậu Thần', icon: '🫘', rarity: 'epic', category: 'consumable', count: 1, desc: 'Hồi đầy 100% HP & KI' });
      } else {
        dropItems.push({ id: 'zeni_drop', name: 'Xu Zeni', icon: '🟡', rarity: 'common', category: 'zeni', count: 3500 + Math.floor(Math.random() * 2500), desc: 'Tiền tệ Zeni' });
        if (Math.random() < 0.65) {
          dropItems.push({ id: 'copper_ore', name: 'Quặng Đồng', icon: '🪨', rarity: 'uncommon', category: 'material', count: 1 + (Math.random() < 0.35 ? 1 : 0), desc: 'Nguyên liệu rèn cường hóa trang bị' });
        }
        if (Math.random() < 0.45) {
          dropItems.push({ id: 'capsule', name: 'Viên Nang Capsule', icon: '💊', rarity: 'rare', category: 'bag', count: 1, desc: 'Mở trong mục Xưởng (K) nhận quà ngẫu nhiên' });
        } else {
          dropItems.push({ id: 'hp_pot', name: 'Thuốc Hồi Máu', icon: '🧪', rarity: 'common', category: 'consumable', count: 2, desc: 'Hồi 50% HP' });
        }
      }
      this.lootBags.push({
        id: `loot_${this.nextLootId++}`,
        sourceName: mob.name,
        isBoss: mob.isBoss,
        x: mob.x + (Math.random() - 0.5) * 0.6,
        z: mob.z + (Math.random() - 0.5) * 0.4,
        life: 40,
        items: dropItems,
      });
      if (this.lootBags.length > 10) this.lootBags.shift();
      // NRO Gear: rơi trang bị ngẫu nhiên theo DROP_TABLES (vào thẳng Túi Đồ + thông báo vàng/tím)
      this.tryRollGearDrop(mob);
      this.onStateChange();
    }
  }

  private spawnDamage(wx: number, wz: number, text: string, color: string, isCrit: boolean) {
    this.floatingDamages.push({
      id: this.nextDmgId++,
      text,
      color,
      life: 0.9,
      isCrit,
      wx: wx + (Math.random() - 0.5) * 0.7,
      wz,
      lift: 0,
      x: 0,
      y: 0,
    });
  }

  private worldToScreen(wx: number, wz: number): { x: number; y: number } {
    const sx = (this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0);
    const sy = (this.screenShake > 0 ? (Math.random() - 0.5) * this.screenShake : 0);
    return {
      x: this.canvas.width / 2 + (wx - this.camX) * this.pxPerUnit + sx,
      y: this.canvas.height / 2 + (wz - this.camZ) * this.pxPerUnit + sy,
    };
  }

  private computeAimDir(): { dx: number; dz: number } {
    if (this.hasMouseMoved) {
      const rect = this.canvas.getBoundingClientRect();
      const sx = this.mouseX - rect.left;
      const sy = this.mouseY - rect.top;
      const p = this.worldToScreen(this.playerX, this.playerZ);
      const vx = sx - p.x;
      const vz = sy - (p.y - 14);
      const len = Math.hypot(vx, vz);
      if (len > 4) return { dx: vx / len, dz: vz / len };
    }
    const len = Math.hypot(this.moveDirX, this.moveDirZ) || 1;
    return { dx: this.moveDirX / len, dz: this.moveDirZ / len };
  }

  /** Vị trí chuột trong toạ độ thế giới (null nếu chuột chưa di chuyển) */
  private getAimWorldPos(): { x: number; z: number } | null {
    if (!this.hasMouseMoved) return null;
    const rect = this.canvas.getBoundingClientRect();
    const sx = this.mouseX - rect.left;
    const sy = this.mouseY - rect.top;
    return {
      x: this.camX + (sx - this.canvas.width / 2) / this.pxPerUnit,
      z: this.camZ + (sy - this.canvas.height / 2) / this.pxPerUnit,
    };
  }

  private computeAimGroundPos(maxRange: number): { x: number; z: number } {
    if (this.hasMouseMoved) {
      const rect = this.canvas.getBoundingClientRect();
      const sx = this.mouseX - rect.left;
      const sy = this.mouseY - rect.top;
      const wx = this.camX + (sx - this.canvas.width / 2) / this.pxPerUnit;
      const wz = this.camZ + (sy - this.canvas.height / 2) / this.pxPerUnit;
      const dx = wx - this.playerX;
      const dz = wz - this.playerZ;
      const dist = Math.hypot(dx, dz);
      if (dist > maxRange && dist > 0.001) {
        return {
          x: this.playerX + (dx / dist) * maxRange,
          z: this.playerZ + (dz / dist) * maxRange,
        };
      }
      return { x: wx, z: wz };
    }
    const dir = this.computeAimDir();
    return {
      x: this.playerX + dir.dx * Math.min(5.0, maxRange),
      z: this.playerZ + dir.dz * Math.min(5.0, maxRange),
    };
  }

  private handleMouseMove = (e: MouseEvent) => {
    this.mouseX = e.clientX;
    this.mouseY = e.clientY;
    this.hasMouseMoved = true;
  };

  private bindEvents() {
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('mousemove', this.handleMouseMove);
    this.canvas.addEventListener('mousedown', (e) => {
      if (e.button === 2 && this.aimingSkill) {
        this.aimingSkill = null;
        return;
      }
      if (e.button === 0 && !this.state.activePanel) {
        if (this.aimingSkill) {
          // Left-click while holding skill also fires immediately at aimed direction / ground position
          const { slot, dx, dz, mode, range } = this.aimingSkill;
          const targetPos = mode === 'ground' ? this.computeAimGroundPos(range) : undefined;
          this.aimingSkill = null;
          this.triggerSkill(slot, { dx, dz }, targetPos);
        } else {
          // Click directly on a nearby intact tree to chop it down with falling-tree animation!
          if (!this.state.flying && !this.playerDead && this.attackCd <= 0) {
            const clickWorldX = this.camX + (e.clientX - this.canvas.width / 2) / this.pxPerUnit;
            const clickWorldZ = this.camZ + (e.clientY - this.canvas.height / 2) / this.pxPerUnit;
            const clickedTree = this.trees.find(
              (t) =>
                t.state === 'intact' &&
                Math.hypot(t.x - clickWorldX, t.z - 1.2 - clickWorldZ) < 2.4 * t.scale &&
                Math.hypot(t.x - this.playerX, t.z - this.playerZ) <= 6.5
            );
            if (clickedTree) {
              this.meleeAttack();
              this.damagePropsAtPoint(clickedTree.x, clickedTree.z, 0.8, 42, clickedTree.x - this.playerX, false);
              return;
            }
          }
          this.meleeAttack();
        }
      }
    });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.canvas.addEventListener('wheel', (e) => {
      this.pxPerUnit = Math.max(16, Math.min(44, this.pxPerUnit - e.deltaY * 0.018));
    }, { passive: true });
  }

  private handleResize = () => {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const code = e.code;
    this.keys.add(code);
    if (code === 'Space' && this.fishingState && this.fishingState.phase === 'bite') {
      e.preventDefault();
      this.interactNearestNpc();
      return;
    }
    if (code === 'Space' && this.playerDead && this.deathTimer > 1.0) {
      this.respawnPlayer();
      return;
    }
    if (this.playerDead) return;
    if (code === 'Escape' && this.aimingSkill) {
      this.aimingSkill = null;
      return;
    }
    if (code === 'Tab' && !this.state.activePanel) {
      e.preventDefault();
      this.cycleTargetMob();
      return;
    }
    if (e.repeat) return;

    const isNamekRace = this.state.race === 'namek';
    const earthAimDefs: Record<string, { slot: number; label: string; color: string; glow: string; range: number; halfWidth: number; mode?: 'line' | 'ground' | 'target'; aoeRadius?: number }> = {
          Digit2: { slot: 1, label: 'KAMEJOKO', color: '#38bdf8', glow: 'rgba(56,189,248,0.32)', range: 20, halfWidth: 0.95 },
          Digit5: { slot: 4, label: 'QUẢ CẦU KÊNH KHI', color: '#38bdf8', glow: 'rgba(56,189,248,0.28)', range: 18, halfWidth: 8.0, mode: 'ground', aoeRadius: 8.0 },
          Digit7: { slot: 6, label: 'DỊCH CHUYỂN TỨC THỜI', color: '#38bdf8', glow: 'rgba(56,189,248,0.28)', range: 18, halfWidth: 1.5, mode: 'target' },
          Digit8: { slot: 7, label: 'THÔI MIÊN', color: '#c084fc', glow: 'rgba(192,132,252,0.30)', range: 16, halfWidth: 1.1 },
          Digit9: { slot: 8, label: 'SUPER KAMEJOKO', color: '#7dd3fc', glow: 'rgba(125,211,252,0.34)', range: 26, halfWidth: 1.6 },
        };
    const friezaAimDefs: Record<string, { slot: number; label: string; color: string; glow: string; range: number; halfWidth: number; mode?: 'line' | 'ground' | 'target'; aoeRadius?: number }> = {
      Digit2: { slot: 1, label: 'DEATH BEAM', color: '#d946ef', glow: 'rgba(217,70,239,0.34)', range: 24, halfWidth: 0.6 },
      Digit3: { slot: 2, label: 'ĐĨA TỬ THẦN', color: '#c084fc', glow: 'rgba(192,132,252,0.32)', range: 28, halfWidth: 1.0 },
      Digit5: { slot: 4, label: 'DEATH BALL', color: '#a855f7', glow: 'rgba(168,85,247,0.30)', range: 16, halfWidth: 7.5, mode: 'ground', aoeRadius: 7.5 },
      Digit7: { slot: 6, label: 'NIỆM LỰC BÓP NGHẸT', color: '#e879f9', glow: 'rgba(232,121,249,0.30)', range: 18, halfWidth: 1.5, mode: 'target' },
      Digit8: { slot: 7, label: 'NOVA STRIKE', color: '#f472b6', glow: 'rgba(244,114,182,0.32)', range: 14, halfWidth: 1.8 },
      Digit9: { slot: 8, label: 'SUPERNOVA', color: '#fb7185', glow: 'rgba(251,113,133,0.32)', range: 18, halfWidth: 10.0, mode: 'ground', aoeRadius: 10.0 },
    };
    const aimDefs: Record<string, { slot: number; label: string; color: string; glow: string; range: number; halfWidth: number; mode?: 'line' | 'ground' | 'target'; aoeRadius?: number }> = isNamekRace
      ? {
          Digit2: { slot: 1, label: 'MASENKO', color: '#facc15', glow: 'rgba(250,204,21,0.32)', range: 22, halfWidth: 0.95 },
          Digit8: { slot: 7, label: 'SÔ CÔ LA', color: '#f472b6', glow: 'rgba(244,114,182,0.30)', range: 16, halfWidth: 1.1 },
          KeyY: { slot: 10, label: 'MA PHONG BA', color: '#10b981', glow: 'rgba(16,185,129,0.24)', range: 12, halfWidth: 9.0, mode: 'ground', aoeRadius: 9.0 },
        }
      : this.state.race === 'earth'
      ? earthAimDefs
      : this.state.race === 'frieza'
      ? friezaAimDefs
      : {
          Digit1: { slot: 0, label: 'ĐẤM GALICK', color: '#f97316', glow: 'rgba(249,115,22,0.28)', range: 7, halfWidth: 0.9 },
          Digit2: { slot: 1, label: 'ATOMIC', color: '#c084fc', glow: 'rgba(192,132,252,0.32)', range: 22, halfWidth: 0.95 },
          Digit7: { slot: 6, label: 'TRÓI', color: '#facc15', glow: 'rgba(250,204,21,0.30)', range: 16, halfWidth: 1.1 },
          Digit9: { slot: 8, label: 'CADIC LIÊN HOÀN', color: '#f59e0b', glow: 'rgba(245,158,11,0.30)', range: 20, halfWidth: 1.45 },
        };
    const aimDef = aimDefs[code];
    if (aimDef && !this.state.activePanel && !this.activeBeam) {
      if (this.state.flying || this.flyLandTimer > 0) {
        this.notifyCannotAttackWhileFlying();
        return;
      }
      if ((aimDef.mode === 'ground' || aimDef.mode === 'target') && (this.skillCds[aimDef.slot] ?? 0) > 0) {
        return;
      }
      const dir = this.computeAimDir();
      this.aimingSkill = { code, ...aimDef, dx: dir.dx, dz: dir.dz };
      this.facingDir = getDir8FromVector(dir.dx, dir.dz);
      return;
    }

    if (code === 'ShiftLeft' || code === 'ShiftRight') this.triggerDash();
    if (code === 'KeyE') this.meleeAttack();
    if (code === 'KeyF') this.toggleFly();
    if (code === 'KeyN' && !this.state.activePanel) this.toggleNimbus();
    if (code === 'KeyG' && !this.state.activePanel) this.interactNearestNpc();
    if (code === 'KeyZ' && !this.state.activePanel) this.activateTransformForm('kaioken');
    if (code === 'KeyC' && !this.state.activePanel) this.activateTransformForm('ssj');
    if (code === 'KeyV' && !this.state.activePanel) this.activateTransformForm('ssg');
    if (code === 'KeyB' && !this.state.activePanel) this.activateTransformForm('ui');
    if (code === 'Digit1') this.triggerSkill(0);
    if (code === 'Digit3') this.triggerSkill(2);
    if (code === 'Digit4') this.triggerSkill(3);
    if (code === 'Digit5') this.triggerSkill(4);
    if (code === 'Digit6') this.triggerSkill(5);
    if (code === 'Digit7') this.triggerSkill(6);
    if (code === 'Digit8') this.triggerSkill(7);
    if (code === 'Digit9') this.triggerSkill(8);
    if (code === 'Digit0') this.triggerSkill(9);
    if (code === 'KeyY' && !this.state.activePanel) this.triggerSkill(10);
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
    if (this.aimingSkill && this.aimingSkill.code === e.code) {
      const dir = this.computeAimDir();
      const { slot, mode, range } = this.aimingSkill;
      const targetPos = mode === 'ground' ? this.computeAimGroundPos(range) : undefined;
      this.aimingSkill = null;
      if (!this.state.activePanel && !this.activeBeam) {
        this.triggerSkill(slot, dir, targetPos);
      }
    }
  };

  private loop = () => {
    if (!this.running) return;
    this.rafId = requestAnimationFrame(this.loop);

    const now = performance.now();
    const dt = Math.min(0.05, (now - this.lastFrameTime) / 1000);
    this.lastFrameTime = now;
    this.animTime += dt;
    // Advance gentle day/night clock (~0.11 game-hours per real second)
    this.worldClockHours = (this.worldClockHours + dt * 0.11) % 24;
    const atmoTick = this.getAtmosphereInfo();
    if (this.state.weather !== atmoTick.weather) {
      this.state.weather = atmoTick.weather;
    }
    // Smooth parallax flight cloud fade-in when airborne
    const wantClouds = this.state.flying || this.flyLiftCur > 4 ? 1 : 0;
    this.flightCloudAlpha += (wantClouds - this.flightCloudAlpha) * Math.min(1, dt * 3.8);
    for (const c of this.flightClouds) {
      c.x += c.speed * dt;
      if (c.x > 1650) c.x = -c.w - 60;
    }
    // Storm lightning timer
    if (this.lightningFlash > 0) this.lightningFlash = Math.max(0, this.lightningFlash - dt * 4.5);
    if (this.isStormWeather) {
      this.lightningCd -= dt;
      if (this.lightningCd <= 0) {
        this.lightningFlash = 0.85;
        this.lightningCd = 5.5 + Math.random() * 7.5;
      }
    }
    // Update ambient flocking birds across Hang Rồng & Kame Coast
    for (const b of this.ambientBirds) {
      b.x += b.vx * dt;
      b.z += b.vz * dt;
      b.wingPhase += dt * 7.5;
      if (b.x > 38) b.x = -38;
      if (b.x < -38) b.x = 38;
      if (b.z > 74) b.z = 4;
      if (b.z < 2) b.z = 70;
    }
    // Update red beach crabs scuttling on Kame Beach sand
    for (const cr of this.beachCrabs) {
      cr.stateTimer -= dt;
      const distP = Math.hypot(this.playerX - cr.x, this.playerZ - cr.z);
      if (distP < 3.6 && !this.state.flying) {
        cr.moving = true;
        cr.dir = this.playerX > cr.x ? -1 : 1;
        cr.vx = cr.dir * 3.4;
        cr.stateTimer = 0.65;
      } else if (cr.stateTimer <= 0) {
        cr.moving = !cr.moving;
        cr.dir = Math.random() < 0.5 ? 1 : -1;
        cr.vx = cr.moving ? cr.dir * (1.2 + Math.random() * 0.9) : 0;
        cr.stateTimer = cr.moving ? 0.9 + Math.random() * 1.4 : 1.1 + Math.random() * 1.8;
      }
      if (cr.moving) {
        cr.x = Math.max(-24, Math.min(24, cr.x + cr.vx * dt));
      }
    }
    for (let i = this.flyAfterimages.length - 1; i >= 0; i--) {
      this.flyAfterimages[i].life -= dt;
      if (this.flyAfterimages[i].life <= 0) this.flyAfterimages.splice(i, 1);
    }
    if (this.flyAfterimageTimer > 0) {
      this.flyAfterimageTimer = Math.max(0, this.flyAfterimageTimer - dt);
    }
    if (this.flyNotifyCd > 0) {
      this.flyNotifyCd = Math.max(0, this.flyNotifyCd - dt);
    }
    if (this.roshiBubble) {
      this.roshiBubble.timer -= dt;
      if (this.roshiBubble.timer <= 0) this.roshiBubble = null;
    }
    // Update NRO Cây Đậu Thần automatic bean growth!
    if (this.senzuTree.waterCd > 0) {
      this.senzuTree.waterCd = Math.max(0, this.senzuTree.waterCd - dt);
    }
    {
      const sInfo = this.getSenzuTreeInfo();
      if (this.senzuTree.beans < sInfo.maxBeans) {
        this.senzuTree.growTimer += dt;
        if (this.senzuTree.growTimer >= sInfo.growSec) {
          this.senzuTree.growTimer -= sInfo.growSec;
          this.senzuTree.beans = Math.min(sInfo.maxBeans, this.senzuTree.beans + 1);
        }
      } else {
        this.senzuTree.growTimer = 0;
      }
    }
    // Update resource node respawns, gathering cast, fishing & loot bag lifetimes!
    for (const rn of this.resourceNodes) {
      if (rn.respawn > 0) rn.respawn = Math.max(0, rn.respawn - dt);
    }
    if (this.gatherCast) {
      this.gatherCast.timer += dt;
      if (this.gatherCast.timer >= this.gatherCast.dur) {
        const node = this.resourceNodes.find((n) => n.id === this.gatherCast!.nodeId);
        this.gatherCast = null;
        if (node && node.respawn <= 0) {
          node.respawn = 18;
          if (node.kind === 'ore') {
            const qty = 1 + (Math.random() < 0.4 ? 1 : 0);
            this.addBagItem('copper_ore', 'Quặng Đồng', '🪨', 'uncommon', 'material', 'Nguyên liệu rèn cường hóa trang bị', qty);
            this.spawnDebrisBurst(node.x, node.z, 5, ['#f59e0b', '#94a3b8'], 'shard', 0);
            this.spawnDamage(node.x, node.z - 0.6, `+${qty} Quặng Đồng`, '#fbbf24', false);
          } else if (node.kind === 'wood') {
            const qty = 1 + (Math.random() < 0.4 ? 1 : 0);
            this.addBagItem('forest_wood', 'Gỗ Rừng Cổ', '🪵', 'common', 'material', 'Nguyên liệu rèn & chế tác', qty);
            this.spawnDebrisBurst(node.x, node.z, 5, ['#92400e', '#d97706'], 'shard', 0);
            this.spawnDamage(node.x, node.z - 0.6, `+${qty} Gỗ Rừng`, '#fcd34d', false);
          } else {
            this.addBagItem('spirit_mushroom', 'Nấm Linh Chi', '🍄', 'rare', 'material', 'Thảo dược quý · Bán 450 Zeni', 1);
            this.spawnDebrisBurst(node.x, node.z, 5, ['#f43f5e', '#fde047'], 'leaf', 0);
            this.spawnDamage(node.x, node.z - 0.6, '+1 Nấm Linh Chi', '#fda4af', true);
          }
          // Nhiệm vụ phụ thu thập: đào Quặng Đồng / hái Nấm
          if (node.kind === 'ore' || node.kind === 'mushroom') this.advanceQuest('q_side_gather', 1);
          this.state.zeni += 350;
          this.sound.pickup();
          this.onStateChange();
        }
      }
    }
    if (this.fishCelebrateTimer > 0) {
      this.fishCelebrateTimer = Math.max(0, this.fishCelebrateTimer - dt);
    }
    if (this.fishingState) {
      const mvF = this.keys.has('KeyA') || this.keys.has('KeyD') || this.keys.has('KeyW') || this.keys.has('KeyS');
      if (mvF || this.state.flying) {
        this.fishingState = null;
      } else {
        this.fishingState.timer -= dt;
        if (this.fishingState.timer <= 0) {
          if (this.fishingState.phase === 'waiting') {
            this.fishingState.phase = 'bite';
            this.fishingState.timer = 1.65;
            this.sound.pickup();
          } else {
            this.fishingState = null;
            this.spawnDamage(this.playerX, this.playerZ - 0.8, 'Cá chạy mất rồi!', '#94a3b8', false);
          }
        }
      }
    }
    for (let i = this.lootBags.length - 1; i >= 0; i--) {
      this.lootBags[i].life -= dt;
      if (this.lootBags[i].life <= 0) {
        if (this.activeLootBagId === this.lootBags[i].id) this.activeLootBagId = null;
        this.lootBags.splice(i, 1);
      }
    }
    if (this.activeLootBagId) {
      const ab = this.lootBags.find((b) => b.id === this.activeLootBagId);
      if (!ab || Math.hypot(this.playerX - ab.x, this.playerZ - ab.z) > 6.5) {
        this.activeLootBagId = null;
      }
    }
    if (this.flyTakeoffTimer > 0) {
      this.flyTakeoffTimer = Math.max(0, this.flyTakeoffTimer - dt);
    }
    if (this.flyLandTimer > 0) {
      this.flyLandTimer = Math.max(0, this.flyLandTimer - dt);
    }
    if (this.flyLaunchRing) {
      this.flyLaunchRing.life -= dt;
      if (this.flyLaunchRing.life <= 0) this.flyLaunchRing = null;
    }
    for (let i = this.guardRipples.length - 1; i >= 0; i--) {
      this.guardRipples[i].life -= dt;
      if (this.guardRipples[i].life <= 0) this.guardRipples.splice(i, 1);
    }
    // Smooth continuous flight altitude interpolation (zero height popping!)
    let targetLift = 0;
    if (this.state.flying) {
      if (this.flyTakeoffTimer > 0) {
        const elapsed = this.flyTakeoffDur - this.flyTakeoffTimer;
        if (elapsed < 0.13) {
          targetLift = 0; // Crouch anticipation
        } else if (elapsed < 0.36) {
          const u = (elapsed - 0.13) / 0.23;
          const easeOut = 1 - Math.pow(1 - u, 3);
          targetLift = 96 * easeOut; // Vút bổng lên cao trên bầu trời!
        } else {
          const u = (elapsed - 0.36) / 0.20;
          const easeInOut = u * u * (3 - 2 * u);
          targetLift = 96 - 18 * easeInOut; // Ổn định ở độ cao 78px vượt hẳn mái nhà & tán cây
        }
      } else {
        const isMv = this.keys.has('KeyA') || this.keys.has('ArrowLeft') ||
          this.keys.has('KeyD') || this.keys.has('ArrowRight') ||
          this.keys.has('KeyW') || this.keys.has('ArrowUp') ||
          this.keys.has('KeyS') || this.keys.has('ArrowDown');
        targetLift = 78 + Math.sin(this.animTime * (isMv ? 6.0 : 3.6)) * (isMv ? 2.6 : 4.2);
      }
      this.flyLiftCur += (targetLift - this.flyLiftCur) * Math.min(1, dt * (this.ridingNimbus ? 8.5 : 16));
      if (this.ridingNimbus) {
        const mvX = (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) - (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0);
        const mvZ = (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0) - (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0);
        const wantLean = mvX * 0.085;
        this.nimLeanCur += (wantLean - this.nimLeanCur) * Math.min(1, dt * 8);
        if (mvX !== 0 || mvZ !== 0) {
          this.nimSparkTimer -= dt;
          if (this.nimSparkTimer <= 0) {
            this.nimSparkTimer = 0.055;
            this.debris.push({
              x: this.playerX - mvX * 0.65 + (Math.random() - 0.5) * 0.35,
              z: this.playerZ - mvZ * 0.35 + (Math.random() - 0.5) * 0.2,
              vx: -mvX * 1.2 + (Math.random() - 0.5) * 0.6,
              vz: -mvZ * 0.6 + (Math.random() - 0.5) * 0.4,
              y: 0.72 + Math.random() * 0.22,
              vy: 0.15,
              size: 2.8 + Math.random() * 2.0,
              rot: Math.random() * 6,
              color: Math.random() < 0.45 ? '#fef08a' : '#facc15',
              life: 0.32,
              maxLife: 0.32,
              kind: 'smoke',
            });
          }
        }
      } else {
        this.nimLeanCur *= Math.max(0, 1 - dt * 10);
      }
    } else if (this.flyLandTimer > 0) {
      const u = this.flyLandTimer / this.flyLandDur;
      targetLift = 78 * (u * u);
      this.flyLiftCur += (targetLift - this.flyLiftCur) * Math.min(1, dt * 14);
      this.nimLeanCur *= Math.max(0, 1 - dt * 12);
    } else {
      this.flyLiftCur = 0;
      this.nimLeanCur = 0;
    }

    this.fpsAccum += dt;
    this.fpsFrames++;
    if (this.fpsAccum >= 0.4) {
      this.currentFps = Math.round(this.fpsFrames / this.fpsAccum);
      this.fpsAccum = 0;
      this.fpsFrames = 0;
    }

    this.updatePlayer(dt);
    // Nội tại Mabư Jin khi hợp thể: tự hồi 2% HP tối đa mỗi giây
    const fusedPerk = this.getFusionPerk();
    if (fusedPerk && fusedPerk.regenHpPctPerSec > 0 && !this.playerDead && this.state.hp > 0) {
      this.state.hp = Math.min(this.state.maxHp, this.state.hp + (this.state.maxHp * fusedPerk.regenHpPctPerSec * dt) / 100);
    }
    this.updateSkillStatus(dt);
    this.checkQuestClaimUnlocks();
    this.updateRemotePlayers(dt);
    this.updateDisciple(dt);
    this.updateMobs(dt);
    this.updateProjectiles(dt);
    this.updatePropsAndDebris(dt);
    this.updateDragonBalls();
    if (this.activeBeam) {
      const ab = this.activeBeam;
      ab.timer += dt;
      if (ab.timer >= ab.chargeDur && ab.timer < ab.chargeDur + ab.fireDur) {
        if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 3.2);
        ab.dmgTick -= dt;
        if (ab.dmgTick <= 0) {
          ab.dmgTick = 0.17;
          this.sound.kiBlast();
          // Damage every mob along the beam corridor
          for (const m of this.mobs) {
            if (m.hp <= 0) continue;
            const rx = m.x - this.playerX;
            const rz = m.z - this.playerZ;
            const along = rx * ab.dx + rz * ab.dz;
            const perp = Math.abs(-rx * ab.dz + rz * ab.dx);
            if (along >= -0.6 && along <= ab.rangeUnits && perp <= (m.isBoss ? 2.4 : 1.7)) {
              this.damageMob(m, ab.dmg, Math.random() < 0.25, ab.color);
            }
          }
          // Ignite, crack & topple trees, tusks, and mushrooms along the beam corridor!
          this.damagePropsInBeam(ab.dx, ab.dz, ab.rangeUnits, ab.halfH > 16 ? 2.1 : 1.4, 58);
        }
        // Carve a sunken scorched earth trench directly underneath the advancing Kamehameha wave!
        const fireT = ab.timer - ab.chargeDur;
        const launchFrac = Math.min(1, fireT / 0.12);
        const launchEase = 1 - Math.pow(1 - launchFrac, 2.2);
        const maxTrenchLen = Math.max(2, ab.rangeUnits - 1.2);
        if (ab.trenchIdx === undefined) {
          const isPurple = ab.color === '#d946ef';
          const trench = {
            x0: this.playerX + ab.dx * 1.15,
            z0: this.playerZ + ab.dz * 1.15,
            dx: ab.dx,
            dz: ab.dz,
            len: 0.4,
            maxLen: maxTrenchLen,
            halfW: isPurple ? 0.58 : 0.92,
            life: 14.0,
            maxLife: 14.0,
            heat: 1.0,
            isPurple,
            seed: Math.random() * 1000,
          };
          this.beamTrenches.push(trench);
          if (this.beamTrenches.length > 6) this.beamTrenches.shift();
          ab.trenchIdx = this.beamTrenches.indexOf(trench);
          // Kick up small 16-bit rock & earth clods popping out along both sides of the gouged trench!
          const px = -ab.dz;
          const pz = ab.dx;
          for (let k = 0; k < 10; k++) {
            const frac = 0.08 + (k / 10) * 0.88;
            const side = k % 2 === 0 ? 1 : -1;
            const rx = trench.x0 + ab.dx * (maxTrenchLen * frac) + px * side * 0.4;
            const rz = trench.z0 + ab.dz * (maxTrenchLen * frac) + pz * side * 0.4;
            this.debris.push({
              x: rx,
              z: rz,
              y: 0.15,
              vx: px * side * (2.4 + Math.random() * 2.6) + ab.dx * 1.4,
              vz: pz * side * (1.8 + Math.random() * 2.0) + ab.dz * 1.0,
              vy: 3.2 + Math.random() * 2.8,
              size: 7 + Math.random() * 5,
              color: '#57534e',
              life: 0.85,
              maxLife: 0.85,
              kind: 'shard',
              rockVariant: k % 6,
              rot: Math.random() * 3,
              rotSpd: side * (2.5 + Math.random() * 3.0),
            });
          }
        }
        const activeTrench = ab.trenchIdx !== undefined ? this.beamTrenches[ab.trenchIdx] : undefined;
        if (activeTrench) {
          activeTrench.len = Math.max(activeTrench.len, maxTrenchLen * launchEase);
          activeTrench.heat = 1.0;
        }
      }
      if (ab.timer >= ab.chargeDur + ab.fireDur + ab.fadeDur) {
        this.kameRecover = { timer: 0, dur: 0.22, dx: ab.dx, dz: ab.dz };
        this.activeBeam = null;
      }
    } else if (this.kameRecover) {
      this.kameRecover.timer += dt;
      if (this.kameRecover.timer >= this.kameRecover.dur) {
        this.kameRecover = null;
      }
    }
    for (let i = this.beamTrenches.length - 1; i >= 0; i--) {
      const tr = this.beamTrenches[i];
      tr.life -= dt;
      if (tr.heat > 0) tr.heat = Math.max(0, tr.heat - dt * 0.42);
      if (tr.life <= 0) this.beamTrenches.splice(i, 1);
    }
    for (let i = this.hitBursts.length - 1; i >= 0; i--) {
      this.hitBursts[i].life -= dt;
      if (this.hitBursts[i].life <= 0) this.hitBursts.splice(i, 1);
    }
    for (let i = this.mobSlashes.length - 1; i >= 0; i--) {
      this.mobSlashes[i].life -= dt;
      if (this.mobSlashes[i].life <= 0) this.mobSlashes.splice(i, 1);
    }
    for (let i = this.playerImpacts.length - 1; i >= 0; i--) {
      this.playerImpacts[i].life -= dt;
      if (this.playerImpacts[i].life <= 0) this.playerImpacts.splice(i, 1);
    }

    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 22);
    this.camX += (this.playerX - this.camX) * 0.14;
    this.camZ += (this.playerZ - 2.2 - this.camZ) * 0.14;

    this.render();
    this.pushHudProjections(dt);
  };

  private respawnPlayer() {
    this.playerDead = false;
    this.deathTimer = 0;
    this.playerHurtTimer = 0;
    this.playerX = 0.8;
    this.playerZ = 56.2;
    this.state.flying = false;
    this.ridingNimbus = false;
    this.state.hp = this.state.maxHp;
    this.state.ki = this.state.maxKi;
    this.sound.pickup();
    this.hitBursts.push({ x: this.playerX, z: this.playerZ, life: 0.45, maxLife: 0.45, ramp: KI_RAMPS.auraGold, seed: Math.random() * 100 });
    this.onNotify('Đã hồi sinh tại Bờ Biển Đảo Kame (Nhà Quy Lão)!', 'Hệ thống');
    this.onStateChange();
  }

  private updatePlayer(dt: number) {
    if (this.attackCd > 0) this.attackCd -= dt;
    if (this.meleeSlashTimer > 0) this.meleeSlashTimer -= dt;
    if (this.autoFarmAttackCd > 0) this.autoFarmAttackCd -= dt;
    if (this.playerHurtTimer > 0) this.playerHurtTimer = Math.max(0, this.playerHurtTimer - dt);

    if (this.playerDead) {
      this.deathTimer += dt;
      this.dashTimer = 0;
      this.knockbackVx = 0;
      this.knockbackVz = 0;
      this.state.guarding = false;
      this.state.charging = false;
      if (this.deathTimer >= 4.0) this.respawnPlayer();
      return;
    }

    // Smooth exponential knockback slide (zero instant teleport!)
    if (Math.abs(this.knockbackVx) > 0.05 || Math.abs(this.knockbackVz) > 0.05) {
      this.playerX += this.knockbackVx * dt;
      this.playerZ += this.knockbackVz * dt;
      const damp = Math.pow(0.002, dt);
      this.knockbackVx *= damp;
      this.knockbackVz *= damp;
    }

    // Tick dramatic transformation sequence (charge -> burst flash -> banner)
    if (this.transformSeq) {
      const seq = this.transformSeq;
      seq.timer += dt;
      if (!seq.applied) {
        // Rising pebbles & escalating rumble during power-up charge
        const prog = Math.min(1, seq.timer / seq.chargeDur);
        for (const pb of seq.pebbles) {
          pb.h += pb.spd * (0.55 + prog * 1.35) * dt;
          pb.ang += (0.45 + prog * 1.0) * dt;
          pb.rot += pb.rotSpd * dt;
        }
        if (this.state.settings.cameraEffects) {
          this.screenShake = Math.max(this.screenShake, 1.5 + prog * 4.5);
        }
        if (seq.timer >= seq.chargeDur) {
          seq.applied = true;
          this.transformForm = seq.targetForm;
          this.state.transformed = true;
          this.sound.transform();
          if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 11);
          const def = TRANSFORM_DEFS[seq.targetForm];
          this.onNotify(`Bùng nổ ${def.label}! ${def.viDesc}`);
          // Blast floating 16-bit rock & earth clods outward radially!
          for (const pb of seq.pebbles) {
            this.debris.push({
              x: this.playerX + Math.cos(pb.ang) * pb.dist,
              z: this.playerZ + Math.sin(pb.ang) * pb.dist * 0.5,
              y: pb.h,
              vx: Math.cos(pb.ang) * (5.2 + Math.random() * 4.0),
              vz: Math.sin(pb.ang) * (3.0 + Math.random() * 2.2),
              vy: 3.4 + Math.random() * 2.8,
              size: pb.size,
              color: pb.color,
              life: 1.05,
              maxLife: 1.05,
              kind: 'shard',
              rockVariant: pb.variant,
              rot: pb.rot,
              rotSpd: pb.rotSpd * 3.2,
            });
          }
          this.onStateChange();
        }
      } else if (seq.timer >= seq.chargeDur + seq.bannerDur) {
        this.transformSeq = null;
      }
    }

    // Tick blazing aura trail puffs left behind when running transformed
    for (let i = this.auraTrails.length - 1; i >= 0; i--) {
      this.auraTrails[i].life -= dt;
      if (this.auraTrails[i].life <= 0) this.auraTrails.splice(i, 1);
    }

    const guarding = this.keys.has('KeyQ') && !this.state.activePanel;
    const transformingNow = Boolean(this.transformSeq && !this.transformSeq.applied);
    const castingBeam = Boolean(this.activeBeam) || transformingNow;
    this.state.guarding = guarding && !castingBeam;
    this.state.charging = false;

    if (castingBeam) {
      // Root character firmly in place while charging & firing Kamehameha / Death Beam
      this.dashTimer = 0;
    }

    // Ki hồi thụ động + % Hồi Ki từ trang bị (Rađa / set...)
    const gearRegen = this.getGearBonus();
    if (this.state.ki < this.state.maxKi) {
      this.state.ki = Math.min(this.state.maxKi, this.state.ki + 8 * (1 + gearRegen.kiRegenPct / 100) * dt);
    }
    // % Hồi HP thụ động từ trang bị (Quần / set Pikkoro...): mỗi 1% = 0.05% HP tối đa mỗi giây
    if (gearRegen.hpRegenPct > 0 && !this.playerDead && this.state.hp > 0 && this.state.hp < this.state.maxHp) {
      this.state.hp = Math.min(this.state.maxHp, this.state.hp + this.state.maxHp * (gearRegen.hpRegenPct / 100) * 0.05 * dt);
    }

    let ix = 0;
    let iz = 0;
    if (!this.state.activePanel && !castingBeam && this.regenTimer <= 0) {
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iz -= 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iz += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
    }

    if (this.state.autoFarm && ix === 0 && iz === 0 && !castingBeam && this.regenTimer <= 0) {
      const target = this.getNearestMob(this.state.autoFarmRadius);
      if (target) {
        const dx = target.x - this.playerX;
        const dz = target.z - this.playerZ;
        const d = Math.hypot(dx, dz);
        if (d > 4.2) {
          ix = dx / d;
          iz = dz / d;
        } else if (this.autoFarmAttackCd <= 0) {
          if (this.state.ki >= 24 && Math.random() < 0.45) this.castProjectile('Đạn Ki', '#38bdf8', 14, 1.15, 0.45, 24, 'orb');
          else this.meleeAttack();
          this.autoFarmAttackCd = 0.55;
        }
      }
    }

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      this.playerX += this.dashDx * 26 * dt;
      this.playerZ += this.dashDz * 26 * dt;
    } else if (ix !== 0 || iz !== 0) {
      const len = Math.hypot(ix, iz);
      this.moveDirX = ix / len;
      this.moveDirZ = iz / len;
      const formSpeedMult = this.transformForm !== 'none' ? TRANSFORM_DEFS[this.transformForm].speedMult : 1.0;
      const spd = (this.ridingNimbus ? 17.8 : this.state.flying ? 14.5 : 9.8) * formSpeedMult * this.getFriezaGoldenSpeedMult();
      this.playerX += this.moveDirX * spd * dt;
      this.playerZ += this.moveDirZ * spd * dt;
      this.playerYaw = Math.atan2(this.moveDirX, this.moveDirZ);
      this.facingDir = getDir8FromVector(this.moveDirX, this.moveDirZ);
      // No continuous heavy flame trail when running (aura only erupts during transformation & Ki charging!)
      // Spawn subtle sandy footstep dust puffs when walking on the dirt road OR golden Kame beach sand!
      if (!this.state.flying && ((Math.abs(this.playerX) < 5.2 && this.playerZ > 2.5) || this.playerZ >= 36.5)) {
        this.stepDustTimer -= dt;
        if (this.stepDustTimer <= 0) {
          this.stepDustTimer = 0.16;
          this.debris.push({
            x: this.playerX - this.moveDirX * 0.35 + (Math.random() - 0.5) * 0.3,
            z: this.playerZ - this.moveDirZ * 0.25,
            y: 0.08,
            vx: -this.moveDirX * 0.9 + (Math.random() - 0.5) * 0.7,
            vz: -this.moveDirZ * 0.5 + (Math.random() - 0.5) * 0.5,
            vy: 0.9 + Math.random() * 0.6,
            size: 3.5,
            color: Math.random() < 0.5 ? '#e6c88a' : '#c9a468',
            life: 0.42,
            maxLife: 0.42,
            kind: 'smoke',
          });
        }
      }
    }

    if (this.aimingSkill) {
      const dir = this.computeAimDir();
      this.aimingSkill.dx = dir.dx;
      this.aimingSkill.dz = dir.dz;
      this.moveDirX = dir.dx;
      this.moveDirZ = dir.dz;
      this.facingDir = getDir8FromVector(dir.dx, dir.dz);
    }

    // Skip ground obstacle collisions while flying so Goku & Cân Đẩu Vân soar freely over trees, palms & Kame House!
    if (!this.state.flying) {
      this.resolvePlayerCollisions();
    }
    this.playerX = Math.max(-32, Math.min(32, this.playerX));
    const minZ = Math.abs(this.playerX) < 1.35 ? -2.3 : -1.7;
    // Seamless Open World South Coast: walk right up to the shoreline (z=63.2), or fly out over the ocean (z=74)!
    const shoreZ = 63.2 + Math.sin(this.playerX * 0.22) * 1.15;
    const maxZ = this.state.flying ? 74 : shoreZ;
    this.playerZ = Math.max(minZ, Math.min(maxZ, this.playerZ));

    // Seamless Open-World Zone Detection (Hang Rồng <-> Bờ Biển Đảo Kame) with smooth region banner!
    if (this.zoneBanner) {
      this.zoneBanner.timer += dt;
      if (this.zoneBanner.timer >= this.zoneBanner.dur) this.zoneBanner = null;
    }
    if (this.playerZ >= 38.5 && this.activeRegion !== 'kame-beach') {
      this.activeRegion = 'kame-beach';
      this.state.zoneName = 'BỜ BIỂN ĐẢO KAME';
      this.state.zoneSubtitle = 'Nhà Quy Lão · Bãi Cát Vàng';
      this.zoneBanner = { title: 'BỜ BIỂN ĐẢO KAME', sub: 'Nhà Quy Lão · Vùng Biển Phía Nam', timer: 0, dur: 2.6 };
      this.onStateChange();
    } else if (this.playerZ <= 35.5 && this.activeRegion !== 'hang-rong') {
      this.activeRegion = 'hang-rong';
      this.state.zoneName = 'HANG RỒNG';
      this.state.zoneSubtitle = 'Cửa Bí Cảnh · Đồng Cỏ';
      this.zoneBanner = { title: 'HANG RỒNG', sub: 'Cửa Bí Cảnh · Đồng Cỏ', timer: 0, dur: 2.4 };
      this.onStateChange();
    }

    this.autoSaveTimer += dt;
    if (this.autoSaveTimer > 0.5) {
      this.autoSaveTimer = 0;
      this.onStateChange();
    }
  }

  private resolvePlayerCollisions() {
    const pr = 0.65;
    const pushCircle = (cx: number, cz: number, r: number) => {
      const dx = this.playerX - cx;
      const dz = this.playerZ - cz;
      const minD = pr + r;
      const d2 = dx * dx + dz * dz;
      if (d2 < minD * minD) {
        const d = Math.sqrt(d2);
        if (d > 0.0001) {
          this.playerX = cx + (dx / d) * minD;
          this.playerZ = cz + (dz / d) * minD;
        } else {
          this.playerZ = cz + minD;
        }
      }
    };

    // 2 passes for smooth sliding around tight corners
    for (let pass = 0; pass < 2; pass++) {
      // Hang Rồng stone mountain flanks (leave center doorway |x| < 1.35 open)
      pushCircle(-4.6, -1.6, 2.35);
      pushCircle(4.6, -1.6, 2.35);
      pushCircle(-2.5, -2.0, 1.05);
      pushCircle(2.5, -2.0, 1.05);

      // Solid tree trunks (only while intact; cut/fallen trees can be walked over!)
      for (const t of this.trees) {
        if (t.state === 'intact') pushCircle(t.x, t.z, 0.72 * t.scale);
      }

      // Giant Dragon Bone Tusks & boulder bases along the road
      for (const tk of this.tusks) {
        if (!tk.broken) pushCircle(tk.x, tk.z, 1.05);
      }

      // Mushroom & mossy boulder clusters
      for (const ms of this.mushrooms) {
        if (!ms.destroyed) pushCircle(ms.x, ms.z, 0.72);
      }

      // Kame Beach landmarks: Kame House cottage + Coconut Palm trunks + Beach Umbrella rock clusters
      pushCircle(7.5, 49.0, 3.6);
      pushCircle(5.2, 49.5, 2.3);
      pushCircle(9.8, 49.5, 2.3);
      for (const pm of this.kamePalms) {
        pushCircle(pm.x, pm.z, 0.68 * pm.scale);
      }
      for (const bp of this.kameBeachProps) {
        pushCircle(bp.x, bp.z, 1.05 * bp.scale);
      }
    }
  }

  private updateDisciple(dt: number) {
    if (this.discipleAttackCd > 0) this.discipleAttackCd -= dt;
    if (this.discipleAttackAnim > 0) this.discipleAttackAnim -= dt;
    this.discipleAnimTime += dt;
    const d = this.getActiveDisciple();
    if (this.state.fused || this.state.discipleMode === 'home' || !d || !d.unlocked) {
      this.discipleMoving = false;
      this.state.discipleHungry = false;
      return;
    }
    d.maxStamina = d.maxStamina ?? 100;
    if (typeof d.stamina !== 'number') d.stamina = d.maxStamina;
    let gx = this.playerX - 2.6;
    let gz = this.playerZ + 1.0;

    const staminaPct = d.stamina / Math.max(1, d.maxStamina);
    const hungry = staminaPct < 0.15;
    const target = this.state.discipleMode === 'attack' ? this.getNearestMob(16) : this.state.discipleMode === 'protect' ? this.getNearestMob(8) : null;
    if (target) {
      const dx = target.x - this.discipleX;
      const dz = target.z - this.discipleZ;
      const dDist = Math.hypot(dx, dz);
      const sk0 = d.skills?.find((s) => s && s.slot === 0) ?? d.skills?.[0] ?? null;
      const sk1 = d.skills?.find((s) => s && s.slot === 1) ?? null;
      const canUseKi = Boolean(sk1 && this.state.discipleKi >= (sk1.kiCost ?? 18));
      const desiredRange = canUseKi ? 6.5 : 2.1;

      if (dDist > desiredRange) {
        gx = target.x - (dx / Math.max(0.01, dDist)) * (canUseKi ? 5.2 : 1.65);
        gz = target.z - (dz / Math.max(0.01, dDist)) * (canUseKi ? 5.2 : 1.65);
      } else {
        gx = this.discipleX;
        gz = this.discipleZ;
      }

      if (this.discipleAttackCd <= 0 && !hungry) {
        const dst = this.computeDiscipleStats(d);
        const speedMult = Math.max(0.5, dst.attackSpeedMult || 1);
        const drainMult = dst.staminaDrainMult ?? 1;
        if (canUseKi && sk1 && dDist > 3.0 && dDist < 12) {
          // Ô chiêu 2 (chỉ bắn chưởng Ki khi đã mở khóa mốc 150 triệu!)
          const kiCost = sk1.kiCost ?? 18;
          this.discipleAttackCd = Math.max(1.8, (sk1.cooldown ?? 1.5) + 0.8) / speedMult;
          this.discipleAttackAnim = 0.5;
          this.state.discipleKi = Math.max(0, this.state.discipleKi - kiCost);
          d.stamina = Math.max(0, d.stamina - 6 * drainMult);
          this.discipleFace = dx >= 0 ? 'right' : 'left';
          const len = Math.max(0.1, dDist);
          const isDisk = /đĩa|kienzan|saucer/i.test(sk1.name || '');
          const isBeam = /kame|masenko|beam|laser/i.test(sk1.name || '');
          const isCrit = Math.random() * 100 < dst.critPct;
          this.projectiles.push({
            x: this.discipleX,
            z: this.discipleZ,
            vx: (dx / len) * 20,
            vz: (dz / len) * 20,
            life: 1.4,
            dmg: Math.max(20, Math.round(dst.kiAtk * 1.65 * (isCrit ? 1.6 : 1))),
            fromDisciple: true,
            radius: 0.65,
            color: isCrit ? '#fde047' : sk1.color || '#38bdf8',
            kind: isDisk ? 'disk' : isBeam ? 'beam' : 'orb',
          });
          if (isCrit) this.spawnDamage(this.discipleX, this.discipleZ - 1.3, 'CHÍ MẠNG!', '#fde047', true);
        } else if (dDist <= 2.6) {
          // Ô chiêu 1: đánh cận chiến trực tiếp (chưa mở Ô chiêu 2 thì chỉ đánh cận chiến, không bắn Kienzan)
          const meleeKi = sk0?.kiCost ?? 4;
          this.discipleAttackCd = Math.max(0.85, (sk0?.cooldown ?? 0.45) + 0.55) / speedMult;
          this.discipleAttackAnim = 0.4;
          if (this.state.discipleKi >= meleeKi) this.state.discipleKi -= meleeKi;
          d.stamina = Math.max(0, d.stamina - 4 * drainMult);
          this.discipleFace = dx >= 0 ? 'right' : 'left';
          const isCrit = Math.random() * 100 < dst.critPct;
          const dmg = Math.max(10, Math.round(dst.atk * 1.15 * (isCrit ? 1.6 : 1)));
          this.damageMob(target, dmg, isCrit, isCrit ? '#fde047' : sk0?.color || '#fbbf24');
          if (isCrit) this.spawnDamage(this.discipleX, this.discipleZ - 1.3, 'CHÍ MẠNG!', '#fde047', true);
        }
      }
    }
    // Hồi thể lực & KI chậm khi không tung đòn
    if (this.discipleAttackCd < 2.2) d.stamina = Math.min(d.maxStamina, d.stamina + 1.5 * dt);
    this.state.discipleKi = Math.min(this.state.discipleMaxKi, this.state.discipleKi + 1.5 * dt);
    this.state.discipleStamina = d.stamina;
    this.state.discipleHungry = d.stamina / Math.max(1, d.maxStamina) < 0.15;

    const vx = gx - this.discipleX;
    const vz = gz - this.discipleZ;
    const dist = Math.hypot(vx, vz);
    if (dist > 0.25) {
      this.discipleX += (vx / dist) * Math.min(dist, 8.8 * dt);
      this.discipleZ += (vz / dist) * Math.min(dist, 8.8 * dt);
      this.discipleMoving = true;
      if (Math.abs(vx) > Math.abs(vz) * 1.25) this.discipleFace = vx < 0 ? 'left' : 'right';
      else this.discipleFace = vz < 0 ? 'up' : 'down';
    } else {
      this.discipleMoving = false;
      if (this.playerZ > this.discipleZ + 0.4) this.discipleFace = 'down';
    }
  }

  private updateMobs(dt: number) {
    const velLerp = 1 - Math.exp(-10 * dt);
    const kbDecay = Math.exp(-10.5 * dt);
    for (const m of this.mobs) {
      if (m.hp <= 0) {
        if (m.deathAnimTimer > 0) {
          m.deathAnimTimer = Math.max(0, m.deathAnimTimer - dt);
          // Smooth tumble slide during collapse
          if (Math.hypot(m.kbVx, m.kbVz) > 0.05) {
            m.x += m.kbVx * dt;
            m.z += m.kbVz * dt;
            m.kbVx *= kbDecay;
            m.kbVz *= kbDecay;
          }
        }
        m.respawnTimer -= dt;
        if (m.respawnTimer <= 0) {
          m.hp = m.maxHp;
          m.x = m.homeX;
          m.z = m.homeZ;
          m.vx = 0;
          m.vz = 0;
          m.kbVx = 0;
          m.kbVz = 0;
          m.animSpeed = 0;
          m.walkPhase = 0;
          m.deathAnimTimer = 0;
          m.stunTimer = 0;
        }
        continue;
      }
      if (m.hitFlash > 0) m.hitFlash = Math.max(0, m.hitFlash - dt);
      if (m.attackAnimTimer > 0) m.attackAnimTimer = Math.max(0, m.attackAnimTimer - dt);

      // Bị Trói (skill Trói): đứng im hoàn toàn, không di chuyển, không tấn công
      if (m.stunTimer > 0) {
        m.stunTimer = Math.max(0, m.stunTimer - dt);
        m.vx = 0;
        m.vz = 0;
        m.kbVx = 0;
        m.kbVz = 0;
        m.animSpeed = 0;
        m.moving = false;
        m.attackAnimTimer = 0;
        m.walkPhase = Math.floor(m.walkPhase);
        continue;
      }

      // Apply smooth knockback damping
      if (Math.hypot(m.kbVx, m.kbVz) > 0.04) {
        m.x += m.kbVx * dt;
        m.z += m.kbVz * dt;
        m.kbVx *= kbDecay;
        m.kbVz *= kbDecay;
      } else {
        m.kbVx = 0;
        m.kbVz = 0;
      }

      const dx = this.playerX - m.x;
      const dz = this.playerZ - m.z;
      const d = Math.hypot(dx, dz);
      let targetVx = 0;
      let targetVz = 0;

      if (m.attackAnimTimer > 0.08) {
        // Planted while swinging/lunging (visual lunge handled smoothly in drawMob)
        if (Math.abs(dx) > 0.08) m.facingX = dx > 0 ? 1 : -1;
      } else if (d < 10.5 && d > 2.05) {
        targetVx = (dx / d) * m.speed;
        targetVz = (dz / d) * m.speed;
        if (Math.abs(dx) > 0.12) m.facingX = dx > 0 ? 1 : -1;
      } else if (d <= 2.25) {
        if (Math.abs(dx) > 0.12) m.facingX = dx > 0 ? 1 : -1;
      } else {
        // Natural patrol cycle: gentle walk -> calm idle breathing pause -> turn & walk back
        const cycle = (this.animTime + m.patrolPhase) % 7.2;
        if (cycle < 2.2) {
          targetVx = 1.05;
        } else if (cycle >= 3.6 && cycle < 5.8) {
          targetVx = -1.05;
        }
        // Gently pull back toward homeZ if drifted
        const hz = m.homeZ - m.z;
        if (Math.abs(hz) > 0.35) targetVz = Math.sign(hz) * Math.min(1.1, Math.abs(hz));
        if (Math.abs(targetVx) > 0.2) m.facingX = targetVx > 0 ? 1 : -1;
      }

      m.vx += (targetVx - m.vx) * velLerp;
      m.vz += (targetVz - m.vz) * velLerp;
      m.x += m.vx * dt;
      m.z += m.vz * dt;

      const actualSpd = Math.hypot(m.vx, m.vz);
      m.animSpeed += (actualSpd - m.animSpeed) * velLerp;
      m.moving = m.animSpeed > 0.22;
      if (m.moving) {
        // Walk cycle advances smoothly in sync with actual ground speed!
        m.walkPhase += Math.max(0.9, m.animSpeed * 2.15) * dt;
      } else {
        // Gently settle back to idle stance
        m.walkPhase = Math.floor(m.walkPhase);
      }

      m.attackCd -= dt;
      if (d < 2.25 && m.attackCd <= 0 && !this.state.flying && !this.playerDead) {
        m.attackCd = m.isBoss ? 1.8 : 2.3;
        m.attackAnimDur = 0.52;
        m.attackAnimTimer = 0.52;
        // Quái tân thủ Bờ Biển Kame đánh nhẹ hơn (8–10 dmg)
        const raw = m.isBoss ? 48 : m.id.startsWith('mob_kame_') ? 8 + Math.floor(Math.random() * 3) : 18;
        // Trang bị NRO: % Giảm sát thương nhận (Áo / Quần / set Pikkoro)
        const gearDr = Math.min(80, this.getGearBonus().drPct);
        const dmg = Math.max(1, Math.round((this.state.guarding ? Math.round(raw * 0.25) : raw) * (1 - gearDr / 100)));
        // Khiên năng lượng: miễn nhiễm 100% sát thương từ quái/Boss, hiển thị 'MIỄN NHIỄM!'
        if (this.energyShieldTimer > 0) {
          this.spawnDamage(this.playerX, this.playerZ, 'MIỄN NHIỄM!', '#38bdf8', false);
          this.hitBursts.push({ x: this.playerX, z: this.playerZ, life: 0.26, maxLife: 0.26, ramp: KI_RAMPS.auraBlue, seed: Math.random() * 100 });
          this.onNotify('Khiên năng lượng phản đòn quái! (MIỄN NHIỄM)', 'Hệ thống');
          continue;
        }
        this.state.hp = Math.max(0, this.state.hp - dmg);
        this.playerHurtDir = m.x >= this.playerX ? 1 : -1;
        this.spawnDamage(this.playerX, this.playerZ, this.state.guarding ? `ĐỠ -${dmg}` : `-${dmg}`, this.state.guarding ? '#38bdf8' : '#f87171', false);

        // Spawn PixelFX mob claw slash + player hit/guard impact!
        const aLen = Math.max(0.1, d);
        const adx = dx / aLen;
        const adz = dz / aLen;
        this.mobSlashes.push({
          x: m.x + adx * 0.85,
          z: m.z + adz * 0.85,
          dx: adx,
          dz: adz,
          life: 0.24,
          maxLife: 0.24,
          ramp: m.isBoss ? KI_RAMPS.deathBeam : m.spriteKind === 'saibaman' ? KI_RAMPS.auraGreen : KI_RAMPS.clawRed,
          scale: m.isBoss ? 1.45 : 1.0,
        });
        this.playerImpacts.push({
          x: this.playerX - adx * 0.25,
          z: this.playerZ - adz * 0.2,
          life: 0.26,
          maxLife: 0.26,
          guarded: this.state.guarding,
          seed: Math.random() * 1000,
        });
        if (this.state.hp <= 0) {
          this.playerDead = true;
          this.deathTimer = 0;
          this.activeBeam = null;
          this.aimingSkill = null;
          this.dashTimer = 0;
          this.state.flying = false;
          this.spawnDebrisBurst(this.playerX, this.playerZ, 8, ['#e6c88a', '#cbd5e1'], 'smoke', -this.playerHurtDir);
          if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 7);
          this.onNotify('Bạn đã bị hạ gục! Tự động hồi sinh sau 4 giây (hoặc bấm Space).', 'Hệ thống');
          this.onStateChange();
        } else if (this.state.guarding) {
          // Reactive Ki Guard Ripple shockwave expanding toward the attacker!
          this.guardRipples.push({ life: 0.34, maxLife: 0.34, dx: -adx, dz: -adz });
          this.spawnDebrisBurst(this.playerX, this.playerZ, 3, ['#bae6fd', '#e2e8f0'], 'smoke', adx);
          if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 1.4);
        } else {
          this.playerHurtDur = m.isBoss ? 0.36 : 0.28;
          this.playerHurtTimer = this.playerHurtDur;
          // Smooth knockback impulse away from the attacking mob + skid dust puffs behind heels!
          const kbLen = Math.max(0.1, d);
          const kbSpd = m.isBoss ? 7.5 : 4.8;
          this.knockbackVx = (dx / kbLen) * kbSpd;
          this.knockbackVz = (dz / kbLen) * kbSpd;
          this.spawnDebrisBurst(this.playerX, this.playerZ, 4, ['#d6b888', '#cbd5e1'], 'smoke', dx / kbLen);
          if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 2.2);
        }
      }
    }
  }

  private updateProjectiles(dt: number) {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.life -= dt;
      p.x += p.vx * dt;
      p.z += p.vz * dt;
      let hit = false;
      for (const m of this.mobs) {
        if (m.hp <= 0) continue;
        if (p.piercedIds && p.piercedIds.includes(m.id)) continue;
        if (Math.hypot(m.x - p.x, m.z - p.z) < p.radius + (m.isBoss ? 1.6 : 0.9)) {
          if (p.vfx === 'hypnosis') {
            m.hypnosisTimer = 5.0;
            m.stunTimer = Math.max(m.stunTimer, 5.0);
            m.vx = 0;
            m.vz = 0;
            m.kbVx = 0;
            m.kbVz = 0;
            m.moving = false;
            m.animSpeed = 0;
            m.attackAnimTimer = 0;
            m.attackCd = Math.max(m.attackCd, 1.0);
            this.targetedMobId = m.id;
            this.earthHypnosisFx = { x: m.x, z: m.z, timer: 0, dur: 0.9, hit: true };
            this.spawnDamage(m.x, m.z - 1.1, 'THÔI MIÊN · 5s!', '#c084fc', true);
            this.hitBursts.push({ x: m.x, z: m.z, life: 0.45, maxLife: 0.45, ramp: KI_RAMPS.auraPurple, seed: Math.random() * 100 });
            this.sound.pickup();
            this.onNotify(`Thôi Miên! ${m.name} bất động hoàn toàn trong 5.0s!`);
            this.onStateChange();
          } else {
            const forceCrit = p.forceCrit || (!p.fromDisciple && Math.random() < 0.22 + this.getGearBonus().critPct / 100 + (this.getFusionPerk()?.critPct ?? 0) / 100);
            this.damageMob(m, p.dmg, forceCrit, p.color);
          }
          // Đĩa Tử Thần: cắt xuyên qua nhiều mục tiêu, không dừng lại cho tới khi hết lượt xuyên
          if (p.friezaSaucer) {
            if (!p.piercedIds) p.piercedIds = [];
            p.piercedIds.push(m.id);
            p.pierceLeft = (p.pierceLeft ?? 1) - 1;
            this.hitBursts.push({ x: m.x, z: m.z, life: 0.26, maxLife: 0.26, ramp: KI_RAMPS.deathBeam, seed: Math.random() * 100 });
            if (p.pierceLeft <= 0) {
              hit = true;
              break;
            }
            continue;
          }
          hit = true;
          break;
        }
      }
      // Check destructible trees, tusks & mushrooms (Kienzan disk slices right through!)
      if (!hit && !p.fromDisciple) {
        const hitProp = this.damagePropsAtPoint(
          p.x,
          p.z,
          p.radius + 0.5,
          p.kind === 'disk' ? 110 : 52,
          p.vx,
          p.kind !== 'disk'
        );
        if (hitProp && p.kind !== 'disk') hit = true;
      }
      if (hit || p.life <= 0) {
        if (hit && (p.vfx === 'atomic' || p.vfx === 'cadic' || p.vfx === 'masenko' || p.vfx === 'kame')) {
          const kind =
            p.vfx === 'cadic' ? 'cadic_impact' :
            p.vfx === 'masenko' ? 'masenko_impact' :
            p.vfx === 'kame' ? 'kame_impact' : 'atomic_impact';
          this.atomicImpacts.push({
            x: p.x,
            z: p.z,
            yOff: p.yOff ?? 42,
            timer: 0,
            dur: p.vfx === 'cadic' ? 0.38 : 0.48,
            kind,
          });
          if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, p.vfx === 'cadic' ? 4.5 : 7);
        }
        // Stamp charred ground scorch mark on Ki Blast / Kienzan detonation!
        if (hit && !p.fromDisciple) {
          this.scorchMarks.push({
            x: p.x,
            z: p.z,
            r: p.kind === 'disk' ? 1.45 : 0.95,
            life: 10,
            maxLife: 10,
          });
          if (this.scorchMarks.length > 24) this.scorchMarks.shift();
          this.spawnDebrisBurst(p.x, p.z, 3, ['#d6b888', '#94a3b8'], 'smoke', 0);
        }
        this.projectiles.splice(i, 1);
      }
    }
  }

  private spawnDebrisBurst(
    wx: number,
    wz: number,
    count: number,
    colors: string[],
    kind: DebrisParticle['kind'] = 'shard',
    dirX = 0
  ) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (kind === 'smoke' ? 0.8 : 2.2) + Math.random() * (kind === 'smoke' ? 1.4 : 4.2);
      this.debris.push({
        x: wx + (Math.random() - 0.5) * 0.6,
        z: wz + (Math.random() - 0.5) * 0.4,
        y: 0.4 + Math.random() * 1.4,
        vx: Math.cos(ang) * spd + dirX * 1.6,
        vz: Math.sin(ang) * spd * 0.6,
        vy: kind === 'smoke' ? 2.0 + Math.random() * 1.5 : 3.2 + Math.random() * 4.0,
        size: kind === 'smoke' ? 6 + Math.random() * 5 : 3 + Math.random() * 3,
        color: colors[i % colors.length],
        life: kind === 'smoke' ? 0.9 + Math.random() * 0.5 : 0.65 + Math.random() * 0.55,
        maxLife: 1.2,
        kind,
      });
    }
  }

  private addScorch(wx: number, wz: number, r = 1.4) {
    this.scorchMarks.push({ x: wx, z: wz, r, life: 14, maxLife: 14 });
    if (this.scorchMarks.length > 28) this.scorchMarks.shift();
  }

  private damagePropsAtPoint(
    wx: number,
    wz: number,
    rad: number,
    dmg: number,
    dirX: number,
    ignite: boolean
  ): boolean {
    let hitAny = false;
    for (const t of this.trees) {
      if (t.state !== 'intact') continue;
      if (Math.hypot(t.x - wx, t.z - wz) < rad + 1.05 * t.scale) {
        hitAny = true;
        t.hp -= dmg;
        t.hitShake = 0.34;
        if (ignite) t.burnTimer = Math.max(t.burnTimer, 4.5);
        this.spawnDebrisBurst(t.x, t.z, 9, ['#4ade80', '#84cc16', '#78350f', '#f97316'], 'leaf', Math.sign(dirX));
        if (t.hp <= 0) {
          t.state = 'falling';
          t.fallProgress = 0;
          t.fallDir = dirX >= 0 ? 1 : -1;
          t.respawnTimer = 22;
          this.addScorch(t.x, t.z, 1.8 * t.scale);
          this.spawnDebrisBurst(t.x, t.z, 12, ['#78350f', '#92400e', '#4ade80', '#fb923c'], 'shard', t.fallDir);
          this.spawnDebrisBurst(t.x, t.z, 6, ['#475569', '#64748b'], 'smoke', 0);
          // Award Gỗ Rừng Cổ directly when felling any real tree!
          const woodQty = 1 + (Math.random() < 0.45 ? 1 : 0);
          this.addBagItem('forest_wood', 'Gỗ Rừng Cổ', '🪵', 'common', 'material', 'Nguyên liệu rèn & chế tác', woodQty);
          this.state.zeni += 350;
          this.advanceQuest('q_side_gather', 1);
          this.spawnDamage(t.x, t.z - 1.2, `+${woodQty} Gỗ Rừng Cổ`, '#fcd34d', false);
          this.sound.pickup();
          this.onStateChange();
          if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 4.5);
        }
      }
    }
    for (const tk of this.tusks) {
      if (tk.broken) continue;
      if (Math.hypot(tk.x - wx, tk.z - wz) < rad + 1.2) {
        hitAny = true;
        tk.hp -= dmg;
        tk.hitShake = 0.28;
        if (ignite) tk.burnTimer = Math.max(tk.burnTimer, 3.5);
        this.spawnDebrisBurst(tk.x, tk.z, 7, ['#fef3c7', '#d6d3d1', '#78716c'], 'shard', Math.sign(dirX));
        if (tk.hp <= 0) {
          tk.broken = true;
          tk.respawnTimer = 24;
          this.addScorch(tk.x, tk.z, 1.7);
          this.spawnDebrisBurst(tk.x, tk.z, 14, ['#fef3c7', '#e7e5e4', '#57534e'], 'shard', Math.sign(dirX));
          this.spawnDebrisBurst(tk.x, tk.z, 6, ['#64748b', '#94a3b8'], 'smoke', 0);
          if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 5);
        }
      }
    }
    for (const ms of this.mushrooms) {
      if (ms.destroyed) continue;
      if (Math.hypot(ms.x - wx, ms.z - wz) < rad + 0.9) {
        hitAny = true;
        ms.hp -= dmg;
        if (ms.hp <= 0) {
          ms.destroyed = true;
          ms.respawnTimer = 18;
          this.addScorch(ms.x, ms.z, 1.15);
          this.spawnDebrisBurst(ms.x, ms.z, 10, ['#ef4444', '#fef3c7', '#65a30d', '#78716c'], 'shard', Math.sign(dirX));
        }
      }
    }
    return hitAny;
  }

  private damagePropsInBeam(dx: number, dz: number, range: number, halfW: number, dmg: number) {
    const inBeam = (px: number, pz: number, pad: number) => {
      const rx = px - this.playerX;
      const rz = pz - this.playerZ;
      const along = rx * dx + rz * dz;
      const perp = Math.abs(-rx * dz + rz * dx);
      return along >= 0 && along <= range && perp <= halfW + pad;
    };
    for (const t of this.trees) {
      if (t.state === 'intact' && inBeam(t.x, t.z, 1.1 * t.scale)) {
        this.damagePropsAtPoint(t.x, t.z, 0.4, dmg, dx, true);
      }
    }
    for (const tk of this.tusks) {
      if (!tk.broken && inBeam(tk.x, tk.z, 1.1)) {
        this.damagePropsAtPoint(tk.x, tk.z, 0.4, dmg, dx, true);
      }
    }
    for (const ms of this.mushrooms) {
      if (!ms.destroyed && inBeam(ms.x, ms.z, 0.9)) {
        this.damagePropsAtPoint(ms.x, ms.z, 0.4, dmg, dx, true);
      }
    }
  }

  private updatePropsAndDebris(dt: number) {
    for (const t of this.trees) {
      if (t.hitShake > 0) t.hitShake = Math.max(0, t.hitShake - dt);
      if (t.burnTimer > 0) {
        t.burnTimer = Math.max(0, t.burnTimer - dt);
        if (Math.random() < dt * 7) {
          this.spawnDebrisBurst(t.x, t.z, 1, ['#334155', '#475569'], 'smoke', 0);
        }
        if (Math.random() < dt * 9) {
          this.spawnDebrisBurst(t.x, t.z, 1, ['#f97316', '#facc15'], 'ember', 0);
        }
      }
      if (t.state === 'falling') {
        t.fallProgress += dt * 1.55;
        if (t.fallProgress >= 1) {
          t.fallProgress = 1;
          t.state = 'stump';
          t.burnTimer = Math.max(t.burnTimer, 7.5);
          this.spawnDebrisBurst(t.x + t.fallDir * 2.8, t.z, 14, ['#4ade80', '#84cc16', '#f97316', '#a16207'], 'leaf', t.fallDir);
          this.spawnDebrisBurst(t.x + t.fallDir * 2.2, t.z, 6, ['#475569', '#64748b'], 'smoke', 0);
          if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, 3.5);
        }
      } else if (t.state === 'stump') {
        t.respawnTimer -= dt;
        if (t.respawnTimer <= 0) {
          t.state = 'intact';
          t.hp = t.maxHp;
          t.burnTimer = 0;
          t.fallProgress = 0;
          this.spawnDebrisBurst(t.x, t.z, 6, ['#4ade80', '#bbf7d0'], 'leaf', 0);
        }
      }
    }
    for (const tk of this.tusks) {
      if (tk.hitShake > 0) tk.hitShake = Math.max(0, tk.hitShake - dt);
      if (tk.burnTimer > 0) tk.burnTimer = Math.max(0, tk.burnTimer - dt);
      if (tk.broken) {
        tk.respawnTimer -= dt;
        if (tk.respawnTimer <= 0) {
          tk.broken = false;
          tk.hp = tk.maxHp;
          tk.burnTimer = 0;
        }
      }
    }
    for (const ms of this.mushrooms) {
      if (ms.destroyed) {
        ms.respawnTimer -= dt;
        if (ms.respawnTimer <= 0) {
          ms.destroyed = false;
          ms.hp = 40;
        }
      }
    }
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.life -= dt;
      d.x += d.vx * dt;
      d.z += d.vz * dt;
      if (d.kind === 'smoke' || d.kind === 'ember') {
        d.y += d.vy * dt;
        d.vx *= 0.96;
      } else {
        d.y += d.vy * dt;
        d.vy -= (d.kind === 'leaf' ? 4.5 : 14.5) * dt;
        if (d.y < 0) {
          d.y = 0;
          d.vy = Math.abs(d.vy) * 0.25;
          d.vx *= 0.65;
          d.vz *= 0.65;
        }
      }
      if (d.life <= 0) this.debris.splice(i, 1);
    }
    for (let i = this.scorchMarks.length - 1; i >= 0; i--) {
      this.scorchMarks[i].life -= dt;
      if (this.scorchMarks[i].life <= 0) this.scorchMarks.splice(i, 1);
    }
  }

  private updateDragonBalls() {
    for (const b of this.state.dragonBalls) {
      if (b.collected || Math.hypot(b.x, b.z) > 45) continue;
      if (Math.hypot(b.x - this.playerX, b.z - this.playerZ) < 2.0) {
        b.collected = true;
        this.sound.pickup();
        this.onNotify(`Đã nhặt Ngọc Rồng Sao Đen ${b.star} sao (${b.name})!`, 'Thế giới');
        const q = this.state.quests.find((x) => x.id === 'q_db');
        if (q && !q.done) { q.progress = 1; q.done = true; }
        // Cốt truyện Ch.7 (nhặt 3 viên) & Ch.12 (gom đủ 7 viên) — chỉ tiến khi đã mở khóa
        this.advanceQuest('q_story_7', 1);
        this.advanceQuest('q_story_12', 1);
        this.onStateChange();
      }
    }
  }

  private render() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;
    const pal = THEMES[this.currentTheme] || THEMES['hang-rong'];
    const mapAssets = getMapAssets();

    // Resize & clear PixelFX dual buffers at the start of render so cave braziers + burning trees share pfxFront!
    this.pfxBack.resize(w, h);
    this.pfxFront.resize(w, h);
    this.pfxBack.clear();
    this.pfxFront.clear();

    // Helper: crisp tiled 16-bit texture fill aligned to world camera (supports animated tile strips)
    const tileWorldRect = (
      img: HTMLImageElement,
      rx: number,
      ry: number,
      rw: number,
      rh: number,
      tilePx: number,
      fallback: string,
      srcX = 0,
      srcW = 0
    ) => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(rx, ry, rw, rh);
      ctx.clip();
      if (img.complete && img.naturalWidth > 0) {
        ctx.imageSmoothingEnabled = false;
        const ox = Math.floor(((w / 2 - this.camX * this.pxPerUnit) % tilePx + tilePx) % tilePx) - tilePx;
        const oy = Math.floor(((h / 2 - this.camZ * this.pxPerUnit) % tilePx + tilePx) % tilePx) - tilePx;
        const startX = ox + Math.floor((rx - ox) / tilePx) * tilePx;
        const startY = oy + Math.floor((ry - oy) / tilePx) * tilePx;
        const sw = srcW > 0 ? srcW : img.naturalWidth;
        const sh = img.naturalHeight;
        for (let y = startY; y < ry + rh + tilePx; y += tilePx) {
          for (let x = startX; x < rx + rw + tilePx; x += tilePx) {
            ctx.drawImage(img, srcX, 0, sw, sh, Math.floor(x), Math.floor(y), Math.ceil(tilePx) + 1, Math.ceil(tilePx) + 1);
          }
        }
      } else {
        ctx.fillStyle = fallback;
        ctx.fillRect(rx, ry, rw, rh);
      }
      ctx.restore();
    };

    const groundTilePx = Math.max(96, Math.round(this.pxPerUnit * 6.5));

    // 1. Clean, restful seamless 16-bit meadow grass (steady ground lets Goku, trees & VFX pop!)
    tileWorldRect(mapAssets.grass, 0, 0, w, h, groundTilePx, pal.grass1);
    // Subtle theme tint for alternate teleport zones so every zone feels distinct
    if (this.currentTheme !== 'hang-rong') {
      ctx.fillStyle =
        this.currentTheme === 'kame' ? 'rgba(234, 179, 8, 0.28)' :
        this.currentTheme === 'namek' ? 'rgba(13, 148, 136, 0.34)' :
        this.currentTheme === 'desert' ? 'rgba(180, 83, 9, 0.36)' :
        'rgba(30, 41, 59, 0.26)';
      ctx.fillRect(0, 0, w, h);
    }

    // 2. Organic wavy Dirt Road leading up to Hang Rồng (blends naturally into meadow, zero ruler-straight edges!)
    const roadTop = this.worldToScreen(-5.2, -3);
    const roadW = 10.4 * this.pxPerUnit;
    const roadH = 44 * this.pxPerUnit;
    const sPx = this.pxPerUnit / 26;
    const roadSegs = 26;
    const buildWavyRoadPath = (expandPx: number) => {
      ctx.beginPath();
      // Left edge going down with organic natural dirt-path undulation
      for (let i = 0; i <= roadSegs; i++) {
        const wz = -3 + (44 * i) / roadSegs;
        const wob = (Math.sin(wz * 0.42) * 0.38 + Math.cos(wz * 0.95) * 0.18) * this.pxPerUnit;
        const sp = this.worldToScreen(-5.2, wz);
        const rx = sp.x + wob - expandPx;
        if (i === 0) ctx.moveTo(rx, sp.y);
        else ctx.lineTo(rx, sp.y);
      }
      // Right edge going back up
      for (let i = roadSegs; i >= 0; i--) {
        const wz = -3 + (44 * i) / roadSegs;
        const wob = (Math.cos(wz * 0.37 + 1.2) * 0.38 + Math.sin(wz * 0.88) * 0.18) * this.pxPerUnit;
        const sp = this.worldToScreen(5.2, wz);
        const rx = sp.x + wob + expandPx;
        ctx.lineTo(rx, sp.y);
      }
      ctx.closePath();
    };

    // Soft feathered dirt-to-grass edge using the actual dirt texture (zero dark border ribbon!)
    ctx.save();
    ctx.globalAlpha = 0.42;
    buildWavyRoadPath(6 * sPx);
    ctx.clip();
    tileWorldRect(mapAssets.dirt, roadTop.x - 40, roadTop.y, roadW + 80, roadH, groundTilePx, pal.road);
    ctx.restore();

    ctx.save();
    buildWavyRoadPath(0);
    ctx.clip();
    tileWorldRect(mapAssets.dirt, roadTop.x - 32, roadTop.y, roadW + 64, roadH, groundTilePx, pal.road);
    ctx.restore();

    // 2b. SEAMLESS OPEN WORLD SOUTH COAST: Bờ Biển Đảo Kame (Golden Sand z >= 36.5 -> Tropical Ocean z >= 64)!
    const sandTopScreen = this.worldToScreen(0, 34);
    if (sandTopScreen.y < h + 120) {
      const coastSegs = 28;
      const buildCoastPoly = (baseZ: number, amp: number, freq: number, expandPx: number) => {
        ctx.beginPath();
        for (let i = 0; i <= coastSegs; i++) {
          const wx = -44 + (88 * i) / coastSegs;
          const wz = baseZ + Math.sin(wx * freq) * amp + Math.cos(wx * freq * 1.9 + 0.7) * (amp * 0.4);
          const sp = this.worldToScreen(wx, wz);
          if (i === 0) ctx.moveTo(sp.x, sp.y - expandPx);
          else ctx.lineTo(sp.x, sp.y - expandPx);
        }
        ctx.lineTo(w + 80, h + 160);
        ctx.lineTo(-80, h + 160);
        ctx.closePath();
      };

      // Soft feathered grass-to-sand transition (zero hard seam!)
      ctx.save();
      ctx.globalAlpha = 0.45;
      buildCoastPoly(36.8, 1.35, 0.24, 14 * sPx);
      ctx.clip();
      tileWorldRect(mapAssets.sand, 0, Math.max(0, sandTopScreen.y - 60), w, h + 120, groundTilePx, '#e7c98b');
      ctx.restore();

      ctx.save();
      buildCoastPoly(37.4, 1.35, 0.24, 0);
      ctx.clip();
      tileWorldRect(mapAssets.sand, 0, Math.max(0, sandTopScreen.y - 40), w, h + 120, groundTilePx, '#e7c98b');
      ctx.restore();

      // Natural Tropical Ocean (z >= 64) with multi-layer flowing water, depth tint, organic scalloped foam & sunlit sparkles!
      const oceanTopScreen = this.worldToScreen(0, 61);
      if (oceanTopScreen.y < h + 100) {
        const tW = this.animTime;
        // Asymmetric realistic wave swash (pushes up smoothly, lingers, then gently recedes)
        const swash1 = Math.sin(tW * 1.55) * 0.42 + Math.sin(tW * 3.1 - 0.8) * 0.10;
        const swash2 = Math.sin(tW * 1.55 - 2.1) * 0.36;

        // 1) Wet darkened sand band that lingers softly behind receding waves
        ctx.save();
        ctx.globalAlpha = 0.26;
        buildCoastPoly(63.15 + Math.min(swash1, 0) * 0.35, 1.15, 0.22, 16 * sPx);
        ctx.fillStyle = '#8b6839';
        ctx.fill();
        ctx.globalAlpha = 0.16;
        buildCoastPoly(62.85, 1.15, 0.22, 8 * sPx);
        ctx.fillStyle = '#a67f48';
        ctx.fill();
        ctx.restore();

        // 2) Multi-layer flowing turquoise ocean (2 counter-drifting layers + shallow-to-deep depth gradient!)
        ctx.save();
        buildCoastPoly(64.0 + swash1, 1.15, 0.22, 0);
        ctx.clip();
        const oceanImg = mapAssets.ocean;
        if (oceanImg.complete && oceanImg.naturalWidth > 0) {
          ctx.imageSmoothingEnabled = false;
          // Base flowing current layer
          const driftX1 = (tW * 11) % groundTilePx;
          const driftY1 = Math.sin(tW * 1.15) * 7 + (tW * 3.5) % groundTilePx;
          const ox1 = Math.floor(((w / 2 - this.camX * this.pxPerUnit + driftX1) % groundTilePx + groundTilePx) % groundTilePx) - groundTilePx;
          const oy1 = Math.floor(((h / 2 - this.camZ * this.pxPerUnit + driftY1) % groundTilePx + groundTilePx) % groundTilePx) - groundTilePx;
          for (let y = oy1; y < h + groundTilePx; y += groundTilePx) {
            for (let x = ox1; x < w + groundTilePx; x += groundTilePx) {
              ctx.drawImage(oceanImg, x, y, groundTilePx + 1, groundTilePx + 1);
            }
          }
          // Second counter-drifting translucent water ripple layer for organic flowing motion!
          ctx.globalAlpha = 0.32;
          const driftX2 = (-tW * 8.5 + groundTilePx * 0.5) % groundTilePx;
          const driftY2 = (Math.cos(tW * 1.4) * 5 - tW * 5.0) % groundTilePx;
          const ox2 = Math.floor(((w / 2 - this.camX * this.pxPerUnit + driftX2) % groundTilePx + groundTilePx) % groundTilePx) - groundTilePx;
          const oy2 = Math.floor(((h / 2 - this.camZ * this.pxPerUnit + driftY2) % groundTilePx + groundTilePx) % groundTilePx) - groundTilePx;
          for (let y = oy2; y < h + groundTilePx; y += groundTilePx) {
            for (let x = ox2; x < w + groundTilePx; x += groundTilePx) {
              ctx.drawImage(oceanImg, x, y, groundTilePx + 1, groundTilePx + 1);
            }
          }
          ctx.globalAlpha = 1;
        } else {
          ctx.fillStyle = '#14b8a6';
          ctx.fillRect(0, Math.max(0, oceanTopScreen.y - 40), w, h + 120);
        }

        // Shallow crystal-cyan shore glow -> deep ocean gradient
        const shoreMidY = this.worldToScreen(0, 64.0 + swash1).y;
        const depthGrad = ctx.createLinearGradient(0, shoreMidY - 12 * sPx, 0, shoreMidY + 220 * sPx);
        depthGrad.addColorStop(0, 'rgba(165, 243, 252, 0.36)');
        depthGrad.addColorStop(0.18, 'rgba(56, 189, 248, 0.14)');
        depthGrad.addColorStop(0.65, 'rgba(14, 116, 144, 0.08)');
        depthGrad.addColorStop(1, 'rgba(7, 56, 92, 0.34)');
        ctx.fillStyle = depthGrad;
        ctx.fillRect(0, Math.max(0, oceanTopScreen.y - 40), w, h + 140);

        // Twinkling sunlit water sparkles across the ocean
        ctx.fillStyle = '#f0fdfa';
        for (let i = 0; i < 26; i++) {
          const sxW = -30 + ((i * 17.3) % 60);
          const szW = 65.8 + ((i * 3.7) % 10.5);
          const gl = Math.sin(tW * 2.8 + i * 2.3);
          if (gl < 0.45) continue;
          const sp = this.worldToScreen(sxW + Math.sin(tW * 0.7 + i) * 0.4, szW);
          if (sp.x < -10 || sp.x > w + 10 || sp.y < -10 || sp.y > h + 10) continue;
          ctx.globalAlpha = (gl - 0.45) * 1.4;
          const gw = (3 + (i % 3) * 2) * sPx;
          ctx.fillRect(Math.round(sp.x - gw / 2), Math.round(sp.y), Math.round(gw), Math.max(1.5, Math.round(1.8 * sPx)));
        }

        // Rolling inner translucent wave ribbons (smooth continuous sine ribbons, ZERO dashes!)
        for (let rw = 0; rw < 2; rw++) {
          const phase = (tW * 0.38 + rw * 0.5) % 1;
          const wzBase = 64.4 + (1 - phase) * 3.2;
          ctx.globalAlpha = Math.sin(phase * Math.PI) * 0.34;
          ctx.strokeStyle = '#e0f2fe';
          ctx.lineWidth = Math.max(1.5, (2.2 + phase * 1.5) * sPx);
          ctx.beginPath();
          for (let i = 0; i <= coastSegs; i++) {
            const wx = -44 + (88 * i) / coastSegs;
            const wz = wzBase + Math.sin(wx * 0.22) * 1.15 + Math.cos(wx * 0.418 + 0.7) * 0.46 + Math.sin(wx * 0.9 + tW * 1.6) * 0.14;
            const sp = this.worldToScreen(wx, wz);
            if (i === 0) ctx.moveTo(sp.x, sp.y);
            else ctx.lineTo(sp.x, sp.y);
          }
          ctx.stroke();
        }
        ctx.restore();

        // 3) Organic bubbly scalloped sea-foam edge along the waterline (100% natural, NO dashed rectangles!)
        ctx.save();
        const foamStep = 0.52;
        for (let wx = -36; wx <= 36; wx += foamStep) {
          const baseZ = 64.0 + swash1 + Math.sin(wx * 0.22) * 1.15 + Math.cos(wx * 0.418 + 0.7) * 0.46;
          const sp = this.worldToScreen(wx, baseZ);
          if (sp.x < -30 || sp.x > w + 30 || sp.y < -30 || sp.y > h + 30) continue;
          const puff = Math.max(0.25, 0.75 + Math.sin(wx * 2.9 + tW * 2.2) * 0.28 + Math.cos(wx * 5.3 - tW * 1.4) * 0.18);
          // Soft translucent cyan-white outer wash
          ctx.fillStyle = 'rgba(207, 250, 254, 0.46)';
          ctx.beginPath();
          ctx.ellipse(sp.x, sp.y + 1.5 * sPx, 10.5 * sPx * puff, 4.4 * sPx * puff, 0, 0, Math.PI * 2);
          ctx.fill();
          // Bright creamy sea-foam crest
          ctx.fillStyle = 'rgba(248, 253, 255, 0.78)';
          ctx.beginPath();
          ctx.ellipse(sp.x + Math.sin(wx * 4) * 2 * sPx, sp.y - 0.5 * sPx, 7.2 * sPx * puff, 2.5 * sPx * puff, 0, 0, Math.PI * 2);
          ctx.fill();
          // Delicate receding lace foam dots slightly behind the wave
          if (Math.sin(wx * 6.7 + tW) > 0.2) {
            const sp2 = this.worldToScreen(wx + 0.2, baseZ + 0.42 + swash2 * 0.25);
            ctx.fillStyle = 'rgba(224, 242, 254, 0.42)';
            ctx.fillRect(Math.round(sp2.x), Math.round(sp2.y), Math.max(2, Math.round(4 * sPx)), Math.max(1.5, Math.round(1.8 * sPx)));
          }
        }
        ctx.restore();
      }
    }

    // 3. Organic irregular Mossy Cobblestone Courtyard in front of Hang Rồng (soft feathered texture blend!)
    const courtTop = this.worldToScreen(-8.2, -3.5);
    const courtW = 16.4 * this.pxPerUnit;
    const courtH = 8.4 * this.pxPerUnit;
    const buildCourtyardPath = (expandPx: number) => {
      const center = this.worldToScreen(0, 0.8);
      const rx = 7.8 * this.pxPerUnit + expandPx;
      const ry = 4.2 * this.pxPerUnit + expandPx * 0.7;
      ctx.beginPath();
      const steps = 32;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const n = 1 + Math.sin(a * 5 + 0.6) * 0.055 + Math.cos(a * 9) * 0.03;
        const px = center.x + Math.cos(a) * rx * n;
        const py = center.y + Math.sin(a) * ry * n;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    };
    ctx.save();
    ctx.globalAlpha = 0.45;
    buildCourtyardPath(6 * sPx);
    ctx.clip();
    tileWorldRect(mapAssets.cobble, courtTop.x - 32, courtTop.y - 32, courtW + 64, courtH + 64, groundTilePx, pal.roadEdge);
    ctx.restore();

    ctx.save();
    buildCourtyardPath(0);
    ctx.clip();
    tileWorldRect(mapAssets.cobble, courtTop.x - 24, courtTop.y - 24, courtW + 48, courtH + 48, groundTilePx, pal.roadEdge);
    ctx.restore();

    // 4. Steep layered rocky cliff wall backdrop across the northern boundary with wavy rocky base
    const cliffY = this.worldToScreen(0, -14).y;
    const cliffH = 12 * this.pxPerUnit;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, cliffY);
    ctx.lineTo(w, cliffY);
    const cliffSteps = 32;
    for (let i = cliffSteps; i >= 0; i--) {
      const sx = (w * i) / cliffSteps;
      const worldX = this.camX + (sx - w / 2) / this.pxPerUnit;
      const wave = (Math.sin(worldX * 0.55) * 6 + Math.cos(worldX * 1.3) * 3) * sPx;
      ctx.lineTo(sx, cliffY + cliffH + wave);
    }
    ctx.closePath();
    ctx.clip();
    tileWorldRect(mapAssets.cliff, 0, cliffY, w, cliffH + 24, Math.round(this.pxPerUnit * 6.0), pal.cliff);
    ctx.restore();

    // Crisp contact shadow along the cliff foot
    const cliffGrad = ctx.createLinearGradient(0, cliffY + cliffH - 4, 0, cliffY + cliffH + 22);
    cliffGrad.addColorStop(0, 'rgba(10, 14, 18, 0.46)');
    cliffGrad.addColorStop(1, 'rgba(10, 14, 18, 0)');
    ctx.fillStyle = cliffGrad;
    ctx.fillRect(0, cliffY + cliffH - 4, w, 26);

    // 5. Forged 16-bit Dragon-head Cave Entrance (Hang Rồng)
    this.drawDragonCave(ctx);

    // 5b. Crisp 16-bit Bayer-dithered charred scorch craters on the ground
    const scorchImg = mapAssets.scorch;
    for (const sc of this.scorchMarks) {
      const sp = this.worldToScreen(sc.x, sc.z);
      const a = Math.min(1, sc.life / 3) * 0.85;
      const sw = sc.r * 2.1 * this.pxPerUnit;
      const sh = sw * (44 / 96);
      if (scorchImg.complete && scorchImg.naturalWidth > 0) {
        ctx.save();
        ctx.globalAlpha = a;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(scorchImg, sp.x - sw / 2, sp.y - sh / 2 + 2, sw, sh);
        ctx.restore();
      }
    }
    // 5c. Vùng đất lõm 16-bit đặc nét (sd_crater.png dung nham & spirit_crater.png Quả Cầu Kênh Khi) lưu lại trên mặt đất!
    if (this.magmaCraters.length > 0) {
      const s = this.pxPerUnit / 26;
      for (const mc of this.magmaCraters) {
        const craterImg = getSkillVfxAnimImg(mc.kind === 'spirit' ? 'spirit_crater' : 'sd_crater');
        if (!craterImg.complete || craterImg.naturalWidth <= 0) continue;
        const ratio = craterImg.naturalHeight / craterImg.naturalWidth;
        const elapsed = mc.maxLife - mc.life;
        const fadeIn = mc.kind === 'spirit'
          ? Math.min(1, Math.max(0, elapsed / 0.22))
          : Math.min(1, Math.max(0, (elapsed - 0.25) / 0.35));
        const fadeOut = Math.min(1, mc.life / 2.5);
        const a = fadeIn * fadeOut;
        if (a <= 0.01) continue;
        const sp = this.worldToScreen(mc.x, mc.z);
        const cw = (mc.kind === 'spirit' ? 380 : 320) * s;
        const ch = cw * ratio;
        ctx.save();
        ctx.globalAlpha = a * 0.98;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(craterImg, sp.x - cw / 2, sp.y + 8 * s - ch / 2, cw, ch);
        ctx.restore();
      }
    }
    // 5d. Hiệu ứng dậm chân & bụi đá 16-bit khi Khỉ Đột bước đi (ape_stomp_anim.png)
    if (this.apeStomps.length > 0) {
      const stImg = getSkillVfxAnimImg('ape_stomp');
      if (stImg.complete && stImg.naturalWidth > 0) {
        const s = this.pxPerUnit / 26;
        for (const st of this.apeStomps) {
          const prog = Math.min(0.999, st.timer / Math.max(0.01, st.dur));
          const sp = this.worldToScreen(st.x, st.z);
          const sw = 156 * s;
          const sh = 104 * s;
          const a = prog > 0.7 ? Math.max(0, 1 - (prog - 0.7) / 0.3) * 0.92 : 0.92;
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          drawSmoothStripFrame(ctx, stImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, prog * 3.99, sp.x - sw / 2, sp.y + 4 * s - sh * 0.58, sw, sh, false, a);
          ctx.restore();
        }
      }
    }

    // 5c. Hand-drawn 16-bit sunken scorched earth trenches carved by Kamehameha / Death Beam!
    const trenchImg = getBeamTrenchVfx();
    const trenchReady = trenchImg.complete && trenchImg.naturalWidth > 0;
    for (const tr of this.beamTrenches) {
      const p0 = this.worldToScreen(tr.x0, tr.z0);
      const lenPx = tr.len * this.pxPerUnit;
      const fullLenPx = tr.maxLen * this.pxPerUnit;
      if (lenPx < 6) continue;
      const ang = Math.atan2(tr.dz, tr.dx);
      const fade = Math.min(1, tr.life / 3.0);
      const th = (tr.isPurple ? 78 : 112) * (this.pxPerUnit / 26);

      ctx.save();
      ctx.globalAlpha = fade * 0.94;
      ctx.translate(p0.x, p0.y);
      ctx.rotate(ang);

      if (trenchReady) {
        // Clip smoothly to current carved length so the 16-bit trench unrolls cleanly underneath the advancing beam!
        ctx.beginPath();
        ctx.rect(-8, -th * 0.6, lenPx + 24, th * 1.2);
        ctx.clip();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(trenchImg, 0, -th / 2, fullLenPx + 18, th);

        // Subtle cooling seared energy glow deep inside the carved trench floor
        if (tr.heat > 0.04) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = fade * tr.heat * 0.34;
          const grad = ctx.createLinearGradient(0, -th * 0.2, 0, th * 0.2);
          grad.addColorStop(0, 'rgba(56,189,248,0)');
          grad.addColorStop(0.5, tr.isPurple ? 'rgba(217,70,239,0.9)' : 'rgba(56,189,248,0.9)');
          grad.addColorStop(1, 'rgba(56,189,248,0)');
          ctx.fillStyle = grad;
          ctx.fillRect(10, -th * 0.16, Math.max(4, lenPx - 10), th * 0.32);
        }
      }
      ctx.restore();
    }

    // 6. Forged 8-frame Mushroom & Wildflower clusters + floating spore fireflies
    for (let mi = 0; mi < this.mushrooms.length; mi++) {
      const ms = this.mushrooms[mi];
      if (ms.destroyed) continue;
      const p = this.worldToScreen(ms.x, ms.z);
      const s = this.pxPerUnit / 26;
      const mSway = mapAssets.mushroomSway;
      const mImg = mapAssets.mushroom;
      if (mSway.complete && mSway.naturalWidth > 0) {
        const mcw = 263;
        const mch = 382;
        const mFrame = Math.floor(this.animTime * 6.5 + mi * 2.1) % 8;
        const mh = 70 * s;
        const mw = mh * (mcw / mch);
        this.drawSilhouetteShadow(ctx, mSway, mFrame * mcw, 0, mcw, mch, p.x, p.y, mw, mh, 7 * s, false, 0, 0.24);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(mSway, mFrame * mcw, 0, mcw, mch, p.x - mw / 2, p.y - mh + 7 * s, mw, mh);
        // Tiny pixel grass blades hugging rock base so it embeds naturally into meadow
        ctx.fillStyle = '#3b8c32';
        ctx.fillRect(Math.floor(p.x - 16 * s), Math.floor(p.y - 2 * s), Math.max(2, Math.round(3 * s)), Math.max(3, Math.round(5 * s)));
        ctx.fillStyle = '#65b849';
        ctx.fillRect(Math.floor(p.x + 12 * s), Math.floor(p.y - 1 * s), Math.max(2, Math.round(3 * s)), Math.max(3, Math.round(4 * s)));
        // Floating golden-lime pixel spore fireflies
        for (let fi = 0; fi < 2; fi++) {
          const ph = this.animTime * (1.3 + fi * 0.45) + mi * 2.7 + fi * 3.1;
          const fx = p.x + Math.sin(ph) * 18 * s;
          const fy = p.y - (18 + ((ph * 9) % 26)) * s;
          const fa = Math.max(0, Math.sin(ph * 2.2)) * 0.85;
          ctx.fillStyle = `rgba(253, 224, 71, ${fa.toFixed(2)})`;
          const ps = Math.max(2, Math.round(3 * s));
          ctx.fillRect(Math.floor(fx), Math.floor(fy), ps, ps);
        }
        ctx.restore();
      } else if (mImg.complete && mImg.naturalWidth > 0) {
        const mh = 68 * s;
        const mw = mh * (mImg.naturalWidth / mImg.naturalHeight);
        ctx.drawImage(mImg, p.x - mw / 2, p.y - mh + 6 * s, mw, mh);
      }
    }

    // 7. Hold-to-aim directional skillshot indicator on the ground
    if (this.aimingSkill && !this.activeBeam) {
      this.drawAimIndicator(ctx);
    }

    // Helper to draw active Kamehameha / Death Beam anchored at Goku's hands (uses hand-drawn 16-bit VFX sheets!)
    const drawActiveBeamDirect = (targetCtx: CanvasRenderingContext2D, fallbackLayer: PixelFXLayer) => {
      if (!this.activeBeam) return;
      const ab = this.activeBeam;
      const s = this.pxPerUnit / 26;
      const pp = this.worldToScreen(this.playerX, this.playerZ);
      const isCharging = ab.timer < ab.chargeDur;
      const isVertical = Math.abs(ab.dx) < 0.45;
      const isPurple = ab.color === '#d946ef';

      // Exact palm anchor: beam originates right AT Goku's open palms and shoots cleanly FORWARD!
      let handX = pp.x;
      let handY = pp.y - 42 * s;
      if (isVertical) {
        if (isCharging) {
          handX = pp.x + (ab.dz < 0 ? 18 : -18) * s;
          handY = pp.y - 39 * s;
        } else {
          handX = pp.x + (ab.dz < 0 ? 6 : 0) * s;
          handY = pp.y + (ab.dz < 0 ? -46 : -36) * s;
        }
      } else {
        const sx = ab.dx < 0 ? -1 : 1;
        handX = isCharging ? pp.x - sx * 21 * s : pp.x + sx * 25 * s;
        handY = isCharging ? pp.y - 39 * s : pp.y - 42 * s;
      }

      if (isCharging) {
        const chImg = getKameChargeVfx();
        if (chImg.complete && chImg.naturalWidth > 0) {
          const p = Math.min(1, ab.timer / Math.max(0.01, ab.chargeDur));
          const easeP = 1 - Math.pow(1 - p, 1.8);
          const fRaw = Math.min(3.0, p * 3.4);
          const f0 = Math.min(3, Math.floor(fRaw));
          const f1 = Math.min(3, f0 + 1);
          const frac = fRaw - Math.floor(fRaw);
          // Crisp anime heartbeat pulse + tight contraction snap right before firing!
          const snap = p > 0.86 ? (p - 0.86) / 0.14 : 0;
          const pulse = (0.92 + Math.sin(this.animTime * 34) * 0.08) * (1 - snap * 0.18);
          const orbSize = (40 + easeP * 44) * s * pulse * (ab.widthScale ?? 1);

          targetCtx.save();
          targetCtx.imageSmoothingEnabled = false;
          if (isPurple) targetCtx.filter = 'hue-rotate(82deg) saturate(1.3)';
          else if (ab.tintFilter) targetCtx.filter = ab.tintFilter;

          // 1) Inward-sucking Ki energy streaks pulling from around Goku into his cupped palms!
          const streakCol = isPurple ? '#f0abfc' : '#7dd3fc';
          for (let i = 0; i < 8; i++) {
            const sp = (this.animTime * 2.8 + i * 0.125) % 1;
            const ang = i * 0.785 + Math.floor(this.animTime * 2.8 + i * 0.125) * 0.45;
            const d0 = (1 - sp) * (54 + easeP * 26) * s;
            const d1 = Math.max(4 * s, d0 - (14 + sp * 8) * s);
            targetCtx.strokeStyle = sp > 0.65 ? '#ffffff' : streakCol;
            targetCtx.lineWidth = Math.max(1.5, 2.2 * s);
            targetCtx.globalAlpha = Math.sin(sp * Math.PI) * (0.45 + 0.5 * easeP);
            targetCtx.beginPath();
            targetCtx.moveTo(handX + Math.cos(ang) * d0, handY + Math.sin(ang) * d0);
            targetCtx.lineTo(handX + Math.cos(ang) * d1, handY + Math.sin(ang) * d1);
            targetCtx.stroke();
          }

          // 2) Counter-rotating & pulsing Charge Orb sprite (zero static feel!)
          targetCtx.translate(handX, handY);
          targetCtx.save();
          targetCtx.rotate(this.animTime * (1.8 + p * 3.5));
          targetCtx.globalAlpha = 0.96 * (1 - frac * 0.45);
          targetCtx.drawImage(chImg, f0 * KAME_CHARGE_CELL, 0, KAME_CHARGE_CELL, KAME_CHARGE_CELL, -orbSize / 2, -orbSize / 2, orbSize, orbSize);
          if (f1 !== f0 && frac > 0.02) {
            targetCtx.globalAlpha = 0.96 * frac;
            targetCtx.drawImage(chImg, f1 * KAME_CHARGE_CELL, 0, KAME_CHARGE_CELL, KAME_CHARGE_CELL, -orbSize / 2, -orbSize / 2, orbSize, orbSize);
          }
          targetCtx.restore();

          // 3) Counter-rotating additive inner energy flash
          targetCtx.globalCompositeOperation = 'lighter';
          targetCtx.rotate(-this.animTime * (2.6 + p * 4.0));
          targetCtx.globalAlpha = 0.38 + snap * 0.45;
          const glowSz = orbSize * (1.1 + snap * 0.28);
          targetCtx.drawImage(chImg, f0 * KAME_CHARGE_CELL, 0, KAME_CHARGE_CELL, KAME_CHARGE_CELL, -glowSz / 2, -glowSz / 2, glowSz, glowSz);
          targetCtx.restore();
          return;
        }
        fallbackLayer.drawKameCharge(handX, handY, ab.timer / ab.chargeDur, ab.ramp, this.animTime);
      } else {
        const bmImg = getKameBeamVfx();
        if (bmImg.complete && bmImg.naturalWidth > 0) {
          const fireT = ab.timer - ab.chargeDur;
          const launchFrac = Math.min(1, fireT / 0.11);
          const launchEase = 1 - Math.pow(1 - launchFrac, 2.4);
          const fading = fireT >= ab.fireDur;
          const fadeFrac = fading ? Math.max(0, 1 - (fireT - ab.fireDur) / Math.max(0.01, ab.fadeDur)) : 1;
          const totalLen = Math.max(60 * s, ab.rangeUnits * this.pxPerUnit * (0.16 + 0.84 * launchEase));
          // Dynamic breathing width + rapid launch swell + crisp taper fade at the end
          const launchSwell = fireT < 0.08 ? 1.18 - (fireT / 0.08) * 0.18 : 1.0;
          const beamH = (isPurple ? 68 : 96) * s * (ab.widthScale ?? 1) * launchSwell * (0.12 + 0.88 * fadeFrac) * (0.94 + Math.sin(this.animTime * 46) * 0.06);
          const ang = Math.atan2(ab.dz, ab.dx);
          const r0 = Math.floor(this.animTime * 18) % 4;
          const r1 = (r0 + 2) % 4;

          // 3-Piece Non-Squished Horizontal Slice of the 926x146 beam sprite:
          // [0..136] = Muzzle Blast & Rings | [136..766] = High-speed Scrolling Beam Body | [766..926] = Blazing Dome Head
          const MUZ_SRC_W = 136;
          const BODY_SRC_X = 136;
          const BODY_SRC_W = 630;
          const HEAD_SRC_X = 766;
          const HEAD_SRC_W = KAME_BEAM_W - HEAD_SRC_X; // 160

          const scaleRatio = beamH / KAME_BEAM_H;
          const muzDstW = MUZ_SRC_W * scaleRatio;
          const headDstW = HEAD_SRC_W * scaleRatio;
          const startX = -4 * s;
          const bodyStartX = startX + muzDstW * 0.80;
          const headX = Math.max(bodyStartX, startX + totalLen - headDstW * 0.88);
          const bodyLen = Math.max(0, headX - bodyStartX + 10 * s);

          targetCtx.save();
          targetCtx.imageSmoothingEnabled = false;
          if (isPurple) targetCtx.filter = 'hue-rotate(82deg) saturate(1.35)';
          else if (ab.tintFilter) targetCtx.filter = ab.tintFilter;
          targetCtx.translate(handX, handY);
          targetCtx.rotate(ang);

          // Blazing palm-core anchor glow right between Goku's open hands so the beam fuses seamlessly with his palms!
          targetCtx.save();
          targetCtx.globalCompositeOperation = 'lighter';
          const palmGlowR = (26 + Math.sin(this.animTime * 48) * 4) * s * fadeFrac;
          const pGrad = targetCtx.createRadialGradient(2 * s, 0, 2 * s, 2 * s, 0, Math.max(4, palmGlowR));
          pGrad.addColorStop(0, `rgba(255, 255, 255, ${(0.92 * fadeFrac).toFixed(2)})`);
          pGrad.addColorStop(0.45, isPurple ? `rgba(217, 70, 239, ${(0.62 * fadeFrac).toFixed(2)})` : `rgba(56, 189, 248, ${(0.65 * fadeFrac).toFixed(2)})`);
          pGrad.addColorStop(1, 'rgba(14, 165, 233, 0)');
          targetCtx.fillStyle = pGrad;
          targetCtx.beginPath();
          targetCtx.arc(2 * s, 0, Math.max(4, palmGlowR), 0, Math.PI * 2);
          targetCtx.fill();
          targetCtx.restore();

          const draw3Piece = (rowIdx: number, alpha: number, yScale: number, scrollPx: number) => {
            const dh = beamH * yScale;
            const dy = -dh / 2;
            const sy = rowIdx * KAME_BEAM_H;
            targetCtx.globalAlpha = alpha;

            // Piece 2 (behind muzzle & head): High-speed scrolling plasma body!
            if (bodyLen > 2) {
              targetCtx.save();
              targetCtx.beginPath();
              targetCtx.rect(bodyStartX, dy - 6, bodyLen, dh + 12);
              targetCtx.clip();
              const tileW = BODY_SRC_W * scaleRatio;
              const off = ((scrollPx % tileW) + tileW) % tileW;
              for (let tx = bodyStartX - tileW + off; tx < bodyStartX + bodyLen + tileW; tx += tileW - 4) {
                targetCtx.drawImage(bmImg, BODY_SRC_X, sy, BODY_SRC_W, KAME_BEAM_H, tx, dy, tileW, dh);
              }
              targetCtx.restore();
            }

            // Piece 1: Un-squished Muzzle Blast + Shockwave Rings pulsing at Goku's palms
            const muzPulse = 0.94 + Math.sin(this.animTime * 36) * 0.08;
            targetCtx.drawImage(
              bmImg,
              0,
              sy,
              MUZ_SRC_W,
              KAME_BEAM_H,
              startX,
              (-dh * muzPulse) / 2,
              muzDstW * muzPulse,
              dh * muzPulse
            );

            // Piece 3: Un-squished Blazing Dome Wave Head rocketing at the tip!
            const headPulse = 0.96 + Math.cos(this.animTime * 40) * 0.06;
            targetCtx.drawImage(
              bmImg,
              HEAD_SRC_X,
              sy,
              HEAD_SRC_W,
              KAME_BEAM_H,
              headX - 6 * s,
              (-dh * headPulse) / 2,
              headDstW * headPulse,
              dh * headPulse
            );
          };

          const baseAlpha = Math.min(1, fadeFrac * 1.25) * 0.96;
          // Scroll plasma body rapidly FORWARD from hands toward tip (1050 px/s!)
          const scrollFwd = fireT * 1050 * s;
          draw3Piece(r0, baseAlpha, 1.0, scrollFwd);

          // Additive surging energy shimmer pass scrolling even faster!
          targetCtx.globalCompositeOperation = 'lighter';
          draw3Piece(r1, Math.min(1, fadeFrac * 1.2) * 0.36, 1.12, scrollFwd * 1.45);

          // Animated pulsing elliptical shockwave rings shooting forward off Goku's wrists!
          for (let k = 0; k < 2; k++) {
            const rp = (fireT * 5.2 + k * 0.5) % 1;
            const rx = startX + (14 + rp * 82) * s;
            const ryR = beamH * (0.32 + rp * 0.34);
            const rxR = (5 + rp * 7) * s;
            targetCtx.strokeStyle = rp < 0.35 ? '#ffffff' : isPurple ? '#f0abfc' : '#7dd3fc';
            targetCtx.lineWidth = Math.max(1.5, (3.2 - rp * 2.0) * s);
            targetCtx.globalAlpha = (1 - rp) * baseAlpha * 0.85;
            targetCtx.beginPath();
            targetCtx.ellipse(rx, 0, rxR, ryR, 0, 0, Math.PI * 2);
            targetCtx.stroke();
          }

          // 10 high-speed energy sparks zipping forward along the outside of the beam!
          for (let i = 0; i < 10; i++) {
            const sp = (fireT * (2.6 + (i % 3) * 0.55) + i * 0.137) % 1;
            const sx = bodyStartX + sp * Math.max(20, totalLen - muzDstW * 0.5);
            const side = i % 2 === 0 ? 1 : -1;
            const sy = side * beamH * (0.28 + ((i * 7) % 5) * 0.07);
            const slen = (14 + (i % 4) * 8) * s;
            targetCtx.fillStyle = i % 3 === 0 ? '#ffffff' : isPurple ? '#e879f9' : '#38bdf8';
            targetCtx.globalAlpha = Math.sin(sp * Math.PI) * baseAlpha * 0.9;
            targetCtx.fillRect(Math.round(sx), Math.round(sy), Math.round(slen), Math.max(2, Math.round(2.2 * s)));
          }

          targetCtx.restore();
          return;
        }
        const fading = ab.timer >= ab.chargeDur + ab.fireDur;
        fallbackLayer.drawKameBeam(
          handX,
          handY,
          ab.dx,
          ab.dz,
          ab.rangeUnits * this.pxPerUnit,
          ab.halfH * s,
          ab.ramp,
          this.animTime,
          fading
        );
      }
    };

    // Dramatic subtle blue anime focus vignette while charging Kamehameha
    const isKameCharging = Boolean(this.activeBeam && this.activeBeam.timer < this.activeBeam.chargeDur);
    if (isKameCharging && this.activeBeam) {
      const p = Math.min(1, this.activeBeam.timer / this.activeBeam.chargeDur);
      const pp = this.worldToScreen(this.playerX, this.playerZ);
      ctx.save();
      const grad = ctx.createRadialGradient(pp.x, pp.y - 34, 48, pp.x, pp.y - 34, Math.max(w, h) * 0.65);
      grad.addColorStop(0, `rgba(14, 165, 233, ${0.12 * p})`);
      grad.addColorStop(0.55, `rgba(15, 23, 42, ${0.28 * p})`);
      grad.addColorStop(1, `rgba(2, 6, 23, ${0.46 * p})`);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // Draw firing beam IN FRONT for all side, diagonal (including up-left/up-right!), and front shots;
    // ONLY draw behind Goku when he is actually in his BACK-VIEW Kame sprite (|dx| < 0.45 && dz < 0)!
    const beamBehind = Boolean(
      this.activeBeam &&
      this.activeBeam.timer >= this.activeBeam.chargeDur &&
      Math.abs(this.activeBeam.dx) < 0.45 &&
      this.activeBeam.dz < 0
    );
    // Only show the big dramatic aura & ground cracks DURING transformation sequence (or when charging Ki with R)!
    // Once transformed, the big aura clears and Goku radiates a crisp colored rim outline around his silhouette.
    const isTransformBurstActive = Boolean(
      this.transformSeq && (!this.transformSeq.applied || this.transformSeq.timer < this.transformSeq.chargeDur + 0.55)
    );
    const activeTransformAuraForm: Exclude<TransformForm, 'none'> | null =
      isTransformBurstActive && this.transformSeq
        ? this.transformSeq.targetForm
        : this.state.charging && this.transformForm !== 'none'
        ? this.transformForm
        : null;

    // Radial ground cracks under Goku's feet ONLY during transformation power-up burst
    if (isTransformBurstActive && !this.state.flying && !this.playerDead && this.transformSeq) {
      const pp = this.worldToScreen(this.playerX, this.playerZ);
      const cs = this.pxPerUnit / 26;
      const crackScale = !this.transformSeq.applied
        ? Math.pow(Math.min(1, this.transformSeq.timer / this.transformSeq.chargeDur), 0.7)
        : Math.max(0, 1 - (this.transformSeq.timer - this.transformSeq.chargeDur) / 0.55);
      ctx.save();
      ctx.strokeStyle = `rgba(20, 14, 10, ${(0.68 * Math.min(1, crackScale * 1.4)).toFixed(2)})`;
      ctx.lineWidth = Math.max(1.5, 2 * cs);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.28;
        const len = (24 + (i % 3) * 14) * cs * crackScale;
        const x1 = pp.x + Math.cos(a) * 8 * cs;
        const y1 = pp.y + Math.sin(a) * 3.2 * cs;
        const xm = pp.x + Math.cos(a + 0.14) * (len * 0.55);
        const ym = pp.y + Math.sin(a + 0.14) * (len * 0.22);
        const x2 = pp.x + Math.cos(a - 0.08) * len;
        const y2 = pp.y + Math.sin(a - 0.08) * (len * 0.36);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(xm, ym);
        ctx.lineTo(x2, y2);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (
      this.state.charging ||
      this.state.fused ||
      beamBehind ||
      activeTransformAuraForm
    ) {
      const pp = this.worldToScreen(this.playerX, this.playerZ);
      const aScale = this.pxPerUnit / 26;
      if (activeTransformAuraForm && !isKameCharging) {
        let seqBoost = 1.0;
        let auraAlpha = 1.0;
        if (this.transformSeq && !this.transformSeq.applied) {
          const p = Math.min(1, this.transformSeq.timer / this.transformSeq.chargeDur);
          const easeOut = 1 - Math.pow(1 - p, 2.2);
          seqBoost = 0.42 + 0.78 * easeOut;
          auraAlpha = Math.min(1, easeOut * 1.35);
        } else if (this.transformSeq && this.transformSeq.applied) {
          const postT = (this.transformSeq.timer - this.transformSeq.chargeDur) / 0.55;
          const postFade = Math.max(0, 1 - postT);
          const smoothFade = postFade * postFade;
          seqBoost = 1.2 + 0.14 * (1 - postFade);
          auraAlpha = smoothFade;
        }
        const auraVfx = AURA_VFX_SHEETS[activeTransformAuraForm];
        const auraVfxImg = auraVfx ? getFormWalkImg(auraVfx.src) : null;
        if (auraVfx && auraVfxImg && auraVfxImg.complete && auraVfxImg.naturalWidth > 0 && auraAlpha > 0.02) {
          // Real hand-drawn 4-frame Dragon Ball Z pixel-art aura with smooth 60fps dual-frame cross-blend!
          // Center of the elliptical shockwave ring sits at ~91.5% of cell height -> align directly under Goku's boots!
          const fRaw = this.animTime * 11.5;
          const f0 = Math.floor(fRaw) % 4;
          const f1 = (f0 + 1) % 4;
          const frac = fRaw - Math.floor(fRaw);
          const ah = auraVfx.height * aScale * seqBoost;
          const aw = ah * (auraVfx.cw / auraVfx.ch);
          const ay = pp.y - ah + (46 / auraVfx.ch) * ah;
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.globalAlpha = auraAlpha * (1 - frac * 0.55) * 0.92;
          ctx.drawImage(auraVfxImg, f0 * auraVfx.cw, 0, auraVfx.cw, auraVfx.ch, pp.x - aw / 2, ay, aw, ah);
          ctx.globalAlpha = auraAlpha * (frac * 0.75) * 0.92;
          ctx.drawImage(auraVfxImg, f1 * auraVfx.cw, 0, auraVfx.cw, auraVfx.ch, pp.x - aw / 2, ay, aw, ah);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = auraAlpha * 0.28;
          ctx.drawImage(auraVfxImg, f0 * auraVfx.cw, 0, auraVfx.cw, auraVfx.ch, pp.x - aw / 2, ay, aw, ah);
          ctx.restore();
        } else if (seqBoost > 0.05) {
          this.pfxBack.drawTransformAura(
            pp.x,
            pp.y + 2,
            activeTransformAuraForm,
            this.animTime,
            seqBoost,
            aScale * (this.state.fused ? 1.18 : 1.0)
          );
        }
      } else if (this.state.charging && this.state.race === 'saiyan' && this.transformForm === 'none') {
        // Real 4-frame Cyan-Blue Ki Aura dedicated to holding R (Gồng Ki)!
        const cyanImg = getAuraCyanVfx();
        if (cyanImg.complete && cyanImg.naturalWidth > 0) {
          const fRaw = this.animTime * 12.5;
          const f0 = Math.floor(fRaw) % 4;
          const f1 = (f0 + 1) % 4;
          const frac = fRaw - Math.floor(fRaw);
          const ah = 176 * aScale;
          const aw = ah * (AURA_CYAN_W / AURA_CYAN_H);
          const ay = pp.y - ah + (44 / AURA_CYAN_H) * ah;
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.globalAlpha = (1 - frac * 0.5) * 0.90;
          ctx.drawImage(cyanImg, f0 * AURA_CYAN_W, 0, AURA_CYAN_W, AURA_CYAN_H, pp.x - aw / 2, ay, aw, ah);
          ctx.globalAlpha = frac * 0.72 * 0.90;
          ctx.drawImage(cyanImg, f1 * AURA_CYAN_W, 0, AURA_CYAN_W, AURA_CYAN_H, pp.x - aw / 2, ay, aw, ah);
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = 0.26;
          ctx.drawImage(cyanImg, f0 * AURA_CYAN_W, 0, AURA_CYAN_W, AURA_CYAN_H, pp.x - aw / 2, ay, aw, ah);
          ctx.restore();
        }
      } else if (this.state.charging || this.state.fused) {
        const auraRamp =
          this.state.race === 'frieza' ? KI_RAMPS.auraPurple
          : this.state.race === 'namek' ? KI_RAMPS.auraGreen
          : this.state.fused ? KI_RAMPS.auraGold : KI_RAMPS.auraBlue;
        this.pfxBack.drawAura(
          pp.x,
          pp.y + 2,
          auraRamp,
          this.animTime,
          this.state.charging ? 1.0 : 0.78,
          aScale * (this.state.fused ? 1.2 : 1.0)
        );
      }
      this.pfxBack.composite(ctx);
      if (beamBehind) drawActiveBeamDirect(ctx, this.pfxBack);
    }

    // Y-sorted render queue (trees, dragon bone tusks, Kame Beach house/palms/props, balls, mobs, disciple, player)
    const drawList: { z: number; draw: () => void }[] = [];

    // Kame House (iconic pink island cottage with custom-fitted isometric directional ground shadow!)
    drawList.push({
      z: 50.8,
      draw: () => {
        const khImg = mapAssets.kameHouse;
        if (!khImg.complete || khImg.naturalWidth === 0) return;
        const p = this.worldToScreen(7.5, 50.8);
        const s = this.pxPerUnit / 26;
        const khH = 268 * s;
        const khW = khH * (khImg.naturalWidth / khImg.naturalHeight);
        const leftX = p.x - khW / 2;
        const topY = p.y - khH + 14 * s;
        const alpha = this.getOccludedAlpha('kame_house', 7.5, 50.8, 5.2, 7.2);

        ctx.save();
        // 1) Custom isometric directional sun shadow cast from upper-left -> extending cleanly off the RIGHT wall onto the sand!
        ctx.fillStyle = 'rgba(52, 34, 16, 0.28)';
        ctx.beginPath();
        // Attached directly to the front-bottom corner -> right wall -> extending rightward across the sand!
        ctx.moveTo(leftX + khW * 0.54, topY + khH * 0.995);
        ctx.lineTo(leftX + khW * 0.82, topY + khH * 1.03);
        ctx.lineTo(leftX + khW * 1.24, topY + khH * 0.84);
        ctx.lineTo(leftX + khW * 1.18, topY + khH * 0.63);
        ctx.lineTo(leftX + khW * 0.94, topY + khH * 0.54);
        ctx.lineTo(leftX + khW * 0.95, topY + khH * 0.805);
        ctx.closePath();
        ctx.fill();

        // 2) Tight foundation ambient-occlusion contact shadow hugging the front-left wall, steps & right wall (zero air gap!)
        ctx.strokeStyle = 'rgba(42, 26, 12, 0.42)';
        ctx.lineWidth = Math.max(3, 5.5 * s);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(leftX + khW * 0.055, topY + khH * 0.768);
        ctx.lineTo(leftX + khW * 0.25, topY + khH * 0.865);
        ctx.lineTo(leftX + khW * 0.30, topY + khH * 0.935);
        ctx.lineTo(leftX + khW * 0.54, topY + khH * 0.995);
        ctx.lineTo(leftX + khW * 0.95, topY + khH * 0.805);
        ctx.stroke();

        ctx.globalAlpha = alpha;
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(khImg, leftX, topY, khW, khH);

        // Warm golden glowing windows at dusk/night/storm!
        const atmoKH = this.getAtmosphereInfo();
        const winGlow = Math.max(atmoKH.nightAmt, atmoKH.sunsetAmt * 0.55, atmoKH.storm ? 0.45 : 0);
        if (winGlow > 0.08) {
          ctx.globalCompositeOperation = 'lighter';
          const flicker = 0.92 + Math.sin(this.animTime * 4.2) * 0.08;
          // 5 cozy window pane centers on kame_house.png (dormer, 2nd floor, 1st floor left & right walls)
          const wins: [number, number, number][] = [
            [0.425, 0.385, 16],
            [0.365, 0.515, 22],
            [0.475, 0.555, 22],
            [0.625, 0.520, 22],
            [0.310, 0.720, 24],
            [0.480, 0.805, 24],
            [0.595, 0.785, 24],
            [0.690, 0.735, 24],
          ];
          for (const [wx, wy, wr] of wins) {
            const gx = leftX + khW * wx;
            const gy = topY + khH * wy;
            const gr = wr * s;
            const grad = ctx.createRadialGradient(gx, gy, gr * 0.1, gx, gy, gr);
            grad.addColorStop(0, `rgba(254, 240, 138, ${(0.82 * winGlow * flicker * alpha).toFixed(2)})`);
            grad.addColorStop(0.45, `rgba(251, 146, 60, ${(0.42 * winGlow * flicker * alpha).toFixed(2)})`);
            grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(gx, gy, gr, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      },
    });

    // Gatherable Resource Nodes (Copper Ore, Ancient Wood, Spirit Mushrooms) with golden highlight outline when nearby!
    for (const rn of this.resourceNodes) {
      if (rn.respawn > 0) continue;
      drawList.push({
        z: rn.z,
        draw: () => {
          const rp = this.worldToScreen(rn.x, rn.z);
          if (rp.x < -80 || rp.x > w + 80 || rp.y < -80 || rp.y > h + 80) return;
          const s = this.pxPerUnit / 26;
          const dist = Math.hypot(this.playerX - rn.x, this.playerZ - rn.z);
          const near = dist <= 3.8 && !this.state.flying;
          ctx.save();
          // Ground shadow
          ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
          ctx.beginPath();
          ctx.ellipse(rp.x + 2 * s, rp.y + 2 * s, 16 * s, 6.5 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          if (rn.kind === 'ore') {
            const oreImg = mapAssets.oreCopper;
            if (oreImg.complete && oreImg.naturalWidth > 0) {
              const oh = 44 * s;
              const ow = oh * (191 / 170);
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(oreImg, rp.x - ow / 2, rp.y - oh + 5 * s, ow, oh);
            }
          } else {
            // Spirit Mushroom using real swaying mushroom sprite
            const mImg = mapAssets.mushroomSway;
            if (mImg.complete && mImg.naturalWidth > 0) {
              const mf = Math.floor(this.animTime * 4 + rn.x) % 12;
              const mh = 34 * s;
              const mw = mh * (213 / 186);
              ctx.imageSmoothingEnabled = false;
              ctx.drawImage(mImg, mf * 213, 0, 213, 186, rp.x - mw / 2, rp.y - mh + 4 * s, mw, mh);
            }
          }
          ctx.filter = 'none';
          if (near) {
            const bob = Math.sin(this.animTime * 6) * 2 * s;
            const lbl = rn.kind === 'ore' ? '[G] Đào quặng' : rn.kind === 'wood' ? '[G] Chặt gỗ' : '[G] Hái nấm';
            ctx.textAlign = 'center';
            ctx.font = `800 ${Math.max(9.5, Math.round(10 * s))}px system-ui, sans-serif`;
            const pw = 96 * s;
            ctx.fillStyle = 'rgba(11, 16, 26, 0.9)';
            ctx.strokeStyle = '#f59e0b';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.roundRect(rp.x - pw / 2, rp.y - 44 * s + bob, pw, 19 * s, 3);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#fef08a';
            ctx.fillText(lbl, rp.x, rp.y - 31.5 * s + bob);
          }
          ctx.restore();
        },
      });
    }

    // Fishing Spots along Kame Beach shoreline!
    for (const fs of this.fishingSpots) {
      drawList.push({
        z: fs.z,
        draw: () => {
          const fp = this.worldToScreen(fs.x, fs.z);
          if (fp.x < -80 || fp.x > w + 80 || fp.y < -80 || fp.y > h + 80) return;
          const s = this.pxPerUnit / 26;
          const dist = Math.hypot(this.playerX - fs.x, this.playerZ - fs.z);
          const near = dist <= 4.4 && !this.state.flying && !this.fishingState;
          const rip = (((this.animTime * 0.9 + Math.abs(fs.x)) % 1) + 1) % 1;
          ctx.save();
          // Animated water fishing ripple spot
          ctx.strokeStyle = `rgba(224, 242, 254, ${((1 - rip) * 0.72).toFixed(2)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.ellipse(fp.x, fp.y + 26 * s, (8 + rip * 20) * s, (3 + rip * 7) * s, 0, 0, Math.PI * 2);
          ctx.stroke();
          // Hand-drawn 16-bit wooden seaside fishing post + rod + bucket!
          const postImg = mapAssets.fishingPost;
          if (postImg.complete && postImg.naturalWidth > 0) {
            const ph = 54 * s;
            const pw = ph * (183 / 205);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(postImg, fp.x - pw / 2, fp.y - ph + 5 * s, pw, ph);
          }
          if (near) {
            const bob = Math.sin(this.animTime * 6) * 2 * s;
            ctx.textAlign = 'center';
            ctx.font = `800 ${Math.max(9.5, Math.round(10 * s))}px system-ui, sans-serif`;
            const pw = 88 * s;
            ctx.fillStyle = 'rgba(11, 16, 26, 0.9)';
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.roundRect(fp.x - pw / 2, fp.y - 44 * s + bob, pw, 19 * s, 3);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = '#e0f2fe';
            ctx.fillText('[G] Câu cá 🎣', fp.x, fp.y - 31.5 * s + bob);
          }
          ctx.restore();
        },
      });
    }

    // Dropped Ground Loot Bags (Hộp/Túi nhặt đồ rớt từ Quái & Boss!)
    for (const lb of this.lootBags) {
      drawList.push({
        z: lb.z,
        draw: () => {
          const lp = this.worldToScreen(lb.x, lb.z);
          if (lp.x < -80 || lp.x > w + 80 || lp.y < -80 || lp.y > h + 80) return;
          const s = this.pxPerUnit / 26;
          const dist = Math.hypot(this.playerX - lb.x, this.playerZ - lb.z);
          const near = dist <= 3.8;
          const pulse = 0.75 + Math.sin(this.animTime * 6 + lb.x) * 0.25;
          ctx.save();
          // Glowing loot beacon halo
          const grad = ctx.createRadialGradient(lp.x, lp.y - 6 * s, 2, lp.x, lp.y - 6 * s, (lb.isBoss ? 26 : 18) * s);
          grad.addColorStop(0, lb.isBoss ? `rgba(253, 224, 71, ${(0.72 * pulse).toFixed(2)})` : `rgba(74, 222, 128, ${(0.55 * pulse).toFixed(2)})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(lp.x, lp.y - 6 * s, (lb.isBoss ? 26 : 18) * s, 0, Math.PI * 2);
          ctx.fill();
          // Hand-drawn 16-bit Loot Chest (Adventurer chest for mobs, Royal Dragon Chest for Boss!)
          const chImg = lb.isBoss ? mapAssets.chestBoss : mapAssets.chestMob;
          if (chImg.complete && chImg.naturalWidth > 0) {
            const chH = (lb.isBoss ? 48 : 38) * s;
            const chW = chH * (lb.isBoss ? 199 / 207 : 169 / 171);
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(chImg, lp.x - chW / 2, lp.y - chH + 5 * s, chW, chH);
          }
          if (near) {
            const bob = Math.sin(this.animTime * 7) * 2 * s;
            ctx.textAlign = 'center';
            ctx.font = `800 ${Math.max(9.5, Math.round(10 * s))}px system-ui, sans-serif`;
            const pw = 104 * s;
            ctx.fillStyle = 'rgba(11, 16, 26, 0.92)';
            ctx.strokeStyle = lb.isBoss ? '#fde047' : '#4ade80';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.roundRect(lp.x - pw / 2, lp.y - 38 * s + bob, pw, 19 * s, 3);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = lb.isBoss ? '#fde047' : '#bbf7d0';
            ctx.fillText(`[G] Nhặt (${lb.items.length})`, lp.x, lp.y - 25.5 * s + bob);
          }
          ctx.restore();
        },
      });
    }

    // NRO-style Cây Đậu Thần right beside Kame House (3 hand-drawn 16-bit growth stages!)
    drawList.push({
      z: this.senzuTreePos.z,
      draw: () => {
        const sp = this.worldToScreen(this.senzuTreePos.x, this.senzuTreePos.z);
        if (sp.x < -160 || sp.x > w + 160 || sp.y < -180 || sp.y > h + 160) return;
        const s = this.pxPerUnit / 26;
        const info = this.getSenzuTreeInfo();
        const dist = Math.hypot(this.playerX - this.senzuTreePos.x, this.playerZ - this.senzuTreePos.z);
        const near = dist <= 4.4 && !this.state.flying;

        // Pick stage dynamically: Stage 0 = empty/harvested, Stage 1 = growing beans, Stage 2 = abundant/full or Lv3+!
        const stage = info.beans === 0 ? 0 : (info.beans >= Math.ceil(info.maxBeans * 0.75) || info.level >= 3) ? 2 : 1;
        const treeImg = stage === 0 ? mapAssets.senzuTree0 : stage === 1 ? mapAssets.senzuTree1 : mapAssets.senzuTree2;
        if (!treeImg.complete || treeImg.naturalWidth === 0) return;

        const baseH = stage === 0 ? 96 : stage === 1 ? 132 : 156;
        const th = baseH * s * (1 + (info.level - 1) * 0.04);
        const tw = th * (treeImg.naturalWidth / treeImg.naturalHeight);
        const swaySkew = Math.sin(this.animTime * 1.9) * 0.022;
        const drawTop = sp.y - th + 8 * s;

        // Real directional silhouette shadow cast onto the sand!
        this.drawSilhouetteShadow(ctx, treeImg, 0, 0, treeImg.naturalWidth, treeImg.naturalHeight, sp.x, sp.y, tw, th, 8 * s, false, 0, 0.26);

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.translate(sp.x, sp.y);
        ctx.transform(1, 0, swaySkew, 1, 0, 0);
        ctx.translate(-sp.x, -sp.y);
        ctx.drawImage(treeImg, sp.x - tw / 2, drawTop, tw, th);
        ctx.restore();

        // Overhead Senzu Tree Title + Live Bean Count & Countdown
        const topY = drawTop - 10 * s;
        ctx.save();
        ctx.textAlign = 'center';
        ctx.font = `800 ${Math.max(10, Math.round(10.5 * s))}px system-ui, sans-serif`;
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(2, 6, 23, 0.92)';
        const title = `🌱 Cây Đậu Thần Cấp ${info.level}`;
        ctx.strokeText(title, sp.x, topY);
        ctx.fillStyle = '#86efac';
        ctx.fillText(title, sp.x, topY);

        const sub = info.beans >= info.maxBeans
          ? `🫘 ${info.beans}/${info.maxBeans} Đậu (ĐẦY)`
          : `🫘 ${info.beans}/${info.maxBeans} · Mọc sau ${info.remSec}s`;
        ctx.font = `700 ${Math.max(9.5, Math.round(10 * s))}px ui-monospace, Consolas, monospace`;
        ctx.strokeText(sub, sp.x, topY + 13 * s);
        ctx.fillStyle = info.beans > 0 ? '#fde047' : '#cbd5e1';
        ctx.fillText(sub, sp.x, topY + 13 * s);

        if (near) {
          const bob = Math.sin(this.animTime * 6) * 2 * s;
          const lbl = info.beans > 0 ? `[G] Hái ${info.beans} Đậu · [U] Nâng cấp` : '[G] Chăm & Nâng cấp Cây Đậu';
          ctx.font = `800 ${Math.max(9.5, Math.round(10 * s))}px system-ui, sans-serif`;
          const pw = Math.max(150 * s, ctx.measureText(lbl).width + 16 * s);
          ctx.fillStyle = 'rgba(11, 16, 26, 0.92)';
          ctx.strokeStyle = '#4ade80';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.roundRect(sp.x - pw / 2, topY - 26 * s + bob, pw, 19 * s, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#bbf7d0';
          ctx.fillText(lbl, sp.x, topY - 13.5 * s + bob);
        }
        ctx.restore();
      },
    });

    // Master Roshi NPC standing right in front of Kame House!
    drawList.push({
      z: this.roshiPos.z,
      draw: () => {
        const roshiImg = mapAssets.masterRoshi;
        if (!roshiImg.complete || roshiImg.naturalWidth === 0) return;
        const rp = this.worldToScreen(this.roshiPos.x, this.roshiPos.z);
        if (rp.x < -120 || rp.x > w + 120 || rp.y < -120 || rp.y > h + 120) return;
        const s = this.pxPerUnit / 26;
        const cw = 171;
        const ch = 245;
        const f = Math.floor(this.animTime * 3.2) % 4;
        const rh = 78 * s;
        const rw = rh * (cw / ch);
        const ry = rp.y - rh + 5 * s;
        this.drawSilhouetteShadow(ctx, roshiImg, f * cw, 0, cw, ch, rp.x, rp.y, rw, rh, 5 * s, false, 0, 0.25);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(roshiImg, f * cw, 0, cw, ch, rp.x - rw / 2, ry, rw, rh);
        // NPC Nameplate
        ctx.textAlign = 'center';
        ctx.font = `800 ${Math.max(10, Math.round(11 * s))}px system-ui, sans-serif`;
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(2, 6, 23, 0.9)';
        ctx.strokeText('★ Quy Lão Kame', rp.x, ry - 6 * s);
        ctx.fillStyle = '#fde047';
        ctx.fillText('★ Quy Lão Kame', rp.x, ry - 6 * s);

        // Interact prompt [G] when player is nearby
        const distP = Math.hypot(this.playerX - this.roshiPos.x, this.playerZ - this.roshiPos.z);
        if (this.roshiBubble) {
          const txt = this.roshiBubble.text;
          ctx.font = `700 ${Math.max(10, Math.round(10.5 * s))}px system-ui, sans-serif`;
          const tw = Math.min(260 * s, ctx.measureText(txt).width + 18 * s);
          const bx = rp.x - tw / 2;
          const by = ry - 44 * s;
          ctx.fillStyle = 'rgba(11, 16, 26, 0.92)';
          ctx.strokeStyle = '#f59e0b';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.roundRect(bx, by, tw, 24 * s, 4);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#fef08a';
          ctx.fillText(txt, rp.x, by + 15.5 * s, tw - 12 * s);
        } else if (distP <= 4.6) {
          const bob = Math.sin(this.animTime * 6) * 2.5 * s;
          ctx.font = `800 ${Math.max(9.5, Math.round(10.5 * s))}px system-ui, sans-serif`;
          ctx.fillStyle = 'rgba(11, 16, 26, 0.88)';
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1.4;
          const pw = 104 * s;
          ctx.beginPath();
          ctx.roundRect(rp.x - pw / 2, ry - 36 * s + bob, pw, 20 * s, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#e0f2fe';
          ctx.fillText('[G] Nói chuyện', rp.x, ry - 22.5 * s + bob);
        }
        ctx.restore();
      },
    });

    // Hand-drawn 16-bit Red Beach Crabs scuttling on Kame Beach sand!
    for (const cr of this.beachCrabs) {
      drawList.push({
        z: cr.z,
        draw: () => {
          const cp = this.worldToScreen(cr.x, cr.z);
          if (cp.x < -40 || cp.x > w + 40 || cp.y < -40 || cp.y > h + 40) return;
          const s = this.pxPerUnit / 26;
          const crabImg = mapAssets.crab;
          ctx.save();
          // Ground shadow beneath crab
          ctx.fillStyle = 'rgba(52, 34, 16, 0.28)';
          ctx.beginPath();
          ctx.ellipse(cp.x + 2 * s, cp.y + 1.5 * s, 11 * s, 4 * s, 0, 0, Math.PI * 2);
          ctx.fill();
          if (crabImg.complete && crabImg.naturalWidth > 0) {
            const cw = 183;
            const ch = 152;
            const frame = cr.moving
              ? Math.floor(this.animTime * 9 + cr.x) % 2
              : 2 + (Math.floor(this.animTime * 4 + cr.z) % 2);
            const dh = 24 * s;
            const dw = dh * (cw / ch);
            ctx.imageSmoothingEnabled = false;
            if (cr.moving && cr.dir < 0) {
              ctx.translate(cp.x, 0);
              ctx.scale(-1, 1);
              ctx.drawImage(crabImg, frame * cw, 0, cw, ch, -dw / 2, cp.y - dh + 3 * s, dw, dh);
            } else {
              ctx.drawImage(crabImg, frame * cw, 0, cw, ch, cp.x - dw / 2, cp.y - dh + 3 * s, dw, dh);
            }
          }
          ctx.restore();
        },
      });
    }

    // 6 Swaying Tropical Coconut Palm Trees on Kame Beach (with real swaying palm-frond silhouette shadows!)
    for (let pi = 0; pi < this.kamePalms.length; pi++) {
      const pm = this.kamePalms[pi];
      drawList.push({
        z: pm.z,
        draw: () => {
          const isV1 = pm.variant === 0;
          const img = isV1 ? mapAssets.palm1Sway : mapAssets.palm2Sway;
          if (!img.complete || img.naturalWidth === 0) return;
          const cw = isV1 ? 302 : 272;
          const ch = isV1 ? 400 : 340;
          const frame = Math.floor(this.animTime * 6.5 + pi * 2.3) % 12;
          const p = this.worldToScreen(pm.x, pm.z);
          const s = (this.pxPerUnit / 26) * pm.scale;
          const ph = (isV1 ? 236 : 206) * s;
          const pw = ph * (cw / ch);
          const alpha = this.getOccludedAlpha(`palm_${pi}`, pm.x, pm.z, 2.8, 5.5);
          this.drawSilhouetteShadow(ctx, img, frame * cw, 0, cw, ch, p.x, p.y, pw, ph, 10 * s, false, 0, 0.23);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(img, frame * cw, 0, cw, ch, p.x - pw / 2, p.y - ph + 10 * s, pw, ph);
          ctx.restore();
        },
      });
    }

    // Beach Signpost / Striped Umbrella / Starfish Rock Clusters (with real directional umbrella shadow!)
    for (let bi = 0; bi < this.kameBeachProps.length; bi++) {
      const bp = this.kameBeachProps[bi];
      drawList.push({
        z: bp.z,
        draw: () => {
          const img = mapAssets.beachProp;
          if (!img.complete || img.naturalWidth === 0) return;
          const p = this.worldToScreen(bp.x, bp.z);
          const s = (this.pxPerUnit / 26) * bp.scale;
          const bh = 98 * s;
          const bw = bh * (img.naturalWidth / img.naturalHeight);
          this.drawSilhouetteShadow(ctx, img, 0, 0, img.naturalWidth, img.naturalHeight, p.x, p.y, bw, bh, 8 * s, false, 0, 0.24);
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.drawImage(img, p.x - bw / 2, p.y - bh + 8 * s, bw, bh);
          ctx.restore();
        },
      });
    }

    for (let ti = 0; ti < this.trees.length; ti++) {
      const t = this.trees[ti];
      drawList.push({ z: t.z, draw: () => this.drawTree(ctx, t, pal, ti) });
    }
    // Giant Dragon Bone Tusks framing the road to Hang Rồng (Y-sorted so Goku walks behind/in front!)
    for (const tk of this.tusks) {
      drawList.push({
        z: tk.z,
        draw: () => this.drawDragonTusk(ctx, tk),
      });
    }
    for (const b of this.state.dragonBalls) {
      if (b.collected || Math.hypot(b.x, b.z) > 45) continue;
      drawList.push({ z: b.z, draw: () => this.drawDragonBall(ctx, b.x, b.z, b.star) });
    }
    for (const m of this.mobs) {
      if (m.hp <= 0 && m.deathAnimTimer <= 0) continue;
      drawList.push({ z: m.z, draw: () => this.drawMob(ctx, m) });
    }
    if (!this.state.fused && this.state.discipleMode !== 'home') {
      drawList.push({ z: this.discipleZ, draw: () => this.drawDisciple(ctx) });
    }
    for (const sm of this.namekSummons) {
      drawList.push({ z: sm.z, draw: () => this.drawNamekSummon(ctx, sm) });
    }
    for (const cl of this.namekClones) {
      drawList.push({ z: cl.z, draw: () => this.drawNamekClone(ctx, cl) });
    }
    for (const rp of this.remotePlayers.values()) {
      const pz = rp.flying ? 999 : rp.z;
      drawList.push({ z: pz, draw: () => this.drawRemotePlayer(ctx, rp) });
    }
    // When airborne (Ki Flight or Cân Đẩu Vân), soar cleanly ABOVE treetops, palms & Kame House!
    const playerSortZ = this.state.flying || this.flyLandTimer > 0 ? 999 : this.playerZ;
    drawList.push({ z: playerSortZ, draw: () => this.drawPlayer(ctx) });

    drawList.sort((a, b) => a.z - b.z);
    for (const item of drawList) item.draw();

    // Foreground 3D wrap for Cyan-Blue Ki Charge Aura when holding R (Gồng Ki)!
    if (this.state.charging && !this.activeBeam && this.state.race === 'saiyan' && this.transformForm === 'none' && !this.playerDead) {
      const cyanImg = getAuraCyanVfx();
      if (cyanImg.complete && cyanImg.naturalWidth > 0) {
        const pp = this.worldToScreen(this.playerX, this.playerZ);
        const aScale = this.pxPerUnit / 26;
        const ah = 176 * aScale;
        const aw = ah * (AURA_CYAN_W / AURA_CYAN_H);
        const ay = pp.y - ah + (44 / AURA_CYAN_H) * ah;
        const f0 = Math.floor(this.animTime * 12.5) % 4;
        const f1 = (f0 + 2) % 4;

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        // Front arc of cyan shockwave ring wrapping cleanly IN FRONT of Goku's boots!
        const sliceSrcY = Math.round(AURA_CYAN_H * 0.90);
        const sliceSrcH = AURA_CYAN_H - sliceSrcY;
        const sliceDstY = ay + (sliceSrcY / AURA_CYAN_H) * ah;
        const sliceDstH = (sliceSrcH / AURA_CYAN_H) * ah;
        ctx.globalAlpha = 0.90;
        ctx.drawImage(cyanImg, f0 * AURA_CYAN_W, sliceSrcY, AURA_CYAN_W, sliceSrcH, pp.x - aw / 2, sliceDstY, aw, sliceDstH);
        // Subtle translucent additive cyan Ki veil washing over Goku's body
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = 0.24;
        ctx.drawImage(cyanImg, f1 * AURA_CYAN_W, 0, AURA_CYAN_W, AURA_CYAN_H, pp.x - aw * 0.52, ay + 4 * aScale, aw * 1.04, ah * 0.98);
        ctx.restore();
      }
    }

    // Foreground 3D Energy Integration: wraps front shockwave ring around boots + translucent additive Ki veil
    // + crackling energy streaks IN FRONT OF Goku so he stands INSIDE the aura instead of pasted over it!
    if (activeTransformAuraForm && !isKameCharging && !this.playerDead) {
      const auraVfx = AURA_VFX_SHEETS[activeTransformAuraForm];
      const auraVfxImg = auraVfx ? getFormWalkImg(auraVfx.src) : null;
      if (auraVfx && auraVfxImg && auraVfxImg.complete && auraVfxImg.naturalWidth > 0) {
        let seqBoost = 1.0;
        let auraAlpha = 1.0;
        if (this.transformSeq && !this.transformSeq.applied) {
          const p = Math.min(1, this.transformSeq.timer / this.transformSeq.chargeDur);
          const easeOut = 1 - Math.pow(1 - p, 2.2);
          seqBoost = 0.42 + 0.78 * easeOut;
          auraAlpha = Math.min(1, easeOut * 1.35);
        } else if (this.transformSeq && this.transformSeq.applied) {
          const postT = (this.transformSeq.timer - this.transformSeq.chargeDur) / 0.55;
          const postFade = Math.max(0, 1 - postT);
          seqBoost = 1.2 + 0.14 * (1 - postFade);
          auraAlpha = postFade * postFade;
        }
        if (auraAlpha > 0.02) {
          const pp = this.worldToScreen(this.playerX, this.playerZ);
          const aScale = this.pxPerUnit / 26;
          const fRaw = this.animTime * 11.5;
          const f0 = Math.floor(fRaw) % 4;
          const f1 = (f0 + 2) % 4; // offset frame for organic front-layer energy shimmer
          const ah = auraVfx.height * aScale * seqBoost;
          const aw = ah * (auraVfx.cw / auraVfx.ch);
          const ay = pp.y - ah + (46 / auraVfx.ch) * ah;

          ctx.save();
          ctx.imageSmoothingEnabled = false;

          // 1) Front rim of the elliptical ground shockwave ring wrapping cleanly IN FRONT of Goku's boots
          const sliceSrcY = Math.round(auraVfx.ch * 0.90);
          const sliceSrcH = auraVfx.ch - sliceSrcY;
          const sliceDstY = ay + (sliceSrcY / auraVfx.ch) * ah;
          const sliceDstH = (sliceSrcH / auraVfx.ch) * ah;
          ctx.globalAlpha = auraAlpha * 0.92;
          ctx.drawImage(
            auraVfxImg,
            f0 * auraVfx.cw,
            sliceSrcY,
            auraVfx.cw,
            sliceSrcH,
            pp.x - aw / 2,
            sliceDstY,
            aw,
            sliceDstH
          );

          // 2) Translucent additive Ki veil washing OVER Goku's silhouette (makes him sit INSIDE the 3D column!)
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = auraAlpha * 0.30;
          ctx.drawImage(
            auraVfxImg,
            f1 * auraVfx.cw,
            0,
            auraVfx.cw,
            auraVfx.ch,
            pp.x - aw * 0.52,
            ay + 4 * aScale,
            aw * 1.04,
            ah * 0.98
          );

          // 3) Crisp rising vertical Ki speed-streaks passing IN FRONT of Goku's body
          const def = TRANSFORM_DEFS[activeTransformAuraForm];
          ctx.fillStyle = def.glow;
          for (let i = 0; i < 6; i++) {
            const sp = (this.animTime * 3.4 + i * 0.173) % 1;
            const sx = pp.x + Math.sin(i * 2.7 + Math.floor(this.animTime * 4)) * 28 * aScale;
            const sy = pp.y - (8 + sp * 110 * seqBoost) * aScale;
            const sh = (10 + (i % 3) * 8) * aScale;
            ctx.globalAlpha = auraAlpha * Math.sin(sp * Math.PI) * 0.72;
            ctx.fillRect(Math.round(sx), Math.round(sy - sh), Math.max(2, Math.round(2 * aScale)), Math.round(sh));
          }
          ctx.restore();
        }
      }
    }

    // Flying pixel debris (wood splinters, burnt leaves, 16-bit levitation rock chunks, rising smoke & embers)
    const ds = this.pxPerUnit / 26;
    const rockAtlas = getLevitateRocksAtlas();
    const rockAtlasReady = rockAtlas.complete && rockAtlas.naturalWidth > 0;
    for (const d of this.debris) {
      const sp = this.worldToScreen(d.x, d.z);
      const a = Math.max(0, Math.min(1, d.life / Math.min(0.45, d.maxLife)));
      if (d.rockVariant !== undefined && rockAtlasReady) {
        const sz = Math.max(7, Math.round(d.size * ds));
        const ry = sp.y - d.y * this.pxPerUnit;
        const rot = (d.rot ?? 0) + (d.rotSpd ?? 0) * (d.maxLife - d.life);
        ctx.save();
        ctx.globalAlpha = a;
        // Soft ground shadow beneath flying rock chunk
        ctx.fillStyle = `rgba(0,0,0,${(0.28 * a * Math.max(0.25, 1 - d.y * 0.25)).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, sz * 0.36, sz * 0.14, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.imageSmoothingEnabled = false;
        ctx.translate(sp.x, ry);
        ctx.rotate(rot);
        ctx.drawImage(rockAtlas, d.rockVariant * LEVITATE_ROCK_CELL, 0, LEVITATE_ROCK_CELL, LEVITATE_ROCK_CELL, -sz / 2, -sz / 2, sz, sz);
        ctx.restore();
      } else {
        const sz = Math.max(2, Math.round(d.size * ds));
        ctx.save();
        ctx.globalAlpha = d.kind === 'smoke' ? a * 0.55 : a;
        ctx.fillStyle = d.color;
        ctx.fillRect(Math.floor(sp.x - sz / 2), Math.floor(sp.y - d.y * this.pxPerUnit - sz / 2), sz, sz);
        ctx.restore();
      }
    }

    // Projectiles & hit bursts via PixelFX dual-buffer layer
    const projS = this.pxPerUnit / 26;
    for (const p of this.projectiles) {
      const sp = this.worldToScreen(p.x, p.z);
      const pyOff = (p.yOff ?? 34) * projS;
      const r = p.radius * this.pxPerUnit;
      const ramp =
        p.color === '#d946ef' ? KI_RAMPS.deathBeam :
        p.color === '#facc15' ? KI_RAMPS.kienzan : KI_RAMPS.kame;
      if (p.kind === 'beam') {
        this.pfxFront.drawBeam(sp.x, sp.y - pyOff, p.vx, p.vz, r * 4.2, r * 0.55, ramp, this.animTime);
      } else if (p.friezaSaucer) {
        // Đĩa Tử Thần Frieza: VFX 4-frame tím xoay tít (fallback đĩa tím phát sáng)
        const scImg = getSkillVfxAnimImg('frieza_saucer');
        const d = Math.max(r * 3.4, 78 * projS);
        ctx.save();
        ctx.translate(sp.x, sp.y - pyOff);
        ctx.rotate((p.spin ?? 0) + this.animTime * 11);
        ctx.globalCompositeOperation = 'lighter';
        if (scImg.complete && scImg.naturalWidth > 0) {
          drawSmoothStripFrame(ctx, scImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, (this.animTime * 16 + (p.spin ?? 0)) % 4, -d / 2, -d / 2, d, d, true, 0.98);
        } else {
          const rr = d * 0.42;
          const g = ctx.createRadialGradient(0, 0, rr * 0.1, 0, 0, rr);
          g.addColorStop(0, 'rgba(255,255,255,0.95)');
          g.addColorStop(0.35, 'rgba(232,121,249,0.85)');
          g.addColorStop(0.8, 'rgba(168,85,247,0.6)');
          g.addColorStop(1, 'rgba(126,34,206,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(0, 0, rr, rr * 0.62, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(240,171,252,0.95)';
          ctx.lineWidth = Math.max(2, 3 * projS);
          ctx.beginPath();
          ctx.ellipse(0, 0, rr * 0.86, rr * 0.5, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = 'rgba(255,255,255,0.85)';
          ctx.lineWidth = Math.max(1.5, 2 * projS);
          ctx.beginPath();
          ctx.moveTo(-rr * 0.6, 0);
          ctx.lineTo(rr * 0.6, 0);
          ctx.stroke();
        }
        ctx.restore();
      } else if (p.kind === 'disk') {
        this.pfxFront.drawKienzan(sp.x, sp.y - pyOff, r, this.animTime);
      } else {
        // VFX 16-bit 4-frame animation (Atomic / Cadic / Masenko / Kamejoko / Thôi Miên)
        if (p.vfx) {
          const animKey: SkillVfxAnimKey =
            p.vfx === 'cadic' ? 'cadic' :
            p.vfx === 'masenko' ? 'masenko' :
            p.vfx === 'kame' ? 'kame_orb' :
            p.vfx === 'hypnosis' ? 'hypnosis_wave' : 'atomic';
          if (p.vfx === 'atomic' || p.vfx === 'cadic' || p.vfx === 'masenko' || p.vfx === 'kame') {
            const trKey: SkillVfxAnimKey =
              p.vfx === 'cadic' ? 'cadic_trail' :
              p.vfx === 'masenko' ? 'masenko_trail' :
              p.vfx === 'kame' ? 'kame_trail' : 'atomic_trail';
            const trImg = getSkillVfxAnimImg(trKey);
            if (trImg.complete && trImg.naturalWidth > 0) {
              const flyAng = Math.atan2(p.vz, p.vx);
              const idx = Math.floor(this.animTime * 15 + (p.spin ?? 0)) % 4;
              const tw = (p.vfx === 'cadic' ? 215 : p.vfx === 'kame' ? 245 : 235) * projS;
              const th = (p.vfx === 'cadic' ? 62 : p.vfx === 'kame' ? 115 : 70) * projS;
              ctx.save();
              ctx.translate(sp.x, sp.y - pyOff);
              ctx.rotate(flyAng);
              ctx.globalCompositeOperation = 'lighter';
              ctx.globalAlpha = 0.95;
              if (p.vfx === 'kame') {
                // kame_trail_anim.png là dải ngang 4 frame 256x256
                ctx.drawImage(trImg, idx * SKILL_VFX_ANIM_SIZE, 0, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, -tw * 0.86, -th / 2, tw, th);
              } else {
                ctx.drawImage(trImg, 0, idx * 128, 512, 128, -tw * 0.88, -th / 2, tw, th);
              }
              ctx.restore();
            }
          }
          const vfxAnim = getSkillVfxAnimImg(animKey);
          if (vfxAnim.complete && vfxAnim.naturalWidth > 0) {
            const fps = animKey === 'atomic' ? 10 : 14;
            const fFloat = (this.animTime * fps + (p.spin ?? 0)) % 4;
            const d =
              animKey === 'hypnosis_wave' ? Math.max(r * 7.8, 150) :
              animKey === 'masenko' || animKey === 'kame_orb' ? Math.max(r * 6.4, 112) :
              animKey === 'cadic' ? Math.max(r * 6.0, 96) : Math.max(r * 4.6, 76);
            const ang = animKey === 'atomic' ? ((p.spin ?? 0) + this.animTime * 0.9) % (Math.PI * 2) : Math.atan2(p.vz, p.vx);
            ctx.save();
            ctx.translate(sp.x, sp.y - pyOff);
            ctx.rotate(ang);
            if (animKey === 'hypnosis_wave') {
              ctx.globalCompositeOperation = 'source-over';
              drawSmoothStripFrame(ctx, vfxAnim, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, fFloat, -d * 0.65, -d / 2, d, d, true, 0.72);
              ctx.globalCompositeOperation = 'lighter';
              drawSmoothStripFrame(ctx, vfxAnim, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, fFloat, -d * 0.65, -d / 2, d, d, true, 0.95);
            } else {
              ctx.globalCompositeOperation = 'lighter';
              drawSmoothStripFrame(ctx, vfxAnim, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, fFloat, -d / 2, -d / 2, d, d, true, 0.98);
            }
            ctx.restore();
          } else {
            this.pfxFront.drawOrb(sp.x, sp.y - pyOff, r, ramp, this.animTime);
          }
        } else {
          this.pfxFront.drawOrb(sp.x, sp.y - pyOff, r, ramp, this.animTime);
        }
      }
    }
    // Cầu năng lượng Atomic tụ ngay giữa 2 lòng bàn tay trong 0.22s trước khi phóng ra!
    if (this.pendingAtomic && !this.playerDead) {
      const pa = this.pendingAtomic;
      const prog = Math.min(1, pa.timer / Math.max(0.01, pa.dur));
      const isApe = this.apeTimer > 0;
      const pp = this.worldToScreen(this.playerX, this.playerZ);
      const faceSign = pa.dx < -0.05 ? -1 : 1;
      // Vị trí giữa 2 tay lúc thu vào -> đẩy dần ra lòng bàn tay trước khi bắn
      const handX = pp.x + faceSign * (isApe ? 18 + prog * 28 : 10 + prog * 18) * projS;
      const handY = pp.y - (isApe ? 74 : 46) * projS;
      const d = (26 + prog * 54) * projS;
      const atImg = getSkillVfxAnimImg('atomic');
      if (atImg.complete && atImg.naturalWidth > 0) {
        ctx.save();
        ctx.translate(handX, handY);
        ctx.rotate(this.animTime * 3.5);
        ctx.globalCompositeOperation = 'lighter';
        drawSmoothStripFrame(ctx, atImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, prog * 2.5, -d / 2, -d / 2, d, d, true, 0.85 + prog * 0.15);
        ctx.restore();
      }
    }
    // Draw charging orb ALWAYS in front; draw firing beam in front when aiming horizontally/downward
    if (this.activeBeam && !beamBehind) {
      drawActiveBeamDirect(ctx, this.pfxFront);
    }

    // PixelFX 3-hit martial-arts melee punch arcs (Đấm Galick tím rực, phóng to khớp nắm đấm Khỉ Đột khi apeTimer > 0!)
    if (this.meleeSlashTimer > 0 && !this.playerDead) {
      const pp = this.worldToScreen(this.playerX, this.playerZ);
      const s = this.pxPerUnit / 26;
      const isApe = this.apeTimer > 0;
      const punchScale = isApe ? s * 1.65 : s;
      const reach = isApe ? 34 * s : 14 * s;
      const handY = isApe ? 68 * s : 34 * s;
      const prog = 1 - Math.max(0, this.meleeSlashTimer / Math.max(0.01, this.meleeSlashDur));
      const meleeRamp = this.state.race === 'namek' ? KI_RAMPS.auraGreen : KI_RAMPS.deathBeam;
      this.pfxFront.drawMeleeCombo(
        pp.x + this.meleeDirX * reach,
        pp.y - handY + this.meleeDirZ * (isApe ? 12 : 6) * s,
        this.meleeDirX,
        this.meleeDirZ,
        prog,
        this.comboStep,
        meleeRamp,
        this.meleeSeed,
        punchScale
      );
    }

    for (const hb of this.hitBursts) {
      const sp = this.worldToScreen(hb.x, hb.z);
      this.pfxFront.drawHitBurst(sp.x, sp.y - 24, hb.life / hb.maxLife, hb.ramp, hb.seed);
    }
    // 4-frame VFX Trị thương Namek (vòng ấn xanh ngọc dưới chân + cột sáng hồi máu + dấu cộng)
    if (this.namekHealFx.length > 0) {
      const hImg = getSkillVfxAnimImg('namek_heal');
      if (hImg.complete && hImg.naturalWidth > 0) {
        const s = this.pxPerUnit / 26;
        for (const hf of this.namekHealFx) {
          const prog = Math.min(0.999, hf.timer / Math.max(0.01, hf.dur));
          const sp = this.worldToScreen(hf.x, hf.z);
          const d = 148 * s;
          const alpha = prog > 0.75 ? Math.max(0, 1 - (prog - 0.75) / 0.25) * 0.58 : 0.58;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          drawSmoothStripFrame(ctx, hImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, prog * 3.99, sp.x - d / 2, sp.y + 10 * s - d * 0.88, d, d, false, alpha);
          ctx.restore();
        }
      }
    }
    // 4-frame VFX Nổ trúng đích của Atomic & Cadic Liên Hoàn Chưởng
    if (this.atomicImpacts.length > 0) {
      const s = this.pxPerUnit / 26;
      for (const ai of this.atomicImpacts) {
        const impImg = getSkillVfxAnimImg(ai.kind);
        if (!impImg.complete || impImg.naturalWidth <= 0) continue;
        const prog = Math.min(0.999, ai.timer / Math.max(0.01, ai.dur));
        const sp = this.worldToScreen(ai.x, ai.z);
        const baseSz = ai.kind === 'cadic_impact' ? 100 : 115;
        const growSz = ai.kind === 'cadic_impact' ? 80 : 95;
        const d = (baseSz + prog * growSz) * s;
        const alpha = prog > 0.78 ? Math.max(0, 1 - (prog - 0.78) / 0.22) : 0.98;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        drawSmoothStripFrame(ctx, impImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, prog * 3.99, sp.x - d / 2, sp.y - ai.yOff * s - d / 2, d, d, false, alpha);
        ctx.restore();
      }
    }
    // 4-frame VFX Tự phát nổ: đất nứt magma dưới chân (sd_ground_anim) + cầu nổ siêu tân tinh (self_destruct_anim)
    if (this.selfDestructFx) {
      const fx = this.selfDestructFx;
      const prog = Math.min(0.999, fx.timer / Math.max(0.01, fx.dur));
      const fFloat = prog * 3.99;
      const sp = this.worldToScreen(fx.x, fx.z);
      const s = this.pxPerUnit / 26;
      const alpha = prog > 0.82 ? Math.max(0, 1 - (prog - 0.82) / 0.18) : 1.0;
      const gdImg = getSkillVfxAnimImg('sd_ground');
      if (gdImg.complete && gdImg.naturalWidth > 0) {
        const gdW = (240 + prog * 360) * s;
        const gdH = gdW * 0.72;
        ctx.save();
        ctx.globalAlpha = alpha;
        drawSmoothStripFrame(ctx, gdImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, fFloat, sp.x - gdW / 2, sp.y + 8 * s - gdH / 2, gdW, gdH, false, alpha);
        ctx.globalCompositeOperation = 'lighter';
        drawSmoothStripFrame(ctx, gdImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, fFloat, sp.x - gdW / 2, sp.y + 8 * s - gdH / 2, gdW, gdH, false, alpha * 0.65);
        ctx.restore();
      }
      const sdImg = getSkillVfxAnimImg('self_destruct');
      if (sdImg.complete && sdImg.naturalWidth > 0) {
        const d = (180 + prog * 380) * s;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        drawSmoothStripFrame(ctx, sdImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, fFloat, sp.x - d / 2, sp.y - 42 * s - d / 2, d, d, false, alpha);
        ctx.restore();
      }
    }
    // Tia năng lượng chiêu Trói khi bắn trượt định hướng (0.4s)
    if (this.bindMissFx) {
      const mf = this.bindMissFx;
      const s = this.pxPerUnit / 26;
      const p0 = this.worldToScreen(this.playerX, this.playerZ);
      const p1 = this.worldToScreen(mf.tx, mf.tz);
      const x0 = p0.x + (mf.tx >= this.playerX ? 18 : -18) * s;
      const y0 = p0.y - (this.apeTimer > 0 ? 74 : 44) * s;
      const x1 = p1.x;
      const y1 = p1.y - 30 * s;
      const prog = Math.min(0.999, mf.timer / Math.max(0.01, mf.dur));
      const reach = Math.min(1, prog / 0.35);
      const dx = (x1 - x0) * reach;
      const dy = (y1 - y0) * reach;
      const dist = Math.max(18 * s, Math.hypot(dx, dy));
      const ang = Math.atan2(dy, dx);
      const fade = prog > 0.55 ? Math.max(0, 1 - (prog - 0.55) / 0.45) : 1;
      const beamImg = getSkillVfxAnimImg('bind_beam');
      if (beamImg.complete && beamImg.naturalWidth > 0) {
        ctx.save();
        ctx.translate(x0, y0);
        ctx.rotate(ang);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = fade * 0.9;
        const row = prog < 0.3 ? 0 : 1 + (Math.floor(this.animTime * 12) % 3);
        const bh = 50 * s;
        ctx.drawImage(beamImg, 0, row * 128, 512, 128, 0, -bh / 2, dist, bh);
        ctx.restore();
      }
    }
    // 4-frame Tia năng lượng vàng 16-bit chiêu Trói giữ liên tục suốt 4.5s từ tay nhân vật tới quái
    if (this.bindBeamFx) {
      const bm = this.mobs.find((m) => m.id === this.bindBeamFx?.mobId && m.hp > 0);
      if (bm) {
        const s = this.pxPerUnit / 26;
        const p0 = this.worldToScreen(this.playerX, this.playerZ);
        const p1 = this.worldToScreen(bm.x, bm.z);
        const x0 = p0.x + (bm.x >= this.playerX ? 18 : -18) * s;
        const y0 = p0.y - (this.apeTimer > 0 ? 74 : 44) * s;
        const x1 = p1.x;
        const y1 = p1.y - (bm.isBoss ? 54 : 30) * s;
        const elapsed = this.bindBeamFx.timer;
        const rem = Math.max(0, this.bindBeamFx.dur - elapsed);
        const reach = Math.min(1, elapsed / 0.16);
        const dx = (x1 - x0) * reach;
        const dy = (y1 - y0) * reach;
        const dist = Math.max(18 * s, Math.hypot(dx, dy));
        const ang = Math.atan2(dy, dx);
        const fade = rem < 0.35 ? Math.max(0, rem / 0.35) : 1;
        const beamImg = getSkillVfxAnimImg('bind_beam');
        ctx.save();
        ctx.translate(x0, y0);
        ctx.rotate(ang);
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = fade * 0.96;
        if (beamImg.complete && beamImg.naturalWidth > 0) {
          const row = elapsed < 0.18 ? 0 : 1 + (Math.floor(this.animTime * 11) % 3);
          const bh = 58 * s;
          ctx.drawImage(beamImg, 0, row * 128, 512, 128, 0, -bh / 2, dist, bh);
        } else {
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 6 * s;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(dist, 0);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
    // 4-frame Tia phép hồng 16-bit chiêu Sô cô la (chocolate_beam_anim.png: 512x128 x 4 dọc)
    if (this.chocoBeamFx) {
      const cf = this.chocoBeamFx;
      const s = this.pxPerUnit / 26;
      const p0 = this.worldToScreen(this.playerX, this.playerZ);
      const p1 = this.worldToScreen(cf.tx, cf.tz);
      const x0 = p0.x + (cf.tx >= this.playerX ? 18 : -18) * s;
      const y0 = p0.y - (this.giantNamekTimer > 0 ? 70 : 46) * s;
      const x1 = p1.x;
      const y1 = p1.y - 28 * s;
      const prog = Math.min(0.999, cf.timer / Math.max(0.01, cf.dur));
      const reach = Math.min(1, prog / 0.25);
      const dx = (x1 - x0) * reach;
      const dy = (y1 - y0) * reach;
      const dist = Math.max(20 * s, Math.hypot(dx, dy));
      const ang = Math.atan2(dy, dx);
      const fade = prog > 0.68 ? Math.max(0, 1 - (prog - 0.68) / 0.32) : 1;
      const bImg = getSkillVfxAnimImg('chocolate_beam');
      ctx.save();
      ctx.translate(x0, y0);
      ctx.rotate(ang);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = fade * 0.96;
      if (bImg.complete && bImg.naturalWidth > 0) {
        const row = prog < 0.22 ? 0 : 1 + (Math.floor(this.animTime * 14) % 3);
        const bh = 54 * s;
        ctx.drawImage(bImg, 0, row * 128, 512, 128, 0, -bh / 2, dist, bh);
      } else {
        ctx.strokeStyle = '#f472b6';
        ctx.lineWidth = 8 * s;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(dist, 0);
        ctx.stroke();
      }
      ctx.restore();
    }
    // 4-frame VFX Đấm Liên Hoàn (flurry_vfx_anim.png) bắn vệt xanh-cam trước nắm đấm Namek!
    if (this.flurryLeft > 0 && !this.playerDead) {
      const flImg = getSkillVfxAnimImg('flurry_vfx');
      if (flImg.complete && flImg.naturalWidth > 0) {
        const s = this.pxPerUnit / 26;
        const pp = this.worldToScreen(this.playerX, this.playerZ);
        const ang = Math.atan2(this.flurryDir.dz, this.flurryDir.dx);
        const reach = (this.giantNamekTimer > 0 ? 52 : 34) * s;
        const d = (this.giantNamekTimer > 0 ? 155 : 112) * s;
        ctx.save();
        ctx.translate(pp.x + this.flurryDir.dx * reach, pp.y - (this.giantNamekTimer > 0 ? 64 : 42) * s + this.flurryDir.dz * reach * 0.5);
        ctx.rotate(ang);
        ctx.globalCompositeOperation = 'lighter';
        drawSmoothStripFrame(ctx, flImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, (this.animTime * 16) % 4, -d / 2, -d / 2, d, d, true, 0.96);
        ctx.restore();
      }
    }
    // 4-frame VFX Tuyệt kỹ Ma Phong Ba (mafuba_anim.png: bình gốm dán bùa + lốc xoáy xanh ngọc + chớp phong ấn!)
    if (this.mafubaFx) {
      const mf = this.mafubaFx;
      const s = this.pxPerUnit / 26;
      const sp = this.worldToScreen(mf.x, mf.z);
      const prog = Math.min(0.999, mf.timer / Math.max(0.01, mf.dur));
      const mImg = getSkillVfxAnimImg('mafuba');
      if (mImg.complete && mImg.naturalWidth > 0) {
        // 0..0.15 -> frame 0 (bình mở), 0.15..0.82 -> lặp frame 1..2 (lốc xoáy hút), 0.82..1.0 -> frame 3 (đóng nắp chớp sáng!)
        const fFloat = prog < 0.15 ? 0 : prog < 0.82 ? 1 + ((this.animTime * 8) % 2) : 3;
        const d = (175 + (prog > 0.82 ? (prog - 0.82) * 240 : 0)) * s;
        ctx.save();
        // Vẽ source-over bình thường để bình gốm & bùa vàng giữ màu sắc nét, không bị chói lòa trên nền sáng!
        ctx.imageSmoothingEnabled = false;
        drawSmoothStripFrame(ctx, mImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, fFloat, sp.x - d / 2, sp.y + 12 * s - d * 0.86, d, d, prog >= 0.15 && prog < 0.82, 0.98);
        ctx.restore();
      }
    }
    // ======================= VFX 4-FRAME KỸ NĂNG TỘC TRÁI ĐẤT =======================
    // Ảnh sprite chỉ được vẽ khi đã tải xong (img.complete && naturalWidth > 0); nếu chưa có thì fallback pixelFx.
    {
      const es = this.pxPerUnit / 26;
      // Thái Dương Hạ San: vầng mặt trời chói lòa tỏa ra + vòng AoE 8.5m
      if (this.earthSolarFx) {
        const sf = this.earthSolarFx;
        const sp = this.worldToScreen(sf.x, sf.z);
        const prog = Math.min(0.999, sf.timer / Math.max(0.01, sf.dur));
        const sfImg = getSkillVfxAnimImg('solar_flare');
        const d = (150 + prog * 340) * es;
        const alpha = prog > 0.7 ? Math.max(0, 1 - (prog - 0.7) / 0.3) : 1;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (sfImg.complete && sfImg.naturalWidth > 0) {
          drawSmoothStripFrame(ctx, sfImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, prog * 3.99, sp.x - d / 2, sp.y - 46 * es - d / 2, d, d, false, alpha);
        } else {
          const cy = sp.y - 40 * es;
          const g = ctx.createRadialGradient(sp.x, cy, 2, sp.x, cy, d * 0.5);
          g.addColorStop(0, `rgba(255,255,255,${(0.92 * alpha).toFixed(2)})`);
          g.addColorStop(0.35, `rgba(253,224,71,${(0.75 * alpha).toFixed(2)})`);
          g.addColorStop(1, 'rgba(250,204,21,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sp.x, cy, d * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
        if (!sfImg.complete || sfImg.naturalWidth <= 0) {
          const aoePx = 8.5 * this.pxPerUnit * (0.25 + prog * 0.75);
          ctx.strokeStyle = `rgba(254,240,138,${(alpha * 0.9).toFixed(2)})`;
          ctx.lineWidth = Math.max(2, 3 * es);
          ctx.beginPath();
          ctx.ellipse(sp.x, sp.y, aoePx, aoePx * 0.42, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
      // Thôi Miên: vòng xoáy thôi miên tím tại mục tiêu (hoặc điểm trượt)
      if (this.earthHypnosisFx) {
        const hf = this.earthHypnosisFx;
        const sp = this.worldToScreen(hf.x, hf.z);
        const prog = Math.min(0.999, hf.timer / Math.max(0.01, hf.dur));
        const hyImg = getSkillVfxAnimImg('hypnosis');
        const d = (hf.hit ? 118 : 80) * es;
        const alpha = prog > 0.72 ? Math.max(0, 1 - (prog - 0.72) / 0.28) : 1;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (hyImg.complete && hyImg.naturalWidth > 0) {
          drawSmoothStripFrame(ctx, hyImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, prog * 3.99, sp.x - d / 2, sp.y - 40 * es - d / 2, d, d, false, alpha);
        } else {
          const ringR = (hf.hit ? 22 + Math.sin(this.animTime * 9) * 4 : 10 + prog * 26) * es;
          ctx.strokeStyle = `rgba(192,132,252,${(0.9 * alpha).toFixed(2)})`;
          ctx.lineWidth = Math.max(1.6, 2.6 * es);
          for (let k = 0; k < 2; k++) {
            ctx.beginPath();
            ctx.ellipse(sp.x, sp.y - (46 + k * 8) * es, ringR * (1 - k * 0.35), ringR * 0.38 * (1 - k * 0.35), 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
        ctx.restore();
      }
      // Dịch Chuyển Tức Thời: vệt dịch chuyển tím tại điểm đi & điểm đến
      if (this.earthTeleportFx) {
        const tf = this.earthTeleportFx;
        const prog = Math.min(0.999, tf.timer / Math.max(0.01, tf.dur));
        const tpImg = getSkillVfxAnimImg('teleport');
        const alpha = prog > 0.6 ? Math.max(0, 1 - (prog - 0.6) / 0.4) : 1;
        const d = 112 * es;
        for (const pt of [
          { x: tf.fromX, z: tf.fromZ },
          { x: tf.toX, z: tf.toZ },
        ]) {
          const sp = this.worldToScreen(pt.x, pt.z);
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          if (tpImg.complete && tpImg.naturalWidth > 0) {
            drawSmoothStripFrame(ctx, tpImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, prog * 3.99, sp.x - d / 2, sp.y - 44 * es - d / 2, d, d, false, alpha);
          } else {
            ctx.strokeStyle = `rgba(168,85,247,${(0.9 * alpha).toFixed(2)})`;
            ctx.lineWidth = Math.max(1.8, 3 * es);
            ctx.beginPath();
            ctx.ellipse(sp.x, sp.y, (14 + prog * 30) * es, (5 + prog * 10) * es, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
      // Super Kamejoko: tụ cầu chói ở lòng bàn tay rồi phóng luồng mega plasma xoay chuẩn 360° theo hướng bắn!
      if (this.activeBeam && this.activeBeam.tintFilter) {
        const ab = this.activeBeam;
        const pp0 = this.worldToScreen(this.playerX, this.playerZ);
        const skImg = getSkillVfxAnimImg('super_kame');
        const firing = ab.timer >= ab.chargeDur;
        const chargeP = Math.min(1, ab.timer / Math.max(0.01, ab.chargeDur));
        const fireP = firing ? Math.min(1, (ab.timer - ab.chargeDur) / Math.max(0.01, ab.fireDur)) : 0;
        const hx = pp0.x + ab.dx * (firing ? 24 : 12) * es;
        const hy = pp0.y - 42 * es + ab.dz * 10 * es;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (!firing) {
          // Giai đoạn tụ lực: cầu năng lượng xanh trắng rực rỡ giữa 2 lòng bàn tay
          const r = (24 + chargeP * 38) * es * (0.94 + Math.sin(this.animTime * 28) * 0.08);
          const g = ctx.createRadialGradient(hx, hy, 2, hx, hy, r);
          g.addColorStop(0, 'rgba(255,255,255,0.96)');
          g.addColorStop(0.4, 'rgba(125,211,252,0.78)');
          g.addColorStop(0.78, 'rgba(37,99,235,0.35)');
          g.addColorStop(1, 'rgba(37,99,235,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(hx, hy, r, 0, Math.PI * 2);
          ctx.fill();
        } else if (skImg.complete && skImg.naturalWidth > 0) {
          // Giai đoạn bắn: xoay luồng super_kame_anim.png (frame 1..3) đúng hướng bắn kéo dài suốt tầm beam!
          const ang = Math.atan2(ab.dz, ab.dx);
          const grow = Math.min(1, fireP * 6.5);
          const fade = fireP > 0.78 ? Math.max(0, 1 - (fireP - 0.78) / 0.22) : 1;
          const beamLenPx = Math.max(96 * es, ab.rangeUnits * this.pxPerUnit * grow);
          const beamH = (146 + Math.sin(this.animTime * 32) * 10) * es * (0.85 + fade * 0.15);
          const fIdx = Math.min(3, 1 + Math.floor((this.animTime * 16) % 3));
          ctx.translate(hx, hy);
          ctx.rotate(ang);
          ctx.imageSmoothingEnabled = false;
          ctx.globalAlpha = 0.94 * fade;
          ctx.drawImage(
            skImg,
            fIdx * SKILL_VFX_ANIM_SIZE,
            0,
            SKILL_VFX_ANIM_SIZE,
            SKILL_VFX_ANIM_SIZE,
            -12 * es,
            -beamH / 2,
            beamLenPx,
            beamH
          );
        }
        ctx.restore();
      }
      // Quả Cầu Kênh Khi: đồng bộ hoàn hảo dáng bay tụ lực -> nhịp nén chuẩn bị ném -> lao xuống cùng luồng khí sao chổi -> chớp trắng & hố lõm!
      if (this.earthSpiritBomb && !this.earthSpiritBomb.exploded) {
        const sb = this.earthSpiritBomb;
        const sbImg = getSkillVfxAnimImg('spirit_bomb');
        const sp = this.worldToScreen(sb.fx, sb.fz);
        const ox = sp.x;
        let oy = sp.y;
        let orbSize = 0;
        let fFrame = 0;
        let heightRatio = 1;
        let coreAlpha = 1;
        const LAUNCH_H = 194 * es;
        if (!sb.launched) {
          const p = Math.min(1, sb.timer / Math.max(0.01, sb.chargeDur));
          // Phình to mượt + nhịp nén nhẹ lúc p > 0.84 (lấy đà chuẩn bị ném) cho khớp 100% dáng nhân vật!
          const easeGrow = 1 - Math.pow(1 - Math.min(1, p / 0.86), 1.65);
          const antic = p > 0.84 ? 1 - Math.sin(((p - 0.84) / 0.16) * Math.PI) * 0.07 : 1;
          const surge = 1 + Math.sin(p * Math.PI * 5) * 0.035 * (1 - p * 0.45);
          const liftPx = (16 + Math.sin(Math.min(1, p * 1.45) * Math.PI * 0.5) * 32) * es;
          orbSize = (58 + easeGrow * 78) * es * surge * antic;
          oy = sp.y - Math.min(LAUNCH_H, liftPx + (94 + easeGrow * 52) * es);
          fFrame = Math.min(2, p * 2.35);
          coreAlpha = Math.max(0, Math.min(1, (p - 0.14) / 0.42));
          heightRatio = 1;

          // 1. Vòng gió nâng người dưới chân: làm mờ dịu (max 0.50) & fade-in/out mượt để làm nền tôn nhân vật
          const updraftImg = getSkillVfxAnimImg('spirit_updraft');
          if (updraftImg.complete && updraftImg.naturalWidth > 0) {
            const ud = (145 + easeGrow * 65) * es;
            const uf = (this.animTime * 10) % 4;
            const uAlpha = Math.sin(Math.min(1, p) * Math.PI) * 0.52;
            if (uAlpha > 0.02) {
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              ctx.imageSmoothingEnabled = false;
              drawSmoothStripFrame(ctx, updraftImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, uf, sp.x - ud / 2, sp.y - ud * 0.56, ud, ud, true, uAlpha);
              ctx.restore();
            }
          }

          // 2. Luồng ánh sáng hội tụ 360°: mờ dịu (max 0.55) và tan mượt trước khi ném để không cắt cụt!
          const gatherImg = getSkillVfxAnimImg('spirit_gather');
          if (gatherImg.complete && gatherImg.naturalWidth > 0) {
            const gFadeIn = Math.min(1, p / 0.22);
            const gFadeOut = p > 0.74 ? Math.max(0, 1 - (p - 0.74) / 0.24) : 1;
            const gAlpha = gFadeIn * gFadeOut * 0.56;
            if (gAlpha > 0.02) {
              const gd = (175 + easeGrow * 175) * es;
              const gf = (this.animTime * 11) % 4;
              ctx.save();
              ctx.globalCompositeOperation = 'lighter';
              ctx.imageSmoothingEnabled = false;
              drawSmoothStripFrame(ctx, gatherImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, gf, ox - gd / 2, oy - gd / 2, gd, gd, true, gAlpha);
              ctx.restore();
            }
          }
        } else {
          const p = Math.min(1, sb.flyTimer / Math.max(0.01, sb.flyDur));
          const slamEase = Math.pow(p, 1.85);
          heightRatio = Math.max(0, 1 - slamEase);
          orbSize = (136 + p * 16) * es;
          // Khớp chính xác LAUNCH_H ở p = 0 nên không bị giật 1 pixel nào khi rời tay!
          oy = sp.y - heightRatio * LAUNCH_H;
          fFrame = 2;

          // Bóng đen áp lực dịu hơn ở trên cao, đậm dần khi sắp chạm đất tạo chiều sâu 3D
          ctx.save();
          const shScale = 0.38 + (1 - heightRatio) * 0.68;
          ctx.fillStyle = `rgba(4, 12, 24, ${(0.12 + (1 - heightRatio) * 0.40).toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(sp.x, sp.y, orbSize * 0.88 * shScale, orbSize * 0.42 * shScale, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Luồng khí sao chổi plasma: fade-in mượt 22% đầu & độ mờ vừa phải để Quả Cầu luôn là tâm điểm rực sáng nhất!
          const fallTrailImg = getSkillVfxAnimImg('spirit_fall_trail');
          if (fallTrailImg.complete && fallTrailImg.naturalWidth > 0) {
            const trailFade = Math.min(1, p / 0.22);
            const pPrev = Math.max(0, p - 0.05);
            const prevX = sb.sx + (sb.tx - sb.sx) * Math.pow(pPrev, 1.35);
            const prevZ = sb.sz + (sb.tz - sb.sz) * Math.pow(pPrev, 1.35);
            const prevSp = this.worldToScreen(prevX, prevZ);
            const prevOy = prevSp.y - Math.max(0, 1 - Math.pow(pPrev, 1.85)) * LAUNCH_H;
            const fallAng = Math.atan2(oy - prevOy, ox - prevSp.x);
            const tw = orbSize * 3.65;
            const th = orbSize * 2.35;
            const tf = (this.animTime * 15) % 4;
            ctx.save();
            ctx.translate(ox, oy);
            ctx.rotate(fallAng);
            ctx.imageSmoothingEnabled = false;
            ctx.globalCompositeOperation = 'source-over';
            drawSmoothStripFrame(ctx, fallTrailImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, tf, -tw * 0.72, -th / 2, tw, th, true, 0.38 * trailFade);
            ctx.globalCompositeOperation = 'lighter';
            drawSmoothStripFrame(ctx, fallTrailImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, tf, -tw * 0.72, -th / 2, tw, th, true, 0.56 * trailFade);
            ctx.restore();
          }
        }
        ctx.save();
        if (sbImg.complete && sbImg.naturalWidth > 0) {
          const d = orbSize * 2.35;
          ctx.translate(ox, oy);
          // Nền cầu xanh lam đậm đặc (fade-in theo coreAlpha để lúc Frame 0 chỉ thấy xoáy sáng mảnh, không bị đè vòng tròn)
          if (coreAlpha > 0.02) {
            const coreBg = ctx.createRadialGradient(0, 0, d * 0.06, 0, 0, d * 0.35);
            coreBg.addColorStop(0, `rgba(224, 247, 255, ${(0.90 * coreAlpha).toFixed(2)})`);
            coreBg.addColorStop(0.48, `rgba(14, 165, 233, ${(0.76 * coreAlpha).toFixed(2)})`);
            coreBg.addColorStop(0.82, `rgba(3, 105, 161, ${(0.42 * coreAlpha).toFixed(2)})`);
            coreBg.addColorStop(1, 'rgba(3, 105, 161, 0)');
            ctx.fillStyle = coreBg;
            ctx.beginPath();
            ctx.arc(0, 0, d * 0.35, 0, Math.PI * 2);
            ctx.fill();
          }

          ctx.rotate(this.animTime * (sb.launched ? 4.2 : 2.1));
          ctx.imageSmoothingEnabled = false;
          // Lớp 1 (source-over đậm nét) + Lớp 2 (lighter chói lòa lõi trắng & tia sét)
          drawSmoothStripFrame(ctx, sbImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, fFrame, -d / 2, -d / 2, d, d, false, 1.0);
          ctx.globalCompositeOperation = 'lighter';
          drawSmoothStripFrame(ctx, sbImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, fFrame, -d / 2, -d / 2, d, d, false, 0.65);
        } else {
          const g = ctx.createRadialGradient(ox, oy, 2, ox, oy, orbSize);
          g.addColorStop(0, 'rgba(255,255,255,0.95)');
          g.addColorStop(0.35, 'rgba(96,165,250,0.85)');
          g.addColorStop(0.75, 'rgba(37,99,235,0.6)');
          g.addColorStop(1, 'rgba(29,78,216,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(ox, oy, orbSize, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        // Vòng tròn cảnh báo bán kính nổ 8m: giữ dịu nhẹ lúc tụ lực, đậm rõ hơn khi cầu đang lao xuống
        const tp = this.worldToScreen(sb.tx, sb.tz);
        const aoePx = sb.radius * this.pxPerUnit;
        ctx.save();
        ctx.fillStyle = sb.launched ? 'rgba(59,130,246,0.11)' : 'rgba(59,130,246,0.04)';
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, aoePx, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = sb.launched ? 'rgba(147,197,253,0.72)' : 'rgba(96,165,250,0.34)';
        ctx.lineWidth = Math.max(1.5, 2.2 * es);
        ctx.setLineDash([9 * es, 7 * es]);
        ctx.lineDashOffset = -this.animTime * 34 * es;
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, aoePx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      // Vụ nổ Quả Cầu Kênh Khi (chớp trắng chói lòa lúc chạm đất + Frame 3 nổ xung kích tan mượt + vòng sóng 8m)
      if (this.earthSpiritExplodeFx) {
        const ef = this.earthSpiritExplodeFx;
        const sp = this.worldToScreen(ef.x, ef.z);
        const prog = Math.min(0.999, ef.timer / Math.max(0.01, ef.dur));
        const sbImg = getSkillVfxAnimImg('spirit_bomb');
        const d = (260 + Math.pow(prog, 0.68) * 460) * es;
        const alpha = Math.pow(Math.max(0, 1 - prog), 1.25);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (prog < 0.16) {
          const fAlpha = (1 - prog / 0.16) * 0.92;
          const fg = ctx.createRadialGradient(sp.x, sp.y, 8, sp.x, sp.y, 260 * es);
          fg.addColorStop(0, `rgba(255,255,255,${fAlpha.toFixed(2)})`);
          fg.addColorStop(0.45, `rgba(125,211,252,${(fAlpha * 0.75).toFixed(2)})`);
          fg.addColorStop(1, 'rgba(37,99,235,0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, 260 * es, 0, Math.PI * 2);
          ctx.fill();
        }
        if (sbImg.complete && sbImg.naturalWidth > 0) {
          ctx.imageSmoothingEnabled = false;
          ctx.globalCompositeOperation = 'source-over';
          drawSmoothStripFrame(ctx, sbImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, 3, sp.x - d / 2, sp.y - 16 * es - d / 2, d, d, false, alpha);
          ctx.globalCompositeOperation = 'lighter';
          drawSmoothStripFrame(ctx, sbImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, 3, sp.x - d / 2, sp.y - 16 * es - d / 2, d, d, false, alpha * 0.72);
        }
        const aoePx = 8 * this.pxPerUnit * (0.28 + prog * 0.78);
        ctx.strokeStyle = `rgba(191,219,254,${(alpha * 0.85).toFixed(2)})`;
        ctx.lineWidth = Math.max(2, 5 * es * (1 - prog * 0.65));
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, aoePx, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }
    // ======================= VFX 4-FRAME KỸ NĂNG TỘC FRIEZA =======================
    {
      const fs2 = this.pxPerUnit / 26;
      // Niệm Lực Bóp Nghẹt: vòng xoáy niệm lực tím quanh mục tiêu + tia nối từ Frieza
      if (this.friezaGrip) {
        const gr = this.friezaGrip;
        const gm = this.mobs.find((m) => m.id === gr.mobId && m.hp > 0);
        if (gm) {
          const sp = this.worldToScreen(gm.x, gm.z);
          const pp = this.worldToScreen(this.playerX, this.playerZ);
          const liftPx = (gm.liftY ?? 0) * fs2;
          const cy = sp.y - 34 * fs2 - liftPx;
          const tkImg = getSkillVfxAnimImg('frieza_telekinesis');
          const fade = gr.timer > gr.dur - 0.35 ? Math.max(0, (gr.dur - gr.timer) / 0.35) : 1;
          // Tia niệm lực tím từ bàn tay Frieza tới mục tiêu
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const grad = ctx.createLinearGradient(pp.x, pp.y - 44 * fs2, sp.x, cy);
          grad.addColorStop(0, `rgba(232, 121, 249, ${(0.65 * fade).toFixed(2)})`);
          grad.addColorStop(1, `rgba(168, 85, 247, ${(0.25 * fade).toFixed(2)})`);
          ctx.strokeStyle = grad;
          ctx.lineWidth = Math.max(2, (3 + Math.sin(this.animTime * 22) * 1.2) * fs2);
          ctx.setLineDash([10 * fs2, 6 * fs2]);
          ctx.lineDashOffset = -this.animTime * 60 * fs2;
          ctx.beginPath();
          ctx.moveTo(pp.x, pp.y - 44 * fs2);
          ctx.lineTo(sp.x, cy);
          ctx.stroke();
          ctx.setLineDash([]);
          const d = (gm.isBoss ? 160 : 112) * fs2;
          if (tkImg.complete && tkImg.naturalWidth > 0) {
            drawSmoothStripFrame(ctx, tkImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, (this.animTime * 10) % 4, sp.x - d / 2, cy - d / 2, d, d, true, 0.95 * fade);
          } else {
            // Fallback pixelFx: các vòng niệm lực tím siết quanh mục tiêu
            const rr = (gm.isBoss ? 46 : 30) * fs2;
            for (let k = 0; k < 3; k++) {
              const ang = this.animTime * 3.2 + k * 2.094;
              ctx.strokeStyle = `rgba(232, 121, 249, ${(0.85 * fade).toFixed(2)})`;
              ctx.lineWidth = Math.max(1.8, 2.6 * fs2);
              ctx.beginPath();
              ctx.ellipse(sp.x + Math.cos(ang) * rr * 0.55, cy + Math.sin(ang) * rr * 0.25, rr * 0.62, rr * 0.28, ang * 0.3, 0, Math.PI * 2);
              ctx.stroke();
            }
            const g = ctx.createRadialGradient(sp.x, cy, 2, sp.x, cy, rr * 1.2);
            g.addColorStop(0, `rgba(240, 171, 252, ${(0.35 * fade).toFixed(2)})`);
            g.addColorStop(1, 'rgba(168, 85, 247, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(sp.x, cy, rr * 1.2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
        }
      }
      // Nova Strike: quầng cầu khí tím quanh người + vệt lướt
      if (this.friezaNova) {
        const nv = this.friezaNova;
        const pp = this.worldToScreen(this.playerX, this.playerZ);
        const nsImg = getSkillVfxAnimImg('frieza_nova_strike');
        const d = 128 * fs2 * (1 + Math.sin(this.animTime * 30) * 0.05);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (nsImg.complete && nsImg.naturalWidth > 0) {
          drawSmoothStripFrame(ctx, nsImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, (this.animTime * 16) % 4, pp.x - d / 2, pp.y - 44 * fs2 - d / 2, d, d, true, 0.95);
        } else {
          const g = ctx.createRadialGradient(pp.x, pp.y - 40 * fs2, 3, pp.x, pp.y - 40 * fs2, 44 * fs2);
          g.addColorStop(0, 'rgba(255,255,255,0.95)');
          g.addColorStop(0.4, 'rgba(244,114,182,0.8)');
          g.addColorStop(1, 'rgba(147,51,234,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(pp.x, pp.y - 40 * fs2, 44 * fs2, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(232,121,249,0.8)';
          ctx.lineWidth = Math.max(2, 3 * fs2);
          ctx.beginPath();
          ctx.ellipse(pp.x, pp.y - 38 * fs2, 26 * fs2, 40 * fs2, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        void nv;
      }
      if (this.friezaNovaTrailFx) {
        const nf = this.friezaNovaTrailFx;
        const prog = Math.min(0.999, nf.timer / Math.max(0.01, nf.dur));
        const sp = this.worldToScreen(nf.x, nf.z);
        const alpha = Math.max(0, 1 - prog);
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = `rgba(232, 121, 249, ${(0.75 * alpha).toFixed(2)})`;
        ctx.lineWidth = Math.max(2, 6 * fs2 * alpha);
        const nv = this.friezaNova;
        const dirx = nv?.dx ?? 1;
        const dirz = nv?.dz ?? 0;
        ctx.beginPath();
        ctx.moveTo(sp.x - dirx * 14 * this.pxPerUnit, sp.y - 38 * fs2 - dirz * 6 * this.pxPerUnit);
        ctx.lineTo(sp.x - dirx * 2 * this.pxPerUnit, sp.y - 38 * fs2 - dirz * 0.8 * this.pxPerUnit);
        ctx.stroke();
        ctx.restore();
      }
      // Death Ball: tụ lực trên đầu -> bay tới điểm rơi
      if (this.friezaDeathBall && !this.friezaDeathBall.exploded) {
        const db = this.friezaDeathBall;
        const dbImg = getSkillVfxAnimImg('frieza_death_ball');
        const sp = this.worldToScreen(db.fx, db.fz);
        let oy = sp.y;
        let orbSize = 0;
        let fFrame = 0;
        if (!db.launched) {
          const p = Math.min(1, db.timer / Math.max(0.01, db.chargeDur));
          orbSize = (30 + p * 52) * fs2;
          oy = sp.y - (82 + p * 10) * fs2;
          fFrame = p * 1.6;
        } else {
          const p = Math.min(1, db.flyTimer / Math.max(0.01, db.flyDur));
          orbSize = 92 * fs2;
          oy = sp.y - (80 + Math.sin(p * Math.PI) * 50) * fs2;
          fFrame = 1.6 + p * 1.6;
        }
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (dbImg.complete && dbImg.naturalWidth > 0) {
          const d = orbSize * 2.3;
          drawSmoothStripFrame(ctx, dbImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, fFrame, sp.x - d / 2, oy - d / 2, d, d, false, 0.96);
        } else {
          const g = ctx.createRadialGradient(sp.x, oy, 2, sp.x, oy, orbSize);
          g.addColorStop(0, 'rgba(240,171,252,0.95)');
          g.addColorStop(0.3, 'rgba(126,34,206,0.92)');
          g.addColorStop(0.7, 'rgba(30,10,60,0.88)');
          g.addColorStop(1, 'rgba(20,6,40,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sp.x, oy, orbSize, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = 'rgba(232,121,249,0.85)';
          ctx.lineWidth = Math.max(1.5, 2.4 * fs2);
          ctx.beginPath();
          ctx.ellipse(sp.x, oy, orbSize * 0.86, orbSize * 0.36, this.animTime * 2.2, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
        const tp = this.worldToScreen(db.tx, db.tz);
        const aoePx = db.radius * this.pxPerUnit;
        ctx.save();
        ctx.strokeStyle = db.launched ? 'rgba(216,180,254,0.85)' : 'rgba(168,85,247,0.45)';
        ctx.lineWidth = Math.max(1.6, 2.4 * fs2);
        ctx.setLineDash([9 * fs2, 7 * fs2]);
        ctx.lineDashOffset = -this.animTime * 30 * fs2;
        ctx.beginPath();
        ctx.ellipse(tp.x, tp.y, aoePx, aoePx * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      // Vụ nổ Death Ball
      if (this.friezaDeathBallExplodeFx) {
        const ef = this.friezaDeathBallExplodeFx;
        const sp = this.worldToScreen(ef.x, ef.z);
        const prog = Math.min(0.999, ef.timer / Math.max(0.01, ef.dur));
        const dbImg = getSkillVfxAnimImg('frieza_death_ball');
        const d = (200 + prog * 500) * fs2;
        const alpha = prog > 0.65 ? Math.max(0, 1 - (prog - 0.65) / 0.35) : 1;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (dbImg.complete && dbImg.naturalWidth > 0) {
          drawSmoothStripFrame(ctx, dbImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, 2.2 + prog * 1.79, sp.x - d / 2, sp.y - 40 * fs2 - d / 2, d, d, false, alpha);
        } else {
          const g = ctx.createRadialGradient(sp.x, sp.y - 30 * fs2, 4, sp.x, sp.y - 30 * fs2, d * 0.5);
          g.addColorStop(0, `rgba(240,171,252,${(0.95 * alpha).toFixed(2)})`);
          g.addColorStop(0.35, `rgba(126,34,206,${(0.8 * alpha).toFixed(2)})`);
          g.addColorStop(1, 'rgba(20,6,40,0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y - 30 * fs2, d * 0.5, 0, Math.PI * 2);
          ctx.fill();
          const aoePx = 7.5 * this.pxPerUnit * (0.3 + prog * 0.7);
          ctx.strokeStyle = `rgba(216,180,254,${alpha.toFixed(2)})`;
          ctx.lineWidth = Math.max(2, 4.5 * fs2 * (1 - prog * 0.6));
          ctx.beginPath();
          ctx.ellipse(sp.x, sp.y, aoePx, aoePx * 0.42, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
      // Supernova: mặt trời lửa khổng lồ tụ trên đầu 1.25s -> lao xuống -> nổ tung
      if (this.friezaSupernova) {
        const sn = this.friezaSupernova;
        const snImg = getSkillVfxAnimImg('frieza_supernova');
        const pp = this.worldToScreen(this.playerX, this.playerZ);
        const tp = this.worldToScreen(sn.tx, sn.tz);
        if (sn.phase === 'charge') {
          const p = Math.min(1, sn.timer / Math.max(0.01, sn.chargeDur));
          const rise = Math.min(1, p / 0.45);
          const riseEase = 1 - Math.pow(1 - rise, 2.4);
          const sunSize = (30 + p * 84) * fs2 * (1 + Math.sin(this.animTime * 26) * 0.04);
          const oy = pp.y - (52 + riseEase * 95) * fs2;
          const ox = pp.x;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          if (snImg.complete && snImg.naturalWidth > 0) {
            const d = sunSize * 2.4;
            drawSmoothStripFrame(ctx, snImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, p * 2.6, ox - d / 2, oy - d / 2, d, d, false, 0.96);
          } else {
            const g = ctx.createRadialGradient(ox, oy, 2, ox, oy, sunSize);
            g.addColorStop(0, 'rgba(255,255,255,0.98)');
            g.addColorStop(0.3, 'rgba(253,224,71,0.95)');
            g.addColorStop(0.58, 'rgba(249,115,22,0.85)');
            g.addColorStop(0.82, 'rgba(190,24,93,0.65)');
            g.addColorStop(1, 'rgba(88,28,135,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(ox, oy, sunSize, 0, Math.PI * 2);
            ctx.fill();
            // Tia lửa hội tụ về quả cầu
            for (let i = 0; i < 8; i++) {
              const a = (i / 8) * Math.PI * 2 + this.animTime * 2.5;
              ctx.strokeStyle = `rgba(254,240,138,${(0.55 + p * 0.35).toFixed(2)})`;
              ctx.lineWidth = Math.max(1.5, 2.4 * fs2);
              ctx.beginPath();
              ctx.moveTo(ox + Math.cos(a) * sunSize * (1.25 - p * 0.35), oy + Math.sin(a) * sunSize * (1.25 - p * 0.35));
              ctx.lineTo(ox + Math.cos(a) * sunSize * 1.55, oy + Math.sin(a) * sunSize * 1.55);
              ctx.stroke();
            }
          }
          ctx.restore();
          // Vòng AoE 10m tại điểm rơi
          const aoePx = sn.radius * this.pxPerUnit;
          ctx.save();
          ctx.strokeStyle = `rgba(251,113,133,${(0.4 + p * 0.45).toFixed(2)})`;
          ctx.lineWidth = Math.max(1.8, 2.6 * fs2);
          ctx.setLineDash([10 * fs2, 7 * fs2]);
          ctx.lineDashOffset = -this.animTime * 36 * fs2;
          ctx.beginPath();
          ctx.ellipse(tp.x, tp.y, aoePx, aoePx * 0.42, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else if (sn.phase === 'fall') {
          const p = Math.min(1, sn.flyTimer / Math.max(0.01, sn.flyDur));
          const sx0 = pp.x;
          const sy0 = pp.y - 148 * fs2;
          const x = sx0 + (tp.x - sx0) * p;
          const y = sy0 + (tp.y - 34 * fs2 - sy0) * (p * p);
          const size = (114 + p * 26) * fs2;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          if (snImg.complete && snImg.naturalWidth > 0) {
            const d = size * 2.4;
            drawSmoothStripFrame(ctx, snImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, 2.6 + p, x - d / 2, y - d / 2, d, d, false, 0.98);
          } else {
            const g = ctx.createRadialGradient(x, y, 2, x, y, size);
            g.addColorStop(0, 'rgba(255,255,255,0.98)');
            g.addColorStop(0.3, 'rgba(253,224,71,0.95)');
            g.addColorStop(0.6, 'rgba(249,115,22,0.88)');
            g.addColorStop(0.85, 'rgba(190,24,93,0.6)');
            g.addColorStop(1, 'rgba(88,28,135,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(x, y, size, 0, Math.PI * 2);
            ctx.fill();
            // Đuôi lửa
            ctx.strokeStyle = 'rgba(253,224,71,0.75)';
            ctx.lineWidth = Math.max(3, 8 * fs2 * (1 - p * 0.5));
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x - (x - sx0) * 0.12, y - (y - sy0) * 0.18);
            ctx.stroke();
          }
          ctx.restore();
        } else {
          // exploded
          const prog = Math.min(0.999, sn.timer / 1.2);
          const d = (260 + prog * 760) * fs2;
          const alpha = prog > 0.6 ? Math.max(0, 1 - (prog - 0.6) / 0.4) : 1;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          if (snImg.complete && snImg.naturalWidth > 0) {
            drawSmoothStripFrame(ctx, snImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, 3.0 + prog * 0.99, tp.x - d / 2, tp.y - 40 * fs2 - d / 2, d, d, false, alpha);
          } else {
            const cy = tp.y - 34 * fs2;
            const g = ctx.createRadialGradient(tp.x, cy, 4, tp.x, cy, d * 0.5);
            g.addColorStop(0, `rgba(255,255,255,${(0.98 * alpha).toFixed(2)})`);
            g.addColorStop(0.28, `rgba(253,224,71,${(0.92 * alpha).toFixed(2)})`);
            g.addColorStop(0.55, `rgba(249,115,22,${(0.8 * alpha).toFixed(2)})`);
            g.addColorStop(0.8, `rgba(190,24,93,${(0.5 * alpha).toFixed(2)})`);
            g.addColorStop(1, 'rgba(88,28,135,0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(tp.x, cy, d * 0.5, 0, Math.PI * 2);
            ctx.fill();
            const aoePx = sn.radius * this.pxPerUnit * (0.3 + prog * 0.7);
            ctx.strokeStyle = `rgba(254,240,138,${alpha.toFixed(2)})`;
            ctx.lineWidth = Math.max(2, 5 * fs2 * (1 - prog * 0.6));
            ctx.beginPath();
            ctx.ellipse(tp.x, tp.y, aoePx, aoePx * 0.42, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
          ctx.restore();
        }
      }
    }
    // 4-frame VFX Huýt sáo (sóng âm xanh ngọc + nốt nhạc lan tỏa mượt mà)
    if (this.whistleFx) {
      const wf = this.whistleFx;
      const wImg = getSkillVfxAnimImg('whistle');
      if (wImg.complete && wImg.naturalWidth > 0) {
        const prog = Math.min(0.999, wf.timer / Math.max(0.01, wf.dur));
        const sp = this.worldToScreen(wf.x, wf.z);
        const d = (115 + prog * 185) * (this.pxPerUnit / 26);
        const alpha = prog > 0.72 ? Math.max(0, 1 - (prog - 0.72) / 0.28) : 0.94;
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        drawSmoothStripFrame(ctx, wImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, prog * 3.99, sp.x - d / 2, sp.y - 44 - d / 2, d, d, false, alpha);
        ctx.restore();
      }
    }
    const fxScale = this.pxPerUnit / 26;
    for (const ms of this.mobSlashes) {
      const sp = this.worldToScreen(ms.x, ms.z);
      this.pfxFront.drawClawSlash(sp.x, sp.y - 26 * fxScale, ms.dx, ms.dz, 1 - ms.life / ms.maxLife, ms.ramp, ms.scale * fxScale);
    }
    for (const pi of this.playerImpacts) {
      const sp = this.worldToScreen(pi.x, pi.z);
      this.pfxFront.drawPlayerHitImpact(sp.x, sp.y - 34 * fxScale, 1 - pi.life / pi.maxLife, pi.guarded, pi.seed, fxScale);
    }

    // Transformation Charge Sky Beam (UI) / Sky Lightning (SSJ/SSG) + Shockwave Rings on front layer
    if (this.transformSeq && !this.transformSeq.applied) {
      const pp = this.worldToScreen(this.playerX, this.playerZ);
      const prog = Math.min(1, this.transformSeq.timer / this.transformSeq.chargeDur);
      this.pfxFront.drawTransformChargeFX(pp.x, pp.y, this.transformSeq.targetForm, prog, this.animTime, fxScale);
    }
    this.pfxFront.composite(ctx);

    // Nhóm 1A: Hand-drawn 16-bit Flocking Seagulls soaring over Hang Rồng & Coastline
    {
      const bs = this.pxPerUnit / 26;
      const birdImg = mapAssets.birdFly;
      const birdReady = birdImg.complete && birdImg.naturalWidth > 0;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      for (const b of this.ambientBirds) {
        const bp = this.worldToScreen(b.x, b.z);
        if (bp.x < -80 || bp.x > w + 80 || bp.y < -100 || bp.y > h + 100) continue;
        const by = bp.y - b.alt * bs;
        // Far ground shadow
        ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
        ctx.beginPath();
        ctx.ellipse(bp.x + 12 * bs, bp.y + 4 * bs, 9 * bs, 3.2 * bs, 0, 0, Math.PI * 2);
        ctx.fill();
        if (birdReady) {
          const bw = 198;
          const bh = 150;
          const f = Math.floor(b.wingPhase * 0.95) % 4;
          const dh = 30 * bs;
          const dw = dh * (bw / bh);
          ctx.save();
          if (b.vx < 0) {
            ctx.translate(bp.x, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(birdImg, f * bw, 0, bw, bh, -dw / 2, by - dh / 2, dw, dh);
          } else {
            ctx.drawImage(birdImg, f * bw, 0, bw, bh, bp.x - dw / 2, by - dh / 2, dw, dh);
          }
          ctx.restore();
        }
      }
      ctx.restore();
    }

    // Nhóm 1B: Hand-drawn 16-bit Parallax Cumulus Clouds drifting gently when Flying!
    if (this.flightCloudAlpha > 0.01) {
      const atmoC = this.getAtmosphereInfo();
      const cloudImgs = [mapAssets.cloud0, mapAssets.cloud1, mapAssets.cloud2];
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      if (atmoC.nightAmt > 0.5) {
        ctx.filter = 'brightness(0.48) saturate(0.75) hue-rotate(15deg)';
      } else if (atmoC.sunsetAmt > 0.35) {
        ctx.filter = 'sepia(0.35) saturate(1.4) brightness(0.95)';
      } else if (atmoC.storm) {
        ctx.filter = 'brightness(0.68) saturate(0.65)';
      }
      const parX = -this.camX * this.pxPerUnit * 1.35;
      const parY = -this.camZ * this.pxPerUnit * 1.35;
      const wrapW = w + 380;
      const wrapH = h + 260;
      for (const c of this.flightClouds) {
        const cim = cloudImgs[c.variant];
        if (!cim.complete || cim.naturalWidth === 0) continue;
        const sx = ((((c.x + parX) % wrapW) + wrapW) % wrapW) - 190;
        const sy = ((((c.y + parY) % wrapH) + wrapH) % wrapH) - 130;
        ctx.globalAlpha = c.alpha * this.flightCloudAlpha;
        ctx.drawImage(cim, Math.round(sx), Math.round(sy), Math.round(c.w), Math.round(c.h));
      }
      ctx.restore();
    }

    // Nhóm 1C: Dynamic Day / Sunset / Night Atmospheric Wash + Warm Night Torchlight & Rainstorm!
    {
      const atmo = this.getAtmosphereInfo();
      if (atmo.sunsetAmt > 0.02 || atmo.nightAmt > 0.02 || atmo.storm) {
        ctx.save();
        if (atmo.sunsetAmt > 0.02) {
          ctx.fillStyle = `rgba(234, 88, 12, ${(0.16 * atmo.sunsetAmt).toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
        }
        if (atmo.nightAmt > 0.02) {
          ctx.fillStyle = `rgba(8, 15, 38, ${(0.44 * atmo.nightAmt).toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
        }
        if (atmo.storm) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
          ctx.fillRect(0, 0, w, h);
        }

        // Warm flickering torchlight pools at Hang Rồng entrance & glowing Dragon Balls in darkness!
        const darkMix = Math.max(atmo.nightAmt, atmo.storm ? 0.45 : 0);
        if (darkMix > 0.12) {
          ctx.globalCompositeOperation = 'lighter';
          const flick = 0.9 + Math.sin(this.animTime * 9.5) * 0.1;
          for (const tx of [-1.45, 1.45]) {
            const tp = this.worldToScreen(tx, 1.55);
            if (tp.x > -150 && tp.x < w + 150 && tp.y > -150 && tp.y < h + 150) {
              const tr = 96 * fxScale;
              const tg = ctx.createRadialGradient(tp.x, tp.y - 18 * fxScale, 4, tp.x, tp.y - 18 * fxScale, tr);
              tg.addColorStop(0, `rgba(253, 224, 71, ${(0.55 * darkMix * flick).toFixed(2)})`);
              tg.addColorStop(0.45, `rgba(249, 115, 22, ${(0.28 * darkMix * flick).toFixed(2)})`);
              tg.addColorStop(1, 'rgba(249, 115, 22, 0)');
              ctx.fillStyle = tg;
              ctx.beginPath();
              ctx.arc(tp.x, tp.y - 18 * fxScale, tr, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          for (const b of this.state.dragonBalls) {
            if (b.collected) continue;
            const bp = this.worldToScreen(b.x, b.z);
            const br = 38 * fxScale;
            const bg = ctx.createRadialGradient(bp.x, bp.y - 8 * fxScale, 2, bp.x, bp.y - 8 * fxScale, br);
            bg.addColorStop(0, `rgba(254, 240, 138, ${(0.48 * darkMix).toFixed(2)})`);
            bg.addColorStop(1, 'rgba(245, 158, 11, 0)');
            ctx.fillStyle = bg;
            ctx.beginPath();
            ctx.arc(bp.x, bp.y - 8 * fxScale, br, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      // Crisp diagonal pixel rain streaks + splash ripples + subtle lightning flash during Storm!
      if (atmo.storm) {
        ctx.save();
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.42)';
        ctx.lineWidth = 1.2;
        const rainT = this.animTime;
        for (let i = 0; i < 82; i++) {
          const seed = i * 97.31;
          const rx = (((seed * 19.7 - rainT * (260 + (i % 4) * 45)) % (w + 120)) + w + 120) % (w + 120) - 60;
          const ry = (((seed * 13.1 + rainT * (620 + (i % 5) * 70)) % (h + 120)) + h + 120) % (h + 120) - 60;
          const rlen = 13 + (i % 3) * 5;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - rlen * 0.34, ry + rlen);
          ctx.stroke();
        }
        // Subtle water splash rings
        ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
        for (let i = 0; i < 14; i++) {
          const sp = (rainT * 2.4 + i * 0.37) % 1;
          const sx = ((i * 193.7 + Math.floor(rainT * 2.4 + i * 0.37) * 71) % w);
          const sy = ((i * 137.3 + Math.floor(rainT * 2.4 + i * 0.37) * 53) % h);
          ctx.globalAlpha = (1 - sp) * 0.45;
          ctx.beginPath();
          ctx.ellipse(sx, sy, 2 + sp * 7, 1 + sp * 2.5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (this.lightningFlash > 0.02) {
          ctx.globalAlpha = this.lightningFlash * 0.32;
          ctx.fillStyle = '#e0f2fe';
          ctx.fillRect(0, 0, w, h);
        }
        ctx.restore();
      }
    }

    // Transformation Cinematic Overlays: Soft Edge Vignette (NO harsh circle!) + Floating Pebbles + Smooth Flash + Form Banner
    if (this.transformSeq) {
      const seq = this.transformSeq;
      const def = TRANSFORM_DEFS[seq.targetForm];
      const pp = this.worldToScreen(this.playerX, this.playerZ);

      if (!seq.applied) {
        const prog = Math.min(1, seq.timer / seq.chargeDur);
        const ease = 1 - Math.pow(1 - prog, 2);
        // 1) Subtle atmospheric radial dim around screen edges (NO hard circular spotlight or ring!)
        ctx.save();
        const grad = ctx.createRadialGradient(pp.x, pp.y - 28 * fxScale, 75 * fxScale, pp.x, pp.y - 28 * fxScale, Math.max(w, h) * 0.72);
        grad.addColorStop(0, `rgba(${def.flashRgb}, ${(0.07 * ease).toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(2, 6, 23, ${(0.18 * ease).toFixed(3)})`);
        grad.addColorStop(1, `rgba(2, 6, 23, ${(0.42 * ease).toFixed(3)})`);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();

        // 2) 14 Hand-drawn 16-bit floating rock & torn earth clod sprites lifting off the ground around Goku!
        const rockImg = getLevitateRocksAtlas();
        const rockOk = rockImg.complete && rockImg.naturalWidth > 0;
        ctx.save();
        for (const pb of seq.pebbles) {
          const gx = pp.x + Math.cos(pb.ang) * pb.dist * this.pxPerUnit;
          const gy = pp.y + Math.sin(pb.ang) * pb.dist * this.pxPerUnit * 0.42;
          const ry = gy - pb.h * this.pxPerUnit;
          const sz = Math.max(7, Math.round(pb.size * fxScale));
          const pa = Math.min(1, prog * 2.6);
          if (rockOk) {
            // Ground shadow directly beneath each levitating earth clod
            ctx.fillStyle = `rgba(0,0,0,${(0.30 * pa * Math.max(0.25, 1 - pb.h * 0.22)).toFixed(2)})`;
            ctx.beginPath();
            ctx.ellipse(gx, gy + 2 * fxScale, sz * 0.36, sz * 0.14, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.save();
            ctx.globalAlpha = pa;
            ctx.imageSmoothingEnabled = false;
            ctx.translate(gx, ry);
            ctx.rotate(pb.rot);
            ctx.drawImage(
              rockImg,
              pb.variant * LEVITATE_ROCK_CELL,
              0,
              LEVITATE_ROCK_CELL,
              LEVITATE_ROCK_CELL,
              -sz / 2,
              -sz / 2,
              sz,
              sz
            );
            ctx.restore();
          } else {
            ctx.globalAlpha = pa;
            ctx.fillStyle = pb.color;
            ctx.fillRect(Math.floor(gx - sz / 4), Math.floor(ry - sz / 4), sz / 2, sz / 2);
          }
        }
        ctx.restore();
      } else {
        // Post-burst smooth soft flash + glowing form title banner
        const postT = seq.timer - seq.chargeDur;
        if (postT < 0.45) {
          const flashAlpha = Math.pow(1 - postT / 0.45, 2.0) * 0.56;
          ctx.save();
          ctx.fillStyle = `rgba(${def.flashRgb}, ${flashAlpha.toFixed(3)})`;
          ctx.fillRect(0, 0, w, h);
          ctx.restore();
        }
        if (postT < seq.bannerDur) {
          const fadeIn = Math.min(1, postT / 0.18);
          const fadeOut = postT > seq.bannerDur - 0.45 ? Math.max(0, (seq.bannerDur - postT) / 0.45) : 1;
          const bAlpha = fadeIn * fadeOut;
          const popScale = 0.90 + 0.14 * Math.sin(Math.min(1, postT / 0.25) * Math.PI * 0.5);
          ctx.save();
          ctx.globalAlpha = bAlpha;
          ctx.translate(w / 2, h * 0.28);
          ctx.scale(popScale, popScale);
          ctx.textAlign = 'center';
          ctx.font = '900 32px system-ui, sans-serif';
          ctx.shadowColor = def.glow;
          ctx.shadowBlur = 20;
          ctx.lineWidth = 6;
          ctx.strokeStyle = '#0f172a';
          ctx.strokeText(def.label, 0, 0);
          ctx.fillStyle = def.color;
          ctx.fillText(def.label, 0, 0);
          ctx.font = '700 13px system-ui, sans-serif';
          ctx.shadowBlur = 8;
          ctx.lineWidth = 3;
          ctx.strokeText(def.viDesc, 0, 24);
          ctx.fillStyle = '#f8fafc';
          ctx.fillText(def.viDesc, 0, 24);
          ctx.restore();
        }
      }
    }

    // Smooth Open-World Region Entry Banner when walking across biome borders!
    if (this.zoneBanner) {
      const zb = this.zoneBanner;
      const fadeIn = Math.min(1, zb.timer / 0.35);
      const fadeOut = zb.timer > zb.dur - 0.55 ? Math.max(0, (zb.dur - zb.timer) / 0.55) : 1;
      const ba = fadeIn * fadeOut;
      ctx.save();
      ctx.globalAlpha = ba;
      ctx.textAlign = 'center';
      ctx.font = '900 26px system-ui, sans-serif';
      ctx.shadowColor = 'rgba(14,165,233,0.75)';
      ctx.shadowBlur = 16;
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#0f172a';
      ctx.strokeText(zb.title, w / 2, h * 0.22);
      ctx.fillStyle = '#fef08a';
      ctx.fillText(zb.title, w / 2, h * 0.22);
      ctx.font = '700 13px system-ui, sans-serif';
      ctx.shadowBlur = 6;
      ctx.lineWidth = 3;
      ctx.strokeText(zb.sub, w / 2, h * 0.22 + 22);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillText(zb.sub, w / 2, h * 0.22 + 22);
      ctx.restore();
    }

    // Knockout overlay banner when player HP hits 0
    if (this.playerDead) {
      const fade = Math.min(1, this.deathTimer / 0.45);
      ctx.save();
      ctx.fillStyle = `rgba(127, 29, 29, ${(0.24 * fade).toFixed(2)})`;
      ctx.fillRect(0, 0, w, h);
      const rem = Math.max(0, 4.0 - this.deathTimer).toFixed(1);
      const bw = 340;
      const bh = 74;
      const bx = (w - bw) / 2;
      const by = h * 0.24;
      ctx.fillStyle = `rgba(15, 23, 42, ${(0.88 * fade).toFixed(2)})`;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 12);
      ctx.fill();
      ctx.strokeStyle = `rgba(248, 113, 113, ${(0.85 * fade).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.textAlign = 'center';
      ctx.fillStyle = '#fca5a5';
      ctx.font = '800 18px system-ui, sans-serif';
      ctx.fillText('BẠN ĐÃ BỊ HẠ GỤC', w / 2, by + 32);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.fillText(`Tự động hồi sinh sau ${rem}s · Bấm Space để hồi sinh ngay`, w / 2, by + 54);
      ctx.restore();
    }
  }

  private drawAimIndicator(ctx: CanvasRenderingContext2D) {
    if (!this.aimingSkill) return;
    const aim = this.aimingSkill;
    const p = this.worldToScreen(this.playerX, this.playerZ);
    const lenPx = aim.range * this.pxPerUnit;
    const s = this.pxPerUnit / 26;

    // Target-selection indicator (Dịch Chuyển Tức Thời · phím 7: chọn chính xác 1 mục tiêu trong 18m gần con trỏ)
    if (aim.mode === 'target') {
      const cursor = this.getAimWorldPos() ?? { x: this.playerX, z: this.playerZ };
      let selected: MobEntity | null = null;
      let bestD = Infinity;
      ctx.save();
      const acc = aim.color || '#38bdf8';
      const accRgb = (al: number) => {
        const h = acc.replace('#', '');
        const full = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
        const n = parseInt(full, 16) || 0x38bdf8;
        return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${al})`;
      };
      const tDigit = aim.code.replace('Digit', '');

      // Vòng tầm dịch chuyển 18m quanh nhân vật
      ctx.strokeStyle = accRgb(0.36);
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.arc(p.x, p.y - 4 * s, lenPx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      // Hiện vòng xanh nhạt dưới các mục tiêu hợp lệ trong tầm 18m & tìm mục tiêu gần chuột nhất
      for (const m of this.mobs) {
        if (m.hp <= 0) continue;
        if (Math.hypot(m.x - this.playerX, m.z - this.playerZ) > aim.range) continue;
        const mp = this.worldToScreen(m.x, m.z);
        ctx.strokeStyle = accRgb(0.42);
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(mp.x, mp.y, (m.isBoss ? 40 : 24) * s, (m.isBoss ? 16 : 10) * s, 0, 0, Math.PI * 2);
        ctx.stroke();

        const dc = Math.hypot(m.x - cursor.x, m.z - cursor.z);
        if (dc < bestD) {
          bestD = dc;
          selected = m;
        }
      }

      if (selected) {
        const sp = this.worldToScreen(selected.x, selected.z);
        const pulse = 1 + Math.sin(this.animTime * 14) * 0.08;
        // Đường dịch chuyển chớp xanh từ nhân vật tới mục tiêu đã chọn
        ctx.strokeStyle = acc;
        ctx.lineWidth = 2.6;
        ctx.setLineDash([7, 5]);
        ctx.lineDashOffset = -this.animTime * 42;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y - 24 * s);
        ctx.lineTo(sp.x, sp.y - 24 * s);
        ctx.stroke();
        ctx.setLineDash([]);

        // Vòng khóa mục tiêu nổi bật + chữ thập
        const rx = (selected.isBoss ? 48 : 30) * s * pulse;
        const ry = (selected.isBoss ? 20 : 13) * s * pulse;
        ctx.fillStyle = accRgb(0.22);
        ctx.beginPath();
        ctx.ellipse(sp.x, sp.y, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = acc;
        ctx.lineWidth = 3.2;
        ctx.stroke();

        const badge = `${aim.label} → ${selected.name} (Nhả ${tDigit})`;
        ctx.font = `900 ${Math.max(11, Math.round(12 * s))}px "Segoe UI", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        const tw = ctx.measureText(badge).width + 18;
        const bx = sp.x - tw / 2;
        const by = sp.y - (selected.isBoss ? 120 : 88) * s;
        ctx.fillStyle = 'rgba(7, 15, 22, 0.88)';
        ctx.beginPath();
        ctx.roundRect(bx, by, tw, 22, 6);
        ctx.fill();
        ctx.strokeStyle = acc;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.fillText(badge, sp.x, by + 15);
      } else {
        const badge = `${aim.label}: KHÔNG CÓ MỤC TIÊU TRONG ${aim.range}m (Chuột phải hủy)`;
        ctx.font = `900 ${Math.max(11, Math.round(12 * s))}px "Segoe UI", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        const tw = ctx.measureText(badge).width + 18;
        const bx = p.x - tw / 2;
        const by = p.y - 115 * s;
        ctx.fillStyle = 'rgba(7, 15, 22, 0.85)';
        ctx.beginPath();
        ctx.roundRect(bx, by, tw, 22, 6);
        ctx.fill();
        ctx.strokeStyle = acc;
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#bae6fd';
        ctx.fillText(badge, p.x, by + 15);
      }

      ctx.restore();
      return;
    }

    // Ground-placement AoE indicator (Ma Phong Ba · phím Y hoặc Quả Cầu Kênh Khi · phím 5)
    if (aim.mode === 'ground') {
      const isMafuba = aim.slot === 10;
      const isFrieza = this.state.race === 'frieza';
      const isSupernova = isFrieza && aim.slot === 8;
      const aoeR = aim.aoeRadius ?? (isMafuba ? 9.0 : 8.0);
      const aoePx = aoeR * this.pxPerUnit;
      const pos = this.computeAimGroundPos(aim.range);
      const tp = this.worldToScreen(pos.x, pos.z);
      const strokeMain = isMafuba ? '#34d399' : isSupernova ? '#fb7185' : isFrieza ? '#a855f7' : '#38bdf8';
      const strokeSoft = isMafuba ? 'rgba(52, 211, 153, 0.34)' : isSupernova ? 'rgba(251, 113, 133, 0.36)' : isFrieza ? 'rgba(168, 85, 247, 0.36)' : 'rgba(56, 189, 248, 0.36)';
      const fill0 = isMafuba ? 'rgba(16, 185, 129, 0.30)' : isSupernova ? 'rgba(251, 113, 133, 0.30)' : isFrieza ? 'rgba(126, 34, 206, 0.30)' : 'rgba(56, 189, 248, 0.28)';
      const fillMid = isMafuba ? 'rgba(16, 185, 129, 0.14)' : isSupernova ? 'rgba(249, 115, 22, 0.16)' : isFrieza ? 'rgba(88, 28, 135, 0.18)' : 'rgba(37, 99, 235, 0.14)';
      const fillEdge = isMafuba ? 'rgba(52, 211, 153, 0.28)' : isSupernova ? 'rgba(251, 113, 133, 0.30)' : isFrieza ? 'rgba(192, 132, 252, 0.30)' : 'rgba(96, 165, 250, 0.30)';
      const pulseRgb = isMafuba ? '110, 231, 183' : isSupernova ? '251, 146, 60' : isFrieza ? '216, 180, 254' : '147, 197, 253';
      const accentRing = isMafuba ? 'rgba(250, 204, 21, 0.55)' : isSupernova ? 'rgba(254, 240, 138, 0.65)' : isFrieza ? 'rgba(232, 121, 249, 0.65)' : 'rgba(224, 242, 254, 0.65)';

      ctx.save();

      // 1. Vòng giới hạn tầm đặt / ném quanh nhân vật
      ctx.strokeStyle = strokeSoft;
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      ctx.beginPath();
      ctx.arc(p.x, p.y - 4 * s, lenPx, 0, Math.PI * 2);
      ctx.stroke();

      // Đường nối mờ từ nhân vật tới tâm kỹ năng
      ctx.strokeStyle = strokeSoft;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 6]);
      ctx.beginPath();
      ctx.moveTo(p.x, p.y - 4 * s);
      ctx.lineTo(tp.x, tp.y);
      ctx.stroke();
      ctx.setLineDash([]);

      // 2. Vùng tầm ảnh hưởng AoE quanh con trỏ
      const grad = ctx.createRadialGradient(tp.x, tp.y, aoePx * 0.08, tp.x, tp.y, aoePx);
      grad.addColorStop(0, fill0);
      grad.addColorStop(0.68, fillMid);
      grad.addColorStop(1, fillEdge);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(tp.x, tp.y, aoePx, 0, Math.PI * 2);
      ctx.fill();

      // Viền ngoài phát sáng của vùng ảnh hưởng
      ctx.strokeStyle = strokeMain;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.arc(tp.x, tp.y, aoePx, 0, Math.PI * 2);
      ctx.stroke();

      // 2 vòng sóng năng lượng (Ma Phong Ba co vào tâm hút; Quả Cầu Kênh Khi lan tỏa sóng nổ ra ngoài)
      for (let i = 0; i < 2; i++) {
        const phase = (this.animTime * 0.9 + i * 0.5) % 1;
        const rWave = isMafuba ? aoePx * (1 - phase) : aoePx * phase;
        ctx.strokeStyle = `rgba(${pulseRgb}, ${(1 - Math.abs(phase - 0.5) * 2) * 0.65})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(tp.x, tp.y, Math.max(8 * s, rWave), 0, Math.PI * 2);
        ctx.stroke();
      }

      // Vòng nét đứt xoay nhẹ quanh mép trong
      ctx.save();
      ctx.translate(tp.x, tp.y);
      ctx.rotate(this.animTime * 0.8);
      ctx.strokeStyle = accentRing;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([10, 12]);
      ctx.beginPath();
      ctx.arc(0, 0, aoePx * 0.94, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 3. Highlight đỏ các mục tiêu đang nằm trong tầm ảnh hưởng
      let inRangeCount = 0;
      for (const m of this.mobs) {
        if (m.hp <= 0) continue;
        if (Math.hypot(m.x - pos.x, m.z - pos.z) <= aoeR) {
          inRangeCount++;
          const mp = this.worldToScreen(m.x, m.z);
          const pulse = 1 + Math.sin(this.animTime * 14) * 0.08;
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.ellipse(mp.x, mp.y, (m.isBoss ? 44 : 26) * s * pulse, (m.isBoss ? 18 : 11) * s * pulse, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // 4. Xem trước hình ảnh đúng của từng chiêu tại tâm đặt/rơi
      if (isMafuba) {
        const mImg = getSkillVfxAnimImg('mafuba');
        if (mImg.complete && mImg.naturalWidth > 0) {
          const d = 148 * s;
          ctx.imageSmoothingEnabled = false;
          drawSmoothStripFrame(ctx, mImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, 0, tp.x - d / 2, tp.y + 10 * s - d * 0.86, d, d, false, 0.78);
        }
      } else if (isFrieza) {
        // Frieza: xem trước Death Ball / Supernova tại tâm ngắm
        const fImg = getSkillVfxAnimImg(isSupernova ? 'frieza_supernova' : 'frieza_death_ball');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (fImg.complete && fImg.naturalWidth > 0) {
          const d = 124 * s * (0.94 + Math.sin(this.animTime * 8) * 0.06);
          ctx.imageSmoothingEnabled = false;
          drawSmoothStripFrame(ctx, fImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, 1, tp.x - d / 2, tp.y - d / 2, d, d, false, 0.55);
        }
        ctx.restore();
        ctx.strokeStyle = isSupernova ? '#fde68a' : '#e9d5ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tp.x - 14 * s, tp.y);
        ctx.lineTo(tp.x + 14 * s, tp.y);
        ctx.moveTo(tp.x, tp.y - 14 * s);
        ctx.lineTo(tp.x, tp.y + 14 * s);
        ctx.stroke();
      } else {
        // Quả Cầu Kênh Khi: tâm ngắm chữ thập + bóng cầu xanh lam mờ trên điểm rơi
        const sbImg = getSkillVfxAnimImg('spirit_bomb');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        if (sbImg.complete && sbImg.naturalWidth > 0) {
          const d = 112 * s * (0.94 + Math.sin(this.animTime * 8) * 0.06);
          ctx.imageSmoothingEnabled = false;
          drawSmoothStripFrame(ctx, sbImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, 1, tp.x - d / 2, tp.y - d / 2, d, d, false, 0.55);
        }
        ctx.restore();
        ctx.strokeStyle = '#e0f2fe';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(tp.x - 14 * s, tp.y);
        ctx.lineTo(tp.x + 14 * s, tp.y);
        ctx.moveTo(tp.x, tp.y - 14 * s);
        ctx.lineTo(tp.x, tp.y + 14 * s);
        ctx.stroke();
      }

      // Nhãn hướng dẫn + số mục tiêu trong vùng ảnh hưởng
      const badge = isMafuba
        ? (inRangeCount > 0
            ? `🏺 MA PHONG BA · ${inRangeCount} mục tiêu (Nhả Y đặt)`
            : `🏺 ĐẶT HŨ MA PHONG BA (Nhả Y · Chuột phải hủy)`)
        : isFrieza
        ? (isSupernova
            ? (inRangeCount > 0
                ? `🔥 SUPERNOVA · ${inRangeCount} mục tiêu (Nhả 9 giáng)`
                : `🔥 CHỌN ĐIỂM RƠI SUPERNOVA (Nhả 9 · Chuột phải hủy)`)
            : (inRangeCount > 0
                ? `🟣 DEATH BALL · ${inRangeCount} mục tiêu (Nhả 5 ném)`
                : `🟣 CHỌN ĐIỂM RƠI DEATH BALL (Nhả 5 · Chuột phải hủy)`))
        : (inRangeCount > 0
            ? `🔵 QUẢ CẦU KÊNH KHI · ${inRangeCount} mục tiêu (Nhả 5 ném)`
            : `🔵 CHỌN ĐIỂM RƠI QUẢ CẦU KÊNH KHI (Nhả 5 · Chuột phải hủy)`);
      ctx.font = `900 ${Math.max(11, Math.round(12 * s))}px "Segoe UI", system-ui, sans-serif`;
      ctx.textAlign = 'center';
      const tw = ctx.measureText(badge).width + 18;
      const bx = tp.x - tw / 2;
      const by = tp.y - aoePx - 28;
      ctx.fillStyle = 'rgba(7, 15, 22, 0.86)';
      ctx.beginPath();
      ctx.roundRect(bx, by, tw, 22, 6);
      ctx.fill();
      ctx.strokeStyle = strokeMain;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = inRangeCount > 0 ? '#fde047' : (isMafuba ? '#a7f3d0' : '#bae6fd');
      ctx.fillText(badge, tp.x, by + 15);

      ctx.restore();
      return;
    }

    const halfW = aim.halfWidth * this.pxPerUnit;
    const ang = Math.atan2(aim.dz, aim.dx);

    ctx.save();

    // Subtle range boundary ring around player (airy hairline tactical ring)
    ctx.strokeStyle = aim.color;
    ctx.globalAlpha = 0.14;
    ctx.lineWidth = 1.3;
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(p.x, p.y - 6 * s, lenPx, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Highlight any mobs currently inside the aimed skillshot corridor!
    ctx.globalAlpha = 0.85;
    for (const m of this.mobs) {
      if (m.hp <= 0) continue;
      const rx = m.x - this.playerX;
      const rz = m.z - this.playerZ;
      const along = rx * aim.dx + rz * aim.dz;
      const perp = Math.abs(-rx * aim.dz + rz * aim.dx);
      const mobPad = m.isBoss ? 1.5 : 0.9;
      if (along >= 0 && along <= aim.range && perp <= aim.halfWidth + mobPad) {
        const mp = this.worldToScreen(m.x, m.z);
        const pulse = 1 + Math.sin(this.animTime * 14) * 0.08;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(mp.x, mp.y, (m.isBoss ? 44 : 26) * s * pulse, (m.isBoss ? 18 : 11) * s * pulse, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Sleek translucent MOBA/ARPG tactical skillshot corridor (glassy gradient + hairline rails + delicate chevrons + diamond tip)
    ctx.translate(p.x, p.y - 6 * s);
    ctx.rotate(ang);

    const startX = 16 * s;
    const tipLen = Math.min(28 * s, lenPx * 0.14);
    const bodyLen = Math.max(startX + 10 * s, lenPx - tipLen);

    // 1. Soft airy translucent fill fading smoothly from character toward the tip
    const fillGrad = ctx.createLinearGradient(startX, 0, lenPx, 0);
    fillGrad.addColorStop(0, 'rgba(255,255,255,0)');
    fillGrad.addColorStop(0.18, aim.glow);
    fillGrad.addColorStop(0.84, aim.glow);
    fillGrad.addColorStop(1, 'rgba(255,255,255,0.22)');
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = fillGrad;
    ctx.beginPath();
    ctx.moveTo(startX, -halfW * 0.88);
    ctx.lineTo(bodyLen, -halfW * 0.88);
    ctx.lineTo(lenPx, 0);
    ctx.lineTo(bodyLen, halfW * 0.88);
    ctx.lineTo(startX, halfW * 0.88);
    ctx.closePath();
    ctx.fill();

    // 2. Hairline glowing twin rails + tapered chevron tip (no chunky cartoon arrow border!)
    const railGrad = ctx.createLinearGradient(startX, 0, lenPx, 0);
    railGrad.addColorStop(0, 'rgba(255,255,255,0)');
    railGrad.addColorStop(0.14, aim.color);
    railGrad.addColorStop(0.88, aim.color);
    railGrad.addColorStop(1, '#ffffff');
    ctx.globalAlpha = 0.62;
    ctx.strokeStyle = railGrad;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(startX, -halfW * 0.88);
    ctx.lineTo(bodyLen, -halfW * 0.88);
    ctx.lineTo(lenPx, 0);
    ctx.lineTo(bodyLen, halfW * 0.88);
    ctx.lineTo(startX, halfW * 0.88);
    ctx.stroke();

    // 3. Fine dotted center sightline
    ctx.globalAlpha = 0.28;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.1;
    ctx.setLineDash([4 * s, 8 * s]);
    ctx.lineDashOffset = -this.animTime * 75 * s;
    ctx.beginPath();
    ctx.moveTo(startX + 6 * s, 0);
    ctx.lineTo(lenPx - 10 * s, 0);
    ctx.stroke();
    ctx.setLineDash([]);

    // 4. Slender flowing energy chevrons (subtle & refined)
    const spacing = 48 * s;
    const offset = (this.animTime * 135 * s) % spacing;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (let cx = startX + 14 * s + offset; cx < bodyLen - 4 * s; cx += spacing) {
      const a = Math.sin(((cx - startX) / Math.max(1, bodyLen - startX)) * Math.PI) * 0.44;
      if (a <= 0.04) continue;
      ctx.globalAlpha = a;
      const cw = Math.min(halfW * 0.48, 13 * s);
      ctx.beginPath();
      ctx.moveTo(cx - 8 * s, -cw);
      ctx.lineTo(cx, 0);
      ctx.lineTo(cx - 8 * s, cw);
      ctx.stroke();
    }

    // 5. Crisp glowing diamond reticle at max range tip
    ctx.globalAlpha = 0.72;
    ctx.fillStyle = '#ffffff';
    const dr = 4.2 * s;
    ctx.beginPath();
    ctx.moveTo(lenPx + dr, 0);
    ctx.lineTo(lenPx, -dr * 0.85);
    ctx.lineTo(lenPx - dr, 0);
    ctx.lineTo(lenPx, dr * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Clean sleek translucent pill label under feet
    ctx.save();
    ctx.font = '700 10.5px "Segoe UI", system-ui, sans-serif';
    ctx.textAlign = 'center';
    const label = `${aim.label} · Thả để tung`;
    const tw = ctx.measureText(label).width + 16;
    const bx = p.x - tw / 2;
    const by = p.y + 18 * s;
    ctx.fillStyle = 'rgba(7, 12, 24, 0.62)';
    ctx.beginPath();
    ctx.roundRect(bx, by, tw, 19, 9);
    ctx.fill();
    ctx.strokeStyle = aim.color;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(label, p.x, by + 14);
    ctx.restore();
  }

  private drawDragonCave(ctx: CanvasRenderingContext2D) {
    const c = this.worldToScreen(0, -1.8);
    const s = this.pxPerUnit / 26;
    const caveImg = getMapAssets().cave;

    if (caveImg.complete && caveImg.naturalWidth > 0) {
      const ch = 365 * s;
      const cw = ch * (caveImg.naturalWidth / caveImg.naturalHeight);
      const cx = c.x - cw / 2;
      const cy = c.y - ch + 26 * s;

      // Ground contact shadow beneath the Dragon Cave boulders
      ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
      ctx.beginPath();
      ctx.ellipse(c.x, c.y + 4 * s, cw * 0.44, 22 * s, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(caveImg, cx, cy, cw, ch);

      // Subtle living emerald glow pulse on the dragon's carved eyes
      const eyeGlow = 0.28 + Math.sin(this.animTime * 3.2) * 0.14;
      ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = `rgba(74, 222, 128, ${eyeGlow})`;
      for (const ex of [-27, 27]) {
        ctx.beginPath();
        ctx.ellipse(c.x + ex * s, cy + ch * 0.42, 15 * s, 9 * s, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Drifting emerald-cyan dragon mist wisps curling out of the dark cave mouth
      const ps = Math.max(2, Math.round(3 * s));
      for (let wi = 0; wi < 6; wi++) {
        const life = (this.animTime * 0.42 + wi * 0.17) % 1;
        const wx = c.x + Math.sin(life * 5.2 + wi * 1.7) * (12 + life * 16) * s;
        const wy = c.y - (8 + life * 54) * s;
        const wa = Math.sin(life * Math.PI) * 0.34;
        ctx.fillStyle = `rgba(110, 231, 183, ${wa.toFixed(2)})`;
        const wSize = Math.round((6 + life * 8) * s);
        ctx.fillRect(Math.floor(wx - wSize / 2), Math.floor(wy), wSize, ps * 2);
      }

      // Twin PixelFX ancient fire braziers flanking the dragon jaws
      ctx.globalCompositeOperation = 'source-over';
      for (const side of [-1, 1]) {
        const bx = Math.floor(c.x + side * 66 * s);
        const by = Math.floor(c.y - 10 * s);
        // Stone brazier stand
        ctx.fillStyle = '#292524';
        ctx.fillRect(bx - ps * 2, by - ps * 3, ps * 4, ps * 4);
        ctx.fillStyle = '#57534e';
        ctx.fillRect(bx - ps * 2, by - ps * 4, ps * 4, ps);
        // Authentic PixelFX dual-buffer fire flame
        this.pfxFront.drawFire(bx, by - ps * 4, 0.72 * s, this.animTime, 100 + side * 13, 1);
      }
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.scale(s, s);
    ctx.fillStyle = '#47434b';
    ctx.fillRect(-150, -160, 300, 160);
    ctx.restore();
  }

  private getOccludedAlpha(key: string, propX: number, propZ: number, halfW: number, behindDepth: number): number {
    const behind = this.playerZ < propZ && propZ - this.playerZ < behindDepth;
    const horiz = Math.abs(this.playerX - propX) < halfW;
    const target = behind && horiz ? 0.38 : 1.0;
    const cur = this.propAlpha.get(key) ?? 1.0;
    const next = cur + (target - cur) * 0.18;
    const clamped = Math.abs(next - target) < 0.005 ? target : next;
    this.propAlpha.set(key, clamped);
    return clamped;
  }

  private drawPixelFlame(ctx: CanvasRenderingContext2D, x: number, y: number, ps: number, seed: number) {
    const flick = Math.floor(this.animTime * 13 + seed * 3.1) % 3;
    const fh = (4 + flick) * ps;
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(ix - ps * 2, iy - fh + ps, ps * 4, fh - ps);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(ix - ps, iy - fh - ps, ps * 2, fh);
    ctx.fillStyle = '#facc15';
    ctx.fillRect(ix - ps, iy - fh + ps, ps * 2, Math.max(ps, fh - ps * 2));
    ctx.fillStyle = '#fef9c3';
    ctx.fillRect(ix - Math.floor(ps / 2), iy - ps * 2, ps, ps * 2);
  }

  /** Projects a crisp real-time directional sun-cast silhouette shadow onto the ground (sun at upper-left -> shadow falls bottom-right).
   *  Feet (y=0) stay 100% anchored to (footX, footY); lifted/flying sprites offset cleanly along the sun ray! */
  private drawSilhouetteShadow(
    ctx: CanvasRenderingContext2D,
    img: CanvasImageSource,
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    footX: number,
    footY: number,
    drawW: number,
    drawH: number,
    footPad: number,
    flipX = false,
    liftPx = 0,
    alpha = 0.24
  ) {
    const sil = getBlackSilhouette(img);
    if (!sil) return;
    const sunC = -0.52; // horizontal shear: height above ground shifts shadow to the RIGHT
    const sunD = -0.28; // vertical projection: flattens silhouette onto the ground sloping slightly DOWN-RIGHT
    const liftOx = liftPx * 0.52;
    const liftOy = liftPx * 0.28;
    ctx.save();
    ctx.globalAlpha = liftPx > 2 ? alpha * 0.72 : alpha;
    ctx.imageSmoothingEnabled = false;
    ctx.translate(footX + liftOx, footY + liftOy);
    ctx.transform(1, 0, sunC, sunD, 0, 0);
    if (flipX) ctx.scale(-1, 1);
    ctx.drawImage(sil, sx, sy, sw, sh, -drawW / 2, -drawH + footPad, drawW, drawH);
    ctx.restore();
  }

  private drawDragonTusk(ctx: CanvasRenderingContext2D, tk: TuskProp) {
    const p = this.worldToScreen(tk.x, tk.z);
    const s = this.pxPerUnit / 26;
    const ps = Math.max(2, Math.round(3 * s));

    // Broken tusk: real forged 16-bit mossy boulders + jagged broken ivory stub!
    if (tk.broken) {
      const bImg = getMapAssets().tuskBroken;
      if (bImg.complete && bImg.naturalWidth > 0) {
        const th = 116 * s;
        const tw = th * (bImg.naturalWidth / bImg.naturalHeight);
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 2 * s, 28 * s, 9 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        if (tk.side < 0) {
          ctx.translate(p.x, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(bImg, -tw / 2, p.y - th + 8 * s, tw, th);
        } else {
          ctx.drawImage(bImg, p.x - tw / 2, p.y - th + 8 * s, tw, th);
        }
        ctx.restore();
      }
      return;
    }

    const img = getMapAssets().tusk;
    if (!img.complete || img.naturalWidth === 0) return;
    const th = 116 * s;
    const tw = th * (img.naturalWidth / img.naturalHeight);
    const alpha = this.getOccludedAlpha(`tusk_${tk.x}_${tk.z}`, tk.x, tk.z, 2.1, 4.4);
    const shakeX = tk.hitShake > 0 ? Math.sin(this.animTime * 75) * 4 * s * (tk.hitShake / 0.28) : 0;

    this.drawSilhouetteShadow(ctx, img, 0, 0, img.naturalWidth, img.naturalHeight, p.x + shakeX, p.y, tw, th, 8 * s, tk.side < 0, 0, 0.25);
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.imageSmoothingEnabled = false;
    // Flip left-side tusk so both tusks curve dramatically inward framing the road
    if (tk.side < 0) {
      ctx.translate(p.x + shakeX, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(img, -tw / 2, p.y - th + 8 * s, tw, th);
    } else {
      ctx.drawImage(img, p.x + shakeX - tw / 2, p.y - th + 8 * s, tw, th);
    }
    ctx.restore();

    // Visible crack + flames if damaged/burning
    if (tk.hp < tk.maxHp) {
      ctx.strokeStyle = '#1c1917';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x - 5 * s, p.y - 42 * s);
      ctx.lineTo(p.x + 2 * s, p.y - 32 * s);
      ctx.lineTo(p.x - 3 * s, p.y - 22 * s);
      ctx.stroke();
    }
    if (tk.burnTimer > 0) {
      const fInt = Math.min(1, tk.burnTimer / 1.2);
      this.pfxFront.drawFire(p.x, p.y - 22 * s, 0.85 * s, this.animTime, 200 + tk.z, fInt);
    }

    // Grounded grass blades + slow rising ancient Ki dust motes around tusk base
    ctx.fillStyle = '#3b8c32';
    ctx.fillRect(Math.floor(p.x - 18 * s), Math.floor(p.y - 2 * s), ps, ps * 2);
    ctx.fillStyle = '#65b849';
    ctx.fillRect(Math.floor(p.x + 15 * s), Math.floor(p.y - 1 * s), ps, ps + 1);
    for (let mi = 0; mi < 2; mi++) {
      const life = (this.animTime * 0.45 + mi * 0.5 + tk.z * 0.1) % 1;
      const mx = p.x + Math.sin(life * 5 + tk.side + mi * 2) * 14 * s;
      const my = p.y - (10 + life * 58) * s;
      const ma = Math.sin(life * Math.PI) * 0.65;
      ctx.fillStyle = `rgba(186, 230, 253, ${ma.toFixed(2)})`;
      ctx.fillRect(Math.floor(mx), Math.floor(my), ps, ps);
    }
  }

  private drawPixelLeaf(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    ps: number,
    rotPhase: number,
    cMain: string,
    cDark: string,
    alpha: number
  ) {
    if (alpha <= 0.02) return;
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const p = Math.max(1, Math.round(ps));
    ctx.save();
    ctx.globalAlpha = alpha;
    // 4 crisp 16-bit pixel-art leaf silhouettes (flat, tilted right, edge-on tumble, tilted left)
    if (rotPhase === 0) {
      // Tapered horizontal leaf (4x2 px)
      ctx.fillStyle = cDark;
      ctx.fillRect(ix - p * 2, iy, p * 4, p);
      ctx.fillStyle = cMain;
      ctx.fillRect(ix - p, iy - p, p * 2, p);
      ctx.fillRect(ix, iy, p, p);
    } else if (rotPhase === 1) {
      // Diagonal down-right leaf
      ctx.fillStyle = cDark;
      ctx.fillRect(ix - p, iy - p, p * 2, p);
      ctx.fillRect(ix, iy, p * 2, p);
      ctx.fillStyle = cMain;
      ctx.fillRect(ix - p, iy - p, p, p);
      ctx.fillRect(ix, iy, p, p);
    } else if (rotPhase === 2) {
      // Edge-on thin glint during air flip
      ctx.fillStyle = cMain;
      ctx.fillRect(ix - p, iy, p * 3, p);
      ctx.fillStyle = cDark;
      ctx.fillRect(ix + p, iy, p, p);
    } else {
      // Diagonal down-left leaf
      ctx.fillStyle = cDark;
      ctx.fillRect(ix, iy - p, p * 2, p);
      ctx.fillRect(ix - p, iy, p * 2, p);
      ctx.fillStyle = cMain;
      ctx.fillRect(ix, iy - p, p, p);
      ctx.fillRect(ix - p, iy, p, p);
    }
    ctx.restore();
  }

  private drawTree(ctx: CanvasRenderingContext2D, t: TreeProp, pal: ThemePalette, idx = 0) {
    const p = this.worldToScreen(t.x, t.z);
    const s = (this.pxPerUnit / 26) * t.scale;
    const psFlame = Math.max(2, Math.round(3 * s));

    // Cut / fallen burning tree state: real forged 16-bit stump + fallen tree lying on the grass & burning!
    const isPine = (idx & 1) === 1;
    const mapAssets = getMapAssets();
    const swayAtlas = isPine ? mapAssets.treePineSway : mapAssets.treeRoundSway;
    const staticImg = isPine ? mapAssets.treePine : mapAssets.treeRound;
    const th = (isPine ? 228 : 244) * s;

    if (t.state === 'stump') {
      const stumpImg = isPine ? mapAssets.treePineStump : mapAssets.treeRoundStump;
      // 1. Real forged pixel-art stump & roots firmly planted
      if (stumpImg.complete && stumpImg.naturalWidth > 0) {
        const tw = th * (stumpImg.naturalWidth / stumpImg.naturalHeight);
        ctx.fillStyle = 'rgba(0,0,0,0.26)';
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 3 * s, 26 * s, 9 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(stumpImg, p.x - tw / 2, p.y - th + 12 * s, tw, th);
        ctx.restore();
      }
      // 2. Fallen tree trunk & canopy stays lying horizontally on the grass next to its roots until regrowth!
      const elapsedSinceFall = 22 - t.respawnTimer;
      if (staticImg.complete && staticImg.naturalWidth > 0) {
        const tw = th * (staticImg.naturalWidth / staticImg.naturalHeight);
        const fade = t.respawnTimer > 1.2 ? 1 : Math.max(0, t.respawnTimer / 1.2);
        // Subtle ground bounce right after landing
        const bounce = elapsedSinceFall < 0.25 ? Math.sin((elapsedSinceFall / 0.25) * Math.PI) * 0.06 : 0;
        const lieAng = t.fallDir * (Math.PI * 0.47 - bounce);
        const pivotY = p.y - 16 * s;

        // Ground shadow beneath the fallen canopy
        ctx.save();
        ctx.globalAlpha = 0.26 * fade;
        ctx.fillStyle = '#000';
        ctx.beginPath();
        ctx.ellipse(p.x + t.fallDir * 78 * s, p.y + 4 * s, 72 * s, 22 * s, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Draw fallen upper tree: bare charred skeleton underneath while green leaves burn away to ash!
        const burntImg = isPine ? mapAssets.treePineBurnt : mapAssets.treeRoundBurnt;
        const leafRemain = Math.max(0, 1 - elapsedSinceFall / 1.8);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.translate(p.x + t.fallDir * 12 * s, pivotY);
        ctx.rotate(lieAng);
        const cutFrac = isPine ? 0.84 : 0.80;
        const drawH = th * cutFrac;
        if (burntImg.complete && burntImg.naturalWidth > 0) {
          ctx.globalAlpha = fade;
          ctx.drawImage(burntImg, 0, 0, burntImg.naturalWidth, Math.floor(burntImg.naturalHeight * cutFrac), -tw / 2, -drawH, tw, drawH);
        }
        if (leafRemain > 0.02) {
          const srcH = Math.floor(staticImg.naturalHeight * cutFrac);
          ctx.globalAlpha = fade * leafRemain;
          ctx.drawImage(staticImg, 0, 0, staticImg.naturalWidth, srcH, -tw / 2, -drawH, tw, drawH);
        }
        ctx.restore();

        // Compact natural PixelFX flames burning along the bare charred fallen branches!
        if (t.burnTimer > 0 && fade > 0.2) {
          const fInt = Math.min(1, t.burnTimer / 1.8) * fade;
          this.pfxFront.drawFire(p.x + t.fallDir * 38 * s, p.y - 4 * s, 0.72 * s, this.animTime, idx * 7 + 1, fInt);
          this.pfxFront.drawFire(p.x + t.fallDir * 78 * s, p.y - 8 * s, 0.82 * s, this.animTime, idx * 7 + 2, fInt);
          this.pfxFront.drawFire(p.x + t.fallDir * 112 * s, p.y - 2 * s, 0.58 * s, this.animTime, idx * 7 + 3, fInt);
        }
      }
      return;
    }

    if (swayAtlas.complete && swayAtlas.naturalWidth > 0) {
      const cw = isPine ? 283 : 279;
      const ch = 378;
      const frame = Math.floor(this.animTime * 8.5 + idx * 1.9) % 12;
      const tw = th * (cw / ch);
      const shakeX = t.hitShake > 0 ? Math.sin(this.animTime * 72) * 5 * s * (t.hitShake / 0.34) : 0;

      // Real directional sun-cast silhouette shadow of the swaying tree canopy & trunk across the meadow!
      this.drawSilhouetteShadow(ctx, swayAtlas, frame * cw, 0, cw, ch, p.x + shakeX, p.y, tw, th, 8 * s, false, 0, 0.22);

      // Scattered 16-bit pixel fallen leaves resting naturally on the grass under the tree canopy
      const leafPalette = isPine
        ? [
            ['#166534', '#14532d'],
            ['#22c55e', '#15803d'],
            ['#4d7c0f', '#365314'],
            ['#a16207', '#713f12'],
          ]
        : [
            ['#4ade80', '#16a34a'],
            ['#84cc16', '#4d7c0f'],
            ['#22c55e', '#15803d'],
            ['#eab308', '#a16207'],
          ];
      const ps = Math.max(1.5, Math.round(2 * s));
      const leafCount = isPine ? 5 : 7;
      for (let li = 0; li < leafCount; li++) {
        // Deterministic organic scatter around tree base
        const h1 = Math.sin(idx * 17.3 + li * 43.1) * 43758.5453;
        const h2 = Math.sin(idx * 31.7 + li * 19.9) * 24634.6345;
        const r1 = h1 - Math.floor(h1);
        const r2 = h2 - Math.floor(h2);
        const ang = r1 * Math.PI * 2;
        const rad = (14 + r2 * (isPine ? 30 : 38)) * s;
        let lx = p.x + Math.cos(ang) * rad;
        let ly = p.y + 2 * s + Math.sin(ang) * (rad * 0.36);

        // Subtle wind flutter + rustle if Goku walks close to this fallen leaf
        const distPlayer = Math.hypot(this.playerX - (t.x + Math.cos(ang) * (rad / this.pxPerUnit)), this.playerZ - (t.z + Math.sin(ang) * (rad * 0.36 / this.pxPerUnit)));
        if (distPlayer < 1.3) {
          const kick = (1.3 - distPlayer) / 1.3;
          lx += Math.sin(this.animTime * 16 + li) * 4 * kick * s;
          ly -= kick * 5 * s;
        }
        const [cMain, cDark] = leafPalette[li % leafPalette.length];
        this.drawPixelLeaf(ctx, lx, ly, ps, li % 4, cMain, cDark, 0.88);
      }

      const treeAlpha =
        t.state === 'falling'
          ? 1.0
          : this.getOccludedAlpha(
              `tree_${idx}`,
              t.x,
              t.z,
              (isPine ? 2.5 : 3.3) * t.scale,
              (isPine ? 7.2 : 6.6) * t.scale
            );
      ctx.save();
      ctx.globalAlpha = treeAlpha;
      ctx.imageSmoothingEnabled = false;
      if (t.state === 'falling') {
        // Draw real planted stump underneath while upper tree smoothly tips over!
        const stumpImg = isPine ? mapAssets.treePineStump : mapAssets.treeRoundStump;
        if (stumpImg.complete && stumpImg.naturalWidth > 0) {
          const stw = th * (stumpImg.naturalWidth / stumpImg.naturalHeight);
          ctx.drawImage(stumpImg, p.x - stw / 2, p.y - th + 12 * s, stw, th);
        }
        const ang = t.fallDir * (t.fallProgress * t.fallProgress) * (Math.PI * 0.47);
        const pivotY = p.y - 16 * s;
        ctx.translate(p.x + t.fallDir * 6 * s * t.fallProgress, pivotY);
        ctx.rotate(ang);
        if (staticImg.complete && staticImg.naturalWidth > 0) {
          const ftw = th * (staticImg.naturalWidth / staticImg.naturalHeight);
          const cutFrac = isPine ? 0.84 : 0.80;
          const srcH = Math.floor(staticImg.naturalHeight * cutFrac);
          const drawH = th * cutFrac;
          ctx.drawImage(staticImg, 0, 0, staticImg.naturalWidth, srcH, -ftw / 2, -drawH, ftw, drawH);
        }
      } else {
        const burntImg = isPine ? mapAssets.treePineBurnt : mapAssets.treeRoundBurnt;
        if (t.burnTimer > 0 && burntImg.complete && burntImg.naturalWidth > 0) {
          // Leaves progressively burn away, revealing the bare charred tree skeleton!
          const burnProg = Math.min(1, Math.max(0.35, 1 - t.hp / t.maxHp + 0.35));
          const btw = th * (burntImg.naturalWidth / burntImg.naturalHeight);
          ctx.drawImage(burntImg, p.x + shakeX - btw / 2, p.y - th + 12 * s, btw, th);
          const leafAlpha = Math.max(0, 1 - burnProg) * treeAlpha;
          if (leafAlpha > 0.04) {
            ctx.save();
            ctx.globalAlpha = leafAlpha;
            ctx.drawImage(swayAtlas, frame * cw, 0, cw, ch, p.x + shakeX - tw / 2, p.y - th + 12 * s, tw, th);
            ctx.restore();
          }
        } else {
          ctx.drawImage(swayAtlas, frame * cw, 0, cw, ch, p.x + shakeX - tw / 2, p.y - th + 12 * s, tw, th);
        }
      }

      // Natural PixelFX dual-buffer flames licking around burning branches!
      if (t.burnTimer > 0 && t.state === 'intact') {
        const fInt = Math.min(1, t.burnTimer / 1.4);
        this.pfxFront.drawFire(p.x + shakeX - 18 * s, p.y - 76 * s, 0.68 * s, this.animTime, idx * 11 + 1, fInt);
        this.pfxFront.drawFire(p.x + shakeX + 16 * s, p.y - 98 * s, 0.74 * s, this.animTime, idx * 11 + 2, fInt);
        this.pfxFront.drawFire(p.x + shakeX, p.y - 44 * s, 0.62 * s, this.animTime, idx * 11 + 3, fInt);
      }

      // Pixel grass blades wrapping over roots so tree looks planted in the earth
      const gps = Math.max(2, Math.round(3 * s));
      ctx.fillStyle = '#2d7a2d';
      ctx.fillRect(Math.floor(p.x - 18 * s), Math.floor(p.y - 1 * s), gps, gps * 2);
      ctx.fillStyle = '#5ab846';
      ctx.fillRect(Math.floor(p.x + 15 * s), Math.floor(p.y), gps, gps * 2);

      // Realistic gliding & tumbling falling leaves (2 staggered leaves per tree, with ground shadow + landing settle!)
      const fallLeaves = isPine ? 1 : 2;
      for (let fl = 0; fl < fallLeaves; fl++) {
        const cycle = (this.animTime * (0.15 + fl * 0.03) + idx * 0.37 + fl * 0.53) % 1;
        // 0.00 -> 0.68: gliding & rocking down from canopy; 0.68 -> 0.92: resting on grass; 0.92 -> 1.00: fading
        const seedX = Math.sin(idx * 11.3 + fl * 29.7) * 32;
        const startH = (isPine ? 152 : 145) + (fl * 18);
        const landY = p.y + (4 + fl * 5 + Math.cos(idx + fl) * 4) * s;

        if (cycle < 0.68) {
          const u = cycle / 0.68;
          // Smooth pendulum glide: drifts right with breeze + rocks back & forth horizontally
          const driftX = seedX + u * 34 + Math.sin(u * Math.PI * 3.5 + idx + fl) * (12 * (1 - u * 0.35));
          // Slightly slower vertical drop at each horizontal turning point (authentic leaf air-resistance!)
          const fallProg = u + Math.sin(u * Math.PI * 7 + idx) * 0.018 * (1 - u);
          const curY = landY - Math.max(0, 1 - fallProg) * startH * s;
          const curX = p.x + driftX * s;

          // Tiny ground shadow darkening as the leaf nears the grass
          const shAlpha = Math.max(0, (u - 0.15) * 0.35);
          if (shAlpha > 0.02) {
            ctx.fillStyle = `rgba(0, 0, 0, ${shAlpha.toFixed(2)})`;
            ctx.fillRect(Math.floor(curX - ps), Math.floor(landY), ps * 2, Math.max(1, Math.round(ps * 0.7)));
          }

          // Tumbling 4-phase leaf orientation synced with pendulum swing
          const rotPhase = Math.floor((u * 10 + fl * 2) % 4);
          const fadeIn = Math.min(1, u * 6);
          const [cMain, cDark] = leafPalette[(idx + fl) % leafPalette.length];
          this.drawPixelLeaf(ctx, curX, curY, ps * 1.15, rotPhase, cMain, cDark, fadeIn);
        } else {
          // Landed on the ground under the tree -> rests calmly then fades out smoothly
          const endDrift = seedX + 34 + Math.sin(Math.PI * 3.5 + idx + fl) * (12 * 0.65);
          const curX = p.x + endDrift * s;
          const fadeOut = cycle < 0.90 ? 0.9 : Math.max(0, (1 - cycle) / 0.10) * 0.9;
          const [cMain, cDark] = leafPalette[(idx + fl) % leafPalette.length];
          this.drawPixelLeaf(ctx, curX, landY, ps * 1.1, 0, cMain, cDark, fadeOut);
        }
      }
      ctx.restore();
      return;
    }

    if (staticImg.complete && staticImg.naturalWidth > 0) {
      const th = (isPine ? 156 : 142) * s;
      const tw = th * (staticImg.naturalWidth / staticImg.naturalHeight);
      ctx.fillStyle = 'rgba(0,0,0,0.34)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 2 * s, (isPine ? 30 : 38) * s, 11 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(staticImg, p.x - tw / 2, p.y - th + 8 * s, tw, th);
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(s, s);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.beginPath();
    ctx.ellipse(0, 4, 34, 13, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.trunk;
    ctx.fillRect(-8, -28, 16, 30);
    ctx.fillStyle = pal.leaf1;
    ctx.beginPath();
    ctx.arc(0, -48, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.leaf2;
    ctx.beginPath();
    ctx.arc(-6, -58, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawDragonBall(ctx: CanvasRenderingContext2D, x: number, z: number, star: number) {
    const p = this.worldToScreen(x, z);
    const bob = Math.sin(this.animTime * 4 + star) * 5;
    ctx.save();
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 18;
    ctx.fillStyle = 'rgba(251,191,36,0.22)';
    ctx.fillRect(p.x - 10, p.y - 110, 20, 110);
    ctx.fillStyle = '#ff8800';
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(p.x, p.y - 14 + bob, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${star}★`, p.x, p.y - 10 + bob);
    ctx.restore();
  }

  private drawMob(ctx: CanvasRenderingContext2D, m: MobEntity) {
    const p = this.worldToScreen(m.x, m.z);
    const s = this.pxPerUnit / 26;
    // Niệm Lực Bóp Nghẹt (Frieza): nhấc bổng quái lên khỏi mặt đất
    if (m.liftY && m.liftY > 0) p.y -= m.liftY * s;

    // Quái bị biến thành kẹo Sô cô la 16-bit (chocolate_anim.png: khói hồng -> kẹo lắc lư & nhảy!)
    if (m.hp > 0 && m.chocolateTimer && m.chocolateTimer > 0) {
      const cImg = getSkillVfxAnimImg('chocolate');
      const sz = (m.isBoss ? 86 : 56) * s;
      const elapsed = Math.max(0, 4.5 - m.chocolateTimer);
      const col = elapsed < 0.22 ? 0 : elapsed < 0.44 ? 1 : 2 + (Math.floor(this.animTime * 5) % 2);
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.28)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 2 * s, sz * 0.36, sz * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();
      if (cImg.complete && cImg.naturalWidth > 0) {
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(cImg, col * SKILL_VFX_ANIM_SIZE, 0, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, p.x - sz / 2, p.y - sz * 0.88, sz, sz);
      }
      ctx.restore();
      return;
    }

    // Forged 16-bit Pixel-Art Mobs (smooth breathing, speed-synced gait, 3-phase lunge, recoil & collapse!)
    if (m.spriteKind) {
      const def = MOB_SPRITE_DEFS[m.spriteKind];
      const sp = getMobSprites(m.spriteKind);
      const useAct = m.hp <= 0 || m.hitFlash > 0 || m.attackAnimTimer > 0;
      const img = useAct ? sp.act : sp.walk;
      if (img.complete && img.naturalWidth > 0) {
        const cw = useAct ? def.acw : def.wcw;
        const ch = useAct ? def.ach : def.wch;
        let col = 0;
        let alpha = 1;
        let offX = 0;
        let offY = 0;
        let sx = 1;
        let sy = 1;
        let rot = 0; // local rotation (positive = lean forward in facing direction)
        let bright = 1;
        let shadowScale = 1;

        if (m.hp <= 0) {
          const elapsed = Math.max(0, m.deathAnimDur - m.deathAnimTimer);
          if (elapsed < 0.24) {
            // Stage 1: Stagger & tip backward before hitting the ground
            const t = elapsed / 0.24;
            const easeIn = t * t;
            col = 2;
            rot = -0.48 * easeIn;
            offX = -6 * s * easeIn;
            offY = 4 * s * easeIn;
            sx = 1 + 0.05 * easeIn;
            sy = 1 - 0.06 * easeIn;
            shadowScale = 1 + 0.2 * easeIn;
          } else {
            // Stage 2: Land flat on ground with soft squash bounce, then gentle fade
            col = 3;
            const landT = Math.min(1, (elapsed - 0.24) / 0.18);
            const bounce = Math.sin(landT * Math.PI) * (1 - landT);
            sx = 1 + 0.12 * bounce;
            sy = 1 - 0.14 * bounce;
            shadowScale = 1.42;
            alpha = m.deathAnimTimer < 0.45 ? Math.max(0, m.deathAnimTimer / 0.45) : 1;
          }
        } else if (m.hitFlash > 0) {
          // Smooth ease-out hurt recoil (no strobe!)
          const u = Math.min(1, m.hitFlash / 0.24);
          const ease = u * u;
          col = 2;
          offX = -5 * s * ease;
          rot = -0.14 * ease;
          sx = 1 + 0.07 * ease;
          sy = 1 - 0.07 * ease;
          bright = 1 + 0.48 * u;
        } else if (m.attackAnimTimer > 0) {
          // 3-phase combat animation: Anticipation coil -> Strike lunge -> Recovery
          const prog = 1 - m.attackAnimTimer / Math.max(0.01, m.attackAnimDur);
          if (prog < 0.36) {
            const t = prog / 0.36;
            const ease = 1 - (1 - t) * (1 - t);
            col = 0;
            offX = -5.5 * s * ease;
            rot = -0.075 * ease;
            sx = 1 + 0.05 * ease;
            sy = 1 - 0.06 * ease;
          } else if (prog < 0.72) {
            const t = (prog - 0.36) / 0.36;
            const lunge = Math.sin(t * Math.PI);
            col = 1;
            offX = 11 * s * lunge;
            offY = -2.5 * s * lunge;
            rot = 0.085 * lunge;
            sx = 1 + 0.07 * lunge;
            sy = 1 - 0.05 * lunge;
            shadowScale = 1.08;
          } else {
            const t = (prog - 0.72) / 0.28;
            const ease = 1 - t;
            col = 1;
            offX = 2.5 * s * ease;
            rot = 0.03 * ease;
          }
        } else if (m.moving) {
          // Speed-synced 4-frame stride + gentle foot-anchored bounce & lean
          const spdRatio = Math.min(1, m.animSpeed / Math.max(0.5, m.speed));
          col = Math.floor(m.walkPhase) % 4;
          const strideBounce = Math.abs(Math.sin(m.walkPhase * Math.PI));
          offY = -strideBounce * (1.8 + 1.4 * spdRatio) * s;
          rot = (0.025 + 0.03 * spdRatio);
          sx = 1 + (strideBounce - 0.5) * 0.025;
          sy = 1 - (strideBounce - 0.5) * 0.025;
          shadowScale = 1 - strideBounce * 0.07;
        } else {
          // Alive idle breathing anchored at the feet
          col = 0;
          const breath = Math.sin(this.animTime * 2.8 + m.patrolPhase);
          sy = 1 + breath * 0.026;
          sx = 1 - breath * 0.016;
        }

        const sh = def.height * s;
        const sw = sh * (cw / ch);
        const footPad = (10 / ch) * sh;
        const faceSign = m.facingX < 0 ? -1 : 1;

        // Real directional sun-cast silhouette shadow of the mob (matches walking, lunging, hurt, KO!)
        this.drawSilhouetteShadow(
          ctx,
          img,
          col * cw,
          0,
          cw,
          ch,
          p.x + offX * faceSign * 0.5,
          p.y,
          sw * sx,
          sh * sy,
          footPad,
          m.facingX < 0,
          Math.max(0, -offY),
          0.25 * alpha
        );

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.imageSmoothingEnabled = false;
        if (bright > 1.02) {
          ctx.filter = `brightness(${bright.toFixed(2)})`;
        }
        // Foot-root transform: translate to ground anchor, flip, apply local offset/tilt/squash
        ctx.translate(p.x, p.y);
        ctx.scale(faceSign, 1);
        ctx.translate(offX, offY);
        if (Math.abs(rot) > 0.001) ctx.rotate(rot);
        ctx.scale(sx, sy);
        ctx.drawImage(img, col * cw, 0, cw, ch, -sw / 2, -sh + footPad, sw, sh);
        ctx.restore();
        // Phân tách rõ 3 hiệu ứng khống chế trên quái/boss:
        // 1) Thôi Miên (Earth Skill 8) -> trăng tím & Zzz bay trên đầu (hypnosis_sleep_anim.png)
        // 2) Choáng / Mù Thái Dương Hạ San (Earth Skill 3) -> vòng sao vàng xoay trên đầu (solar_stun_anim.png)
        // 3) Trói Xayda (Saiyan Skill 7) -> vòng xích vàng siết thân (bind_anim.png)
        if (m.hp > 0 && m.hypnosisTimer && m.hypnosisTimer > 0) {
          const slpImg = getSkillVfxAnimImg('hypnosis_sleep');
          if (slpImg.complete && slpImg.naturalWidth > 0) {
            const sd = Math.max(sw * 0.92, 68 * s);
            const sf = (this.animTime * 6.5) % 4;
            const sAlpha = m.hypnosisTimer < 0.6 ? 0.5 + Math.sin(this.animTime * 20) * 0.35 : 0.95;
            const headY = p.y - sh * 0.96 - sd * 0.35;
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            ctx.globalCompositeOperation = 'source-over';
            drawSmoothStripFrame(ctx, slpImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, sf, p.x - sd / 2, headY, sd, sd, true, sAlpha * 0.82);
            ctx.globalCompositeOperation = 'lighter';
            drawSmoothStripFrame(ctx, slpImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, sf, p.x - sd / 2, headY, sd, sd, true, sAlpha * 0.65);
            ctx.restore();
          }
        } else if (m.hp > 0 && ((m.solarBlindTimer && m.solarBlindTimer > 0) || (m.stunTimer > 0 && this.state.race === 'earth'))) {
          const stImg = getSkillVfxAnimImg('solar_stun');
          if (stImg.complete && stImg.naturalWidth > 0) {
            const sd = Math.max(sw * 0.95, 66 * s);
            const sf = (this.animTime * 10) % 4;
            const rem = Math.max(m.solarBlindTimer ?? 0, m.stunTimer);
            const sAlpha = rem < 0.5 ? 0.5 + Math.sin(this.animTime * 24) * 0.35 : 0.96;
            const headY = p.y - sh * 0.98 - sd * 0.36;
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            ctx.globalCompositeOperation = 'source-over';
            drawSmoothStripFrame(ctx, stImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, sf, p.x - sd / 2, headY, sd, sd, true, sAlpha * 0.85);
            ctx.globalCompositeOperation = 'lighter';
            drawSmoothStripFrame(ctx, stImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, sf, p.x - sd / 2, headY, sd, sd, true, sAlpha * 0.72);
            ctx.restore();
          }
        } else if (m.hp > 0 && m.stunTimer > 0 && this.state.race === 'saiyan') {
          const bindImg = getSkillVfxAnimImg('bind');
          if (bindImg.complete && bindImg.naturalWidth > 0) {
            const elapsed = Math.max(0, 4.5 - m.stunTimer);
            const bFloat = elapsed < 0.28 ? (elapsed / 0.28) * 2 : 2 + ((this.animTime * 4.5) % 2);
            const bd = Math.max(sw, sh) * 1.08;
            const bAlpha = m.stunTimer < 0.6 ? 0.55 + Math.sin(this.animTime * 24) * 0.35 : 0.92;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            drawSmoothStripFrame(ctx, bindImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, bFloat, p.x - bd / 2, p.y - sh * 0.48 - bd / 2, bd, bd, elapsed >= 0.28, bAlpha);
            ctx.restore();
          }
        }
        return;
      }
    }

    if (m.hp <= 0) return;
    const r = (m.isBoss ? 38 : 22) * s;
    const bob = Math.sin(this.animTime * 4 + m.homeX) * 3;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 4, r * 0.95, r * 0.38, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = m.hitFlash > 0 ? '#ffffff' : m.color;
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(p.x - r * 0.78, p.y - r * 1.55 + bob, r * 1.56, r * 1.48, 12);
    ctx.fill();
    ctx.stroke();

    // Eyes
    ctx.fillStyle = m.isBoss ? '#fde047' : '#ff2222';
    ctx.fillRect(p.x - r * 0.36, p.y - r * 1.15 + bob, r * 0.24, r * 0.16);
    ctx.fillRect(p.x + r * 0.12, p.y - r * 1.15 + bob, r * 0.24, r * 0.16);

    if (m.isBoss) {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(p.x - 14, p.y - r * 1.55 + bob);
      ctx.lineTo(p.x, p.y - r * 2.15 + bob);
      ctx.lineTo(p.x + 14, p.y - r * 1.55 + bob);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  private drawNamekSummon(
    ctx: CanvasRenderingContext2D,
    sm: { kind: 'tambourine' | 'cymbal'; x: number; z: number; hp: number; maxHp: number; life: number; hatchTimer: number; hatchDur: number; dirRow: number; moving: boolean; attackTimer: number }
  ) {
    const p = this.worldToScreen(sm.x, sm.z);
    const s = this.pxPerUnit / 26;
    const isT = sm.kind === 'tambourine';
    if (sm.hatchTimer > 0) {
      const hImg = getSummonSprite(isT ? 'tambourine_hatch' : 'cymbal_hatch');
      if (hImg.complete && hImg.naturalWidth > 0) {
        const frames = 13;
        const fw = Math.round(hImg.naturalWidth / frames);
        const fh = hImg.naturalHeight;
        const prog = Math.min(0.999, 1 - sm.hatchTimer / Math.max(0.01, sm.hatchDur));
        const col = Math.floor(prog * frames);
        const dh = (isT ? 114 : 124) * s;
        const dw = dh * (fw / fh);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(hImg, col * fw, 0, fw, fh, p.x - dw / 2, p.y - dh + 6 * s, dw, dh);
        ctx.restore();
      }
      return;
    }
    const cw = isT ? 88 : 120;
    const ch = cw;
    const imgKey: SummonSpriteKey =
      sm.attackTimer > 0
        ? isT ? 'tambourine_attack' : 'cymbal_attack'
        : sm.moving
        ? isT ? 'tambourine_walk' : 'cymbal_walk'
        : isT ? 'tambourine_walk' : 'cymbal_idle'; // Tambourine luôn vỗ cánh bay lơ lửng trên không!
    const img = getSummonSprite(imgKey);
    if (!img.complete || img.naturalWidth <= 0) return;
    const cols = Math.max(1, Math.floor(img.naturalWidth / cw));
    const col = cols === 1 ? 0 : Math.floor(this.animTime * (sm.attackTimer > 0 ? 15 : isT ? 12 : 10)) % cols;
    const dh = (isT ? 122 : 132) * s;
    const dw = dh;
    const flyLift = isT ? (18 + Math.sin(this.animTime * 6.5) * 5) * s : 0;
    this.drawSilhouetteShadow(ctx, img, col * cw, sm.dirRow * ch, cw, ch, p.x, p.y, dw, dh, 8 * s, false, flyLift, isT ? 0.2 : 0.25);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, col * cw, sm.dirRow * ch, cw, ch, p.x - dw / 2, p.y - dh + 8 * s - flyLift, dw, dh);
    // Thanh HP + tên trên đầu Tambourine / Cymbal
    const barW = 52 * s;
    const barH = 5.5 * s;
    const barX = p.x - barW / 2;
    const barY = p.y - dh - 4 * s - flyLift;
    const hpPct = Math.max(0, Math.min(1, sm.hp / Math.max(1, sm.maxHp)));
    ctx.font = `800 ${Math.max(9, Math.round(10 * s))}px 'Segoe UI', sans-serif`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#070b14';
    const lbl = `${isT ? 'Tambourine' : 'Cymbal'} (${Math.ceil(sm.life)}s)`;
    ctx.strokeText(lbl, p.x, barY - 4 * s);
    ctx.fillStyle = isT ? '#bef264' : '#5eead4';
    ctx.fillText(lbl, p.x, barY - 4 * s);
    ctx.fillStyle = 'rgba(7, 11, 20, 0.85)';
    ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(barX, barY, barW * hpPct, barH);
    ctx.restore();
  }

  private drawNamekClone(
    ctx: CanvasRenderingContext2D,
    cl: { x: number; z: number; life: number; facingX: number; facingZ: number; moving: boolean; attackTimer: number }
  ) {
    const p = this.worldToScreen(cl.x, cl.z);
    const s = this.pxPerUnit / 26;
    let key: NamekSheetKey = 'down';
    let flipX = false;
    let col = 0;
    if (cl.attackTimer > 0) {
      key = 'action';
      flipX = cl.facingX < -0.05;
      col = 1 + (Math.floor(this.animTime * 14) % 2);
    } else if (Math.abs(cl.facingX) > Math.abs(cl.facingZ)) {
      key = 'right';
      flipX = cl.facingX < 0;
      col = cl.moving ? Math.floor(this.animTime * 10) % 4 : 0;
    } else {
      key = cl.facingZ < 0 ? 'up' : 'down';
      col = cl.moving ? Math.floor(this.animTime * 10) % 4 : 0;
    }
    const def = NAMEK_SPRITE_SHEETS[key];
    const img = getNamekSprite(key);
    if (!img.complete || img.naturalWidth <= 0) return;
    const dh = 96 * s;
    const dw = dh * (def.cw / def.ch);
    ctx.save();
    ctx.globalAlpha = cl.life < 1.5 ? Math.max(0.2, (cl.life / 1.5) * 0.72) : 0.72;
    ctx.imageSmoothingEnabled = false;
    ctx.translate(p.x, p.y);
    if (flipX) ctx.scale(-1, 1);
    ctx.drawImage(img, col * def.cw, 0, def.cw, def.ch, -dw / 2, -dh + 6 * s, dw, dh);
    ctx.restore();
  }

  /** Vẽ người chơi online khác: đúng sprite 16-bit theo tộc, bóng silhouette, tên xanh ngọc + thanh HP */
  private drawRemotePlayer(ctx: CanvasRenderingContext2D, rp: RemotePlayerView) {
    const p = this.worldToScreen(rp.x, rp.z);
    const s = this.pxPerUnit / 26;
    const lift = rp.flying ? 34 * s : 0;
    const drawY = p.y - lift;
    const faceLeft = rp.facingDir === 'left' || rp.facingDir === 'front_left' || rp.facingDir === 'back_left';
    const facingFront = rp.facingDir === 'front' || rp.facingDir === 'front_left' || rp.facingDir === 'front_right';
    const facingBack = rp.facingDir === 'back' || rp.facingDir === 'back_left' || rp.facingDir === 'back_right';
    const hanging = rp.moving || rp.flying;
    const castFrame = rp.castTimer > 0 ? Math.min(2, 1 + Math.floor((1 - rp.castTimer / Math.max(0.01, rp.castDur)) * 2)) : 0;
    const scaleMul = rp.apeActive ? 1.5 : rp.giantNamek ? 1.45 : 1;

    let img: HTMLImageElement | null = null;
    let sx = 0;
    let sw0 = 0;
    let sh0 = 0;
    let flip = false;
    let drawH = 100 * s;
    let drawW = drawH;
    let footPad = 6 * s;

    if (rp.race === 'namek') {
      const key: NamekSheetKey = rp.castTimer > 0
        ? 'action'
        : facingFront
        ? 'down'
        : facingBack
        ? 'up'
        : 'right';
      const def = NAMEK_SPRITE_SHEETS[key];
      img = getNamekSprite(key);
      sw0 = def.cw;
      sh0 = def.ch;
      sx = (rp.castTimer > 0 ? castFrame : hanging ? Math.floor(rp.walkPhase * 4.5) % 4 : 0) * def.cw;
      flip = key === 'right' ? faceLeft : rp.castTimer > 0 ? faceLeft : false;
      drawH = 102 * s * scaleMul;
      drawW = drawH * (def.cw / def.ch);
      footPad = (8 / def.ch) * drawH;
    } else if (rp.race === 'earth') {
      const key: EarthSheetKey = rp.castTimer > 0
        ? 'action'
        : facingFront
        ? 'walk_down'
        : facingBack
        ? 'walk_up'
        : 'walk_right';
      const def = EARTH_SPRITE_SHEETS[key];
      img = getEarthSprite(key);
      sw0 = def.cw;
      sh0 = def.ch;
      sx = (rp.castTimer > 0 ? castFrame : hanging ? Math.floor(rp.walkPhase * 4.5) % def.frames : 0) * def.cw;
      flip = key === 'walk_right' || rp.castTimer > 0 ? faceLeft : false;
      drawH = 102 * s * scaleMul;
      drawW = drawH * (def.cw / def.ch);
      footPad = (8 / def.ch) * drawH;
    } else if (rp.race === 'frieza') {
      // Frieza: 8 frame đi/idle + action khi tung chiêu (fallback idle nếu sheet chưa tải xong)
      const wantKey: FriezaSheetKey = rp.castTimer > 0
        ? 'action'
        : hanging
        ? facingFront
          ? 'walk_down'
          : facingBack
          ? 'walk_up'
          : 'walk_right'
        : 'idle';
      const resolved = getFriezaSheetOrIdle(wantKey);
      const def = FRIEZA_SPRITE_SHEETS[resolved.key];
      img = resolved.img;
      sw0 = def.cw;
      sh0 = def.ch;
      sx = (resolved.key === 'idle' ? 0 : (rp.castTimer > 0 ? castFrame : Math.floor(rp.walkPhase * 4.5)) % def.frames) * def.cw;
      flip = resolved.key === 'walk_right' || (rp.castTimer > 0 && faceLeft) ? faceLeft : resolved.key === 'walk_down' || resolved.key === 'walk_up' ? false : resolved.key === 'idle' ? faceLeft : false;
      drawH = 106 * s * scaleMul;
      drawW = drawH * (def.cw / def.ch);
      footPad = (8 / def.ch) * drawH;
    } else {
      const meta = GOKU_WALK_ROWS[rp.facingDir as (typeof DIR8_NAMES)[number]] || GOKU_WALK_ROWS.front;
      const sheet = GOKU_WALK_SHEETS[meta.sheet];
      const gImg = getGokuWalkV2(meta.sheet);
      img = gImg;
      sw0 = sheet.cw;
      sh0 = sheet.ch;
      sx = (rp.castTimer > 0 ? 1 : hanging ? Math.floor(rp.walkPhase * 4.5) % 4 : 1) * sheet.cw;
      flip = Boolean(meta.flipX);
      drawH = 104 * s * scaleMul * (meta.scale / 0.9);
      drawW = drawH * (sheet.cw / sheet.ch) * (meta.scaleX ?? 1);
      footPad = (12 / sheet.ch) * drawH;
    }

    if (img && img.complete && img.naturalWidth > 0) {
      this.drawSilhouetteShadow(ctx, img, sx, 0, sw0, sh0, p.x, drawY, drawW, drawH, footPad, flip, lift, 0.25);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      if (rp.transformForm === 'golden') {
        // Golden Frieza remote: ánh kim vàng rực
        const gGlow = (6 + Math.sin(this.animTime * 10) * 2).toFixed(1);
        ctx.filter = `sepia(0.88) saturate(3.2) hue-rotate(8deg) brightness(1.12) drop-shadow(0 0 ${gGlow}px rgba(250,204,21,0.9))`;
      } else if (rp.transformForm && rp.transformForm !== 'none') {
        ctx.filter = rp.transformForm === 'kaioken' ? 'brightness(1.15) sepia(0.6) hue-rotate(-45deg) saturate(2.4)' : 'brightness(1.15) saturate(1.2)';
      } else if (rp.apeActive) {
        ctx.filter = 'sepia(0.5) saturate(1.5) brightness(1.05)';
      }
      const sy0 = drawY - drawH + footPad;
      if (flip) {
        ctx.translate(p.x, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(img, sx, 0, sw0, sh0, -drawW / 2, sy0, drawW, drawH);
      } else {
        ctx.drawImage(img, sx, 0, sw0, sh0, p.x - drawW / 2, sy0, drawW, drawH);
      }
      ctx.restore();
    } else {
      // Fallback chấm tròn màu tộc khi chưa có sprite
      ctx.save();
      ctx.fillStyle = rp.race === 'namek' ? '#4ade80' : rp.race === 'earth' ? '#a855f7' : '#f59e0b';
      ctx.beginPath();
      ctx.arc(p.x, drawY - 40 * s, 16 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Tên nhân vật màu xanh ngọc + thanh HP trên đầu
    const topY = drawY - drawH * (rp.apeActive || rp.giantNamek ? 0.98 : 0.9) - 10 * s;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.font = `800 ${Math.max(10, Math.round(12 * s))}px system-ui, sans-serif`;
    ctx.lineWidth = Math.max(2.5, 3.5 * s);
    ctx.strokeStyle = 'rgba(8, 20, 30, 0.92)';
    ctx.strokeText(rp.playerName, p.x, topY);
    ctx.fillStyle = '#2dd4bf';
    ctx.fillText(rp.playerName, p.x, topY);
    // Thanh HP
    const barW = 46 * s;
    const barH = Math.max(4, 5 * s);
    const barX = p.x - barW / 2;
    const barY = topY + 3 * s;
    const hpRatio = Math.max(0, Math.min(1, rp.hp / Math.max(1, rp.maxHp)));
    ctx.fillStyle = 'rgba(2, 6, 23, 0.8)';
    ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
    ctx.fillStyle = hpRatio > 0.5 ? '#22c55e' : hpRatio > 0.25 ? '#facc15' : '#ef4444';
    ctx.fillRect(barX, barY, barW * hpRatio, barH);
    ctx.strokeStyle = 'rgba(45, 212, 191, 0.65)';
    ctx.lineWidth = 1;
    ctx.strokeRect(barX - 1, barY - 1, barW + 2, barH + 2);
    ctx.restore();
  }

  private drawDisciple(ctx: CanvasRenderingContext2D) {
    const p = this.worldToScreen(this.discipleX, this.discipleZ);
    const s = this.pxPerUnit / 26;
    const d = this.getActiveDisciple();
    const spriteKey = d?.sprite || (d?.faction && d.faction !== 'majin' ? d.faction : 'earth');
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 4 * s, 21 * s, 8.5 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const flyingFollow = this.state.flying || this.flyLandTimer > 0;
    const attacking = this.discipleAttackAnim > 0 || this.discipleAttackCd > 2.25;
    let sheet: DiscipleSheetName;
    let flip = false;
    if (attacking || flyingFollow) {
      sheet = 'combat';
    } else if (this.discipleFace === 'up') {
      sheet = 'walk_up';
    } else if (this.discipleFace === 'left') {
      sheet = 'walk_right';
      flip = true;
    } else if (this.discipleFace === 'right') {
      sheet = 'walk_right';
    } else {
      sheet = 'walk_down';
    }
    let frame: number;
    if (sheet === 'combat') {
      frame = attacking ? Math.floor(this.discipleAnimTime * 10) % 2 : 2 + (Math.floor(this.discipleAnimTime * 6) % 2);
    } else {
      frame = this.discipleMoving ? Math.floor(this.discipleAnimTime * 9) % 4 : 0;
    }
    const img = getDiscipleSprite(spriteKey, sheet);
    const lift = flyingFollow ? 30 * s : 0;
    if (img.complete && img.naturalWidth > 0) {
      // Scale nhỏ hơn sư phụ (~0.82x) cho dễ phân biệt
      const sh = 78 * s;
      const sw = sh;
      const dy = p.y - sh + 4 * s - lift;
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      if (flip) {
        ctx.translate(p.x, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(img, frame * 128, 0, 128, 128, -sw / 2, dy, sw, sh);
      } else {
        ctx.drawImage(img, frame * 128, 0, 128, 128, p.x - sw / 2, dy, sw, sh);
      }
      ctx.restore();
    } else {
      // Fallback avatar tròn tĩnh nếu sprite chưa tải xong
      const fallback = getPortraitImg(d?.portrait || getDisciplePortraitSrc(spriteKey));
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, p.y - 28 * s, 22 * s, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      if (fallback.complete) ctx.drawImage(fallback, p.x - 22 * s, p.y - 50 * s, 44 * s, 44 * s);
      ctx.restore();
      ctx.strokeStyle = d?.color || '#fb923c';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y - 28 * s, 22 * s, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Bong bóng thoại vui khi thể lực đệ tử < 15%
    if (this.state.discipleHungry && !this.state.fused) {
      const msg = 'Sư phụ ơi cho con ăn đậu thần đi...';
      const fs = Math.max(10, Math.round(10.5 * s));
      ctx.save();
      ctx.font = `bold ${fs}px "Segoe UI", system-ui, sans-serif`;
      const tw = ctx.measureText(msg).width;
      const bw = tw + 18;
      const bh = fs + 12;
      const bx = p.x - bw / 2;
      const by = p.y - 78 * s - lift - bh - 10;
      ctx.fillStyle = 'rgba(255,255,255,0.96)';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.beginPath();
      if (typeof ctx.roundRect === 'function') ctx.roundRect(bx, by, bw, bh, 8);
      else ctx.rect(bx, by, bw, bh);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p.x - 6, by + bh - 1);
      ctx.lineTo(p.x, by + bh + 8);
      ctx.lineTo(p.x + 6, by + bh - 1);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.96)';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(msg, p.x, by + bh / 2 + 0.5);
      ctx.restore();
    }
  }

  private drawPlayer(ctx: CanvasRenderingContext2D) {
    const p = this.worldToScreen(this.playerX, this.playerZ);
    const s = this.pxPerUnit / 26;
    const isMoving = Math.abs(this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) +
      Math.abs(this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) +
      Math.abs(this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) +
      Math.abs(this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0) > 0;
    const flyLift = this.flyLiftCur;
    const isAirborneVisual = this.state.flying || this.flyLandTimer > 0;
    // Planted feet for real multi-frame sprites (zero floating when idle or walking!)
    const walkBob =
      this.state.race === 'saiyan' || this.state.race === 'namek' || this.state.race === 'earth' || this.state.race === 'frieza' || isAirborneVisual
        ? 0
        : isMoving
        ? Math.abs(Math.sin(this.animTime * 11)) * 3
        : 0;
    const race = RACES[this.state.race];

    // ---- BIẾN KHỈ KHỔNG LỒ: quá trình hóa khỉ (ape_transform.png) -> Khỉ Đột 8 chiêu / đi bộ (~158 * s) ----
    if (this.apeTimer > 0 && !this.playerDead) {
      const faceLeft = this.apeSkillAnim
        ? this.apeSkillAnim.flipX
        : this.facingDir === 'left' || this.facingDir === 'front_left' || this.facingDir === 'back_left';
      const apeFootY = p.y - flyLift * s;

      // Pha 1: Animation 4 frame Goku lớn dần hóa Khỉ Đột (0.82s cross-fade mượt!)
      if (this.apeTransformTimer > 0) {
        const tfImg = getApeSpriteImg('transform');
        if (tfImg.complete && tfImg.naturalWidth > 0) {
          const prog = Math.min(0.999, 1 - this.apeTransformTimer / 0.82);
          const fFloat = prog * 3.99;
          const col = Math.floor(fFloat);
          const tfH = 158 * s;
          const tfW = tfH * (APE_TRANSFORM_FW / APE_TRANSFORM_FH);
          const tfY = apeFootY - tfH + (6 / APE_TRANSFORM_FH) * tfH;
          const sq = 1 + Math.sin(prog * Math.PI * 3) * 0.035;
          this.drawSilhouetteShadow(ctx, tfImg, col * APE_TRANSFORM_FW, 0, APE_TRANSFORM_FW, APE_TRANSFORM_FH, p.x, p.y, tfW, tfH, (6 / APE_TRANSFORM_FH) * tfH, faceLeft, flyLift * s, 0.28);
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          ctx.translate(p.x, apeFootY);
          ctx.scale((faceLeft ? -1 : 1) * (2 - sq), sq);
          drawSmoothStripFrame(ctx, tfImg, APE_TRANSFORM_FW, APE_TRANSFORM_FH, 4, fFloat, -tfW / 2, tfY - apeFootY, tfW, tfH, false, 1);
          ctx.restore();
          this.drawPlayerBuffFx(ctx, p.x, apeFootY, s, tfH * (0.55 + prog * 0.45));
          return;
        }
      }

      // Pha 2: 8 dải animation Khỉ Đột tung chiêu riêng (ape_galick..ape_cadic) hoặc đi bộ / đánh thường
      let apeImg: HTMLImageElement;
      let cw: number;
      let ch: number;
      let fFloat: number;
      let loopAnim = true;
      let castProg = 0;
      if (this.apeSkillAnim) {
        const def = APE_SKILL_SHEETS[this.apeSkillAnim.key];
        const skImg = getApeSkillImg(this.apeSkillAnim.key);
        if (skImg.complete && skImg.naturalWidth > 0) {
          apeImg = skImg;
          cw = def.cw;
          ch = def.ch;
          castProg = Math.min(0.999, this.apeSkillAnim.timer / Math.max(0.01, this.apeSkillAnim.dur));
          loopAnim = this.apeSkillAnim.key === 'cadic' && this.barrageShotsLeft > 0;
          fFloat = this.apeSkillAnim.key === 'bind'
            ? (this.apeSkillAnim.timer < 0.28 ? (this.apeSkillAnim.timer / 0.28) * 2 : 2 + ((this.animTime * 3.5) % 2))
            : this.apeSkillAnim.key === 'regen'
            ? (this.apeSkillAnim.timer < 0.18
                ? this.apeSkillAnim.timer / 0.18
                : this.apeSkillAnim.timer < this.apeSkillAnim.dur - 0.28
                ? 1
                : 1 + ((this.apeSkillAnim.timer - (this.apeSkillAnim.dur - 0.28)) / 0.28) * 2)
            : loopAnim ? castProg * 4 : castProg * 3.99;
        } else {
          // Không bao giờ rơi về sprite Goku thường khi ảnh skill Khỉ đang giải mã!
          apeImg = getApeSpriteImg('walk');
          cw = APE_WALK_FW;
          ch = APE_WALK_FH;
          fFloat = (this.animTime * 6) % APE_FRAMES;
        }
      } else {
        // Khi không dùng skill: đi bộ 8-frame arcade (ape_walk.png) siêu mượt 10.5 fps!
        apeImg = getApeSpriteImg('walk');
        cw = APE_WALK_FW;
        ch = APE_WALK_FH;
        const totalFrames = Math.max(1, Math.floor((apeImg.naturalWidth || cw * APE_WALK_FRAMES) / cw));
        fFloat = isMoving ? (this.animTime * 10.5) % totalFrames : 0;
        if (isMoving && !isAirborneVisual) {
          const stepHalf = Math.floor(fFloat / 4);
          if (stepHalf !== this.apeLastStepHalf) {
            this.apeLastStepHalf = stepHalf;
            this.apeStomps.push({ x: this.playerX, z: this.playerZ, timer: 0, dur: 0.42 });
            if (this.apeStomps.length > 8) this.apeStomps.shift();
          }
        } else {
          this.apeLastStepHalf = -1;
        }
      }
      if (!apeImg.complete || apeImg.naturalWidth <= 0) {
        apeImg = getApeSpriteImg('walk');
        cw = APE_WALK_FW;
        ch = APE_WALK_FH;
        fFloat = 0;
      }
      if (apeImg.complete && apeImg.naturalWidth > 0) {
        const frameCount = this.apeSkillAnim ? APE_FRAMES : APE_WALK_FRAMES;
        const col = Math.max(0, Math.min(frameCount - 1, Math.floor(fFloat)));
        const apeH = 102 * s * this.apeVisualScale;
        const apeW = apeH * (cw / ch);
        const apeY = apeFootY - apeH + (10 / ch) * apeH;
        const pad = (10 / ch) * apeH;
        const sq = this.apeSkillAnim ? 1 + Math.sin(castProg * Math.PI) * 0.045 : 1;
        const stompBob = 0;

        // Bóng đổ thật + thân Khỉ Đột (cross-fade mượt + squash-stretch bám chân)
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.beginPath();
        ctx.ellipse(p.x, apeFootY + 2 * s, apeW * 0.36, apeH * 0.10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        this.drawSilhouetteShadow(ctx, apeImg, col * cw, 0, cw, ch, p.x, p.y, apeW, apeH, pad, faceLeft, flyLift * s, 0.28);

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        if (this.playerHurtTimer > 0) {
          ctx.filter = 'brightness(1.35)';
        }
        ctx.translate(p.x, apeFootY + stompBob);
        ctx.scale((faceLeft ? -1 : 1) * (2 - sq), sq);
        if (this.apeSkillAnim) {
          drawSmoothStripFrame(ctx, apeImg, cw, ch, frameCount, fFloat, -apeW / 2, apeY - apeFootY, apeW, apeH, loopAnim, 1);
        } else {
          // 8-frame walk vẽ thẳng sắc nét từng frame (không cross-fade gây bóng mờ giật!)
          ctx.drawImage(apeImg, col * cw, 0, cw, ch, -apeW / 2, apeY - apeFootY, apeW, apeH);
        }
        ctx.restore();

        // Hào quang Khỉ Đột (đỏ cam) + Khiên năng lượng + Tái tạo + Huýt sáo
        this.drawPlayerBuffFx(ctx, p.x, apeFootY, s, apeH);
        return;
      }
      return;
    }

    // Non-sprite fallback races keep oval shadow; Saiyan, Namek, Trái Đất và Frieza dùng bóng silhouette chuẩn theo pose!
    if (this.state.race !== 'saiyan' && !((this.state.race === 'namek' || this.state.race === 'earth' || this.state.race === 'frieza') && !this.playerDead)) {
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y - 1 * s, 26 * s, 9 * s, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Ki Aura is now rendered crisply via PixelFX back-buffer layer before Y-sorted draw

    // Expanding ground Ki launch ring on takeoff!
    if (this.flyLaunchRing) {
      const rp = 1 - this.flyLaunchRing.life / this.flyLaunchRing.maxLife;
      const lp = this.worldToScreen(this.flyLaunchRing.x, this.flyLaunchRing.z);
      ctx.save();
      ctx.strokeStyle = `rgba(186, 230, 253, ${((1 - rp) * 0.72).toFixed(2)})`;
      ctx.lineWidth = Math.max(1.2, (2.6 - rp * 1.6) * s);
      ctx.beginPath();
      ctx.ellipse(lp.x, lp.y + 1 * s, (12 + rp * 34) * s, (4.5 + rp * 12) * s, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Render fading anime high-speed flight afterimage ghosts (di ảnh mờ mờ) behind Goku!
    if (this.flyAfterimages.length > 0) {
      for (const gh of this.flyAfterimages) {
        const gp = this.worldToScreen(gh.x, gh.z);
        const u = Math.max(0, gh.life / gh.maxLife);
        const alpha = u * u * 0.44;
        const gy = gp.y - gh.lift * s - gh.dh + gh.footPad;
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.globalAlpha = alpha;
        if (gh.filter) ctx.filter = gh.filter;
        if (gh.lean !== 0) {
          ctx.translate(gp.x, gp.y - gh.lift * s);
          ctx.rotate(gh.lean);
          ctx.translate(-gp.x, -(gp.y - gh.lift * s));
        }
        if (gh.flip) {
          ctx.translate(gp.x, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(gh.img, gh.sx, gh.sy, gh.sw, gh.sh, -gh.dw / 2, gy, gh.dw, gh.dh);
        } else {
          ctx.drawImage(gh.img, gh.sx, gh.sy, gh.sw, gh.sh, gp.x - gh.dw / 2, gy, gh.dw, gh.dh);
        }
        ctx.restore();
      }
    }

    const drawY = p.y - flyLift * s - walkBob * s;

    if (this.state.race === 'saiyan') {
      // Crisp glowing aura rim outline hugging Goku's silhouette whenever transformed!
      const formRimFilter = (() => {
        if (this.transformForm === 'none' || this.playerDead) return '';
        const def = TRANSFORM_DEFS[this.transformForm];
        const glowR = (4.5 + Math.sin(this.animTime * 6.5) * 1.8).toFixed(1);
        return `drop-shadow(1px 0 0 ${def.color}) drop-shadow(-1px 0 0 ${def.color}) drop-shadow(0 1px 0 ${def.color}) drop-shadow(0 -1px 0 ${def.color}) drop-shadow(0 0 ${glowR}px ${def.glow})`;
      })();

      const customHurtDef = this.transformForm !== 'none' ? FORM_HURT_SHEETS[this.transformForm] : undefined;
      const customHurtImg = customHurtDef ? getFormWalkImg(customHurtDef.src) : null;
      const useCustomHurt = Boolean(customHurtDef && customHurtImg && customHurtImg.complete && customHurtImg.naturalWidth > 0);
      const hurtAtlas = getGokuHurtAtlas();
      if ((this.playerDead || this.playerHurtTimer > 0) && (useCustomHurt || (hurtAtlas.complete && hurtAtlas.naturalWidth > 0))) {
        const hW = useCustomHurt ? customHurtDef!.cw : GOKU_HURT_W;
        const hH = useCustomHurt ? customHurtDef!.ch : GOKU_HURT_H;
        const hurtSrc: CanvasImageSource = useCustomHurt
          ? customHurtImg!
          : getTransformedGokuSprite(hurtAtlas, GOKU_HURT_W, GOKU_HURT_H, this.transformForm);
        const scaleH = (this.state.fused ? 114 : 102) * s;
        const hh = scaleH * (useCustomHurt ? customHurtDef!.scale : 0.935);
        const hw = hh * (hW / hH);
        const hy = drawY - hh + (12 / hH) * hh;
        let hCol = 0;
        let recoilSx = 1;
        let recoilSy = 1;
        let bright = 1;
        if (this.playerDead) {
          hCol = this.deathTimer < 0.14 ? 0 : this.deathTimer < 0.32 ? 1 : this.deathTimer < 0.52 ? 2 : 3;
        } else {
          const prog = 1 - Math.max(0, this.playerHurtTimer / Math.max(0.01, this.playerHurtDur));
          // Smooth ease-out squash & recovery (zero harsh jitter or 28Hz strobe!)
          const impact = Math.pow(1 - prog, 2);
          recoilSx = 1 + 0.07 * impact;
          recoilSy = 1 - 0.06 * impact;
          bright = prog < 0.38 ? 1 + (1 - prog / 0.38) * 0.42 : 1;
        }
        const flipHurt = this.playerHurtDir < 0;
        this.drawSilhouetteShadow(ctx, hurtSrc, hCol * hW, 0, hW, hH, p.x, p.y, hw * recoilSx, hh * recoilSy, (12 / hH) * hh, flipHurt, flyLift * s, 0.25);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        const hurtFilter = [formRimFilter, bright > 1.02 ? `brightness(${bright.toFixed(2)})` : ''].filter(Boolean).join(' ');
        if (hurtFilter) ctx.filter = hurtFilter;
        // Pivot squash/recoil around boot baseline drawY so feet slide smoothly without jumping
        if (recoilSx !== 1 || recoilSy !== 1) {
          ctx.translate(p.x, drawY);
          ctx.scale(recoilSx, recoilSy);
          ctx.translate(-p.x, -drawY);
        }
        if (flipHurt) {
          ctx.translate(p.x, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(hurtSrc, hCol * hW, 0, hW, hH, -hw / 2, hy, hw, hh);
        } else {
          ctx.drawImage(hurtSrc, hCol * hW, 0, hW, hH, p.x - hw / 2, hy, hw, hh);
        }
        ctx.restore();
        return;
      }
      const scaleH = (this.state.fused ? 114 : 102) * s;
      const baseFootY = drawY;
      let flipX = false;

      // 7 Animation dáng Goku tung chiêu Xayda (cross-fade mượt + squash-stretch bám chân!)
      if (this.skillCastAnim && !isAirborneVisual && !this.transformSeq && !this.activeBeam) {
        const def = GOKU_SKILL_CAST_SHEETS[this.skillCastAnim.key];
        const rawCastImg = getGokuSkillCastImg(this.skillCastAnim.key);
        if (rawCastImg.complete && rawCastImg.naturalWidth > 0) {
          const castSrc = getTransformedGokuSprite(rawCastImg, def.cw, def.ch, this.transformForm);
          const prog = Math.min(0.999, this.skillCastAnim.timer / Math.max(0.01, this.skillCastAnim.dur));
          const loopCast = this.skillCastAnim.key === 'cadic' && this.barrageShotsLeft > 0;
          const fFloat = this.skillCastAnim.key === 'bind'
            ? (this.skillCastAnim.timer < 0.28 ? (this.skillCastAnim.timer / 0.28) * 2 : 2 + ((this.animTime * 3.5) % 2))
            : this.skillCastAnim.key === 'regen'
            ? (this.skillCastAnim.timer < 0.18
                ? this.skillCastAnim.timer / 0.18
                : this.skillCastAnim.timer < this.skillCastAnim.dur - 0.28
                ? 1
                : 1 + ((this.skillCastAnim.timer - (this.skillCastAnim.dur - 0.28)) / 0.28) * 2)
            : loopCast ? prog * 4 : prog * 3.99;
          const col = Math.min(3, Math.floor(fFloat));
          const chH = scaleH * 0.96;
          const chW = chH * (def.cw / def.ch);
          const footPad = (6 / def.ch) * chH;
          const cy = baseFootY - chH + footPad;
          const sq = 1 + Math.sin(prog * Math.PI) * 0.045;
          this.drawSilhouetteShadow(ctx, castSrc, col * def.cw, 0, def.cw, def.ch, p.x, p.y, chW, chH, footPad, this.skillCastAnim.flipX, flyLift * s, 0.25);
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          if (formRimFilter) ctx.filter = formRimFilter;
          ctx.translate(p.x, baseFootY);
          ctx.scale((this.skillCastAnim.flipX ? -1 : 1) * (2 - sq), sq);
          drawSmoothStripFrame(ctx, castSrc, def.cw, def.ch, 4, fFloat, -chW / 2, cy - baseFootY, chW, chH, loopCast, 1);
          ctx.restore();
          this.drawPlayerBuffFx(ctx, p.x, baseFootY, s, chH);
          return;
        }
      }

      // Dedicated 4-frame Power-Up Stance during transformation charge & smooth burst transition!
      if (this.transformSeq) {
        const seq = this.transformSeq;
        const postT = seq.applied ? seq.timer - seq.chargeDur : -1;
        if (!seq.applied || postT < 0.24) {
          const puAtlas = getGokuPowerupAtlas();
          if (puAtlas.complete && puAtlas.naturalWidth > 0) {
            let puCol = 0;
            let puNextCol = 0;
            let puBlend = 0;
            let puSx = 1;
            let puSy = 1;
            let puOx = 0;
            let puOy = 0;
            let puBright = 1;

            if (!seq.applied) {
              const prog = Math.min(1, seq.timer / seq.chargeDur);
              // Smooth progressive power-up curve with soft cross-fade between poses 0 -> 1 -> 2
              if (prog < 0.30) {
                const t = prog / 0.30;
                const ease = 1 - Math.pow(1 - t, 2);
                puCol = 0;
                puSy = 1 - 0.055 * ease;
                puSx = 1 + 0.05 * ease;
              } else if (prog < 0.38) {
                puCol = 0; puNextCol = 1; puBlend = (prog - 0.30) / 0.08;
                puSy = 0.955; puSx = 1.045;
              } else if (prog < 0.66) {
                const t = (prog - 0.38) / 0.28;
                puCol = 1;
                puSy = 0.96 + 0.025 * Math.sin(t * Math.PI);
                puSx = 1.04 - 0.02 * Math.sin(t * Math.PI);
                puBright = 1 + 0.14 * t;
              } else if (prog < 0.74) {
                puCol = 1; puNextCol = 2; puBlend = (prog - 0.66) / 0.08;
                puSy = 0.99; puSx = 1.01;
                puBright = 1.15;
              } else {
                const t = (prog - 0.74) / 0.26;
                puCol = 2;
                puSy = 1 + 0.045 * t;
                puSx = 1 - 0.025 * t;
                puBright = 1.15 + 0.42 * (t * t);
              }
              const vib = (0.35 + prog * 1.15) * s;
              puOx = Math.sin(this.animTime * 46) * vib;
              puOy = Math.cos(this.animTime * 38) * vib * 0.3;
            } else {
              // Smooth explosive release pose right after flash, easing cleanly into transformed idle!
              puCol = 3;
              const u = Math.min(1, postT / 0.24);
              const easeOut = 1 - Math.pow(1 - u, 2);
              puSy = 1.06 - 0.06 * easeOut;
              puSx = 0.96 + 0.04 * easeOut;
              puBright = 1 + 0.45 * (1 - easeOut);
            }

            const puSrc = seq.applied
              ? getTransformedGokuSprite(puAtlas, GOKU_POWERUP_W, GOKU_POWERUP_H, this.transformForm)
              : puAtlas;
            const ph = scaleH * 0.96;
            const pw = ph * (GOKU_POWERUP_W / GOKU_POWERUP_H);
            const py = baseFootY - ph + (12 / GOKU_POWERUP_H) * ph;
            this.drawSilhouetteShadow(ctx, puSrc, puCol * GOKU_POWERUP_W, 0, GOKU_POWERUP_W, GOKU_POWERUP_H, p.x + puOx, p.y, pw * puSx, ph * puSy, (12 / GOKU_POWERUP_H) * ph, false, flyLift * s, 0.25);
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            // Warm backlit energy rim-light from the surrounding aura illuminates Goku's body & edges!
            const seqDef = TRANSFORM_DEFS[seq.targetForm];
            const chargeRim = !seq.applied
              ? `drop-shadow(0 0 2px #ffffff) drop-shadow(0 0 8px ${seqDef.glow}) saturate(1.12)`
              : formRimFilter;
            const puFilter = [
              chargeRim,
              puBright > 1.02 ? `brightness(${puBright.toFixed(2)})` : '',
            ].filter(Boolean).join(' ');
            if (puFilter) ctx.filter = puFilter;
            ctx.translate(p.x + puOx, baseFootY + puOy);
            ctx.scale(puSx, puSy);
            ctx.translate(-p.x, -baseFootY);
            if (puBlend > 0.01 && puNextCol !== puCol) {
              ctx.globalAlpha = 1 - puBlend * 0.65;
              ctx.drawImage(puSrc, puCol * GOKU_POWERUP_W, 0, GOKU_POWERUP_W, GOKU_POWERUP_H, p.x - pw / 2, py, pw, ph);
              ctx.globalAlpha = puBlend;
              ctx.drawImage(puSrc, puNextCol * GOKU_POWERUP_W, 0, GOKU_POWERUP_W, GOKU_POWERUP_H, p.x - pw / 2, py, pw, ph);
            } else {
              ctx.drawImage(puSrc, puCol * GOKU_POWERUP_W, 0, GOKU_POWERUP_W, GOKU_POWERUP_H, p.x - pw / 2, py, pw, ph);
            }
            ctx.restore();
            return;
          }
        }
      }

      // 4-direction V2 Melee Punch Combo (uses dedicated transformed melee sheets when available!)
      if (this.meleeSlashTimer > 0 && !this.activeBeam) {
        const mKey: GokuMeleeKey =
          Math.abs(this.meleeDirX) >= Math.abs(this.meleeDirZ) * 0.85
            ? 'right'
            : this.meleeDirZ < 0
            ? 'back'
            : 'front';
        const customMeleeDef = this.transformForm !== 'none' ? FORM_MELEE_SHEETS[this.transformForm]?.[mKey] : undefined;
        const customMeleeImg = customMeleeDef ? getFormWalkImg(customMeleeDef.src) : null;
        const useCustomMelee = Boolean(customMeleeDef && customMeleeImg && customMeleeImg.complete && customMeleeImg.naturalWidth > 0);
        const mSheet = useCustomMelee ? customMeleeDef! : GOKU_MELEE_SHEETS[mKey];
        const mAtlas = useCustomMelee ? customMeleeImg! : getGokuMeleeV2(mKey);
        if (mAtlas.complete && mAtlas.naturalWidth > 0) {
          const mSrc: CanvasImageSource = useCustomMelee
            ? mAtlas
            : getTransformedGokuSprite(mAtlas, mSheet.cw, mSheet.ch, this.transformForm);
          const prog = 1 - Math.max(0, this.meleeSlashTimer / Math.max(0.01, this.meleeSlashDur));
          const mCol = prog < 0.22 ? 0 : this.comboStep + 1;
          const mh = scaleH * mSheet.scale;
          const mw = mh * (mSheet.cw / mSheet.ch);
          const my = baseFootY - mh + (12 / mSheet.ch) * mh;
          const mFlip = mKey === 'right' && this.meleeDirX < -0.1;
          this.drawSilhouetteShadow(ctx, mSrc, mCol * mSheet.cw, 0, mSheet.cw, mSheet.ch, p.x, p.y, mw, mh, (12 / mSheet.ch) * mh, mFlip, flyLift * s, 0.25);
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          if (formRimFilter) ctx.filter = formRimFilter;
          if (mFlip) {
            ctx.translate(p.x, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(mSrc, mCol * mSheet.cw, 0, mSheet.cw, mSheet.ch, -mw / 2, my, mw, mh);
          } else {
            ctx.drawImage(mSrc, mCol * mSheet.cw, 0, mSheet.cw, mSheet.ch, p.x - mw / 2, my, mw, mh);
          }
          ctx.restore();
          return;
        }
      }

      {
        let kameImg: HTMLImageElement | null = null;
        let kameCol = -1; // >= 0 when using a 4-frame transformed Kamehameha atlas
        let kameCanvasW = 381;
        let kameCanvasH = 504;
        let kameScale = 0.892;
        const customKameSet = this.transformForm !== 'none' ? FORM_KAME_SHEETS[this.transformForm] : undefined;

        // Smooth 4-phase Kamehameha transition (Wind-up -> Charge -> Fire Lunge -> Stand-up Recovery)
        // Pivoted around (p.x, baseFootY) so boots stay 100% glued to the ground!
        let animSx = 1;
        let animSy = 1;
        let animOx = 0;
        let animOy = 0;
        let showWindupIdle = false;

        if (this.activeBeam) {
          const ab = this.activeBeam;
          const t = ab.timer;
          const charging = t < ab.chargeDur;
          const dirSign = Math.abs(ab.dx) >= 0.45 ? (ab.dx < 0 ? -1 : 1) : 0;
          const kp = getGokuKameSprites();

          if (t < 0.06) {
            // Phase 1a: Anticipation crouch while still in V2 upright idle
            showWindupIdle = true;
            const u = t / 0.06;
            const e = u * u;
            animSy = 1 - 0.11 * e;
            animSx = 1 + 0.09 * e;
            animOx = -3.2 * s * dirSign * e;
          } else {
            if (Math.abs(ab.dx) < 0.45) {
              flipX = false;
              const ckUd = customKameSet?.ud;
              const ckUdImg = ckUd ? getFormWalkImg(ckUd.src) : null;
              if (ckUd && ckUdImg && ckUdImg.complete && ckUdImg.naturalWidth > 0) {
                kameCanvasW = ckUd.cw;
                kameCanvasH = ckUd.ch;
                kameScale = ckUd.scale;
                kameImg = ckUdImg;
                kameCol = ab.dz < 0 ? (charging ? 2 : 3) : (charging ? 0 : 1);
              } else {
                kameCanvasW = 336;
                kameCanvasH = 480;
                kameScale = 0.890;
                kameImg = ab.dz < 0
                  ? (charging ? kp.backC : kp.backF)
                  : (charging ? kp.frontC : kp.frontF);
              }
            } else {
              flipX = ab.dx < -0.1;
              const ckSide = customKameSet?.side;
              const ckSideImg = ckSide ? getFormWalkImg(ckSide.src) : null;
              if (ckSide && ckSideImg && ckSideImg.complete && ckSideImg.naturalWidth > 0) {
                kameCanvasW = ckSide.cw;
                kameCanvasH = ckSide.ch;
                kameScale = ckSide.scale;
                kameImg = ckSideImg;
                if (charging) {
                  kameCol = t < ab.chargeDur * 0.48 ? 0 : 1;
                } else {
                  const fireT = t - ab.chargeDur;
                  kameCol = fireT < 0.085 ? 2 : 3;
                }
              } else {
                kameCanvasW = 287;
                kameCanvasH = 375;
                kameScale = 0.910;
                if (charging) {
                  kameImg = t < ab.chargeDur * 0.48 ? kp.side0 : kp.side1;
                } else {
                  const fireT = t - ab.chargeDur;
                  kameImg = fireT < 0.085 ? kp.side2 : kp.side3;
                }
              }
            }

            if (t < 0.16) {
              // Phase 1b: Stance-plant squash & settle into Kame charge pose
              const u = (t - 0.06) / 0.10;
              const easeOut = 1 - (1 - u) * (1 - u);
              animSy = 0.88 + 0.12 * easeOut;
              animSx = 1.10 - 0.10 * easeOut;
              animOx = -2.4 * s * dirSign * (1 - easeOut);
            } else if (charging) {
              // Phase 2: Charging tension crouch + subtle power tremor
              const cp = Math.min(1, (t - 0.16) / Math.max(0.01, ab.chargeDur - 0.16));
              animSy = 1 - 0.035 * cp;
              animSx = 1 + 0.035 * cp;
              const vib = cp * cp * 1.2 * s;
              animOx = Math.sin(t * 68) * vib;
              animOy = Math.cos(t * 53) * vib * 0.5;
            } else {
              // Phase 3: Explosive forward lunge on release + sustained beam recoil tremor
              const fireT = t - ab.chargeDur;
              if (fireT < 0.12) {
                const lunge = 1 - fireT / 0.12;
                const e = lunge * lunge;
                animOx = 6.0 * s * dirSign * e;
                animOy = (Math.abs(ab.dx) < 0.45 ? (ab.dz < 0 ? -3.5 : 3.5) : 0) * s * e;
                animSx = 1 + 0.08 * e;
                animSy = 1 - 0.06 * e;
              } else {
                const fadeFrac = Math.max(0, 1 - Math.max(0, fireT - ab.fireDur) / Math.max(0.01, ab.fadeDur));
                const vib = 0.9 * s * fadeFrac;
                animOx = Math.sin(t * 78) * vib;
                animOy = Math.cos(t * 64) * vib * 0.6;
              }
            }
          }
        } else if (this.kameRecover) {
          // Phase 4: Smooth follow-through & stand back up to V2 idle
          const kr = this.kameRecover;
          const u = Math.min(1, kr.timer / kr.dur);
          if (u < 0.45) {
            // Still in fire pose easing back upright
            const f = u / 0.45;
            const kp = getGokuKameSprites();
            if (Math.abs(kr.dx) < 0.45) {
              flipX = false;
              const ckUd = customKameSet?.ud;
              const ckUdImg = ckUd ? getFormWalkImg(ckUd.src) : null;
              if (ckUd && ckUdImg && ckUdImg.complete && ckUdImg.naturalWidth > 0) {
                kameCanvasW = ckUd.cw;
                kameCanvasH = ckUd.ch;
                kameScale = ckUd.scale;
                kameImg = ckUdImg;
                kameCol = kr.dz < 0 ? 3 : 1;
              } else {
                kameCanvasW = 336;
                kameCanvasH = 480;
                kameScale = 0.890;
                kameImg = kr.dz < 0 ? kp.backF : kp.frontF;
              }
            } else {
              flipX = kr.dx < -0.1;
              const ckSide = customKameSet?.side;
              const ckSideImg = ckSide ? getFormWalkImg(ckSide.src) : null;
              if (ckSide && ckSideImg && ckSideImg.complete && ckSideImg.naturalWidth > 0) {
                kameCanvasW = ckSide.cw;
                kameCanvasH = ckSide.ch;
                kameScale = ckSide.scale;
                kameImg = ckSideImg;
                kameCol = f < 0.65 ? 2 : 0;
              } else {
                kameCanvasW = 287;
                kameCanvasH = 375;
                kameScale = 0.910;
                kameImg = f < 0.65 ? kp.side2 : kp.side0;
              }
            }
            animSy = 0.96 + 0.07 * f;
            animSx = 1.04 - 0.06 * f;
          } else {
            // Settle into V2 idle smoothly
            const f = (u - 0.45) / 0.55;
            const easeOut = 1 - (1 - f) * (1 - f);
            animSy = 1.03 - 0.03 * easeOut;
            animSx = 0.98 + 0.02 * easeOut;
          }
        }

        // Exact scale match to V2 standing/walking Goku (h_r≈0.945..0.950 -> 0.890..0.892)
        // Align foot baseline identically so feet never jump when entering/exiting Kamehameha
        const kameH = scaleH * kameScale;
        const kameW = kameH * (kameCanvasW / kameCanvasH);
        const kameY = baseFootY - kameH + (12 / kameCanvasH) * kameH;

        // Dedicated 8-direction V2 sprites for BOTH idle (col 1 upright) & walk (cols 0..3)
        // Keeps Goku tall and 100% seamless with zero chibi-to-tall jump when starting/stopping
        const useGokuV2 = (!this.activeBeam || showWindupIdle) && !kameImg && this.meleeSlashTimer <= 0;
        const walkMeta = GOKU_WALK_ROWS[this.facingDir] || GOKU_WALK_ROWS.front;
        const walkSheet = GOKU_WALK_SHEETS[walkMeta.sheet];
        const walkAtlas = getGokuWalkV2(walkMeta.sheet);
        const v2Ready = useGokuV2 && walkAtlas.complete && walkAtlas.naturalWidth > 0;

        // Intense power-up crouch & tremor during transformation charge!
        if (this.transformSeq && !this.transformSeq.applied) {
          const cp = Math.min(1, this.transformSeq.timer / this.transformSeq.chargeDur);
          animSy = 1 - 0.06 * cp;
          animSx = 1 + 0.06 * cp;
          const vib = (0.8 + cp * 2.1) * s;
          animOx += Math.sin(this.animTime * 72) * vib;
          animOy += Math.cos(this.animTime * 58) * vib * 0.4;
        }

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        // Cast cyan/magenta energy bounce light onto Goku's arms & face while charging/firing Kamehameha!
        const beamLightFilter = this.activeBeam
          ? this.activeBeam.color === '#d946ef'
            ? 'drop-shadow(0 0 6px #f0abfc) brightness(1.08)'
            : 'drop-shadow(0 0 6px #7dd3fc) brightness(1.08)'
          : '';
        const finalGokuFilter = [formRimFilter, beamLightFilter].filter(Boolean).join(' ');
        if (finalGokuFilter) ctx.filter = finalGokuFilter;
        // Apply foot-anchored squash/stretch/lunge/tremor around (p.x, baseFootY)
        if (animSx !== 1 || animSy !== 1 || animOx !== 0 || animOy !== 0) {
          ctx.translate(p.x + animOx, baseFootY + animOy);
          ctx.scale(animSx, animSy);
          ctx.translate(-p.x, -baseFootY);
        }
        if (kameImg && kameImg.complete && kameImg.naturalWidth > 0) {
          const kameSrc: CanvasImageSource =
            kameCol >= 0
              ? kameImg
              : getTransformedGokuSprite(kameImg, kameImg.naturalWidth, kameImg.naturalHeight, this.transformForm);
          // Cast real directional silhouette shadow of Goku's Kamehameha stance BEFORE applying Goku's glow/transform!
          ctx.restore();
          this.drawSilhouetteShadow(
            ctx,
            kameSrc,
            kameCol >= 0 ? kameCol * kameCanvasW : 0,
            0,
            kameCol >= 0 ? kameCanvasW : kameImg.naturalWidth,
            kameCol >= 0 ? kameCanvasH : kameImg.naturalHeight,
            p.x + animOx,
            p.y,
            kameW * animSx,
            kameH * animSy,
            (12 / kameCanvasH) * kameH,
            flipX,
            flyLift * s,
            0.25
          );
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          if (finalGokuFilter) ctx.filter = finalGokuFilter;
          if (animSx !== 1 || animSy !== 1 || animOx !== 0 || animOy !== 0) {
            ctx.translate(p.x + animOx, baseFootY + animOy);
            ctx.scale(animSx, animSy);
            ctx.translate(-p.x, -baseFootY);
          }
          if (flipX) {
            ctx.translate(p.x, 0);
            ctx.scale(-1, 1);
            if (kameCol >= 0) {
              ctx.drawImage(kameSrc, kameCol * kameCanvasW, 0, kameCanvasW, kameCanvasH, -kameW / 2, kameY, kameW, kameH);
            } else {
              ctx.drawImage(kameSrc, -kameW / 2, kameY, kameW, kameH);
            }
          } else if (kameCol >= 0) {
            ctx.drawImage(kameSrc, kameCol * kameCanvasW, 0, kameCanvasW, kameCanvasH, p.x - kameW / 2, kameY, kameW, kameH);
          } else {
            ctx.drawImage(kameSrc, p.x - kameW / 2, kameY, kameW, kameH);
          }
        } else if (v2Ready) {
          // Use dedicated hand-drawn 8-direction transformation sprite sheets whenever available!
          const formDir: FormDirKey =
            this.facingDir === 'front' ? 'front' :
            this.facingDir === 'back' ? 'back' :
            this.facingDir === 'front_right' || this.facingDir === 'front_left' ? 'front_right' :
            this.facingDir === 'back_right' || this.facingDir === 'back_left' ? 'back_right' :
            'right';
          const formMap = this.transformForm !== 'none' ? FORM_WALK_SHEETS[this.transformForm] : undefined;
          const customFormSheet = formMap?.[formDir] ?? (formDir !== 'front' && formDir !== 'back' ? formMap?.right : undefined);
          const customFormImg = customFormSheet ? getFormWalkImg(customFormSheet.src) : null;
          const isWalkingNow =
            isMoving && !this.state.flying && !showWindupIdle && !(this.transformSeq && !this.transformSeq.applied);

          if ((this.fishingState || this.fishCelebrateTimer > 0) && getMapAssets().gokuFish.complete && getMapAssets().gokuFish.naturalWidth > 0) {
            const fishImg = getMapAssets().gokuFish;
            const fcw = 253;
            const fch = 343;
            const isBite = this.fishingState?.phase === 'bite';
            const isCeleb = this.fishCelebrateTimer > 0;
            const fCol = isCeleb ? 3 : isBite ? 2 : 0;
            const fSrc = getTransformedGokuSprite(fishImg, fcw, fch, this.transformForm);
            const fh = scaleH * 1.02;
            const fw = fh * (fcw / fch);
            // Smooth 60fps breathing sway when waiting, rapid micro-tug on bite, happy hop on catch!
            let fSx = 1;
            let fSy = 1;
            let fOx = 0;
            let fOy = 0;
            if (isCeleb) {
              const cp = 1 - this.fishCelebrateTimer / 0.85;
              const hop = Math.sin(Math.min(1, cp * 2.2) * Math.PI);
              fOy = -hop * 9 * s;
              fSx = 1 - 0.05 * hop;
              fSy = 1 + 0.07 * hop;
            } else if (isBite) {
              fOx = Math.sin(this.animTime * 44) * 1.6 * s;
              fOy = Math.abs(Math.sin(this.animTime * 22)) * 1.4 * s;
              fSx = 1.03;
              fSy = 0.97;
            } else {
              const br = Math.sin(this.animTime * 2.4);
              fSy = 1 + br * 0.018;
              fSx = 1 - br * 0.01;
            }
            const fy = baseFootY - fh + 8 * s + fOy;
            ctx.restore();
            this.drawSilhouetteShadow(ctx, fSrc, fCol * fcw, 0, fcw, fch, p.x + fOx, p.y, fw * fSx, fh * fSy, 8 * s, false, Math.max(0, -fOy), 0.25);
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            if (finalGokuFilter) ctx.filter = finalGokuFilter;
            ctx.translate(p.x + fOx, baseFootY + fOy);
            ctx.scale(fSx, fSy);
            ctx.translate(-(p.x + fOx), -(baseFootY + fOy));
            ctx.drawImage(fSrc, fCol * fcw, 0, fcw, fch, p.x + fOx - fw * 0.42, fy, fw, fh);
          } else if (isAirborneVisual) {
            // Dedicated 8-direction flying + Cân Đẩu Vân mount + silky takeoff/landing + hover!
            const faceLeft = this.facingDir === 'left' || this.facingDir === 'front_left' || this.facingDir === 'back_left';
            if (this.ridingNimbus) {
              const nimImg = getMapAssets().nimbus;
              const hovDef = GOKU_FLY_SHEETS.hover;
              const hovImg = getGokuFlySheet('hover');
              // Silky 60fps cross-blended 4-frame Nimbus cloud + gentle aerodynamic banking!
              const fRaw = this.animTime * 6.5;
              const f0 = Math.floor(fRaw) % 4;
              const f1 = (f0 + 1) % 4;
              const frac = fRaw - Math.floor(fRaw);
              const nimH = 44 * s;
              const nimW = nimH * (225 / 121);
              const fh = scaleH * hovDef.scale * 0.92;
              const fw = fh * (hovDef.cw / hovDef.ch);
              const breath = 1 + Math.sin(this.animTime * 3.8) * 0.012;
              const gokuLagY = Math.sin(this.animTime * 3.6 - 0.6) * 1.4 * s;
              const gokuY = baseFootY - fh + 6 * s + gokuLagY;
              const nimY = baseFootY - nimH * 0.42;
              // Soft ground shadow far below matching normal flight altitude
              ctx.restore();
              ctx.save();
              ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
              ctx.beginPath();
              ctx.ellipse(p.x + 12 * s, p.y + 3 * s, nimW * 0.40, nimH * 0.20, 0, 0, Math.PI * 2);
              ctx.fill();
              ctx.restore();
              ctx.save();
              ctx.imageSmoothingEnabled = false;
              ctx.translate(p.x, baseFootY);
              ctx.rotate(this.nimLeanCur);
              ctx.translate(-p.x, -baseFootY);
              // Draw 60fps cross-blended Golden Nimbus Cloud under Goku's feet
              if (nimImg.complete && nimImg.naturalWidth > 0) {
                ctx.save();
                if (faceLeft) {
                  ctx.translate(p.x, 0);
                  ctx.scale(-1, 1);
                  ctx.globalAlpha = 1 - frac * 0.45;
                  ctx.drawImage(nimImg, f0 * 225, 0, 225, 121, -nimW / 2, nimY, nimW, nimH);
                  ctx.globalAlpha = frac * 0.72;
                  ctx.drawImage(nimImg, f1 * 225, 0, 225, 121, -nimW / 2, nimY, nimW, nimH);
                } else {
                  ctx.globalAlpha = 1 - frac * 0.45;
                  ctx.drawImage(nimImg, f0 * 225, 0, 225, 121, p.x - nimW / 2, nimY, nimW, nimH);
                  ctx.globalAlpha = frac * 0.72;
                  ctx.drawImage(nimImg, f1 * 225, 0, 225, 121, p.x - nimW / 2, nimY, nimW, nimH);
                }
                ctx.restore();
              }
              // Draw Goku standing smoothly on top of Nimbus (no 4fps frame pop!)
              if (hovImg.complete && hovImg.naturalWidth > 0) {
                const gSrc = getTransformedGokuSprite(hovImg, hovDef.cw, hovDef.ch, this.transformForm);
                // Record subtle golden afterimage ghosts while riding Cân Đẩu Vân at speed
                if (isMoving && this.flyLiftCur > 8 && this.flyAfterimageTimer <= 0) {
                  this.flyAfterimageTimer = 0.048;
                  const ghostFilter = 'brightness(1.22) sepia(0.45) saturate(1.9)';
                  if (nimImg.complete && nimImg.naturalWidth > 0) {
                    this.flyAfterimages.push({
                      x: this.playerX,
                      z: this.playerZ,
                      lift: this.flyLiftCur,
                      img: nimImg,
                      sx: f0 * 225,
                      sy: 0,
                      sw: 225,
                      sh: 121,
                      dw: nimW,
                      dh: nimH,
                      footPad: nimH * 0.58,
                      flip: faceLeft,
                      lean: this.nimLeanCur,
                      life: 0.24,
                      maxLife: 0.24,
                      filter: ghostFilter,
                    });
                  }
                  this.flyAfterimages.push({
                    x: this.playerX,
                    z: this.playerZ,
                    lift: this.flyLiftCur,
                    img: gSrc,
                    sx: 0,
                    sy: 0,
                    sw: hovDef.cw,
                    sh: hovDef.ch,
                    dw: fw,
                    dh: fh,
                    footPad: 6 * s,
                    flip: faceLeft,
                    lean: this.nimLeanCur,
                    life: 0.24,
                    maxLife: 0.24,
                    filter: ghostFilter,
                  });
                  if (this.flyAfterimages.length > 14) this.flyAfterimages.splice(0, 2);
                }
                if (finalGokuFilter) ctx.filter = finalGokuFilter;
                ctx.save();
                ctx.translate(p.x, baseFootY);
                ctx.scale(1, breath);
                ctx.translate(-p.x, -baseFootY);
                if (faceLeft) {
                  ctx.translate(p.x, 0);
                  ctx.scale(-1, 1);
                  ctx.drawImage(gSrc, 0, 0, hovDef.cw, hovDef.ch, -fw / 2, gokuY, fw, fh);
                } else {
                  ctx.drawImage(gSrc, 0, 0, hovDef.cw, hovDef.ch, p.x - fw / 2, gokuY, fw, fh);
                }
                ctx.restore();
              }
            } else {
            let flyKey: GokuFlySheetKey = 'hover';
            let flyFlip = false;
            let fCol = 0;
            let flySx = 1;
            let flySy = 1;
            if (this.flyLandTimer > 0) {
              // Smooth landing descent: frame 1 hovering down -> frame 2 soft knee cushion
              const lp = 1 - this.flyLandTimer / this.flyLandDur;
              flyKey = 'hover';
              flyFlip = faceLeft;
              fCol = lp < 0.58 ? 1 : 2;
              if (lp >= 0.58) {
                const c = Math.sin(((lp - 0.58) / 0.42) * Math.PI);
                flySx = 1 + 0.08 * c;
                flySy = 1 - 0.07 * c;
              }
            } else if (this.flyTakeoffTimer > 0) {
              // 3-phase silky takeoff: crouch squash -> upward leap stretch -> graceful settle
              const elapsed = this.flyTakeoffDur - this.flyTakeoffTimer;
              flyKey = 'hover';
              flyFlip = faceLeft;
              if (elapsed < 0.13) {
                const u = elapsed / 0.13;
                fCol = 2;
                flySx = 1 + 0.09 * Math.sin(u * Math.PI * 0.5);
                flySy = 1 - 0.09 * Math.sin(u * Math.PI * 0.5);
              } else if (elapsed < 0.36) {
                const u = (elapsed - 0.13) / 0.23;
                const bell = Math.sin(u * Math.PI);
                fCol = 3;
                flySx = 1 - 0.08 * bell;
                flySy = 1 + 0.10 * bell;
              } else {
                const u = (elapsed - 0.36) / 0.20;
                fCol = u < 0.5 ? 1 : 0;
                const settle = 1 - u;
                flySx = 1 + 0.03 * settle;
                flySy = 1 - 0.03 * settle;
              }
            } else if (!isMoving) {
              flyKey = 'hover';
              flyFlip = faceLeft;
              // Đứng lơ lửng: giữ vững Frame 0, thỉnh thoảng (~2.8s) gió thoảng 1 nhịp ngắn để sống động không bị đơ!
              const hc = this.animTime % 2.8;
              fCol = hc > 2.45 ? 1 : 0;
            } else {
              // Bay di chuyển: giữ dáng khí động học vững chắc, chỉ phất gió/áo nhẹ theo nhịp thưa (~2.0s) tạo điểm nhấn!
              const fc = this.animTime % 2.0;
              fCol = fc < 1.50 ? 0 : fc < 1.75 ? 1 : 2;
              if (this.facingDir === 'front') {
                flyKey = 'front';
              } else if (this.facingDir === 'back') {
                flyKey = 'back';
              } else if (this.facingDir === 'front_right') {
                flyKey = 'front_right';
              } else if (this.facingDir === 'front_left') {
                flyKey = 'front_right';
                flyFlip = true;
              } else if (this.facingDir === 'back_right') {
                flyKey = 'back_right';
              } else if (this.facingDir === 'back_left') {
                flyKey = 'back_right';
                flyFlip = true;
              } else if (this.facingDir === 'left') {
                flyKey = 'right';
                flyFlip = true;
              } else {
                flyKey = 'right';
              }
            }
            const flyDef = GOKU_FLY_SHEETS[flyKey];
            const flyImg = getGokuFlySheet(flyKey);
            if (flyImg.complete && flyImg.naturalWidth > 0) {
              const flySrc = getTransformedGokuSprite(flyImg, flyDef.cw, flyDef.ch, this.transformForm);
              const fh = scaleH * flyDef.scale;
              const fw = fh * (flyDef.cw / flyDef.ch);
              const footPad = flyKey === 'hover' ? (10 / flyDef.ch) * fh : -14 * s;
              const fy = baseFootY - fh + footPad;
              const totSx = animSx * flySx;
              const totSy = animSy * flySy;
              // Chỉ bật vệt bóng mờ dư ảnh khi Xayda đang Biến hình (SSJ / Kaioken / SSG / UI); bay thường dùng vệt gió nhẹ đồng bộ cả 4 tộc!
              if (isMoving && this.state.flying && this.flyLiftCur > 8 && this.transformForm !== 'none' && this.flyAfterimageTimer <= 0) {
                this.flyAfterimageTimer = 0.05;
                const ghostFilter =
                  this.transformForm === 'ssj' ? 'brightness(1.28) sepia(0.55) saturate(2.2)'
                  : this.transformForm === 'kaioken' ? 'brightness(1.15) sepia(0.6) hue-rotate(-45deg) saturate(2.4)'
                  : this.transformForm === 'ssg' ? 'brightness(1.18) sepia(0.55) hue-rotate(-30deg) saturate(2.2)'
                  : 'brightness(1.35) saturate(0.25)';
                this.flyAfterimages.push({
                  x: this.playerX,
                  z: this.playerZ,
                  lift: this.flyLiftCur,
                  img: flySrc,
                  sx: fCol * flyDef.cw,
                  sy: 0,
                  sw: flyDef.cw,
                  sh: flyDef.ch,
                  dw: fw,
                  dh: fh,
                  footPad,
                  flip: flyFlip,
                  lean: 0,
                  life: 0.24,
                  maxLife: 0.24,
                  filter: ghostFilter,
                });
                if (this.flyAfterimages.length > 7) this.flyAfterimages.shift();
              } else if (isMoving && this.state.flying && !this.ridingNimbus) {
                // Vệt gió mảnh nhẹ nhàng khi Xayda bay thường (đồng bộ 4 hành tinh)
                const moveAng = Math.atan2(this.moveDirZ, this.moveDirX);
                ctx.save();
                ctx.translate(p.x, fy + fh * 0.5);
                ctx.rotate(moveAng);
                ctx.strokeStyle = 'rgba(56, 189, 248, 0.40)';
                ctx.lineWidth = Math.max(2, 2.5 * s);
                ctx.lineCap = 'round';
                for (let wi = -1; wi <= 1; wi++) {
                  const wLen = (34 + ((this.animTime * 90 + wi * 17) % 22)) * s;
                  const wy = wi * 14 * s;
                  ctx.beginPath();
                  ctx.moveTo(-18 * s, wy);
                  ctx.lineTo(-18 * s - wLen, wy);
                  ctx.stroke();
                }
                ctx.restore();
              }
              ctx.restore();
              this.drawSilhouetteShadow(ctx, flySrc, fCol * flyDef.cw, 0, flyDef.cw, flyDef.ch, p.x + animOx, p.y, fw * totSx, fh * totSy, footPad, flyFlip, flyLift * s, 0.22);
              ctx.save();
              ctx.imageSmoothingEnabled = false;
              if (finalGokuFilter) ctx.filter = finalGokuFilter;
              if (totSx !== 1 || totSy !== 1 || animOx !== 0 || animOy !== 0) {
                ctx.translate(p.x + animOx, baseFootY + animOy);
                ctx.scale(totSx, totSy);
                ctx.translate(-p.x, -baseFootY);
              }
              if (flyFlip) {
                ctx.translate(p.x, 0);
                ctx.scale(-1, 1);
                ctx.drawImage(flySrc, fCol * flyDef.cw, 0, flyDef.cw, flyDef.ch, -fw / 2, fy, fw, fh);
              } else {
                ctx.drawImage(flySrc, fCol * flyDef.cw, 0, flyDef.cw, flyDef.ch, p.x - fw / 2, fy, fw, fh);
              }
            }
            }
          } else if (customFormSheet && customFormImg && customFormImg.complete && customFormImg.naturalWidth > 0) {
            const wCol = isWalkingNow ? Math.floor(this.animTime * 9) % 4 : customFormSheet.idleCol;
            const cw = customFormSheet.cw;
            const ch = customFormSheet.ch;
            const wh = scaleH * customFormSheet.scale;
            const ww = wh * (cw / ch);
            const wy = baseFootY - wh + (12 / ch) * wh;
            const flipCustom =
              this.facingDir === 'left' || this.facingDir === 'front_left' || this.facingDir === 'back_left';
            ctx.restore();
            this.drawSilhouetteShadow(ctx, customFormImg, wCol * cw, 0, cw, ch, p.x + animOx, p.y, ww * animSx, wh * animSy, (12 / ch) * wh, flipCustom, flyLift * s, 0.25);
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            if (finalGokuFilter) ctx.filter = finalGokuFilter;
            if (animSx !== 1 || animSy !== 1 || animOx !== 0 || animOy !== 0) {
              ctx.translate(p.x + animOx, baseFootY + animOy);
              ctx.scale(animSx, animSy);
              ctx.translate(-p.x, -baseFootY);
            }
            if (flipCustom) {
              ctx.translate(p.x, 0);
              ctx.scale(-1, 1);
              ctx.drawImage(customFormImg, wCol * cw, 0, cw, ch, -ww / 2, wy, ww, wh);
            } else {
              ctx.drawImage(customFormImg, wCol * cw, 0, cw, ch, p.x - ww / 2, wy, ww, wh);
            }
          } else {
            const wCol = isWalkingNow ? Math.floor(this.animTime * 9) % 4 : 1;
            const cw = walkSheet.cw;
            const ch = walkSheet.ch;
            const walkSrc = getTransformedGokuSprite(walkAtlas, cw, ch, this.transformForm);
            const wh = scaleH * walkMeta.scale;
            const ww = wh * (cw / ch) * (walkMeta.scaleX ?? 1);
            const wy = baseFootY - wh + (12 / ch) * wh;
            ctx.restore();
            this.drawSilhouetteShadow(ctx, walkSrc, wCol * cw, 0, cw, ch, p.x + animOx, p.y, ww * animSx, wh * animSy, (12 / ch) * wh, Boolean(walkMeta.flipX), flyLift * s, 0.25);
            ctx.save();
            ctx.imageSmoothingEnabled = false;
            if (finalGokuFilter) ctx.filter = finalGokuFilter;
            if (animSx !== 1 || animSy !== 1 || animOx !== 0 || animOy !== 0) {
              ctx.translate(p.x + animOx, baseFootY + animOy);
              ctx.scale(animSx, animSy);
              ctx.translate(-p.x, -baseFootY);
            }
            if (walkMeta.flipX) {
              ctx.translate(p.x, 0);
              ctx.scale(-1, 1);
              ctx.drawImage(walkSrc, wCol * cw, 0, cw, ch, -ww / 2, wy, ww, wh);
            } else {
              ctx.drawImage(walkSrc, wCol * cw, 0, cw, ch, p.x - ww / 2, wy, ww, wh);
            }
          }
        }
        ctx.restore();
      }
    } else if (this.state.race === 'namek' && !this.playerDead) {
      // ---- Chiến binh Namek 16-bit thật: bay 4 hướng khi bật F + đi bộ / đánh / 4 dáng tung chiêu ----
      if (isAirborneVisual && this.drawRaceFlight(ctx, 'namek', p.x, p.y, drawY, s * this.giantNamekScale, isMoving, flyLift, this.giantNamekTimer > 0 ? `drop-shadow(1.5px 0 0 #4ade80) drop-shadow(-1.5px 0 0 #4ade80) drop-shadow(0 0 ${(5 + Math.sin(this.animTime * 7) * 2).toFixed(1)}px rgba(74,222,128,0.88))` : '')) {
        this.drawPlayerBuffFx(ctx, p.x, drawY, s, 102 * s * this.giantNamekScale);
        return;
      }
      const flipSide = this.facingDir === 'left' || this.facingDir === 'front_left' || this.facingDir === 'back_left';
      let sheetKey: NamekSheetKey;
      let col = 0;
      let flip = false;
      if (this.giantNamekTransformTimer > 0) {
        // Quá trình Khổng lồ hóa 4-frame (namek/giant_transform.png)
        sheetKey = 'giant_transform';
        const prog = Math.min(0.999, 1 - this.giantNamekTransformTimer / 0.72);
        col = Math.floor(prog * 4);
        flip = flipSide;
      } else if (this.flurryLeft > 0) {
        // Chuỗi Đấm Liên Hoàn 4-frame tốc độ cao (namek/flurry.png)
        sheetKey = 'flurry';
        col = Math.floor(this.animTime * 16) % 4;
        flip = this.flurryDir.dx < -0.05;
      } else if (this.namekCastAnim) {
        // 4 dáng tung chưởng/phép Namek (Masenko, Trị thương, Sô cô la, Ma Phong Ba)
        sheetKey = this.namekCastAnim.key;
        const prog = Math.min(0.999, this.namekCastAnim.timer / Math.max(0.01, this.namekCastAnim.dur));
        col = Math.floor(prog * 4);
        flip = this.namekCastAnim.flipX;
      } else if (this.playerHurtTimer > 0) {
        // Trúng đòn: action frame 3
        sheetKey = 'action';
        col = 3;
        flip = this.playerHurtDir < 0;
      } else if (this.meleeSlashTimer > 0) {
        // Đánh cận chiến: action frame 1 (đấm) -> frame 2 (đá)
        sheetKey = 'action';
        const prog = 1 - Math.max(0, this.meleeSlashTimer / Math.max(0.01, this.meleeSlashDur));
        col = prog < 0.5 ? 1 : 2;
        flip = this.meleeDirX < -0.05;
      } else {
        if (this.facingDir === 'front') {
          sheetKey = 'down';
          col = isMoving ? Math.floor(this.animTime * 9) % NAMEK_SHEET_FRAMES : 0;
        } else if (this.facingDir === 'back') {
          sheetKey = 'up';
          col = isMoving ? Math.floor(this.animTime * 9) % NAMEK_SHEET_FRAMES : 0;
        } else {
          // Đứng im quay ngang dùng dáng thủ thế vững chắc (action frame 0), khi di chuyển mới dùng right!
          sheetKey = isMoving ? 'right' : 'action';
          col = isMoving ? Math.floor(this.animTime * 9) % NAMEK_SHEET_FRAMES : 0;
          flip = flipSide;
        }
      }
      const def = NAMEK_SPRITE_SHEETS[sheetKey];
      const img = getNamekSprite(sheetKey);
      if (img.complete && img.naturalWidth > 0) {
        const cw = def.cw;
        const ch = def.ch;
        const sh = 102 * s * this.giantNamekScale;
        const sw = sh * (cw / ch);
        const footPad = (8 / ch) * sh;
        const sy = drawY - sh + footPad;
        this.drawSilhouetteShadow(ctx, img, col * cw, 0, cw, ch, p.x, p.y, sw, sh, footPad, flip, flyLift * s, 0.25);
        ctx.save();
        if (this.giantNamekTimer > 0) {
          const gGlow = (5 + Math.sin(this.animTime * 7) * 2).toFixed(1);
          ctx.filter = `drop-shadow(1.5px 0 0 #4ade80) drop-shadow(-1.5px 0 0 #4ade80) drop-shadow(0 1.5px 0 #4ade80) drop-shadow(0 -1.5px 0 #4ade80) drop-shadow(0 0 ${gGlow}px rgba(74,222,128,0.88))`;
        }
        ctx.imageSmoothingEnabled = false;
        if (this.playerHurtTimer > 0) ctx.filter = 'brightness(1.3)';
        if (flip) {
          ctx.translate(p.x, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(img, col * cw, 0, cw, ch, -sw / 2, sy, sw, sh);
        } else {
          ctx.drawImage(img, col * cw, 0, cw, ch, p.x - sw / 2, sy, sw, sh);
        }
        ctx.restore();
      }
    } else if (this.state.race === 'earth') {
      // ---- Chiến binh Trái Đất 16-bit: bay 4 hướng khi bật F + đi bộ / đánh / hurt / 6 dáng tung chiêu ----
      if (isAirborneVisual && !this.playerDead && this.drawRaceFlight(ctx, 'earth', p.x, p.y, drawY, s, isMoving, flyLift, this.earthKaiokenTimer > 0 ? `drop-shadow(1.5px 0 0 #ef4444) drop-shadow(-1.5px 0 0 #ef4444) drop-shadow(0 0 ${(6 + Math.sin(this.animTime * 10) * 2).toFixed(1)}px rgba(239,68,68,0.9))` : '')) {
        this.drawPlayerBuffFx(ctx, p.x, drawY, s, 102 * s);
        return;
      }
      const flipSide = this.facingDir === 'left' || this.facingDir === 'front_left' || this.facingDir === 'back_left';
      let sheetKey: EarthSheetKey | null = null;
      let col = 0;
      let flip = false;
      if (this.earthCastAnim) {
        sheetKey = this.earthCastAnim.key;
        const def = EARTH_SPRITE_SHEETS[sheetKey];
        const prog = Math.min(0.999, this.earthCastAnim.timer / Math.max(0.01, this.earthCastAnim.dur));
        if (sheetKey === 'cast_spirit_bomb' && this.earthSpiritBomb) {
          // Đồng bộ 100% khung hình nhân vật với các pha Quả Cầu Kênh Khi:
          // 0..25% giơ tay lên (frame 0) -> 25..84% gồng tụ lực (frame 1) -> 84..100% lấy đà kéo tay (frame 2) -> vừa ném (frame 3)!
          if (!this.earthSpiritBomb.launched) {
            const spP = Math.min(1, this.earthSpiritBomb.timer / Math.max(0.01, this.earthSpiritBomb.chargeDur));
            col = spP < 0.25 ? 0 : spP < 0.84 ? 1 : 2;
          } else {
            col = 3;
          }
        } else {
          col = Math.floor(prog * def.frames);
        }
        flip = this.earthCastAnim.flipX;
      } else if (this.playerHurtTimer > 0) {
        // Bị dính đòn & giật lùi: chạy mượt 4 frame hurt.png (nhăn mặt ngả sau -> trượt chân -> chống đỡ -> đứng dậy)
        sheetKey = 'hurt';
        const hProg = 1 - Math.max(0, this.playerHurtTimer / Math.max(0.01, this.playerHurtDur));
        col = Math.min(3, Math.floor(hProg * 4));
        flip = this.playerHurtDir > 0;
      } else if (this.meleeSlashTimer > 0) {
        // Đấm Dragon: đòn đấm nhanh (frame 1 -> 2) và đòn kết đá cao (frame 3) ở nhịp combo
        sheetKey = 'action';
        const prog = 1 - Math.max(0, this.meleeSlashTimer / Math.max(0.01, this.meleeSlashDur));
        col = prog < 0.35 ? 1 : this.comboStep % 3 === 2 ? 3 : 2;
        flip = this.meleeDirX < -0.05;
      } else {
        if (this.facingDir === 'front') {
          sheetKey = 'walk_down';
          col = isMoving ? Math.floor(this.animTime * 9) % 4 : 0;
        } else if (this.facingDir === 'back') {
          sheetKey = 'walk_up';
          col = isMoving ? Math.floor(this.animTime * 9) % 4 : 0;
        } else {
          // Đứng im quay ngang dùng dáng thủ thế vững chắc (action frame 0), khi chạy mới dùng walk_right!
          sheetKey = isMoving ? 'walk_right' : 'action';
          col = isMoving ? Math.floor(this.animTime * 9) % 4 : 0;
          flip = flipSide;
        }
      }
      const sheetDef = EARTH_SPRITE_SHEETS[sheetKey];
      const sheetImg = getEarthSprite(sheetKey);
      if (sheetImg.complete && sheetImg.naturalWidth > 0) {
        const cw = sheetDef.cw;
        const ch = sheetDef.ch;
        const sh = 102 * s;
        const sw = sh * (cw / ch);
        const footPad = (8 / ch) * sh;
        // Bay lơ lửng lên không trung mượt mà khi đang tụ & ném Quả Cầu Kênh Khi!
        let sbLift = 0;
        if (this.earthCastAnim && this.earthCastAnim.key === 'cast_spirit_bomb') {
          const tp = Math.min(1, this.earthCastAnim.timer / Math.max(0.01, this.earthCastAnim.dur));
          if (tp < 0.72) {
            sbLift = (16 + Math.sin(Math.min(1, tp / 0.55) * Math.PI * 0.5) * 32) * s + Math.sin(this.animTime * 9) * 3 * s;
          } else {
            sbLift = 48 * s * Math.max(0, 1 - (tp - 0.72) / 0.28);
          }
        }
        const sy = drawY - sbLift - sh + footPad;
        this.drawSilhouetteShadow(ctx, sheetImg, col * cw, 0, cw, ch, p.x, p.y, sw, sh, footPad, flip, flyLift * s + sbLift, 0.25);
        ctx.save();
        if (this.earthKaiokenTimer > 0) {
          const kGlow = (6 + Math.sin(this.animTime * 10) * 2).toFixed(1);
          ctx.filter = `drop-shadow(1.5px 0 0 #ef4444) drop-shadow(-1.5px 0 0 #ef4444) drop-shadow(0 1.5px 0 #ef4444) drop-shadow(0 -1.5px 0 #ef4444) drop-shadow(0 0 ${kGlow}px rgba(239,68,68,0.9))`;
        }
        ctx.imageSmoothingEnabled = false;
        if (this.playerHurtTimer > 0 && this.earthKaiokenTimer <= 0) ctx.filter = 'brightness(1.3)';
        if (flip) {
          ctx.translate(p.x, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(sheetImg, col * cw, 0, cw, ch, -sw / 2, sy, sw, sh);
        } else {
          ctx.drawImage(sheetImg, col * cw, 0, cw, ch, p.x - sw / 2, sy, sw, sh);
        }
        ctx.restore();
      } else {
        // Fallback khi chưa có ảnh sprite Trái Đất
        const sprites = getEarthSprites();
        const img = sprites[this.facingDir] || sprites.front;
        const sh = (this.state.fused ? 108 : this.state.transformed ? 102 : 96) * s;
        const sw = sh * (256 / 306);
        if (img && img.complete && img.naturalWidth > 0) {
          ctx.drawImage(img, p.x - sw / 2, drawY - sh + 8 * s, sw, sh);
        }
      }
    } else if (this.state.race === 'frieza') {
      // ---- Hoàng Đế Vũ Trụ Frieza 16-bit: bay 4 hướng (cả dạng gốc & Golden!) + 8-frame 4 hướng + action/hurt/tung chiêu ----
      const isGolden = this.friezaGoldenTimer > 0;
      if (isAirborneVisual && !this.playerDead) {
        if (isGolden) {
          const gImg = getSkillVfxAnimImg('frieza_golden_aura');
          if (gImg.complete && gImg.naturalWidth > 0) {
            const gd = 165 * s;
            const gf = (this.animTime * 11) % 4;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.imageSmoothingEnabled = false;
            drawSmoothStripFrame(ctx, gImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, gf, p.x - gd / 2, drawY - gd * 0.78, gd, gd, true, 0.85);
            ctx.restore();
          }
        }
        if (this.drawRaceFlight(ctx, isGolden ? 'frieza_golden' : 'frieza', p.x, p.y, drawY, s, isMoving, flyLift, isGolden ? `drop-shadow(0 0 ${(6 + Math.sin(this.animTime * 10) * 2).toFixed(1)}px rgba(250,204,21,0.85))` : '')) {
          this.drawPlayerBuffFx(ctx, p.x, drawY, s, 104 * s);
          return;
        }
      }
      const flipSide = this.facingDir === 'left' || this.facingDir === 'front_left' || this.facingDir === 'back_left';
      let desiredKey: FriezaSheetKey = 'walk_down';
      let col = 0;
      let flip = false;
      if (this.friezaCastAnim) {
        desiredKey = this.friezaCastAnim.key;
        const def = FRIEZA_SPRITE_SHEETS[desiredKey];
        const prog = Math.min(0.999, this.friezaCastAnim.timer / Math.max(0.01, this.friezaCastAnim.dur));
        col = Math.min(def.frames - 1, Math.floor(prog * def.frames));
        flip = this.friezaCastAnim.flipX;
      } else if (this.playerHurtTimer > 0) {
        desiredKey = 'hurt';
        const hProg = 1 - Math.max(0, this.playerHurtTimer / Math.max(0.01, this.playerHurtDur));
        col = Math.min(3, Math.floor(hProg * 4));
        flip = this.playerHurtDir > 0;
      } else if (this.meleeSlashTimer > 0) {
        desiredKey = 'action';
        const prog = 1 - Math.max(0, this.meleeSlashTimer / Math.max(0.01, this.meleeSlashDur));
        col = prog < 0.35 ? 1 : this.comboStep % 3 === 2 ? 3 : 2;
        flip = this.meleeDirX < -0.05;
      } else if (isMoving) {
        if (this.facingDir === 'front') desiredKey = 'walk_down';
        else if (this.facingDir === 'back') desiredKey = 'walk_up';
        else {
          desiredKey = 'walk_right';
          flip = flipSide;
        }
        col = Math.floor(this.animTime * 11) % 8;
      } else {
        if (this.facingDir === 'front') {
          desiredKey = 'walk_down';
          col = 0;
        } else if (this.facingDir === 'back') {
          desiredKey = 'walk_up';
          col = 0;
        } else {
          // Đứng im quay ngang dùng dáng khoanh tay ngạo nghễ (action frame 0)
          desiredKey = 'action';
          col = 0;
          flip = flipSide;
        }
      }
      const { key: resolvedKey, img: fImg } = getFriezaSheetOrIdle(desiredKey, isGolden);
      const fDef = FRIEZA_SPRITE_SHEETS[resolvedKey];
      const safeCol = Math.min(fDef.frames - 1, col);
      if (fImg.complete && fImg.naturalWidth > 0) {
        const cw = fDef.cw;
        const ch = fDef.ch;
        const sh = 104 * s;
        const sw = sh * (cw / ch);
        const footPad = (6 / ch) * sh;
        let skyLift = 0;
        if (this.friezaCastAnim && this.friezaCastAnim.key === 'cast_sky') {
          const tp = Math.min(1, this.friezaCastAnim.timer / Math.max(0.01, this.friezaCastAnim.dur));
          skyLift = (18 + Math.sin(Math.min(1, tp / 0.5) * Math.PI * 0.5) * 34) * s * (tp > 0.78 ? Math.max(0, 1 - (tp - 0.78) / 0.22) : 1);
        }
        const sy = drawY - skyLift - sh + footPad;
        this.drawSilhouetteShadow(ctx, fImg, safeCol * cw, 0, cw, ch, p.x, p.y, sw, sh, footPad, flip, flyLift * s + skyLift, 0.25);

        // Hào quang Golden Frieza phía sau chân nhân vật
        if (isGolden) {
          const gImg = getSkillVfxAnimImg('frieza_golden_aura');
          if (gImg.complete && gImg.naturalWidth > 0) {
            const gd = 165 * s;
            const gf = (this.animTime * 11) % 4;
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.imageSmoothingEnabled = false;
            drawSmoothStripFrame(ctx, gImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, gf, p.x - gd / 2, drawY - skyLift - gd * 0.82, gd, gd, true, 0.88);
            ctx.restore();
          }
        }

        ctx.save();
        ctx.imageSmoothingEnabled = false;
        if (isGolden) {
          // Dùng bộ sprite Golden Frieza vàng-tím thật, chỉ thêm hào quang viền vàng nhẹ (KHÔNG tô sepia đè lên giáp tím!)
          const gGlow = (6 + Math.sin(this.animTime * 10) * 2).toFixed(1);
          ctx.filter = `drop-shadow(0 0 ${gGlow}px rgba(250,204,21,0.85))`;
        } else if (this.playerHurtTimer > 0) {
          ctx.filter = 'brightness(1.32)';
        }
        if (flip) {
          ctx.translate(p.x, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(fImg, safeCol * cw, 0, cw, ch, -sw / 2, sy, sw, sh);
        } else {
          ctx.drawImage(fImg, safeCol * cw, 0, cw, ch, p.x - sw / 2, sy, sw, sh);
        }
        ctx.restore();
      }
    } else {
      const portraitSrc = '/assets/portraits/namek.jpg';
      const img = getPortraitImg(portraitSrc);
      // Giant Namek: phóng to nhân vật Namek quanh chân (~1.65x) khi Khổng lồ hóa
      const giantScale = this.state.race === 'namek' ? this.giantNamekScale : 1;
      ctx.save();
      if (giantScale !== 1) {
        ctx.translate(p.x, drawY);
        ctx.scale(giantScale, giantScale);
        ctx.translate(-p.x, -drawY);
      }
      const r = 30 * s;
      ctx.save();
      ctx.beginPath();
      ctx.arc(p.x, drawY - r, r, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      if (img.complete) ctx.drawImage(img, p.x - r, drawY - r * 2, r * 2, r * 2);
      ctx.restore();
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(p.x, drawY - r, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }


    // Scouter Lock-On Reticle on the currently targeted mob (Tab to cycle!)
    if (this.targetedMobId) {
      const tm = this.mobs.find((x) => x.id === this.targetedMobId && x.hp > 0);
      if (tm) {
        const tp = this.worldToScreen(tm.x, tm.z);
        const s = this.pxPerUnit / 26;
        const col = tm.isBoss ? '#f59e0b' : '#22c55e';
        const pulse = 1 + Math.sin(this.animTime * 7) * 0.06;
        const rx = (tm.isBoss ? 34 : 22) * s * pulse;
        const ry = (tm.isBoss ? 14 : 9.5) * s * pulse;
        const boxH = (tm.isBoss ? 86 : 56) * s;
        const boxW = (tm.isBoss ? 68 : 44) * s;
        const bx = tp.x;
        const by = tp.y - boxH * 0.48;
        const brk = 8 * s;

        ctx.save();
        // Ground target ring
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.72;
        ctx.lineWidth = Math.max(1.5, 2 * s);
        ctx.setLineDash([6 * s, 4 * s]);
        ctx.lineDashOffset = -this.animTime * 22;
        ctx.beginPath();
        ctx.ellipse(tp.x, tp.y + 1 * s, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        // 4 crisp Scouter corner brackets around mob silhouette
        ctx.globalAlpha = 0.92;
        ctx.lineWidth = Math.max(1.8, 2.2 * s);
        const l = bx - boxW / 2;
        const r = bx + boxW / 2;
        const t = by - boxH / 2;
        const b = by + boxH / 2;
        ctx.beginPath();
        // Top-left
        ctx.moveTo(l, t + brk); ctx.lineTo(l, t); ctx.lineTo(l + brk, t);
        // Top-right
        ctx.moveTo(r - brk, t); ctx.lineTo(r, t); ctx.lineTo(r, t + brk);
        // Bottom-left
        ctx.moveTo(l, b - brk); ctx.lineTo(l, b); ctx.lineTo(l + brk, b);
        // Bottom-right
        ctx.moveTo(r - brk, b); ctx.lineTo(r, b); ctx.lineTo(r, b - brk);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Upgraded Ki Guard Barrier (layered hexagonal energy dome + reactive shockwave ripples on block!)
    if (this.state.guarding) {
      const gx = p.x;
      const gy = drawY - 40 * s;
      const rad = (44 + Math.sin(this.animTime * 11) * 1.8) * s;
      ctx.save();
      const grad = ctx.createRadialGradient(gx, gy, rad * 0.2, gx, gy, rad);
      grad.addColorStop(0, 'rgba(186, 230, 253, 0.06)');
      grad.addColorStop(0.72, 'rgba(56, 189, 248, 0.22)');
      grad.addColorStop(1, 'rgba(125, 211, 252, 0.52)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(gx, gy, rad, 0, Math.PI * 2);
      ctx.fill();

      // Outer crisp barrier ring
      ctx.strokeStyle = '#7dd3fc';
      ctx.lineWidth = Math.max(2, 2.6 * s);
      ctx.beginPath();
      ctx.arc(gx, gy, rad, 0, Math.PI * 2);
      ctx.stroke();

      // Rotating hexagonal energy lattice
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.55)';
      ctx.lineWidth = Math.max(1, 1.4 * s);
      const rot = this.animTime * 0.9;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = rot + (i / 6) * Math.PI * 2;
        const hx = gx + Math.cos(a) * rad * 0.78;
        const hy = gy + Math.sin(a) * rad * 0.78;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    // Active Gathering progress bar & Active Fishing Rod + Bobber visual!
    if (this.gatherCast) {
      const pct = Math.min(1, this.gatherCast.timer / this.gatherCast.dur);
      ctx.save();
      const bw = 64 * s;
      const bx = p.x - bw / 2;
      const by = drawY - 104 * s;
      ctx.fillStyle = 'rgba(11, 16, 26, 0.88)';
      ctx.fillRect(bx, by, bw, 7 * s);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(bx + 1, by + 1, (bw - 2) * pct, 7 * s - 2);
      ctx.restore();
    }
    if (this.fishingState) {
      const bp = this.worldToScreen(this.fishingState.spotX, this.fishingState.spotZ);
      const isBite = this.fishingState.phase === 'bite';
      const bobY = isBite ? Math.sin(this.animTime * 38) * 4.5 * s : Math.sin(this.animTime * 2.6) * 2.2 * s;
      // Connect curved taut fishing line directly from Goku's pixel rod tip down to the bobber!
      const rodTipX = p.x + (isBite ? 36 : 38) * s;
      const rodTipY = drawY - (isBite ? 60 : 52) * s + Math.sin(this.animTime * (isBite ? 36 : 2.4)) * (isBite ? 2.5 : 1.2) * s;
      ctx.save();
      ctx.strokeStyle = 'rgba(241, 245, 249, 0.78)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(rodTipX, rodTipY);
      const midX = (rodTipX + bp.x) * 0.5;
      const midY = (rodTipY + bp.y + bobY) * 0.5 + (isBite ? 0 : 12 * s);
      ctx.quadraticCurveTo(midX, midY, bp.x, bp.y + bobY);
      ctx.stroke();

      // Gentle concentric water ripple around bobber
      const calmRip = (this.animTime * (isBite ? 3.5 : 0.9)) % 1;
      ctx.strokeStyle = `rgba(224, 242, 254, ${((1 - calmRip) * (isBite ? 0.9 : 0.45)).toFixed(2)})`;
      ctx.lineWidth = isBite ? 2 : 1.2;
      ctx.beginPath();
      ctx.ellipse(bp.x, bp.y + 2 * s, (5 + calmRip * (isBite ? 20 : 12)) * s, (2 + calmRip * (isBite ? 7.5 : 4.2)) * s, 0, 0, Math.PI * 2);
      ctx.stroke();

      // Red-white bobber
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(bp.x, bp.y + bobY, 4 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bp.x - 2 * s, bp.y + bobY - 3 * s, 4 * s, 2.5 * s);
      if (isBite) {
        // Animated splashing water droplets around bobber!
        ctx.fillStyle = '#e0f2fe';
        for (let i = 0; i < 5; i++) {
          const dp = (this.animTime * 4.5 + i * 0.21) % 1;
          const dx = Math.cos(i * 1.4 + 0.3) * (6 + dp * 14) * s;
          const dy = -Math.sin(dp * Math.PI) * 14 * s;
          ctx.globalAlpha = 1 - dp;
          ctx.fillRect(Math.round(bp.x + dx), Math.round(bp.y + dy), Math.max(2, Math.round(2.5 * s)), Math.max(2, Math.round(2.5 * s)));
        }
        ctx.globalAlpha = 1;
        ctx.textAlign = 'center';
        ctx.font = `900 ${Math.max(12, Math.round(13 * s))}px system-ui, sans-serif`;
        ctx.lineWidth = 4;
        ctx.strokeStyle = '#0f172a';
        ctx.strokeText('! CÁ CẮN — BẤM [G] / SPACE !', p.x, drawY - 106 * s);
        ctx.fillStyle = '#fde047';
        ctx.fillText('! CÁ CẮN — BẤM [G] / SPACE !', p.x, drawY - 106 * s);
      }
      ctx.restore();
    } else if (this.fishCelebrateTimer > 0) {
      // Gleaming pixel fish arcing joyfully out of the water toward Goku on catch!
      const cp = 1 - this.fishCelebrateTimer / 0.85;
      const fx = p.x + (1 - cp) * 32 * s;
      const fy = drawY - 24 * s - Math.sin(cp * Math.PI) * 58 * s;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(-0.6 + cp * 1.4);
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.ellipse(0, 0, 9 * s, 4.5 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath();
      ctx.moveTo(7 * s, 0);
      ctx.lineTo(13 * s, -4.5 * s);
      ctx.lineTo(13 * s, 4.5 * s);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-5 * s, -1.5 * s, 2 * s, 2 * s);
      ctx.restore();
    }

    // Expanding reactive Guard Ripples whenever an enemy hit is blocked!
    for (const gr of this.guardRipples) {
      const rp = 1 - gr.life / gr.maxLife;
      const gx = p.x + gr.dx * (12 + rp * 18) * s;
      const gy = drawY - 40 * s + gr.dz * (6 + rp * 10) * s;
      const rr = (36 + rp * 42) * s;
      ctx.save();
      ctx.globalAlpha = (1 - rp) * 0.9;
      ctx.strokeStyle = rp < 0.35 ? '#ffffff' : '#38bdf8';
      ctx.lineWidth = Math.max(1.5, (4.2 - rp * 3) * s);
      ctx.beginPath();
      ctx.arc(gx, gy, rr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Hiệu ứng buff Xayda (Khiên năng lượng 16-bit, Tái tạo năng lượng, Huýt sáo, Chí Mạng)
    const buffBodyH = this.state.race === 'namek' ? 102 * s * this.giantNamekScale : 96 * s;
    this.drawPlayerBuffFx(ctx, p.x, drawY, s, buffBodyH);
  }

  /** Vẽ hiệu ứng bay 4 hướng + đứng lơ lửng (phím F) chuẩn Goku cho Namek, Trái Đất, Frieza & Golden Frieza */
  private drawRaceFlight(
    ctx: CanvasRenderingContext2D,
    group: RaceFlyGroup,
    px: number,
    groundY: number,
    drawY: number,
    s: number,
    isMoving: boolean,
    flyLift: number,
    extraFilter: string
  ): boolean {
    const faceLeft = this.facingDir === 'left' || this.facingDir === 'front_left' || this.facingDir === 'back_left';
    let dir: RaceFlyDir = 'hover';
    let flip = false;
    let tilt = 0;
    if (isMoving && !this.ridingNimbus) {
      if (this.facingDir === 'front') {
        dir = 'front';
      } else if (this.facingDir === 'back') {
        dir = 'back';
      } else {
        dir = 'right';
        flip = faceLeft;
        // Nghiêng nhẹ khí động học khi bay chéo lên/xuống
        if (this.facingDir === 'front_right' || this.facingDir === 'front_left') tilt = flip ? -0.22 : 0.22;
        else if (this.facingDir === 'back_right' || this.facingDir === 'back_left') tilt = flip ? 0.22 : -0.22;
      }
    } else {
      dir = 'hover';
      flip = faceLeft;
    }

    const def = RACE_FLY_SHEETS[group][dir];
    const img = getRaceFlyImg(group, dir);
    if (!img.complete || img.naturalWidth <= 0) return false;

    const isHover = dir === 'hover';
    // Giữ dáng bay vững chắc, chỉ điểm xuyết nhịp phất áo/đuôi nhẹ theo chu kỳ thưa để sống động mà không rối mắt!
    const pulse = isHover ? (this.animTime % 2.8) : (this.animTime % 2.0);
    const col = isHover
      ? (pulse > 2.45 ? 1 : 0)
      : (pulse < 1.50 ? 0 : pulse < 1.75 ? 1 : 2);
    const baseH = 104 * s * def.scale;
    const baseW = baseH * (def.cw / def.ch);
    const hoverBob = Math.sin(this.animTime * (isHover ? 2.4 : 3.2)) * (isHover ? 2.6 : 1.6) * s;
    const cy = drawY - baseH * 0.52 + hoverBob;

    // Bóng đổ trên mặt đất thu nhỏ & mờ dần theo độ cao bay để tạo cảm giác đang bay tít trên trời!
    const altFrac = Math.min(1, flyLift / 78);
    const shScale = 1 - altFrac * 0.38;
    const shAlpha = 0.24 - altFrac * 0.10;
    this.drawSilhouetteShadow(ctx, img, col * def.cw, 0, def.cw, def.ch, px + altFrac * 14 * s, groundY, baseW * shScale, baseH * shScale, 8 * s, flip, flyLift * s, shAlpha);

    // Nếu đang cưỡi Cân Đẩu Vân (phím N) thì vẽ mây vàng dưới chân
    if (this.ridingNimbus) {
      const nimImg = getMapAssets().nimbus;
      if (nimImg.complete && nimImg.naturalWidth > 0) {
        const nf = Math.floor(this.animTime * 6.5) % 4;
        const nimH = 44 * s;
        const nimW = nimH * (225 / 121);
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(nimImg, nf * 225, 0, 225, 121, px - nimW / 2, drawY - nimH * 0.42 + hoverBob, nimW, nimH);
        ctx.restore();
      }
    }

    // Nếu đang ở trạng thái Biến hình / Cường hóa (Giant Namek / Kaioken / Golden Frieza) thì bật thêm vệt bóng mờ dư ảnh!
    const isBuffedFlight =
      (group === 'namek' && this.giantNamekTimer > 0) ||
      (group === 'earth' && this.earthKaiokenTimer > 0) ||
      group === 'frieza_golden';
    if (isMoving && !this.ridingNimbus && this.state.flying && this.flyLiftCur > 8 && isBuffedFlight && this.flyAfterimageTimer <= 0) {
      this.flyAfterimageTimer = 0.055;
      const ghostFilter =
        group === 'namek' ? 'brightness(1.15) sepia(0.55) hue-rotate(75deg) saturate(2.2)' :
        group === 'earth' ? 'brightness(1.15) sepia(0.65) hue-rotate(-45deg) saturate(2.5)' :
        'brightness(1.25) sepia(0.55) saturate(2.2)';
      this.flyAfterimages.push({
        x: this.playerX,
        z: this.playerZ,
        lift: this.flyLiftCur,
        img,
        sx: col * def.cw,
        sy: 0,
        sw: def.cw,
        sh: def.ch,
        dw: baseW,
        dh: baseH,
        footPad: hoverBob - baseH * 0.02,
        flip,
        lean: 0,
        life: 0.22,
        maxLife: 0.22,
        filter: ghostFilter,
      });
      if (this.flyAfterimages.length > 7) this.flyAfterimages.shift();
    }

    // Luồng gió / vệt khí bay tốc độ cao phía sau khi đang bay di chuyển
    if (isMoving && !this.ridingNimbus) {
      const trailColor =
        group === 'namek' ? 'rgba(74, 222, 128, 0.38)' :
        group === 'frieza_golden' ? 'rgba(250, 204, 21, 0.45)' :
        group === 'frieza' ? 'rgba(192, 132, 252, 0.42)' :
        'rgba(56, 189, 248, 0.42)';
      const moveAng = Math.atan2(this.moveDirZ, this.moveDirX);
      ctx.save();
      ctx.translate(px, cy);
      ctx.rotate(moveAng);
      ctx.strokeStyle = trailColor;
      ctx.lineWidth = Math.max(2, 2.6 * s);
      ctx.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        const len = (36 + ((this.animTime * 90 + i * 17) % 24)) * s;
        const yy = i * 14 * s;
        ctx.beginPath();
        ctx.moveTo(-18 * s, yy);
        ctx.lineTo(-18 * s - len, yy);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    if (extraFilter) ctx.filter = extraFilter;
    else if (this.playerHurtTimer > 0) ctx.filter = 'brightness(1.32)';
    ctx.translate(px, cy);
    if (Math.abs(tilt) > 0.001) ctx.rotate(tilt);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(img, col * def.cw, 0, def.cw, def.ch, -baseW / 2, -baseH / 2, baseW, baseH);
    ctx.restore();
    return true;
  }

  private drawPlayerBuffFx(ctx: CanvasRenderingContext2D, px: number, footY: number, s: number, bodyH: number) {
    const t = this.animTime;
    const cy = footY - bodyH * 0.48;

    // 2. Huýt sáo (+35% Max HP suốt 20s): 4-frame VFX hào quang sinh lực xanh ngọc + tim/+ bay lên quanh người!
    if (this.whistleTimer > 0) {
      const wbImg = getSkillVfxAnimImg('whistle_buff');
      const d = Math.max(bodyH * 1.42, 134 * s);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (wbImg.complete && wbImg.naturalWidth > 0) {
        drawSmoothStripFrame(ctx, wbImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, (t * 6.5) % 4, px - d / 2, footY - d * 0.84, d, d, true, 0.86);
      } else {
        const rp = (t * 1.4) % 1;
        ctx.strokeStyle = `rgba(34, 211, 238, ${((1 - rp) * 0.72).toFixed(2)})`;
        ctx.lineWidth = Math.max(1.5, 2.5 * s);
        ctx.beginPath();
        ctx.ellipse(px, footY, (22 + rp * 34) * s, (8 + rp * 12) * s, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 3b. Kaioken (Earth): hào quang đỏ rực bốc quanh thân
    if (this.earthKaiokenTimer > 0) {
      const kImg = getSkillVfxAnimImg('kaioken_aura');
      const pulse = 1 + Math.sin(t * 12) * 0.03;
      const d = Math.max(bodyH * 1.8, 172 * s) * pulse;
      const alpha = this.earthKaiokenTimer < 1.0 ? 0.45 + Math.sin(t * 26) * 0.3 : 0.9;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (kImg.complete && kImg.naturalWidth > 0) {
        drawSmoothStripFrame(ctx, kImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, (t * 8.0) % 4, px - d / 2, footY + 6 * s - d * 0.9, d, d, true, alpha);
      } else {
        for (let i = 0; i < 9; i++) {
          const ph = (t * 2.2 + i * 0.111) % 1;
          const fx = px + Math.sin(i * 2.1 + t * 3.2) * bodyH * 0.3;
          const fy = footY - ph * bodyH * 1.35;
          ctx.globalAlpha = (1 - ph) * 0.72;
          ctx.fillStyle = i % 3 === 0 ? '#fca5a5' : i % 3 === 1 ? '#ef4444' : '#f87171';
          ctx.fillRect(Math.round(fx), Math.round(fy), Math.max(2, 3 * s), Math.max(4, (6 + (1 - ph) * 12) * s));
        }
      }
      ctx.restore();
    }

    // 3c. Golden Frieza: fallback pixelFx hào quang vàng-tím khi chưa có ảnh frieza_golden_aura_anim.png
    // (khi đã có ảnh thì drawPlayer vẽ lớp VFX golden_aura rực phía sau nhân vật)
    if (this.friezaGoldenTimer > 0) {
      const gImg = getSkillVfxAnimImg('frieza_golden_aura');
      const pulse = 1 + Math.sin(t * 11) * 0.035;
      const d = Math.max(bodyH * 1.95, 184 * s) * pulse;
      const alpha = this.friezaGoldenTimer < 1.0 ? 0.45 + Math.sin(t * 26) * 0.3 : 0.92;
      if (!gImg.complete || gImg.naturalWidth <= 0) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      {
        // Fallback pixelFx: lửa khí vàng pha tím bốc lên + vòng hào quang dưới chân
        const grd = ctx.createRadialGradient(px, cy, 4, px, cy, bodyH * 0.95);
        grd.addColorStop(0, `rgba(250, 204, 21, ${(0.34 * alpha).toFixed(2)})`);
        grd.addColorStop(0.6, `rgba(232, 121, 249, ${(0.2 * alpha).toFixed(2)})`);
        grd.addColorStop(1, 'rgba(126, 34, 206, 0)');
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.arc(px, cy, bodyH * 0.95, 0, Math.PI * 2);
        ctx.fill();
        for (let i = 0; i < 12; i++) {
          const ph = (t * 2.3 + i * 0.083) % 1;
          const fx = px + Math.sin(i * 1.9 + t * 3.4) * bodyH * 0.34;
          const fy = footY - ph * bodyH * 1.42;
          ctx.globalAlpha = (1 - ph) * 0.8;
          ctx.fillStyle = i % 3 === 0 ? '#fef08a' : i % 3 === 1 ? '#facc15' : '#e879f9';
          ctx.fillRect(Math.round(fx), Math.round(fy), Math.max(2, 3.2 * s), Math.max(4, (7 + (1 - ph) * 13) * s));
        }
        ctx.globalAlpha = alpha * 0.8;
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = Math.max(1.6, 2.6 * s);
        ctx.beginPath();
        ctx.ellipse(px, footY, (30 + Math.sin(t * 6) * 4) * s, (11 + Math.sin(t * 6) * 1.5) * s, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
      }
    }

    // 3. Tái tạo năng lượng: 4-frame hào quang lửa sinh lực xanh-vàng bốc cao quanh thân (đáy vòng khớp sát chân!)
    if (this.regenTimer > 0) {
      const regImg = getSkillVfxAnimImg('regen');
      const pulse = 1 + Math.sin(t * 10) * 0.025;
      const rw = Math.max(bodyH * 1.56, 148 * s) * pulse;
      const rh = Math.max(bodyH * 1.68, 162 * s) * pulse;
      const topY = footY + 4 * s - rh * 0.80;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (regImg.complete && regImg.naturalWidth > 0) {
        drawSmoothStripFrame(ctx, regImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, (t * 8.0) % 4, px - rw / 2, topY, rw, rh, true, 0.94);
      } else {
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.78)';
        ctx.lineWidth = Math.max(1.5, 2.2 * s);
        ctx.beginPath();
        ctx.ellipse(px, footY - 2 * s, (26 + Math.sin(t * 8) * 3) * s, 10 * s, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 4. Khiên năng lượng (miễn nhiễm 100% ST): mọc từ vòng lục giác dưới chân đi lên trùm kín toàn thân (cả Goku & Khỉ Đột!)
    if (this.energyShieldTimer > 0) {
      const shieldImg = getSkillVfxAnimImg('shield');
      const pulse = 1 + Math.sin(t * 8) * 0.02;
      const shW = Math.max(bodyH * 1.42, 132 * s) * pulse;
      const shH = Math.max(bodyH * 1.46, 140 * s) * pulse;
      const domeTopY = footY + 14 * s - shH * 0.92;
      const elapsed = Math.max(0, this.energyShieldMaxTimer - this.energyShieldTimer);
      // 0..0.42s: mọc dần từ chân (frame 0 -> 1 -> 2 -> 3), sau đó giữ ổn định ở frame 3 (nhịp sáng nhẹ)
      const fFloat = elapsed < 0.42 ? (elapsed / 0.42) * 3 : 3;
      const alpha = this.energyShieldTimer < 1.0 ? 0.55 + Math.sin(t * 28) * 0.35 : 0.92;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      if (shieldImg.complete && shieldImg.naturalWidth > 0) {
        drawSmoothStripFrame(ctx, shieldImg, SKILL_VFX_ANIM_SIZE, SKILL_VFX_ANIM_SIZE, 4, fFloat, px - shW / 2, domeTopY, shW, shH, false, alpha);
      } else {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3 * s;
        ctx.beginPath();
        ctx.arc(px, cy, shW * 0.42, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 5. Cường hóa Chí Mạng (critCharges 1..3): ngôi sao vàng quay quanh thân
    if (this.critCharges > 0) {
      ctx.save();
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < this.critCharges; i++) {
        const ang = t * 4.5 + (i * Math.PI * 2) / this.critCharges;
        const ox = px + Math.cos(ang) * 24 * s;
        const oy = footY - bodyH - 8 * s + Math.sin(ang) * 5 * s;
        const r = 4 * s;
        ctx.beginPath();
        ctx.arc(ox, oy, r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  private pushHudProjections(dt: number) {
    const s = this.pxPerUnit / 26;
    const mobsHud: MobHudProjection[] = this.mobs
      .filter((m) => m.hp > 0)
      .map((m) => {
        const sp = this.worldToScreen(m.x, m.z);
        let topOffset: number;
        if (m.chocolateTimer && m.chocolateTimer > 0) {
          topOffset = 58 * s;
        } else if (m.spriteKind) {
          const def = MOB_SPRITE_DEFS[m.spriteKind];
          const sh = def.height * s;
          const footPad = (10 / def.wch) * sh;
          topOffset = sh - footPad + 14 * s;
        } else {
          topOffset = (m.isBoss ? 88 : 54) * s;
        }
        return {
          id: m.id,
          name: m.name,
          hp: m.hp,
          maxHp: m.maxHp,
          x: sp.x,
          y: sp.y - topOffset,
          visible: sp.x > -80 && sp.x < this.canvas.width + 80 && sp.y > -120 && sp.y < this.canvas.height + 120,
          isBoss: m.isBoss,
          targeted: m.id === this.targetedMobId,
        };
      });

    for (let i = this.floatingDamages.length - 1; i >= 0; i--) {
      const fd = this.floatingDamages[i];
      fd.life -= dt;
      fd.lift += dt * 48;
      const sp = this.worldToScreen(fd.wx, fd.wz);
      fd.x = sp.x;
      fd.y = sp.y - 60 - fd.lift;
      if (fd.life <= 0) this.floatingDamages.splice(i, 1);
    }

    // Cổng chuyển khu vực kế tiếp (mũi tên hướng đi trên minimap)
    const curPlanet = getPlanetForZoneId(this.state.zoneId);
    const curWp = getWaypointById(this.state.zoneId);
    const portals: { x: number; z: number; label: string; angle: number }[] = [];
    if (curWp) {
      for (const nid of curWp.connectedTo) {
        const n = getWaypointById(nid);
        if (!n) continue;
        const ang = Math.atan2(n.mapY - curWp.mapY, n.mapX - curWp.mapX);
        portals.push({ x: Math.cos(ang) * 12, z: Math.sin(ang) * 12, label: n.vietnameseName, angle: ang });
      }
    } else {
      const first = getWaypointsForPlanet(curPlanet)[0];
      if (first) portals.push({ x: 12, z: 0, label: first.vietnameseName, angle: 0 });
    }
    const minimap: MinimapSnapshot = {
      playerX: this.playerX,
      playerZ: this.playerZ,
      playerYaw: this.playerYaw,
      mobs: this.mobs.filter((m) => m.hp > 0).map((m) => ({ x: m.x, z: m.z, isBoss: m.isBoss })),
      balls: this.state.dragonBalls.filter((b) => !b.collected && Math.hypot(b.x, b.z) <= 45).map((b) => ({ x: b.x, z: b.z, star: b.star })),
      disciple: !this.state.fused && this.state.discipleMode !== 'home' ? { x: this.discipleX, z: this.discipleZ } : null,
      caveX: 0,
      caveZ: -2.2,
      fps: this.currentFps,
      planetId: curPlanet,
      planetName: PLANET_TABS[curPlanet].vietnameseName,
      zoneName: curWp ? curWp.vietnameseName : this.state.zoneName,
      npcs: [{ x: this.roshiPos.x, z: this.roshiPos.z, name: 'Quy Lão Kame' }],
      players: [...this.remotePlayers.values()].map((rp) => ({ x: rp.x, z: rp.z })),
      portals,
    };

    this.onHudSync(mobsHud, this.floatingDamages, minimap);
  }

  public dispose() {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('mousemove', this.handleMouseMove);
  }
}

export class CharacterPreview2D {
  private raf = 0;
  private alive = true;
  private idx = 0;
  private dragging = false;
  private lastX = 0;
  private timer = 0;
  private discipleSpriteKey: string | null = null;

  constructor(canvas: HTMLCanvasElement, raceId: RaceId, isDisciple = false, discipleSpriteKey?: string) {
    const ctx = canvas.getContext('2d')!;
    const sprites = getEarthSprites();
    if (isDisciple) this.discipleSpriteKey = discipleSpriteKey || 'earth';
    canvas.addEventListener('mousedown', (e) => { this.dragging = true; this.lastX = e.clientX; });
    window.addEventListener('mouseup', () => { this.dragging = false; });
    window.addEventListener('mousemove', (e) => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastX;
      if (Math.abs(dx) > 18) {
        this.idx = (this.idx + (dx > 0 ? 1 : 7)) % 8;
        this.lastX = e.clientX;
      }
    });

    const tick = () => {
      if (!this.alive) return;
      this.raf = requestAnimationFrame(tick);
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (isDisciple) {
        // Đệ tử: 7 bộ sprite thật /assets/sprites/disciples/<spriteKey>/ (4 frame 128x128)
        const spriteKey = this.discipleSpriteKey || 'earth';
        const left = this.idx === 2;
        const right = this.idx === 6;
        let sheet: DiscipleSheetName = 'walk_down';
        if (left || right) sheet = 'walk_right';
        else if (this.idx === 3 || this.idx === 4 || this.idx === 5) sheet = 'walk_up';
        else sheet = 'walk_down';
        const img = getDiscipleSprite(spriteKey, sheet);
        if (img.complete && img.naturalWidth > 0) {
          const frame = Math.floor(performance.now() / 140) % 4;
          const sh = canvas.height - 18;
          const sw = sh;
          const dy = canvas.height - 6 - sh;
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          if (left) {
            ctx.translate(canvas.width / 2, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(img, frame * 128, 0, 128, 128, -sw / 2, dy, sw, sh);
          } else {
            ctx.drawImage(img, frame * 128, 0, 128, 128, (canvas.width - sw) / 2, dy, sw, sh);
          }
          ctx.restore();
        }
      } else if (!isDisciple && raceId === 'saiyan') {
        const dirName = DIR8_NAMES[this.idx];
        const meta = GOKU_WALK_ROWS[dirName] || GOKU_WALK_ROWS.front;
        const sheet = GOKU_WALK_SHEETS[meta.sheet];
        const v2 = getGokuWalkV2(meta.sheet);
        if (v2.complete && v2.naturalWidth > 0) {
          const sh = (canvas.height - 22) * (meta.scale / 0.905);
          const sw = sh * (sheet.cw / sheet.ch) * (meta.scaleX ?? 1);
          const sy = canvas.height - 4 - sh + (12 / sheet.ch) * sh;
          ctx.save();
          ctx.imageSmoothingEnabled = false;
          if (meta.flipX) {
            ctx.translate(canvas.width / 2, 0);
            ctx.scale(-1, 1);
            ctx.drawImage(v2, 1 * sheet.cw, 0, sheet.cw, sheet.ch, -sw / 2, sy, sw, sh);
          } else {
            ctx.drawImage(v2, 1 * sheet.cw, 0, sheet.cw, sheet.ch, (canvas.width - sw) / 2, sy, sw, sh);
          }
          ctx.restore();
        }
      } else if (!isDisciple && raceId === 'earth') {
        const img = sprites[DIR8_NAMES[this.idx]];
        if (img?.complete && img.naturalWidth > 0) {
          const sh = canvas.height - 24;
          const sw = sh * (256 / 306);
          ctx.drawImage(img, (canvas.width - sw) / 2, canvas.height - 4 - sh, sw, sh);
        }
      } else {
        const src = isDisciple
          ? '/assets/portraits/krillin.jpg'
          : raceId === 'frieza'
          ? '/assets/portraits/frieza.svg'
          : '/assets/portraits/namek.jpg';
        const img = getPortraitImg(src);
        if (img.complete) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(canvas.width / 2, canvas.height / 2 - 4, 66, 0, Math.PI * 2);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(img, canvas.width / 2 - 66, canvas.height / 2 - 70, 132, 132);
          ctx.restore();
        }
      }
    };
    tick();
  }

  public rotate(step: number) {
    this.idx = (this.idx + step + 8) % 8;
  }

  public dispose() {
    this.alive = false;
    cancelAnimationFrame(this.raf);
  }
}
