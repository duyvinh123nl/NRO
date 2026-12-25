import type { CustomZoneLayout } from '../../data/earthZoneLayouts';
import {
  ELITE_MODIFIER,
  getMobStatsForZone,
  getZoneMobRoster,
  MOB_SPECIES,
  type BossSkillDef,
  type ComputedMobStats,
  type MobAiStyle,
} from '../../data/mobBestiary';
import { MOB_SPRITE_DEFS, type MobSpriteKind } from '../worldAssets';
import type { EnemyProjectile, MobEntity, MobTelegraphState } from '../worldTypes';
import { isPointInEarthCliff, isPointOnEarthLand } from './zoneSystem';

/** Quy đổi px (trong mobBestiary.ts) sang world units (1 unit = 26 px ở zoom 1.0) */
export const BESTIARY_PX_TO_WORLD = 1 / 26;

const MOB_COLOR_BY_KIND: Record<MobSpriteKind, string> = {
  saibaman: '#84cc16',
  dino: '#22c55e',
  pirate: '#64748b',
  bear: '#b45309',
  boss_dragon: '#9333ea',
  kame_crab: '#f97316',
  kame_pirate: '#38bdf8',
  rr_robot: '#e2e8f0',
  aru_boar: '#d97706',
  aru_octopus: '#a855f7',
};

/** Chọn sprite hợp lệ trong 7 sprite sẵn có (fallback nếu spriteKey mới chưa vẽ ảnh riêng) */
export function resolveMobSpriteKind(stats: Pick<ComputedMobStats, 'spriteKey' | 'fallbackSprite'>): MobSpriteKind {
  if (stats.spriteKey in MOB_SPRITE_DEFS) {
    return stats.spriteKey as MobSpriteKind;
  }
  return stats.fallbackSprite;
}

/** Kiểm tra điểm (x, z) có quá gần NPC nào trong layout hay không */
function isTooCloseToNpc(layout: CustomZoneLayout, x: number, z: number, safeR: number): boolean {
  const r2 = safeR * safeR;
  for (const npc of layout.npcs) {
    const dx = x - npc.x;
    const dz = z - npc.z;
    if (dx * dx + dz * dz < r2) return true;
  }
  return false;
}

/** Kiểm tra điểm (x, z) có chồng vào nhà / cây / vật cản có collideR trong layout hay không */
function isTooCloseToProp(layout: CustomZoneLayout, x: number, z: number, pad = 1.6): boolean {
  for (const p of layout.props) {
    if (!p.collideR || p.collideR <= 0) continue;
    const r = p.collideR + pad;
    const dx = x - p.x;
    const dz = z - p.z;
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
}

function isTooCloseToExisting(placed: { x: number; z: number }[], x: number, z: number, minSpacing: number): boolean {
  const r2 = minSpacing * minSpacing;
  for (let i = 0; i < placed.length; i++) {
    const dx = x - placed[i].x;
    const dz = z - placed[i].z;
    if (dx * dx + dz * dz < r2) return true;
  }
  return false;
}

/**
 * Tìm tọa độ spawn hợp lệ trên đất liền (`isPointOnEarthLand`), ngoài `safeRadius` quanh NPC,
 * không đè lên nhà/vật cản và giữ khoảng cách tối thiểu `minSpacing` với các quái khác để không bị túm tụm.
 */
export function resolveValidEarthSpawn(
  layout: CustomZoneLayout,
  rawX: number,
  rawZ: number,
  npcSafeR: number,
  placed: { x: number; z: number }[] = [],
  minSpacing = 4.2,
): { x: number; z: number } {
  const cx = layout.center.x;
  const cz = layout.center.z;

  const isLandSolid = (x: number, z: number) =>
    isPointOnEarthLand(x, z) &&
    isPointOnEarthLand(x + 0.9, z) &&
    isPointOnEarthLand(x - 0.9, z) &&
    isPointOnEarthLand(x, z + 0.9) &&
    isPointOnEarthLand(x, z - 0.9) &&
    !isPointInEarthCliff(x, z, 0.7);

  // Thử nhiều mức giãn cách (ưu tiên rộng rãi 4.2 -> 3.0 -> 2.1 -> 1.2)
  for (const spacing of [minSpacing, Math.min(minSpacing, 3.0), 2.1, 1.2]) {
    const isGood = (x: number, z: number) =>
      isLandSolid(x, z) &&
      !isTooCloseToNpc(layout, x, z, npcSafeR) &&
      !isTooCloseToProp(layout, x, z, 1.8) &&
      !isTooCloseToExisting(placed, x, z, spacing);

    if (isGood(rawX, rawZ)) return { x: rawX, z: rawZ };

    // 1. Kéo dần về tâm khu vực + tìm quanh từng điểm dừng theo nhiều góc
    for (let i = 1; i <= 10; i++) {
      const t = i / 11;
      const bx = rawX + (cx - rawX) * t;
      const bz = rawZ + (cz - rawZ) * t;
      if (isGood(bx, bz)) return { x: bx, z: bz };
      for (let step = 0; step < 8; step++) {
        const a = (step * Math.PI * 2) / 8 + i * 0.4;
        const tx = bx + Math.cos(a) * (spacing * 0.95);
        const tz = bz + Math.sin(a) * (spacing * 0.95);
        if (isGood(tx, tz)) return { x: tx, z: tz };
      }
    }

    // 2. Quét vòng tròn mở rộng toàn bộ khu vực đất liền quanh tâm đảo
    const baseAngle = Math.atan2(rawZ - cz, rawX - cx);
    for (let ring = 2; ring <= 14; ring++) {
      const r = Math.max(npcSafeR + 1.0, ring * 2.8);
      for (let step = 0; step < 16; step++) {
        const a = baseAngle + (step * Math.PI * 2) / 16 + ring * 0.25;
        const tx = cx + Math.cos(a) * r;
        const tz = cz + Math.sin(a) * r;
        if (isGood(tx, tz)) return { x: tx, z: tz };
      }
    }
  }

  // Fallback cuối cùng: điểm đất hợp lệ bất kỳ gần tâm
  if (isPointOnEarthLand(cx, cz)) return { x: cx, z: cz };
  return { x: layout.spawn?.x ?? cx, z: layout.spawn?.z ?? cz };
}

function formatMobDisplayName(stats: ComputedMobStats): string {
  if (stats.isBoss) return `BOSS · ${stats.name}`;
  if (stats.isElite) return `${stats.name} [Tinh Anh]`;
  return stats.name;
}

/** Tạo 1 MobEntity từ chỉ số Bestiary đã tính */
function createMobFromStats(
  id: string,
  zoneId: string,
  stats: ComputedMobStats,
  x: number,
  z: number,
  respawnSecOverride?: number,
): MobEntity {
  const spriteKind = resolveMobSpriteKind(stats);
  const worldSpeed = Math.max(1.8, Math.min(7.5, stats.speed * BESTIARY_PX_TO_WORLD));
  const worldAggro = Math.max(4.5, Math.min(18, stats.aggroRange * BESTIARY_PX_TO_WORLD));
  const respawnSec = respawnSecOverride ?? stats.respawnSec;

  return {
    id,
    name: formatMobDisplayName(stats),
    hp: stats.hp,
    maxHp: stats.hp,
    x,
    z,
    homeX: x,
    homeZ: z,
    speed: worldSpeed,
    isBoss: stats.isBoss,
    color: stats.tintColor || MOB_COLOR_BY_KIND[spriteKind] || '#f59e0b',
    respawnTimer: 0,
    hitFlash: 0,
    attackCd: 0.6 + Math.random() * 0.9,
    spriteKind,
    facingX: Math.random() < 0.5 ? 1 : -1,
    moving: false,
    vx: 0,
    vz: 0,
    kbVx: 0,
    kbVz: 0,
    walkPhase: Math.random() * 4,
    animSpeed: 0,
    patrolPhase: Math.random() * 7.2,
    attackAnimTimer: 0,
    attackAnimDur: 0.52,
    deathAnimTimer: 0,
    deathAnimDur: 1.9,
    stunTimer: 0,
    powerTier: stats.powerTier,
    isElite: stats.isElite,
    speciesId: stats.speciesId,
    zoneId,
    aiStyle: stats.aiStyle,
    atk: stats.atk,
    aggroRange: worldAggro,
    respawnSec,
    scale: stats.scale,
    auraColor: stats.auraColor,
    tintColor: stats.tintColor,
    dropCategory: stats.dropCategory,
    tnsmReward: stats.tnsmReward,
    zeniReward: stats.zeniReward,
    enrageHpPct: stats.enrageHpPct,
    enraged: false,
    provokedTimer: 0,
    chargeState: null,
    chargeCd: 1.5 + Math.random() * 1.5,
    rangedCd: 1.0 + Math.random() * 1.0,
    bossSkillCds: {},
    activeTelegraph: null,
  };
}

/**
 * Sinh toàn bộ bãi quái + Boss của 1 khu Trái Đất theo `ZONE_MOB_ROSTERS` trong `mobBestiary.ts`.
 * Trả về `null` nếu khu chưa có roster để caller tự fallback về `buildZoneMobs`.
 */
export function buildBestiaryZoneMobs(layout: CustomZoneLayout): MobEntity[] | null {
  const roster = getZoneMobRoster(layout.zoneId);
  if (!roster) return null;

  const mobs: MobEntity[] = [];
  const placed: { x: number; z: number }[] = [];
  const npcSafeR = Math.max(6.2, Math.min(9.5, roster.safeRadius * BESTIARY_PX_TO_WORLD));
  let seq = 0;

  for (const cluster of roster.clusters) {
    const baseX = layout.center.x + cluster.offsetX * BESTIARY_PX_TO_WORLD;
    const baseZ = layout.center.z + cluster.offsetZ * BESTIARY_PX_TO_WORLD;
    const spreadU = Math.max(5.5, cluster.spreadRadius * BESTIARY_PX_TO_WORLD * 1.25);

    for (let i = 0; i < cluster.count; i++) {
      seq++;
      const angle = (i / Math.max(1, cluster.count)) * Math.PI * 2 + Math.random() * 0.45;
      const dist = (0.45 + Math.random() * 0.55) * spreadU;
      const rawX = baseX + Math.cos(angle) * dist;
      const rawZ = baseZ + Math.sin(angle) * dist;
      const pos = resolveValidEarthSpawn(layout, rawX, rawZ, npcSafeR, placed, 4.4);
      placed.push(pos);

      const isElite = Math.random() < roster.eliteChance;
      const stats = getMobStatsForZone(cluster.speciesId, isElite);
      if (!stats) continue;

      mobs.push(createMobFromStats(`bst_${layout.zoneId}_${cluster.id}_${seq}`, layout.zoneId, stats, pos.x, pos.z));
    }
  }

  if (roster.boss) {
    const bRawX = layout.center.x + roster.boss.offsetX * BESTIARY_PX_TO_WORLD;
    const bRawZ = layout.center.z + roster.boss.offsetZ * BESTIARY_PX_TO_WORLD;
    const bPos = resolveValidEarthSpawn(layout, bRawX, bRawZ, npcSafeR + 1.0, placed, 5.5);
    placed.push(bPos);
    const bStats = getMobStatsForZone(roster.boss.speciesId, false);
    if (bStats) {
      mobs.push(
        createMobFromStats(
          `bst_${layout.zoneId}_boss_${roster.boss.speciesId}`,
          layout.zoneId,
          bStats,
          bPos.x,
          bPos.z,
          roster.boss.respawnSec,
        ),
      );
    }
  }

  return mobs.length > 0 ? mobs : null;
}

/**
 * Hồi sinh quái Bestiary: tung xúc xắc `roster.eliteChance` cho quái thường để có cơ hội biến thành Siêu Quái!
 */
export function respawnBestiaryMob(m: MobEntity): { becameElite: boolean } {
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
  m.gainPoolClaimed = 0;
  m.provokedTimer = 0;
  m.enraged = false;
  m.chargeState = null;
  m.chargeCd = 1.6;
  m.rangedCd = 1.2;
  m.bossSkillCds = {};
  m.activeTelegraph = null;

  if (!m.speciesId) {
    m.hp = m.maxHp;
    return { becameElite: false };
  }

  const roster = m.zoneId ? getZoneMobRoster(m.zoneId) : null;
  const rollElite = !m.isBoss && roster ? Math.random() < roster.eliteChance : false;
  const stats = getMobStatsForZone(m.speciesId, rollElite);
  if (!stats) {
    m.hp = m.maxHp;
    return { becameElite: false };
  }

  m.name = formatMobDisplayName(stats);
  m.maxHp = stats.hp;
  m.hp = stats.hp;
  m.atk = stats.atk;
  m.speed = Math.max(1.8, Math.min(7.5, stats.speed * BESTIARY_PX_TO_WORLD));
  m.aggroRange = Math.max(4.5, Math.min(18, stats.aggroRange * BESTIARY_PX_TO_WORLD));
  m.scale = stats.scale;
  m.isElite = stats.isElite;
  m.auraColor = stats.auraColor;
  m.dropCategory = stats.dropCategory;
  m.tnsmReward = stats.tnsmReward;
  m.zeniReward = stats.zeniReward;
  return { becameElite: stats.isElite };
}

/** Tính sát thương quái/boss thực tế (quy đổi hợp lý theo bậc so với HP nhân vật) */
export function computeMobIncomingDamage(m: MobEntity, mult = 1): number {
  const base = m.atk ? Math.max(8, Math.round(m.atk * 0.42)) : m.isBoss ? 48 : 18;
  const enrageMult = m.enraged ? 1.25 : 1;
  return Math.max(1, Math.round(base * mult * enrageMult));
}

export interface MobAiStepContext {
  dt: number;
  animTime: number;
  hasTarget: boolean;
  onDisciple: boolean;
  targetX: number;
  targetZ: number;
  dx: number;
  dz: number;
  dist: number;
  spawnEnemyProjectile: (p: EnemyProjectile) => void;
  hitTargetDirect: (dmg: number, label?: string, color?: string) => void;
  spawnFloatingText: (x: number, z: number, text: string, color: string, big?: boolean) => void;
  notify: (msg: string) => void;
  isPointSafe: (x: number, z: number) => boolean;
}

export interface MobAiStepResult {
  targetVx: number;
  targetVz: number;
  /** Nếu true: AI đã tự xử lý chuyển động / đòn đánh riêng trong frame này, bỏ qua đòn đánh cận chiến mặc định */
  suppressDefaultMelee: boolean;
}

/** Thực thi 1 bước AI cho 5 kiểu hành vi: passive, melee_chase, charger, ranged_ki, boss_pattern */
export function stepMobBestiaryAi(m: MobEntity, ctx: MobAiStepContext): MobAiStepResult {
  const style: MobAiStyle = m.aiStyle ?? (m.isBoss ? 'boss_pattern' : 'melee_chase');
  const aggroRange = m.aggroRange ?? 10.5;
  const { dt, animTime, hasTarget, dx, dz, dist } = ctx;

  if (m.provokedTimer && m.provokedTimer > 0) {
    m.provokedTimer = Math.max(0, m.provokedTimer - dt);
  }
  if (m.chargeCd && m.chargeCd > 0) m.chargeCd = Math.max(0, m.chargeCd - dt);
  if (m.rangedCd && m.rangedCd > 0) m.rangedCd = Math.max(0, m.rangedCd - dt);
  if (m.bossSkillCds) {
    for (const k of Object.keys(m.bossSkillCds)) {
      if (m.bossSkillCds[k] > 0) m.bossSkillCds[k] = Math.max(0, m.bossSkillCds[k] - dt);
    }
  }

  // Boss kích hoạt Cuồng Nộ khi HP <= enrageHpPct% (mặc định 30%)
  if (m.isBoss && !m.enraged && (m.enrageHpPct ?? 30) > 0 && m.maxHp > 0 && m.hp / m.maxHp <= (m.enrageHpPct ?? 30) / 100) {
    m.enraged = true;
    m.auraColor = '#ff2a55';
    ctx.spawnFloatingText(m.x, m.z - 1.6, '🔥 CUỒNG NỘ!', '#ff4d6d', true);
    ctx.notify(`⚠️ ${m.name} đã vào trạng thái CUỒNG NỘ! Sát thương và tốc độ tăng mạnh!`);
  }

  const moveSpeed = m.speed * (m.enraged ? 1.22 : 1);

  // Hàm phụ: quay về home hoặc tuần tra êm
  const patrolOrReturn = (): MobAiStepResult => {
    const hx = m.homeX - m.x;
    const hz = m.homeZ - m.z;
    const hDist = Math.hypot(hx, hz);
    if (hDist > 3.5) {
      const retSpd = Math.max(2.2, moveSpeed * 0.85);
      const vx = (hx / hDist) * retSpd;
      const vz = (hz / hDist) * retSpd;
      if (Math.abs(vx) > 0.15) m.facingX = vx > 0 ? 1 : -1;
      return { targetVx: vx, targetVz: vz, suppressDefaultMelee: true };
    }
    let vx = 0;
    let vz = 0;
    const cycle = (animTime + m.patrolPhase) % 7.2;
    if (cycle < 2.2) vx = 1.05;
    else if (cycle >= 3.6 && cycle < 5.8) vx = -1.05;
    if (Math.abs(hz) > 0.35) vz = Math.sign(hz) * Math.min(1.1, Math.abs(hz));
    if (Math.abs(vx) > 0.2) m.facingX = vx > 0 ? 1 : -1;
    return { targetVx: vx, targetVz: vz, suppressDefaultMelee: true };
  };

  // --- 1. Đang tụ lực kỹ năng Boss (Telegraph đỏ trên mặt đất) ---
  if (m.activeTelegraph) {
    const tg = m.activeTelegraph;
    tg.elapsed += dt;
    if (Math.abs(tg.dx) > 0.05) m.facingX = tg.dx > 0 ? 1 : -1;
    if (tg.elapsed >= tg.dur) {
      executeTelegraphHit(m, tg, ctx);
      m.activeTelegraph = null;
      m.attackAnimDur = 0.48;
      m.attackAnimTimer = 0.48;
    }
    return { targetVx: 0, targetVz: 0, suppressDefaultMelee: true };
  }

  // --- 2. Đang trong pha húc của AI `charger` ---
  if (m.chargeState) {
    const cs = m.chargeState;
    cs.timer += dt;
    if (cs.phase === 'windup') {
      if (Math.abs(cs.dx) > 0.05) m.facingX = cs.dx > 0 ? 1 : -1;
      if (cs.timer >= cs.dur) {
        m.chargeState = { phase: 'dash', timer: 0, dur: 0.36, dx: cs.dx, dz: cs.dz, hitDone: false };
      }
      return { targetVx: 0, targetVz: 0, suppressDefaultMelee: true };
    }
    // Pha dash lao thẳng tốc độ cao
    const dashSpd = Math.min(18, moveSpeed * 3.1);
    if (!cs.hitDone && hasTarget && dist < 2.35 && !ctx.isPointSafe(ctx.targetX, ctx.targetZ)) {
      cs.hitDone = true;
      ctx.hitTargetDirect(computeMobIncomingDamage(m, 1.45), 'HÚC MẠNH!', '#fb923c');
    }
    if (cs.timer >= cs.dur) {
      m.chargeState = null;
      m.chargeCd = 4.2;
      return { targetVx: 0, targetVz: 0, suppressDefaultMelee: true };
    }
    return { targetVx: cs.dx * dashSpd, targetVz: cs.dz * dashSpd, suppressDefaultMelee: true };
  }

  // Không có mục tiêu hợp lệ hoặc mục tiêu ngoài tầm aggro
  if (!hasTarget || dist >= aggroRange) {
    return patrolOrReturn();
  }

  // --- 3. AI `passive`: chỉ đuổi đánh khi đã bị người chơi/đệ tử đánh trúng trước ---
  if (style === 'passive' && (m.provokedTimer ?? 0) <= 0) {
    return patrolOrReturn();
  }

  // Đang vung tay đánh cận chiến
  if (m.attackAnimTimer > 0.08) {
    if (Math.abs(dx) > 0.08) m.facingX = dx > 0 ? 1 : -1;
    return { targetVx: 0, targetVz: 0, suppressDefaultMelee: false };
  }

  // --- 4. AI `boss_pattern`: chọn kỹ năng có vòng/vạch cảnh báo đỏ ---
  if (style === 'boss_pattern' && m.speciesId) {
    const sp = MOB_SPECIES[m.speciesId];
    const skills = sp?.bossSkills ?? [];
    if (skills.length > 0) {
      const cds = (m.bossSkillCds = m.bossSkillCds || {});
      const ready = skills.filter((sk) => (!sk.enrageOnly || m.enraged) && (cds[sk.id] ?? 0) <= 0);
      if (ready.length > 0 && dist < aggroRange * 0.95) {
        const chosen = ready[Math.floor(Math.random() * ready.length)];
        startBossTelegraph(m, chosen, dx, dz, dist, ctx);
        cds[chosen.id] = chosen.cooldownSec * (m.enraged ? 0.8 : 1);
        return { targetVx: 0, targetVz: 0, suppressDefaultMelee: true };
      }
    }
  }

  // --- 5. AI `charger`: tụ lực 0.6s rồi húc thẳng ---
  if (style === 'charger' && (m.chargeCd ?? 0) <= 0 && dist > 3.0 && dist < Math.min(aggroRange, 10.5)) {
    const len = Math.max(0.01, dist);
    const cdx = dx / len;
    const cdz = dz / len;
    m.chargeState = { phase: 'windup', timer: 0, dur: 0.6, dx: cdx, dz: cdz };
    if (Math.abs(cdx) > 0.05) m.facingX = cdx > 0 ? 1 : -1;
    return { targetVx: 0, targetVz: 0, suppressDefaultMelee: true };
  }

  // --- 6. AI `ranged_ki`: giữ khoảng cách tầm trung & bắn đạn Ki ---
  if (style === 'ranged_ki') {
    if (Math.abs(dx) > 0.1) m.facingX = dx > 0 ? 1 : -1;
    if ((m.rangedCd ?? 0) <= 0 && dist < aggroRange) {
      m.rangedCd = m.isElite ? 1.75 : 2.25;
      m.attackAnimDur = 0.38;
      m.attackAnimTimer = 0.38;
      const len = Math.max(0.01, dist);
      const spd = 12.5;
      ctx.spawnEnemyProjectile({
        x: m.x,
        z: m.z,
        vx: (dx / len) * spd,
        vz: (dz / len) * spd,
        life: 1.8,
        dmg: computeMobIncomingDamage(m, 1.05),
        radius: 0.55,
        color: m.isElite ? '#facc15' : '#38bdf8',
        kind: m.speciesId?.includes('bot') || m.speciesId?.includes('android') ? 'laser' : 'orb',
      });
    }
    if (dist > 8.0) {
      return { targetVx: (dx / dist) * moveSpeed, targetVz: (dz / dist) * moveSpeed, suppressDefaultMelee: true };
    }
    if (dist < 3.8) {
      // Lùi nhẹ giữ cự ly an toàn
      return { targetVx: -(dx / Math.max(0.01, dist)) * moveSpeed * 0.65, targetVz: -(dz / Math.max(0.01, dist)) * moveSpeed * 0.65, suppressDefaultMelee: true };
    }
    return { targetVx: 0, targetVz: 0, suppressDefaultMelee: true };
  }

  // --- 7. Mặc định (`melee_chase`, `passive` đã bị đánh, hoặc Boss đang hồi chiêu): áp sát cận chiến ---
  if (dist > 2.05) {
    if (Math.abs(dx) > 0.12) m.facingX = dx > 0 ? 1 : -1;
    return { targetVx: (dx / dist) * moveSpeed, targetVz: (dz / dist) * moveSpeed, suppressDefaultMelee: false };
  }
  if (Math.abs(dx) > 0.12) m.facingX = dx > 0 ? 1 : -1;
  return { targetVx: 0, targetVz: 0, suppressDefaultMelee: false };
}

function startBossTelegraph(
  m: MobEntity,
  skill: BossSkillDef,
  dx: number,
  dz: number,
  dist: number,
  ctx: MobAiStepContext,
): void {
  const len = Math.max(0.01, dist);
  const ndx = dx / len;
  const ndz = dz / len;
  const radiusUnits = Math.max(3.2, Math.min(18, skill.radius * BESTIARY_PX_TO_WORLD));
  m.activeTelegraph = {
    skillId: skill.id,
    skillName: skill.name,
    kind: skill.kind,
    x: m.x,
    z: m.z,
    dx: ndx,
    dz: ndz,
    radius: radiusUnits,
    halfWidth: skill.kind === 'line_beam' ? 1.35 : 1.6,
    elapsed: 0,
    dur: Math.max(0.45, skill.telegraphSec),
    dmgMult: skill.dmgMult,
    color: skill.kind === 'enrage_nova' ? '#ff2a55' : skill.kind === 'line_beam' ? '#f97316' : '#ef4444',
  };
  ctx.spawnFloatingText(m.x, m.z - 1.7, `⚠️ ${skill.name}`, '#fca5a5', false);
}

function executeTelegraphHit(m: MobEntity, tg: MobTelegraphState, ctx: MobAiStepContext): void {
  const dmg = computeMobIncomingDamage(m, tg.dmgMult);

  if (tg.kind === 'dash_slam') {
    const destX = tg.x + tg.dx * Math.min(tg.radius, 9.5);
    const destZ = tg.z + tg.dz * Math.min(tg.radius, 9.5);
    if (!ctx.isPointSafe(destX, destZ)) {
      m.x = destX;
      m.z = destZ;
    }
    if (ctx.hasTarget && Math.hypot(ctx.targetX - m.x, ctx.targetZ - m.z) <= 3.6 && !ctx.isPointSafe(ctx.targetX, ctx.targetZ)) {
      ctx.hitTargetDirect(dmg, tg.skillName, '#ef4444');
    }
    return;
  }

  if (tg.kind === 'line_beam') {
    if (ctx.hasTarget && !ctx.isPointSafe(ctx.targetX, ctx.targetZ)) {
      const rx = ctx.targetX - tg.x;
      const rz = ctx.targetZ - tg.z;
      const along = rx * tg.dx + rz * tg.dz;
      const perp = Math.abs(rx * -tg.dz + rz * tg.dx);
      if (along >= -0.5 && along <= tg.radius && perp <= tg.halfWidth + 0.65) {
        ctx.hitTargetDirect(dmg, tg.skillName, '#f97316');
      }
    }
    return;
  }

  if (tg.kind === 'summon') {
    const heal = Math.round(m.maxHp * 0.04);
    m.hp = Math.min(m.maxHp, m.hp + heal);
    ctx.spawnFloatingText(m.x, m.z - 1.5, `+${heal} HP (TRIỆU HỒI)`, '#c084fc', false);
    return;
  }

  // aoe_ring / enrage_nova
  if (ctx.hasTarget && !ctx.isPointSafe(ctx.targetX, ctx.targetZ)) {
    if (Math.hypot(ctx.targetX - tg.x, ctx.targetZ - tg.z) <= tg.radius) {
      ctx.hitTargetDirect(dmg, tg.skillName, tg.color);
    }
  }
}

/** Vẽ vòng hào quang xoay dưới chân Siêu Quái (Elite) & Boss / Cuồng Nộ */
export function drawMobEliteBossAura(
  ctx: CanvasRenderingContext2D,
  m: MobEntity,
  screenX: number,
  screenY: number,
  s: number,
  animTime: number,
): void {
  if (m.hp <= 0) return;
  if (!m.isElite && !m.isBoss && !m.auraColor) return;

  const col = m.enraged ? '#ff2a55' : m.auraColor || (m.isBoss ? '#ef4444' : ELITE_MODIFIER.auraColor);
  const pulse = 0.88 + Math.sin(animTime * (m.enraged ? 9 : 4.8) + m.patrolPhase) * 0.12;
  const rx = (m.isBoss ? 34 : 23) * (m.scale ?? 1) * s * pulse;
  const ry = rx * 0.42;

  ctx.save();
  ctx.translate(screenX, screenY + 2 * s);
  ctx.fillStyle = m.enraged ? 'rgba(255, 42, 85, 0.22)' : m.isBoss ? 'rgba(239, 68, 68, 0.16)' : 'rgba(250, 204, 21, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = col;
  ctx.lineWidth = (m.isBoss ? 2.2 : 1.7) * s;
  ctx.setLineDash([6 * s, 4 * s]);
  ctx.lineDashOffset = -animTime * (m.enraged ? 48 : 24) * s;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

/** Vẽ cảnh báo đỏ trên mặt đất cho Boss telegraph & AI charger windup */
export function drawMobGroundWarning(
  ctx: CanvasRenderingContext2D,
  m: MobEntity,
  worldToScreen: (wx: number, wz: number) => { x: number; y: number },
  pxPerUnit: number,
): void {
  if (m.hp <= 0) return;

  // 1. Vạch đỏ cảnh báo húc của AI `charger`
  if (m.chargeState && m.chargeState.phase === 'windup') {
    const cs = m.chargeState;
    const progress = Math.min(1, cs.timer / Math.max(0.05, cs.dur));
    const p0 = worldToScreen(m.x, m.z);
    const lenPx = 8.2 * pxPerUnit;
    const halfW = 0.85 * pxPerUnit;
    const angle = Math.atan2(cs.dz, cs.dx);

    ctx.save();
    ctx.translate(p0.x, p0.y);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.18)';
    ctx.fillRect(0, -halfW, lenPx, halfW * 2);
    ctx.fillStyle = 'rgba(249, 115, 22, 0.36)';
    ctx.fillRect(0, -halfW, lenPx * progress, halfW * 2);
    ctx.strokeStyle = 'rgba(254, 202, 202, 0.88)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(0, -halfW, lenPx, halfW * 2);
    ctx.restore();
  }

  // 2. Vòng / Đường cảnh báo đỏ của Boss (`boss_pattern`)
  const tg = m.activeTelegraph;
  if (!tg) return;
  const progress = Math.min(1, tg.elapsed / Math.max(0.05, tg.dur));
  const p0 = worldToScreen(tg.x, tg.z);

  ctx.save();
  if (tg.kind === 'line_beam' || tg.kind === 'dash_slam') {
    const lenPx = (tg.kind === 'dash_slam' ? Math.min(tg.radius, 9.5) : tg.radius) * pxPerUnit;
    const halfW = tg.halfWidth * pxPerUnit;
    const angle = Math.atan2(tg.dz, tg.dx);
    ctx.translate(p0.x, p0.y);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
    ctx.fillRect(0, -halfW, lenPx, halfW * 2);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.44)';
    ctx.fillRect(0, -halfW, lenPx * progress, halfW * 2);
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, -halfW, lenPx, halfW * 2);
    if (tg.kind === 'dash_slam') {
      const endR = 3.2 * pxPerUnit;
      ctx.beginPath();
      ctx.arc(lenPx, 0, endR, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(239, 68, 68, ${(0.18 + 0.26 * progress).toFixed(2)})`;
      ctx.fill();
      ctx.stroke();
    }
  } else {
    // aoe_ring / enrage_nova / summon (vòng tròn đỏ lan từ tâm ra viền)
    const rPx = tg.radius * pxPerUnit;
    ctx.fillStyle = tg.kind === 'summon' ? 'rgba(192, 132, 252, 0.16)' : 'rgba(239, 68, 68, 0.16)';
    ctx.beginPath();
    ctx.ellipse(p0.x, p0.y, rPx, rPx * 0.72, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = tg.kind === 'summon' ? 'rgba(192, 132, 252, 0.34)' : 'rgba(239, 68, 68, 0.38)';
    ctx.beginPath();
    ctx.ellipse(p0.x, p0.y, rPx * progress, rPx * 0.72 * progress, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = tg.kind === 'summon' ? '#e9d5ff' : '#fca5a5';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.ellipse(p0.x, p0.y, rPx, rPx * 0.72, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}
