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


export function dispatchRaceSkillImpl(this: any, slotIndex: number, aimDir?: { dx: number; dz: number }, targetPos?: { x: number; z: number }) {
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
export function triggerNamekSkillImpl(this: any, slotIndex: number, aimDir?: { dx: number; dz: number }, targetPos?: { x: number; z: number }) {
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
export function setEarthCastAnimImpl(this: any, key: EarthSheetKey, dur: number, flipX: boolean) {
    this.earthCastAnim = { key, timer: 0, dur, flipX };
  }

export function triggerEarthSkillImpl(this: any, slotIndex: number, aimDir?: { dx: number; dz: number }, targetPos?: { x: number; z: number }) {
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
export function setFriezaCastAnimImpl(this: any, key: FriezaSheetKey, dur: number, flipX: boolean) {
    this.friezaCastAnim = { key, timer: 0, dur, flipX };
  }

export function triggerFriezaSkillImpl(this: any, slotIndex: number, aimDir?: { dx: number; dz: number }, targetPos?: { x: number; z: number }) {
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
          const oldMob = this.mobs.find((m: MobEntity) => m.id === this.friezaGrip?.mobId);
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

export function activateGiantNamekImpl(this: any) {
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

export function eatSenzuBeanImpl(this: any) {
    const senzu = this.state.bag.find((b: BagItem) => b.id === 'senzu');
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
export function refillDiscipleAfterSenzuImpl(this: any): void {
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

export function startSkillCastAnimImpl(this: any, key: ApeSkillKey, aimDir?: { dx: number; dz: number }) {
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

export function activateGiantApeImpl(this: any) {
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

export function selfDestructImpl(this: any) {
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

export function pickBindTargetImpl(this: any, maxDist: number): MobEntity | null {
    const locked = this.targetedMobId
      ? this.mobs.find(
          (m: MobEntity) => m.id === this.targetedMobId && m.hp > 0 && Math.hypot(m.x - this.playerX, m.z - this.playerZ) <= maxDist
        )
      : undefined;
    if (locked) return locked;
    return this.getNearestMob(maxDist);
  }

export function activateWhistleImpl(this: any) {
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
export function resetAllCooldownsImpl(this: any) {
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
export function clearTemporaryBuffsImpl(this: any) {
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
      const gm = this.mobs.find((m: MobEntity) => m.id === this.friezaGrip?.mobId);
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
export function updateSkillStatusImpl(this: any, dt: number) {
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
      const bm = this.mobs.find((m: MobEntity) => m.id === this.bindBeamFx?.mobId && m.hp > 0 && m.stunTimer > 0);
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
      const gm = this.mobs.find((m: MobEntity) => m.id === gr.mobId && m.hp > 0);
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
        const m = this.mobs.find((x: MobEntity) => x.id === id && x.hp > 0);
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
          const m = this.mobs.find((x: MobEntity) => x.id === id && x.hp > 0);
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
        .filter((m: MobEntity) => m.hp > 0 && Math.hypot(m.x - sm.x, m.z - sm.z) <= 18)
        .sort((a: MobEntity, b: MobEntity) => Math.hypot(a.x - sm.x, a.z - sm.z) - Math.hypot(b.x - sm.x, b.z - sm.z))[0];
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
        .filter((m: MobEntity) => m.hp > 0 && Math.hypot(m.x - cl.x, m.z - cl.z) <= 18)
        .sort((a: MobEntity, b: MobEntity) => Math.hypot(a.x - cl.x, a.z - cl.z) - Math.hypot(b.x - cl.x, b.z - cl.z))[0];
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
export function fireCadicOrbImpl(this: any) {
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

export function startKameBeamImpl(
    this: any,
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

