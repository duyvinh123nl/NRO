// Auto-extracted system module from world2d.ts (Pure Refactor — 0 behavioral changes)
/* eslint-disable @typescript-eslint/no-explicit-any */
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
} from '../../types';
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
} from '../../data/gameData';
import type { RemotePlayerState } from '../../net/multiplayer';
import { SoundEngine } from '../sound';
import { KI_RAMPS, PixelFXLayer } from '../pixelfx';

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
} from '../worldAssets';
import {
  THEMES, type EnemyProjectile, type MobEntity, type RemotePlayerView, type Projectile, type TreeProp,
  type MushroomProp, type TuskProp, type DebrisParticle, type ScorchMark, type ThemePalette,
} from '../worldTypes';
import {
  buildBestiaryZoneMobs,
  computeMobIncomingDamage,
  drawMobEliteBossAura,
  drawMobGroundWarning,
  respawnBestiaryMob,
  stepMobBestiaryAi,
} from '../systems/mobBestiarySystem';
import {
  EARTH_ZONE_LAYOUTS,
  normalizeEarthZoneId,
  type CustomZoneLayout,
  type CustomZoneNpc,
} from '../../data/earthZoneLayouts';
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
} from '../systems/zoneSystem';


export function drawAimIndicatorImpl(this: any, ctx: CanvasRenderingContext2D) {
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
        const full = h.length === 3 ? h.split('').map((x: string) => x + x).join('') : h;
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

export function drawDragonCaveImpl(this: any, ctx: CanvasRenderingContext2D) {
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

export function getOccludedAlphaImpl(this: any, key: string, propX: number, propZ: number, halfW: number, behindDepth: number): number {
    const behind = this.playerZ < propZ && propZ - this.playerZ < behindDepth;
    const horiz = Math.abs(this.playerX - propX) < halfW;
    const target = behind && horiz ? 0.38 : 1.0;
    const cur = this.propAlpha.get(key) ?? 1.0;
    const next = cur + (target - cur) * 0.18;
    const clamped = Math.abs(next - target) < 0.005 ? target : next;
    this.propAlpha.set(key, clamped);
    return clamped;
  }

export function drawPixelFlameImpl(this: any, ctx: CanvasRenderingContext2D, x: number, y: number, ps: number, seed: number) {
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
export function drawSilhouetteShadowImpl(this: any, ctx: CanvasRenderingContext2D,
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
    alpha = 0.24) {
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

export function drawDragonTuskImpl(this: any, ctx: CanvasRenderingContext2D, tk: TuskProp) {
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

export function drawPixelLeafImpl(this: any, ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    ps: number,
    rotPhase: number,
    cMain: string,
    cDark: string,
    alpha: number) {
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

export function drawTreeImpl(this: any, ctx: CanvasRenderingContext2D, t: TreeProp, pal: ThemePalette, idx = 0) {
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

export function drawDragonBallImpl(this: any, ctx: CanvasRenderingContext2D, x: number, z: number, star: number) {
    const p = this.worldToScreen(x, z);
    const s = Math.max(0.75, this.pxPerUnit / 26);
    const bob = Math.sin(this.animTime * 4 + star) * 4.5 * s;
    const clampedStar = Math.max(1, Math.min(7, Math.round(star)));
    const url = `/assets/ui/drops/dragon_ball_${clampedStar}.png`;
    let img = this.dropIconCache.get(url);
    if (!img) {
      img = new Image();
      img.src = url;
      this.dropIconCache.set(url, img);
    }

    ctx.save();
    // Subtle ground contact shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath();
    ctx.ellipse(p.x, p.y + 2 * s, 12 * s, 5 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // Smooth vertical golden beacon beam fading upward
    const beamH = 104 * s;
    const beamGrad = ctx.createLinearGradient(p.x, p.y, p.x, p.y - beamH);
    beamGrad.addColorStop(0, 'rgba(251, 191, 36, 0.28)');
    beamGrad.addColorStop(0.55, 'rgba(251, 191, 36, 0.10)');
    beamGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(p.x - 10 * s, p.y - beamH, 20 * s, beamH);

    // Draw real 1-7 star Dragon Ball PNG sprite (with golden aura glow)
    const cy = p.y - 14 * s + bob;
    const size = 30 * s;
    ctx.shadowColor = 'rgba(251, 191, 36, 0.85)';
    ctx.shadowBlur = 14 * s;
    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, p.x - size / 2, cy - size / 2, size, size);
    } else {
      ctx.fillStyle = '#ff8800';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, cy, 13 * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

export function drawMobImpl(this: any, ctx: CanvasRenderingContext2D, m: MobEntity) {
    const p = this.worldToScreen(m.x, m.z);
    const isKameMob = m.spriteKind === 'kame_crab' || m.spriteKind === 'kame_pirate';
    const s = (this.pxPerUnit / 26) * (isKameMob ? 1.12 : 1.30);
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
          // Crisp 0.08s white impact flash + 10% squash-and-stretch recoil
          const u = Math.min(1, m.hitFlash / 0.22);
          const ease = u * u;
          col = 2;
          offX = -6 * s * ease;
          rot = -0.15 * ease;
          sx = 1 + 0.1 * ease;
          sy = 1 - 0.1 * ease;
          bright = m.hitFlash > 0.14 ? 3.2 : 1 + 0.4 * u;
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

        const mobScale = m.scale ?? 1;
        const sh = def.height * s * mobScale;
        const sw = sh * (cw / ch);
        const footPad = (10 / ch) * sh;
        const faceSign = m.facingX < 0 ? -1 : 1;

        // Vòng hào quang dưới chân Siêu Quái (Elite) & Boss / Cuồng Nộ
        drawMobEliteBossAura(ctx, m, p.x, p.y, s, this.animTime);

        // Vòng khóa mục tiêu xoay nhẹ + 4 dấu ngoặc định vị góc khi đang chọn quái/boss này
        if (m.hp > 0 && m.id === this.targetedMobId) {
          const tRx = (m.isBoss ? 42 : m.isElite ? 30 : 24) * mobScale * s;
          const tRy = tRx * 0.44;
          const colMain = m.isBoss ? '#fbbf24' : '#f87171';
          const colGlow = m.isBoss ? 'rgba(239, 68, 68, 0.24)' : 'rgba(248, 113, 113, 0.16)';
          ctx.save();
          ctx.translate(p.x, p.y + 2 * s);
          ctx.fillStyle = colGlow;
          ctx.beginPath();
          ctx.ellipse(0, 0, tRx, tRy, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = colMain;
          ctx.lineWidth = (m.isBoss ? 2.4 : 1.8) * s;
          ctx.setLineDash([8 * s, 5 * s]);
          ctx.lineDashOffset = this.animTime * 28 * s;
          ctx.beginPath();
          ctx.ellipse(0, 0, tRx, tRy, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
          // 4 dấu ngoặc định vị góc sắc nét
          const bw = tRx * 1.12;
          const bh = tRy * 1.16;
          const arm = Math.max(5, 7 * s);
          ctx.strokeStyle = m.isBoss ? '#fef08a' : '#fca5a5';
          ctx.lineWidth = (m.isBoss ? 2.2 : 1.7) * s;
          for (const [sxSign, sySign] of [[-1, -1], [1, -1], [-1, 1], [1, 1]] as const) {
            const cx = sxSign * bw;
            const cy = sySign * bh;
            ctx.beginPath();
            ctx.moveTo(cx - sxSign * arm, cy);
            ctx.lineTo(cx, cy);
            ctx.lineTo(cx, cy - sySign * arm * 0.65);
            ctx.stroke();
          }
          ctx.restore();
        }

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
        if (bright > 2.5) {
          ctx.filter = 'brightness(3.2) contrast(1.15) saturate(0.2)';
        } else if (bright > 1.02) {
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

export function drawNamekSummonImpl(
    this: any,
    ctx: CanvasRenderingContext2D,
    sm: { kind: 'tambourine' | 'cymbal'; x: number; z: number; hp: number; maxHp: number; life: number; hatchTimer: number; hatchDur: number; dirRow: number; moving: boolean; attackTimer: number }
  ) {
    const p = this.worldToScreen(sm.x, sm.z);
    const s = (this.pxPerUnit / 26) * 1.22;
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

export function drawNamekCloneImpl(
    this: any,
    ctx: CanvasRenderingContext2D,
    cl: { x: number; z: number; life: number; facingX: number; facingZ: number; moving: boolean; attackTimer: number }
  ) {
    const p = this.worldToScreen(cl.x, cl.z);
    const s = (this.pxPerUnit / 26) * 1.22;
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
export function drawRemotePlayerImpl(this: any, ctx: CanvasRenderingContext2D, rp: RemotePlayerView) {
    const p = this.worldToScreen(rp.x, rp.z);
    const s = (this.pxPerUnit / 26) * 1.40;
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

export function drawDiscipleImpl(this: any, ctx: CanvasRenderingContext2D) {
    const p = this.worldToScreen(this.discipleX, this.discipleZ);
    const s = (this.pxPerUnit / 26) * 1.40;
    const d = this.getActiveDisciple();
    const spriteKey = d?.sprite || (d?.faction && d.faction !== 'majin' ? d.faction : 'earth');
    const flyingFollow = this.state.flying || this.flyLandTimer > 0 || this.flyLiftCur > 1;
    const attacking = this.discipleAttackAnim > 0 || this.discipleAttackCd > 2.25;
    const flyLift = flyingFollow ? Math.max(0, this.flyLiftCur * 0.56) : 0;
    const altFrac = Math.min(1, flyLift / 44);

    ctx.save();
    ctx.fillStyle = `rgba(0,0,0,${(0.3 - altFrac * 0.12).toFixed(2)})`;
    ctx.beginPath();
    const shScale = 1 - altFrac * 0.34;
    ctx.ellipse(p.x + altFrac * 8 * s, p.y + 4 * s, 21 * s * shScale, 8.5 * s * shScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    let sheet: DiscipleSheetName;
    let flip = false;
    let frame: number;
    if (attacking) {
      sheet = 'combat';
      flip = this.discipleFace === 'left';
      frame = Math.floor(this.discipleAnimTime * 8) % 2;
    } else if (flyingFollow) {
      // Giữ dáng bay vững và chậm như sư phụ (hỗ trợ đủ 4 hướng: bay lên/xuống dùng fly_vert, bay ngang dùng combat)
      if (!this.discipleMoving) {
        sheet = 'combat';
        flip = this.discipleFace === 'left';
        frame = 2; // đứng bay lơ lửng (hover)
      } else {
        const pulse = this.discipleAnimTime % 2.4;
        const sub = pulse > 2.0 ? 1 : 0;
        if (this.discipleFace === 'down') {
          sheet = 'fly_vert';
          frame = sub; // 0..1: bay xuống
        } else if (this.discipleFace === 'up') {
          sheet = 'fly_vert';
          frame = 2 + sub; // 2..3: bay lên
        } else {
          sheet = 'combat';
          flip = this.discipleFace === 'left';
          frame = pulse > 2.18 ? 2 : 3; // bay ngang
        }
      }
    } else if (this.discipleFace === 'up') {
      sheet = 'walk_up';
      frame = this.discipleMoving ? Math.floor(this.discipleAnimTime * 9) % 4 : 0;
    } else if (this.discipleFace === 'left') {
      sheet = 'walk_right';
      flip = true;
      frame = this.discipleMoving ? Math.floor(this.discipleAnimTime * 9) % 4 : 0;
    } else if (this.discipleFace === 'right') {
      sheet = 'walk_right';
      frame = this.discipleMoving ? Math.floor(this.discipleAnimTime * 9) % 4 : 0;
    } else {
      sheet = 'walk_down';
      frame = this.discipleMoving ? Math.floor(this.discipleAnimTime * 9) % 4 : 0;
    }
    const img = getDiscipleSprite(spriteKey, sheet);
    const hoverBob = flyingFollow
      ? Math.sin(this.discipleAnimTime * (this.discipleMoving ? 3.2 : 2.4)) * (this.discipleMoving ? 1.6 : 2.6) * s
      : 0;
    const lift = flyLift * s - hoverBob;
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

    // Thanh HP đệ tử trên đầu (chỉ hiện khi đã mất máu hoặc đang bị hạ gục)
    const dHpMax = this.state.discipleMaxHp;
    if (dHpMax > 0 && d?.unlocked && !this.state.fused && this.state.discipleMode !== 'home') {
      const dHp = Math.max(0, Math.min(dHpMax, this.state.discipleHp));
      const pct = dHp / dHpMax;
      if (pct < 0.999) {
        const bw = 42 * s;
        const bh = Math.max(3, 4.5 * s);
        const bx = p.x - bw / 2;
        const by = p.y - 84 * s - lift;
        ctx.save();
        ctx.fillStyle = 'rgba(0,0,0,0.72)';
        ctx.fillRect(bx - 1.5, by - 1.5, bw + 3, bh + 3);
        ctx.fillStyle = pct > 0.5 ? '#4ade80' : pct > 0.25 ? '#fbbf24' : '#f87171';
        ctx.fillRect(bx, by, bw * pct, bh);
        ctx.strokeStyle = 'rgba(255,255,255,0.55)';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx - 1.5, by - 1.5, bw + 3, bh + 3);
        if (dHp <= 0) {
          const fs = Math.max(9, Math.round(9.5 * s));
          ctx.font = `900 ${fs}px "Segoe UI", system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.lineWidth = 3;
          ctx.strokeStyle = '#000';
          ctx.strokeText('HẠ GỤC', p.x, by - 3);
          ctx.fillStyle = '#f87171';
          ctx.fillText('HẠ GỤC', p.x, by - 3);
        }
        ctx.restore();
      }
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

