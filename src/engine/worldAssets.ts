export const DIR8_NAMES = [
  'front',
  'front_left',
  'left',
  'back_left',
  'back',
  'back_right',
  'right',
  'front_right',
] as const;

export const EARTH_SUPER_KAME_RAMP: readonly string[] = ['#1e3a8a', '#2563eb', '#60a5fa', '#bfdbfe', '#eff6ff', '#ffffff'];

export let earthSpritesCache: Record<string, HTMLImageElement> | null = null;
export function getEarthSprites(): Record<string, HTMLImageElement> {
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
export type NamekSheetKey = 'down' | 'up' | 'right' | 'action' | 'giant_transform' | 'flurry' | 'cast_masenko' | 'cast_heal' | 'cast_chocolate' | 'cast_mafuba';
export const NAMEK_SPRITE_SHEETS: Record<NamekSheetKey, { src: string; cw: number; ch: number }> = {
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
export const NAMEK_SHEET_FRAMES = 4;
export const namekSpriteCache: Partial<Record<NamekSheetKey, HTMLImageElement>> = {};
export function getNamekSprite(key: NamekSheetKey): HTMLImageElement {
  if (!namekSpriteCache[key]) {
    const im = new Image();
    im.src = NAMEK_SPRITE_SHEETS[key].src;
    namekSpriteCache[key] = im;
  }
  return namekSpriteCache[key]!;
}
export function preloadNamekAssets() {
  (Object.keys(NAMEK_SPRITE_SHEETS) as NamekSheetKey[]).forEach((k) => getNamekSprite(k));
  (Object.keys(SUMMON_SPRITE_SRCS) as SummonSpriteKey[]).forEach((k) => getSummonSprite(k));
}

// Bộ 10 sprite sheet 16-bit chiến binh Trái Đất (4 dải đi/đánh + 6 dải tung chiêu)
export type EarthSheetKey =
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
export const EARTH_SPRITE_SHEETS: Record<EarthSheetKey, { src: string; cw: number; ch: number; frames: number }> = {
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
export const earthSpriteCache: Partial<Record<EarthSheetKey, HTMLImageElement>> = {};
export function getEarthSprite(key: EarthSheetKey): HTMLImageElement {
  if (!earthSpriteCache[key]) {
    const im = new Image();
    im.src = EARTH_SPRITE_SHEETS[key].src;
    earthSpriteCache[key] = im;
  }
  return earthSpriteCache[key]!;
}
export function preloadEarthAssets() {
  (Object.keys(EARTH_SPRITE_SHEETS) as EarthSheetKey[]).forEach((k) => getEarthSprite(k));
}

// Bộ sprite sheet 16-bit tộc Frieza (Băng Giá): đi 8 frame + idle + action/hurt/các dáng tung chiêu (fallback về idle nếu chưa tải xong)
export type FriezaSheetKey =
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
export const FRIEZA_SPRITE_SHEETS: Record<FriezaSheetKey, { src: string; cw: number; ch: number; frames: number }> = {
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
export const friezaSpriteCache: Partial<Record<FriezaSheetKey, HTMLImageElement>> = {};
export const friezaGoldenSpriteCache: Partial<Record<FriezaSheetKey, HTMLImageElement>> = {};

// ---- Bộ Bay 4 hướng (phím F) cho Namek, Trái Đất, Frieza & Golden Frieza ----
export type RaceFlyGroup = 'namek' | 'earth' | 'frieza' | 'frieza_golden';
export type RaceFlyDir = 'hover' | 'right' | 'front' | 'back';
export const RACE_FLY_SHEETS: Record<RaceFlyGroup, Record<RaceFlyDir, { src: string; cw: number; ch: number; scale: number }>> = {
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
export const raceFlyImgCache = new Map<string, HTMLImageElement>();
export function getRaceFlyImg(group: RaceFlyGroup, dir: RaceFlyDir): HTMLImageElement {
  const k = `${group}_${dir}`;
  let im = raceFlyImgCache.get(k);
  if (!im) {
    im = new Image();
    im.src = RACE_FLY_SHEETS[group][dir].src;
    raceFlyImgCache.set(k, im);
  }
  return im;
}
export function getFriezaSprite(key: FriezaSheetKey, golden = false): HTMLImageElement {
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
export function preloadFriezaAssets() {
  (Object.keys(FRIEZA_SPRITE_SHEETS) as FriezaSheetKey[]).forEach((k) => {
    getFriezaSprite(k, false);
    getFriezaSprite(k, true);
  });
}
/** Lấy ảnh sheet Frieza (hoặc bản Hoàng Kim vàng-tím thật) kèm fallback về idle nếu chưa tải xong */
export function getFriezaSheetOrIdle(key: FriezaSheetKey, golden = false): { key: FriezaSheetKey; img: HTMLImageElement } {
  const img = getFriezaSprite(key, golden);
  if (img.complete && img.naturalWidth > 0) return { key, img };
  if (golden) {
    const baseImg = getFriezaSprite(key, false);
    if (baseImg.complete && baseImg.naturalWidth > 0) return { key, img: baseImg };
  }
  return { key: 'idle', img: getFriezaSprite('idle', golden) };
}

// ---- Bộ sprite 7 loại đệ tử: /assets/sprites/disciples/{super_buu,mabuu_jin,broly,saiyan,namek,earth,frieza}/ ----
export type DiscipleSheetName = 'walk_down' | 'walk_up' | 'walk_right' | 'combat' | 'fly_vert';
export const DISCIPLE_SPRITE_KEYS = ['saiyan', 'namek', 'earth', 'frieza', 'mabuu_jin', 'broly', 'super_buu'] as const;
export const DISCIPLE_SPRITE_SHEET_DEFS: Record<DiscipleSheetName, { src: (key: string) => string; cw: number; ch: number; frames: number }> = {
  walk_down: { src: (k) => `/assets/sprites/disciples/${k}/walk_down.png`, cw: 128, ch: 128, frames: 4 },
  walk_up: { src: (k) => `/assets/sprites/disciples/${k}/walk_up.png`, cw: 128, ch: 128, frames: 4 },
  walk_right: { src: (k) => `/assets/sprites/disciples/${k}/walk_right.png`, cw: 128, ch: 128, frames: 4 },
  combat: { src: (k) => `/assets/sprites/disciples/${k}/combat.png`, cw: 128, ch: 128, frames: 4 },
  fly_vert: { src: (k) => `/assets/sprites/disciples/${k}/fly_vert.png`, cw: 128, ch: 128, frames: 4 },
};
export const discipleSpriteCache = new Map<string, HTMLImageElement>();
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
export const SUMMON_SPRITE_SRCS = {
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
export type SummonSpriteKey = keyof typeof SUMMON_SPRITE_SRCS;
export const summonSpriteCache = new Map<SummonSpriteKey, HTMLImageElement>();
export function getSummonSprite(key: SummonSpriteKey): HTMLImageElement {
  let im = summonSpriteCache.get(key);
  if (!im) {
    im = new Image();
    im.src = SUMMON_SPRITE_SRCS[key];
    summonSpriteCache.set(key, im);
  }
  return im;
}

// 8-direction dedicated Goku walk strips v2 (exact 2.8-head proportions)
export type GokuWalkSheetKey = 'front' | 'back' | 'right' | 'front_right' | 'back_right';
export const GOKU_WALK_SHEETS: Record<GokuWalkSheetKey, { src: string; cw: number; ch: number }> = {
  front: { src: '/assets/sprites/goku_walk_v2/front/atlas.png', cw: 269, ch: 457 },
  back: { src: '/assets/sprites/goku_walk_v2/back/atlas.png', cw: 253, ch: 432 },
  right: { src: '/assets/sprites/goku_walk_right_v2/atlas.png', cw: 261, ch: 425 },
  front_right: { src: '/assets/sprites/goku_walk_v2/front_right/atlas.png', cw: 262, ch: 485 },
  back_right: { src: '/assets/sprites/goku_walk_v2/back_right/atlas.png', cw: 258, ch: 460 },
};
export const GOKU_WALK_ROWS: Record<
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
export const gokuWalkV2Cache: Partial<Record<GokuWalkSheetKey, HTMLImageElement>> = {};
export function getGokuWalkV2(key: GokuWalkSheetKey): HTMLImageElement {
  if (!gokuWalkV2Cache[key]) {
    const im = new Image();
    im.src = GOKU_WALK_SHEETS[key].src;
    gokuWalkV2Cache[key] = im;
  }
  return gokuWalkV2Cache[key]!;
}

export type GokuFlySheetKey = 'right' | 'front_right' | 'front' | 'back' | 'back_right' | 'hover';
export const GOKU_FLY_SHEETS: Record<GokuFlySheetKey, { src: string; cw: number; ch: number; scale: number }> = {
  right: { src: '/assets/sprites/goku_fly/fly_right.png', cw: 233, ch: 164, scale: 0.64 },
  front_right: { src: '/assets/sprites/goku_fly/fly_front_right.png', cw: 212, ch: 162, scale: 0.65 },
  front: { src: '/assets/sprites/goku_fly/fly_front.png', cw: 190, ch: 231, scale: 0.68 },
  back: { src: '/assets/sprites/goku_fly/fly_back.png', cw: 166, ch: 264, scale: 0.82 },
  back_right: { src: '/assets/sprites/goku_fly/fly_back_right.png', cw: 200, ch: 246, scale: 0.78 },
  hover: { src: '/assets/sprites/goku_fly/fly_hover.png', cw: 160, ch: 267, scale: 0.91 },
};
export const gokuFlyCache: Partial<Record<GokuFlySheetKey, HTMLImageElement>> = {};
export function getGokuFlySheet(key: GokuFlySheetKey): HTMLImageElement {
  if (!gokuFlyCache[key]) {
    const im = new Image();
    im.src = GOKU_FLY_SHEETS[key].src;
    gokuFlyCache[key] = im;
  }
  return gokuFlyCache[key]!;
}

export let gokuKameCache: Record<string, HTMLImageElement> | null = null;
export function getGokuKameSprites(): Record<'side0' | 'side1' | 'side2' | 'side3' | 'frontC' | 'frontF' | 'backC' | 'backF', HTMLImageElement> {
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

export const GOKU_HURT_W = 281;
export const GOKU_HURT_H = 290;
export let gokuHurtAtlasCache: HTMLImageElement | null = null;
export function getGokuHurtAtlas(): HTMLImageElement {
  if (!gokuHurtAtlasCache) {
    gokuHurtAtlasCache = new Image();
    gokuHurtAtlasCache.src = '/assets/sprites/goku_hurt_v2/atlas.png';
  }
  return gokuHurtAtlasCache;
}

export type GokuMeleeKey = 'right' | 'front' | 'back';
export const GOKU_MELEE_SHEETS: Record<GokuMeleeKey, { src: string; cw: number; ch: number; scale: number }> = {
  right: { src: '/assets/sprites/goku_melee_v2/right/atlas.png', cw: 282, ch: 389, scale: 0.927 },
  front: { src: '/assets/sprites/goku_melee_v2/front/atlas.png', cw: 269, ch: 489, scale: 0.902 },
  back: { src: '/assets/sprites/goku_melee_v2/back/atlas.png', cw: 278, ch: 460, scale: 0.931 },
};
export const gokuMeleeV2Cache: Partial<Record<GokuMeleeKey, HTMLImageElement>> = {};
export function getGokuMeleeV2(key: GokuMeleeKey): HTMLImageElement {
  if (!gokuMeleeV2Cache[key]) {
    const im = new Image();
    im.src = GOKU_MELEE_SHEETS[key].src;
    gokuMeleeV2Cache[key] = im;
  }
  return gokuMeleeV2Cache[key]!;
}

export type TransformForm = 'none' | 'kaioken' | 'ssj' | 'ssg' | 'ui';
export const TRANSFORM_DEFS: Record<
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

export const gokuTransformedSpriteCache = new Map<string, HTMLCanvasElement>();

export type FormDirKey = 'right' | 'front' | 'back' | 'front_right' | 'back_right';
export interface FormWalkSheetDef {
  src: string;
  cw: number;
  ch: number;
  idleCol: number;
  scale: number;
}
export const FORM_WALK_SHEETS: Partial<Record<Exclude<TransformForm, 'none'>, Partial<Record<FormDirKey, FormWalkSheetDef>>>> = {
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

export const FORM_HURT_SHEETS: Partial<Record<Exclude<TransformForm, 'none'>, { src: string; cw: number; ch: number; scale: number }>> = {
  ssj: {
    src: '/assets/sprites/goku_ssj/hurt/atlas.png',
    cw: 310,
    ch: 412,
    scale: 0.93,
  },
};

export const FORM_MELEE_SHEETS: Partial<
  Record<Exclude<TransformForm, 'none'>, Record<GokuMeleeKey, { src: string; cw: number; ch: number; scale: number }>>
> = {
  ssj: {
    right: { src: '/assets/sprites/goku_ssj/melee_right/atlas.png', cw: 266, ch: 412, scale: 0.93 },
    front: { src: '/assets/sprites/goku_ssj/melee_front/atlas.png', cw: 212, ch: 412, scale: 0.93 },
    back: { src: '/assets/sprites/goku_ssj/melee_back/atlas.png', cw: 260, ch: 406, scale: 0.93 },
  },
};

export const FORM_KAME_SHEETS: Partial<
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

export const AURA_VFX_SHEETS: Partial<Record<Exclude<TransformForm, 'none'>, { src: string; cw: number; ch: number; height: number }>> = {
  ssj: {
    src: '/assets/vfx/aura_ssj/atlas.png',
    cw: 272,
    ch: 412,
    height: 186,
  },
};

export const LEVITATE_ROCK_CELL = 174;
export let levitateRocksCache: HTMLImageElement | null = null;
export function getLevitateRocksAtlas(): HTMLImageElement {
  if (!levitateRocksCache) {
    levitateRocksCache = new Image();
    levitateRocksCache.src = '/assets/vfx/levitate_rocks/atlas.png';
  }
  return levitateRocksCache;
}

export const KAME_CHARGE_CELL = 262;
export let kameChargeVfxCache: HTMLImageElement | null = null;
export function getKameChargeVfx(): HTMLImageElement {
  if (!kameChargeVfxCache) {
    kameChargeVfxCache = new Image();
    kameChargeVfxCache.src = '/assets/vfx/kame_charge/atlas.png';
  }
  return kameChargeVfxCache;
}

export const KAME_BEAM_W = 926;
export const KAME_BEAM_H = 146;
export let kameBeamVfxCache: HTMLImageElement | null = null;
export function getKameBeamVfx(): HTMLImageElement {
  if (!kameBeamVfxCache) {
    kameBeamVfxCache = new Image();
    kameBeamVfxCache.src = '/assets/vfx/kame_beam/atlas.png';
  }
  return kameBeamVfxCache;
}

export const AURA_CYAN_W = 262;
export const AURA_CYAN_H = 394;
export let auraCyanVfxCache: HTMLImageElement | null = null;
export function getAuraCyanVfx(): HTMLImageElement {
  if (!auraCyanVfxCache) {
    auraCyanVfxCache = new Image();
    auraCyanVfxCache.src = '/assets/vfx/aura_cyan/atlas.png';
  }
  return auraCyanVfxCache;
}

export let beamTrenchVfxCache: HTMLImageElement | null = null;
export function getBeamTrenchVfx(): HTMLImageElement {
  if (!beamTrenchVfxCache) {
    beamTrenchVfxCache = new Image();
    beamTrenchVfxCache.src = '/assets/vfx/beam_trench/trench.png';
  }
  return beamTrenchVfxCache;
}

export const GOKU_POWERUP_W = 258;
export const GOKU_POWERUP_H = 462;
export let gokuPowerupCache: HTMLImageElement | null = null;
export function getGokuPowerupAtlas(): HTMLImageElement {
  if (!gokuPowerupCache) {
    gokuPowerupCache = new Image();
    gokuPowerupCache.src = '/assets/sprites/goku_powerup/atlas.png';
  }
  return gokuPowerupCache;
}
export const formWalkImgCache = new Map<string, HTMLImageElement>();
export function getFormWalkImg(src: string): HTMLImageElement {
  let im = formWalkImgCache.get(src);
  if (!im) {
    im = new Image();
    im.src = src;
    formWalkImgCache.set(src, im);
  }
  return im;
}
// ---- Bộ VFX 16-bit cho 9 chiêu Xayda + sprite Biến Khỉ Khổng Lồ ----
export const SKILL_VFX_SRCS = {
  atomic: '/assets/vfx/skills/atomic.png',
  self_destruct: '/assets/vfx/skills/self_destruct.png',
  energy_shield: '/assets/vfx/skills/energy_shield.png',
  cadic_barrage: '/assets/vfx/skills/cadic_barrage.png',
} as const;
export type SkillVfxKey = keyof typeof SKILL_VFX_SRCS;
export const skillVfxImgCache = new Map<SkillVfxKey, HTMLImageElement>();
export function getSkillVfxImg(key: SkillVfxKey): HTMLImageElement {
  let im = skillVfxImgCache.get(key);
  if (!im) {
    im = new Image();
    im.src = SKILL_VFX_SRCS[key];
    skillVfxImgCache.set(key, im);
  }
  return im;
}
export const SKILL_VFX_ANIM_SRCS = {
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
export type SkillVfxAnimKey = keyof typeof SKILL_VFX_ANIM_SRCS;
export const SKILL_VFX_ANIM_SIZE = 256;
export const skillVfxAnimCache = new Map<SkillVfxAnimKey, HTMLImageElement>();
export function getSkillVfxAnimImg(key: SkillVfxAnimKey): HTMLImageElement {
  let im = skillVfxAnimCache.get(key);
  if (!im) {
    im = new Image();
    im.src = SKILL_VFX_ANIM_SRCS[key];
    skillVfxAnimCache.set(key, im);
  }
  return im;
}
export const GOKU_SKILL_CAST_SHEETS = {
  atomic: { src: '/assets/sprites/goku_skills/cast_atomic.png', cw: 187, ch: 226, dur: 0.56 },
  regen: { src: '/assets/sprites/goku_skills/cast_regen.png', cw: 195, ch: 362, dur: 3.0 },
  self_destruct: { src: '/assets/sprites/goku_skills/cast_self_destruct.png', cw: 192, ch: 239, dur: 0.86 },
  shield: { src: '/assets/sprites/goku_skills/cast_shield.png', cw: 195, ch: 227, dur: 0.54 },
  bind: { src: '/assets/sprites/goku_skills/cast_bind.png', cw: 192, ch: 226, dur: 0.58 },
  whistle: { src: '/assets/sprites/goku_skills/cast_whistle.png', cw: 132, ch: 239, dur: 0.68 },
  cadic: { src: '/assets/sprites/goku_skills/cast_cadic.png', cw: 193, ch: 221, dur: 0.44 },
} as const;
export type GokuSkillCastKey = keyof typeof GOKU_SKILL_CAST_SHEETS;
export const gokuSkillCastCache = new Map<GokuSkillCastKey, HTMLImageElement>();
export function getGokuSkillCastImg(key: GokuSkillCastKey): HTMLImageElement {
  let im = gokuSkillCastCache.get(key);
  if (!im) {
    im = new Image();
    im.src = GOKU_SKILL_CAST_SHEETS[key].src;
    gokuSkillCastCache.set(key, im);
  }
  return im;
}
export const APE_SKILL_SHEETS = {
  galick: { src: '/assets/sprites/goku_ape/ape_galick.png', cw: 265, ch: 235, dur: 0.42 },
  atomic: { src: '/assets/sprites/goku_ape/ape_atomic.png', cw: 261, ch: 236, dur: 0.56 },
  regen: { src: '/assets/sprites/goku_ape/ape_regen.png', cw: 245, ch: 237, dur: 0.78 },
  self_destruct: { src: '/assets/sprites/goku_ape/ape_self_destruct.png', cw: 259, ch: 235, dur: 0.86 },
  shield: { src: '/assets/sprites/goku_ape/ape_shield.png', cw: 268, ch: 235, dur: 0.54 },
  bind: { src: '/assets/sprites/goku_ape/ape_bind.png', cw: 260, ch: 231, dur: 0.58 },
  whistle: { src: '/assets/sprites/goku_ape/ape_whistle.png', cw: 249, ch: 244, dur: 0.68 },
  cadic: { src: '/assets/sprites/goku_ape/ape_cadic.png', cw: 272, ch: 231, dur: 0.44 },
} as const;
export type ApeSkillKey = keyof typeof APE_SKILL_SHEETS;
export const apeSkillCache = new Map<ApeSkillKey, HTMLImageElement>();
export function getApeSkillImg(key: ApeSkillKey): HTMLImageElement {
  let im = apeSkillCache.get(key);
  if (!im) {
    im = new Image();
    im.src = APE_SKILL_SHEETS[key].src;
    apeSkillCache.set(key, im);
  }
  return im;
}
export const silhouetteCache = new WeakMap<object, HTMLCanvasElement>();
export function getBlackSilhouette(img: CanvasImageSource): HTMLCanvasElement | null {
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

export const APE_SPRITE_SRCS = {
  walk: '/assets/sprites/goku_ape/ape_walk.png',
  action: '/assets/sprites/goku_ape/ape_action.png',
  transform: '/assets/sprites/goku_ape/ape_transform.png',
} as const;
export const APE_WALK_FW = 261;
export const APE_WALK_FH = 298;
export const APE_WALK_FRAMES = 8;
export const APE_ACTION_FW = 262;
export const APE_ACTION_FH = 250;
export const APE_TRANSFORM_FW = 312;
export const APE_TRANSFORM_FH = 339;
export const APE_FRAMES = 4;
export const apeSpriteImgCache = new Map<'walk' | 'action' | 'transform', HTMLImageElement>();
export function getApeSpriteImg(kind: 'walk' | 'action' | 'transform'): HTMLImageElement {
  let im = apeSpriteImgCache.get(kind);
  if (!im) {
    im = new Image();
    im.src = APE_SPRITE_SRCS[kind];
    apeSpriteImgCache.set(kind, im);
  }
  return im;
}
/** Preload toàn bộ 23 dải animation & VFX Xayda ngay lúc khởi tạo để không bao giờ giật/nháy frame đầu! */
export function preloadSaiyanAssets() {
  (Object.keys(SKILL_VFX_ANIM_SRCS) as SkillVfxAnimKey[]).forEach((k) => getSkillVfxAnimImg(k));
  (Object.keys(GOKU_SKILL_CAST_SHEETS) as GokuSkillCastKey[]).forEach((k) => getGokuSkillCastImg(k));
  (Object.keys(APE_SKILL_SHEETS) as ApeSkillKey[]).forEach((k) => getApeSkillImg(k));
  (['walk', 'action', 'transform'] as const).forEach((k) => getApeSpriteImg(k));
}
/** Vẽ dải 4-frame chuyển tiếp siêu mượt (giữ thân nhân vật đặc 100%, không nháy mờ giữa các frame) */
export function drawSmoothStripFrame(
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
export function getTransformedGokuSprite(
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

export type MobSpriteKind =
  | 'saibaman'
  | 'dino'
  | 'pirate'
  | 'bear'
  | 'boss_dragon'
  | 'kame_crab'
  | 'kame_pirate'
  | 'rr_robot'
  | 'aru_boar'
  | 'aru_octopus';
export const MOB_SPRITE_DEFS: Record<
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
  rr_robot: {
    walkSrc: '/assets/sprites/mobs/rr_robot_walk.png',
    actSrc: '/assets/sprites/mobs/rr_robot_action.png',
    wcw: 256,
    wch: 256,
    acw: 256,
    ach: 256,
    height: 78,
  },
  aru_boar: {
    walkSrc: '/assets/sprites/mobs/aru_boar_walk.png',
    actSrc: '/assets/sprites/mobs/aru_boar_action.png',
    wcw: 256,
    wch: 256,
    acw: 256,
    ach: 256,
    height: 74,
  },
  aru_octopus: {
    walkSrc: '/assets/sprites/mobs/aru_octopus_walk.png',
    actSrc: '/assets/sprites/mobs/aru_octopus_action.png',
    wcw: 256,
    wch: 256,
    acw: 256,
    ach: 256,
    height: 72,
  },
};
export const mobSpritesCache: Partial<Record<MobSpriteKind, { walk: HTMLImageElement; act: HTMLImageElement }>> = {};
export function getMobSprites(kind: MobSpriteKind) {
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

export const PORTRAIT_CACHE: Record<string, HTMLImageElement> = {};
export function getPortraitImg(src: string): HTMLImageElement {
  if (!PORTRAIT_CACHE[src]) {
    const img = new Image();
    img.src = src;
    PORTRAIT_CACHE[src] = img;
  }
  return PORTRAIT_CACHE[src];
}

// Forged 16-bit 2D pixel-art map assets (agent-sprite-forge: binary alpha, 1px dark outline, seamless tiles)
export type MapAssetKey =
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
export const MAP_ASSET_SRCS: Record<MapAssetKey, string> = {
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
export let mapAssetsCache: Record<MapAssetKey, HTMLImageElement> | null = null;
export function getMapAssets(): Record<MapAssetKey, HTMLImageElement> {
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

export function getDir8FromVector(dx: number, dz: number): (typeof DIR8_NAMES)[number] {
  // In top-down 2D: +dz = down (toward viewer = front), -dz = up (away = back), -dx = left, +dx = right
  let angle = Math.atan2(-dx, dz); // 0 = front (down), PI/2 = left, PI = back (up), -PI/2 = right
  if (angle < 0) angle += Math.PI * 2;
  const idx = Math.round(angle / (Math.PI / 4)) % 8;
  return DIR8_NAMES[idx];
}

