import type { RaceId } from '../types';
import type { MobSpriteKind } from './worldAssets';
import type { BossSkillKind, MobAiStyle, MobDropCategory } from '../data/mobBestiary';

export interface MobTelegraphState {
  skillId: string;
  skillName: string;
  kind: BossSkillKind | 'charger_line';
  /** Tọa độ gốc (thường là vị trí mob lúc bắt đầu tụ lực) */
  x: number;
  z: number;
  /** Hướng chuẩn hóa (dùng cho line_beam / dash_slam / charger_line) */
  dx: number;
  dz: number;
  /** Bán kính vòng tròn hoặc chiều dài vạch (world units) */
  radius: number;
  /** Độ rộng 1 bên của vạch (world units) */
  halfWidth: number;
  elapsed: number;
  dur: number;
  dmgMult: number;
  color: string;
}

export interface EnemyProjectile {
  x: number;
  z: number;
  vx: number;
  vz: number;
  life: number;
  dmg: number;
  radius: number;
  color: string;
  kind: 'orb' | 'laser';
}

export interface MobEntity {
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
  /** Thời gian còn "dính" đệ tử do vừa bị đệ tử đánh trúng (ưu tiên truy đuổi đệ tử) */
  aggroDisciple?: number;
  /** Tỉ lệ pool SM/TN theo đòn đánh đã rút từ con quái này (0..1, reset khi hồi sinh) */
  gainPoolClaimed?: number;
  /** Bậc sức mạnh của quái trong Custom Zone (ưu tiên hơn suy luận theo theme) */
  powerTier?: number;
  /** Quái tinh anh trong Custom Zone */
  isElite?: boolean;
  /** ID loài trong mobBestiary.ts */
  speciesId?: string;
  /** ID khu vực sinh quái (dùng tra eliteChance khi hồi sinh) */
  zoneId?: string;
  /** Kiểu AI hành vi (passive / melee_chase / charger / ranged_ki / boss_pattern) */
  aiStyle?: MobAiStyle;
  /** Sát thương chuẩn từ Bestiary */
  atk?: number;
  /** Tầm phát hiện mục tiêu (world units) */
  aggroRange?: number;
  /** Thời gian hồi sinh (giây) */
  respawnSec?: number;
  /** Tỉ lệ phóng to sprite (Siêu Quái = scale * 1.32) */
  scale?: number;
  /** Màu hào quang dưới chân (Siêu Quái / Boss) */
  auraColor?: string;
  /** Màu nhuộm nhẹ khi tái sử dụng sprite */
  tintColor?: string;
  /** Nhóm bảng rớt đồ */
  dropCategory?: MobDropCategory;
  /** Thưởng TNSM & Zeni chuẩn Bestiary */
  tnsmReward?: number;
  zeniReward?: number;
  /** Ngưỡng % HP vào trạng thái Cuồng Nộ của Boss */
  enrageHpPct?: number;
  /** Boss đã kích hoạt Cuồng Nộ chưa */
  enraged?: boolean;
  /** Bộ đếm bị khiêu khích (dành cho quái passive: chỉ đuổi khi bị đánh trước) */
  provokedTimer?: number;
  /** Trạng thái tụ lực / húc thẳng của AI charger */
  chargeState?: {
    phase: 'windup' | 'dash';
    timer: number;
    dur: number;
    dx: number;
    dz: number;
    hitDone?: boolean;
  } | null;
  chargeCd?: number;
  /** Cooldown bắn đạn Ki của AI ranged_ki */
  rangedCd?: number;
  /** Cooldown từng kỹ năng Boss */
  bossSkillCds?: Record<string, number>;
  /** Vòng / đường cảnh báo đỏ đang tụ lực trước khi tung đòn */
  activeTelegraph?: MobTelegraphState | null;
}

export interface RemotePlayerView {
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

export interface Projectile {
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

export interface TreeProp {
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

export interface MushroomProp {
  x: number;
  z: number;
  hp: number;
  destroyed: boolean;
  respawnTimer: number;
}

export interface TuskProp {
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

export interface DebrisParticle {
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

export interface ScorchMark {
  x: number;
  z: number;
  r: number;
  life: number;
  maxLife: number;
}

export interface ThemePalette {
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

export const THEMES: Record<string, ThemePalette> = {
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

