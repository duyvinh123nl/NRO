import {
  AUTO_REVIVE_DIAMOND_COST,
  type AutoSettings,
  BagItem,
  DiscipleDef,
  EquipmentItem,
  EquipSlot,
  FloatingDamage,
  GameState,
  loadAutoSettings,
  LootBagView,
  LootEntry,
  MinimapSnapshot,
  MobHudProjection,
  NpcDialogueView,
  PanelId,
  QuestDef,
  RaceId,
  Rarity,
  saveAutoSettings,
  SkillDef,
} from '../types';
import {
  computeGearBonuses,
  ensureStarterGear,
  EQUIPMENT_CATALOG,
  EQUIP_SLOTS,
  rollMobGroundDrops,
  canUpgradeSkillLevel,
  getSkillBookOffer,
  getSkillEffectiveStats,
  getSkillMasteryInfo,
  getSkillProgressionMeta,
  isSkillUnlockedByPower,
  SKILL_MAX_LEVEL,
  MENTOR_BRANCH_BY_ID,
  MENTOR_BRANCHES,
  MENTOR_NODE_BY_ID,
  MENTOR_TREE_CONFIG,
  NPC_PROFILES,
  pickNpcTalkLine,
  type NpcQuestState,
  canInvestMentorNode,
  canRemoveMentorNode,
  computeMentorBonuses,
  createEmptyMentorState,
  getBranchSpentPoints,
  getNodeRank,
  getTotalSpentPoints,
  type MentorBranchId,
  type MentorTotalBonuses,
  type MentorTreeState,
  type BossPityState,
  type DropGearCatalogEntry,
  type GearTierNumber,
  type GroundDropItem,
  type MobDropCategory,
  getActiveSetBonusSummary,
  getActiveSetBonuses,
  getGearCatalogById,
  getGearIdFromBagItem,
  gearRarityTag,
  makeEquippedItemFromCatalog,
  makeGearBagItem,
  matchesKeybind,
  pickNpcDialogue,
  raceDisplayName,
  RACES,
  resolveDropTableForMob,
  rollBonusDrops,
  rollGearDrop,
  rollSkhPiece,
  buildDiscipleSkills,
  ACTIVE_POWER_GAIN_CONFIG,
  computeHitAndKillPowerGain,
  formatPowerGainCompact,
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

import {
  DIR8_NAMES, EARTH_SUPER_KAME_RAMP, getEarthSprites, NAMEK_SPRITE_SHEETS, NAMEK_SHEET_FRAMES,
  getNamekSprite, preloadNamekAssets, EARTH_SPRITE_SHEETS, getEarthSprite, preloadEarthAssets,
  FRIEZA_SPRITE_SHEETS, RACE_FLY_SHEETS, getRaceFlyImg, getFriezaSprite, preloadFriezaAssets,
  getFriezaSheetOrIdle, DISCIPLE_SPRITE_KEYS, DISCIPLE_SPRITE_SHEET_DEFS, getDiscipleSprite,
  preloadDiscipleSprites, getDisciplePortraitSrc, getSummonSprite, GOKU_WALK_SHEETS, GOKU_WALK_ROWS,
  getGokuWalkV2, GOKU_FLY_SHEETS, getGokuFlySheet, getGokuKameSprites, GOKU_HURT_W, GOKU_HURT_H,
  getGokuHurtAtlas, GOKU_MELEE_SHEETS, getGokuMeleeV2, TRANSFORM_DEFS, FORM_WALK_SHEETS,
  FORM_HURT_SHEETS, FORM_MELEE_SHEETS, FORM_KAME_SHEETS, AURA_VFX_SHEETS, LEVITATE_ROCK_CELL,
  getLevitateRocksAtlas, KAME_CHARGE_CELL, getKameChargeVfx, KAME_BEAM_W, KAME_BEAM_H, getKameBeamVfx,
  AURA_CYAN_W, AURA_CYAN_H, getAuraCyanVfx, getBeamTrenchVfx, GOKU_POWERUP_W, GOKU_POWERUP_H,
  getGokuPowerupAtlas, getFormWalkImg, SKILL_VFX_SRCS, getSkillVfxImg, SKILL_VFX_ANIM_SRCS,
  SKILL_VFX_ANIM_SIZE, getSkillVfxAnimImg, GOKU_SKILL_CAST_SHEETS, getGokuSkillCastImg,
  APE_SKILL_SHEETS, getApeSkillImg, getBlackSilhouette, APE_SPRITE_SRCS, APE_WALK_FW, APE_WALK_FH,
  APE_WALK_FRAMES, APE_ACTION_FW, APE_ACTION_FH, APE_TRANSFORM_FW, APE_TRANSFORM_FH, APE_FRAMES,
  getApeSpriteImg, preloadSaiyanAssets, drawSmoothStripFrame, getTransformedGokuSprite,
  MOB_SPRITE_DEFS, getMobSprites, getPortraitImg, MAP_ASSET_SRCS, getMapAssets, getDir8FromVector,
  type NamekSheetKey, type EarthSheetKey, type FriezaSheetKey, type RaceFlyGroup, type RaceFlyDir,
  type DiscipleSheetName, type SummonSpriteKey, type GokuWalkSheetKey, type GokuFlySheetKey,
  type GokuMeleeKey, type TransformForm, type FormDirKey, type FormWalkSheetDef, type SkillVfxKey,
  type SkillVfxAnimKey, type GokuSkillCastKey, type ApeSkillKey, type MobSpriteKind, type MapAssetKey,
} from './worldAssets';
export {
  DISCIPLE_SPRITE_KEYS, DISCIPLE_SPRITE_SHEET_DEFS, getDiscipleSprite,
  preloadDiscipleSprites, getDisciplePortraitSrc, type DiscipleSheetName, type TransformForm,
} from './worldAssets';
export { CharacterPreview2D } from './characterPreview';
import {
  THEMES, type EnemyProjectile, type MobEntity, type RemotePlayerView, type Projectile, type TreeProp,
  type MushroomProp, type TuskProp, type DebrisParticle, type ScorchMark, type ThemePalette,
} from './worldTypes';
import {
  buildBestiaryZoneMobs,
  computeMobIncomingDamage,
  drawMobEliteBossAura,
  drawMobGroundWarning,
  respawnBestiaryMob,
  stepMobBestiaryAi,
} from './systems/mobBestiarySystem';
import {
  EARTH_ZONE_LAYOUTS,
  normalizeEarthZoneId,
  type CustomZoneLayout,
  type CustomZoneNpc,
} from '../data/earthZoneLayouts';
import {
  buildZoneMobs,
  clampEarthWalkPosition,
  drawNpcQuestMarker,
  drawZoneNpc,
  drawZoneProp,
  getEarthZoneAt,
  isPointOnEarthLand,
  renderEarthSeaHint,
  renderEarthWorldGround,
  resolveEarthWorldCollisions,
  type ZoneCamera,
  type ZonePropDrawOpts,
} from './systems/zoneSystem';

import { dispatchRaceSkillImpl, triggerNamekSkillImpl, setEarthCastAnimImpl, triggerEarthSkillImpl, setFriezaCastAnimImpl, triggerFriezaSkillImpl, activateGiantNamekImpl, eatSenzuBeanImpl, refillDiscipleAfterSenzuImpl, startSkillCastAnimImpl, activateGiantApeImpl, selfDestructImpl, pickBindTargetImpl, activateWhistleImpl, resetAllCooldownsImpl, clearTemporaryBuffsImpl, updateSkillStatusImpl, fireCadicOrbImpl, startKameBeamImpl } from './systems/combatSkillsSystem';
import { drawAimIndicatorImpl, drawDragonCaveImpl, getOccludedAlphaImpl, drawPixelFlameImpl, drawSilhouetteShadowImpl, drawDragonTuskImpl, drawPixelLeafImpl, drawTreeImpl, drawDragonBallImpl, drawMobImpl, drawNamekSummonImpl, drawNamekCloneImpl, drawRemotePlayerImpl, drawDiscipleImpl } from './systems/entityRenderSystem';
import { drawPlayerImpl, drawRaceFlightImpl, drawPlayerBuffFxImpl } from './systems/playerRenderSystem';

export class World2D {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;

  private playerX = 0;
  private playerZ = 3;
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
  private pxPerUnit = 18.2; // 1.0x mới (= 0.7x cũ để tầm nhìn thế giới mở thoáng rộng)
  private screenShake = 0;
  private shakeMag = 0;
  private shakeTime = 0;
  private shakeOffX = 0;
  private shakeOffY = 0;
  private hitstopTimer = 0;
  private hitstopCd = 0;

  private keys = new Set<string>();
  private virtualMoveX = 0;
  private virtualMoveZ = 0;

  /** Nhận vector di chuyển từ Virtual Joystick cảm ứng (-1..1) */
  public setVirtualMove(dx: number, dz: number): void {
    this.virtualMoveX = Number.isFinite(dx) ? Math.max(-1, Math.min(1, dx)) : 0;
    this.virtualMoveZ = Number.isFinite(dz) ? Math.max(-1, Math.min(1, dz)) : 0;
  }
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
  private playerMoving = false;
  private dashCharges = 3;
  private readonly dashMaxCharges = 3;
  private readonly dashRechargeSec = 1.8;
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
  private readonly roshiPos = { x: 5.6, z: 1.6 };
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
    startX?: number;
    startZ?: number;
    targetX?: number;
    targetZ?: number;
    spawnAge?: number;
    bounceDur?: number;
    bounceHeight?: number;
    phase?: number;
    dropKind?: 'zeni' | 'gear' | 'item';
    iconPath?: string;
  }[] = [];
  private activeLootBagId: string | null = null;
  private activeNpcDialogue: {
    npcId: string;
    fallbackName: string;
    fallbackRole: string;
    pickIndex: number;
    isFirstTalk: boolean;
  } | null = null;
  private nextLootId = 1;
  private bossPity: BossPityState = { missesSinceRare: 0 };
  private dropIconCache = new Map<string, HTMLImageElement>();
  private readonly dropGearCatalog: DropGearCatalogEntry[] = EQUIPMENT_CATALOG.map((g) => {
    const gearTier: GearTierNumber =
      g.tier === 'tan_thu' ? 1 :
      g.tier === 'vai_tho' || g.tier === 'luong_long' ? 2 :
      g.tier === 'kaio' ? 3 :
      g.tier === 'than_linh' ? 4 : 5;
    return { id: g.id, name: g.name, gearTier, rarity: g.rarity };
  });
  // NRO-style Cây Đậu Thần right beside Kame House!
  private readonly senzuTreePos = { x: 10.5, z: 0.2 };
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
  private currentTheme = 'kame';
  /** Khu vực Trái Đất đang dùng Thế Giới Mở liền mạch (null = cảnh quan gốc cho các khu chưa vẽ lại) */
  private activeCustomZoneId: string | null = 'kame_island';
  /** NPC đang spawn ở khu hiện tại */
  private activeZoneNpcs: CustomZoneNpc[] = [];
  /** Quái của từng khu Thế Giới Mở Trái Đất (giữ trạng thái HP khi rời khu) */
  private earthZoneMobs = new Map<string, MobEntity[]>();
  private enemyProjectiles: EnemyProjectile[] = [];
  /** Cờ miễn phí cho lần warp kế tiếp */
  private freeNextWarp = false;
  /** Lần warp kế tiếp không hiện thông báo rocket */
  private quietNextWarp = false;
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
  public autoSettings: AutoSettings = loadAutoSettings();
  public mentorTree: MentorTreeState = this.loadMentorTree();
  public mentorBoughtPoints = 0;
  private mentorBonusCache: MentorTotalBonuses | null = null;
  private hotbarByRace: Record<RaceId, (string | null)[]> = this.loadHotbarMap();
  private autoFarmAttackCd = 0;
  private autoConsumableCd = 0;
  private autoChargingKi = false;
  private activeSkillDmgScale = 1;
  private lastCombatSkillId: string | null = null;
  private lastMasteryGrantAt = new Map<string, number>();
  private discipleAttackCd = 0;
  /** Đệ tử bị hạ gục: đếm ngược tới lúc tự hồi sức */
  private discipleDownTimer = 0;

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
  private boostTrailTimer = 0;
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
    // Khởi tạo khu vực ban đầu: Thế Giới Mở (Đảo Kame → Làng Aru → Làng Khởi Hành → Rừng Paozu) hoặc cảnh gốc
    const initialZone = normalizeEarthZoneId(this.state.zoneId || 'kame_island');
    const initialLayout = EARTH_ZONE_LAYOUTS[initialZone];
    if (initialLayout) {
      this.syncEarthZone(initialZone, false);
      const sx = initialLayout.spawn?.x ?? initialLayout.center.x;
      const sz = initialLayout.spawn?.z ?? initialLayout.center.z;
      this.playerX = sx;
      this.playerZ = sz;
      this.discipleX = sx - 2.2;
      this.discipleZ = sz + 1.0;
      this.camX = sx;
      this.camZ = sz - 2.2;
    } else {
      this.exitCustomZone();
      this.currentTheme = 'hang-rong';
      this.playerX = 0.8;
      this.playerZ = 56.2;
    }
    this.handleResize();
    this.bindEvents();
    this.applyGraphicsSettings();
    // Áp dụng chỉ số bộ trang bị Tân Thủ đang mặc sẵn của tài khoản test
    this.syncEquipmentStats();
    this.initDiscipleSystem();
    this.state.autoFarmRadius = Math.max(8, Math.round((this.autoSettings.rangePx / 26) * 10) / 10);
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
      gainPoolClaimed: 0,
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
    } else {
      this.playerX = 0;
      this.playerZ = 18;
      this.discipleX = -3.2;
      this.discipleZ = 19.2;
      this.camX = 0;
      this.camZ = 14;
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
    this.pxPerUnit = 18.2 * Math.max(0.7, Math.min(1.6, this.state.settings.worldZoom));
  }

  /** Layout custom của khu hiện tại (null nếu đang ở cảnh quan gốc Kame / Hang Rồng) */
  private getActiveCustomLayout(): CustomZoneLayout | null {
    return this.activeCustomZoneId ? EARTH_ZONE_LAYOUTS[this.activeCustomZoneId] ?? null : null;
  }

  /** Điểm câu cá: Đảo Kame áp dụng Thế Giới Mở có 2 chỗ câu sát bờ phía Nam đảo */
  private getActiveFishingSpots(): { id: string; x: number; z: number }[] {
    if (this.activeCustomZoneId === 'kame_island') {
      return [
        { id: 'fish_1', x: -6.5, z: 20.5 },
        { id: 'fish_2', x: 14.5, z: 19.5 },
      ];
    }
    return this.fishingSpots;
  }

  /**
   * Đồng bộ khu Thế Giới Mở Trái Đất hiện tại: cập nhật state.zoneId/tên/khu an toàn/NPC/quái.
   * Quái lưu theo từng khu trong `earthZoneMobs` nên giữ nguyên HP khi đi qua lại giữa các khu.
   */
  private syncEarthZone(zoneId: string, announce = true): void {
    const id = normalizeEarthZoneId(zoneId);
    const layout = EARTH_ZONE_LAYOUTS[id];
    if (!layout) return;
    const changed = this.activeCustomZoneId !== id;
    this.activeCustomZoneId = id;
    this.currentTheme = 'kame';
    const wp = getWaypointById(id);
    this.state.zoneId = id;
    this.state.zoneName = wp ? wp.vietnameseName.toUpperCase() : layout.bannerTitle;
    this.state.zoneSubtitle = wp ? `${wp.region} · ${wp.recommendedTier}` : layout.bannerSub;
    const isSafe = wp
      ? wp.kind.includes('safe_hub') || wp.kind.includes('town')
      : id === 'kame_island' || id === 'village_aru' || id === 'village_arrival';
    this.state.isSafe = isSafe;
    this.activeZoneNpcs = layout.npcs.map((n) => ({ ...n }));
    if (changed || !this.earthZoneMobs.has(id)) {
      let list = this.earthZoneMobs.get(id);
      if (!list) {
        list = buildBestiaryZoneMobs(layout) ?? buildZoneMobs(layout);
        this.earthZoneMobs.set(id, list);
      }
      this.mobs = list;
      this.targetedMobId = null;
      this.projectiles = [];
      this.enemyProjectiles = [];
    }
    if (announce) {
      this.zoneBanner = { title: layout.bannerTitle, sub: layout.bannerSub, timer: 0, dur: 3.0 };
      this.onStateChange();
    }
  }

  /** Rời Custom Zone về cảnh quan gốc (các khu Trái Đất chưa vẽ lại theo Thế Giới Mở) */
  private exitCustomZone(): void {
    const wasCustom = this.activeCustomZoneId !== null;
    this.activeCustomZoneId = null;
    this.activeZoneNpcs = [];
    if (wasCustom) {
      this.spawnMobs();
      this.targetedMobId = null;
      this.projectiles = [];
    }
  }

  private lastChannelSwitchAt = 0;
  private readonly channelSwitchCdMs = 15000;

  /** Số giây chờ còn lại trước khi được phép chuyển kênh tiếp (0 = sẵn sàng) */
  public getChannelSwitchCooldownSec(): number {
    if (this.lastChannelSwitchAt <= 0) return 0;
    const rem = this.channelSwitchCdMs - (performance.now() - this.lastChannelSwitchAt);
    return rem > 0 ? Math.ceil(rem / 1000) : 0;
  }

  /**
   * Chuyển sang kênh khác (Khu 1 .. Khu 5) ngay tại bản đồ hiện tại.
   * Reset instance quái/vật phẩm rơi/người chơi kênh cũ và đồng bộ Socket.IO sang phòng kênh mới.
   */
  public switchChannel(channelNum: number): boolean {
    const num = Math.max(1, Math.min(5, Math.floor(channelNum)));
    const targetLabel = `Khu ${num}`;
    if (this.state.channel === targetLabel) {
      this.onNotify(`Bạn đang ở sẵn ${targetLabel}!`, 'Hệ thống');
      return false;
    }
    const remSec = this.getChannelSwitchCooldownSec();
    if (remSec > 0) {
      this.onNotify(`⏳ Cần chờ ${remSec}s nữa mới được chuyển kênh tiếp!`, 'Hệ thống');
      return false;
    }
    this.lastChannelSwitchAt = performance.now();
    this.state.channel = targetLabel;
    this.remotePlayers.clear();
    this.lootBags = [];
    this.projectiles = [];
    this.enemyProjectiles = [];
    this.clearTarget();

    // Tạo lại instance quái mới cho kênh vừa chuyển sang
    if (this.activeCustomZoneId) {
      const layout = EARTH_ZONE_LAYOUTS[this.activeCustomZoneId];
      if (layout) {
        const fresh = buildBestiaryZoneMobs(layout) ?? buildZoneMobs(layout);
        this.earthZoneMobs.set(this.activeCustomZoneId, fresh);
        this.mobs = fresh;
      }
    } else {
      this.spawnMobs();
    }

    const wp = getWaypointById(this.state.zoneId);
    const zName = wp ? wp.vietnameseName : this.state.zoneName;
    this.zoneBanner = { title: `${zName.toUpperCase()} · ${targetLabel.toUpperCase()}`, sub: 'Đã chuyển kênh thành công', timer: 0, dur: 2.2 };
    this.sound.dash();
    this.onNotify(`⚡ Đã chuyển sang ${targetLabel} (${zName})!`, 'Hệ thống');
    this.onStateChange();
    return true;
  }

  /**
   * Dịch chuyển / bay tới ngay 1 khu vực (hỗ trợ cả bản đồ 4 hành tinh mới & WAYPOINTS cổ điển).
   * Trả về true nếu dịch chuyển thành công.
   */
  public warpToWaypoint(id: string): boolean {
    // Lối đi Thế Giới Mở: miễn phí Zeni, không chặn bởi phí warp
    const isPortalWarp = this.freeNextWarp;
    this.freeNextWarp = false;
    const quiet = this.quietNextWarp;
    this.quietNextWarp = false;
    const wp = getWaypointById(id);
    if (wp) {
      const cost = getWaypointWarpCost(wp);
      if (!isPortalWarp && this.state.zeni < cost) {
        this.onNotify(`❌ Không đủ ${cost.toLocaleString('vi-VN')} Zeni để dịch chuyển tới ${wp.vietnameseName}!`, 'Hệ thống');
        return false;
      }
      if (!isPortalWarp) this.state.zeni -= cost;
      // Thế Giới Mở Trái Đất: dịch chuyển tới tâm khu, không tải lại cảnh
      const layout = EARTH_ZONE_LAYOUTS[normalizeEarthZoneId(wp.id)];
      if (layout) {
        this.syncEarthZone(layout.zoneId, false);
        const sx = layout.spawn?.x ?? layout.center.x;
        const sz = layout.spawn?.z ?? layout.center.z;
        this.playerX = sx;
        this.playerZ = sz;
        this.discipleX = sx - 2.2;
        this.discipleZ = sz + 1.0;
        this.camX = sx;
        this.camZ = sz - 2.2;
        this.state.flying = false;
        this.ridingNimbus = false;
        this.flyTakeoffTimer = 0;
        this.flyLandTimer = 0;
        this.flyLiftCur = 0;
        this.targetedMobId = null;
        this.projectiles = [];
        this.lootBags = [];
        this.zoneBanner = { title: layout.bannerTitle, sub: layout.bannerSub, timer: 0, dur: 3.0 };
        if (!quiet) {
          this.spawnDamage(sx, sz - 1.8, `🚀 ${layout.bannerTitle}`, '#67e8f9', true);
          this.sound.dash();
          this.onNotify(`🚀 Đã dịch chuyển tới ${wp.vietnameseName} · ${PLANET_TABS[wp.planet].vietnameseName}!`, 'Hệ thống');
        }
        this.onStateChange();
        return true;
      }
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
      this.exitCustomZone();
      if (!quiet) {
        this.spawnDamage(this.playerX, this.playerZ - 1.8, `🚀 ${wp.vietnameseName.toUpperCase()}`, '#67e8f9', true);
        this.sound.dash();
        this.onNotify(`🚀 Đã dịch chuyển tới ${wp.vietnameseName} · ${PLANET_TABS[wp.planet].vietnameseName}!`, 'Hệ thống');
      }
      this.onStateChange();
      return true;
    }
    const w = WAYPOINTS.find((x) => x.id === id);
    if (!w) return false;
    if (!isPortalWarp && this.state.zeni < w.cost) {
      this.onNotify(`❌ Không đủ ${w.cost.toLocaleString('vi-VN')} Zeni để dịch chuyển tới ${w.name}!`, 'Hệ thống');
      return false;
    }
    if (!isPortalWarp) this.state.zeni = Math.max(0, this.state.zeni - w.cost);
    this.state.zoneId = w.id;
    this.state.zoneName = w.name.toUpperCase();
    this.state.zoneSubtitle = `${w.region} · Dịch chuyển 3D hoàn tất`;
    this.setTheme(w.sceneTheme);
    this.exitCustomZone();
    if (!quiet) {
      this.sound.dash();
      this.onNotify(`🚀 Đã dịch chuyển tới ${w.name}!`, 'Hệ thống');
    }
    this.onStateChange();
    return true;
  }

  public rescueUnstuck() {
    if (this.activeCustomZoneId) {
      // Thế Giới Mở: về đúng điểm xuất hiện mặc định của Đảo Kame (trước Nhà Quy Lão)
      this.syncEarthZone('kame_island', false);
      this.playerX = 0;
      this.playerZ = 4.5;
      this.discipleX = -2.2;
      this.discipleZ = 5.5;
      this.camX = 0;
      this.camZ = 2.3;
      this.state.zoneId = 'kame_island';
    } else {
      this.playerX = 0.8;
      this.playerZ = 56.2;
    }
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
      // Thế Giới Mở: không thể hạ cánh giữa biển, phải bay vào bờ hoặc đảo
      if (this.getActiveCustomLayout() && !isPointOnEarthLand(this.playerX, this.playerZ)) {
        this.onNotify('Không thể hạ cánh giữa biển! Hãy bay vào bờ hoặc đảo.');
        return;
      }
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
      if (this.getActiveCustomLayout() && !isPointOnEarthLand(this.playerX, this.playerZ)) {
        this.onNotify('Không thể hạ cánh giữa biển! Hãy bay vào bờ hoặc đảo.');
        return;
      }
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

  /**
   * BỘ TÍNH CHỈ SỐ CHUẨN (1 nguồn sự thật duy nhất cho cả Combat & HUD):
   * Công thức chuẩn RPG: Tổng = round((Gốc + Cộng thẳng trang bị) × (1 + Tổng % / 100)) + Hợp thể
   * Ví dụ: 100 HP gốc + 10% HP = 110; thêm +10 HP phẳng -> (100 + 10) × 1.10 = 121 HP.
   */
  public getComputedPlayerStats(): {
    baseHp: number;
    flatHp: number;
    hpPct: number;
    maxHp: number;
    baseKi: number;
    flatKi: number;
    kiPct: number;
    maxKi: number;
    atk: number;
    kiAtk: number;
    critPct: number;
    critDmgPct: number;
    drPct: number;
    piercePct: number;
    dodgePct: number;
    speedPct: number;
  } {
    const bonus = this.getGearBonus();
    const tierCur = getPowerTierInfo(this.state.power).current;
    const mb = this.getMentorBonuses();
    const perk = this.getFusionPerk();

    // Mỗi điểm nâng Máu (+1 hpMaxStat trên mốc 150) = +8 HP gốc; mỗi điểm nâng Ki (+1 kiMaxStat trên mốc 100) = +5 KI gốc
    const rawHpStat = this.state.stats?.hpMaxStat ?? 150;
    const rawKiStat = this.state.stats?.kiMaxStat ?? 100;
    const baseHp = rawHpStat >= 150 ? 150 + (rawHpStat - 150) * 8 : Math.max(1, rawHpStat);
    const baseKi = rawKiStat >= 100 ? 100 + (rawKiStat - 100) * 5 : Math.max(1, rawKiStat);

    const flatHp = Math.round(bonus.hp);
    const flatKi = Math.round(bonus.ki);
    const hpPct = bonus.hpMaxPct + mb.hpPct;
    const kiPct = bonus.kiMaxPct + mb.kiPct;

    const maxHp =
      Math.max(1, Math.round((baseHp + flatHp) * Math.max(0.1, 1 + hpPct / 100))) +
      (this.state.fused ? this.fusionHpAdded : 0);
    const maxKi =
      Math.max(1, Math.round((baseKi + flatKi) * Math.max(0.1, 1 + kiPct / 100))) +
      (this.state.fused ? this.fusionKiAdded : 0);

    const hpToStr = mb.keystones.tankHpToStrPct > 0 ? Math.round(maxHp * (mb.keystones.tankHpToStrPct / 100)) : 0;
    const atkPct = bonus.dmgPct + mb.dmgPct + (perk?.atkPct ?? 0);
    const kiAtkPct = bonus.kiDmgPct + bonus.dmgPct + mb.kiDmgPct + mb.dmgPct + (perk?.kiAtkPct ?? 0);
    const atk = Math.max(1, Math.round(((this.state.stats?.str ?? 15) + bonus.str + hpToStr) * Math.max(0.1, 1 + atkPct / 100)));
    const kiAtk = Math.max(1, Math.round(((this.state.stats?.kiPow ?? 15) + bonus.kiPow) * Math.max(0.1, 1 + kiAtkPct / 100)));

    return {
      baseHp,
      flatHp,
      hpPct,
      maxHp,
      baseKi,
      flatKi,
      kiPct,
      maxKi,
      atk,
      kiAtk,
      critPct: Math.max(0, 22 + bonus.critPct + mb.critPct + (perk?.critPct ?? 0)),
      critDmgPct: Math.max(0, bonus.critDmgPct + mb.critDmgPct),
      drPct: Math.min(75, Math.max(0, bonus.drPct + mb.drPct)),
      piercePct: Math.max(0, bonus.piercePct + mb.piercePct),
      dodgePct: mb.keystones.disableDodge ? 0 : Math.min(65, Math.max(0, bonus.dodgePct + mb.dodgePct)),
      speedPct: Math.max(0, bonus.speedPct + mb.speedPct),
    };
  }

  /**
   * Đồng bộ chính xác maxHp / maxKi từ bộ tính chuẩn (cả khi tăng lẫn khi giảm do tháo đồ / reset Truyền Thụ).
   */
  public ensureEquippedAndTierVitals(refillToFull = false): void {
    this.gearBonusCache = null;
    const bonus = this.getGearBonus();
    const cs = this.getComputedPlayerStats();

    const prevMaxHp = this.state.maxHp;
    const prevMaxKi = this.state.maxKi;
    const dHp = cs.maxHp - prevMaxHp;
    const dKi = cs.maxKi - prevMaxKi;

    this.state.maxHp = cs.maxHp;
    this.state.maxKi = cs.maxKi;

    if (refillToFull) {
      this.state.hp = cs.maxHp;
      this.state.ki = cs.maxKi;
    } else if (!this.playerDead) {
      this.state.hp = dHp > 0
        ? Math.min(cs.maxHp, this.state.hp + dHp)
        : Math.min(cs.maxHp, Math.max(1, this.state.hp));
      this.state.ki = dKi > 0
        ? Math.min(cs.maxKi, this.state.ki + dKi)
        : Math.min(cs.maxKi, Math.max(0, this.state.ki));
    }

    const powerNow = Math.round(bonus.powerBonus);
    if (this.gearBaselineReady && powerNow !== this.gearAppliedTotals.power) {
      this.state.scouterPower = Math.max(0, this.state.scouterPower + (powerNow - this.gearAppliedTotals.power));
    }
    this.gearAppliedTotals = { hp: cs.maxHp - cs.baseHp, ki: cs.maxKi - cs.baseKi, power: powerNow };
    this.gearBaselineReady = true;
    this.tierBonusHpApplied = 0;
    this.tierBonusKiApplied = 0;
  }

  /** Gọi sau khi thay thế toàn bộ state (load save): đồng bộ lại mốc trang bị & đảm bảo không thiếu chỉ số đồ đang mặc */
  public onStateReplaced(): void {
    this.syncMentorFromState();
    this.ensureEquippedAndTierVitals(false);
    this.syncActiveDiscipleStats(false);
  }

  // =====================================================================================
  // TRUYỀN THỤ VÕ ĐẠO (MENTOR TALENT TREE — 4 NHÁNH · 4 KEYSTONE · TỰ LƯU LOCALSTORAGE)
  // =====================================================================================
  private loadMentorTree(): MentorTreeState {
    const empty = createEmptyMentorState(0);
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem('nro_mentor_tree_v1') : null;
      if (!raw) return empty;
      const parsed = JSON.parse(raw) as { tree?: Partial<MentorTreeState>; bought?: number };
      if (typeof parsed.bought === 'number') {
        this.mentorBoughtPoints = Math.max(0, Math.min(MENTOR_TREE_CONFIG.maxBuyablePoints, Math.floor(parsed.bought)));
      }
      if (parsed.tree && typeof parsed.tree === 'object') {
        return {
          primaryBranchId: parsed.tree.primaryBranchId ?? null,
          secondaryBranchId: parsed.tree.secondaryBranchId ?? null,
          ranks: { ...(parsed.tree.ranks ?? {}) },
          totalUnlockedPoints: Math.max(0, Math.min(MENTOR_TREE_CONFIG.maxTotalPoints, Math.floor(parsed.tree.totalUnlockedPoints ?? 0))),
        };
      }
    } catch {
      // ignore
    }
    return empty;
  }

  private saveMentorTree(): void {
    this.mentorBonusCache = null;
    this.state.mentorTree = {
      primaryBranchId: this.mentorTree.primaryBranchId,
      secondaryBranchId: this.mentorTree.secondaryBranchId,
      ranks: { ...this.mentorTree.ranks },
      totalUnlockedPoints: this.mentorTree.totalUnlockedPoints,
    };
    this.state.mentorBoughtPoints = this.mentorBoughtPoints;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(
          'nro_mentor_tree_v1',
          JSON.stringify({ tree: this.mentorTree, bought: this.mentorBoughtPoints })
        );
      }
    } catch {
      // ignore
    }
  }

  private syncMentorFromState(): void {
    if (this.state.mentorTree) {
      this.mentorTree = {
        primaryBranchId: this.state.mentorTree.primaryBranchId ?? null,
        secondaryBranchId: this.state.mentorTree.secondaryBranchId ?? null,
        ranks: { ...(this.state.mentorTree.ranks ?? {}) },
        totalUnlockedPoints: this.state.mentorTree.totalUnlockedPoints ?? 0,
      };
    }
    if (typeof this.state.mentorBoughtPoints === 'number') {
      this.mentorBoughtPoints = Math.max(0, Math.min(MENTOR_TREE_CONFIG.maxBuyablePoints, Math.floor(this.state.mentorBoughtPoints)));
    }
    this.syncMentorUnlockedPoints();
    this.mentorBonusCache = null;
  }

  public syncMentorUnlockedPoints(): void {
    const tier = getPowerTierInfo(this.state.power).current.tier;
    const freePts = MENTOR_TREE_CONFIG.getFreePointsForPowerTier(tier);
    const total = Math.min(MENTOR_TREE_CONFIG.maxTotalPoints, freePts + this.mentorBoughtPoints);
    this.mentorTree.totalUnlockedPoints = Math.max(this.mentorTree.totalUnlockedPoints, total);
  }

  public getMentorBonuses(): MentorTotalBonuses {
    if (!this.mentorBonusCache) {
      this.mentorBonusCache = computeMentorBonuses(this.mentorTree);
    }
    return this.mentorBonusCache;
  }

  public setMentorBranch(branchId: MentorBranchId, slot: 'primary' | 'secondary'): void {
    const clearBranchRanks = (bid: MentorBranchId | null) => {
      if (!bid) return;
      for (const n of MENTOR_BRANCH_BY_ID[bid].nodes) {
        delete this.mentorTree.ranks[n.id];
      }
    };
    if (slot === 'primary') {
      if (this.mentorTree.primaryBranchId === branchId) return;
      if (this.mentorTree.secondaryBranchId === branchId) {
        this.mentorTree.secondaryBranchId = null;
      }
      clearBranchRanks(this.mentorTree.primaryBranchId);
      this.mentorTree.primaryBranchId = branchId;
    } else {
      if (this.mentorTree.secondaryBranchId === branchId) return;
      if (this.mentorTree.primaryBranchId === branchId) {
        clearBranchRanks(this.mentorTree.primaryBranchId);
        this.mentorTree.primaryBranchId = null;
      }
      clearBranchRanks(this.mentorTree.secondaryBranchId);
      this.mentorTree.secondaryBranchId = branchId;
      // Cắt các node vượt tầng 3 (tierReq > 15) ở nhánh phụ nếu còn sót
      for (const n of MENTOR_BRANCH_BY_ID[branchId].nodes) {
        if (n.tierReq > MENTOR_TREE_CONFIG.secondaryMaxTierReq) {
          delete this.mentorTree.ranks[n.id];
        }
      }
    }
    this.saveMentorTree();
    this.ensureEquippedAndTierVitals(false);
    this.syncActiveDiscipleStats(false);
    this.sound.click();
    this.onStateChange();
  }

  public investMentorNode(nodeId: string): boolean {
    this.syncMentorUnlockedPoints();
    if (!canInvestMentorNode(this.mentorTree, nodeId)) return false;
    this.mentorTree.ranks[nodeId] = getNodeRank(this.mentorTree, nodeId) + 1;
    this.saveMentorTree();
    this.ensureEquippedAndTierVitals(false);
    this.syncActiveDiscipleStats(false);
    this.sound.pickup();
    this.onStateChange();
    return true;
  }

  public removeMentorNode(nodeId: string): boolean {
    if (!canRemoveMentorNode(this.mentorTree, nodeId)) return false;
    const next = getNodeRank(this.mentorTree, nodeId) - 1;
    if (next <= 0) delete this.mentorTree.ranks[nodeId];
    else this.mentorTree.ranks[nodeId] = next;
    this.saveMentorTree();
    this.ensureEquippedAndTierVitals(false);
    this.syncActiveDiscipleStats(false);
    this.sound.click();
    this.onStateChange();
    return true;
  }

  public buyMentorPoint(): boolean {
    this.syncMentorUnlockedPoints();
    if (this.mentorBoughtPoints >= MENTOR_TREE_CONFIG.maxBuyablePoints || this.mentorTree.totalUnlockedPoints >= MENTOR_TREE_CONFIG.maxTotalPoints) {
      this.onNotify('Đã mua tối đa số điểm Truyền Thụ!', 'Hệ thống');
      return false;
    }
    const tnCost = MENTOR_TREE_CONFIG.getNextMentorPointTnCost(this.mentorBoughtPoints);
    const curTn = Math.max(0, Math.floor(this.state.potential ?? 0));
    if (curTn < tnCost) {
      this.onNotify(`❌ Không đủ ${tnCost.toLocaleString('vi-VN')} Tiềm năng để mua 1 điểm Truyền Thụ!`, 'Hệ thống');
      return false;
    }
    this.state.potential = curTn - tnCost;
    this.mentorBoughtPoints += 1;
    this.syncMentorUnlockedPoints();
    this.saveMentorTree();
    this.sound.questComplete();
    this.onNotify(`✨ Đã mua +1 điểm Truyền Thụ (-${tnCost.toLocaleString('vi-VN')} Tiềm năng)!`, 'Hệ thống');
    this.onStateChange();
    return true;
  }

  public resetMentorTree(): boolean {
    const used = getTotalSpentPoints(this.mentorTree);
    const zeniCost = MENTOR_TREE_CONFIG.getMentorResetZeniCost(used);
    if (used === 0 && !this.mentorTree.primaryBranchId && !this.mentorTree.secondaryBranchId) return false;
    if (this.state.zeni < zeniCost) {
      this.onNotify(`❌ Cần ${zeniCost.toLocaleString('vi-VN')} Zeni để đặt lại bảng Truyền Thụ!`, 'Hệ thống');
      return false;
    }
    this.state.zeni -= zeniCost;
    this.mentorTree.ranks = {};
    this.mentorTree.primaryBranchId = null;
    this.mentorTree.secondaryBranchId = null;
    this.saveMentorTree();
    this.ensureEquippedAndTierVitals(false);
    this.syncActiveDiscipleStats(false);
    this.sound.pickup();
    this.onNotify(`🔄 Đã đặt lại bảng Truyền Thụ (-${zeniCost.toLocaleString('vi-VN')} Zeni), hoàn trả toàn bộ điểm!`, 'Hệ thống');
    this.onStateChange();
    return true;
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
   * Đồng bộ chỉ số phái sinh từ trang bị (HP tối đa / Ki tối đa / Lực chiến máy dò) vào state
   * qua 1 công thức chuẩn duy nhất (không cộng dồn delta rời rạc gây lệch số).
   */
  public syncEquipmentStats(): GearBonusStats {
    this.ensureEquippedAndTierVitals(false);
    return this.getGearBonus();
  }

  // =====================================================================================
  // HỆ THỐNG ĐỆ TỬ NRO: 2 LOẠI TRỨNG · 4 Ô CHIÊU · HUẤN LUYỆN · HỢP THỂ · TRANG BỊ · THỂ LỰC
  // =====================================================================================

  public getActiveDisciple(): DiscipleDef | undefined {
    const list = this.state.disciples || (this.state.disciples = []);
    let d = list.find((x) => x.id === this.state.activeDiscipleId);
    if (!d || (!d.unlocked && list.some((x) => x.unlocked))) {
      d = list.find((x) => x.unlocked) || d || list[0];
      if (d) this.state.activeDiscipleId = d.id;
    }
    // Khắc phục save cũ bị khóa nhầm đệ tử mặc định dù đã bật chế độ ra trận
    if (d && !d.unlocked && this.state.discipleMode !== 'home' && (this.state.disciplePower > 0 || this.state.discipleHp > 0)) {
      d.unlocked = true;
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
    // Áp dụng buff Đệ tử & Support Keystone (kế thừa Crit/Pierce sư phụ) từ Truyền Thụ Võ Đạo
    const mb = this.getMentorBonuses();
    const playerCrit = 22 + this.getGearBonus().critPct + mb.critPct;
    const inheritCrit = mb.keystones.discipleInheritCritPiercePct > 0
      ? Math.round(playerCrit * (mb.keystones.discipleInheritCritPiercePct / 100))
      : 0;
    return {
      ...st,
      maxHp: Math.max(1, Math.round(st.maxHp * (1 + mb.discipleHpPct / 100))),
      atk: Math.max(1, Math.round(st.atk * (1 + mb.discipleDmgPct / 100))),
      kiAtk: Math.max(1, Math.round(st.kiAtk * (1 + mb.discipleDmgPct / 100))),
      attackSpeedMult: +(st.attackSpeedMult * (1 + mb.discipleAttackSpeedPct / 100)).toFixed(2),
      critPct: Math.min(95, st.critPct + inheritCrit),
      profile,
    };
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
      const mb = this.getMentorBonuses();
      const porataMult = 1 + mb.porataStatPct / 100;
      let hpAdd = Math.round((this.state.maxHp * 0.15 + st.maxHp * 0.6) * porataMult);
      let kiAdd = Math.round((this.state.maxKi * 0.15 + st.maxKi * 0.6) * porataMult);
      if (perk) {
        hpAdd += Math.round(this.state.maxHp * (perk.hpMultPct / 100) * porataMult);
        kiAdd += Math.round(this.state.maxKi * (perk.kiMaxPct / 100) * porataMult);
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
    return 1;
  }

  /** Đồng bộ state.tier theo Cột mốc Sức mạnh, áp chỉ số thưởng vĩnh viễn & trao quà đột phá 1 lần */
  public syncPowerTier(grantRewards = true): void {
    const info = getPowerTierInfo(this.state.power);
    const cur = info.current;
    this.state.tier = cur.tier;
    this.state.tierLabel = cur.name;
    this.syncMentorUnlockedPoints();
    // Tính lại maxHp / maxKi theo công thức chuẩn duy nhất (bao gồm % Cảnh giới + Trang bị + Truyền Thụ)
    this.ensureEquippedAndTierVitals(false);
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

  /** Cập nhật & lưu Cài đặt Auto vào localStorage */
  public updateAutoSettings(next: AutoSettings): void {
    this.autoSettings = {
      ...next,
      rangePx: Math.max(200, Math.min(900, Math.round(next.rangePx))),
      hpRecoverPct: Math.max(0, Math.min(95, Math.round(next.hpRecoverPct))),
      kiRecoverPct: Math.max(0, Math.min(95, Math.round(next.kiRecoverPct))),
      enabledSkills: { ...next.enabledSkills },
      lootGroups: { ...next.lootGroups },
      lootGearRarity: { ...next.lootGearRarity },
    };
    this.state.autoFarmRadius = Math.max(8, Math.round((this.autoSettings.rangePx / 26) * 10) / 10);
    saveAutoSettings(this.autoSettings);
    this.onStateChange();
  }

  /** Kiểm tra 1 chiêu thức có được bật cho AutoFarm không */
  public isAutoSkillEnabled(skillId: string): boolean {
    const map = this.autoSettings.enabledSkills;
    if (Object.prototype.hasOwnProperty.call(map, skillId)) return Boolean(map[skillId]);
    // Mặc định tắt chiêu tự phát nổ / đậu thần (đậu thần đã có mục hồi phục riêng)
    return !/self_destruct|senzu/i.test(skillId);
  }

  /** Kiểm tra vật phẩm rơi trên đất có khớp bộ lọc Auto-Loot hiện tại không */
  public shouldAutoLootEntry(entry: LootEntry): boolean {
    const cfg = this.autoSettings;
    if (!cfg.autoLootEnabled) return false;
    if (entry.category === 'gear' || Boolean(entry.gearId)) {
      return Boolean(cfg.lootGearRarity[entry.rarity]);
    }
    const id = entry.id;
    if (entry.category === 'zeni' || id === 'zeni' || id === 'zeni_drop' || id === 'diamond') {
      return cfg.lootGroups.currency;
    }
    if (id === 'senzu' || id === 'hp_pot' || id === 'ki_pot') {
      return cfg.lootGroups.consumables;
    }
    if (id === 'copper_ore' || id === 'shard_forge' || id === 'capsule' || id === 'gem_stun') {
      return cfg.lootGroups.materials;
    }
    if (id.startsWith('dragon_ball')) {
      return cfg.lootGroups.dragonBalls;
    }
    if (
      id === 'egg_normal' ||
      id === 'egg_mythic' ||
      id === 'mythic_egg_shard' ||
      id === 'shard_pet' ||
      id === 'disciple_skill_scroll' ||
      id === 'potara_shard'
    ) {
      return cfg.lootGroups.disciples;
    }
    if (id === 'skh_chest') {
      return cfg.lootGroups.skhChest;
    }
    return cfg.lootGroups.materials;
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

  private getGroundDropImageUrl(entry: LootEntry, dropKind?: 'zeni' | 'gear' | 'item'): string {
    const isGearAsset =
      entry.category === 'gear' ||
      Boolean(entry.gearId) ||
      dropKind === 'gear' ||
      entry.id === 'potara_shard' ||
      entry.id === 'skh_chest';
    if (isGearAsset) {
      const gid = entry.gearId || entry.id;
      return `/assets/ui/gear/${gid}.png`;
    }
    let cleanId = entry.id === 'zeni_drop' ? 'zeni' : entry.id;
    if (entry.id.startsWith('dragon_ball')) {
      const m = entry.id.match(/([1-7])/);
      cleanId = m ? `dragon_ball_${m[1]}` : 'dragon_ball';
    }
    return `/assets/ui/drops/${cleanId}.png`;
  }

  private getGroundDropImage(entry: LootEntry, dropKind?: 'zeni' | 'gear' | 'item'): HTMLImageElement | null {
    const url = this.getGroundDropImageUrl(entry, dropKind);
    let img = this.dropIconCache.get(url);
    if (!img) {
      img = new Image();
      (img as HTMLImageElement & { _failed?: boolean })._failed = false;
      img.onerror = () => {
        (img as HTMLImageElement & { _failed?: boolean })._failed = true;
      };
      img.src = url;
      this.dropIconCache.set(url, img);
    }
    if ((img as HTMLImageElement & { _failed?: boolean })._failed) return null;
    if (!img.complete || img.naturalWidth <= 0) return null;
    return img;
  }

  private buildLootEntryFromGroundDrop(d: GroundDropItem): LootEntry {
    if (d.kind === 'zeni') {
      return {
        id: 'zeni',
        name: 'Zeni',
        icon: '🟡',
        rarity: 'common',
        category: 'zeni',
        count: d.count,
        desc: 'Tiền tệ Zeni rơi từ quái/Boss',
      };
    }
    if (d.kind === 'gear') {
      const cat = getGearCatalogById(d.id);
      return {
        id: d.id,
        name: cat?.name || d.name,
        icon: cat?.icon || '🛡️',
        rarity: cat?.rarity || d.rarity,
        category: 'gear',
        count: d.count,
        desc: cat?.desc || 'Trang bị rơi từ quái/Boss',
        gearId: d.id,
      };
    }
    const itemId = d.meta?.itemId ?? d.id;
    const bonusMeta = BONUS_DROP_META[itemId];
    const fallbackMap: Record<string, { icon: string; category: LootEntry['category']; desc: string }> = {
      diamond: { icon: '💎', category: 'material', desc: 'Kim Cương quý hiếm' },
      hp_pot: { icon: '🧪', category: 'consumable', desc: 'Hồi 50% HP' },
      ki_pot: { icon: '🔷', category: 'consumable', desc: 'Hồi 60% KI' },
      senzu: { icon: '🫘', category: 'consumable', desc: 'Hồi đầy 100% HP & KI' },
      copper_ore: { icon: '🪨', category: 'material', desc: 'Nguyên liệu rèn cường hóa trang bị' },
      shard_forge: { icon: '⚒️', category: 'material', desc: 'Mảnh rèn nâng cấp trang bị' },
      capsule: { icon: '💊', category: 'bag', desc: 'Mở trong mục Xưởng (K) nhận quà ngẫu nhiên' },
      gem_stun: { icon: '🔮', category: 'material', desc: 'Ngọc Choáng khảm trang bị' },
      shard_pet: { icon: '✨', category: 'material', desc: 'Mảnh Hồn Đệ tử' },
      potara_shard: { icon: '💍', category: 'material', desc: 'Mảnh Bông Tai Potara' },
      egg_normal: { icon: '🥚', category: 'bag', desc: 'Ấp nở Đệ tử thường' },
      egg_mythic: { icon: '🌟', category: 'bag', desc: 'Ấp nở Đệ tử Thần Thoại' },
      mythic_egg_shard: { icon: '🌠', category: 'material', desc: 'Ghép thành Trứng Đệ Tử Thần Thoại' },
      disciple_skill_scroll: { icon: '📜', category: 'consumable', desc: 'Đổi chiêu thức Đệ tử' },
      dragon_ball: { icon: '🟠', category: 'material', desc: 'Ngọc Rồng huyền thoại triệu hồi Thần Rồng' },
      skh_chest: { icon: '🎁', category: 'bag', desc: 'Mở nhận trang bị Set Kích Hoạt' },
    };
    const fb = fallbackMap[itemId] ?? { icon: '📦', category: 'material' as const, desc: 'Vật phẩm rơi từ quái/Boss' };
    return {
      id: d.id,
      name: d.name,
      icon: bonusMeta?.icon || fb.icon,
      rarity: d.rarity,
      category: bonusMeta?.category || fb.category,
      count: d.count,
      desc: bonusMeta?.desc || fb.desc,
    };
  }

  private spawnGroundDropsForMob(mob: MobEntity): void {
    const category: MobDropCategory = mob.dropCategory
      ? mob.dropCategory
      : mob.isBoss
        ? 'worldboss'
        : mob.isElite || mob.maxHp >= 900
          ? 'elite'
          : 'normal';
    const mobTier = this.getMobPowerTier(mob);
    const mbDrop = this.getMentorBonuses();
    const res = rollMobGroundDrops({
      mobTier,
      playerPower: this.state.power,
      category,
      gearCatalog: this.dropGearCatalog,
      eventMult: 1 + mbDrop.dropRatePct / 100,
      pity: this.bossPity,
    });
    this.bossPity = res.nextPity;

    const total = Math.max(1, res.drops.length);
    const baseAngle = Math.random() * Math.PI * 2;
    const pxUnit = Math.max(18, this.pxPerUnit);
    let hasRareDrop = mob.isBoss;
    for (let i = 0; i < res.drops.length; i++) {
      const d = res.drops[i];
      if (d.rarity === 'rare' || d.rarity === 'epic' || d.rarity === 'legend') {
        hasRareDrop = true;
      }
      const entry = this.buildLootEntryFromGroundDrop(d);
      const angle = baseAngle + (i / total) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
      // Bung nhẹ xung quanh xác quái bán kính 18..48px
      const radiusPx = 18 + Math.random() * 30;
      const radiusWorld = radiusPx / pxUnit;
      const tx = mob.x + Math.cos(angle) * radiusWorld;
      const tz = mob.z + Math.sin(angle) * radiusWorld * 0.72;
      this.lootBags.push({
        id: `loot_${this.nextLootId++}`,
        sourceName: mob.name,
        isBoss: mob.isBoss,
        x: mob.x,
        z: mob.z,
        startX: mob.x,
        startZ: mob.z,
        targetX: tx,
        targetZ: tz,
        spawnAge: 0,
        bounceDur: 0.4 + Math.random() * 0.14,
        bounceHeight: 18 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        dropKind: d.kind,
        iconPath: d.iconPath,
        life: 45,
        items: [entry],
      });
    }
    while (this.lootBags.length > 45) this.lootBags.shift();
    if (hasRareDrop && res.drops.length > 0) this.sound.rareDrop();
  }

  public takeLootItem(bagId: string, itemIndex: number) {
    const bagIdx = this.lootBags.findIndex((b) => b.id === bagId);
    if (bagIdx < 0) return;
    const bag = this.lootBags[bagIdx];
    const entry = bag.items[itemIndex];
    if (!entry) return;
    const rarityColor =
      entry.rarity === 'legend' ? '#fbbf24' :
      entry.rarity === 'epic' ? '#c084fc' :
      entry.rarity === 'rare' ? '#38bdf8' :
      entry.rarity === 'uncommon' ? '#4ade80' : '#e2e8f0';
    let isCoin = false;
    if (entry.category === 'zeni') {
      isCoin = true;
      this.state.zeni += entry.count;
      this.spawnDamage(this.playerX, this.playerZ - 0.85, `+${entry.count.toLocaleString('vi-VN')} Zeni`, '#fde047', false);
    } else if (entry.id === 'diamond') {
      this.state.diamonds += entry.count;
      this.spawnDamage(this.playerX, this.playerZ - 0.9, `+${entry.count} Kim Cương`, '#38bdf8', true);
    } else if (entry.category === 'gear' && entry.gearId) {
      const gEntry = getGearCatalogById(entry.gearId);
      if (gEntry) {
        this.addGearItemToBag(gEntry, entry.count);
        const tag = gearRarityTag(gEntry.rarity);
        this.onNotify(`${tag.label} Đã nhặt ${gEntry.name} (+${gEntry.powerBonus.toLocaleString('vi-VN')} LC) vào Túi Đồ!`, 'Hệ thống');
      } else {
        this.addBagItem(entry.id, entry.name, entry.icon, entry.rarity, entry.category, entry.desc, entry.count);
      }
      this.spawnDamage(this.playerX, this.playerZ - 0.9, `+ ${entry.name}`, rarityColor, entry.rarity === 'epic' || entry.rarity === 'legend');
    } else {
      if (entry.id.startsWith('dragon_ball_')) {
        const star = Number(entry.id.replace('dragon_ball_', '').replace('s', ''));
        const db = this.state.dragonBalls.find((b) => b.star === star && !b.collected);
        if (db) {
          db.collected = true;
          this.onNotify(`🟠 Đã nhặt được ${entry.name} vào bộ Ngọc Rồng!`, 'Thế giới');
        }
      }
      this.addBagItem(entry.id, entry.name, entry.icon, entry.rarity, entry.category, entry.desc, entry.count);
      const qtyTxt = entry.count > 1 ? ` x${entry.count}` : '';
      this.spawnDamage(this.playerX, this.playerZ - 0.85, `+ ${entry.name}${qtyTxt}`, rarityColor, entry.rarity === 'epic' || entry.rarity === 'legend');
    }
    bag.items.splice(itemIndex, 1);
    if (isCoin) this.sound.coinPickup();
    else this.sound.pickup();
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

  // =====================================================================================
  // HỘP THOẠI TƯƠNG TÁC NPC & NHIỆM VỤ (NPC DIALOGUE MODAL)
  // =====================================================================================

  private getAllInteractiveNpcs(): { id: string; name: string; role: string; x: number; z: number }[] {
    if (this.activeZoneNpcs.length > 0) {
      return this.activeZoneNpcs.map((n) => ({ id: n.id, name: n.name, role: n.role, x: n.x, z: n.z }));
    }
    return [{ id: 'kame_roshi', name: 'Quy Lão Kame', role: 'Thầy võ · Hồi đầy HP & KI', x: this.roshiPos.x, z: this.roshiPos.z }];
  }

  private findNearestNpcInRange(maxDist: number): { id: string; name: string; role: string; x: number; z: number } | null {
    let best: { id: string; name: string; role: string; x: number; z: number } | null = null;
    let bestD = maxDist;
    for (const n of this.getAllInteractiveNpcs()) {
      const d = Math.hypot(this.playerX - n.x, this.playerZ - n.z);
      if (d <= bestD) {
        bestD = d;
        best = n;
      }
    }
    return best;
  }

  private findQuestForNpc(npcId: string, npcName?: string): { questState: NpcQuestState; quest: QuestDef | null } {
    const profile = NPC_PROFILES[npcId];
    const matchNames = new Set<string>(
      [profile?.speakerName, npcName].filter((v): v is string => Boolean(v && v.trim())).map((v) => v.toLowerCase())
    );
    const isRoshi = npcId === 'kame_roshi';
    const matchesNpc = (q: QuestDef) => {
      if (q.npcName && matchNames.has(q.npcName.toLowerCase())) return true;
      if (isRoshi && (!q.npcName || /quy lão|roshi/i.test(q.npcName))) return true;
      return false;
    };
    const candidates = this.state.quests
      .filter((q) => q.unlocked !== false && !q.claimed && matchesNpc(q))
      .sort((a, b) => a.chapter - b.chapter);
    const doneQ = candidates.find((q) => q.done);
    if (doneQ) return { questState: 'complete', quest: doneQ };
    const inProgQ = candidates.find((q) => !q.done && q.progress > 0);
    if (inProgQ) return { questState: 'in_progress', quest: inProgQ };
    const offerQ = candidates.find((q) => !q.done && q.progress === 0);
    if (offerQ) return { questState: 'offer', quest: offerQ };
    return { questState: 'none', quest: null };
  }

  public getNpcQuestMarker(npcId: string, npcName?: string): 'offer' | 'complete' | null {
    const { questState } = this.findQuestForNpc(npcId, npcName);
    if (questState === 'complete') return 'complete';
    if (questState === 'offer') return 'offer';
    return null;
  }

  public openNpcDialogue(npcId: string, fallbackName = '', fallbackRole = ''): void {
    if (npcId === 'kame_roshi') {
      this.advanceQuest('q_story_1', 1);
    }
    this.activeNpcDialogue = {
      npcId,
      fallbackName,
      fallbackRole,
      pickIndex: Math.floor(Math.random() * 12),
      isFirstTalk: true,
    };
    this.sound.click();
    this.onStateChange();
  }

  public closeNpcDialogue(): void {
    if (!this.activeNpcDialogue) return;
    this.activeNpcDialogue = null;
    this.onStateChange();
  }

  public nextNpcTalkLine(): void {
    if (!this.activeNpcDialogue) return;
    this.activeNpcDialogue.isFirstTalk = false;
    this.activeNpcDialogue.pickIndex += 1;
    this.sound.click();
    this.onStateChange();
  }

  public getActiveNpcDialogue(): NpcDialogueView | null {
    if (!this.activeNpcDialogue) return null;
    const { npcId, fallbackName, fallbackRole, pickIndex, isFirstTalk } = this.activeNpcDialogue;
    const { questState, quest } = this.findQuestForNpc(npcId, fallbackName);
    const hasProfile = Boolean(NPC_PROFILES[npcId]);
    const talk = pickNpcTalkLine(npcId, {
      race: this.state.race,
      powerTier: this.state.tier,
      questState,
      questTitle: quest?.title,
      isFirstTalk,
      pickIndex,
    });
    const actions = [...talk.actions];
    if (!hasProfile) {
      if (/thợ rèn|rèn/i.test(fallbackRole) || /smith/i.test(npcId)) {
        actions.push({ id: 'open_craft', label: 'Lò rèn / Chế tạo', description: 'Nâng cấp & rèn trang bị' });
      } else if (/thương nhân|quán trọ|mua bán|bán/i.test(fallbackRole) || /merchant|innkeep/i.test(npcId)) {
        actions.push({ id: 'open_shop', label: 'Cửa hàng vật phẩm', description: 'Mở Xưởng & Cửa hàng' });
      }
    }
    return {
      npcId,
      speakerName: hasProfile ? talk.speakerName : (fallbackName || talk.speakerName),
      title: hasProfile ? talk.title : (fallbackRole || talk.title),
      line: talk.line,
      questState,
      quest,
      actions,
    };
  }

  public acceptNpcQuest(questId: string): void {
    const q = this.state.quests.find((x) => x.id === questId);
    if (!q) return;
    q.unlocked = true;
    this.sound.pickup();
    this.onNotify(`📜 Đã nhận nhiệm vụ [${q.title}]: ${q.objective}`, 'Hệ thống');
    if (this.activeNpcDialogue) {
      this.activeNpcDialogue.isFirstTalk = false;
      this.activeNpcDialogue.pickIndex += 1;
    }
    this.onStateChange();
  }

  public claimNpcQuest(questId: string): boolean {
    const q = this.state.quests.find((x) => x.id === questId);
    if (!q || !q.done || q.claimed) return false;
    q.claimed = true;
    this.state.zeni += q.rewardZeni;
    this.state.power += q.rewardPower;
    this.state.potential = (this.state.potential ?? 0) + q.rewardPower;
    if (q.rewardDiamonds) this.state.diamonds += q.rewardDiamonds;
    if (q.rewardTitle) this.state.activeTitle = q.rewardTitle;
    if (q.rewardItems?.length) {
      for (const it of q.rewardItems) {
        this.addBagItem(it.id, it.name, it.icon, it.rarity, it.category, it.desc, it.count);
      }
    }
    this.syncPowerTier();
    if (q.nextQuestId) {
      const nextQ = this.state.quests.find((x) => x.id === q.nextQuestId);
      if (nextQ) nextQ.unlocked = true;
    }
    this.sound.questComplete();
    this.spawnDamage(this.playerX, this.playerZ - 1.5, `HOÀN THÀNH: ${q.title.toUpperCase()}!`, '#4ade80', true);
    this.onNotify(
      `🎁 Trả nhiệm vụ [${q.title}]! Nhận +${q.rewardZeni.toLocaleString('vi-VN')} Zeni · +${q.rewardPower.toLocaleString('vi-VN')} SM/TN${q.rewardDiamonds ? ` · +${q.rewardDiamonds} KC` : ''}.`,
      'Hệ thống'
    );
    this.onStateChange();
    return true;
  }

  public runNpcAction(actionId: string): PanelId | null {
    if (actionId === 'heal_full') {
      this.state.hp = this.state.maxHp;
      this.state.ki = this.state.maxKi;
      this.sound.pickup();
      this.spawnDamage(this.playerX, this.playerZ - 0.9, 'HỒI ĐẦY HP & KI!', '#4ade80', true);
      this.onNotify('💚 Quy Lão Kame đã hồi đầy 100% HP & KI cho bạn!', 'Hệ thống');
      this.onStateChange();
      return null;
    }
    if (actionId === 'heal_disciple') {
      this.state.hp = this.state.maxHp;
      this.state.ki = this.state.maxKi;
      const d = this.getActiveDisciple();
      if (d) {
        d.stamina = d.maxStamina ?? 100;
        this.state.discipleStamina = d.stamina;
        this.state.discipleHungry = false;
        this.state.discipleHp = this.state.discipleMaxHp;
        this.state.discipleKi = this.state.discipleMaxKi;
      }
      this.sound.pickup();
      this.spawnDamage(this.playerX, this.playerZ - 0.9, 'BỮA CƠM NHÀ GOKU!', '#4ade80', true);
      this.onNotify('🍚 Chi Chi đã dọn bữa cơm nóng — hồi đầy 100% HP/KI & Thể lực Đệ tử!', 'Hệ thống');
      this.onStateChange();
      return null;
    }
    if (actionId === 'open_mentor') {
      this.closeNpcDialogue();
      return 'mentor_tree';
    }
    if (actionId === 'open_shop' || actionId === 'open_craft') {
      this.closeNpcDialogue();
      return 'economy';
    }
    if (actionId === 'unlock_potential') {
      this.closeNpcDialogue();
      return 'inventory';
    }
    return null;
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
      // Món rơi đơn trên đất: nhặt thẳng vào túi chuẩn NRO, không mở popup rương
      if (bestBag.items.length === 1) {
        this.takeLootItem(bestBag.id, 0);
      } else {
        this.activeLootBagId = bestBag.id;
        this.sound.click();
        this.onStateChange();
      }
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

    // 4) Nearby NPC (hỗ trợ đủ toàn bộ NPC trên Thế Giới Mở Trái Đất + Quy Lão Kame legacy)
    const nearbyNpc = this.findNearestNpcInRange(4.8);
    if (nearbyNpc) {
      this.openNpcDialogue(nearbyNpc.id, nearbyNpc.name, nearbyNpc.role);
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
    for (const fs of this.getActiveFishingSpots()) {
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

  public clearTarget(): void {
    this.targetedMobId = null;
    this.state.selectedTarget = null;
  }

  public syncSelectedTarget(): void {
    if (!this.targetedMobId) {
      this.state.selectedTarget = null;
      return;
    }
    const m = this.mobs.find((x) => x.id === this.targetedMobId && x.hp > 0);
    if (!m) {
      this.targetedMobId = null;
      this.state.selectedTarget = null;
      return;
    }
    const dist = Math.hypot(m.x - this.playerX, m.z - this.playerZ);
    if (dist > 45) {
      this.targetedMobId = null;
      this.state.selectedTarget = null;
      return;
    }
    const powerTier = this.getMobPowerTier(m);
    const powerEstimate = m.isBoss
      ? Math.max(48_500, Math.round(m.maxHp * 3.2))
      : m.isElite
        ? Math.round(m.maxHp * 2.8 + 1_800)
        : Math.round(m.maxHp * 2.1 + 800);
    this.state.selectedTarget = {
      id: m.id,
      name: m.name,
      hp: Math.max(0, Math.round(m.hp)),
      maxHp: Math.max(1, Math.round(m.maxHp)),
      powerTier,
      powerEstimate,
      isElite: Boolean(m.isElite),
      isBoss: Boolean(m.isBoss),
      aiStyle: m.aiStyle,
      enraged: Boolean(m.enraged),
      distance: Math.round(dist),
    };
  }

  public cycleTargetMob() {
    const alive = this.mobs
      .filter((m) => m.hp > 0)
      .map((m) => ({ m, d: Math.hypot(m.x - this.playerX, m.z - this.playerZ) }))
      .filter((x) => x.d <= 28)
      .sort((a, b) => a.d - b.d);
    if (alive.length === 0) {
      this.clearTarget();
      return;
    }
    const idx = alive.findIndex((x) => x.m.id === this.targetedMobId);
    const next = alive[(idx + 1) % alive.length].m;
    this.targetedMobId = next.id;
    this.syncSelectedTarget();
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

  public getDashCharges(): { charges: number; max: number } {
    return { charges: this.dashCharges, max: this.dashMaxCharges };
  }

  public triggerDash() {
    if (this.dashTimer > 0 || this.activeBeam) return;
    if (this.dashCharges < 1) {
      this.spawnDamage(this.playerX, this.playerZ, 'HẾT LƯỢT LƯỚT!', '#94a3b8', false);
      return;
    }
    this.dashCharges = Math.max(0, this.dashCharges - 1);
    this.dashTimer = 0.2;
    const len = Math.hypot(this.moveDirX, this.moveDirZ) || 1;
    this.dashDx = this.moveDirX / len;
    this.dashDz = this.moveDirZ / len;
    this.sound.dash();
    this.spawnDamage(this.playerX, this.playerZ, 'LƯỚT!', '#e2e8f0', false);
    this.onStateChange();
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

  private getDefaultHotbarForRace(race: RaceId): (string | null)[] {
    if (race === 'namek') {
      return ['demon_punch', 'masenko', 'heal_namek', 'demon_egg', 'giant_namek', 'multi_form', 'combo_flurry', 'chocolate_beam', 'dragon_egg', 'senzu'];
    }
    if (race === 'earth') {
      return ['earth_dragon_punch', 'earth_kame', 'earth_solar_flare', 'earth_kaioken', 'earth_spirit_bomb', 'earth_shield', 'earth_teleport', 'earth_hypnosis', 'earth_super_kame', 'senzu'];
    }
    if (race === 'frieza') {
      return ['frieza_tail_strike', 'frieza_death_beam', 'frieza_death_saucer', 'frieza_golden', 'frieza_death_ball', 'frieza_shield', 'frieza_telekinesis', 'frieza_nova_strike', 'frieza_supernova', 'senzu'];
    }
    return ['galick_punch', 'atomic', 'regen_energy', 'giant_ape', 'self_destruct', 'energy_shield', 'energy_bind', 'whistle_buff', 'cadic_barrage', 'senzu'];
  }

  private loadHotbarMap(): Record<RaceId, (string | null)[]> {
    const base: Record<RaceId, (string | null)[]> = {
      saiyan: this.getDefaultHotbarForRace('saiyan'),
      namek: this.getDefaultHotbarForRace('namek'),
      earth: this.getDefaultHotbarForRace('earth'),
      frieza: this.getDefaultHotbarForRace('frieza'),
    };
    try {
      const raw = typeof localStorage !== 'undefined' ? localStorage.getItem('nro_hotbar_v1') : null;
      if (!raw) return base;
      const parsed = JSON.parse(raw) as Partial<Record<RaceId, (string | null)[]>>;
      for (const r of ['saiyan', 'namek', 'earth', 'frieza'] as RaceId[]) {
        const arr = parsed[r];
        if (Array.isArray(arr) && arr.length === 10) {
          base[r] = arr.map((v) => (typeof v === 'string' && v.trim() ? v : null));
        }
      }
    } catch {
      // ignore storage errors
    }
    return base;
  }

  private saveHotbarMap(): void {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('nro_hotbar_v1', JSON.stringify(this.hotbarByRace));
      }
    } catch {
      // ignore
    }
  }

  /** Lấy danh sách đúng 10 ô thanh chiêu của hành tinh hiện tại */
  public getHotbarSlots(race: RaceId = this.state.race): (string | null)[] {
    if (!this.hotbarByRace[race] || this.hotbarByRace[race].length !== 10) {
      this.hotbarByRace[race] = this.getDefaultHotbarForRace(race);
    }
    return this.hotbarByRace[race];
  }

  public getHotbarEntry(barIndex: number): string | null {
    if (barIndex < 0 || barIndex >= 10) return null;
    return this.getHotbarSlots()[barIndex] ?? null;
  }

  /** Kéo thả đổi chỗ 2 ô trên thanh chiêu (0..9) */
  public swapHotbarSlots(fromIdx: number, toIdx: number): void {
    if (fromIdx === toIdx || fromIdx < 0 || fromIdx >= 10 || toIdx < 0 || toIdx >= 10) return;
    const slots = this.getHotbarSlots();
    const tmp = slots[fromIdx];
    slots[fromIdx] = slots[toIdx];
    slots[toIdx] = tmp;
    this.saveHotbarMap();
    this.sound.click();
    this.onStateChange();
  }

  /** Gán 1 chiêu (hoặc 'senzu') vào ô 0..9, hoặc null để bỏ gán (ô trống) */
  public assignSkillToHotbar(skillId: string, barIndex: number | null): void {
    const slots = this.getHotbarSlots();
    for (let i = 0; i < 10; i++) {
      if (slots[i] === skillId) slots[i] = null;
    }
    if (barIndex !== null && barIndex >= 0 && barIndex < 10) {
      slots[barIndex] = skillId;
    }
    this.saveHotbarMap();
    this.sound.click();
    this.onStateChange();
  }

  public getAssignedHotbarIndex(skillId: string): number {
    return this.getHotbarSlots().indexOf(skillId);
  }

  /** Ánh xạ skill.id -> chỉ số nội bộ trong triggerSkill (0..8, 10 = mafuba, 9 = senzu) */
  public getInternalSlotForSkillId(skillId: string): number {
    if (skillId === 'senzu') return 9;
    if (skillId === 'mafuba') return 10;
    const sk = this.state.skills.find((s) => s.id === skillId);
    if (sk?.hotkey && /^[1-9]$/.test(sk.hotkey)) return Number(sk.hotkey) - 1;
    if (sk?.hotkey === 'Y') return 10;
    const idx = this.state.skills.findIndex((s) => s.id === skillId);
    return idx >= 0 ? idx : -1;
  }

  public getSkillForHotbarIndex(barIndex: number): SkillDef | undefined {
    const id = this.getHotbarEntry(barIndex);
    if (!id || id === 'senzu') return undefined;
    return this.state.skills.find((s) => s.id === id);
  }

  public getHotbarSlotCooldown(barIndex: number): { rem: number; max: number } {
    const id = this.getHotbarEntry(barIndex);
    if (!id || id === 'senzu') return { rem: 0, max: 0 };
    const internal = this.getInternalSlotForSkillId(id);
    if (internal < 0) return { rem: 0, max: 0 };
    return internal === 0 ? this.getMeleeCooldown() : this.getSkillCooldown(internal);
  }

  public triggerHotbarSlot(barIndex: number, aimDir?: { dx: number; dz: number }, targetPos?: { x: number; z: number }): void {
    const id = this.getHotbarEntry(barIndex);
    if (!id) return;
    if (id === 'senzu') {
      this.eatSenzuBean();
      return;
    }
    const internal = this.getInternalSlotForSkillId(id);
    if (internal >= 0) this.triggerSkill(internal, aimDir, targetPos);
  }

  /** Tra chiêu thức hiện tại của nhân vật theo ô hotbar (0..8 hoặc 10 = phím Y) */
  public getSkillForSlot(slotIndex: number): SkillDef | undefined {
    if (slotIndex === 10) {
      return this.state.skills.find((s) => s.hotkey === 'Y' || s.id === 'mafuba');
    }
    const key = String(slotIndex + 1);
    return this.state.skills.find((s) => s.hotkey === key) ?? this.state.skills[slotIndex];
  }

  /** Cộng Độ Thông Thạo khi chiêu trúng đích / kích hoạt hợp lệ (chống cộng dồn nhiều tick/AoE); báo khi lên bậc mới */
  private grantSkillMastery(skillId: string): void {
    const sk = this.state.skills.find((s) => s.id === skillId);
    if (!sk) return;
    const now = this.animTime;
    const minInterval = Math.max(0.9, (sk.cooldown || 0.5) * 0.65);
    const prevAt = this.lastMasteryGrantAt.get(skillId) ?? -999;
    if (now - prevAt < minInterval) return;
    this.lastMasteryGrantAt.set(skillId, now);

    const meta = getSkillProgressionMeta(sk.id);
    const prevExp = Math.max(0, sk.masteryExp ?? 0);
    if (prevExp >= meta.masteryExpToMax) return;
    const prevTier = getSkillMasteryInfo(sk.id, prevExp).tierName;
    const nextExp = Math.min(meta.masteryExpToMax, prevExp + meta.masteryExpPerUse);
    sk.masteryExp = nextExp;
    const nextInfo = getSkillMasteryInfo(sk.id, nextExp);
    if (nextInfo.tierName !== prevTier) {
      this.onNotify(
        `✨ Chiêu [${sk.name}] đạt bậc Thông Thạo: ${nextInfo.tierName} (${nextInfo.pct}% · +${nextInfo.dmgBonusPct}% ST)!`,
        'Hệ thống'
      );
      this.spawnDamage(this.playerX, this.playerZ - 1.6, `${sk.name}: ${nextInfo.tierName.toUpperCase()}!`, nextInfo.tierColor, true);
      this.sound.questComplete();
    }
  }

  /** Chiêu đã học xong sách Lv.1 (hoặc chiêu cơ bản 0 SM) mới được sử dụng */
  public isSkillUsable(sk: SkillDef): boolean {
    return Boolean(sk.unlocked || getSkillProgressionMeta(sk.id).unlockPower <= 0);
  }

  /** Mua Sách Kỹ Năng: Lv.1 bằng Zeni hoặc Kim Cương; Lv.2..7 bằng Kim Cương */
  public buySkillBook(skillId: string, payWith: 'zeni' | 'diamond'): boolean {
    const sk = this.state.skills.find((s) => s.id === skillId);
    if (!sk) return false;
    const usable = this.isSkillUsable(sk);
    const curLv = Math.max(1, Math.min(SKILL_MAX_LEVEL, Math.round(sk.level ?? 1)));
    const offer = getSkillBookOffer(sk.id, usable, curLv, this.state.power);
    if (offer.mode === 'max') {
      this.onNotify(`Chiêu [${sk.name}] đã đạt cấp tối đa Lv.${SKILL_MAX_LEVEL}!`, 'Hệ thống');
      return false;
    }
    if (!offer.powerMet) {
      this.onNotify(
        `🔒 Cần đạt ${offer.reqPower.toLocaleString('vi-VN')} Sức mạnh để mua Sách [${sk.name}] Lv.${offer.targetLevel}!`,
        'Hệ thống'
      );
      return false;
    }
    if (offer.mode === 'unlock_lv1') {
      if (payWith === 'zeni' && offer.zeniCost !== null) {
        if (this.state.zeni < offer.zeniCost) {
          this.onNotify(`❌ Không đủ ${offer.zeniCost.toLocaleString('vi-VN')} Zeni để mua Sách [${sk.name}] Lv.1!`, 'Hệ thống');
          return false;
        }
        this.state.zeni -= offer.zeniCost;
      } else {
        if (this.state.diamonds < offer.diamondCost) {
          this.onNotify(`❌ Không đủ ${offer.diamondCost} Kim Cương để mua Sách [${sk.name}] Lv.1!`, 'Hệ thống');
          return false;
        }
        this.state.diamonds -= offer.diamondCost;
      }
      sk.unlocked = true;
      sk.level = 1;
      sk.maxLevel = SKILL_MAX_LEVEL;
      this.sound.questComplete();
      this.spawnDamage(this.playerX, this.playerZ - 1.5, `HỌC ${sk.name.toUpperCase()} LV.1!`, '#4ade80', true);
      this.onNotify(`📖 Đã mua sách & học thành công [${sk.name}] Lv.1! Tab Sách Kỹ Năng đã mở bán Sách Lv.2.`, 'Hệ thống');
      this.onStateChange();
      return true;
    }
    // Bậc kế tiếp Lv.2..7: chỉ bán bằng Kim Cương
    if (this.state.diamonds < offer.diamondCost) {
      this.onNotify(`❌ Không đủ ${offer.diamondCost} Kim Cương để mua Sách [${sk.name}] Lv.${offer.targetLevel}!`, 'Hệ thống');
      return false;
    }
    this.state.diamonds -= offer.diamondCost;
    sk.level = offer.targetLevel;
    sk.maxLevel = SKILL_MAX_LEVEL;
    this.sound.questComplete();
    this.spawnDamage(this.playerX, this.playerZ - 1.5, `SÁCH ${sk.name.toUpperCase()} LV.${sk.level}!`, '#38bdf8', true);
    this.onNotify(`💎 Đã mua Sách [${sk.name}] Lv.${sk.level} (-${offer.diamondCost} Kim Cương)!`, 'Hệ thống');
    this.onStateChange();
    return true;
  }

  /** Nâng cấp Level chiêu thức (Lv.1..7) bằng Tiềm năng + Zeni theo mốc Sức mạnh */
  public upgradeSkillLevel(skillId: string): boolean {
    const sk = this.state.skills.find((s) => s.id === skillId);
    if (!sk) return false;
    const curLv = Math.max(1, Math.min(SKILL_MAX_LEVEL, Math.round(sk.level ?? 1)));
    const check = canUpgradeSkillLevel(
      sk.id,
      curLv,
      this.state.power,
      Math.max(0, Math.floor(this.state.potential ?? 0)),
      this.state.zeni
    );
    if (!check.canUpgrade || !check.requirement) {
      if (check.reason === 'max_level') {
        this.onNotify(`Chiêu ${sk.name} đã đạt cấp tối đa (Lv.${SKILL_MAX_LEVEL})!`, 'Hệ thống');
      } else if (check.reason === 'need_power' && check.requirement) {
        this.onNotify(`❌ Cần đạt ${check.requirement.reqPower.toLocaleString('vi-VN')} Sức mạnh để nâng ${sk.name} lên Lv.${curLv + 1}!`, 'Hệ thống');
      } else if (check.reason === 'need_tn' && check.requirement) {
        this.onNotify(`❌ Cần ${check.requirement.tnCost.toLocaleString('vi-VN')} Tiềm năng để nâng ${sk.name} lên Lv.${curLv + 1}!`, 'Hệ thống');
      } else if (check.reason === 'need_zeni' && check.requirement) {
        this.onNotify(`❌ Cần ${check.requirement.zeniCost.toLocaleString('vi-VN')} Zeni để nâng ${sk.name} lên Lv.${curLv + 1}!`, 'Hệ thống');
      }
      return false;
    }
    this.state.potential = Math.max(0, Math.floor(this.state.potential ?? 0) - check.requirement.tnCost);
    this.state.zeni = Math.max(0, this.state.zeni - check.requirement.zeniCost);
    sk.level = curLv + 1;
    sk.maxLevel = SKILL_MAX_LEVEL;
    this.sound.questComplete();
    this.spawnDamage(this.playerX, this.playerZ - 1.5, `${sk.name} LV.${sk.level}!`, '#fde047', true);
    this.onNotify(`⬆️ Đã nâng cấp [${sk.name}] lên Lv.${sk.level}/${SKILL_MAX_LEVEL}!`, 'Hệ thống');
    this.onStateChange();
    return true;
  }

  /** Công thức sát thương chưởng chuẩn (đã tính biến hình, hợp thể, Biến Khỉ / Giant Namek / Kaioken + Lv/Thông thạo + Truyền Thụ) */
  private computeSkillDamage(mult: number): number {
    // Chỉ số trang bị NRO đang mặc + set kích hoạt + Truyền Thụ Võ Đạo (gồm cả Tank Keystone HP->STR)
    const gear = this.getGearBonus();
    const mb = this.getMentorBonuses();
    const perk = this.getFusionPerk();
    const hpToStr = mb.keystones.tankHpToStrPct > 0 ? Math.round(this.state.maxHp * (mb.keystones.tankHpToStrPct / 100)) : 0;
    const effKiPow = (this.state.stats.kiPow + gear.kiPow) * (1 + (perk?.kiAtkPct ?? 0) / 100);
    const effStr = (this.state.stats.str + gear.str + hpToStr) * (1 + (perk?.atkPct ?? 0) / 100);
    const base = (effKiPow * 0.45 + effStr * 0.25) * mult * this.activeSkillDmgScale;
    const mentorDmgMult = Math.max(0.25, 1 + (gear.dmgPct + gear.kiDmgPct + mb.dmgPct + mb.kiDmgPct + mb.piercePct * 0.35) / 100);
    return Math.round(
      base *
        mentorDmgMult *
        this.getTierAtkMult() *
        (this.state.transformed ? 1.65 : 1) *
        (this.state.fused ? 1.35 * (1 + mb.porataStatPct / 100) : 1) *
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

  /** Bật vòng ngắm chiêu trên Canvas theo hướng kéo ngón tay (Mobile) */
  public setMobileAimPreview(slotIndex: number, dx: number, dz: number): void {
    const len = Math.hypot(dx, dz) || 1;
    const nx = dx / len;
    const nz = dz / len;
    const sk = this.getSkillForSlot(slotIndex);
    this.aimingSkill = {
      code: 'MobileAim',
      slot: slotIndex,
      label: sk?.name || 'Chiêu',
      color: '#38bdf8',
      glow: 'rgba(56, 189, 248, 0.45)',
      range: slotIndex === 0 ? 5.5 : 16,
      halfWidth: slotIndex === 0 ? 0.9 : 1.35,
      mode: 'line',
      dx: nx,
      dz: nz,
    };
    this.moveDirX = nx;
    this.moveDirZ = nz;
    this.facingDir = getDir8FromVector(nx, nz);
  }

  /** Tắt vòng ngắm chiêu Mobile (khi hủy hoặc nhả tay) */
  public clearMobileAimPreview(): void {
    if (this.aimingSkill?.code === 'MobileAim') {
      this.aimingSkill = null;
    }
  }

  /**
   * Tung chiêu cho Mobile:
   * - Có `aimDir` (kéo định hướng): bắn đúng theo hướng ngón tay kéo.
   * - Không có `aimDir` (chạm nhanh): tự nhắm mục tiêu đang khóa (`targetedMobId`), hoặc quái gần nhất trong tầm.
   */
  public castSkillWithTargetOrDir(slotIndex: number, aimDir?: { dx: number; dz: number }): void {
    if (this.playerDead) return;
    if (aimDir && (Math.abs(aimDir.dx) > 0.01 || Math.abs(aimDir.dz) > 0.01)) {
      const len = Math.hypot(aimDir.dx, aimDir.dz) || 1;
      const nx = aimDir.dx / len;
      const nz = aimDir.dz / len;
      this.moveDirX = nx;
      this.moveDirZ = nz;
      this.facingDir = getDir8FromVector(nx, nz);
      this.triggerSkill(slotIndex, { dx: nx, dz: nz }, { x: this.playerX + nx * 12, z: this.playerZ + nz * 12 });
      return;
    }
    let target: MobEntity | null = null;
    if (this.targetedMobId) {
      const locked = this.mobs.find((m) => m.id === this.targetedMobId && m.hp > 0);
      if (locked && Math.hypot(locked.x - this.playerX, locked.z - this.playerZ) <= 28) {
        target = locked;
      }
    }
    if (!target) {
      let bestD = 24;
      for (const m of this.mobs) {
        if (m.hp <= 0) continue;
        const d = Math.hypot(m.x - this.playerX, m.z - this.playerZ);
        if (d < bestD) {
          bestD = d;
          target = m;
        }
      }
    }
    if (target) {
      const dx = target.x - this.playerX;
      const dz = target.z - this.playerZ;
      const len = Math.hypot(dx, dz) || 1;
      const nx = dx / len;
      const nz = dz / len;
      this.moveDirX = nx;
      this.moveDirZ = nz;
      this.facingDir = getDir8FromVector(nx, nz);
      this.triggerSkill(slotIndex, { dx: nx, dz: nz }, { x: target.x, z: target.z });
      return;
    }
    this.triggerSkill(slotIndex);
  }

  public triggerSkill(slotIndex: number, aimDir?: { dx: number; dz: number }, targetPos?: { x: number; z: number }) {
    if (this.playerDead) return;
    // Slot 9 (Phím 0) — Đậu Thần: hồi đầy 100% HP & KI (không tốn Ki, không hồi chiêu, dùng được cả khi bay)
    if (slotIndex === 9) {
      this.eatSenzuBean();
      return;
    }
    const sk = this.getSkillForSlot(slotIndex);
    const meta = sk ? getSkillProgressionMeta(sk.id) : null;
    if (sk && !isSkillUnlockedByPower(sk.id, this.state.power)) {
      const reqStr = (meta?.unlockPower ?? 0).toLocaleString('vi-VN');
      this.onNotify(`🔒 Cần đạt ${reqStr} Sức mạnh để mở bán sách chiêu ${sk.name}`, 'Hệ thống');
      return;
    }
    if (sk && !this.isSkillUsable(sk)) {
      this.onNotify(`📖 Đã đủ SM! Vào tab Sách Kỹ Năng (T) mua sách [${sk.name}] Lv.1 để học.`, 'Hệ thống');
      return;
    }
    const mbCast = this.getMentorBonuses();
    const effRaw = sk
      ? getSkillEffectiveStats(sk.id, sk.level ?? 1, sk.masteryExp ?? 0, sk.kiCost, sk.cooldown)
      : null;
    const eff = effRaw
      ? {
          ...effRaw,
          kiCost: mbCast.keystones.zeroSkillKiCost ? 0 : effRaw.kiCost,
          cooldown: +(Math.max(0.2, effRaw.cooldown * Math.max(0.45, 1 - mbCast.cdReducePct / 100))).toFixed(2),
        }
      : null;
    if (sk && eff && eff.kiCost > 0 && this.state.ki < eff.kiCost && (this.skillCds[slotIndex] ?? 0) <= 0) {
      this.onNotify(`Không đủ Ki (cần ${eff.kiCost} KI)! Dùng Đậu Thần (phím 0) hoặc kỹ năng hồi phục.`);
      return;
    }

    const kiBefore = this.state.ki;
    const cdBefore = this.skillCds[slotIndex] ?? 0;
    this.activeSkillDmgScale =
      eff && meta && meta.baseDmgMult > 0 ? eff.dmgMult / meta.baseDmgMult : 1;
    if (sk && meta?.hitRequired) {
      this.lastCombatSkillId = sk.id;
    }
    try {
      this.dispatchRaceSkill(slotIndex, aimDir, targetPos);
    } finally {
      this.activeSkillDmgScale = 1;
    }

    // Áp dụng cooldown & kiCost thực tế theo Level + Thông Thạo, đồng thời cộng Thông Thạo cho chiêu buff/hỗ trợ
    if (sk && eff && meta) {
      const fired = (this.skillCds[slotIndex] ?? 0) > cdBefore || this.state.ki < kiBefore || slotIndex === 0;
      if (fired) {
        if ((this.skillCds[slotIndex] ?? 0) > 0 && eff.cooldown > 0) {
          this.skillCds[slotIndex] = eff.cooldown;
        }
        const spent = kiBefore - this.state.ki;
        if (spent > 0 && eff.kiCost >= 0) {
          const kiDelta = eff.kiCost - spent;
          if (kiDelta !== 0) {
            this.state.ki = Math.max(0, Math.min(this.state.maxKi, this.state.ki - kiDelta));
          }
        }
        if (!meta.hitRequired && !this.state.isSafe) {
          this.grantSkillMastery(sk.id);
        }
      }
    }
  }

  private dispatchRaceSkill(slotIndex: number, aimDir?: { dx: number; dz: number }, targetPos?: { x: number; z: number }) {
    return dispatchRaceSkillImpl.call(this, slotIndex, aimDir, targetPos);
  }
  private triggerNamekSkill(slotIndex: number, aimDir?: { dx: number; dz: number }, targetPos?: { x: number; z: number }) {
    return triggerNamekSkillImpl.call(this, slotIndex, aimDir, targetPos);
  }
  private setEarthCastAnim(key: EarthSheetKey, dur: number, flipX: boolean) {
    return setEarthCastAnimImpl.call(this, key, dur, flipX);
  }
  private triggerEarthSkill(slotIndex: number, aimDir?: { dx: number; dz: number }, targetPos?: { x: number; z: number }) {
    return triggerEarthSkillImpl.call(this, slotIndex, aimDir, targetPos);
  }
  private setFriezaCastAnim(key: FriezaSheetKey, dur: number, flipX: boolean) {
    return setFriezaCastAnimImpl.call(this, key, dur, flipX);
  }
  private triggerFriezaSkill(slotIndex: number, aimDir?: { dx: number; dz: number }, targetPos?: { x: number; z: number }) {
    return triggerFriezaSkillImpl.call(this, slotIndex, aimDir, targetPos);
  }
  private activateGiantNamek() {
    return activateGiantNamekImpl.call(this);
  }
  private eatSenzuBean() {
    return eatSenzuBeanImpl.call(this);
  }
  public refillDiscipleAfterSenzu(): void {
    return refillDiscipleAfterSenzuImpl.call(this);
  }
  private startSkillCastAnim(key: ApeSkillKey, aimDir?: { dx: number; dz: number }) {
    return startSkillCastAnimImpl.call(this, key, aimDir);
  }
  private activateGiantApe() {
    return activateGiantApeImpl.call(this);
  }
  private selfDestruct() {
    return selfDestructImpl.call(this);
  }
  private pickBindTarget(maxDist: number): MobEntity | null {
    return pickBindTargetImpl.call(this, maxDist);
  }
  private activateWhistle() {
    return activateWhistleImpl.call(this);
  }
  public resetAllCooldowns() {
    return resetAllCooldownsImpl.call(this);
  }
  private clearTemporaryBuffs() {
    return clearTemporaryBuffsImpl.call(this);
  }
  private updateSkillStatus(dt: number) {
    return updateSkillStatusImpl.call(this, dt);
  }
  private fireCadicOrb() {
    return fireCadicOrbImpl.call(this);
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
    return startKameBeamImpl.call(this, ramp, color, kiCost, mult, rangeUnits, halfH, chargeDur, fireDur, aimDir, opts);
  }
  private getNearestMob(maxDist: number): MobEntity | null {
    if (this.targetedMobId) {
      const sel = this.mobs.find((m) => m.id === this.targetedMobId && m.hp > 0);
      if (sel && Math.hypot(sel.x - this.playerX, sel.z - this.playerZ) <= maxDist) {
        return sel;
      }
    }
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

    // Tự khóa mục tiêu gần nhất khi bật Tùy chọn -> Tự chọn mục tiêu gần nhất
    let aim = aimDir;
    if (!aim && this.state.settings.autoTarget) {
      const currentTarget = this.targetedMobId ? this.mobs.find((m) => m.id === this.targetedMobId && m.hp > 0) : null;
      const locked = currentTarget && Math.hypot(currentTarget.x - this.playerX, currentTarget.z - this.playerZ) <= 7.2
        ? currentTarget
        : this.getNearestMob(7.2);
      if (locked) {
        this.targetedMobId = locked.id;
        const dx = locked.x - this.playerX;
        const dz = locked.z - this.playerZ;
        const len = Math.hypot(dx, dz) || 1;
        aim = { dx: dx / len, dz: dz / len };
      }
    }
    aim = aim ?? this.computeAimDir();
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

  /** Suy ra bậc cảnh giới (1..12) của quái dựa trên loại quái & hành tinh hiện tại */
  private getMobPowerTier(mob: MobEntity): number {
    // Quái Custom Zone mang sẵn bậc sức mạnh từ layout (đúng bậc khu vực)
    if (typeof mob.powerTier === 'number') return Math.max(1, Math.min(12, Math.round(mob.powerTier)));
    if (mob.id.startsWith('mob_kame_')) return 1;
    const themeBase =
      this.currentTheme === 'mountain' ? 9 :
      this.currentTheme === 'desert' ? 7 :
      this.currentTheme === 'namek' ? 5 :
      this.currentTheme === 'kame' ? 1 : 2;
    if (mob.isBoss) return Math.min(12, themeBase + 2);
    return Math.min(12, themeBase + (mob.maxHp >= 900 ? 1 : 0));
  }

  /** Tạo chữ bay +SM / +TN nổi bật trên màn hình cho người chơi & đệ tử */
  private spawnPowerGainPopup(
    wx: number,
    wz: number,
    sm: number,
    tn: number,
    isDisciple: boolean,
    isKill: boolean
  ): void {
    if (sm > 0) {
      this.spawnDamage(
        wx - 0.35,
        wz - (isDisciple ? 1.15 : 1.45),
        `+${formatPowerGainCompact(sm)} SM`,
        isDisciple ? '#38bdf8' : '#fde047',
        isKill,
        'sm'
      );
    }
    if (tn > 0) {
      this.spawnDamage(
        wx + 0.45,
        wz - (isDisciple ? 0.85 : 1.15),
        `+${formatPowerGainCompact(tn)} TN`,
        isDisciple ? '#6ee7b7' : '#4ade80',
        isKill,
        'tn'
      );
    }
  }

  private damageMob(
    mob: MobEntity,
    dmg: number,
    isCrit: boolean,
    color: string,
    attacker: 'player' | 'disciple' = 'player'
  ) {
    if (mob.hp <= 0) return;
    // Trang bị NRO + Truyền Thụ Võ Đạo (Melee Keystone tắt Crit -> ST chuẩn, Execute <30% HP, Boss ST, Hút máu/Ki)
    const mbHit = this.getMentorBonuses();
    if (attacker === 'player') {
      const gearHit = this.getGearBonus();
      if (mbHit.keystones.disableCrit) {
        isCrit = false;
        const totalCrit = Math.max(0, 22 + gearHit.critPct + mbHit.critPct);
        const trueBonusPct = totalCrit * mbHit.keystones.critToTrueDmgPctPerCrit;
        dmg = Math.round(dmg * (1 + trueBonusPct / 100));
      } else if (isCrit && (gearHit.critDmgPct + mbHit.critDmgPct) > 0) {
        dmg = Math.round(dmg * (1 + (gearHit.critDmgPct + mbHit.critDmgPct) / 100));
      }
      if (mbHit.executeDmgPct > 0 && mob.maxHp > 0 && mob.hp / mob.maxHp < 0.3) {
        dmg = Math.round(dmg * (1 + mbHit.executeDmgPct / 100));
      }
      if (mbHit.bossDmgPct > 0 && mob.isBoss) {
        dmg = Math.round(dmg * (1 + mbHit.bossDmgPct / 100));
      }
      const totalKiSteal = gearHit.kiStealPct + mbHit.kiStealPct;
      if (totalKiSteal > 0 && dmg > 0 && !this.playerDead) {
        this.state.ki = Math.min(this.state.maxKi, this.state.ki + Math.max(1, Math.round((dmg * totalKiSteal) / 100)));
      }
      if (mbHit.lifeStealPct > 0 && dmg > 0 && !this.playerDead) {
        const heal = Math.max(1, Math.round(((dmg * mbHit.lifeStealPct) / 100) * (1 + mbHit.healReceivePct / 100)));
        this.state.hp = Math.min(this.state.maxHp, this.state.hp + heal);
      }
    } else if (attacker === 'disciple' && mbHit.discipleLifeStealPct > 0 && dmg > 0) {
      this.state.discipleHp = Math.min(
        this.state.discipleMaxHp,
        this.state.discipleHp + Math.max(1, Math.round((dmg * mbHit.discipleLifeStealPct) / 100))
      );
    }
    const actualDmg = Math.min(mob.hp, Math.max(0, dmg));
    mob.hp = Math.max(0, mob.hp - dmg);
    mob.hitFlash = 0.22;
    if (attacker === 'player' && actualDmg > 0) {
      const hitSkillId = this.lastCombatSkillId ?? this.getSkillForSlot(0)?.id;
      if (hitSkillId && getSkillProgressionMeta(hitSkillId).hitRequired) {
        this.grantSkillMastery(hitSkillId);
      }
    }
    // Nội tại Super Buu khi hợp thể: hút 5% HP theo sát thương chiêu thức
    if (attacker === 'player') {
      const fusionPerk = this.getFusionPerk();
      if (fusionPerk && fusionPerk.lifestealPct > 0 && dmg > 0 && !this.playerDead) {
        this.state.hp = Math.min(this.state.maxHp, this.state.hp + Math.max(1, Math.round((dmg * fusionPerk.lifestealPct) / 100)));
      }
    }
    const srcX = attacker === 'disciple' ? this.discipleX : this.playerX;
    const srcZ = attacker === 'disciple' ? this.discipleZ : this.playerZ;
    // Khiêu khích quái passive đuổi đánh khi bị đánh trúng trước
    mob.provokedTimer = 10;
    // Tự chọn mục tiêu khi người chơi đánh trúng quái mà chưa khóa con nào
    if (attacker === 'player' && !this.targetedMobId && mob.hp > 0) {
      this.targetedMobId = mob.id;
    }
    if (mob.id === this.targetedMobId) {
      this.syncSelectedTarget();
    }
    const kdx = mob.x - srcX;
    const kdz = mob.z - srcZ;
    const kd = Math.hypot(kdx, kdz) || 1;
    const baseKb = (isCrit ? 7.2 : 4.8) * (mob.hp <= 0 ? 1.35 : 1.0);
    const kbPower = mob.isBoss ? baseKb * 0.25 : baseKb;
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
    const isKillNow = mob.hp <= 0;
    if (attacker === 'player') {
      const skId = this.lastCombatSkillId || '';
      const isUltHit =
        skId === 'earth_spirit_bomb' ||
        skId === 'earth_super_kame' ||
        skId === 'self_destruct' ||
        skId === 'frieza_death_ball' ||
        skId === 'frieza_supernova' ||
        skId === 'mafuba' ||
        skId === 'atomic' ||
        skId === 'cadic_barrage';
      const isKiHit = Boolean(skId) && skId !== this.getSkillForSlot(0)?.id;
      if (isCrit) this.sound.critHit();
      if (isKillNow && (mob.isBoss || mob.isElite)) {
        this.triggerHitstop(0.06);
        this.addScreenShake(mob.isBoss ? 8.0 : 6.0);
      } else if (isUltHit) {
        this.triggerHitstop(0.06);
        this.addScreenShake(6.5);
      } else if (isCrit) {
        this.triggerHitstop(0.035);
        this.addScreenShake(3.5);
      } else if (isKiHit) {
        this.addScreenShake(5.5);
      } else {
        this.addScreenShake(1.5);
      }
    }
    this.spawnDamage(mob.x, mob.z - (mob.isBoss ? 1.2 : 0.6), isCrit ? `${dmg}!` : `${dmg}`, isCrit ? '#fb923c' : color, isCrit);

    // Tính +SM / +TN theo từng đòn đánh + kết liễu (Preset Hardcore trong powerGainSystem.ts)
    const isKill = mob.hp <= 0;
    const activeDisciple = this.getActiveDisciple();
    const hasActiveDisciple = Boolean(
      !this.state.fused &&
      this.state.discipleMode !== 'home' &&
      activeDisciple &&
      activeDisciple.unlocked &&
      this.state.discipleHp > 0
    );
    const gainRes = computeHitAndKillPowerGain(
      {
        attacker,
        playerPower: this.state.power,
        disciplePower: this.state.disciplePower,
        hasActiveDisciple,
        mobTier: this.getMobPowerTier(mob),
        isBoss: mob.isBoss,
        damageDealt: actualDmg,
        mobMaxHp: mob.maxHp,
        poolClaimedRatio: mob.gainPoolClaimed ?? 0,
        isKill,
        playerBuffMult: (1 + mbHit.tnsmGainPct / 100) * (mob.isElite ? 3 : 1),
        isIdleAuto: attacker === 'player' && this.state.autoFarm,
      },
      ACTIVE_POWER_GAIN_CONFIG
    );
    mob.gainPoolClaimed = gainRes.nextPoolClaimedRatio;

    if (gainRes.masterPowerGain > 0 || gainRes.masterPotentialGain > 0) {
      this.state.power += gainRes.masterPowerGain;
      this.state.potential = (this.state.potential ?? 0) + gainRes.masterPotentialGain;
      this.syncPowerTier();
      this.spawnPowerGainPopup(
        this.playerX,
        this.playerZ,
        gainRes.masterPowerGain,
        gainRes.masterPotentialGain,
        false,
        isKill
      );
    }
    if (gainRes.disciplePowerGain > 0 || gainRes.disciplePotentialGain > 0) {
      if (gainRes.disciplePowerGain > 0) this.addDisciplePower(gainRes.disciplePowerGain);
      this.state.disciplePotential = (this.state.disciplePotential ?? 0) + gainRes.disciplePotentialGain;
      this.spawnPowerGainPopup(
        this.discipleX,
        this.discipleZ,
        gainRes.disciplePowerGain,
        gainRes.disciplePotentialGain,
        true,
        isKill
      );
    }
    if (
      gainRes.masterPowerGain > 0 ||
      gainRes.masterPotentialGain > 0 ||
      gainRes.disciplePowerGain > 0 ||
      gainRes.disciplePotentialGain > 0
    ) {
      this.onStateChange();
    }
    if (isKill) {
      if (gainRes.carryClamped) {
        this.spawnDamage(mob.x, mob.z - 1.65, 'GIỚI HẠN VƯỢT BẬC', '#fbbf24', false);
      } else if (gainRes.reduced) {
        this.spawnDamage(mob.x, mob.z - 1.5, `Hiệu suất ${Math.round(gainRes.efficiency * 100)}%`, '#94a3b8', false);
      }
    }

    if (isKill) {
      mob.respawnTimer = mob.respawnSec ?? (mob.isBoss ? 14 : 6);
      mob.deathAnimDur = 1.9;
      mob.deathAnimTimer = 1.9;
      mob.attackAnimTimer = 0;
      mob.activeTelegraph = null;
      mob.chargeState = null;
      this.spawnDebrisBurst(mob.x, mob.z, 6, ['#e6c88a', '#cbd5e1'], 'smoke', kdx >= 0 ? 1 : -1);
      const isKameStarter = mob.id.startsWith('mob_kame_') || mob.zoneId === 'kame_island';
      const zeniGain = mob.zeniReward ?? (mob.isBoss ? 120000 : isKameStarter ? 3000 : 12000);
      this.state.zeni += zeniGain;
      this.state.scouterPower += mob.isBoss ? 120 : isKameStarter ? 5 : 18;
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
      // Rơi vật phẩm trên đất theo bảng tỉ lệ cân bằng dropBalance.ts (có phạt lệch bậc + pity Boss + hiệu ứng bung vòng tròn)
      this.spawnGroundDropsForMob(mob);
      this.onStateChange();
    }
  }

  private spawnDamage(
    wx: number,
    wz: number,
    text: string,
    color: string,
    isCrit: boolean,
    kind: 'dmg' | 'sm' | 'tn' = 'dmg'
  ) {
    this.floatingDamages.push({
      id: this.nextDmgId++,
      text,
      color,
      life: kind === 'dmg' ? 0.9 : 1.15,
      isCrit,
      kind,
      wx: wx + (Math.random() - 0.5) * (kind === 'dmg' ? 0.7 : 0.25),
      wz,
      lift: 0,
      x: 0,
      y: 0,
    });
  }

  private triggerHitstop(dur: number) {
    if (this.hitstopCd > 0) return;
    this.hitstopTimer = Math.max(this.hitstopTimer, dur);
    this.hitstopCd = 0.12;
  }

  private addScreenShake(mag: number) {
    if (!this.state.settings.cameraEffects) return;
    this.shakeMag = Math.max(this.shakeMag, mag);
  }

  private stepScreenShake(dt: number) {
    if (this.screenShake > 0) {
      if (this.state.settings.cameraEffects) {
        this.shakeMag = Math.max(this.shakeMag, Math.min(8.5, this.screenShake * 0.72));
      }
      this.screenShake = 0;
    }
    if (this.shakeMag > 0.05) {
      this.shakeTime += dt;
      this.shakeOffX = Math.cos(this.shakeTime * 68) * this.shakeMag;
      this.shakeOffY = Math.sin(this.shakeTime * 83) * this.shakeMag * 0.82;
      this.shakeMag *= Math.exp(-18 * dt);
      if (this.shakeMag < 0.08) {
        this.shakeMag = 0;
        this.shakeOffX = 0;
        this.shakeOffY = 0;
      }
    } else {
      this.shakeOffX = 0;
      this.shakeOffY = 0;
    }
  }

  private worldToScreen(wx: number, wz: number): { x: number; y: number } {
    return {
      x: this.canvas.width / 2 + (wx - this.camX) * this.pxPerUnit + this.shakeOffX,
      y: this.canvas.height / 2 + (wz - this.camZ) * this.pxPerUnit + this.shakeOffY,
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
          // Click trực tiếp vào NPC trên bản đồ để mở Hộp Thoại NPC (trong tầm 7.5m)
          if (!this.playerDead) {
            const rect = this.canvas.getBoundingClientRect();
            const sx = e.clientX - rect.left;
            const sy = e.clientY - rect.top;
            let hitNpc: { id: string; name: string; role: string; x: number; z: number } | null = null;
            let bestNpcPx = 38;
            for (const n of this.getAllInteractiveNpcs()) {
              const np = this.worldToScreen(n.x, n.z);
              const dPx = Math.hypot(np.x - sx, np.y - 34 - sy);
              if (dPx < bestNpcPx && Math.hypot(this.playerX - n.x, this.playerZ - n.z) <= 7.5) {
                bestNpcPx = dPx;
                hitNpc = n;
              }
            }
            if (hitNpc) {
              this.openNpcDialogue(hitNpc.id, hitNpc.name, hitNpc.role);
              return;
            }
          }
          // Click trực tiếp vào vật phẩm rơi trên đất để nhặt ngay (trong tầm 6.8m)
          if (!this.playerDead && this.lootBags.length > 0) {
            const rect = this.canvas.getBoundingClientRect();
            const sx = e.clientX - rect.left;
            const sy = e.clientY - rect.top;
            let hitBag: (typeof this.lootBags)[number] | null = null;
            let bestPx = 28;
            for (const lb of this.lootBags) {
              const lp = this.worldToScreen(lb.x, lb.z);
              const dPx = Math.hypot(lp.x - sx, lp.y - 12 - sy);
              if (dPx < bestPx && Math.hypot(this.playerX - lb.x, this.playerZ - lb.z) <= 6.8) {
                bestPx = dPx;
                hitBag = lb;
              }
            }
            if (hitBag) {
              if (hitBag.items.length === 1) {
                this.takeLootItem(hitBag.id, 0);
              } else {
                this.activeLootBagId = hitBag.id;
                this.sound.click();
                this.onStateChange();
              }
              return;
            }
          }
          // Click chuột trái trực tiếp vào quái/boss trên Canvas để chọn & khóa mục tiêu
          if (!this.playerDead) {
            const rect = this.canvas.getBoundingClientRect();
            const sx = e.clientX - rect.left;
            const sy = e.clientY - rect.top;
            let hitMob: MobEntity | null = null;
            let bestMobPx = Infinity;
            for (const m of this.mobs) {
              if (m.hp <= 0) continue;
              const mp = this.worldToScreen(m.x, m.z);
              const hitR = (m.isBoss ? 68 : m.isElite ? 52 : 42) * Math.max(0.8, this.pxPerUnit / 26);
              const dPx = Math.hypot(mp.x - sx, mp.y - (m.isBoss ? 48 : 28) - sy);
              if (dPx <= hitR && dPx < bestMobPx) {
                bestMobPx = dPx;
                hitMob = m;
              }
            }
            if (hitMob) {
              this.targetedMobId = hitMob.id;
              this.syncSelectedTarget();
              this.sound.click();
              // Nếu quái ở ngoài tầm đánh cận chiến thì chỉ khóa mục tiêu (không đấm gió)
              if (Math.hypot(hitMob.x - this.playerX, hitMob.z - this.playerZ) > 6.2 || this.state.flying) {
                return;
              }
            } else if (this.targetedMobId && this.state.flying) {
              this.clearTarget();
              return;
            }
          }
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
    this.canvas.addEventListener('pointerdown', (e) => {
      if (document.body.classList.contains('login-flow-open')) return;
      if (e.pointerType !== 'touch' || this.state.activePanel || this.playerDead) return;
      const rect = this.canvas.getBoundingClientRect();
      const sx = e.clientX - rect.left;
      const sy = e.clientY - rect.top;
      let hitMob: MobEntity | null = null;
      let bestMobPx = Infinity;
      for (const m of this.mobs) {
        if (m.hp <= 0) continue;
        const mp = this.worldToScreen(m.x, m.z);
        const hitR = (m.isBoss ? 72 : m.isElite ? 58 : 48) * Math.max(0.85, this.pxPerUnit / 26);
        const dPx = Math.hypot(mp.x - sx, mp.y - (m.isBoss ? 48 : 28) - sy);
        if (dPx <= hitR && dPx < bestMobPx) {
          bestMobPx = dPx;
          hitMob = m;
        }
      }
      if (hitMob) {
        this.targetedMobId = hitMob.id;
        this.syncSelectedTarget();
        this.sound.click();
      }
    });
    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    this.canvas.addEventListener('wheel', (e) => {
      this.pxPerUnit = Math.max(12.5, Math.min(34, this.pxPerUnit - e.deltaY * 0.014));
    }, { passive: true });
  }

  private handleResize = () => {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  };

  private handleKeyDown = (e: KeyboardEvent) => {
    if (document.body.classList.contains('login-flow-open')) return;
    if ((window as unknown as { __nroRebindingKey?: boolean }).__nroRebindingKey) return;
    const tag = (e.target as HTMLElement)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const code = e.code;
    if (code === 'Space' && !this.state.activePanel) e.preventDefault();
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
    // Nhấn phím số 1..9, 0 theo đúng bố cục 10 ô thanh chiêu tùy chỉnh (hỗ trợ giữ ngắm cho chiêu định hướng / chọn vùng)
    const digitMap: Record<string, number> = {
      Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4,
      Digit6: 5, Digit7: 6, Digit8: 7, Digit9: 8, Digit0: 9,
    };
    const barIdx = digitMap[code];
    if (typeof barIdx === 'number' && !this.state.activePanel) {
      const assignedId = this.getHotbarEntry(barIdx);
      if (!assignedId) return;
      if (assignedId === 'senzu') {
        this.eatSenzuBean();
        return;
      }
      const internalSlot = this.getInternalSlotForSkillId(assignedId);
      const aimBySlot: Record<number, { slot: number; label: string; color: string; glow: string; range: number; halfWidth: number; mode?: 'line' | 'ground' | 'target'; aoeRadius?: number }> = isNamekRace
        ? {
            1: { slot: 1, label: 'MASENKO', color: '#facc15', glow: 'rgba(250,204,21,0.32)', range: 22, halfWidth: 0.95 },
            7: { slot: 7, label: 'SÔ CÔ LA', color: '#f472b6', glow: 'rgba(244,114,182,0.30)', range: 16, halfWidth: 1.1 },
            10: { slot: 10, label: 'MA PHONG BA', color: '#10b981', glow: 'rgba(16,185,129,0.24)', range: 12, halfWidth: 9.0, mode: 'ground', aoeRadius: 9.0 },
          }
        : this.state.race === 'earth'
        ? {
            1: { slot: 1, label: 'KAMEJOKO', color: '#38bdf8', glow: 'rgba(56,189,248,0.32)', range: 20, halfWidth: 0.95 },
            4: { slot: 4, label: 'QUẢ CẦU KÊNH KHI', color: '#38bdf8', glow: 'rgba(56,189,248,0.28)', range: 18, halfWidth: 8.0, mode: 'ground', aoeRadius: 8.0 },
            6: { slot: 6, label: 'DỊCH CHUYỂN TỨC THỜI', color: '#38bdf8', glow: 'rgba(56,189,248,0.28)', range: 18, halfWidth: 1.5, mode: 'target' },
            7: { slot: 7, label: 'THÔI MIÊN', color: '#c084fc', glow: 'rgba(192,132,252,0.30)', range: 16, halfWidth: 1.1 },
            8: { slot: 8, label: 'SUPER KAMEJOKO', color: '#7dd3fc', glow: 'rgba(125,211,252,0.34)', range: 26, halfWidth: 1.6 },
          }
        : this.state.race === 'frieza'
        ? {
            1: { slot: 1, label: 'DEATH BEAM', color: '#d946ef', glow: 'rgba(217,70,239,0.34)', range: 24, halfWidth: 0.6 },
            2: { slot: 2, label: 'ĐĨA TỬ THẦN', color: '#c084fc', glow: 'rgba(192,132,252,0.32)', range: 28, halfWidth: 1.0 },
            4: { slot: 4, label: 'DEATH BALL', color: '#a855f7', glow: 'rgba(168,85,247,0.30)', range: 16, halfWidth: 7.5, mode: 'ground', aoeRadius: 7.5 },
            6: { slot: 6, label: 'NIỆM LỰC BÓP NGHẸT', color: '#e879f9', glow: 'rgba(232,121,249,0.30)', range: 18, halfWidth: 1.5, mode: 'target' },
            7: { slot: 7, label: 'NOVA STRIKE', color: '#f472b6', glow: 'rgba(244,114,182,0.32)', range: 14, halfWidth: 1.8 },
            8: { slot: 8, label: 'SUPERNOVA', color: '#fb7185', glow: 'rgba(251,113,133,0.32)', range: 18, halfWidth: 10.0, mode: 'ground', aoeRadius: 10.0 },
          }
        : {
            0: { slot: 0, label: 'ĐẤM GALICK', color: '#f97316', glow: 'rgba(249,115,22,0.28)', range: 7, halfWidth: 0.9 },
            1: { slot: 1, label: 'ATOMIC', color: '#c084fc', glow: 'rgba(192,132,252,0.32)', range: 22, halfWidth: 0.95 },
            6: { slot: 6, label: 'TRÓI', color: '#facc15', glow: 'rgba(250,204,21,0.30)', range: 16, halfWidth: 1.1 },
            8: { slot: 8, label: 'CADIC LIÊN HOÀN', color: '#f59e0b', glow: 'rgba(245,158,11,0.30)', range: 20, halfWidth: 1.45 },
          };
      const aimDef = aimBySlot[internalSlot];
      if (aimDef && !this.activeBeam) {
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
      this.triggerHotbarSlot(barIdx);
      return;
    }

    const kb = this.state.settings.keybinds;
    if (matchesKeybind(code, kb.dash)) this.triggerDash();
    if (matchesKeybind(code, kb.attack) && !this.state.activePanel) this.meleeAttack();
    if (matchesKeybind(code, kb.fly) && !this.state.activePanel) this.toggleFly();
    if (matchesKeybind(code, kb.nimbus) && !this.state.activePanel) this.toggleNimbus();
    if (matchesKeybind(code, kb.interact) && !this.state.activePanel) this.interactNearestNpc();
    if (code === 'KeyZ' && !this.state.activePanel) this.activateTransformForm('kaioken');
    if (code === 'KeyC' && !this.state.activePanel) this.activateTransformForm('ssj');
    if (code === 'KeyV' && !this.state.activePanel) this.activateTransformForm('ssg');
    if (code === 'KeyB' && !this.state.activePanel) this.activateTransformForm('ui');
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
    if (this.hitstopCd > 0) this.hitstopCd = Math.max(0, this.hitstopCd - dt);
    if (this.hitstopTimer > 0) {
      this.hitstopTimer = Math.max(0, this.hitstopTimer - dt);
      this.stepScreenShake(dt);
      this.render();
      this.pushHudProjections(0);
      return;
    }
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
      const lb = this.lootBags[i];
      lb.life -= dt;
      if (lb.life <= 0) {
        if (this.activeLootBagId === lb.id) this.activeLootBagId = null;
        this.lootBags.splice(i, 1);
        continue;
      }
      // Cập nhật quỹ đạo bung nảy vòng cung khi vật phẩm vừa rơi ra
      if (typeof lb.spawnAge === 'number' && typeof lb.bounceDur === 'number' && lb.spawnAge < lb.bounceDur) {
        lb.spawnAge = Math.min(lb.bounceDur, lb.spawnAge + dt);
        const t = Math.max(0, Math.min(1, lb.spawnAge / Math.max(0.05, lb.bounceDur)));
        const ease = 1 - Math.pow(1 - t, 2);
        if (typeof lb.startX === 'number' && typeof lb.targetX === 'number') {
          lb.x = lb.startX + (lb.targetX - lb.startX) * ease;
        }
        if (typeof lb.startZ === 'number' && typeof lb.targetZ === 'number') {
          lb.z = lb.startZ + (lb.targetZ - lb.startZ) * ease;
        }
        continue;
      }
      // Đi lại gần hoặc bật AutoFarm: tự hút & nhặt thẳng món đơn vào túi đồ chuẩn NRO
      if (!this.playerDead && lb.items.length === 1) {
        const dx = this.playerX - lb.x;
        const dz = this.playerZ - lb.z;
        const dist = Math.hypot(dx, dz);
        const allowAuto = this.shouldAutoLootEntry(lb.items[0]);
        if (this.state.autoFarm && allowAuto && dist > 1.35 && dist <= 5.6) {
          const pullSpd = 9.5;
          lb.x += (dx / dist) * pullSpd * dt;
          lb.z += (dz / dist) * pullSpd * dt;
        }
        if (dist <= 1.55 && (!this.state.autoFarm || allowAuto)) {
          this.takeLootItem(lb.id, 0);
        }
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

    this.stepScreenShake(dt);
    this.camX += (this.playerX - this.camX) * 0.14;
    this.camZ += (this.playerZ - 2.2 - this.camZ) * 0.14;

    this.render();
    this.pushHudProjections(dt);
  };

  private respawnPlayer(inPlace = false) {
    this.playerDead = false;
    this.deathTimer = 0;
    this.playerHurtTimer = 0;
    if (!inPlace) {
      if (this.activeCustomZoneId) {
        // Thế Giới Mở: hồi sinh tại Đảo Kame (trước Nhà Quy Lão)
        this.syncEarthZone('kame_island', false);
        this.playerX = 0;
        this.playerZ = 4.5;
        this.discipleX = -2.2;
        this.discipleZ = 5.5;
        this.camX = 0;
        this.camZ = 2.3;
        this.state.zoneId = 'kame_island';
      } else {
        this.playerX = 0.8;
        this.playerZ = 56.2;
      }
    }
    this.state.flying = false;
    this.ridingNimbus = false;
    // Hoàn nguyên buff tạm thời & tính lại đầy đủ chỉ số đồ đang mặc + bậc cảnh giới trước khi hồi đầy HP/KI
    this.clearTemporaryBuffs();
    this.ensureEquippedAndTierVitals(true);
    this.sound.pickup();
    this.hitBursts.push({ x: this.playerX, z: this.playerZ, life: 0.45, maxLife: 0.45, ramp: KI_RAMPS.auraGold, seed: Math.random() * 100 });
    this.onNotify(
      inPlace
        ? `💎 Đã tự động hồi sinh tại chỗ (-${AUTO_REVIVE_DIAMOND_COST} Kim Cương)!`
        : 'Đã hồi sinh tại Bờ Biển Đảo Kame (Nhà Quy Lão)!',
      'Hệ thống'
    );
    this.onStateChange();
  }

  private pickAutoFarmTarget(radiusWorld: number): MobEntity | null {
    const prioritize = this.autoSettings.prioritizeEliteBoss;
    let best: MobEntity | null = null;
    let bestScore = Infinity;
    for (const m of this.mobs) {
      if (m.hp <= 0) continue;
      const d = Math.hypot(m.x - this.playerX, m.z - this.playerZ);
      if (d > radiusWorld) continue;
      const tierPenalty = prioritize ? (m.isBoss ? 0 : m.maxHp >= 900 ? 1000 : 2000) : 0;
      const score = tierPenalty + d;
      if (score < bestScore) {
        bestScore = score;
        best = m;
      }
    }
    return best;
  }

  private getSlotIndexForSkill(skIndex: number, hotkey?: string): number {
    if (hotkey === 'Y') return 10;
    if (hotkey && /^[1-9]$/.test(hotkey)) return Number(hotkey) - 1;
    if (hotkey === '0') return 9;
    return skIndex;
  }

  private tryCastAutoSkill(target: MobEntity, dx: number, dz: number, d: number): boolean {
    const aimDir = { dx: dx / Math.max(0.01, d), dz: dz / Math.max(0.01, d) };
    const targetPos = { x: target.x, z: target.z };
    const candidates: { slot: number; priority: number }[] = [];
    for (let i = 0; i < this.state.skills.length; i++) {
      const sk = this.state.skills[i];
      if (!sk || !this.isSkillUsable(sk) || !isSkillUnlockedByPower(sk.id, this.state.power)) continue;
      if (!this.isAutoSkillEnabled(sk.id)) continue;
      const slot = this.getSlotIndexForSkill(i, sk.hotkey);
      if (slot === 9 || slot < 0 || slot > 10) continue;
      if (slot === 0) continue; // Slot 0 là đòn đánh thường fallback
      const eff = getSkillEffectiveStats(sk.id, sk.level ?? 1, sk.masteryExp ?? 0, sk.kiCost, sk.cooldown);
      if (this.state.ki < eff.kiCost) continue;
      const cd = this.getSkillCooldown(slot);
      if (cd.rem > 0.05) continue;
      // Ưu tiên chiêu sát thương/AoE/Ki trước, buff/biến hình sau
      const prio =
        sk.category === 'ki' ? 30 + (sk.powerMult ?? 1) * 10 :
        sk.category === 'melee' ? 20 + (sk.powerMult ?? 1) * 10 :
        sk.category === 'transform' ? 15 : 10;
      candidates.push({ slot, priority: prio });
    }
    if (candidates.length === 0) return false;
    candidates.sort((a, b) => b.priority - a.priority);
    const chosen = candidates[0];
    this.targetedMobId = target.id;
    this.moveDirX = aimDir.dx;
    this.moveDirZ = aimDir.dz;
    this.facingDir = getDir8FromVector(aimDir.dx, aimDir.dz);
    this.triggerSkill(chosen.slot, aimDir, targetPos);
    return true;
  }

  private updatePlayer(dt: number) {
    const startX = this.playerX;
    const startZ = this.playerZ;
    if (this.attackCd > 0) this.attackCd -= dt;
    if (this.meleeSlashTimer > 0) this.meleeSlashTimer -= dt;
    if (this.autoFarmAttackCd > 0) this.autoFarmAttackCd -= dt;
    if (this.autoConsumableCd > 0) this.autoConsumableCd = Math.max(0, this.autoConsumableCd - dt);
    if (this.playerHurtTimer > 0) this.playerHurtTimer = Math.max(0, this.playerHurtTimer - dt);

    if (this.playerDead) {
      this.deathTimer += dt;
      this.dashTimer = 0;
      this.playerMoving = false;
      this.autoChargingKi = false;
      this.knockbackVx = 0;
      this.knockbackVz = 0;
      this.state.guarding = false;
      this.state.charging = false;
      if (this.state.autoFarm && this.autoSettings.autoReviveDiamond && this.deathTimer >= 0.8) {
        if (this.state.diamonds >= AUTO_REVIVE_DIAMOND_COST) {
          this.state.diamonds -= AUTO_REVIVE_DIAMOND_COST;
          this.respawnPlayer(true);
        } else {
          this.onNotify(
            `⚠️ Không đủ ${AUTO_REVIVE_DIAMOND_COST} Kim Cương để hồi sinh tại chỗ — tự động về Đảo Kame!`,
            'Hệ thống'
          );
          this.respawnPlayer(false);
        }
        return;
      }
      if (this.deathTimer >= 4.0) this.respawnPlayer(false);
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

    const kbHold = this.state.settings.keybinds;
    const isBoundHeld = (bound?: string) => {
      if (!bound) return false;
      for (const k of this.keys) if (matchesKeybind(k, bound)) return true;
      return false;
    };
    const guarding = isBoundHeld(kbHold.guard) && !this.state.activePanel;
    const manualCharging = isBoundHeld(kbHold.charge) && !this.state.activePanel && !this.state.flying;
    const transformingNow = Boolean(this.transformSeq && !this.transformSeq.applied);
    const castingBeam = Boolean(this.activeBeam) || transformingNow;
    this.state.guarding = guarding && !castingBeam;
    this.state.charging = manualCharging && !guarding && !castingBeam && this.state.ki < this.state.maxKi;
    if (this.state.charging) {
      this.state.ki = Math.min(this.state.maxKi, this.state.ki + this.state.maxKi * 0.22 * dt);
    }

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
    if (!document.body.classList.contains('login-flow-open') && !this.state.activePanel && !castingBeam && this.regenTimer <= 0) {
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) iz -= 1;
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) iz += 1;
      if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) ix -= 1;
      if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) ix += 1;
      if (Math.abs(this.virtualMoveX) > 0.01 || Math.abs(this.virtualMoveZ) > 0.01) {
        ix += this.virtualMoveX;
        iz += this.virtualMoveZ;
      }
    }

    // Tự động hồi HP / KI & gồng Ki khi bật AutoFarm theo Cài đặt Auto
    if (this.state.autoFarm && !this.playerDead) {
      const hpPct = (this.state.hp / Math.max(1, this.state.maxHp)) * 100;
      const kiPct = (this.state.ki / Math.max(1, this.state.maxKi)) * 100;
      if (this.autoConsumableCd <= 0 && this.autoSettings.hpRecoverPct > 0 && hpPct < this.autoSettings.hpRecoverPct) {
        const hpIdx = this.state.bag.findIndex((b) => b.id === 'hp_pot' && b.count > 0);
        if (hpIdx >= 0) {
          this.useConsumableBagItem(hpIdx);
          this.autoConsumableCd = 1.25;
        } else if (hpPct < 25) {
          const szIdx = this.state.bag.findIndex((b) => b.id === 'senzu' && b.count > 0);
          if (szIdx >= 0) {
            this.useConsumableBagItem(szIdx);
            this.autoConsumableCd = 1.5;
          }
        }
      }
      if (this.autoSettings.kiRecoverPct > 0 && kiPct < this.autoSettings.kiRecoverPct) {
        const kiIdx = this.autoConsumableCd <= 0 ? this.state.bag.findIndex((b) => b.id === 'ki_pot' && b.count > 0) : -1;
        if (kiIdx >= 0) {
          this.useConsumableBagItem(kiIdx);
          this.autoConsumableCd = 1.25;
          this.autoChargingKi = false;
        } else if (this.autoSettings.autoChargeKi && !castingBeam && this.regenTimer <= 0) {
          this.autoChargingKi = true;
        }
      }
      if (this.autoChargingKi) {
        const stopAt = Math.min(92, Math.max(this.autoSettings.kiRecoverPct + 35, 75));
        if (ix !== 0 || iz !== 0 || castingBeam || kiPct >= stopAt) {
          this.autoChargingKi = false;
        } else {
          this.state.charging = true;
          this.state.ki = Math.min(this.state.maxKi, this.state.ki + this.state.maxKi * 0.24 * dt);
        }
      }
    } else {
      this.autoChargingKi = false;
    }

    if (this.state.autoFarm && ix === 0 && iz === 0 && !castingBeam && this.regenTimer <= 0 && !this.autoChargingKi) {
      const rangeWorld = Math.max(7.5, this.autoSettings.rangePx / 26);
      this.state.autoFarmRadius = Math.round(rangeWorld * 10) / 10;
      const target = this.pickAutoFarmTarget(rangeWorld);
      if (target) {
        const dx = target.x - this.playerX;
        const dz = target.z - this.playerZ;
        const d = Math.hypot(dx, dz);
        if (d > 4.2) {
          ix = dx / d;
          iz = dz / d;
        } else if (this.autoFarmAttackCd <= 0) {
          const castOk = this.tryCastAutoSkill(target, dx, dz, d);
          if (!castOk) this.meleeAttack();
          this.autoFarmAttackCd = castOk ? 0.65 : 0.5;
        }
      }
    }

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      this.playerX += this.dashDx * 26 * dt;
      this.playerZ += this.dashDz * 26 * dt;
    } else {
      if (this.dashCharges < this.dashMaxCharges) {
        this.dashCharges = Math.min(this.dashMaxCharges, this.dashCharges + dt / this.dashRechargeSec);
      }
    }
    this.playerMoving = this.dashTimer > 0 || ix !== 0 || iz !== 0;
    if (this.dashTimer <= 0 && (ix !== 0 || iz !== 0)) {
      const len = Math.hypot(ix, iz);
      this.moveDirX = ix / len;
      this.moveDirZ = iz / len;
      const formSpeedMult = this.transformForm !== 'none' ? TRANSFORM_DEFS[this.transformForm].speedMult : 1.0;
      const isBoosting = !this.state.activePanel && !this.fishingState && isBoundHeld(kbHold.boost || 'Space');
      const boostMult = isBoosting ? (this.state.flying ? 1.65 : 1.55) : 1.0;
      const spd = (this.ridingNimbus ? 17.8 : this.state.flying ? 14.5 : 9.8) * formSpeedMult * this.getFriezaGoldenSpeedMult() * boostMult;
      this.playerX += this.moveDirX * spd * dt;
      this.playerZ += this.moveDirZ * spd * dt;
      this.playerYaw = Math.atan2(this.moveDirX, this.moveDirZ);
      this.facingDir = getDir8FromVector(this.moveDirX, this.moveDirZ);
      if (isBoosting) {
        this.boostTrailTimer -= dt;
        if (this.boostTrailTimer <= 0) {
          this.boostTrailTimer = 0.06;
          this.debris.push({
            x: this.playerX - this.moveDirX * 0.55 + (Math.random() - 0.5) * 0.45,
            z: this.playerZ - this.moveDirZ * 0.35 + (Math.random() - 0.5) * 0.3,
            y: this.state.flying ? 1.2 + Math.random() * 0.4 : 0.25 + Math.random() * 0.25,
            vx: -this.moveDirX * (this.state.flying ? 3.2 : 2.1),
            vz: -this.moveDirZ * (this.state.flying ? 2.4 : 1.5),
            vy: this.state.flying ? (Math.random() - 0.5) * 0.5 : 0.7 + Math.random() * 0.5,
            size: this.state.flying ? 4.2 : 3.4,
            color: this.state.flying ? (Math.random() < 0.5 ? '#7dd3fc' : '#e0f2fe') : (Math.random() < 0.5 ? '#fef08a' : '#e2e8f0'),
            life: 0.26,
            maxLife: 0.26,
            kind: 'smoke',
          });
        }
      }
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

    if (this.aimingSkill && this.aimingSkill.code !== 'MobileAim') {
      const dir = this.computeAimDir();
      this.aimingSkill.dx = dir.dx;
      this.aimingSkill.dz = dir.dz;
      this.moveDirX = dir.dx;
      this.moveDirZ = dir.dz;
      this.facingDir = getDir8FromVector(dir.dx, dir.dz);
    }

    const customLayout = this.getActiveCustomLayout();
    if (customLayout) {
      // Thế Giới Mở Trái Đất: một hệ toạ độ duy nhất, đi bộ kẹt mượt ở bờ biển, bay tự do qua đại dương
      if (!this.state.flying) {
        const walked = clampEarthWalkPosition(startX, startZ, this.playerX, this.playerZ);
        this.playerX = walked.x;
        this.playerZ = walked.z;
        const solved = resolveEarthWorldCollisions(this.playerX, this.playerZ, 0.65);
        this.playerX = solved.x;
        this.playerZ = solved.z;
        const re = clampEarthWalkPosition(startX, startZ, this.playerX, this.playerZ);
        this.playerX = re.x;
        this.playerZ = re.z;
      } else {
        this.playerX = Math.max(-250, Math.min(345, this.playerX));
        this.playerZ = Math.max(-375, Math.min(100, this.playerZ));
      }
      // Vào khu khác khi đi bộ / bay tới: chỉ đồng bộ khu, không tải lại cảnh
      if (!this.playerDead) {
        const zid = getEarthZoneAt(this.playerX, this.playerZ);
        if (zid !== this.activeCustomZoneId) this.syncEarthZone(zid, true);
      }
    } else {
      // Skip ground obstacle collisions while flying so Goku & Cân Đẩu Vân soar freely over props!
      if (!this.state.flying) this.resolvePlayerCollisions();
      this.playerX = Math.max(-32, Math.min(32, this.playerX));
      const minZ = Math.abs(this.playerX) < 1.35 ? -2.3 : -1.7;
      // Seamless Open World South Coast: walk right up to the shoreline (z=63.2), or fly out over the ocean (z=74)!
      const shoreZ = 63.2 + Math.sin(this.playerX * 0.22) * 1.15;
      const maxZ = this.state.flying ? 74 : shoreZ;
      this.playerZ = Math.max(minZ, Math.min(maxZ, this.playerZ));
    }

    // Đồng hồ banner khu vực (dùng chung cho cả Thế Giới Mở lẫn cảnh quan gốc)
    if (this.zoneBanner) {
      this.zoneBanner.timer += dt;
      if (this.zoneBanner.timer >= this.zoneBanner.dur) this.zoneBanner = null;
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
    // Đệ tử đang bị hạ gục: nằm xuống, không hành động, đếm ngược hồi sức
    if (!this.state.fused && this.state.discipleMode !== 'home' && d && d.unlocked && this.state.discipleMaxHp > 0 && this.state.discipleHp <= 0) {
      this.discipleMoving = false;
      if (this.discipleDownTimer <= 0) this.discipleDownTimer = 5;
      this.discipleDownTimer = Math.max(0, this.discipleDownTimer - dt);
      if (this.discipleDownTimer <= 0) {
        this.state.discipleHp = Math.max(1, Math.round(this.state.discipleMaxHp * 0.35));
        this.spawnDamage(this.discipleX, this.discipleZ - 1.4, 'ĐỆ TỬ HỒI SỨC!', '#4ade80', true);
        this.onNotify(`${d.name} đã tỉnh lại và tiếp tục chiến đấu!`, 'Hệ thống');
        this.onStateChange();
      }
      return;
    }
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
          this.damageMob(target, dmg, isCrit, isCrit ? '#fde047' : sk0?.color || '#fbbf24', 'disciple');
          target.aggroDisciple = 4;
          if (isCrit) this.spawnDamage(this.discipleX, this.discipleZ - 1.3, 'CHÍ MẠNG!', '#fde047', true);
        }
      }
    }
    // Hồi thể lực & KI khi không tung đòn (hồi nhanh hơn chút khi đang đói để không đứng đơ lâu)
    if (this.discipleAttackCd < 2.2) {
      const staminaRegen = hungry ? 3.5 : 2.0;
      d.stamina = Math.min(d.maxStamina, d.stamina + staminaRegen * dt);
    }
    this.state.discipleKi = Math.min(this.state.discipleMaxKi, this.state.discipleKi + 2.2 * dt);
    this.state.discipleStamina = d.stamina;
    this.state.discipleHungry = d.stamina / Math.max(1, d.maxStamina) < 0.15;

    // Nếu sư phụ bay/dịch chuyển quá xa, tự kéo đệ tử lại sát bên sư phụ
    if (Math.hypot(this.playerX - this.discipleX, this.playerZ - this.discipleZ) > 26) {
      this.discipleX = this.playerX - 2.2;
      this.discipleZ = this.playerZ + 1.0;
    }

    const prevDx = this.discipleX;
    const prevDz = this.discipleZ;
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

    // Va chạm vật thể & bờ biển giống sư phụ khi không bay
    if (!this.state.flying && this.getActiveCustomLayout()) {
      const walked = clampEarthWalkPosition(prevDx, prevDz, this.discipleX, this.discipleZ);
      const solved = resolveEarthWorldCollisions(walked.x, walked.z, 0.58);
      const clamped = clampEarthWalkPosition(prevDx, prevDz, solved.x, solved.z);
      this.discipleX = clamped.x;
      this.discipleZ = clamped.z;
    }
  }

  /** Kiểm tra tọa độ (x, z) có nằm trong vùng an toàn quanh NPC đứng hay không */
  private getNpcSafeZones(): { x: number; z: number; r: number }[] {
    const zones: { x: number; z: number; r: number }[] = [];
    if (this.activeCustomZoneId) {
      for (const zid in EARTH_ZONE_LAYOUTS) {
        const lz = EARTH_ZONE_LAYOUTS[zid];
        for (const npc of lz.npcs) {
          zones.push({ x: npc.x, z: npc.z, r: 6.0 });
        }
      }
    } else {
      zones.push({ x: this.roshiPos.x, z: this.roshiPos.z, r: 6.5 });
    }
    return zones;
  }

  private updateMobs(dt: number) {
    const velLerp = 1 - Math.exp(-10 * dt);
    const kbDecay = Math.exp(-10.5 * dt);
    const dDef = this.getActiveDisciple();
    const playerFlying = this.state.flying || this.flyLandTimer > 0;
    const npcSafeZones = this.getNpcSafeZones();
    const inNpcSafe = (x: number, z: number, extra = 0) => {
      for (let i = 0; i < npcSafeZones.length; i++) {
        const sz = npcSafeZones[i];
        const rr = sz.r + extra;
        const dx = x - sz.x;
        const dz = z - sz.z;
        if (dx * dx + dz * dz <= rr * rr) return true;
      }
      return false;
    };
    const playerTargetable = !this.playerDead && !playerFlying && !inNpcSafe(this.playerX, this.playerZ);
    let discipleActive =
      !this.state.fused &&
      this.state.discipleMode !== 'home' &&
      !!dDef &&
      !!dDef.unlocked &&
      this.state.discipleMaxHp > 0 &&
      this.state.discipleHp > 0 &&
      !playerFlying &&
      !inNpcSafe(this.discipleX, this.discipleZ);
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
          const { becameElite } = respawnBestiaryMob(m);
          if (becameElite) {
            this.spawnDamage(m.x, m.z - 1.5, '★ SIÊU QUÁI XUẤT HIỆN!', '#facc15', true);
          }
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

      if (m.aggroDisciple && m.aggroDisciple > 0) m.aggroDisciple = Math.max(0, m.aggroDisciple - dt);

      // Chọn mục tiêu: sư phụ hoặc đệ tử (bỏ qua nếu đang bay hoặc đứng trong vùng an toàn quanh NPC)
      const pdx = this.playerX - m.x;
      const pdz = this.playerZ - m.z;
      const pd = playerTargetable ? Math.hypot(pdx, pdz) : Infinity;
      const ddx = this.discipleX - m.x;
      const ddz = this.discipleZ - m.z;
      const dd = discipleActive ? Math.hypot(ddx, ddz) : Infinity;
      const onDisciple = discipleActive && ((m.aggroDisciple ?? 0) > 0 ? dd < 16 : dd < pd - 0.35);
      const dx = onDisciple ? ddx : pdx;
      const dz = onDisciple ? ddz : pdz;
      const d = onDisciple ? dd : pd;
      const hasTarget = Number.isFinite(d);
      const tgtX = onDisciple ? this.discipleX : this.playerX;
      const tgtZ = onDisciple ? this.discipleZ : this.playerZ;

      const applyIncomingHitToCurrentTarget = (rawDmg: number, label?: string, color = '#ef4444') => {
        if (onDisciple) {
          const dmg = Math.max(1, Math.round(rawDmg * 0.8));
          this.state.discipleHp = Math.max(0, this.state.discipleHp - dmg);
          this.spawnDamage(this.discipleX, this.discipleZ, label ? `${label} -${dmg}` : `-${dmg}`, '#fb923c', Boolean(label));
          if (this.state.discipleHp <= 0) {
            discipleActive = false;
            this.discipleDownTimer = 8;
            this.spawnDamage(this.discipleX, this.discipleZ - 1.4, 'ĐỆ TỬ HẠ GỤC!', '#f87171', true);
            this.onNotify(`💀 ${dDef?.name || 'Đệ tử'} đã bị hạ gục! Sẽ tự hồi sức sau 8 giây.`, 'Hệ thống');
            this.onStateChange();
          }
          return;
        }
        if (this.playerDead || playerFlying) return;
        const gearDef = this.getGearBonus();
        const mbDef = this.getMentorBonuses();
        const totalDodge = mbDef.keystones.disableDodge ? 0 : Math.min(65, gearDef.dodgePct + mbDef.dodgePct);
        if (totalDodge > 0 && Math.random() * 100 < totalDodge) {
          this.spawnDamage(this.playerX, this.playerZ, 'NÉ ĐÒN!', '#4ade80', false);
          return;
        }
        if (this.energyShieldTimer > 0) {
          this.spawnDamage(this.playerX, this.playerZ, 'MIỄN NHIỄM!', '#38bdf8', false);
          return;
        }
        const guardMult = this.state.guarding ? 0.35 : 1;
        const reducePct = Math.min(85, gearDef.drPct + mbDef.drPct + (m.isBoss ? mbDef.bossDrPct : 0));
        const finalDmg = Math.max(1, Math.round(rawDmg * guardMult * (1 - reducePct / 100)));
        this.state.hp = Math.max(0, this.state.hp - finalDmg);
        this.playerHurtTimer = 0.28;
        if (this.state.settings.cameraEffects) this.screenShake = Math.max(this.screenShake, m.isBoss ? 7 : 3.5);
        this.spawnDamage(this.playerX, this.playerZ - 0.8, label ? `${label} -${finalDmg}` : `-${finalDmg}`, color, Boolean(label));
        if (this.state.hp <= 0) {
          this.playerDead = true;
          this.deathTimer = 0;
          this.activeBeam = null;
          this.aimingSkill = null;
          this.dashTimer = 0;
          this.state.flying = false;
          this.clearTemporaryBuffs();
          this.onNotify('Bạn đã bị hạ gục! Tự động hồi sinh sau 4 giây (hoặc bấm Space).', 'Hệ thống');
        }
        this.onStateChange();
      };

      const aiRes = stepMobBestiaryAi(m, {
        dt,
        animTime: this.animTime,
        hasTarget,
        onDisciple,
        targetX: tgtX,
        targetZ: tgtZ,
        dx,
        dz,
        dist: d,
        spawnEnemyProjectile: (ep) => {
          this.enemyProjectiles.push(ep);
          this.sound.kiBlast();
        },
        hitTargetDirect: applyIncomingHitToCurrentTarget,
        spawnFloatingText: (fx, fz, txt, col, big) => this.spawnDamage(fx, fz, txt, col, Boolean(big)),
        notify: (msg) => this.onNotify(msg, 'Hệ thống'),
        isPointSafe: (px, pz) => inNpcSafe(px, pz),
      });
      const targetVx = aiRes.targetVx;
      const targetVz = aiRes.targetVz;

      m.vx += (targetVx - m.vx) * velLerp;
      m.vz += (targetVz - m.vz) * velLerp;
      m.x += m.vx * dt;
      m.z += m.vz * dt;

      // Lực tách nhẹ giữa các quái để không bao giờ chồng đè thành một cục
      const minSep = m.isBoss ? 2.8 : 2.15;
      for (let j = 0; j < this.mobs.length; j++) {
        const other = this.mobs[j];
        if (other === m || other.hp <= 0) continue;
        const ox = m.x - other.x;
        const oz = m.z - other.z;
        const od = Math.hypot(ox, oz);
        if (od > 0.001 && od < minSep) {
          const push = ((minSep - od) / minSep) * 3.6 * dt;
          m.x += (ox / od) * push;
          m.z += (oz / od) * push;
        }
      }

      // Chặn quái không được tiến vào vùng an toàn nơi NPC đứng
      for (let i = 0; i < npcSafeZones.length; i++) {
        const sz = npcSafeZones[i];
        const sx = m.x - sz.x;
        const szd = m.z - sz.z;
        const sd = Math.hypot(sx, szd);
        if (sd < sz.r) {
          const push = sz.r + 0.15;
          if (sd > 0.001) {
            m.x = sz.x + (sx / sd) * push;
            m.z = sz.z + (szd / sd) * push;
          } else {
            m.x = sz.x + push;
          }
          m.vx = 0;
          m.vz = 0;
        }
      }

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
      if (!aiRes.suppressDefaultMelee && hasTarget && d < 2.25 && m.attackCd <= 0 && (onDisciple || !playerFlying) && !this.playerDead) {
        m.attackCd = m.isBoss ? 1.8 : 2.3;
        m.attackAnimDur = 0.52;
        m.attackAnimTimer = 0.52;
        const aLen = Math.max(0.1, d);
        const adx = dx / aLen;
        const adz = dz / aLen;
        if (onDisciple) {
          // Quái đánh trúng đệ tử
          const dRaw = m.atk ? computeMobIncomingDamage(m, 1) : m.isBoss ? 48 : m.id.startsWith('mob_kame_') ? 8 + Math.floor(Math.random() * 3) : 18;
          const dmg = Math.max(1, Math.round(dRaw * 0.8));
          this.state.discipleHp = Math.max(0, this.state.discipleHp - dmg);
          this.spawnDamage(this.discipleX, this.discipleZ, `-${dmg}`, '#fb923c', false);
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
          this.hitBursts.push({ x: this.discipleX, z: this.discipleZ, life: 0.24, maxLife: 0.24, ramp: KI_RAMPS.clawRed, seed: Math.random() * 100 });
          if (this.state.discipleHp <= 0) {
            discipleActive = false;
            this.discipleDownTimer = 8;
            this.spawnDamage(this.discipleX, this.discipleZ - 1.4, 'ĐỆ TỬ HẠ GỤC!', '#f87171', true);
            this.onNotify(`💀 ${dDef?.name || 'Đệ tử'} đã bị hạ gục! Sẽ tự hồi sức sau 8 giây (hoặc dùng Đậu Thần / Trị thương).`, 'Hệ thống');
            this.onStateChange();
          }
          continue;
        }
        // Quái tân thủ Bờ Biển Kame đánh nhẹ hơn (8–10 dmg)
        const raw = m.atk ? computeMobIncomingDamage(m, 1) : m.isBoss ? 48 : m.id.startsWith('mob_kame_') ? 8 + Math.floor(Math.random() * 3) : 18;
        const gearDef = this.getGearBonus();
        const mbDef = this.getMentorBonuses();
        // Né tránh (bị tắt nếu đang bật Tank Keystone: Thân Thể Ma Vương)
        const totalDodge = mbDef.keystones.disableDodge ? 0 : Math.min(65, gearDef.dodgePct + mbDef.dodgePct);
        if (totalDodge > 0 && Math.random() * 100 < totalDodge) {
          this.spawnDamage(this.playerX, this.playerZ, 'NÉ ĐÒN!', '#4ade80', false);
          continue;
        }
        // Giảm sát thương: Trang bị + Truyền Thụ + HP thấp (<35%) + Boss DR
        const isLowHp = this.state.maxHp > 0 && this.state.hp / this.state.maxHp < 0.35;
        const totalDr = Math.min(
          85,
          gearDef.drPct + mbDef.drPct + (isLowHp ? mbDef.lowHpDrPct : 0) + (m.isBoss ? mbDef.bossDrPct : 0)
        );
        let dmg = Math.max(1, Math.round((this.state.guarding ? Math.round(raw * 0.25) : raw) * (1 - totalDr / 100)));
        // Khiên năng lượng: miễn nhiễm 100% sát thương từ quái/Boss, hiển thị 'MIỄN NHIỄM!'
        if (this.energyShieldTimer > 0) {
          this.spawnDamage(this.playerX, this.playerZ, 'MIỄN NHIỄM!', '#38bdf8', false);
          this.hitBursts.push({ x: this.playerX, z: this.playerZ, life: 0.26, maxLife: 0.26, ramp: KI_RAMPS.auraBlue, seed: Math.random() * 100 });
          this.onNotify('Khiên năng lượng phản đòn quái! (MIỄN NHIỄM)', 'Hệ thống');
          continue;
        }
        // Khế Ước Sư Đồ: chuyển % sát thương sang Đệ tử đang ra trận gánh
        if (mbDef.discipleDmgSharePct > 0 && !this.state.fused && this.state.discipleMode !== 'home' && this.state.discipleHp > 1) {
          const share = Math.min(this.state.discipleHp - 1, Math.round((dmg * mbDef.discipleDmgSharePct) / 100));
          if (share > 0) {
            this.state.discipleHp = Math.max(1, this.state.discipleHp - share);
            dmg = Math.max(1, dmg - share);
          }
        }
        // Phản sát thương (Tank: Phản Chấn Cương Khí + Khắc Chế Cự Thú) & làm chậm tốc đánh kẻ địch
        const reflectDmg = Math.round(
          (this.state.maxHp * mbDef.reflectMaxHpPct) / 100 + (dmg * mbDef.reflectDmgPct) / 100
        );
        if (reflectDmg > 0 && m.hp > 0) {
          m.hp = Math.max(1, m.hp - reflectDmg);
          this.spawnDamage(m.x, m.z - 0.7, `PHẢN ${reflectDmg}`, '#4ade80', false);
        }
        if (mbDef.attackerSlowPct > 0) {
          m.attackCd *= 1 + mbDef.attackerSlowPct / 100;
        }
        this.state.hp = Math.max(0, this.state.hp - dmg);
        this.playerHurtDir = m.x >= this.playerX ? 1 : -1;
        this.spawnDamage(this.playerX, this.playerZ, this.state.guarding ? `ĐỠ -${dmg}` : `-${dmg}`, this.state.guarding ? '#38bdf8' : '#f87171', false);

        // Spawn PixelFX mob claw slash + player hit/guard impact!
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
          this.clearTemporaryBuffs();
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

    // Cập nhật đạn Ki / laser do quái `ranged_ki` bắn ra
    for (let i = this.enemyProjectiles.length - 1; i >= 0; i--) {
      const ep = this.enemyProjectiles[i];
      ep.x += ep.vx * dt;
      ep.z += ep.vz * dt;
      ep.life -= dt;
      if (ep.life <= 0 || inNpcSafe(ep.x, ep.z)) {
        this.enemyProjectiles.splice(i, 1);
        continue;
      }
      if (playerTargetable && Math.hypot(this.playerX - ep.x, this.playerZ - ep.z) <= ep.radius + 0.75) {
        this.enemyProjectiles.splice(i, 1);
        const gearDef = this.getGearBonus();
        const mbDef = this.getMentorBonuses();
        const totalDodge = mbDef.keystones.disableDodge ? 0 : Math.min(65, gearDef.dodgePct + mbDef.dodgePct);
        if (totalDodge > 0 && Math.random() * 100 < totalDodge) {
          this.spawnDamage(this.playerX, this.playerZ, 'NÉ ĐÒN!', '#4ade80', false);
          continue;
        }
        if (this.energyShieldTimer > 0) {
          this.spawnDamage(this.playerX, this.playerZ, 'MIỄN NHIỄM!', '#38bdf8', false);
          continue;
        }
        const guardMult = this.state.guarding ? 0.35 : 1;
        const reducePct = Math.min(85, gearDef.drPct + mbDef.drPct);
        const dmg = Math.max(1, Math.round(ep.dmg * guardMult * (1 - reducePct / 100)));
        this.state.hp = Math.max(0, this.state.hp - dmg);
        this.playerHurtTimer = 0.25;
        this.spawnDamage(this.playerX, this.playerZ - 0.6, this.state.guarding ? `ĐỠ -${dmg}` : `-${dmg}`, this.state.guarding ? '#38bdf8' : '#f87171', false);
        if (this.state.hp <= 0) {
          this.playerDead = true;
          this.deathTimer = 0;
          this.activeBeam = null;
          this.aimingSkill = null;
          this.dashTimer = 0;
          this.state.flying = false;
          this.clearTemporaryBuffs();
          this.onNotify('Bạn đã bị hạ gục! Tự động hồi sinh sau 4 giây (hoặc bấm Space).', 'Hệ thống');
        }
        this.onStateChange();
        continue;
      }
      if (discipleActive && Math.hypot(this.discipleX - ep.x, this.discipleZ - ep.z) <= ep.radius + 0.7) {
        this.enemyProjectiles.splice(i, 1);
        const dmg = Math.max(1, Math.round(ep.dmg * 0.8));
        this.state.discipleHp = Math.max(0, this.state.discipleHp - dmg);
        this.spawnDamage(this.discipleX, this.discipleZ, `-${dmg}`, '#fb923c', false);
        if (this.state.discipleHp <= 0) {
          discipleActive = false;
          this.discipleDownTimer = 8;
          this.spawnDamage(this.discipleX, this.discipleZ - 1.4, 'ĐỆ TỬ HẠ GỤC!', '#f87171', true);
          this.onStateChange();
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
            this.damageMob(m, p.dmg, forceCrit, p.color, p.fromDisciple ? 'disciple' : 'player');
            if (p.fromDisciple) m.aggroDisciple = 4;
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
    const customLayout = this.getActiveCustomLayout();
    const zoneCam: ZoneCamera = { x: this.camX, z: this.camZ, pxPerUnit: this.pxPerUnit };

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

    // 1. Mặt đất: Thế Giới Mở Trái Đất (một hệ toạ độ duy nhất); khu gốc giữ cảnh quan cũ
    if (customLayout) {
      renderEarthWorldGround(ctx, zoneCam, w, h, this.animTime);
    } else {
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
    } // end: nền cảnh quan gốc Hang Rồng (không phải Đảo Kame tách biệt)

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

    // 6. Forged 8-frame Mushroom & Wildflower clusters + floating spore fireflies (cảnh gốc Hang Rồng)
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
    if (isKameCharging && this.activeBeam && this.state.settings.lighting && this.state.settings.graphicsPreset !== 'ultralight') {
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

    // Cảnh quan gốc Đảo Kame / Hang Rồng (ẩn khi đang ở Thế Giới Mở Trái Đất)
    if (!customLayout) {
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
    for (const fs of this.getActiveFishingSpots()) {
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
    } // end if (!customLayout): cảnh quan bờ biển / Kame House / điểm câu cá

    // Vật phẩm rơi trên đất (Ground Loot): hiển thị đúng hình vật phẩm + hào quang phẩm chất + hiệu ứng nảy/nhún
    for (const lb of this.lootBags) {
      drawList.push({
        z: lb.z,
        draw: () => {
          const lp = this.worldToScreen(lb.x, lb.z);
          if (lp.x < -80 || lp.x > w + 80 || lp.y < -90 || lp.y > h + 80) return;
          const entry = lb.items[0];
          if (!entry) return;
          const s = this.pxPerUnit / 26;
          const dist = Math.hypot(this.playerX - lb.x, this.playerZ - lb.z);
          const near = dist <= 5.8;
          const phase = lb.phase ?? (lb.x * 1.7 + lb.z);
          const rarity = entry.rarity;

          // Độ cao nảy arc lúc vừa rơi ra + nhún nhẹ khi nằm trên đất
          let arcY = 0;
          if (typeof lb.spawnAge === 'number' && typeof lb.bounceDur === 'number' && lb.spawnAge < lb.bounceDur) {
            const t = Math.max(0, Math.min(1, lb.spawnAge / Math.max(0.05, lb.bounceDur)));
            arcY = Math.sin(t * Math.PI) * (lb.bounceHeight ?? 22) * s;
          }
          const bob = Math.sin(this.animTime * 3.5 + phase) * 3 * s;
          const pulse = 0.78 + Math.sin(this.animTime * 4.5 + phase) * 0.22;

          // Màu sắc & hiệu ứng theo phẩm chất (Rarity)
          const rStyle =
            rarity === 'legend'
              ? { main: '#fbbf24', alt: '#f87171', glow: 'rgba(251, 191, 36,', beamH: 64, hasSparkle: true }
              : rarity === 'epic'
                ? { main: '#c084fc', alt: '#e879f9', glow: 'rgba(192, 132, 252,', beamH: 44, hasSparkle: false }
                : rarity === 'rare'
                  ? { main: '#38bdf8', alt: '#7dd3fc', glow: 'rgba(56, 189, 248,', beamH: 0, hasSparkle: false }
                  : rarity === 'uncommon'
                    ? { main: '#4ade80', alt: '#86efac', glow: 'rgba(74, 222, 128,', beamH: 0, hasSparkle: false }
                    : { main: '#cbd5e1', alt: '#f8fafc', glow: 'rgba(226, 232, 240,', beamH: 0, hasSparkle: false };

          const isLargeItem =
            entry.category === 'gear' ||
            Boolean(entry.gearId) ||
            entry.id.startsWith('dragon_ball') ||
            entry.id === 'egg_mythic' ||
            entry.id === 'skh_chest';
          const iconSize = (isLargeItem ? 34 : 30) * s;
          const centerY = lp.y - iconSize * 0.55 - arcY + bob;

          ctx.save();

          // 1. Bóng tròn mờ dưới đất
          const shadowScale = Math.max(0.55, 1 - arcY / (48 * s));
          ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
          ctx.beginPath();
          ctx.ellipse(lp.x, lp.y + 2 * s, 12 * s * shadowScale, 5 * s * shadowScale, 0, 0, Math.PI * 2);
          ctx.fill();

          // 2. Vòng hào quang phẩm chất trên mặt đất
          const haloR = (isLargeItem ? 22 : 17) * s;
          const haloGrad = ctx.createRadialGradient(lp.x, lp.y, 1, lp.x, lp.y, haloR);
          haloGrad.addColorStop(0, `${rStyle.glow}${(0.52 * pulse).toFixed(2)})`);
          haloGrad.addColorStop(0.6, `${rStyle.glow}${(0.18 * pulse).toFixed(2)})`);
          haloGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.ellipse(lp.x, lp.y, haloR, haloR * 0.48, 0, 0, Math.PI * 2);
          ctx.fill();

          // 3. Tia sáng / cột sáng dọc cho đồ Epic & Legend
          if (rStyle.beamH > 0) {
            const beamW = (rarity === 'legend' ? 14 : 9) * s;
            const beamH = rStyle.beamH * s;
            const beamGrad = ctx.createLinearGradient(lp.x, lp.y, lp.x, lp.y - beamH);
            beamGrad.addColorStop(0, `${rStyle.glow}${(0.55 * pulse).toFixed(2)})`);
            beamGrad.addColorStop(0.55, `${rStyle.glow}${(0.18 * pulse).toFixed(2)})`);
            beamGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = beamGrad;
            ctx.fillRect(lp.x - beamW / 2, lp.y - beamH, beamW, beamH);
          }

          // 4. Vẽ hình vật phẩm thật (hoặc fallback vòng tròn phẩm chất + emoji)
          const img = this.getGroundDropImage(entry, lb.dropKind);
          if (img) {
            ctx.imageSmoothingEnabled = false;
            ctx.drawImage(img, lp.x - iconSize / 2, centerY - iconSize / 2, iconSize, iconSize);
          } else {
            const rad = iconSize * 0.45;
            ctx.fillStyle = 'rgba(11, 16, 26, 0.88)';
            ctx.strokeStyle = rStyle.main;
            ctx.lineWidth = 1.8 * s;
            ctx.beginPath();
            ctx.arc(lp.x, centerY, rad, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.font = `${Math.round(iconSize * 0.56)}px "Segoe UI Emoji", system-ui, sans-serif`;
            ctx.fillText(entry.icon || '📦', lp.x, centerY + 1 * s);
            ctx.textBaseline = 'alphabetic';
          }

          // 5. Hạt lấp lánh nhỏ bay lên cho đồ Legend
          if (rStyle.hasSparkle) {
            for (let sp = 0; sp < 3; sp++) {
              const st = ((this.animTime * 1.4 + phase + sp * 0.33) % 1);
              const sx = lp.x + Math.sin(this.animTime * 3 + sp * 2.1 + phase) * 11 * s;
              const sy = lp.y - 6 * s - st * 44 * s;
              const sa = Math.sin(st * Math.PI);
              ctx.fillStyle = sp % 2 === 0 ? `rgba(253, 224, 71, ${(sa * 0.9).toFixed(2)})` : `rgba(248, 113, 113, ${(sa * 0.85).toFixed(2)})`;
              ctx.beginPath();
              ctx.arc(sx, sy, (1.8 + sa * 1.2) * s, 0, Math.PI * 2);
              ctx.fill();
            }
          }

          // 6. Nhãn tên vật phẩm nhỏ theo màu phẩm chất (hiện khi ở gần HOẶC luôn hiện với đồ rare trở lên)
          const showLabel = near || rarity === 'rare' || rarity === 'epic' || rarity === 'legend';
          if (showLabel) {
            const labelText =
              entry.category === 'zeni'
                ? `${entry.count.toLocaleString('vi-VN')} Zeni`
                : entry.count > 1
                  ? `${entry.name} x${entry.count}`
                  : entry.name;
            ctx.textAlign = 'center';
            const fontSize = Math.max(9.5, Math.round(10 * s));
            ctx.font = `800 ${fontSize}px "Be Vietnam Pro", system-ui, sans-serif`;
            const tw = ctx.measureText(labelText).width;
            const pw = tw + 12 * s;
            const ph = 16 * s;
            const labelY = centerY - iconSize * 0.5 - 8 * s;
            ctx.fillStyle = 'rgba(7, 11, 20, 0.84)';
            ctx.strokeStyle = rarity === 'common' ? 'rgba(203, 213, 225, 0.45)' : rStyle.main;
            ctx.lineWidth = 1.1;
            ctx.beginPath();
            ctx.roundRect(lp.x - pw / 2, labelY - ph, pw, ph, 4);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = rStyle.main;
            ctx.fillText(labelText, lp.x, labelY - 4.5 * s);
          }

          ctx.restore();
        },
      });
    }

    // NRO-style Cây Đậu Thần right beside Kame House (3 hand-drawn 16-bit growth stages!)
    // Luôn vẽ (kể cả Thế Giới Mở) vì cây Đậu Thần là điểm tương tác dùng chung toạ độ senzuTreePos.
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

    if (!customLayout) {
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
        // NPC Nameplate (đồng bộ font & màu với toàn bộ NPC Thế Giới Mở)
        if (this.state.settings.overheadNpcName) {
          ctx.textAlign = 'center';
          ctx.font = `700 ${Math.max(11, Math.round(12.5 * s))}px "Be Vietnam Pro", system-ui, sans-serif`;
          ctx.lineWidth = 3;
          ctx.lineJoin = 'round';
          ctx.miterLimit = 2;
          ctx.strokeStyle = 'rgba(10, 15, 28, 0.92)';
          ctx.strokeText('Quy Lão Kame', rp.x, ry - 7 * s);
          ctx.fillStyle = '#fde047';
          ctx.fillText('Quy Lão Kame', rp.x, ry - 7 * s);
        }
        const roshiMarker = this.getNpcQuestMarker('kame_roshi', 'Quy Lão Kame');
        if (roshiMarker) {
          drawNpcQuestMarker(ctx, rp.x, ry - 30 * s, roshiMarker, this.animTime, s);
        }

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

    // Cảnh quan Hang Rồng gốc (chỉ khu chưa vẽ lại theo Thế Giới Mở): cây rừng, xương rồng khổng lồ, ngọc rồng ẩn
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
    } // end if (!customLayout): Cây Đậu Thần / Quy Lão / cua / dừa / trees / tusks / ngọc rồng gốc

    // Thế Giới Mở Trái Đất: vẽ props + NPC của mọi khu giao với khung hình, Y-sort theo z gốc chân
    if (customLayout) {
      const propOpts: ZonePropDrawOpts = {
        playerX: this.playerX,
        playerZ: this.playerZ,
        flying: this.state.flying || this.flyLandTimer > 0,
      };
      const pad = 8;
      const halfW = w / (2 * this.pxPerUnit) + pad;
      const halfH = h / (2 * this.pxPerUnit) + pad;
      const vMinX = zoneCam.x - halfW;
      const vMaxX = zoneCam.x + halfW;
      const vMinZ = zoneCam.z - halfH;
      const vMaxZ = zoneCam.z + halfH;
      for (const zid in EARTH_ZONE_LAYOUTS) {
        const lz = EARTH_ZONE_LAYOUTS[zid];
        if (lz.bounds.maxX < vMinX || lz.bounds.minX > vMaxX || lz.bounds.maxZ < vMinZ || lz.bounds.minZ > vMaxZ) continue;
        for (const prop of lz.props) {
          if (prop.x < vMinX - 6 || prop.x > vMaxX + 6 || prop.z < vMinZ - 2 || prop.z > vMaxZ + 14) continue;
          drawList.push({ z: prop.z, draw: () => drawZoneProp(ctx, prop, zoneCam, this.animTime, propOpts) });
        }
        for (const npc of lz.npcs) {
          drawList.push({
            z: npc.z,
            draw: () =>
              drawZoneNpc(ctx, npc, zoneCam, this.animTime, {
                playerX: this.playerX,
                playerZ: this.playerZ,
                bubble: npc.sprite === 'roshi' && this.roshiBubble ? this.roshiBubble.text : null,
                questMarker: this.getNpcQuestMarker(npc.id, npc.name),
                showName: this.state.settings.overheadNpcName,
              }),
          });
        }
      }
    }
    for (const m of this.mobs) {
      if (m.hp <= 0 && m.deathAnimTimer <= 0) continue;
      drawList.push({ z: m.z, draw: () => this.drawMob(ctx, m) });
    }
    const activeDisc = this.getActiveDisciple();
    if (!this.state.fused && this.state.discipleMode !== 'home' && activeDisc && activeDisc.unlocked) {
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

    // Vẽ cảnh báo đỏ trên mặt đất của Boss (telegraph) & AI charger (windup) dưới chân các thực thể
    const projToScreen = (wx: number, wz: number) => this.worldToScreen(wx, wz);
    for (const m of this.mobs) {
      if (m.hp <= 0) continue;
      if (m.activeTelegraph || (m.chargeState && m.chargeState.phase === 'windup')) {
        drawMobGroundWarning(ctx, m, projToScreen, this.pxPerUnit);
      }
    }

    drawList.sort((a, b) => a.z - b.z);
    for (const item of drawList) item.draw();

    // Vẽ đạn Ki / laser của quái `ranged_ki`
    if (this.enemyProjectiles.length > 0) {
      const es = this.pxPerUnit / 26;
      for (const ep of this.enemyProjectiles) {
        const sp = this.worldToScreen(ep.x, ep.z);
        ctx.save();
        if (ep.kind === 'laser') {
          const ang = Math.atan2(ep.vz, ep.vx);
          ctx.translate(sp.x, sp.y - 16 * es);
          ctx.rotate(ang);
          ctx.fillStyle = ep.color;
          ctx.fillRect(-10 * es, -2.5 * es, 20 * es, 5 * es);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-8 * es, -1 * es, 16 * es, 2 * es);
        } else {
          ctx.fillStyle = ep.color;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y - 16 * es, 6.5 * es, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(sp.x, sp.y - 16 * es, 3.2 * es, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // Gợi ý trên mặt nước: "✈ Bấm [F] để bay vượt biển" khi đi bộ đứng gần mép biển
    if (customLayout) {
      renderEarthSeaHint(ctx, zoneCam, this.animTime, this.playerX, this.playerZ, this.state.flying);
    }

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
    if (this.flightCloudAlpha > 0.01 && this.state.settings.graphicsPreset !== 'ultralight') {
      const atmoC = this.getAtmosphereInfo();
      const cloudImgs = [mapAssets.cloud0, mapAssets.cloud1, mapAssets.cloud2];
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      const atmoAlpha =
        atmoC.nightAmt > 0.5 ? 0.52 : atmoC.storm ? 0.68 : atmoC.sunsetAmt > 0.35 ? 0.84 : 1;
      const parX = -this.camX * this.pxPerUnit * 1.35;
      const parY = -this.camZ * this.pxPerUnit * 1.35;
      const wrapW = w + 380;
      const wrapH = h + 260;
      for (const c of this.flightClouds) {
        const cim = cloudImgs[c.variant];
        if (!cim.complete || cim.naturalWidth === 0) continue;
        const sx = ((((c.x + parX) % wrapW) + wrapW) % wrapW) - 190;
        const sy = ((((c.y + parY) % wrapH) + wrapH) % wrapH) - 130;
        ctx.globalAlpha = c.alpha * this.flightCloudAlpha * atmoAlpha;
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
        if (darkMix > 0.12 && this.state.settings.lighting) {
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
      const rainCount =
        this.state.settings.graphicsPreset === 'ultralight' ? 0 : this.state.settings.graphicsPreset === 'light' ? 36 : 82;
      if (atmo.storm && rainCount > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.42)';
        ctx.lineWidth = 1.2;
        const rainT = this.animTime;
        for (let i = 0; i < rainCount; i++) {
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

    // Crisp 60 FPS Canvas Floating Damage (Crit 1.35x elastic pop-in + orange-gold outline)
    this.drawCanvasFloatingDamages(ctx);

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
    return drawAimIndicatorImpl.call(this, ctx);
  }
  private drawDragonCave(ctx: CanvasRenderingContext2D) {
    return drawDragonCaveImpl.call(this, ctx);
  }
  private getOccludedAlpha(key: string, propX: number, propZ: number, halfW: number, behindDepth: number): number {
    return getOccludedAlphaImpl.call(this, key, propX, propZ, halfW, behindDepth);
  }
  private drawPixelFlame(ctx: CanvasRenderingContext2D, x: number, y: number, ps: number, seed: number) {
    return drawPixelFlameImpl.call(this, ctx, x, y, ps, seed);
  }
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
    return drawSilhouetteShadowImpl.call(this, ctx, img, sx, sy, sw, sh, footX, footY, drawW, drawH, footPad, flipX, liftPx, alpha);
  }
  private drawDragonTusk(ctx: CanvasRenderingContext2D, tk: TuskProp) {
    return drawDragonTuskImpl.call(this, ctx, tk);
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
    return drawPixelLeafImpl.call(this, ctx, x, y, ps, rotPhase, cMain, cDark, alpha);
  }
  private drawTree(ctx: CanvasRenderingContext2D, t: TreeProp, pal: ThemePalette, idx = 0) {
    return drawTreeImpl.call(this, ctx, t, pal, idx);
  }
  private drawDragonBall(ctx: CanvasRenderingContext2D, x: number, z: number, star: number) {
    return drawDragonBallImpl.call(this, ctx, x, z, star);
  }
  private drawMob(ctx: CanvasRenderingContext2D, m: MobEntity) {
    return drawMobImpl.call(this, ctx, m);
  }
  private drawNamekSummon(
    ctx: CanvasRenderingContext2D,
    sm: { kind: 'tambourine' | 'cymbal'; x: number; z: number; hp: number; maxHp: number; life: number; hatchTimer: number; hatchDur: number; dirRow: number; moving: boolean; attackTimer: number }
  ) {
    return drawNamekSummonImpl.call(this, ctx, sm);
  }
  private drawNamekClone(
    ctx: CanvasRenderingContext2D,
    cl: { x: number; z: number; life: number; facingX: number; facingZ: number; moving: boolean; attackTimer: number }
  ) {
    return drawNamekCloneImpl.call(this, ctx, cl);
  }
  private drawRemotePlayer(ctx: CanvasRenderingContext2D, rp: RemotePlayerView) {
    return drawRemotePlayerImpl.call(this, ctx, rp);
  }
  private drawDisciple(ctx: CanvasRenderingContext2D) {
    return drawDiscipleImpl.call(this, ctx);
  }
  private drawPlayer(ctx: CanvasRenderingContext2D) {
    return drawPlayerImpl.call(this, ctx);
  }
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
    return drawRaceFlightImpl.call(this, ctx, group, px, groundY, drawY, s, isMoving, flyLift, extraFilter);
  }
  private drawPlayerBuffFx(ctx: CanvasRenderingContext2D, px: number, footY: number, s: number, bodyH: number) {
    return drawPlayerBuffFxImpl.call(this, ctx, px, footY, s, bodyH);
  }
  private pushHudProjections(dt: number) {
    const s = this.pxPerUnit / 26;
    const customLayout = this.getActiveCustomLayout();
    const visibleMobs = this.mobs;
    const mobsHud: MobHudProjection[] = visibleMobs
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
    if (customLayout) {
      // Thế Giới Mở: chỉ hướng tới tâm 3 khu còn lại (toạ độ tương đối quanh nhân vật)
      for (const zid in EARTH_ZONE_LAYOUTS) {
        if (zid === this.activeCustomZoneId) continue;
        const lz = EARTH_ZONE_LAYOUTS[zid];
        const dx = lz.center.x - this.playerX;
        const dz = lz.center.z - this.playerZ;
        portals.push({ x: dx, z: dz, label: lz.bannerTitle, angle: Math.atan2(dz, dx) });
      }
    } else if (curWp) {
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
      mobs: visibleMobs.filter((m) => m.hp > 0).map((m) => ({ x: m.x, z: m.z, isBoss: m.isBoss })),
      balls: customLayout
        ? []
        : this.state.dragonBalls.filter((b) => !b.collected && Math.hypot(b.x, b.z) <= 45).map((b) => ({ x: b.x, z: b.z, star: b.star })),
      disciple: !this.state.fused && this.state.discipleMode !== 'home' ? { x: this.discipleX, z: this.discipleZ } : null,
      caveX: 0,
      caveZ: -2.2,
      fps: this.currentFps,
      planetId: curPlanet,
      planetName: PLANET_TABS[curPlanet].vietnameseName,
      zoneName: curWp ? curWp.vietnameseName : this.state.zoneName,
      npcs: customLayout
        ? this.activeZoneNpcs.map((n) => ({ x: n.x, z: n.z, name: n.name }))
        : [{ x: this.roshiPos.x, z: this.roshiPos.z, name: 'Quy Lão Kame' }],
      players: [...this.remotePlayers.values()].map((rp) => ({ x: rp.x, z: rp.z })),
      portals,
    };

    this.syncSelectedTarget();
    // 'dmg' numbers are rendered smoothly on Canvas with elastic pop-in; keep 'sm'/'tn' in HUD DOM
    this.onHudSync(mobsHud, this.floatingDamages.filter((fd) => fd.kind !== 'dmg'), minimap);
  }

  private drawCanvasFloatingDamages(ctx: CanvasRenderingContext2D) {
    for (const fd of this.floatingDamages) {
      if (fd.kind !== 'dmg') continue;
      const maxLife = 0.9;
      const age = Math.max(0, maxLife - fd.life);
      const alpha = Math.min(1, fd.life * 2.2);
      if (alpha <= 0.02) continue;

      const sp = this.worldToScreen(fd.wx, fd.wz);
      const y = sp.y - 58 - fd.lift;
      let scale = 1;
      if (fd.isCrit) {
        // Elastic pop-in -> settles at 1.35x
        if (age < 0.08) scale = 0.55 + (age / 0.08) * 1.15;
        else if (age < 0.18) scale = 1.7 - ((age - 0.08) / 0.1) * 0.35;
        else scale = 1.35;
      } else {
        if (age < 0.07) scale = 0.78 + (age / 0.07) * 0.28;
        else if (age < 0.14) scale = 1.06 - ((age - 0.07) / 0.07) * 0.06;
        else scale = 1.0;
      }

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(sp.x, y);
      ctx.scale(scale, scale);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      if (fd.isCrit) {
        ctx.font = '800 17px "Chakra Petch", "Be Vietnam Pro", system-ui, sans-serif';
        ctx.shadowColor = 'rgba(249, 115, 22, 0.75)';
        ctx.shadowBlur = 10;
        ctx.lineWidth = 5;
        ctx.strokeStyle = '#7c2d12';
        ctx.strokeText(fd.text, 0, 0);
        ctx.lineWidth = 2.2;
        ctx.strokeStyle = '#f97316';
        ctx.strokeText(fd.text, 0, 0);
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fef08a';
        ctx.fillText(fd.text, 0, 0);
      } else {
        ctx.font = '700 13.5px "Be Vietnam Pro", system-ui, sans-serif';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.92)';
        ctx.strokeText(fd.text, 0, 0);
        ctx.fillStyle = fd.color || '#f8fafc';
        ctx.fillText(fd.text, 0, 0);
      }
      ctx.restore();
    }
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

