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


export function drawPlayerImpl(this: any, ctx: CanvasRenderingContext2D) {
    const p = this.worldToScreen(this.playerX, this.playerZ);
    // Tăng characterScale (+22% so với 1.15 → 1.40) để nhân vật cân đối với Đại Lục 13 khu & góc 1.0x mới
    const s = (this.pxPerUnit / 26) * 1.40;
    const isMoving = this.playerMoving;
    const flyLift = this.flyLiftCur;
    const isAirborneVisual = this.state.flying || this.flyLandTimer > 0;
    // Planted feet for real multi-frame sprites (zero floating when idle or walking!)
    const walkBob =
      this.state.race === 'saiyan' || this.state.race === 'namek' || this.state.race === 'earth' || this.state.race === 'frieza' || isAirborneVisual
        ? 0
        : isMoving
        ? Math.abs(Math.sin(this.animTime * 11)) * 3
        : 0;
    const race = RACES[this.state.race as RaceId];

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
        const def = APE_SKILL_SHEETS[this.apeSkillAnim.key as ApeSkillKey];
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
        const def = TRANSFORM_DEFS[this.transformForm as Exclude<TransformForm, 'none'>];
        const glowR = (4.5 + Math.sin(this.animTime * 6.5) * 1.8).toFixed(1);
        return `drop-shadow(1px 0 0 ${def.color}) drop-shadow(-1px 0 0 ${def.color}) drop-shadow(0 1px 0 ${def.color}) drop-shadow(0 -1px 0 ${def.color}) drop-shadow(0 0 ${glowR}px ${def.glow})`;
      })();

      const customHurtDef = this.transformForm !== 'none' ? FORM_HURT_SHEETS[this.transformForm as Exclude<TransformForm, 'none'>] : undefined;
      const customHurtImg = customHurtDef ? getFormWalkImg(customHurtDef.src) : null;
      const useCustomHurt = Boolean(customHurtDef && customHurtImg && customHurtImg.complete && customHurtImg.naturalWidth > 0);
      const hurtAtlas = getGokuHurtAtlas(this.state.gender === 'female');
      if ((this.playerDead || this.playerHurtTimer > 0) && (useCustomHurt || (hurtAtlas.complete && hurtAtlas.naturalWidth > 0))) {
        const hW = useCustomHurt ? customHurtDef!.cw : GOKU_HURT_W;
        const hH = useCustomHurt ? customHurtDef!.ch : GOKU_HURT_H;
        const hurtSrc: CanvasImageSource = useCustomHurt
          ? customHurtImg!
          : getTransformedGokuSprite(hurtAtlas, GOKU_HURT_W, GOKU_HURT_H, this.transformForm);
        const scaleH = (this.state.fused ? 124 : 112) * s;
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
      const scaleH = (this.state.fused ? 124 : 112) * s;
      const baseFootY = drawY;
      let flipX = false;

      // 7 Animation dáng Goku tung chiêu Xayda (cross-fade mượt + squash-stretch bám chân!)
      if (this.skillCastAnim && !isAirborneVisual && !this.transformSeq && !this.activeBeam) {
        const def = GOKU_SKILL_CAST_SHEETS[this.skillCastAnim.key as GokuSkillCastKey];
        const rawCastImg = getGokuSkillCastImg(this.skillCastAnim.key, this.state.gender === 'female');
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
          const puAtlas = getGokuPowerupAtlas(this.state.gender === 'female');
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
            const seqDef = TRANSFORM_DEFS[seq.targetForm as Exclude<TransformForm, 'none'>];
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
        const customMeleeDef = this.transformForm !== 'none' ? FORM_MELEE_SHEETS[this.transformForm as Exclude<TransformForm, 'none'>]?.[mKey] : undefined;
        const customMeleeImg = customMeleeDef ? getFormWalkImg(customMeleeDef.src) : null;
        const useCustomMelee = Boolean(customMeleeDef && customMeleeImg && customMeleeImg.complete && customMeleeImg.naturalWidth > 0);
        const mSheet = useCustomMelee ? customMeleeDef! : GOKU_MELEE_SHEETS[mKey];
        const mAtlas = useCustomMelee ? customMeleeImg! : getGokuMeleeV2(mKey, this.state.gender === 'female');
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
        const customKameSet = this.transformForm !== 'none' ? FORM_KAME_SHEETS[this.transformForm as Exclude<TransformForm, 'none'>] : undefined;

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
          const kp = getGokuKameSprites(this.state.gender === 'female');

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
            const kp = getGokuKameSprites(this.state.gender === 'female');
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
        const walkMeta = GOKU_WALK_ROWS[this.facingDir as keyof typeof GOKU_WALK_ROWS] || GOKU_WALK_ROWS.front;
        const walkSheet = GOKU_WALK_SHEETS[walkMeta.sheet];
        const walkAtlas = getGokuWalkV2(walkMeta.sheet, this.state.gender === 'female');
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
          const formMap = this.transformForm !== 'none' ? FORM_WALK_SHEETS[this.transformForm as Exclude<TransformForm, 'none'>] : undefined;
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
              const hovImg = getGokuFlySheet('hover', this.state.gender === 'female');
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
            const flyImg = getGokuFlySheet(flyKey, this.state.gender === 'female');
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
      const img = getNamekSprite(sheetKey, this.state.gender === 'female');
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
        const def = EARTH_SPRITE_SHEETS[sheetKey!];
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
      const sheetDef = EARTH_SPRITE_SHEETS[sheetKey!];
      const sheetImg = getEarthSprite(sheetKey!, this.state.gender === 'female');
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
      const { key: resolvedKey, img: fImg } = getFriezaSheetOrIdle(desiredKey, isGolden, this.state.gender === 'female');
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
      const tm = this.mobs.find((x: MobEntity) => x.id === this.targetedMobId && x.hp > 0);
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
export function drawRaceFlightImpl(this: any, ctx: CanvasRenderingContext2D,
    group: RaceFlyGroup,
    px: number,
    groundY: number,
    drawY: number,
    s: number,
    isMoving: boolean,
    flyLift: number,
    extraFilter: string): boolean {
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
    const img = getRaceFlyImg(group, dir, this.state.gender === 'female');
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

export function drawPlayerBuffFxImpl(this: any, ctx: CanvasRenderingContext2D, px: number, footY: number, s: number, bodyH: number) {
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

