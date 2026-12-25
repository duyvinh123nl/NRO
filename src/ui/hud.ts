import {
  AUTO_REVIVE_DIAMOND_COST,
  BagItem,
  DiscipleMode,
  DiscipleSubTab,
  EquipSlot,
  FloatingDamage,
  GameState,
  InventoryTab,
  MinimapSnapshot,
  MobHudProjection,
  OptionTab,
  PanelId,
  RaceId,
  Rarity,
  SkillCategory,
} from '../types';
import { EARTH_ROADS, EARTH_ZONE_LAYOUTS } from '../data/earthZoneLayouts';
import {
  buildCompactSkillTooltip,
  buildPowerTierTooltip,
  canUpgradeSkillLevel,
  computeBuyableStatPointsFromTn,
  computeGearBonuses,
  computeProgressiveStatTnCost,
  countEquippedSetPieces,
  DEFAULT_KEYBINDS,
  DEFAULT_SETTINGS,
  formatKeyCode,
  matchesKeybind,
  saveGameSettings,
  getSkillBookOffer,
  getSkillEffectiveStats,
  getSkillMasteryInfo,
  getSkillProgressionMeta,
  getTotalUpgradedStatPoints,
  isSkillUnlockedByPower,
  MENTOR_BRANCH_BY_ID,
  MENTOR_BRANCHES,
  MENTOR_NODE_BY_ID,
  MENTOR_TREE_CONFIG,
  canInvestMentorNode,
  canRemoveMentorNode,
  getBranchSpentPoints,
  getNodeRank,
  getTotalSpentPoints,
  SKILL_MAX_LEVEL,
  type MentorBranchId,
  DISCIPLE_GEAR_SLOTS,
  DISCIPLE_SKILL_SLOT_LABELS,
  DISCIPLE_SKILL_UNLOCK_POWERS,
  DISCIPLE_TRAIN_ATK_PCT_PER_POINT,
  DISCIPLE_TRAIN_HP_PER_POINT,
  DISCIPLE_TRAIN_KI_PER_POINT,
  EQUIP_HEX_LAYOUT,
  EQUIP_HEX_SLOTS,
  EQUIP_SLOT_META,
  FRAMES,
  FUSION_REQ_DISCIPLE_POWER,
  FUSION_REQ_FUSED_POWER,
  FUSION_REQ_PLAYER_POWER,
  GEAR_RARITY_META,
  GEAR_SET_BONUSES,
  GEAR_TIERS,
  getDisciplePowerTierInfo,
  getFusionTitle,
  getGearCatalogById,
  getGearIconId,
  getGearIdFromBagItem,
  getPowerTierInfo,
  getSkillsForRace,
  isRaceTransformUnlocked,
  RACE_TRANSFORM_INFO,
  RACES,
  raceDisplayName,
  SET_ID_BY_RACE,
  splitGearDesc,
  TITLES,
  WAYPOINTS,
  type ActiveSetBonusInfo,
  getWaypointById,
  getWaypointWarpCost,
  getWaypointsForPlanet,
  getPlanetForZoneId,
  getPlanetRouteEdges,
  getSpaceRoutesFrom,
  PLANET_TABS,
  planetLabel,
  ZONE_CONNECTIONS,
  type PlanetId,
  type SpaceRoute,
  type Waypoint,
  type ZoneKind,
} from '../data/gameData';
import { CharacterPreview2D, getDisciplePortraitSrc, World2D } from '../engine/world2d';
import { SoundEngine } from '../engine/sound';
import {
  multiplayer,
  CHANNEL_CAPACITY,
  MAX_CHANNELS,
  parseChannelNumber,
  type ChannelStatusInfo,
  type MultiplayerUser,
} from '../net/multiplayer';
import { fmt, fmtCompact, getPortrait, ITEM_ICON_SRC, itemIcon, uiIcon, dragonBallImg, SKILL_ICON_SRC, skillIcon, gearIconHtml, bagGearIconId, svgIco } from './panels/uiHelpers';
import { buildAutoSettingsPanel, wireAutoPanelEvents } from './panels/autoPanel';
import { renderNpcDialogue, wireNpcDialogueEvents } from './panels/npcDialoguePanel';
import { MobileControls } from './panels/mobileControls';
import { buildMentorTreePanel, wireMentorPanelEvents } from './panels/mentorPanel';
import { buildWorldMapPanel, wireWorldMapPanelEvents } from './panels/worldMapPanel';
import {
  buildInventoryPanel,
  buildFashionTab,
  buildDiscipleTab,
  buildInvSetBoxHtml,
  hideItemTooltip,
  hideBagContextMenu,
  isValuableForConfirm,
  showBagContextMenu,
  runBagContextAction,
  positionItemTooltip,
  showItemTooltip,
  buildBagTooltipHtml,
  buildEquippedTooltipHtml,
  buildGearTooltipHtml,
  wireInventoryPanelEvents,
  type GearTooltipInfo,
} from './panels/inventoryPanel';



export class HUDController {
  private root: HTMLElement;
  private labelsRoot: HTMLElement;
  state: GameState;
  world: World2D;
  sound: SoundEngine;

  preview3d: CharacterPreview2D | null = null;
  private minimapCanvas: HTMLCanvasElement | null = null;
  private minimapScale = 1.45;
  private lastMinimapDrawAt = 0;
  private chatChannel: 'Khu vực' | 'Thế giới' | 'Bang hội' = 'Khu vực';
  mapZoom = 1;
  selectedWaypointId = 'kame_island';
  /** Tab hành tinh đang chọn ở Bản đồ phím M (null = tự mở theo hành tinh nhân vật đang đứng) */
  worldMapPlanet: PlanetId | null = null;
  mapFilters = {
    town: true, dungeon: true, warp: true, boss: true, bank: true, auction: true, shop: true, craft: true,
  };
  private lastSnap: MinimapSnapshot | null = null;
  private economyTab: 'forge' | 'wheel' | 'capsule' = 'forge';
  private economyMsg = '';
  private wheelAngle = 0;
  private wheelSpinning = false;
  private lastLootSig = '';
  private lastHotbarRace: RaceId | null = null;
  private lastWeatherIcon = '';
  private questTrackerCollapsed = false;
  private questLogTab: 'main' | 'side' | 'all' = 'main';
  private lastHpSig = '';
  private lastKiSig = '';
  lastNpcDlgSig = '';
  npcTypewriterTimer: number | null = null;
  private rebindingKey: string | null = null;
  autoTab: 'combat' | 'loot' = 'combat';
  selectedMentorNodeId = 'tank_t1_hp';
  private questBannerMsg = '';
  invBagFilter: 'all' | 'gear' | 'consumable' | 'material' | 'other' = 'all';
  invSearchQuery = '';
  invSearchOpen = false;
  invSelectedItemIdx = -1;
  invStatStep: '1' | '10' | 'max' = '1';
  itemTipEl: HTMLElement | null = null;
  /** Cải trang đang được chọn làm ngoại hình thời trang (Hình) */
  fashionLookGearId: string | null = null;
  /** Menu chuột phải trong túi đồ */
  bagCtxEl: HTMLElement | null = null;
  private mpOnline = false;
  private channelListCache: ChannelStatusInfo[] = [];
  private channelLoading = false;
  private channelCdTimer: ReturnType<typeof setTimeout> | null = null;
  private mobileControls: MobileControls | null = null;
  private onAccountLoaded?: (savedState: unknown, user?: MultiplayerUser) => void;
  private onSwitchCharacter?: () => void;

  constructor(
    root: HTMLElement,
    labelsRoot: HTMLElement,
    state: GameState,
    world: World2D,
    sound: SoundEngine,
    opts?: {
      onAccountLoaded?: (savedState: unknown, user?: MultiplayerUser) => void;
      onSwitchCharacter?: () => void;
    }
  ) {
    this.root = root;
    this.labelsRoot = labelsRoot;
    this.state = state;
    this.world = world;
    this.sound = sound;
    this.onAccountLoaded = opts?.onAccountLoaded;
    this.onSwitchCharacter = opts?.onSwitchCharacter;
    this.renderShell();
    this.bindGlobalKeys();
  }

  public showLoadingSplash(onDone: () => void) {
    const splash = document.createElement('div');
    splash.className = 'loading-splash';
    splash.innerHTML = `
      <div class="loading-card">
        <div class="brand-logo">NGỌC RỒNG <span>2D</span></div>
        <div style="font-size:12px;color:#94a3b8;font-weight:700">ĐANG VÀO THẾ GIỚI · HANG RỒNG (TOP-DOWN 2D)</div>
        <div style="margin-top:8px;font-weight:800;color:#fde047">${this.state.playerName} · ${RACES[this.state.race].name} BẬC ${this.state.tier}</div>
        <div class="loading-bar"><div class="loading-bar-fill" id="ld-fill" style="width:12%"></div></div>
        <div style="display:flex;justify-content:space-between;font-size:11px;color:#cbd5e1">
          <span id="ld-stage">Giai đoạn 1/8 · Khởi tạo Canvas 2D Top-Down...</span>
          <span id="ld-pct">12%</span>
        </div>
        <div style="margin-top:14px;font-size:12px;color:#bae6fd;border-top:1px solid rgba(255,255,255,0.1);padding-top:10px">
          Mẹo: <b>WASD</b> di chuyển 8 hướng, <b>E / Chuột trái</b> đánh combo, giữ <b>Q</b> đỡ đòn, <b>F</b> bay, <b>1–9 / Y</b> dùng chiêu thức, <b>0</b> ăn Đậu Thần.
        </div>
      </div>
    `;
    document.body.appendChild(splash);
    const stages = [
      'Giai đoạn 2/8 · Tải bản đồ Hang Rồng...',
      'Giai đoạn 4/8 · Tạo hình đầu rồng & đuốc lửa...',
      'Giai đoạn 6/8 · Triệu hồi đệ tử Krillin & quái...',
      'Giai đoạn 8/8 · Sẵn sàng!',
    ];
    let step = 0;
    const t = setInterval(() => {
      step++;
      const pct = Math.min(100, 12 + step * 22);
      const fill = splash.querySelector('#ld-fill') as HTMLElement;
      const st = splash.querySelector('#ld-stage') as HTMLElement;
      const pc = splash.querySelector('#ld-pct') as HTMLElement;
      if (fill) fill.style.width = `${pct}%`;
      if (st) st.textContent = stages[Math.min(stages.length - 1, step - 1)];
      if (pc) pc.textContent = `${pct}%`;
      if (pct >= 100) {
        clearInterval(t);
        setTimeout(() => {
          splash.classList.add('hidden');
          setTimeout(() => splash.remove(), 500);
          onDone();
        }, 180);
      }
    }, 180);
  }

  private bindGlobalKeys() {
    window.addEventListener('keydown', (e) => {
      if (document.body.classList.contains('login-flow-open')) return;
      if (this.rebindingKey) {
        e.preventDefault();
        e.stopPropagation();
        const targetAction = this.rebindingKey;
        const clearRebind = () => {
          this.rebindingKey = null;
          (window as unknown as { __nroRebindingKey?: boolean }).__nroRebindingKey = false;
        };
        if (e.code === 'Escape') {
          clearRebind();
          this.renderPanel();
          return;
        }
        // Chặn các phím hệ thống / phím số thanh chiêu / WASD di chuyển
        const forbidden = new Set([
          'Enter', 'Tab', 'Backspace', 'Delete', 'MetaLeft', 'MetaRight', 'CapsLock',
          'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
          'Digit0', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9',
        ]);
        if (forbidden.has(e.code)) {
          this.sound.guard();
          return;
        }
        const kb = this.state.settings.keybinds;
        const prevCode = kb[targetAction];
        // Nếu phím mới đang gán cho hành động khác -> hoán đổi để không trùng
        for (const [k, v] of Object.entries(kb)) {
          if (k !== targetAction && matchesKeybind(e.code, v)) {
            kb[k] = prevCode;
          }
        }
        kb[targetAction] = e.code;
        saveGameSettings(this.state.settings);
        clearRebind();
        this.sound.pickup();
        this.renderPanel();
        return;
      }

      const tag = (e.target as HTMLElement)?.tagName;
      if (e.code === 'Enter' && tag !== 'INPUT') {
        const inp = document.getElementById('chat-input') as HTMLInputElement | null;
        if (inp) { inp.focus(); e.preventDefault(); }
        return;
      }
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.code === 'Escape') (e.target as HTMLElement).blur();
        return;
      }
      if (e.code === 'Escape' && this.world.getActiveNpcDialogue()) {
        e.preventDefault();
        this.world.closeNpcDialogue();
        this.renderNpcDialogue();
        return;
      }
      if (e.code === 'Escape' && !this.state.activePanel && this.state.selectedTarget) {
        e.preventDefault();
        this.world.clearTarget();
        return;
      }
      if (e.code === 'Escape') {
        e.preventDefault();
        this.togglePanel('menu');
        return;
      }
      const kb = this.state.settings.keybinds;
      const panelBindings: [string, PanelId][] = [
        ['inventory', 'inventory'],
        ['skills', 'skills'],
        ['mentor', 'mentor_tree'],
        ['quests', 'quests'],
        ['map', 'worldmap'],
        ['radar', 'radar'],
        ['economy', 'economy'],
        ['senzu', 'senzu_tree'],
        ['options', 'options'],
      ];
      for (const [keyName, panelId] of panelBindings) {
        if (matchesKeybind(e.code, kb[keyName])) {
          e.preventDefault();
          this.togglePanel(panelId);
          return;
        }
      }
    });
  }

  public togglePanel(panel: PanelId) {
    this.rebindingKey = null;
    (window as unknown as { __nroRebindingKey?: boolean }).__nroRebindingKey = false;
    this.sound.click();
    const opening = this.state.activePanel !== panel;
    this.state.activePanel = opening ? panel : null;
    if (opening && panel === 'worldmap') {
      // Mặc định mở đúng hành tinh nhân vật đang đứng & chọn sẵn khu vực hiện tại
      this.worldMapPlanet = null;
      const here = getWaypointById(this.state.zoneId);
      if (here) this.selectedWaypointId = here.id;
    }
    this.renderPanel();
    this.updateNavHighlight();
  }

  private syncHpKiBars() {
    const maxHp = Math.max(1, Math.round(Number.isFinite(this.state.maxHp) ? this.state.maxHp : 1));
    const hp = Math.max(0, Math.min(maxHp, Math.round(Number.isFinite(this.state.hp) ? this.state.hp : 0)));
    const hpPct = Math.max(0, Math.min(100, Math.round((hp / maxHp) * 100)));
    const hpSig = `${hp}/${maxHp}`;
    if (hpSig !== this.lastHpSig) {
      this.lastHpSig = hpSig;
      const hpBar = document.getElementById('hud-hp-bar');
      const hpFill = document.getElementById('hud-hp-fill');
      const hpTxt = document.getElementById('hud-hp-txt');
      if (hpFill) hpFill.style.width = `${hpPct}%`;
      if (hpTxt) hpTxt.textContent = `${fmt(hp)} / ${fmt(maxHp)} (${hpPct}%)`;
      if (hpBar) {
        hpBar.classList.toggle('low-hp', hpPct <= 25);
        hpBar.title = `HP: ${fmt(hp)} / ${fmt(maxHp)} (${hpPct}%)`;
      }
      const mobHpFill = document.getElementById('mob-hp-fill');
      const mobHpTxt = document.getElementById('mob-hp-txt');
      if (mobHpFill) mobHpFill.style.width = `${hpPct}%`;
      if (mobHpTxt) mobHpTxt.textContent = `${fmt(hp)}/${fmt(maxHp)}`;
    }

    const maxKi = Math.max(1, Math.round(Number.isFinite(this.state.maxKi) ? this.state.maxKi : 1));
    const ki = Math.max(0, Math.min(maxKi, Math.round(Number.isFinite(this.state.ki) ? this.state.ki : 0)));
    const kiPct = Math.max(0, Math.min(100, Math.round((ki / maxKi) * 100)));
    const kiSig = `${ki}/${maxKi}`;
    if (kiSig !== this.lastKiSig) {
      this.lastKiSig = kiSig;
      const kiBar = document.getElementById('hud-ki-bar');
      const kiFill = document.getElementById('hud-ki-fill');
      const kiTxt = document.getElementById('hud-ki-txt');
      if (kiFill) kiFill.style.width = `${kiPct}%`;
      if (kiTxt) kiTxt.textContent = `${fmt(ki)} / ${fmt(maxKi)} (${kiPct}%)`;
      if (kiBar) {
        kiBar.title = `KI: ${fmt(ki)} / ${fmt(maxKi)} (${kiPct}%)`;
      }
      const mobKiFill = document.getElementById('mob-ki-fill');
      const mobKiTxt = document.getElementById('mob-ki-txt');
      if (mobKiFill) mobKiFill.style.width = `${kiPct}%`;
      if (mobKiTxt) mobKiTxt.textContent = `${fmt(ki)}/${fmt(maxKi)}`;
    }
  }

  public refreshBars() {
    const powerFill = document.getElementById('hud-power-fill');
    const tierPill = document.getElementById('hud-tier-pill');
    const avatarShell = document.getElementById('hud-avatar-shell');
    const karmaTxt = document.getElementById('hud-karma-txt');
    const zTitle = document.getElementById('hud-zone-title');
    const zSub = document.getElementById('hud-zone-sub');
    const autoBtn = document.getElementById('btn-autofarm');
    const avImg = document.getElementById('hud-avatar-img') as HTMLImageElement | null;
    const portraitSrc = getPortrait(this.state.race, this.state.gender);
    if (avImg) avImg.src = portraitSrc;
    const mobAvImg = document.getElementById('mob-avatar-img') as HTMLImageElement | null;
    if (mobAvImg) mobAvImg.src = portraitSrc;
    this.syncHotbarForRace();
    this.syncHotbarLockAndLevels();

    this.lastHpSig = '';
    this.lastKiSig = '';
    this.syncHpKiBars();
    this.syncDashSegments();
    this.renderNpcDialogue();
    this.mobileControls?.sync();

    const tierInfo = getPowerTierInfo(this.state.power);
    if (powerFill) {
      powerFill.style.width = `${tierInfo.pct}%`;
      if (powerFill.parentElement) {
        const tnVal = this.state.potential ?? 0;
        powerFill.parentElement.title = `${buildPowerTierTooltip(this.state.power)}\nSức mạnh hiện tại: ${fmt(this.state.power)} (${tierInfo.pct.toFixed(2)}%)\nTiềm năng: ${fmt(tnVal)}`;
      }
    }
    const powerPctEl = document.getElementById('hud-power-pct');
    if (powerPctEl) {
      powerPctEl.textContent = tierInfo.isMax ? 'MAX' : `${tierInfo.pct.toFixed(2)}%`;
    }
    // Đồng bộ trực tiếp thanh Sức mạnh & tiêu đề trong Túi đồ / Thời trang / Đệ tử nếu đang mở
    const invPowerSub = document.getElementById('inv-live-power-sub');
    if (invPowerSub) {
      invPowerSub.textContent = `${RACES[this.state.race].name.toUpperCase()} · ${fmt(this.state.power)} SỨC MẠNH`;
    }
    const invTierVal = document.getElementById('inv-live-tier-val');
    if (invTierVal) {
      invTierVal.textContent = `${fmt(this.state.power)} / ${tierInfo.isMax ? 'MAX' : fmt(tierInfo.next!.minPower)}`;
    }
    const invTierFill = document.getElementById('inv-live-tier-fill');
    if (invTierFill) {
      invTierFill.style.width = `${tierInfo.isMax ? 100 : tierInfo.pct}%`;
    }
    const dTierLive = getDisciplePowerTierInfo(this.state.disciplePower);
    const invDiscPow = document.getElementById('inv-live-disc-pow');
    if (invDiscPow) invDiscPow.textContent = fmt(this.state.disciplePower);
    const invDiscTierVal = document.getElementById('inv-live-disc-tier-val');
    if (invDiscTierVal) {
      invDiscTierVal.textContent = `${fmt(this.state.disciplePower)} / ${dTierLive.isMax ? 'MAX' : fmt(dTierLive.next!.minPower)}`;
    }
    const invDiscTierFill = document.getElementById('inv-live-disc-tier-fill');
    if (invDiscTierFill) {
      invDiscTierFill.style.width = `${dTierLive.isMax ? 100 : dTierLive.pct}%`;
    }
    // Đồng bộ trực tiếp Tiềm năng & Điểm mua được trong tab Chỉ số nếu đang mở
    const tnNow = Math.max(0, Math.floor(this.state.potential ?? 0));
    const spentPts = getTotalUpgradedStatPoints(this.state.stats);
    const tnBuy = computeBuyableStatPointsFromTn(tnNow, spentPts);
    const totalAvailPts = Math.max(0, this.state.statPoints) + tnBuy.buyable;
    const stPtsNum = document.getElementById('st-live-pts-num');
    if (stPtsNum) stPtsNum.textContent = fmt(totalAvailPts);
    const stPtsSub = document.getElementById('st-live-pts-sub');
    if (stPtsSub) {
      stPtsSub.textContent = `Tiềm năng ${fmt(tnNow)} · điểm kế ${fmt(tnBuy.nextCost)} TN · tối đa 619/chỉ số · ★★ +10% điểm chỉ số`;
    }
    const stTabBadge = document.getElementById('inv-stats-tab-badge');
    if (stTabBadge) stTabBadge.textContent = fmt(totalAvailPts);
    if (tierPill) {
      tierPill.textContent = `Bậc ${tierInfo.current.tier}`;
      tierPill.title = `Bậc ${tierInfo.current.tier} · ${tierInfo.current.name}`;
    }
    if (avatarShell) {
      avatarShell.title = `${this.state.playerName} · ${raceDisplayName(this.state.race)} · Bậc ${tierInfo.current.tier} (${fmt(this.state.power)} SM) — Nhấn để mở Hành trang [I]`;
    }
    if (karmaTxt) {
      const karmaSign = this.state.karma >= 0 ? `+${this.state.karma}` : `${this.state.karma}`;
      const karmaRole = this.state.karma >= 0 ? 'ANH HÙNG' : 'ÁC NHÂN';
      karmaTxt.textContent = `KARMA ${karmaSign} · ${karmaRole}`;
    }
    const wPower = document.getElementById('hud-wealth-power');
    const wZeni = document.getElementById('hud-wealth-zeni');
    const wDia = document.getElementById('hud-wealth-diamonds');
    if (wPower) {
      wPower.textContent = fmtCompact(this.state.power);
      wPower.parentElement?.setAttribute('title', `Sức mạnh: ${fmt(this.state.power)} (${tierInfo.current.name})`);
    }
    if (wZeni) {
      wZeni.textContent = fmtCompact(this.state.zeni);
      wZeni.parentElement?.setAttribute('title', `Vàng Zeni: ${fmt(this.state.zeni)}`);
    }
    if (wDia) {
      wDia.textContent = fmtCompact(this.state.diamonds);
      wDia.parentElement?.setAttribute('title', `Ngọc rồng: ${fmt(this.state.diamonds)}`);
    }
    if (zTitle) zTitle.textContent = this.state.zoneName;
    if (zSub) zSub.textContent = `◆ ${this.state.zoneSubtitle}`;
    const mmZone = document.getElementById('mm-zone-name');
    const curWpNow = getWaypointById(this.state.zoneId);
    if (mmZone) mmZone.textContent = curWpNow ? curWpNow.vietnameseName : this.state.zoneName;
    const mmPlanet = document.getElementById('mm-planet-name');
    if (mmPlanet) mmPlanet.textContent = planetLabel(getPlanetForZoneId(this.state.zoneId));
    const chBtn = document.getElementById('hud-ch-btn');
    if (chBtn) chBtn.textContent = `${this.state.channel} ▾`;
    const qtList = document.getElementById('hud-quest-tracker');
    if (qtList) {
      const visibleQs = this.state.quests
        .filter((q) => q.unlocked !== false && !q.claimed)
        .slice(0, 3);
      const totalActive = this.state.quests.filter((q) => q.unlocked !== false && !q.claimed).length;
      const bodyHtml = this.questTrackerCollapsed
        ? ''
        : visibleQs.length === 0
        ? `<div class="qt-empty" data-open-quests="1">${svgIco('check', 13)} Đã hoàn thành toàn bộ nhiệm vụ!</div>`
        : `<div class="qt-list">${visibleQs
            .map((q, idx) => {
              const pct = Math.max(0, Math.min(100, Math.round((q.progress / Math.max(1, q.target)) * 100)));
              const isPrimary = idx === 0;
              const ready = q.done && !q.claimed;
              return `
                <div class="qt-item ${isPrimary ? 'primary' : 'secondary'} ${ready ? 'ready-claim' : ''}" data-open-quests="1">
                  <div class="qt-item-top">
                    <span class="qt-ico ${q.type === 'main' ? 'main' : 'side'}">${ready ? svgIco('sparkle', 12) : q.type === 'main' ? svgIco('star', 12) : svgIco('scroll', 12)}</span>
                    <span class="qt-title">${q.title}</span>
                    <span class="qt-ratio ${ready ? 'done' : ''}">${q.progress}/${q.target}</span>
                  </div>
                  ${isPrimary ? `<div class="qt-desc">${q.objective}</div>` : ''}
                  <div class="qt-bar"><div class="qt-bar-fill ${ready ? 'done' : ''}" style="width:${pct}%"></div></div>
                  ${ready ? `<button class="qt-claim-btn" data-claim-quest="${q.id}">NHẬN THƯỞNG</button>` : ''}
                </div>
              `;
            })
            .join('')}</div>`;
      qtList.classList.toggle('collapsed', this.questTrackerCollapsed);
      qtList.innerHTML = `
        <div class="qt-head" id="btn-qt-toggle" title="Thu gọn / Mở rộng bảng nhiệm vụ">
          <span class="qt-head-left">
            <svg class="qt-head-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="15" y2="13"/></svg>
            <span>NHIỆM VỤ</span>
            <span class="qt-count">${totalActive}</span>
          </span>
          <span class="qt-head-right">
            <kbd class="qt-kbd" data-open-quests="1" title="Mở nhật ký nhiệm vụ (L)">L</kbd>
            <span class="qt-chev">${this.questTrackerCollapsed ? '▸' : '▾'}</span>
          </span>
        </div>
        ${bodyHtml}
      `;
      qtList.querySelector('#btn-qt-toggle')?.addEventListener('click', () => {
        this.questTrackerCollapsed = !this.questTrackerCollapsed;
        this.refreshBars();
      });
      qtList.querySelectorAll('[data-claim-quest]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const qid = (btn as HTMLElement).dataset.claimQuest;
          if (qid) this.claimQuestReward(qid);
        });
      });
      qtList.querySelectorAll('[data-open-quests]').forEach((el) => {
        el.addEventListener('click', (e) => {
          e.stopPropagation();
          this.togglePanel('quests');
        });
      });
    }
    if (autoBtn) autoBtn.classList.toggle('active', this.state.autoFarm);
    const activeTf = this.world.getTransformForm();
    (['kaioken', 'ssj', 'ssg', 'ui'] as const).forEach((f) => {
      const btn = document.getElementById(`tf-${f}`);
      if (btn) btn.classList.toggle('active', activeTf === f);
    });

    const potCnt = document.getElementById('cnt-pot');
    const senzuCnt = document.getElementById('cnt-senzu');
    const pot = this.state.bag.find((b) => b.id === 'hp_pot');
    const senzu = this.state.bag.find((b) => b.id === 'senzu');
    if (potCnt) potCnt.textContent = `${pot?.count ?? 0}`;
    if (senzuCnt) senzuCnt.textContent = `${senzu?.count ?? 0}`;

    if (this.state.activePanel === 'senzu_tree') {
      const mount = document.getElementById('panel-mount');
      if (mount && !mount.innerHTML) this.renderPanel();
    }

    this.refreshChat();
  }

  public refreshChat() {
    const log = document.getElementById('chat-log');
    if (!log) return;
    const chClass = (ch: string) =>
      ch === 'Hệ thống' ? 'ch-sys' : ch === 'Thế giới' ? 'ch-world' : ch === 'Bang hội' ? 'ch-guild' : 'ch-zone';
    const nowHm = () => {
      const d = new Date();
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    };
    log.innerHTML = this.state.chat
      .slice(-14)
      .map((m) => {
        if (!m.time) m.time = nowHm();
        return `<div class="chat-line"><span class="chat-ts">[${m.time}]</span> <span class="ch ${chClass(m.channel)}">[${m.channel}]</span> ${
          m.sender ? `<b class="chat-sender">${m.sender}:</b> ` : ''
        }<span class="chat-txt">${m.text}</span></div>`;
      })
      .join('');
    log.scrollTop = log.scrollHeight;
  }

  private syncDashSegments() {
    const kiSegs = document.getElementById('hud-ki-segs');
    if (!kiSegs) return;
    const { charges, max } = this.world.getDashCharges();
    const fullCount = Math.floor(charges);
    kiSegs.title = `Lướt [Shift]: ${fullCount}/${max} lượt`;
    Array.from(kiSegs.children).forEach((el, i) => {
      const segPct = Math.max(0, Math.min(100, (charges - i) * 100));
      const isFull = segPct >= 99.9;
      el.classList.toggle('on', isFull);
      el.classList.toggle('charging', !isFull && segPct > 0);
      const fill = el.querySelector<HTMLElement>('.ki-seg-fill');
      if (fill) fill.style.width = `${segPct.toFixed(1)}%`;
    });
  }

  public updateProjections(mobs: MobHudProjection[], damages: FloatingDamage[], snap: MinimapSnapshot) {
    this.syncHpKiBars();
    this.syncDashSegments();
    this.renderNpcDialogue();
    this.mobileControls?.sync();
    this.lastSnap = snap;
    const fpsEl = document.getElementById('hud-fps');
    if (fpsEl) {
      fpsEl.style.display = this.state.settings.showFps ? 'block' : 'none';
      fpsEl.textContent = `FPS ${snap.fps} · ${this.state.settings.graphicsPreset.toUpperCase()}`;
    }
    const atmo = this.world.getAtmosphereInfo();
    const clkEl = document.getElementById('mm-clock');
    const wthEl = document.getElementById('mm-weather');
    const wthBtn = document.getElementById('btn-weather');
    const wingFps = document.getElementById('hud-wing-fps');
    const wingClk = document.getElementById('hud-wing-clock');
    if (wingFps) wingFps.textContent = `${snap.fps}fps`;
    if (wingClk) wingClk.textContent = atmo.timeStr;
    if (clkEl) clkEl.textContent = `${atmo.icon} ${atmo.timeStr}`;
    if (wthEl) wthEl.textContent = `· ${atmo.weather}`;
    if (wthBtn && this.lastWeatherIcon !== atmo.icon) {
      this.lastWeatherIcon = atmo.icon;
      wthBtn.title = `Thời tiết hiện tại: ${atmo.weather} (${atmo.timeStr}) — Nhấn để đổi`;
      wthBtn.innerHTML = this.weatherSvg(atmo.icon);
    }

    let html = '';
    if (this.state.settings.overheadMobName || this.state.settings.overheadMobHp) {
      for (const m of mobs) {
        if (!m.visible) continue;
        const pct = Math.max(0, Math.min(100, (m.hp / m.maxHp) * 100));
        html += `<div class="mob-tag" style="left:${m.x}px;top:${m.y}px">`;
        if (this.state.settings.overheadMobName) html += `<div class="mob-name ${m.isBoss ? 'boss' : ''}">${m.name}</div>`;
        if (this.state.settings.overheadMobHp) html += `<div class="mob-hp-bg"><div class="mob-hp-fill ${m.isBoss ? 'boss' : ''}" style="width:${pct}%"></div></div>`;
        html += `</div>`;
      }
    }
    for (const d of damages) {
      let kindCls = '';
      if (d.kind === 'sm') kindCls = ' kind-sm';
      else if (d.kind === 'tn') kindCls = ' kind-tn';
      else if (/^[+-]\s*[\d.,]+.*\b(HP|KI)\b/i.test(d.text)) kindCls = ' kind-heal';
      else if (/[a-zA-ZÀ-ỹ]{3,}/.test(d.text) && !/^(CRIT|CHÍ MẠNG|NÉ|ĐỠ)/i.test(d.text.trim())) kindCls = ' kind-pickup';
      html += `<div class="dmg-float${d.isCrit ? ' crit' : ''}${kindCls}" style="left:${d.x}px;top:${d.y}px;color:${d.color};opacity:${Math.min(1, d.life * 1.4)}">${d.text}</div>`;
    }
    this.labelsRoot.innerHTML = html;

    // Cập nhật hiệu ứng hồi chiêu + số giây đếm ngược trên toàn bộ 10 ô chiêu thức (1..9 & 0)
    for (let idx = 0; idx < 10; idx++) {
      const btn = document.getElementById(`slot-${idx}`);
      const cdEl = document.getElementById(`cd-slot-${idx}`);
      if (!cdEl) continue;
      const info = this.world.getHotbarSlotCooldown(idx);
      if (info.rem > 0.02 && info.max > 0) {
        const doneDeg = Math.max(0, Math.min(360, (1 - info.rem / info.max) * 360));
        cdEl.style.display = 'flex';
        cdEl.style.setProperty('--cd-done', `${doneDeg.toFixed(1)}deg`);
        cdEl.textContent = info.rem >= 10 ? `${Math.ceil(info.rem)}` : info.rem.toFixed(1);
        btn?.classList.add('on-cd');
        btn?.classList.remove('cd-ready');
      } else {
        cdEl.style.display = 'none';
        if (btn?.classList.contains('on-cd')) {
          btn.classList.remove('on-cd');
          btn.classList.remove('cd-ready');
          void btn.offsetWidth;
          btn.classList.add('cd-ready');
        }
      }
    }

    // Update live Target Frame (60 FPS direct DOM updates, no full HUD re-render)
    const scEl = document.getElementById('hud-scouter');
    if (scEl) {
      const tgt = this.state.selectedTarget;
      if (tgt) {
        const hpPct = Math.max(0, Math.min(100, (tgt.hp / Math.max(1, tgt.maxHp)) * 100));
        scEl.style.display = 'flex';
        scEl.classList.toggle('boss', tgt.isBoss);
        scEl.classList.toggle('elite', !tgt.isBoss && tgt.isElite);
        scEl.classList.toggle('enraged', Boolean(tgt.enraged));

        const kindEl = document.getElementById('sc-kind');
        const nameEl = document.getElementById('sc-name');
        const tierEl = document.getElementById('sc-tier');
        const enrageEl = document.getElementById('sc-enrage');
        const hpFill = document.getElementById('sc-hp-fill');
        const hpTxt = document.getElementById('sc-hp-txt');
        const metaEl = document.getElementById('sc-meta');

        if (kindEl) {
          kindEl.textContent = tgt.isBoss ? 'BOSS' : tgt.isElite ? 'TINH ANH' : 'QUÁI';
          kindEl.className = `sc-kind ${tgt.isBoss ? 'boss' : tgt.isElite ? 'elite' : 'normal'}`;
        }
        if (nameEl) nameEl.textContent = tgt.name;
        if (tierEl) {
          tierEl.textContent = `Bậc ${tgt.powerTier}`;
          tierEl.className = `sc-tier t-${Math.min(7, Math.max(1, tgt.powerTier))}`;
        }
        if (enrageEl) enrageEl.style.display = tgt.enraged ? 'inline-flex' : 'none';
        if (hpFill) hpFill.style.width = `${hpPct.toFixed(1)}%`;
        if (hpTxt) hpTxt.textContent = `${fmt(tgt.hp)} / ${fmt(tgt.maxHp)} (${Math.round(hpPct)}%)`;
        if (metaEl) {
          const aiMap: Record<string, string> = {
            passive: 'Bị động',
            melee_chase: 'Cận chiến',
            charger: 'Húc mạnh',
            ranged_ki: 'Chưởng Ki',
            boss_pattern: 'Boss Chiêu AoE',
          };
          const aiLbl = aiMap[tgt.aiStyle || ''] || (tgt.isBoss ? 'Boss Chiêu AoE' : 'Cận chiến');
          metaEl.textContent = `SM ~${fmt(tgt.powerEstimate)} · ${aiLbl} · ${tgt.distance}m`;
        }
      } else {
        scEl.style.display = 'none';
      }
    }

    // Update live floating Loot Window when a dropped Loot Bag is open!
    const lootEl = document.getElementById('hud-loot-window');
    if (lootEl) {
      const bag = this.world.getOpenLootBag();
      const sig = bag ? `${bag.id}:${bag.items.length}:${bag.items.map((x) => x.id).join(',')}` : '';
      if (sig !== this.lastLootSig) {
        this.lastLootSig = sig;
        if (!bag) {
          lootEl.style.display = 'none';
          lootEl.innerHTML = '';
        } else {
          lootEl.style.display = 'flex';
          lootEl.innerHTML = `
            <div class="loot-head">
              <span>${bag.isBoss ? svgIco('crown', 14) : svgIco('gift', 14)} ${bag.sourceName}</span>
              <button class="loot-close" id="btn-loot-close">×</button>
            </div>
            <div class="loot-list">
              ${bag.items
                .map(
                  (it, idx) => `<button class="loot-item rarity-${it.rarity}" data-take-loot="${idx}">
                    <span class="loot-ico">${itemIcon(it.id, it.icon, 18)}</span>
                    <span class="loot-name">${it.name} <b>x${fmt(it.count)}</b></span>
                  </button>`
                )
                .join('')}
            </div>
            <button class="btn-gold loot-all-btn" id="btn-loot-all">Nhặt tất cả [G]</button>
          `;
          lootEl.querySelector('#btn-loot-close')?.addEventListener('click', () => this.world.closeLootBag());
          lootEl.querySelector('#btn-loot-all')?.addEventListener('click', () => this.world.takeAllLoot(bag.id));
          lootEl.querySelectorAll('[data-take-loot]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const i = Number((btn as HTMLElement).dataset.takeLoot);
              this.world.takeLootItem(bag.id, i);
            });
          });
        }
      }
    }

    this.drawMinimap(snap);
  }

  private drawMinimap(snap: MinimapSnapshot, force = false) {
    const cv = this.minimapCanvas;
    if (!cv) return;
    const now = performance.now();
    if (!force && now - this.lastMinimapDrawAt < 65) return;
    this.lastMinimapDrawAt = now;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const w = cv.width;
    const h = cv.height;
    const cx = w / 2;
    const cy = h / 2;
    const scale = this.minimapScale;

    ctx.clearRect(0, 0, w, h);

    // Tactical Dragon Radar / Open-World Terrain background
    const planet = getPlanetForZoneId(this.state.zoneId);
    const bgGrad = ctx.createRadialGradient(cx, cy, 8, cx, cy, w * 0.72);
    if (planet === 'namek') {
      bgGrad.addColorStop(0, '#0d2b2b');
      bgGrad.addColorStop(1, '#061318');
    } else if (planet === 'frieza_saiyan') {
      bgGrad.addColorStop(0, '#23172d');
      bgGrad.addColorStop(1, '#0b0c18');
    } else if (planet === 'divine') {
      bgGrad.addColorStop(0, '#1e243e');
      bgGrad.addColorStop(1, '#090e1c');
    } else {
      bgGrad.addColorStop(0, '#114a68');
      bgGrad.addColorStop(1, '#092b40');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Real open-world terrain shapes (islands, sandy shores, roads, major buildings & zone names) for Earth
    if (planet === 'earth') {
      const toMm = (wx: number, wz: number) => ({
        x: cx + (wx - snap.playerX) * scale,
        y: cy + (wz - snap.playerZ) * scale,
      });
      const layouts = Object.values(EARTH_ZONE_LAYOUTS);

      // 1) Draw islands / land masses with sandy shore border + lush green fill
      for (const z of layouts) {
        const shape = z.landShape;
        ctx.save();
        ctx.beginPath();
        if (shape.kind === 'polygon' && shape.points.length >= 3) {
          const p0 = toMm(shape.points[0].x, shape.points[0].z);
          ctx.moveTo(p0.x, p0.y);
          for (let i = 1; i < shape.points.length; i++) {
            const pi = toMm(shape.points[i].x, shape.points[i].z);
            ctx.lineTo(pi.x, pi.y);
          }
          ctx.closePath();
        } else if (shape.kind === 'ellipse') {
          const pc = toMm(shape.cx, shape.cz);
          ctx.ellipse(pc.x, pc.y, shape.rx * scale, shape.rz * scale, 0, 0, Math.PI * 2);
        }
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.38)';
        ctx.lineWidth = Math.max(4, 3.6 * scale);
        ctx.lineJoin = 'round';
        ctx.stroke();
        ctx.strokeStyle = '#d8be78';
        ctx.lineWidth = Math.max(2.2, 2.0 * scale);
        ctx.stroke();
        ctx.fillStyle = z.zoneId === 'paozu_forest' ? '#2f6a3c' : z.zoneId === 'kame_island' ? '#589b49' : '#4a8c4a';
        ctx.fill();
        ctx.restore();
      }

      // 2) Draw land roads / bridges connecting zones
      if (EARTH_ROADS.length) {
        ctx.save();
        ctx.strokeStyle = '#c9b176';
        ctx.lineWidth = Math.max(2.5, 2.8 * scale);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        for (const road of EARTH_ROADS) {
          if (road.length < 2) continue;
          ctx.beginPath();
          const r0 = toMm(road[0].x, road[0].z);
          ctx.moveTo(r0.x, r0.y);
          for (let i = 1; i < road.length; i++) {
            const ri = toMm(road[i].x, road[i].z);
            ctx.lineTo(ri.x, ri.y);
          }
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3) Draw major buildings (houses, windmills, gates) as crisp mini roof markers
      for (const z of layouts) {
        for (const pr of z.props) {
          if (pr.h < 7.5 || pr.sway) continue;
          const pp = toMm(pr.x, pr.z);
          if (pp.x < -8 || pp.x > w + 8 || pp.y < -8 || pp.y > h + 8) continue;
          const sz = Math.max(3.5, Math.min(8, pr.h * 0.45 * scale));
          ctx.fillStyle = pr.src.includes('kame_house') ? '#f472b6' : '#f59e0b';
          ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
          ctx.lineWidth = 1;
          ctx.fillRect(pp.x - sz / 2, pp.y - sz / 2, sz, sz);
          ctx.strokeRect(pp.x - sz / 2, pp.y - sz / 2, sz, sz);
        }
      }

      // 4) Zone short names on visible islands (or subtle edge direction label for off-screen islands)
      ctx.save();
      ctx.font = '700 9.5px "Be Vietnam Pro", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (const z of layouts) {
        const pc = toMm(z.center.x, z.center.z);
        const shortName = z.bannerTitle
          .replace(/^BỜ BIỂN\s+/i, '')
          .replace(/^RỪNG PAOZU.*/i, 'Rừng Paozu')
          .replace(/^LÀNG KHỞI HÀNH/i, 'Làng Khởi Hành')
          .replace(/^LÀNG ARU/i, 'Làng Aru')
          .replace(/^ĐẢO KAME/i, 'Đảo Kame');
        const inView = pc.x > 16 && pc.x < w - 16 && pc.y > 20 && pc.y < h - 18;
        if (inView) {
          ctx.lineWidth = 2.6;
          ctx.strokeStyle = 'rgba(6, 12, 24, 0.88)';
          ctx.strokeText(shortName, pc.x, pc.y - 10);
          ctx.fillStyle = z.zoneId === this.state.zoneId ? '#fde047' : '#e2e8f0';
          ctx.fillText(shortName, pc.x, pc.y - 10);
        } else {
          const ang = Math.atan2(pc.y - cy, pc.x - cx);
          const rx = cx + Math.cos(ang) * (w * 0.41);
          const ry = cy + Math.sin(ang) * (h * 0.41);
          ctx.fillStyle = 'rgba(250, 204, 21, 0.88)';
          ctx.lineWidth = 2.4;
          ctx.strokeStyle = 'rgba(6, 12, 24, 0.9)';
          ctx.strokeText(shortName, rx, ry);
          ctx.fillText(shortName, rx, ry);
        }
      }
      ctx.restore();
    }

    // Subtle moving tactical world-space grid
    const gridStep = 28;
    const offX = ((-snap.playerX * scale) % gridStep + gridStep) % gridStep;
    const offY = ((-snap.playerZ * scale) % gridStep + gridStep) % gridStep;
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let gx = offX; gx < w; gx += gridStep) {
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
    }
    for (let gy = offY; gy < h; gy += gridStep) {
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
    }
    ctx.stroke();

    // Subtle concentric Dragon Radar range rings + crosshairs
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
    ctx.lineWidth = 1;
    for (const r of [36, 70]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.11)';
    ctx.beginPath();
    ctx.moveTo(cx, 12);
    ctx.lineTo(cx, h - 12);
    ctx.moveTo(12, cy);
    ctx.lineTo(w - 12, cy);
    ctx.stroke();

    // Soft rotating radar sweep beam
    const sweepAngle = (now / 2600) % (Math.PI * 2);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(sweepAngle);
    const sweepGrad = ctx.createLinearGradient(0, 0, 82, 0);
    sweepGrad.addColorStop(0, 'rgba(56, 189, 248, 0.16)');
    sweepGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = sweepGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 92, -0.34, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Landmark (Cave / Kame House)
    const cavePx = cx + (snap.caveX - snap.playerX) * scale;
    const cavePy = cy + (snap.caveZ - snap.playerZ) * scale;
    if (cavePx > -16 && cavePx < w + 16 && cavePy > -16 && cavePy < h + 16) {
      ctx.save();
      ctx.translate(cavePx, cavePy);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fb923c';
      ctx.strokeStyle = '#090f1d';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(0, -5);
      ctx.lineTo(5, 0);
      ctx.lineTo(0, 5);
      ctx.lineTo(-5, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Mobs & Bosses
    for (const m of snap.mobs) {
      const mx = cx + (m.x - snap.playerX) * scale;
      const my = cy + (m.z - snap.playerZ) * scale;
      if (mx < 4 || mx > w - 4 || my < 4 || my > h - 4) continue;
      if (m.isBoss) {
        const pulse = 0.5 + 0.5 * Math.sin(now / 220);
        ctx.strokeStyle = `rgba(192, 132, 252, ${0.42 + pulse * 0.5})`;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.arc(mx, my, 7 + pulse * 2.5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#d8b4fe';
        ctx.strokeStyle = '#3b0764';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(mx, my - 5);
        ctx.lineTo(mx + 5, my);
        ctx.lineTo(mx, my + 5);
        ctx.lineTo(mx - 5, my);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else {
        ctx.fillStyle = '#f87171';
        ctx.strokeStyle = 'rgba(7, 11, 22, 0.9)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(mx, my, 3.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Dragon Balls (glowing amber-gold orbs)
    for (const b of snap.balls) {
      const bx = cx + (b.x - snap.playerX) * scale;
      const by = cy + (b.z - snap.playerZ) * scale;
      if (bx < 4 || bx > w - 4 || by < 4 || by > h - 4) continue;
      const pulse = 0.5 + 0.5 * Math.sin(now / 280);
      ctx.fillStyle = `rgba(250, 204, 21, ${0.22 + pulse * 0.2})`;
      ctx.beginPath();
      ctx.arc(bx, by, 6.5 + pulse * 1.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(bx, by, 3.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Disciple (cyan diamond)
    if (snap.disciple) {
      const dx = cx + (snap.disciple.x - snap.playerX) * scale;
      const dy = cy + (snap.disciple.z - snap.playerZ) * scale;
      ctx.fillStyle = '#38bdf8';
      ctx.strokeStyle = '#082f49';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(dx, dy - 3.8);
      ctx.lineTo(dx + 3.8, dy);
      ctx.lineTo(dx, dy + 3.8);
      ctx.lineTo(dx - 3.8, dy);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // NPCs (emerald square-diamond)
    for (const n of snap.npcs || []) {
      const nx = cx + (n.x - snap.playerX) * scale;
      const ny = cy + (n.z - snap.playerZ) * scale;
      if (Math.hypot(nx - cx, ny - cy) > 84) continue;
      ctx.fillStyle = '#4ade80';
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.rect(nx - 3.2, ny - 3.2, 6.4, 6.4);
      ctx.fill();
      ctx.stroke();
    }

    // Online players (aqua dots)
    for (const pl of snap.players || []) {
      const nx = cx + (pl.x - snap.playerX) * scale;
      const ny = cy + (pl.z - snap.playerZ) * scale;
      if (Math.hypot(nx - cx, ny - cy) > 84) continue;
      ctx.fillStyle = '#22d3ee';
      ctx.strokeStyle = '#083344';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(nx, ny, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Zone transition portals (gold directional chevrons along radar rim)
    for (const pt of snap.portals || []) {
      const rr = 72;
      const ax = cx + Math.cos(pt.angle) * rr;
      const ay = cy + Math.sin(pt.angle) * rr;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(pt.angle + Math.PI / 2);
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#422006';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -7);
      ctx.lineTo(5.5, 4);
      ctx.lineTo(0, 1.4);
      ctx.lineTo(-5.5, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Player directional chevron + subtle cyan FOV cone
    // playerYaw = atan2(moveDirX, moveDirZ), nên Canvas rotate(-playerYaw) để mũi tên (0, +7) khớp đúng cả 8 hướng
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-snap.playerYaw);
    const fovGrad = ctx.createRadialGradient(0, 0, 2, 0, 16, 22);
    fovGrad.addColorStop(0, 'rgba(125, 211, 252, 0.34)');
    fovGrad.addColorStop(1, 'rgba(125, 211, 252, 0)');
    ctx.fillStyle = fovGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 24, Math.PI * 0.3, Math.PI * 0.7);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#0284c7';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.lineTo(-5, -5.5);
    ctx.lineTo(0, -2.5);
    ctx.lineTo(5, -5.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private renderShell() {
    this.root.innerHTML = `
      <div class="hud-top-left">
        <div class="mob-vitals-card" id="mob-vitals-card">
          <button type="button" class="mob-hex-av" id="mob-avatar-btn" title="Hành trang & Nhân vật">
            <img id="mob-avatar-img" src="${getPortrait(this.state.race, this.state.gender)}" alt="Avatar" />
          </button>
          <div class="mob-vitals-bars">
            <div class="mob-vbar hp">
              <div class="mob-vbar-fill" id="mob-hp-fill" style="width:100%"></div>
              <span class="mob-vbar-lbl">HP</span>
              <span class="mob-vbar-txt" id="mob-hp-txt">${fmt(this.state.hp)}/${fmt(this.state.maxHp)}</span>
            </div>
            <div class="mob-vbar ki">
              <div class="mob-vbar-fill" id="mob-ki-fill" style="width:100%"></div>
              <span class="mob-vbar-lbl">KI</span>
              <span class="mob-vbar-txt" id="mob-ki-txt">${fmt(this.state.ki)}/${fmt(this.state.maxKi)}</span>
            </div>
          </div>
        </div>
        <div class="hud-top-left-row">
          <div class="karma-pill" title="Hệ thống đạo đức Karma">
            <svg class="hud-svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 7.1-1.01L12 2z"/></svg>
            <span id="hud-karma-txt">KARMA +${this.state.karma} · ANH HÙNG</span>
          </div>
          <span class="safe-pill">SAFE</span>
        </div>
        <div class="top-actions hud-glass-bar">
          <button class="icon-btn" id="btn-mp-auth" title="Đăng nhập / Đăng ký tài khoản lưu Cloud">
            <svg class="hud-svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>
            <span>Đăng nhập</span>
          </button>
          <button class="icon-btn" id="btn-mp-lb" title="Bảng Xếp Hạng Sức Mạnh Toàn Server">
            <svg class="hud-svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9H4a2 2 0 0 1-2-2V5h4m12 4h2a2 2 0 0 0 2-2V5h-4M6 4h12v6a6 6 0 0 1-12 0V4zM12 16v4m-4 0h8"/></svg>
            <span>BXH</span>
          </button>
          <button class="icon-btn accent-gold" id="btn-reset-cd" title="Reset hồi chiêu toàn bộ skill + đầy HP/KI để test nhanh">
            <svg class="hud-svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
            <span>CD</span>
          </button>
          <button class="icon-btn sq" id="btn-weather" title="Đổi Thời gian / Thời tiết (Nắng · Hoàng hôn · Đêm · Mưa giông)">
            <svg class="hud-svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>
          </button>
          <button class="icon-btn sq" id="btn-autofarm" title="Bật/tắt Auto Farm (Chuột phải: Cài đặt Auto)">
            <svg class="hud-svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="8" width="16" height="11" rx="2"/><path d="M12 4v4M9 13h.01M15 13h.01M9 16h6"/></svg>
          </button>
          <button class="icon-btn sq auto-cfg-btn" id="btn-autofarm-cfg" title="Cài Đặt Auto (Chiến Đấu · Nhặt Đồ)">
            <svg class="hud-svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
          </button>
          <button class="icon-btn sq mob-only-btn" id="mob-toggle-chat" title="Bật/tắt khung Chat">
            <svg class="hud-svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          </button>
          <button class="icon-btn sq mob-only-btn" id="mob-toggle-quest" title="Bật/tắt Nhiệm vụ">
            <svg class="hud-svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>
          </button>
          <button class="icon-btn sq" id="btn-fullscreen" title="Toàn màn hình">
            <svg class="hud-svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/></svg>
          </button>
        </div>
      </div>

      <div class="hud-top-center">
        <div class="zone-title" id="hud-zone-title">${this.state.zoneName}</div>
        <div class="zone-sub" id="hud-zone-sub">◆ ${this.state.zoneSubtitle}</div>
      </div>

      <div class="scouter-panel hud-interactive" id="hud-scouter" style="display:none">
        <div class="sc-top">
          <div class="sc-ident">
            <span class="sc-kind normal" id="sc-kind">QUÁI</span>
            <span class="sc-name" id="sc-name">Quái vật</span>
            <span class="sc-tier t-1" id="sc-tier">Bậc 1</span>
            <span class="sc-enrage" id="sc-enrage" style="display:none">CUỒNG NỘ</span>
          </div>
          <button type="button" class="sc-close" id="sc-close" title="Bỏ chọn mục tiêu (Esc)" aria-label="Bỏ chọn">×</button>
        </div>
        <div class="sc-hp-bar">
          <div class="sc-hp-fill" id="sc-hp-fill" style="width:100%"></div>
          <span class="sc-hp-txt" id="sc-hp-txt">100 / 100 (100%)</span>
        </div>
        <div class="sc-foot">
          <span id="sc-meta">SM ~1.200 · Cận chiến · 5m</span>
          <span class="sc-hint">[Tab] Đổi</span>
        </div>
      </div>

      <div class="hud-top-right">
        <div class="top-right-row">
          <div class="mob-quick-nav" aria-label="Menu nhanh Mobile">
            <button type="button" class="mob-qnav-btn nav-btn" data-panel="inventory" title="Túi đồ & Hành trang" aria-label="Túi đồ">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M7 6V5a5 5 0 0 1 10 0v1h2a2 2 0 0 1 2 2v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a2 2 0 0 1 2-2h2zm2 0h6V5a3 3 0 0 0-6 0v1zm-2 5v2h10v-2H7z"/></svg>
            </button>
            <button type="button" class="mob-qnav-btn nav-btn" data-panel="mentor_tree" title="Truyền Thụ Võ Đạo" aria-label="Truyền Thụ">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.1"><polygon points="12 2 20 7 20 17 12 22 4 17 4 7"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg>
            </button>
            <button type="button" class="mob-qnav-btn nav-btn" data-panel="skills" title="Chiêu thức & Biến hình" aria-label="Kỹ năng">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><path d="M12.5 2C13 6.2 9.5 8.5 9.5 12.2a3.8 3.8 0 0 0 7.2 1.7c.4 4.2-2.7 7.6-6.9 7.6-3.9 0-6.8-3-6.8-7 0-4.2 3.2-7.1 5.2-9.5.9-1 1.8-2 2.3-3h2z"/></svg>
            </button>
            <button type="button" class="mob-qnav-btn" id="mob-btn-disciple" title="Đệ Tử" aria-label="Đệ Tử">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M16 20a5 5 0 0 1 5-4.5"/></svg>
            </button>
            <button type="button" class="mob-qnav-btn nav-btn" data-panel="menu" title="Menu chính" aria-label="Menu">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg>
            </button>
          </div>
          <div class="top-right-col">
            <div class="minimap-unit">
              <div class="minimap-shell">
                <div class="minimap-n">N</div>
                <div class="minimap-wrap" id="btn-mm-open-map" title="Nhấn M để mở Bản đồ Thế giới">
                  <canvas id="minimap-canvas" width="212" height="176"></canvas>
                  <span class="mm-dir mm-dir-e" aria-hidden="true">E</span>
                  <span class="mm-dir mm-dir-w" aria-hidden="true">W</span>
                  <span class="mm-dir mm-dir-s" aria-hidden="true">S</span>
                  <span class="minimap-m-tag">M</span>
                </div>
                <div class="fps-pill" id="hud-fps">60fps</div>
              </div>
              <div class="minimap-meta">
                <div class="minimap-meta-row1">
                  <span class="minimap-meta-planet" id="mm-planet-name">${planetLabel(getPlanetForZoneId(this.state.zoneId))}</span>
                  <button type="button" class="ch-tag ch-tag-btn" id="hud-ch-btn" title="Bấm để chuyển Kênh (Khu 1 – Khu 5)">${this.state.channel} ▾</button>
                </div>
                <div class="minimap-meta-zone" id="mm-zone-name">${getWaypointById(this.state.zoneId)?.vietnameseName || this.state.zoneName}</div>
                <div class="minimap-meta-sub">
                  <span id="mm-clock">☀ 12:00</span>
                  <span id="mm-weather">· ${this.state.weather}</span>
                  <span class="online-dot" id="hud-online-dot">● ${this.state.onlineCount} online</span>
                </div>
              </div>
            </div>
            <div class="quest-tracker" id="hud-quest-tracker"></div>
          </div>
        </div>
      </div>

      <div class="hud-bottom-shell" role="region" aria-label="Thanh điều khiển HUD">
        <div class="hud-wing-left-bar" aria-hidden="true"></div>
        <div class="hud-wing-right-bar" aria-hidden="true"></div>

        <div class="hud-bottom-left hud-interactive">
          <div class="chat-tabs" role="tablist">
            <button type="button" class="chat-tab active" data-ch="Khu vực">Khu vực</button>
            <button type="button" class="chat-tab" data-ch="Thế giới">Thế giới</button>
            <button type="button" class="chat-tab" data-ch="Bang hội">Bang hội</button>
          </div>
          <div class="chat-log" id="chat-log"></div>
          <div class="chat-input-row">
            <div class="chat-input-wrap">
              <svg class="chat-input-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
              <input id="chat-input" placeholder="Enter trò chuyện · Tab đổi kênh..." autocomplete="off" />
              <button class="chat-send-btn" id="chat-send" title="Gửi tin nhắn (Enter)">
                <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>
            </div>
          </div>
        </div>

        <div class="hud-bottom-center">
          <svg class="cockpit-frame-svg" viewBox="0 0 860 156" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="cpBgGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#132138" stop-opacity="0.96"/>
                <stop offset="52%" stop-color="#0b1324" stop-opacity="0.98"/>
                <stop offset="100%" stop-color="#060a14" stop-opacity="0.99"/>
              </linearGradient>
              <linearGradient id="cpGoldGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#f7dfa0"/>
                <stop offset="45%" stop-color="#c89a4a"/>
                <stop offset="100%" stop-color="#7c5722"/>
              </linearGradient>
              <linearGradient id="cpCyanGrad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.25"/>
                <stop offset="50%" stop-color="#7dd3fc" stop-opacity="0.95"/>
                <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.25"/>
              </linearGradient>
              <linearGradient id="cpRedAccent" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#ef4444" stop-opacity="0"/>
                <stop offset="100%" stop-color="#f87171" stop-opacity="0.95"/>
              </linearGradient>
              <linearGradient id="cpBlueAccent" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.95"/>
                <stop offset="100%" stop-color="#38bdf8" stop-opacity="0"/>
              </linearGradient>
            </defs>
            <!-- Main sculpted armor plate (wide raised center collar cleanly encloses HP, Hex Portrait & KI) -->
            <path d="M 10 156 L 76 26 L 146 26 L 156 34 L 314 34 L 330 14 L 530 14 L 546 34 L 704 34 L 714 26 L 784 26 L 850 156 Z" fill="url(#cpBgGrad)"/>
            <!-- Outer metallic gold armor trim -->
            <path d="M 10 156 L 76 26 L 146 26 L 156 34 L 314 34 L 330 14 L 530 14 L 546 34 L 704 34 L 714 26 L 784 26 L 850 156" fill="none" stroke="url(#cpGoldGrad)" stroke-width="2.6" stroke-linejoin="miter"/>
            <!-- Heavy gold shoulder caps -->
            <path d="M 74 26 L 148 26 L 154 31 L 78 31 Z" fill="url(#cpGoldGrad)"/>
            <path d="M 712 26 L 786 26 L 782 31 L 706 31 Z" fill="url(#cpGoldGrad)"/>
            <!-- Bottom-left & bottom-right diagonal gold wing anchor brackets -->
            <path d="M 0 156 L 10 156 L 34 112 L 24 112 Z" fill="url(#cpGoldGrad)" opacity="0.9"/>
            <path d="M 860 156 L 850 156 L 826 112 L 836 112 Z" fill="url(#cpGoldGrad)" opacity="0.9"/>
            <!-- Inner glowing cyan edge rails along diagonal side walls -->
            <path d="M 22 150 L 82 34 L 144 34" fill="none" stroke="#38bdf8" stroke-width="1.2" opacity="0.65"/>
            <path d="M 838 150 L 778 34 L 716 34" fill="none" stroke="#38bdf8" stroke-width="1.2" opacity="0.65"/>
            <!-- Sleek red (HP) & cyan (KI) inner collar accents seated cleanly inside the raised gold bezel -->
            <path d="M 252 34 L 312 34 L 317 29 L 260 29 Z" fill="url(#cpRedAccent)" opacity="0.88"/>
            <path d="M 608 34 L 548 34 L 543 29 L 600 29 Z" fill="url(#cpBlueAccent)" opacity="0.88"/>
            <!-- Horizontal inner separator above skill slots -->
            <line x1="68" y1="84" x2="792" y2="84" stroke="url(#cpCyanGrad)" stroke-width="1" opacity="0.45"/>
          </svg>

          <div class="status-deck-wrap">
            <div class="status-deck-border">
              <div class="status-deck">
                <div class="bar-wrap bar-wrap-hp">
                  <div class="bar-head-row hp-head">
                    <span class="bar-head-lbl hp">HP</span>
                  </div>
                  <div class="bar-inline" id="hud-hp-bar">
                    <div class="hp-fill" id="hud-hp-fill" style="width:100%"></div>
                    <span class="bar-val-txt" id="hud-hp-txt">${fmt(this.state.hp)} / ${fmt(this.state.maxHp)} (100%)</span>
                  </div>
                  <div class="sub-strip-row hp-sub">
                    <span class="sub-strip-lbl">EXP</span>
                    <div class="power-strip"><div class="power-strip-fill" id="hud-power-fill" style="width:0%"></div></div>
                    <span class="sub-strip-pct" id="hud-power-pct">0.00%</span>
                  </div>
                </div>
                <div class="hex-spacer"></div>
                <div class="bar-wrap bar-wrap-ki">
                  <div class="bar-head-row ki-head">
                    <span class="bar-head-lbl ki">KI</span>
                  </div>
                  <div class="ki-bar-inline" id="hud-ki-bar">
                    <div class="ki-fill" id="hud-ki-fill" style="width:100%"></div>
                    <span class="bar-val-txt ki" id="hud-ki-txt">${fmt(this.state.ki)} / ${fmt(this.state.maxKi)} (100%)</span>
                  </div>
                  <div class="sub-strip-row ki-sub">
                    <div class="ki-segments" id="hud-ki-segs" title="Lướt [Shift]: 3/3 lượt">
                      <div class="ki-seg on"><div class="ki-seg-fill" style="width:100%"></div></div>
                      <div class="ki-seg on"><div class="ki-seg-fill" style="width:100%"></div></div>
                      <div class="ki-seg on"><div class="ki-seg-fill" style="width:100%"></div></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div class="hex-avatar-shell" id="hud-avatar-shell" role="button" tabindex="0" title="${this.state.playerName}">
              <div class="hex-avatar-border">
                <div class="hex-avatar-inner">
                  <img id="hud-avatar-img" src="${getPortrait(this.state.race, this.state.gender)}" alt="${this.state.playerName}" />
                </div>
              </div>
              <span class="tier-pill" id="hud-tier-pill">Bậc ${this.state.tier}</span>
            </div>
          </div>
          <div class="hotbar-dock">
            <button class="slot-btn dash" id="btn-dash" title="Lướt (Shift)">
              <span class="dash-face">
                <svg class="dash-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true">
                  <path d="M5 12h11m0 0-4-4m4 4-4 4M18 6l4 6-4 6" stroke-linecap="round" stroke-linejoin="round" />
                </svg>
                <span class="dash-txt">LƯỚT</span>
              </span>
              <span class="slot-key">SHIFT</span>
            </button>
            <div class="hotbar-row">
              ${Array.from({ length: 10 }, (_, i) => {
                const keyLbl = i === 9 ? '0' : `${i + 1}`;
                return `<button class="slot-btn" id="slot-${i}" draggable="true" data-hotbar-idx="${i}"><img class="slot-icon" src="" alt="" /><span class="slot-cnt" id="cnt-slot-${i}" style="display:none"></span><span class="slot-cd" id="cd-slot-${i}"></span><span class="slot-key">${keyLbl}</span></button>`;
              }).join('')}
            </div>
          </div>
        </div>

        <div class="hud-bottom-right-wrap">
          <div class="hud-wing-status-lip">
            <span class="wing-stat-signal">
              <svg viewBox="0 0 16 14" width="12" height="11" fill="currentColor" aria-hidden="true"><rect x="1" y="9" width="2.5" height="4" rx="0.5"/><rect x="5" y="6" width="2.5" height="7" rx="0.5"/><rect x="9" y="3" width="2.5" height="10" rx="0.5"/><rect x="13" y="0" width="2.5" height="13" rx="0.5" opacity="0.45"/></svg>
              <span id="hud-wing-fps">60fps</span>
            </span>
            <span class="wing-stat-sep">·</span>
            <span class="wing-stat-clock">
              <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
              <span id="hud-wing-clock">12:00</span>
            </span>
          </div>
          <div class="hud-wealth-dock" title="Sức mạnh & Tài sản">
            <div class="wealth-chip power" title="Sức mạnh">
              ${uiIcon('power', 12)}
              <span id="hud-wealth-power">${fmtCompact(this.state.power)}</span>
            </div>
            <div class="wealth-sub-row">
              <div class="wealth-chip zeni" title="Vàng Zeni">
                ${uiIcon('zeni', 11)}
                <span id="hud-wealth-zeni">${fmtCompact(this.state.zeni)}</span>
              </div>
              <div class="wealth-chip dia" title="Ngọc">
                ${uiIcon('diamond', 11)}
                <span id="hud-wealth-diamonds">${fmtCompact(this.state.diamonds)}</span>
              </div>
            </div>
          </div>
          <div class="hud-bottom-right nav-dock">
            <button class="nav-btn" data-panel="inventory" title="Hành trang & Đệ tử (I)"><svg class="nav-svg" viewBox="0 0 24 24" fill="currentColor"><path d="M7 6V5a5 5 0 0 1 10 0v1h2a2 2 0 0 1 2 2v11a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a2 2 0 0 1 2-2h2zm2 0h6V5a3 3 0 0 0-6 0v1zm-2 5v2h10v-2H7z"/></svg><small>I</small></button>
            <button class="nav-btn" data-panel="skills" title="Chiêu thức & Biến hình (T)"><svg class="nav-svg" viewBox="0 0 24 24" fill="currentColor"><path d="M12.5 2C13 6.2 9.5 8.5 9.5 12.2a3.8 3.8 0 0 0 7.2 1.7c.4 4.2-2.7 7.6-6.9 7.6-3.9 0-6.8-3-6.8-7 0-4.2 3.2-7.1 5.2-9.5.9-1 1.8-2 2.3-3h2z"/></svg><small>T</small></button>
            <button class="nav-btn" data-panel="mentor_tree" title="Truyền Thụ Võ Đạo (P)"><svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><polygon points="12 2 20 7 20 17 12 22 4 17 4 7"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg><small>P</small></button>
            <button class="nav-btn" data-panel="economy" title="Xưởng Rèn · Vòng Quay · Capsule (K)"><svg class="nav-svg" viewBox="0 0 24 24" fill="currentColor"><path d="M21.7 7.3a5.5 5.5 0 0 1-7.2 7.2l-6.9 6.9a2.1 2.1 0 0 1-3-3l6.9-6.9a5.5 5.5 0 0 1 7.2-7.2L15.6 7.4l2.9 2.9 3.2-3z"/></svg><small>K</small></button>
            <button class="nav-btn" data-panel="quests" title="Nhiệm vụ (L)"><svg class="nav-svg" viewBox="0 0 24 24" fill="currentColor"><path d="M5 3h11l4 4v14a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm10 1.5V8h3.5L15 4.5zM7 11v2h10v-2H7zm0 4v2h7v-2H7z"/></svg><small>L</small></button>
            <button class="nav-btn" data-panel="worldmap" title="Bản đồ thế giới (M)"><svg class="nav-svg" viewBox="0 0 24 24" fill="currentColor"><path d="M2 5.5 8.5 3l7 2.5L22 3v15.5L15.5 21l-7-2.5L2 21V5.5zm7 .4v10.8l6 2.1V8L9 5.9z"/></svg><small>M</small></button>
            <button class="nav-btn" data-panel="radar" title="Ra đa ngọc rồng (X)"><svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3" fill="currentColor"/><line x1="12" y1="3.5" x2="12" y2="9"/></svg><small>X</small></button>
            <button class="nav-btn" data-panel="menu" title="Menu chính (Esc)"><svg class="nav-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="18" x2="20" y2="18"/></svg><small>Esc</small></button>
          </div>
        </div>
      </div>

      <div class="loot-window hud-interactive" id="hud-loot-window" style="display:none"></div>
      <div class="npc-dlg-dock hud-interactive" id="hud-npc-dialogue" style="display:none"></div>
      <div class="mobile-controls" id="mobile-controls-root" style="display:none"></div>
      <div id="panel-mount"></div>
    `;

    this.minimapCanvas = document.getElementById('minimap-canvas') as HTMLCanvasElement;
    this.minimapCanvas?.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.15 : 0.87;
        this.minimapScale = Math.max(0.65, Math.min(2.6, this.minimapScale * factor));
        if (this.lastSnap) this.drawMinimap(this.lastSnap, true);
      },
      { passive: false }
    );
    document.getElementById('btn-mm-open-map')?.addEventListener('click', () => this.togglePanel('worldmap'));
    document.getElementById('hud-ch-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.openChannelPanel();
    });
    document.getElementById('sc-close')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.world.clearTarget();
      this.sound.click();
    });
    document.getElementById('hud-avatar-shell')?.addEventListener('click', () => this.togglePanel('inventory'));
    document.getElementById('mob-avatar-btn')?.addEventListener('click', () => this.togglePanel('inventory'));
    document.getElementById('mob-btn-disciple')?.addEventListener('click', () => {
      if (this.state.activePanel === 'inventory' && this.state.inventoryTab === 'disciple') {
        this.state.activePanel = null;
      } else {
        this.state.inventoryTab = 'disciple';
        this.state.activePanel = 'inventory';
      }
      this.renderPanel();
    });
    document.getElementById('mob-toggle-chat')?.addEventListener('click', () => {
      const on = document.body.classList.toggle('mob-chat-open');
      document.getElementById('mob-toggle-chat')?.classList.toggle('active', on);
      if (on) {
        document.body.classList.remove('mob-quest-open');
        document.getElementById('mob-toggle-quest')?.classList.remove('active');
      }
    });
    document.getElementById('mob-toggle-quest')?.addEventListener('click', () => {
      const on = document.body.classList.toggle('mob-quest-open');
      document.getElementById('mob-toggle-quest')?.classList.toggle('active', on);
      if (on) {
        document.body.classList.remove('mob-chat-open');
        document.getElementById('mob-toggle-chat')?.classList.remove('active');
      }
    });
    const mobRoot = document.getElementById('mobile-controls-root');
    if (mobRoot) this.mobileControls = new MobileControls(mobRoot, this.state, this.world);
    wireNpcDialogueEvents.call(this);
    this.root.querySelectorAll<HTMLElement>('.chat-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ch = (btn.dataset.ch || 'Khu vực') as 'Khu vực' | 'Thế giới' | 'Bang hội';
        this.setChatChannel(ch);
      });
    });

    document.getElementById('btn-reset-cd')?.addEventListener('click', () => {
      this.world.resetAllCooldowns();
    });

    document.getElementById('btn-weather')?.addEventListener('click', () => {
      this.world.cycleWeatherPreset();
    });

    const autoBtnEl = document.getElementById('btn-autofarm');
    autoBtnEl?.addEventListener('click', () => {
      this.state.autoFarm = !this.state.autoFarm;
      this.sound.click();
      this.state.chat.push({
        id: Date.now(),
        channel: 'Hệ thống',
        text: this.state.autoFarm
          ? `Đã BẬT Auto Farm (phạm vi ${this.world.autoSettings.rangePx}px).`
          : 'Đã TẮT Auto Farm.',
        time: '',
      });
      this.refreshBars();
    });
    autoBtnEl?.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      this.togglePanel('auto_settings');
    });
    document.getElementById('btn-autofarm-cfg')?.addEventListener('click', () => {
      this.togglePanel('auto_settings');
    });

    document.getElementById('btn-fullscreen')?.addEventListener('click', () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    });

    document.getElementById('btn-dash')?.addEventListener('click', () => this.world.triggerDash());
    let draggedHotbarIdx = -1;
    let droppedOnHotbar = false;
    const hotbarRowEl = document.querySelector<HTMLElement>('.hotbar-row');
    for (let i = 0; i < 10; i++) {
      const el = document.getElementById(`slot-${i}`);
      if (!el) continue;
      el.addEventListener('click', () => this.world.triggerHotbarSlot(i));
      el.addEventListener('mouseenter', () => this.showSkillTooltip(i, el));
      el.addEventListener('mouseleave', () => this.hideSkillTooltip());
      el.addEventListener('dragstart', (ev) => {
        if (!this.world.getHotbarEntry(i)) {
          ev.preventDefault();
          return;
        }
        draggedHotbarIdx = i;
        droppedOnHotbar = false;
        el.classList.add('dragging');
        this.hideSkillTooltip();
        ev.dataTransfer?.setData('text/plain', String(i));
      });
      el.addEventListener('dragover', (ev) => {
        ev.preventDefault();
        el.classList.add('drag-over');
      });
      el.addEventListener('dragleave', () => el.classList.remove('drag-over'));
      el.addEventListener('drop', (ev) => {
        ev.preventDefault();
        el.classList.remove('drag-over');
        droppedOnHotbar = true;
        const raw = ev.dataTransfer?.getData('text/plain');
        const fromIdx = raw !== undefined && raw !== '' ? Number(raw) : draggedHotbarIdx;
        if (!Number.isNaN(fromIdx) && fromIdx >= 0 && fromIdx < 10 && fromIdx !== i) {
          this.world.swapHotbarSlots(fromIdx, i);
          this.refreshBars();
        }
        draggedHotbarIdx = -1;
      });
      el.addEventListener('dragend', (ev) => {
        el.classList.remove('dragging');
        if (!droppedOnHotbar && draggedHotbarIdx >= 0) {
          // Kéo thả ra ngoài thanh chiêu -> tự động bỏ gán ô đó (để trống)
          const rect = hotbarRowEl?.getBoundingClientRect();
          const outside =
            !rect ||
            ev.clientX < rect.left - 8 ||
            ev.clientX > rect.right + 8 ||
            ev.clientY < rect.top - 8 ||
            ev.clientY > rect.bottom + 8;
          if (outside) {
            const id = this.world.getHotbarEntry(draggedHotbarIdx);
            if (id) {
              this.world.assignSkillToHotbar(id, null);
              this.refreshBars();
              if (this.state.activePanel === 'skills') this.renderPanel();
            }
          }
        }
        draggedHotbarIdx = -1;
        droppedOnHotbar = false;
      });
    }
    (['kaioken', 'ssj', 'ssg', 'ui'] as const).forEach((f) => {
      document.getElementById(`tf-${f}`)?.addEventListener('click', () => this.world.activateTransformForm(f));
    });

    document.querySelectorAll('.nav-btn[data-panel]').forEach((btn) => {
      btn.addEventListener('click', () => this.togglePanel((btn as HTMLElement).dataset.panel as PanelId));
    });

    const sendChat = () => {
      const inp = document.getElementById('chat-input') as HTMLInputElement;
      const text = inp.value.trim();
      if (!text) return;
      if (multiplayer.connected) {
        multiplayer.sendChat(this.chatChannel, text);
      } else {
        this.state.chat.push({ id: Date.now(), channel: this.chatChannel, sender: this.state.playerName, text, time: '' });
        this.refreshChat();
      }
      inp.value = '';
    };
    document.getElementById('btn-mp-auth')?.addEventListener('click', () => this.openAuthModal());
    document.getElementById('btn-mp-lb')?.addEventListener('click', () => this.openLeaderboardModal());
    document.getElementById('chat-send')?.addEventListener('click', sendChat);
    document.getElementById('chat-input')?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') sendChat();
      if (e.key === 'Tab') {
        e.preventDefault();
        const order: ('Khu vực' | 'Thế giới' | 'Bang hội')[] = ['Khu vực', 'Thế giới', 'Bang hội'];
        const next = order[(order.indexOf(this.chatChannel) + 1) % order.length];
        this.setChatChannel(next);
      }
    });

    this.refreshBars();
  }

  private setChatChannel(ch: 'Khu vực' | 'Thế giới' | 'Bang hội') {
    this.chatChannel = ch;
    this.root.querySelectorAll<HTMLElement>('.chat-tab').forEach((b) => {
      b.classList.toggle('active', b.dataset.ch === ch);
    });
    const inp = document.getElementById('chat-input') as HTMLInputElement | null;
    if (inp) inp.placeholder = `[${ch}] Enter trò chuyện · Tab đổi kênh...`;
  }

  private weatherSvg(icon: string): string {
    if (icon.includes('🌙') || icon.includes('☾')) {
      return `<svg class="hud-svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
    }
    if (icon.includes('🌧') || icon.includes('⛈') || icon.includes('🌩')) {
      return `<svg class="hud-svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 16.2A4.5 4.5 0 0 0 17.5 8h-1.8A7 7 0 1 0 4 14.9"/><path d="M8 19v2m4-2v2m4-2v2"/></svg>`;
    }
    if (icon.includes('🌅') || icon.includes('🌇')) {
      return `<svg class="hud-svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 10V3m-7.07 9.93 1.41-1.41m12.73 0 1.41 1.41M2 18h20M7 18a5 5 0 0 1 10 0"/></svg>`;
    }
    return `<svg class="hud-svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/></svg>`;
  }

  public setOnlineStatus(connected: boolean, count: number) {
    this.mpOnline = connected;
    const dot = document.getElementById('hud-online-dot');
    if (dot) {
      dot.textContent = connected ? `● ${count} online` : `○ Offline`;
      dot.style.color = connected ? '#4ade80' : '#94a3b8';
    }
    this.updateAuthButton();
  }

  public updateAuthButton() {
    const btn = document.getElementById('btn-mp-auth');
    if (!btn) return;
    const userSvg = `<svg class="hud-svg-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>`;
    if (multiplayer.user) {
      const dot = this.mpOnline ? `<span class="mp-status-dot"></span>` : '';
      btn.innerHTML = `${dot}${userSvg}<span>${multiplayer.user.playerName}</span>`;
      btn.classList.add('auth-logged');
    } else {
      btn.innerHTML = `${userSvg}<span>Đăng nhập</span>`;
      btn.classList.remove('auth-logged');
    }
  }

  private closeMpModal() {
    document.getElementById('mp-modal-root')?.remove();
  }

  private openAuthModal() {
    this.closeMpModal();
    this.sound.click();
    const wrap = document.createElement('div');
    wrap.id = 'mp-modal-root';
    wrap.className = 'mp-modal-backdrop';

    const renderLoggedIn = () => {
      const u = multiplayer.user!;
      wrap.innerHTML = `
        <div class="mp-modal">
          <div class="mp-head">
            <span>${svgIco('user', 15)} TÀI KHOẢN ONLINE</span>
            <button class="mp-x" id="mp-close">✕</button>
          </div>
          <div class="mp-body">
            <div class="mp-info-row"><span>Tài khoản:</span><b>${u.username}</b></div>
            <div class="mp-info-row"><span>Nhân vật:</span><b style="color:#fde047">${this.state.playerName}</b></div>
            <div class="mp-info-row"><span>Hành tinh:</span><b>${RACES[this.state.race]?.name || this.state.race}</b></div>
            <div class="mp-info-row"><span>Trạng thái:</span><b style="color:${this.mpOnline ? '#4ade80' : '#f87171'}">${this.mpOnline ? '🟢 Đang kết nối máy chủ' : '⚪ Offline'}</b></div>
            <div class="mp-msg" id="mp-msg"></div>
            <div class="mp-actions">
              <button class="mp-btn-primary" id="mp-save-now">${svgIco('check', 14)} Lưu Cloud ngay</button>
              <button class="mp-btn-danger" id="mp-logout">Đăng xuất</button>
            </div>
          </div>
        </div>`;
      wrap.querySelector('#mp-close')?.addEventListener('click', () => this.closeMpModal());
      wrap.querySelector('#mp-save-now')?.addEventListener('click', async () => {
        const msgEl = wrap.querySelector('#mp-msg') as HTMLElement;
        msgEl.textContent = 'Đang lưu...';
        const r = await multiplayer.saveState(this.state);
        msgEl.style.color = r.ok ? '#4ade80' : '#f87171';
        msgEl.textContent = r.ok ? '✓ Đã lưu tiến độ nhân vật lên máy chủ!' : (r.error || 'Lỗi lưu.');
      });
      wrap.querySelector('#mp-logout')?.addEventListener('click', () => {
        localStorage.removeItem('nro_mp_token');
        multiplayer.token = null;
        multiplayer.user = null;
        this.updateAuthButton();
        this.closeMpModal();
      });
    };

    let mode: 'login' | 'register' = 'login';
    const renderForm = () => {
      wrap.innerHTML = `
        <div class="mp-modal">
          <div class="mp-head">
            <span>${svgIco('dragon', 16)} NGỌC RỒNG ONLINE · MÁY CHỦ</span>
            <button class="mp-x" id="mp-close">✕</button>
          </div>
          <div class="mp-tabs">
            <button class="mp-tab ${mode === 'login' ? 'active' : ''}" data-m="login">Đăng nhập</button>
            <button class="mp-tab ${mode === 'register' ? 'active' : ''}" data-m="register">Đăng ký mới</button>
          </div>
          <div class="mp-body">
            <label class="mp-field">Tên đăng nhập
              <input id="mp-user" placeholder="vd: songoku99" autocomplete="username" />
            </label>
            <label class="mp-field">Mật khẩu
              <input id="mp-pass" type="password" placeholder="Tối thiểu 4 ký tự" autocomplete="current-password" />
            </label>
            ${mode === 'register' ? `
              <label class="mp-field">Tên nhân vật trong game
                <input id="mp-pname" placeholder="vd: SonGoku" value="${this.state.playerName}" />
              </label>
              <label class="mp-field">Chọn Hành Tinh
                <select id="mp-race">
                  <option value="saiyan" ${this.state.race === 'saiyan' ? 'selected' : ''}>Xayda (Goku)</option>
                  <option value="namek" ${this.state.race === 'namek' ? 'selected' : ''}>Namek (Piccolo)</option>
                  <option value="earth" ${this.state.race === 'earth' ? 'selected' : ''}>Trái Đất (Gohan)</option>
                  <option value="frieza" ${this.state.race === 'frieza' ? 'selected' : ''}>Frieza (Hoàng Đế Vũ Trụ)</option>
                </select>
              </label>
            ` : ''}
            <div class="mp-msg" id="mp-msg"></div>
            <div class="mp-actions">
              <button class="mp-btn-primary" id="mp-submit">${mode === 'login' ? `${svgIco('bolt', 14)} Vào Game Online` : `${svgIco('sparkle', 14)} Tạo Tài Khoản`}</button>
            </div>
          </div>
        </div>`;
      wrap.querySelector('#mp-close')?.addEventListener('click', () => this.closeMpModal());
      wrap.querySelectorAll('.mp-tab').forEach((el) => {
        el.addEventListener('click', () => {
          mode = (el as HTMLElement).dataset.m as 'login' | 'register';
          renderForm();
        });
      });
      wrap.querySelector('#mp-submit')?.addEventListener('click', async () => {
        const u = (wrap.querySelector('#mp-user') as HTMLInputElement).value.trim();
        const p = (wrap.querySelector('#mp-pass') as HTMLInputElement).value;
        const msgEl = wrap.querySelector('#mp-msg') as HTMLElement;
        msgEl.style.color = '#fde047';
        msgEl.textContent = 'Đang kết nối máy chủ...';
        const res = mode === 'login'
          ? await multiplayer.login(u, p)
          : await multiplayer.register(
              u,
              p,
              (wrap.querySelector('#mp-pname') as HTMLInputElement).value.trim() || u,
              (wrap.querySelector('#mp-race') as HTMLSelectElement).value
            );
        if (res.ok && res.token && res.user) {
          localStorage.setItem('nro_mp_token', res.token);
          this.onAccountLoaded?.(res.savedState, res.user);
          this.updateAuthButton();
          this.closeMpModal();
        } else {
          msgEl.style.color = '#f87171';
          msgEl.textContent = res.error || 'Đăng nhập thất bại.';
        }
      });
    };

    wrap.addEventListener('click', (e) => {
      if (e.target === wrap) this.closeMpModal();
    });
    if (multiplayer.user) renderLoggedIn();
    else renderForm();
    document.body.appendChild(wrap);
  }

  private async openLeaderboardModal() {
    this.closeMpModal();
    this.sound.click();
    const wrap = document.createElement('div');
    wrap.id = 'mp-modal-root';
    wrap.className = 'mp-modal-backdrop';
    wrap.innerHTML = `
      <div class="lb-shell" role="dialog" aria-modal="true" aria-label="Bảng Xếp Hạng Sức Mạnh Toàn Server">
        <div class="lb-header">
          <div class="lb-header-left">
            <div class="lb-header-ico">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
            </div>
            <div>
              <div class="lb-header-title">BẢNG XẾP HẠNG SỨC MẠNH <span class="lb-tag">TOÀN SERVER</span></div>
              <div class="lb-header-sub">Vinh danh các chiến binh có sức mạnh cao nhất vũ trụ</div>
            </div>
          </div>
          <div class="lb-header-acts">
            <button type="button" class="lb-refresh-btn" id="lb-refresh" title="Làm mới bảng xếp hạng">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
              <span>Làm mới</span>
            </button>
            <button type="button" class="panel-close-btn" id="mp-close" aria-label="Đóng bảng xếp hạng">✕</button>
          </div>
        </div>
        <div class="lb-body" id="mp-lb-body">
          <div class="lb-skeleton">
            <div class="lb-skel-podium"><span></span><span></span><span></span></div>
            <div class="lb-skel-row"></div>
            <div class="lb-skel-row"></div>
            <div class="lb-skel-row"></div>
          </div>
        </div>
        <div class="lb-footer" id="mp-lb-footer"></div>
      </div>`;

    const closeModal = () => {
      window.removeEventListener('keydown', onEsc);
      this.closeMpModal();
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.code === 'Escape') {
        e.preventDefault();
        closeModal();
      }
    };
    window.addEventListener('keydown', onEsc);
    wrap.querySelector('#mp-close')?.addEventListener('click', closeModal);
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap) closeModal();
    });
    document.body.appendChild(wrap);

    const raceInfo = (id: string) =>
      id === 'namek'
        ? { label: 'Namek', cls: 'namek' }
        : id === 'earth'
          ? { label: 'Trái Đất', cls: 'earth' }
          : id === 'frieza'
            ? { label: 'Frieza', cls: 'frieza' }
            : { label: 'Xayda', cls: 'saiyan' };

    const boltSvg = `<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor" aria-hidden="true"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8z"/></svg>`;
    const crownSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true"><path d="M3 18h18v2H3v-2zm0-2 2-10 4.5 4L12 4l2.5 6L19 6l2 10H3z"/></svg>`;

    const loadBoard = async () => {
      const body = wrap.querySelector('#mp-lb-body');
      const footer = wrap.querySelector('#mp-lb-footer');
      if (!body || !footer) return;

      const myName = this.state.playerName || 'Chiến Binh';
      const myRace = raceInfo(this.state.race);
      const renderFooter = (myRank: number | null) => {
        footer.innerHTML = `
          <div class="lb-me-left">
            <span class="lb-me-rank">${myRank ? `#${myRank}` : '—'}</span>
            <div>
              <div class="lb-me-name">${myName} <span class="lb-race-pill ${myRace.cls}">${myRace.label}</span></div>
              <div class="lb-me-sub">${myRank ? 'Thứ hạng hiện tại của bạn trên máy chủ' : 'Đăng nhập tài khoản để lưu hạng lên bảng toàn server'}</div>
            </div>
          </div>
          <div class="lb-me-stats">
            <span class="lb-pow">${boltSvg} ${fmt(this.state.power)}</span>
            <span class="lb-zeni">${uiIcon('zeni', 13)} ${fmt(this.state.zeni)}</span>
          </div>`;
      };
      renderFooter(null);

      const res = await multiplayer.fetchLeaderboard();
      if (!wrap.isConnected) return;
      if (!res.ok) {
        body.innerHTML = `
          <div class="lb-empty error">
            <svg viewBox="0 0 24 24" width="32" height="32" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            <strong>Không thể kết nối máy chủ BXH</strong>
            <p>${res.error || 'Vui lòng kiểm tra server multiplayer (cổng 3001) rồi thử lại.'}</p>
            <button type="button" class="npc-btn service" id="lb-retry">Thử lại ngay</button>
          </div>`;
        body.querySelector('#lb-retry')?.addEventListener('click', () => {
          body.innerHTML = `<div class="lb-skeleton"><div class="lb-skel-podium"><span></span><span></span><span></span></div><div class="lb-skel-row"></div><div class="lb-skel-row"></div></div>`;
          void loadBoard();
        });
        return;
      }
      if (res.leaderboard.length === 0) {
        body.innerHTML = `
          <div class="lb-empty">
            <svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>
            <strong>Chưa có võ sĩ nào ghi danh</strong>
            <p>Hãy đăng ký tài khoản để trở thành người đầu tiên chiếm ngôi TOP 1 toàn server!</p>
          </div>`;
        return;
      }

      const myRow = res.leaderboard.find((r) => r.playerName === myName);
      renderFooter(myRow?.rank ?? null);

      const top3 = res.leaderboard.slice(0, 3);
      // Sắp xếp bục vinh quang: #2 (trái) · #1 (giữa cao nhất) · #3 (phải)
      const podiumOrder = top3.length === 3 ? [top3[1], top3[0], top3[2]] : top3;
      const podiumHtml = `
        <div class="lb-podium">
          ${podiumOrder
            .map((row) => {
              const rc = raceInfo(row.race);
              const isMe = row.playerName === myName;
              const tierCls = row.rank === 1 ? 'gold' : row.rank === 2 ? 'silver' : 'bronze';
              return `
                <div class="lb-pod-card ${tierCls} ${isMe ? 'is-me' : ''}">
                  <div class="lb-pod-rank">${row.rank === 1 ? crownSvg : `#${row.rank}`}</div>
                  <div class="lb-pod-name" title="${row.playerName}">${row.playerName}${isMe ? ' <em class="lb-you">BẠN</em>' : ''}</div>
                  <span class="lb-race-pill ${rc.cls}">${rc.label}</span>
                  <div class="lb-pod-pow">${boltSvg} ${fmt(row.power)}</div>
                  <div class="lb-pod-zeni">${uiIcon('zeni', 12)} ${fmt(row.zeni)}</div>
                </div>`;
            })
            .join('')}
        </div>`;

      const rest = res.leaderboard.slice(3);
      const tableHtml =
        rest.length > 0
          ? `
            <div class="lb-table-head">
              <span>HẠNG</span>
              <span>VÕ SĨ</span>
              <span style="text-align:right">SỨC MẠNH</span>
              <span style="text-align:right">ZENI</span>
            </div>
            <div class="lb-list">
              ${rest
                .map((row) => {
                  const rc = raceInfo(row.race);
                  const isMe = row.playerName === myName;
                  return `
                    <div class="lb-row ${isMe ? 'is-me' : ''}">
                      <span class="lb-rank">#${row.rank}</span>
                      <span class="lb-player">
                        <strong>${row.playerName}</strong>
                        ${isMe ? '<em class="lb-you">BẠN</em>' : ''}
                        <span class="lb-race-pill ${rc.cls}">${rc.label}</span>
                      </span>
                      <span class="lb-pow">${boltSvg} ${fmt(row.power)}</span>
                      <span class="lb-zeni">${uiIcon('zeni', 12)} ${fmt(row.zeni)}</span>
                    </div>`;
                })
                .join('')}
            </div>`
          : '';

      body.innerHTML = `${podiumHtml}${tableHtml}`;
    };

    wrap.querySelector('#lb-refresh')?.addEventListener('click', () => {
      this.sound.click();
      const body = wrap.querySelector('#mp-lb-body');
      if (body) {
        body.innerHTML = `<div class="lb-skeleton"><div class="lb-skel-podium"><span></span><span></span><span></span></div><div class="lb-skel-row"></div><div class="lb-skel-row"></div></div>`;
      }
      void loadBoard();
    });

    await loadBoard();
  }

  private syncHotbarForRace() {
    this.lastHotbarRace = this.state.race;
  }

  /** Đồng bộ đủ 10 ô thanh chiêu (icon, số đậu, trạng thái khóa 🔒, badge Lv.X, ô trống) */
  private syncHotbarLockAndLevels() {
    const slots = this.world.getHotbarSlots();
    const senzuCnt = this.state.bag.find((b) => b.id === 'senzu')?.count ?? 0;
    for (let i = 0; i < 10; i++) {
      const btn = document.getElementById(`slot-${i}`);
      if (!btn) continue;
      btn.removeAttribute('title');
      const img = btn.querySelector<HTMLImageElement>('img.slot-icon');
      const cntEl = document.getElementById(`cnt-slot-${i}`);
      let badge = btn.querySelector<HTMLElement>('.slot-lv-badge');
      let emojiEl = btn.querySelector<HTMLElement>('.slot-emoji');
      const id = slots[i];

      if (!id) {
        btn.classList.add('slot-empty');
        btn.classList.remove('skill-locked');
        if (img) { img.style.display = 'none'; img.src = ''; }
        if (emojiEl) emojiEl.style.display = 'none';
        if (cntEl) cntEl.style.display = 'none';
        if (badge) badge.style.display = 'none';
        continue;
      }

      btn.classList.remove('slot-empty');
      if (id === 'senzu') {
        btn.classList.remove('skill-locked');
        if (img) {
          img.style.display = 'block';
          img.style.padding = '4px';
          img.src = '/assets/ui/icons/senzu.png';
          img.alt = 'Đậu Thần';
        }
        if (emojiEl) emojiEl.style.display = 'none';
        if (cntEl) {
          cntEl.style.display = 'flex';
          cntEl.textContent = String(senzuCnt);
        }
        if (badge) badge.style.display = 'none';
        continue;
      }

      const sk = this.state.skills.find((s) => s.id === id);
      if (!sk) {
        btn.classList.add('slot-empty');
        btn.classList.remove('skill-locked');
        if (img) img.style.display = 'none';
        if (emojiEl) emojiEl.style.display = 'none';
        if (cntEl) cntEl.style.display = 'none';
        if (badge) badge.style.display = 'none';
        continue;
      }

      if (cntEl) cntEl.style.display = 'none';
      const iconSrc = SKILL_ICON_SRC[sk.id];
      if (iconSrc && img) {
        img.style.display = 'block';
        img.style.padding = '0';
        img.src = iconSrc;
        img.alt = sk.name;
        if (emojiEl) emojiEl.style.display = 'none';
      } else {
        if (img) img.style.display = 'none';
        if (!emojiEl) {
          emojiEl = document.createElement('span');
          emojiEl.className = 'slot-emoji';
          btn.insertBefore(emojiEl, btn.firstChild);
        }
        emojiEl.style.display = 'flex';
        emojiEl.textContent = sk.icon || '✦';
      }

      const usable = this.world.isSkillUsable(sk) && isSkillUnlockedByPower(sk.id, this.state.power);
      btn.classList.toggle('skill-locked', !usable);
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'slot-lv-badge';
        btn.appendChild(badge);
      }
      badge.style.display = 'block';
      if (usable) {
        const lv = Math.max(1, Math.min(SKILL_MAX_LEVEL, Math.round(sk.level ?? 1)));
        badge.textContent = `Lv.${lv}`;
        badge.classList.remove('locked');
      } else {
        badge.innerHTML = isSkillUnlockedByPower(sk.id, this.state.power) ? svgIco('book', 11) : svgIco('lock', 11);
        badge.classList.add('locked');
      }
    }
  }

  private hideSkillTooltip() {
    document.getElementById('skill-tooltip-pop')?.remove();
  }

  private showSkillTooltip(barIndex: number, anchor: HTMLElement) {
    this.hideSkillTooltip();
    const assignedId = this.world.getHotbarEntry(barIndex);
    if (!assignedId) return;
    const keyLbl = barIndex === 9 ? '0' : `${barIndex + 1}`;
    const pop = document.createElement('div');
    pop.id = 'skill-tooltip-pop';
    pop.className = 'sk-tip';

    if (assignedId === 'senzu') {
      const senzu = this.state.bag.find((b) => b.id === 'senzu');
      const cnt = senzu?.count ?? 0;
      pop.innerHTML = `
        <div class="sk-tip-head">
          <div class="sk-tip-ico">${uiIcon('senzu', 26)}</div>
          <div class="sk-tip-title-wrap">
            <div class="sk-tip-name" style="color:#4ade80">Đậu Thần <kbd>${keyLbl}</kbd></div>
            <div class="sk-tip-tags"><span class="sk-tip-tag">Vật phẩm tiêu hao</span><span class="sk-tip-lv">Còn ${cnt} hạt</span></div>
          </div>
        </div>
        <div class="sk-tip-stats compact">
          <div><span>${svgIco('bolt', 12)} KI</span><b>0</b></div>
          <div><span>${svgIco('refresh', 12)} CD</span><b>0s</b></div>
          <div><span>${svgIco('heart', 12)} Hồi</span><b style="color:#4ade80">100%</b></div>
        </div>
        <div class="sk-tip-desc compact">Hồi đầy 100% HP & KI ngay lập tức · Kéo thả để đổi ô.</div>`;
    } else {
      const sk = this.world.getSkillForHotbarIndex(barIndex);
      if (!sk) return;
      const cd = this.world.getHotbarSlotCooldown(barIndex);
      const lv = Math.max(1, Math.min(SKILL_MAX_LEVEL, Math.round(sk.level ?? 1)));
      const masteryExp = Math.max(0, sk.masteryExp ?? 0);
      const tip = buildCompactSkillTooltip(sk.id, lv, masteryExp, this.state.power, sk.kiCost, sk.cooldown);
      const mast = getSkillMasteryInfo(sk.id, masteryExp);
      const eff = getSkillEffectiveStats(sk.id, lv, masteryExp, sk.kiCost, sk.cooldown);
      const icoHtml = SKILL_ICON_SRC[sk.id]
        ? `<img src="${SKILL_ICON_SRC[sk.id]}" alt="" />`
        : `<span>${sk.icon}</span>`;
      const tagsHtml = tip.tags.map((t) => `<span class="sk-tip-tag">${t.trim()}</span>`).join('');
      const usable = this.world.isSkillUsable(sk) && tip.unlocked;
      const bottomHtml = usable
        ? `<div class="sk-tip-mast">
            <div class="sk-tip-mast-top">
              <span style="color:${mast.tierColor};font-weight:800">${mast.tierName}</span>
              <b>${mast.pct}% · +${mast.dmgBonusPct}% ST</b>
            </div>
            <div class="sk-tip-mast-bar"><div class="sk-tip-mast-fill" style="width:${mast.pct}%;background:${mast.tierColor}"></div></div>
          </div>`
        : tip.unlocked
          ? `<div class="sk-tip-lock-line" style="color:#fde047;border-color:rgba(250,204,21,0.5);background:rgba(250,204,21,0.14)">${svgIco('book', 13)} Đủ SM — Mua Sách Lv.1 tại tab Sách Kỹ Năng (T)</div>`
          : `<div class="sk-tip-lock-line">${svgIco('lock', 13)} Mở ở mốc ${fmt(tip.unlockPower)} Sức mạnh</div>`;
      pop.innerHTML = `
        <div class="sk-tip-head">
          <div class="sk-tip-ico" style="border-color:${sk.color}">${icoHtml}</div>
          <div class="sk-tip-title-wrap">
            <div class="sk-tip-name" style="color:${sk.color}">${sk.name} <span class="sk-tip-lv">${tip.levelLabel}</span> <kbd>${keyLbl}</kbd></div>
            <div class="sk-tip-tags">${tagsHtml}</div>
          </div>
        </div>
        <div class="sk-tip-desc compact">${tip.shortDesc}</div>
        <div class="sk-tip-stats compact">
          <div><span>${svgIco('flame', 12)} ST</span><b style="color:#fde047">${eff.dmgMult}x</b></div>
          <div><span>${svgIco('bolt', 12)} KI</span><b>${eff.kiCost}</b></div>
          <div><span>${svgIco('refresh', 12)} CD</span><b>${eff.cooldown}s${cd.rem > 0.05 ? ` <em style="color:#f87171">(${cd.rem.toFixed(1)}s)</em>` : ''}</b></div>
        </div>
        ${bottomHtml}`;
    }

    document.body.appendChild(pop);
    const rect = anchor.getBoundingClientRect();
    const pr = pop.getBoundingClientRect();
    const left = Math.max(12, Math.min(window.innerWidth - pr.width - 12, rect.left + rect.width / 2 - pr.width / 2));
    const top = Math.max(12, rect.top - pr.height - 12);
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
  }

  buildInvSetBoxHtml(setInfo: ActiveSetBonusInfo | null, fallback: string): string {
    return buildInvSetBoxHtml.call(this, setInfo, fallback);
  }

  hideItemTooltip() { hideItemTooltip.call(this); }

  hideBagContextMenu() { hideBagContextMenu.call(this); }

  isValuableForConfirm(b: BagItem): boolean { return isValuableForConfirm.call(this, b); }

  showBagContextMenu(bagIndex: number, x: number, y: number) { showBagContextMenu.call(this, bagIndex, x, y); }

  runBagContextAction(idx: number, action: string) { runBagContextAction.call(this, idx, action); }

  positionItemTooltip(x: number, y: number) { positionItemTooltip.call(this, x, y); }

  showItemTooltip(kind: 'bag' | 'equipped', key: string | number, x: number, y: number) { showItemTooltip.call(this, kind, key, x, y); }

  buildBagTooltipHtml(bagIndex: number): string { return buildBagTooltipHtml.call(this, bagIndex); }

  buildEquippedTooltipHtml(slot: EquipSlot): string { return buildEquippedTooltipHtml.call(this, slot); }

  buildGearTooltipHtml(info: GearTooltipInfo): string { return buildGearTooltipHtml.call(this, info); }

  private updateNavHighlight() {
    document.querySelectorAll('.nav-btn[data-panel]').forEach((btn) => {
      btn.classList.toggle('open', (btn as HTMLElement).dataset.panel === this.state.activePanel);
    });
  }

  private destroyPreview() {
    if (this.preview3d) {
      this.preview3d.dispose();
      this.preview3d = null;
    }
  }

  renderNpcDialogue() {
    renderNpcDialogue.call(this);
  }

  renderPanel() {
    this.destroyPreview();
    this.hideItemTooltip();
    this.hideBagContextMenu();
    const mount = document.getElementById('panel-mount');
    if (!mount) return;
    if (!this.state.activePanel) {
      mount.innerHTML = '';
      return;
    }

    let content = '';
    if (this.state.activePanel === 'inventory') content = this.buildInventoryPanel();
    else if (this.state.activePanel === 'skills') content = this.buildSkillsPanel();
    else if (this.state.activePanel === 'quests') content = this.buildQuestsPanel();
    else if (this.state.activePanel === 'worldmap') content = this.buildWorldMapPanel();
    else if (this.state.activePanel === 'radar') content = this.buildRadarPanel();
    else if (this.state.activePanel === 'economy') content = this.buildEconomyPanel();
    else if (this.state.activePanel === 'senzu_tree') content = this.buildSenzuTreePanel();
    else if (this.state.activePanel === 'auto_settings') content = this.buildAutoSettingsPanel();
    else if (this.state.activePanel === 'mentor_tree') content = this.buildMentorTreePanel();
    else if (this.state.activePanel === 'channels') content = this.buildChannelsPanel();
    else if (this.state.activePanel === 'menu') content = this.buildMenuPanel();
    else if (this.state.activePanel === 'options') content = this.buildOptionsPanel();

    mount.innerHTML = `<div class="panel-overlay" id="panel-bg">${content}</div>`;
    if (this.state.settings.largePanels) {
      mount.querySelectorAll('.panel-box').forEach((b) => b.classList.add('large'));
    }
    mount.querySelector('#panel-bg')?.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).id === 'panel-bg') this.togglePanel(null);
    });
    mount.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => this.togglePanel(null)));
    this.wirePanelEvents(mount);
  }

  headerHtml(title: string, extra = '') {
    return `
      <div class="panel-head">
        <div>
          <div class="panel-title">${title}</div>
          ${extra}
        </div>
        <div class="currency-strip">
          <span>${uiIcon('zeni', 16)} ${fmt(this.state.zeni)} Z</span>
          <span>${uiIcon('diamond', 16)} ${fmt(this.state.diamonds)}</span>
          <button class="close-btn" data-close="1">×</button>
        </div>
      </div>
    `;
  }

  private buildInventoryPanel(): string {
    return buildInventoryPanel.call(this);
  }

  buildFashionTab(fmtCompact: (n: number) => string): string {
    return buildFashionTab.call(this, fmtCompact);
  }

  buildDiscipleTab(): string {
    return buildDiscipleTab.call(this);
  }

  private buildSkillsPanel(): string {
    const cats: { id: SkillCategory; label: string; svg: string }[] = [
      {
        id: 'melee',
        label: 'CẬN CHIẾN',
        svg: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/></svg>`,
      },
      {
        id: 'ki',
        label: 'ĐẠN KI',
        svg: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
      },
      {
        id: 'support',
        label: 'HỖ TRỢ',
        svg: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
      },
      {
        id: 'transform',
        label: 'BIẾN HÌNH',
        svg: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M12 2c.5 4.5-3 6.5-3 10.5a4.5 4.5 0 0 0 9 0c0-3-2-5-3-7.5-.5 2-2 3-3 1.5z"/></svg>`,
      },
      {
        id: 'books',
        label: 'SÁCH KỸ NĂNG',
        svg: `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
      },
    ];

    const isBooksTab = this.state.skillTab === 'books';
    const list = isBooksTab
      ? this.state.skills
      : this.state.skills.filter((s) => s.category === this.state.skillTab);
    const totalSkills = this.state.skills.length;
    const unlockedCount = this.state.skills.filter((s) => this.world.isSkillUsable(s)).length;
    const tfInfo = RACE_TRANSFORM_INFO[this.state.race];
    const tfUnlocked = isRaceTransformUnlocked(this.state.race, this.state.scouterPower);
    const tfActive = this.world.getTransformForm() !== 'none';
    const tfMeta: Record<RaceId, { color: string; desc: string }> = {
      saiyan: { color: '#facc15', desc: 'Hào quang vàng rực · tăng mạnh Sức đánh & tốc độ ra đòn' },
      namek: { color: '#4ade80', desc: 'Hóa khổng lồ Namek · tăng máu tối đa, hồi phục & tầm đánh' },
      earth: { color: '#f87171', desc: 'Khai mở Giới Vương Quyền · bùng nổ tốc độ & sát thương' },
      frieza: { color: '#fbbf24', desc: 'Hình thái Hoàng Kim · uy lực chưởng Ki tối thượng' },
    };
    const tfStyle = tfMeta[this.state.race] || tfMeta.saiyan;

    const headerSub = `
      <span class="sk-head-badges">
        <span class="sk-race-badge">${raceDisplayName(this.state.race).toUpperCase()}</span>
        <span class="sk-count-pill">${unlockedCount} / ${totalSkills} ĐÃ MỞ</span>
      </span>`;

    const tfHeroHtml = `
      <div class="sk-tf-banner ${tfUnlocked ? 'unlocked' : 'locked'} ${tfActive ? 'active' : ''}" style="--tf-col:${tfStyle.color}">
        <div class="sk-tf-left">
          <div class="sk-tf-crest" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2c.5 4.5-3 6.5-3 10.5a4.5 4.5 0 0 0 9 0c0-3-2-5-3-7.5-.5 2-2 3-3 1.5z"/></svg>
          </div>
          <div class="sk-tf-info">
            <div class="sk-tf-title-row">
              <span class="sk-tf-kicker">BIẾN HÌNH TỐI THƯỢNG</span>
              <span class="sk-tf-name">${tfInfo.name}</span>
              <kbd class="sk-keycap">C</kbd>
            </div>
            <div class="sk-tf-desc">${tfStyle.desc} · Yêu cầu: <b>${fmt(tfInfo.minScouter)} LC</b></div>
          </div>
        </div>
        <div class="sk-tf-right">
          ${
            tfUnlocked
              ? `<button class="sk-tf-btn ${tfActive ? 'active' : ''}" data-cast="ssj_gold">${tfActive ? '✦ ĐANG KÍCH HOẠT' : '▶ BIẾN HÌNH [C]'}</button>`
              : `<span class="sk-tf-lock">
                  <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                  Chưa đạt ${fmt(tfInfo.minScouter)} LC
                </span>`
          }
        </div>
      </div>`;

    const cardsHtml =
      list.length === 0
        ? `<div class="sk-empty">Chưa có chiêu thức trong mục này.</div>`
        : list
            .map((s) => {
              const powerUnlocked = isSkillUnlockedByPower(s.id, this.state.power);
              const learned = this.world.isSkillUsable(s);
              const meta = getSkillProgressionMeta(s.id);
              const lv = Math.max(1, Math.min(SKILL_MAX_LEVEL, Math.round(s.level ?? 1)));
              const mExp = Math.max(0, s.masteryExp ?? 0);
              const mast = getSkillMasteryInfo(s.id, mExp);
              const eff = getSkillEffectiveStats(s.id, lv, mExp, s.kiCost, s.cooldown);

              if (isBooksTab) {
                const offer = getSkillBookOffer(s.id, learned, lv, this.state.power);
                const canZeni = offer.zeniCost !== null && this.state.zeni >= offer.zeniCost;
                const canDia = this.state.diamonds >= offer.diamondCost;
                const bookAction =
                  offer.mode === 'max'
                    ? `<span class="sk-max-tag">${svgIco('star', 12)} ĐÃ HỌC TỐI ĐA Lv.${SKILL_MAX_LEVEL}</span>`
                    : !offer.powerMet
                      ? `<span class="sk-req-tag">${svgIco('lock', 12)} Cần ${fmtCompact(offer.reqPower)} SM để mở bán Lv.${offer.targetLevel}</span>`
                      : offer.mode === 'unlock_lv1'
                        ? `<div class="sk-book-btns">
                            <button class="sk-upg-btn ${canZeni ? 'ready' : 'locked'}" data-buy-book="${s.id}" data-pay="zeni" ${canZeni ? '' : 'disabled'}>
                              ${svgIco('book', 13)} Mua Lv.1
                              <small>${fmtCompact(offer.zeniCost!)} Zeni</small>
                            </button>
                            <button class="sk-upg-btn dia ${canDia ? 'ready' : 'locked'}" data-buy-book="${s.id}" data-pay="diamond" ${canDia ? '' : 'disabled'}>
                              ${svgIco('diamond', 13)} Mua Lv.1
                              <small>${offer.diamondCost} KC</small>
                            </button>
                          </div>`
                        : `<button class="sk-upg-btn dia ${canDia ? 'ready' : 'locked'}" data-buy-book="${s.id}" data-pay="diamond" ${canDia ? '' : 'disabled'}>
                            ${svgIco('diamond', 13)} Mua Sách Lv.${offer.targetLevel}
                            <small>${offer.diamondCost} Kim Cương</small>
                          </button>`;
                const badgeTxt =
                  offer.mode === 'max'
                    ? `MAX Lv.${SKILL_MAX_LEVEL}`
                    : offer.mode === 'unlock_lv1'
                      ? 'SÁCH LV.1'
                      : `SÁCH KẾ: LV.${offer.targetLevel}`;
                return `
                  <article class="sk-card ${offer.powerMet ? 'unlocked' : 'locked'}" style="--sk-col:${s.color}">
                    <div class="sk-card-top">
                      <div class="sk-ico-frame">${skillIcon(s.id, s.icon, 42)}</div>
                      <div class="sk-card-head">
                        <div class="sk-name-row">
                          <h4 class="sk-name">Sách: ${s.name}</h4>
                          <span class="sk-state-tag ${offer.powerMet ? 'on' : 'off'}">${badgeTxt}</span>
                        </div>
                        <div class="sk-mastery-row">
                          <span class="sk-mastery-lbl" style="color:#94a3b8">${learned ? `Đang học: Lv.${lv}/${SKILL_MAX_LEVEL} · Sách kế bán bằng Kim Cương` : `Mốc mở bán: ${fmtCompact(meta.unlockPower)} SM · Mua bằng Zeni hoặc KC`}</span>
                        </div>
                      </div>
                    </div>
                    <p class="sk-desc">${meta.shortDesc} <span class="sk-desc-tags">[${raceDisplayName(this.state.race)}]</span></p>
                    <div class="sk-card-foot">
                      <div class="sk-stats">
                        <span class="sk-stat dmg">${svgIco('flame', 12)} ${eff.dmgMult}x</span>
                        <span class="sk-stat ki">${svgIco('bolt', 12)} ${eff.kiCost} KI</span>
                        <span class="sk-stat cd">${svgIco('refresh', 12)} ${eff.cooldown}s</span>
                      </div>
                      <div class="sk-action">${bookAction}</div>
                    </div>
                  </article>`;
              }

              const upg = canUpgradeSkillLevel(s.id, lv, this.state.power, Math.floor(this.state.potential ?? 0), this.state.zeni);
              const req = upg.requirement;
              const upgHint = req
                ? `${fmtCompact(req.tnCost)} TN · ${fmtCompact(req.zeniCost)} Z · ${fmtCompact(req.reqPower)} SM`
                : 'Đã đạt cấp tối đa';
              const assignedSlot = this.world.getAssignedHotbarIndex(s.id);
              const slotOpts = [
                `<option value="" ${assignedSlot < 0 ? 'selected' : ''}>— Bỏ gán (Trống)</option>`,
                ...Array.from({ length: 10 }, (_, idx) => {
                  const key = idx === 9 ? '0' : `${idx + 1}`;
                  return `<option value="${idx}" ${assignedSlot === idx ? 'selected' : ''}>Ô ${idx + 1} (Phím ${key})</option>`;
                }),
              ].join('');
              return `
                <article class="sk-card ${learned ? 'unlocked' : 'locked'}" style="--sk-col:${s.color}">
                  <div class="sk-card-top">
                    <div class="sk-ico-frame">
                      ${skillIcon(s.id, s.icon, 42)}
                      ${assignedSlot >= 0 ? `<kbd class="sk-ico-key">${assignedSlot === 9 ? '0' : assignedSlot + 1}</kbd>` : ''}
                    </div>
                    <div class="sk-card-head">
                      <div class="sk-name-row">
                        <h4 class="sk-name">${s.name}</h4>
                        <span class="sk-state-tag ${learned ? 'on' : 'off'}">${learned ? `Lv.${lv}/${SKILL_MAX_LEVEL}` : powerUnlocked ? `${svgIco('book', 11)} CHƯA MUA SÁCH` : `${svgIco('lock', 11)} KHÓA`}</span>
                      </div>
                      <div class="sk-mastery-row" title="Độ Thông Thạo: ${mast.tierName} ${mast.pct}% (+${mast.dmgBonusPct}% ST)">
                        <span class="sk-mastery-lbl" style="color:${mast.tierColor}">${mast.tierName} · ${mast.pct}% (+${mast.dmgBonusPct}% ST)</span>
                      </div>
                      <div class="sk-prog-bar"><div class="sk-prog-fill" style="width:${mast.pct}%;background:${mast.tierColor}"></div></div>
                    </div>
                  </div>

                  <p class="sk-desc">${meta.shortDesc} <span class="sk-desc-tags">[${meta.effectTags.map((t) => t.trim()).join(' · ')}]</span></p>

                  <div class="sk-assign-row">
                    <span>Gán ô chiêu:</span>
                    <select class="sk-slot-select" data-assign-skill="${s.id}">${slotOpts}</select>
                  </div>

                  <div class="sk-card-foot">
                    <div class="sk-stats">
                      <span class="sk-stat dmg">${svgIco('flame', 12)} ${eff.dmgMult}x</span>
                      <span class="sk-stat ki">${svgIco('bolt', 12)} ${eff.kiCost} KI</span>
                      <span class="sk-stat cd">${svgIco('refresh', 12)} ${eff.cooldown}s</span>
                    </div>
                    <div class="sk-action">
                      ${
                        !powerUnlocked
                          ? `<span class="sk-req-tag">${svgIco('lock', 12)} Mở ở ${fmtCompact(meta.unlockPower)} SM</span>`
                          : !learned
                            ? `<button class="sk-upg-btn ready" data-goto-books="1">${svgIco('book', 13)} Mua Sách Lv.1<small>Tab Sách Kỹ Năng</small></button>`
                            : lv >= SKILL_MAX_LEVEL
                              ? `<span class="sk-max-tag">${svgIco('star', 12)} TỐI ĐA Lv.${SKILL_MAX_LEVEL}</span>`
                              : `<button class="sk-upg-btn ${upg.canUpgrade ? 'ready' : 'locked'}" data-upgrade-skill="${s.id}" title="Cần: ${upgHint}">
                                  ⬆ Nâng Lv.${lv + 1}
                                  <small>${upgHint}</small>
                                </button>`
                      }
                    </div>
                  </div>
                </article>`;
            })
            .join('');

    return `
      <div class="panel-box sk-modal-box">
        ${this.headerHtml('CHIÊU THỨC & BIẾN HÌNH', headerSub)}
        <div class="sk-tabs" role="tablist">
          ${cats
            .map((c) => {
              const cnt = c.id === 'books'
                ? this.state.skills.length
                : this.state.skills.filter((s) => s.category === c.id).length;
              return `<button class="sk-tab ${this.state.skillTab === c.id ? 'active' : ''}" data-stab="${c.id}">
                ${c.svg}
                <span>${c.label}</span>
                <span class="sk-tab-cnt">${cnt}</span>
              </button>`;
            })
            .join('')}
        </div>
        <div class="panel-body sk-modal-body">
          ${tfHeroHtml}
          <div class="sk-grid">${cardsHtml}</div>
        </div>
      </div>
    `;
  }

  public claimQuestReward(questId: string) {
    const q = this.state.quests.find((x) => x.id === questId);
    if (!q || !q.done || q.claimed) return;
    q.claimed = true;
    this.state.zeni += q.rewardZeni;
    this.state.power += q.rewardPower;
    this.state.scouterPower += Math.round(q.rewardPower * 0.05);
    this.world.syncPowerTier();
    if (q.rewardDiamonds) this.state.diamonds += q.rewardDiamonds;
    if (q.rewardItems) {
      for (const it of q.rewardItems) {
        this.world.addBagItem(it.id, it.name, it.icon, it.rarity, it.category, it.desc, it.count);
      }
    }
    if (q.rewardTitle) {
      this.state.activeTitle = q.rewardTitle;
    }
    let nextUnlockedTitle = '';
    if (q.nextQuestId) {
      const nextQ = this.state.quests.find((x) => x.id === q.nextQuestId);
      if (nextQ) {
        nextQ.unlocked = true;
        nextUnlockedTitle = nextQ.title;
      }
    }
    this.sound.questComplete();
    if (q.type === 'main') this.sound.transform();
    const rewardSummary = [
      q.rewardZeni ? `+${fmt(q.rewardZeni)} Z` : '',
      q.rewardPower ? `+${fmt(q.rewardPower)} SM` : '',
      q.rewardDiamonds ? `+${q.rewardDiamonds} 💎` : '',
      ...(q.rewardItems?.map((it) => `+${it.count} ${it.icon}${it.name}`) ?? []),
      q.rewardTitle ? `🏅 ${q.rewardTitle}` : '',
    ]
      .filter(Boolean)
      .join(' · ');
    this.questBannerMsg = `🎉 Trả thưởng [${q.title}]: ${rewardSummary}${q.storyComplete ? `<div style="margin-top:4px;font-weight:600;color:#e2e8f0">💬 ${q.npcName || 'Quy Lão Kame'}: "${q.storyComplete}"</div>` : ''}${nextUnlockedTitle ? `<div style="margin-top:4px;color:#4ade80">🔓 Mở khóa chương mới: ${nextUnlockedTitle}</div>` : ''}`;
    this.state.chat.push({
      id: Date.now(),
      channel: 'Hệ thống',
      text: `Nhận thưởng [${q.title}]: ${rewardSummary}`,
      time: '',
    });
    this.refreshBars();
    if (this.state.activePanel === 'quests') this.renderPanel();
  }

  private buildQuestsPanel(): string {
    const mainQuests = this.state.quests.filter((q) => q.type === 'main');
    const otherQuests = this.state.quests.filter((q) => q.type !== 'main');
    const claimedCount = this.state.quests.filter((q) => q.claimed).length;
    const readyCount = this.state.quests.filter((q) => q.unlocked !== false && q.done && !q.claimed).length;
    const activeStory =
      mainQuests.find((q) => q.unlocked !== false && !q.claimed) ||
      mainQuests[mainQuests.length - 1];

    const renderRewardChips = (q: (typeof this.state.quests)[number]) => {
      const chips: string[] = [];
      if (q.rewardZeni) chips.push(`<span class="qlog-rchip zeni">${uiIcon('zeni', 13)} +${fmt(q.rewardZeni)} Z</span>`);
      if (q.rewardPower) chips.push(`<span class="qlog-rchip pow">${uiIcon('power', 13)} +${fmt(q.rewardPower)} SM</span>`);
      if (q.rewardDiamonds) chips.push(`<span class="qlog-rchip dia">${uiIcon('diamond', 13)} +${q.rewardDiamonds} KC</span>`);
      if (q.rewardItems) {
        for (const it of q.rewardItems) {
          chips.push(`<span class="qlog-rchip item">${itemIcon(it.id, it.icon, 13)} ${it.name} ×${it.count}</span>`);
        }
      }
      if (q.rewardTitle) {
        chips.push(`<span class="qlog-rchip title">★ ${q.rewardTitle}</span>`);
      }
      return chips.join('');
    };

    const storyHero =
      activeStory && this.questLogTab !== 'side'
        ? (() => {
            const pct = Math.min(100, Math.round((activeStory.progress / Math.max(1, activeStory.target)) * 100));
            const ready = activeStory.done && !activeStory.claimed;
            return `
              <section class="qlog-hero ${ready ? 'ready' : ''}">
                <div class="qlog-hero-top">
                  <span class="qlog-chap-badge">CỐT TRUYỆN · CHƯƠNG ${activeStory.chapter}</span>
                  <span class="qlog-loc-pill">
                    <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                    ${activeStory.npcName || 'Quy Lão Kame'} · ${activeStory.zone}
                  </span>
                </div>
                <h4 class="qlog-hero-title">${activeStory.title}</h4>
                ${activeStory.storyIntro ? `<blockquote class="qlog-quote">“${activeStory.storyIntro}”</blockquote>` : ''}
                <div class="qlog-obj-row">
                  <span class="qlog-obj-txt">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
                    ${activeStory.objective}
                  </span>
                  <span class="qlog-obj-ratio ${activeStory.done ? 'done' : ''}">${activeStory.progress} / ${activeStory.target}</span>
                </div>
                <div class="qlog-prog-bar"><div class="qlog-prog-fill ${activeStory.done ? 'done' : ''}" style="width:${pct}%"></div></div>
                <div class="qlog-hero-foot">
                  <div class="qlog-rewards">${renderRewardChips(activeStory)}</div>
                  ${
                    ready
                      ? `<button class="qlog-claim-btn lg" data-claim-quest="${activeStory.id}">✦ TRẢ NHIỆM VỤ & NHẬN THƯỞNG</button>`
                      : activeStory.claimed
                      ? `<span class="qlog-done-note">✓ Đã hoàn thành toàn bộ cốt truyện hiện tại</span>`
                      : ''
                  }
                </div>
              </section>`;
          })()
        : '';

    const renderRow = (q: (typeof this.state.quests)[number]) => {
      const locked = q.unlocked === false;
      const ready = q.done && !q.claimed && !locked;
      const pct = locked ? 0 : Math.min(100, Math.round((q.progress / Math.max(1, q.target)) * 100));
      const badgeInner = locked
        ? `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`
        : q.claimed
        ? `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`
        : q.type === 'main'
        ? `<span>CH.${q.chapter}</span>`
        : `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><polygon points="12 2 15 9 22 12 15 15 12 22 9 15 2 12 9 9 12 2"/></svg>`;

      return `
        <article class="qlog-card ${q.type === 'main' ? 'main' : 'side'} ${ready ? 'ready' : ''} ${q.claimed ? 'claimed' : ''} ${locked ? 'locked' : ''}">
          <div class="qlog-medallion">${badgeInner}</div>
          <div class="qlog-card-mid">
            <div class="qlog-card-head">
              <span class="qlog-card-title">${q.title}</span>
              ${!locked && q.zone ? `<span class="qlog-card-zone">${q.zone}</span>` : ''}
            </div>
            <div class="qlog-card-obj">${locked ? 'Hoàn thành chương trước để mở khóa.' : q.objective}</div>
            ${!locked ? `<div class="qlog-mini-bar"><div class="qlog-mini-fill ${q.done ? 'done' : ''}" style="width:${pct}%"></div></div>` : ''}
            ${!locked ? `<div class="qlog-rewards">${renderRewardChips(q)}</div>` : ''}
          </div>
          <div class="qlog-card-right">
            <span class="qlog-ratio ${q.claimed ? 'claimed' : q.done ? 'done' : ''}">${q.progress} / ${q.target}</span>
            ${
              q.claimed
                ? `<span class="qlog-state claimed">ĐÃ NHẬN</span>`
                : ready
                ? `<button class="qlog-claim-btn" data-claim-quest="${q.id}">NHẬN THƯỞNG</button>`
                : locked
                ? `<span class="qlog-state locked">CHƯA MỞ</span>`
                : `<span class="qlog-state active">ĐANG LÀM</span>`
            }
          </div>
        </article>`;
    };

    const headerSub = `
      <span class="qlog-head-pills">
        <span class="qlog-prog-pill">${claimedCount} / ${this.state.quests.length} HOÀN THÀNH</span>
        ${readyCount > 0 ? `<span class="qlog-ready-pill">✦ ${readyCount} SẴN SÀNG NHẬN</span>` : ''}
      </span>`;

    const tabsHtml = `
      <div class="qlog-tabs" role="tablist">
        <button class="qlog-tab ${this.questLogTab === 'main' ? 'active' : ''}" data-qtab="main">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M12 2l2.9 6.26L22 9.27l-5 4.87L18.18 22 12 18.56 5.82 22 7 14.14l-5-4.87 7.1-1.01L12 2z"/></svg>
          <span>CỐT TRUYỆN CHÍNH</span>
          <span class="qlog-tab-cnt">${mainQuests.length}</span>
        </button>
        <button class="qlog-tab ${this.questLogTab === 'side' ? 'active' : ''}" data-qtab="side">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/></svg>
          <span>NHIỆM VỤ PHỤ</span>
          <span class="qlog-tab-cnt">${otherQuests.length}</span>
        </button>
        <button class="qlog-tab ${this.questLogTab === 'all' ? 'active' : ''}" data-qtab="all">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
          <span>TẤT CẢ</span>
          <span class="qlog-tab-cnt">${this.state.quests.length}</span>
        </button>
      </div>`;

    const showMain = this.questLogTab === 'main' || this.questLogTab === 'all';
    const showSide = (this.questLogTab === 'side' || this.questLogTab === 'all') && otherQuests.length > 0;

    return `
      <div class="panel-box qlog-modal-box">
        ${this.headerHtml('NHẬT KÝ CỐT TRUYỆN & NHIỆM VỤ', headerSub)}
        ${tabsHtml}
        <div class="panel-body qlog-modal-body">
          ${this.questBannerMsg ? `<div class="qlog-banner">${this.questBannerMsg}</div>` : ''}
          ${storyHero}
          ${
            showMain
              ? `<div class="qlog-sec-head"><span class="qlog-sec-title gold">LỘ TRÌNH CỐT TRUYỆN CHÍNH</span><span class="qlog-sec-sub">Trả thưởng để mở chương kế tiếp</span></div>
                 <div class="qlog-list">${mainQuests.map(renderRow).join('')}</div>`
              : ''
          }
          ${
            showSide
              ? `<div class="qlog-sec-head"><span class="qlog-sec-title cyan">NHIỆM VỤ PHỤ & HỢP ĐỒNG</span><span class="qlog-sec-sub">Săn quái & thu thập tài nguyên</span></div>
                 <div class="qlog-list">${otherQuests.map(renderRow).join('')}</div>`
              : ''
          }
        </div>
      </div>
    `;
  }

  private buildWorldMapPanel(): string {
    return buildWorldMapPanel.call(this);
  }

  private buildRadarPanel(): string {
    const px = this.lastSnap?.playerX ?? 0;
    const pz = this.lastSnap?.playerZ ?? 18;
    const range = this.state.radarRange;
    const allBalls = this.state.dragonBalls;
    const collectedCount = allBalls.filter((b) => b.collected).length;
    const uncollected = allBalls.filter((b) => !b.collected);
    const sortedUncollected = [...uncollected].sort(
      (a, b) => Math.hypot(a.x - px, a.z - pz) - Math.hypot(b.x - px, b.z - pz)
    );
    const nearest = sortedUncollected[0];

    const compassDir = (dx: number, dz: number): string => {
      const deg = ((Math.atan2(dz, dx) * 180) / Math.PI + 360) % 360;
      if (deg >= 337.5 || deg < 22.5) return 'Đông';
      if (deg < 67.5) return 'Đông Nam';
      if (deg < 112.5) return 'Nam';
      if (deg < 157.5) return 'Tây Nam';
      if (deg < 202.5) return 'Tây';
      if (deg < 247.5) return 'Tây Bắc';
      if (deg < 292.5) return 'Bắc';
      return 'Đông Bắc';
    };

    const headerSub = `
      <span class="rdr-head-pills">
        <span class="rdr-cc-tag">CAPSULE CORP · MK-IV</span>
        <span class="rdr-cnt-pill">${collectedCount} / ${allBalls.length} VIÊN</span>
      </span>`;

    const scopeRadius = 112;
    const blipsHtml = uncollected
      .map((b) => {
        const rawDx = ((b.x - px) / range) * scopeRadius;
        const rawDy = ((b.z - pz) / range) * scopeRadius;
        const distPx = Math.hypot(rawDx, rawDy);
        const maxR = scopeRadius - 12;
        const scale = distPx > maxR ? maxR / distPx : 1;
        const bx = 128 + rawDx * scale;
        const by = 128 + rawDy * scale;
        const isNearest = nearest && nearest.star === b.star;
        return `
          <div class="rdr-blip ${isNearest ? 'nearest' : ''}" style="left:${bx.toFixed(1)}px;top:${by.toFixed(1)}px" title="Ngọc Rồng ${b.star} sao · ${b.zone} (${Math.round(Math.hypot(b.x - px, b.z - pz))}m)">
            <span class="rdr-blip-lbl">${b.star}★</span>
          </div>`;
      })
      .join('');

    const nearestHtml = nearest
      ? (() => {
          const distM = Math.round(Math.hypot(nearest.x - px, nearest.z - pz));
          const dirLbl = compassDir(nearest.x - px, nearest.z - pz);
          return `
            <div class="rdr-nearest">
              ${dragonBallImg(nearest.star, 'rdr-ball-ico lg')}
              <div class="rdr-nearest-info">
                <div class="rdr-nearest-kicker">TÍN HIỆU MẠNH NHẤT · HƯỚNG ${dirLbl.toUpperCase()}</div>
                <div class="rdr-nearest-title">Ngọc Rồng ${nearest.star} Sao · ${nearest.name}</div>
                <div class="rdr-nearest-sub">${nearest.zone} (${nearest.channel})</div>
              </div>
              <div class="rdr-dist-badge">${distM}m</div>
            </div>`;
        })()
      : `<div class="rdr-nearest done">
          <img class="rdr-ball-ico lg" src="/assets/ui/drops/dragon_ball.png" alt="" />
          <div class="rdr-nearest-info">
            <div class="rdr-nearest-kicker">HOÀN TẤT THU THẬP</div>
            <div class="rdr-nearest-title">Đã đủ 7 viên Ngọc Rồng!</div>
            <div class="rdr-nearest-sub">Sẵn sàng triệu hồi Rồng Thần</div>
          </div>
        </div>`;

    return `
      <div class="panel-box rdr-modal-box">
        ${this.headerHtml('RA ĐA NGỌC RỒNG', headerSub)}
        <div class="panel-body rdr-layout">
          <div class="rdr-device-col">
            <div class="rdr-housing">
              <button class="rdr-knob" id="radar-knob" title="Bấm núm để đổi tầm quét">
                <span class="rdr-knob-cap"></span>
                <span class="rdr-knob-txt">ĐỔI TẦM QUÉT</span>
              </button>
              <div class="rdr-bezel">
                <span class="rdr-compass n">N</span>
                <span class="rdr-compass e">E</span>
                <span class="rdr-compass s">S</span>
                <span class="rdr-compass w">W</span>
                <div class="rdr-scope">
                  <div class="rdr-ring r1"></div>
                  <div class="rdr-ring r2"></div>
                  <div class="rdr-sweep"></div>
                  ${blipsHtml}
                  <div class="rdr-player" aria-hidden="true">
                    <svg viewBox="0 0 20 20" width="16" height="16"><polygon points="10,2 16,17 10,13.5 4,17" fill="#ef4444" stroke="#ffffff" stroke-width="1.3"/></svg>
                  </div>
                </div>
              </div>
            </div>

            <div class="rdr-range-bar">
              ${([160, 320, 640] as const)
                .map(
                  (r) =>
                    `<button class="rdr-range-btn ${range === r ? 'active' : ''}" data-radar-range="${r}">${r}m</button>`
                )
                .join('')}
            </div>

            <div class="rdr-telemetry">
              <span>Tầm quét: <b>${range} ô</b></span>
              <span>·</span>
              <span>Đang dò: <b style="color:#fde047">${uncollected.length} tín hiệu</b></span>
            </div>
          </div>

          <div class="rdr-info-col">
            ${nearestHtml}
            <div class="rdr-list-head">
              <span>DANH SÁCH 7 VIÊN NGỌC RỒNG</span>
              <span class="rdr-list-sub">${collectedCount}/7 đã thu</span>
            </div>
            <div class="rdr-ball-list">
              ${allBalls
                .map((b) => {
                  const d = Math.round(Math.hypot(b.x - px, b.z - pz));
                  return `
                    <div class="rdr-ball-row ${b.collected ? 'collected' : ''} ${nearest && nearest.star === b.star ? 'is-nearest' : ''}">
                      ${dragonBallImg(b.star, 'rdr-ball-ico sm')}
                      <div class="rdr-ball-meta">
                        <b>Ngọc ${b.star} Sao</b>
                        <small>${b.zone} · ${b.channel}</small>
                      </div>
                      <span class="rdr-ball-stat ${b.collected ? 'done' : ''}">${b.collected ? 'ĐÃ THU ✓' : `${d}m`}</span>
                    </div>`;
                })
                .join('')}
            </div>
            <div class="rdr-event-note">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
              <span><b>Ngọc Rồng Namek:</b> Rơi lúc <b>13:00</b> &amp; <b>21:30</b> hằng ngày · Đủ 7 viên gọi Rồng Porunga.</span>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private openChannelPanel(): void {
    this.togglePanel('channels');
    if (this.state.activePanel === 'channels') {
      void this.refreshChannelList();
    }
  }

  private async refreshChannelList(): Promise<void> {
    this.channelLoading = true;
    const res = await multiplayer.fetchChannels(this.state.zoneId);
    this.channelLoading = false;
    if (res.ok && res.channels.length > 0) {
      this.channelListCache = res.channels;
    } else {
      const curCh = parseChannelNumber(this.state.channel);
      this.channelListCache = Array.from({ length: MAX_CHANNELS }, (_, idx) => {
        const id = idx + 1;
        return { id, label: `Khu ${id}`, players: id === curCh ? 1 : 0, max: CHANNEL_CAPACITY };
      });
    }
    if (this.state.activePanel === 'channels') this.renderPanel();
  }

  private buildChannelsPanel(): string {
    const curCh = parseChannelNumber(this.state.channel);
    const cdSec = this.world.getChannelSwitchCooldownSec();
    const curWp = getWaypointById(this.state.zoneId);
    const zoneLbl = curWp ? curWp.vietnameseName : this.state.zoneName;
    const list: ChannelStatusInfo[] =
      this.channelListCache.length === MAX_CHANNELS
        ? this.channelListCache
        : Array.from({ length: MAX_CHANNELS }, (_, idx) => {
            const id = idx + 1;
            return { id, label: `Khu ${id}`, players: id === curCh ? Math.max(1, this.state.onlineCount) : 0, max: CHANNEL_CAPACITY };
          });
    const totalPlayers = list.reduce((sum, c) => sum + c.players, 0);

    const layersSvg = `<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/></svg>`;
    const refreshSvg = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" class="${this.channelLoading ? 'ch-spin' : ''}" aria-hidden="true"><path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/></svg>`;
    const usersSvg = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`;
    const clockSvg = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 14"/></svg>`;
    const arrowSvg = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>`;
    const infoSvg = `<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>`;

    return `
      <div class="panel-box ch-modal-box" role="dialog" aria-label="Chọn kênh khu vực">
        <div class="ch-head">
          <div class="ch-head-left">
            <div class="ch-head-ico" aria-hidden="true">${layersSvg}</div>
            <div>
              <div class="ch-title">CHỌN KÊNH (KHU)</div>
              <div class="ch-modal-sub">
                <span class="ch-zone-name">${zoneLbl}</span>
                <span class="ch-sep">·</span>
                <span class="ch-conn-pill ${this.mpOnline ? 'online' : 'offline'}">
                  <i aria-hidden="true"></i>${this.mpOnline ? 'Trực tuyến' : 'Chế độ Offline'}
                </span>
              </div>
            </div>
          </div>
          <button type="button" class="mt-close-btn" data-close="1" aria-label="Đóng bảng chọn kênh">
            <kbd>Esc</kbd>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>

        <div class="ch-modal-body">
          <div class="ch-toolbar">
            <div class="ch-tb-pills">
              <span class="ch-tb-chip active">Đang ở <b>${this.state.channel}</b></span>
              <span class="ch-tb-chip">${usersSvg}<b>${totalPlayers}</b> người trong bản đồ</span>
              ${cdSec > 0 ? `<span class="ch-tb-chip cd">${clockSvg}Chờ <b>${cdSec}s</b></span>` : ''}
            </div>
            <button type="button" class="ch-refresh-btn" id="btn-ch-refresh" ${this.channelLoading ? 'disabled' : ''}>
              ${refreshSvg}
              <span>${this.channelLoading ? 'Đang tải...' : 'Làm mới'}</span>
            </button>
          </div>

          <div class="ch-list">
            ${list
              .map((c) => {
                const isCur = c.id === curCh;
                const isFull = c.players >= c.max;
                const onCd = !isCur && cdSec > 0;
                const pct = Math.min(100, Math.round((c.players / Math.max(1, c.max)) * 100));
                const loadClass = isFull ? 'full' : c.players >= 12 ? 'busy' : c.players >= 6 ? 'mid' : 'low';
                const loadText = isFull ? 'Đầy' : c.players >= 12 ? 'Đông' : c.players >= 6 ? 'Vừa' : 'Vắng';
                const actHtml = isCur
                  ? `<span class="ch-act-pill cur">Hiện tại</span>`
                  : isFull
                    ? `<span class="ch-act-pill full">Đã đầy</span>`
                    : onCd
                      ? `<span class="ch-act-pill cd">${clockSvg}${cdSec}s</span>`
                      : `<span class="ch-act-pill go">Chuyển ${arrowSvg}</span>`;
                return `
                  <button type="button" class="ch-row ${isCur ? 'active' : ''} ${isFull ? 'is-full' : ''}" data-switch-ch="${c.id}" ${isCur || isFull || onCd ? 'disabled' : ''}>
                    <div class="ch-row-num">${String(c.id).padStart(2, '0')}</div>
                    <div class="ch-row-main">
                      <div class="ch-row-top">
                        <span class="ch-card-name">${c.label}</span>
                        ${
                          isCur
                            ? '<span class="ch-cur-badge">Đang đứng</span>'
                            : `<span class="ch-status ${loadClass}"><i aria-hidden="true"></i>${loadText}</span>`
                        }
                      </div>
                      <div class="ch-row-bar-wrap">
                        <div class="ch-card-bar"><div class="ch-card-fill ${loadClass}" style="width:${pct}%"></div></div>
                        <span class="ch-row-pop">${usersSvg}<b>${c.players}</b>/${c.max}</span>
                      </div>
                    </div>
                    <div class="ch-row-act">${actHtml}</div>
                  </button>`;
              })
              .join('')}
          </div>

          <div class="ch-hint">
            ${infoSvg}
            <span>Độ trễ chuyển kênh là <b>15 giây</b>. Chuyển sang khu khác sẽ làm mới bãi quái và tách riêng người chơi theo kênh.</span>
          </div>
        </div>
      </div>
    `;
  }

  private buildMenuPanel(): string {
    const tierInfo = getPowerTierInfo(this.state.power);
    const curWp = getWaypointById(this.state.zoneId);
    const zoneLbl = curWp ? curWp.vietnameseName : this.state.zoneName;

    type MenuTile = {
      title: string;
      sub: string;
      key?: string;
      panel?: PanelId;
      action?: 'auth' | 'lb' | 'soon';
      svg: string;
    };

    const sections: { title: string; accent: 'gold' | 'cyan' | 'emerald'; tiles: MenuTile[] }[] = [
      {
        title: 'NHÂN VẬT & SỨC MẠNH',
        accent: 'gold',
        tiles: [
          {
            title: 'Hành Trang & Đệ Tử',
            sub: 'Trang bị, túi đồ, chỉ số & đệ tử',
            key: 'I',
            panel: 'inventory',
            svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>`,
          },
          {
            title: 'Chiêu Thức & Biến Hình',
            sub: 'Kỹ năng 4 tộc & sách tuyệt kỹ',
            key: 'T',
            panel: 'skills',
            svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 2c.5 4.5-3 6.5-3 10.5a4.5 4.5 0 0 0 9 0c0-3-2-5-3-7.5-.5 2-2 3-3 1.5z"/></svg>`,
          },
          {
            title: 'Xưởng Rèn & Vòng Quay',
            sub: 'Cường hóa, gacha & mở Capsule',
            key: 'K',
            panel: 'economy',
            svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg>`,
          },
          {
            title: 'Cây Đậu Thần',
            sub: 'Thu hoạch & nâng cấp cấp cây',
            key: 'U',
            panel: 'senzu_tree',
            svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 22V12m0 0C12 7 7 4 3 5c0 4 3 8 9 7zm0 0c0-5 5-8 9-7 0 4-3 8-9 7z"/></svg>`,
          },
        ],
      },
      {
        title: 'PHIÊU LƯU & TỰ ĐỘNG',
        accent: 'cyan',
        tiles: [
          {
            title: 'Bản Đồ 4 Hành Tinh',
            sub: 'Dịch chuyển nhanh toàn vũ trụ',
            key: 'M',
            panel: 'worldmap',
            svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg>`,
          },
          {
            title: 'Nhật Ký Nhiệm Vụ',
            sub: 'Cốt truyện 12 chương & hợp đồng',
            key: 'L',
            panel: 'quests',
            svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg>`,
          },
          {
            title: 'Ra Đa Ngọc Rồng',
            sub: 'Dò tìm 7 viên Ngọc Rồng',
            key: 'X',
            panel: 'radar',
            svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="9"/></svg>`,
          },
          {
            title: 'Cài Đặt Auto Farm',
            sub: 'Cấu hình chiêu thức & nhặt đồ',
            panel: 'auto_settings',
            svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="4" y="8" width="16" height="11" rx="2"/><path d="M12 4v4M9 13h.01M15 13h.01M9 16h6"/></svg>`,
          },
        ],
      },
      {
        title: 'HỆ THỐNG & CỘNG ĐỒNG',
        accent: 'emerald',
        tiles: [
          {
            title: 'Tùy Chọn & Đồ Họa',
            sub: 'Âm thanh, FPS, hiển thị & cứu kẹt',
            key: 'O',
            panel: 'options',
            svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>`,
          },
          {
            title: 'Bảng Xếp Hạng Server',
            sub: 'Top Sức mạnh toàn máy chủ',
            action: 'lb',
            svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9H4a2 2 0 0 1-2-2V5h4m12 4h2a2 2 0 0 0 2-2V5h-4M6 4h12v6a6 6 0 0 1-12 0V4zM12 16v4m-4 0h8"/></svg>`,
          },
          {
            title: multiplayer.user ? `Tài Khoản: ${multiplayer.user.playerName}` : 'Đăng Nhập / Lưu Cloud',
            sub: multiplayer.user ? 'Đồng bộ dữ liệu & đổi mật khẩu' : 'Lưu tiến trình lên máy chủ',
            action: 'auth',
            svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>`,
          },
          {
            title: 'Võ Đài & Bang Hội',
            sub: 'Đại hội võ thuật · Bang chiến',
            action: 'soon',
            svg: `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
          },
        ],
      },
    ];

    const headerSub = `
      <span class="mn-head-loc">
        <button type="button" class="mn-ch-pill" data-open-panel="channels" title="Bấm để chuyển kênh">${this.state.channel} ▾</button>
        <span>${zoneLbl}</span>
      </span>`;

    return `
      <div class="panel-box mn-modal-box">
        ${this.headerHtml('MENU CHÍNH', headerSub)}
        <div class="panel-body mn-modal-body">
          <div class="mn-profile-bar">
            <div class="mn-prof-left">
              <div class="mn-prof-avatar">
                <img src="${getPortrait(this.state.race, this.state.gender)}" alt="${this.state.playerName}" />
                <span class="mn-prof-tier">Bậc ${tierInfo.current.tier}</span>
              </div>
              <div class="mn-prof-info">
                <div class="mn-prof-name-row">
                  <strong>${this.state.playerName}</strong>
                  <span class="mn-race-tag">${raceDisplayName(this.state.race)}</span>
                  <span class="mn-tier-name">${tierInfo.current.name}</span>
                </div>
                <div class="mn-prof-stats">
                  <span>${uiIcon('power', 13)} Sức mạnh: <b>${fmt(this.state.power)}</b></span>
                  <span class="mn-dot">·</span>
                  <span>Lực chiến: <b style="color:#fde047">${fmt(this.state.scouterPower)}</b></span>
                </div>
              </div>
            </div>
            <div class="mn-prof-right">
              <button class="mn-quick-btn ${this.state.autoFarm ? 'on' : ''}" data-open-panel="auto_settings">
                <span class="mn-qdot"></span>
                Auto: ${this.state.autoFarm ? 'BẬT' : 'TẮT'}
              </button>
              <button class="mn-quick-btn" data-open-panel="options">Tùy chọn [O]</button>
            </div>
          </div>

          <div class="mn-sections">
            ${sections
              .map(
                (sec) => `
                <section class="mn-sec accent-${sec.accent}">
                  <div class="mn-sec-title">${sec.title}</div>
                  <div class="mn-tile-grid">
                    ${sec.tiles
                      .map((t) => {
                        const isSoon = t.action === 'soon';
                        const attr = t.panel
                          ? `data-open-panel="${t.panel}"`
                          : t.action === 'auth'
                          ? 'data-mn-action="auth"'
                          : t.action === 'lb'
                          ? 'data-mn-action="lb"'
                          : 'disabled';
                        return `
                          <button class="mn-tile ${isSoon ? 'soon' : ''}" ${attr}>
                            <span class="mn-tile-ico">${t.svg}</span>
                            <span class="mn-tile-copy">
                              <b>${t.title}</b>
                              <small>${t.sub}</small>
                            </span>
                            ${
                              isSoon
                                ? `<span class="mn-soon-tag">SẮP MỞ</span>`
                                : t.key
                                ? `<kbd class="mn-tile-key">${t.key}</kbd>`
                                : `<span class="mn-tile-arrow" aria-hidden="true">›</span>`
                            }
                          </button>`;
                      })
                      .join('')}
                  </div>
                </section>`
              )
              .join('')}
          </div>
        </div>
        <div class="mn-foot">
          <span class="mn-foot-hint">Nhấn <kbd class="mn-tile-key">Esc</kbd> bất kỳ lúc nào để đóng menu</span>
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <button type="button" class="mn-quick-btn" data-mn-action="switch_char" title="Lưu tiến độ và quay lại màn chọn nhân vật">🔄 Đổi nhân vật</button>
            <button class="mn-resume-btn" data-close="1">▶ TIẾP TỤC CHƠI</button>
          </div>
        </div>
      </div>
    `;
  }

  private buildOptionsPanel(): string {
    const s = this.state.settings;
    const tabs: { id: OptionTab; label: string; desc: string; svg: string }[] = [
      {
        id: 'game',
        label: 'Trò chơi',
        desc: 'Hỗ trợ chiến đấu, nhắm mục tiêu & nhịp hội thoại',
        svg: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><line x1="22" y1="12" x2="18" y2="12"/><line x1="6" y1="12" x2="2" y2="12"/><line x1="12" y1="6" x2="12" y2="2"/><line x1="12" y1="22" x2="12" y2="18"/></svg>`,
      },
      {
        id: 'ui',
        label: 'Giao diện',
        desc: 'Tỉ lệ cửa sổ, chỉ số hiệu năng & cứu kẹt khẩn cấp',
        svg: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>`,
      },
      {
        id: 'overhead',
        label: 'Trên đầu',
        desc: 'Tùy biến bảng tên & thanh máu hiển thị trên bản đồ',
        svg: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
      },
      {
        id: 'graphics',
        label: 'Đồ hoạ',
        desc: 'Chất lượng hình ảnh, ánh sáng, rung camera & độ phóng',
        svg: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
      },
      {
        id: 'audio',
        label: 'Âm thanh',
        desc: 'Cân bằng nhạc nền và hiệu ứng chiến đấu',
        svg: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>`,
      },
      {
        id: 'keys',
        label: 'Phím bấm',
        desc: 'Danh sách phím tắt điều khiển & mở nhanh tính năng',
        svg: `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M6 8h.01M10 8h.01M14 8h.01M18 8h.01M6 12h.01M10 12h.01M14 12h.01M18 12h.01M8 16h8"/></svg>`,
      },
    ];

    const toggleRow = (opt: string, title: string, desc: string, checked: boolean) => `
      <label class="opt-row">
        <span class="opt-row-info">
          <span class="opt-row-title">${title}</span>
          <span class="opt-row-desc">${desc}</span>
        </span>
        <span class="opt-switch">
          <input type="checkbox" data-opt="${opt}" ${checked ? 'checked' : ''}/>
          <span class="opt-switch-track"><span class="opt-switch-thumb"></span></span>
        </span>
      </label>
    `;

    const activeMeta = tabs.find((t) => t.id === this.state.optionTab) ?? tabs[0];
    let body = '';

    if (this.state.optionTab === 'game') {
      body = `
        <div class="opt-group">
          ${toggleRow('autoAim', 'Tự nhắm chưởng vào mục tiêu', 'Tự xoay hướng tung chiêu Ki về phía quái hoặc boss đang khóa.', s.autoAim)}
          ${toggleRow('autoTarget', 'Tự chọn mục tiêu gần nhất', 'Tự động khóa quái ở gần khi nhấn đánh mà chưa chọn mục tiêu.', s.autoTarget)}
          ${toggleRow('typewriterDialogue', 'Hiệu ứng gõ chữ hội thoại', 'Hiển thị lời thoại NPC chạy từng chữ mềm mại theo phong cách RPG.', s.typewriterDialogue)}
        </div>
      `;
    } else if (this.state.optionTab === 'ui') {
      body = `
        <div class="opt-group">
          ${toggleRow('largePanels', 'Cửa sổ cỡ lớn (+phóng nhẹ)', 'Tăng kích cỡ chữ và khung bảng cho màn hình độ phân giải cao.', s.largePanels)}
          ${toggleRow('showFps', 'Hiện số khung hình / giây (FPS)', 'Hiển thị bộ đếm FPS thời gian thực ở góc thanh HUD.', s.showFps)}
        </div>
        <div class="opt-danger-card">
          <div class="opt-row-info">
            <span class="opt-row-title" style="color:#fca5a5">Cứu kẹt khẩn cấp</span>
            <span class="opt-row-desc">Đưa nhân vật về ngay trước Nhà Quy Lão Kame nếu bị kẹt địa hình (không mất đồ hay SM/TN).</span>
          </div>
          <button type="button" class="opt-danger-btn" id="btn-unstuck">CỨU KẸT</button>
        </div>
        <div class="opt-card" style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px">
          <div class="opt-row-info">
            <span class="opt-row-title">Khôi phục cài đặt mặc định</span>
            <span class="opt-row-desc">Đặt lại toàn bộ tùy chọn hiển thị, đồ hoạ và âm thanh về trạng thái ban đầu.</span>
          </div>
          <button type="button" class="opt-preset-btn" id="btn-reset-opts" style="min-width:124px;padding:8px 12px"><strong>Mặc định</strong></button>
        </div>
      `;
    } else if (this.state.optionTab === 'overhead') {
      body = `
        <div class="opt-group">
          ${toggleRow('overheadMobName', 'Hiện tên quái vật', 'Hiển thị tên quái, Tinh Anh và Boss ngay phía trên đầu.', s.overheadMobName)}
          ${toggleRow('overheadMobHp', 'Hiện thanh máu quái vật', 'Hiển thị thanh HP trực quan trên đầu quái khi chiến đấu.', s.overheadMobHp)}
          ${toggleRow('overheadNpcName', 'Hiện tên NPC', 'Hiển thị nhãn vàng và vai trò phía trên các NPC trên đảo.', s.overheadNpcName)}
        </div>
      `;
    } else if (this.state.optionTab === 'graphics') {
      const presets: { k: 'high' | 'light' | 'ultralight'; label: string; sub: string }[] = [
        { k: 'high', label: 'Đẹp (Cao)', sub: 'Đủ bóng đổ & hiệu ứng' },
        { k: 'light', label: 'Nhẹ', sub: 'Cân bằng 60 FPS' },
        { k: 'ultralight', label: 'Siêu nhẹ', sub: 'Tối ưu máy yếu' },
      ];
      body = `
        <div class="opt-card">
          <div class="opt-row-info" style="margin-bottom:10px">
            <span class="opt-row-title">Mức đồ hoạ tổng thể</span>
            <span class="opt-row-desc">Điều chỉnh mật độ hạt Ki, bóng đổ và hiệu ứng môi trường.</span>
          </div>
          <div class="opt-preset-grid">
            ${presets
              .map(
                (p) => `
                <button type="button" class="opt-preset-btn ${s.graphicsPreset === p.k ? 'active' : ''}" data-gfx="${p.k}">
                  <strong>${p.label}</strong>
                  <span>${p.sub}</span>
                </button>`
              )
              .join('')}
          </div>
        </div>
        <div class="opt-group">
          ${toggleRow('lighting', 'Ánh sáng đuốc & hang rồng', 'Bật nguồn sáng ấm và quầng hào quang môi trường.', s.lighting)}
          ${toggleRow('cameraEffects', 'Rung camera khi đánh chí mạng', 'Tạo cảm giác lực đánh mạnh khi tung đòn chí mạng hoặc chưởng lớn.', s.cameraEffects)}
        </div>
        <div class="opt-slider-card">
          <div class="opt-slider-head">
            <span class="opt-row-title">Thu phóng góc nhìn (Zoom)</span>
            <span class="opt-val-pill" id="val-zoom">${s.worldZoom.toFixed(1)}x</span>
          </div>
          <input type="range" class="opt-range" min="0.7" max="1.6" step="0.1" value="${s.worldZoom}" id="rng-zoom"/>
          <div class="opt-slider-scale"><span>0.7x (Rộng)</span><span>1.0x (Chuẩn)</span><span>1.6x (Gần)</span></div>
        </div>
      `;
    } else if (this.state.optionTab === 'audio') {
      body = `
        <div class="opt-slider-card">
          <div class="opt-slider-head">
            <span class="opt-row-title">Âm lượng nhạc nền</span>
            <span class="opt-val-pill" id="val-music">${s.musicVol}%</span>
          </div>
          <input type="range" class="opt-range" min="0" max="100" value="${s.musicVol}" id="rng-music"/>
          <div class="opt-slider-scale"><span>Tắt</span><span>50%</span><span>100%</span></div>
        </div>
        <div class="opt-slider-card">
          <div class="opt-slider-head">
            <span class="opt-row-title">Âm lượng hiệu ứng chiến đấu (SFX)</span>
            <span class="opt-val-pill" id="val-sfx">${s.sfxVol}%</span>
          </div>
          <input type="range" class="opt-range" min="0" max="100" value="${s.sfxVol}" id="rng-sfx"/>
          <div class="opt-slider-scale"><span>Tắt</span><span>50%</span><span>100%</span></div>
        </div>
      `;
    } else {
      const keyLabels: Record<string, string> = {
        attack: 'Đánh thường (+ Chuột trái)',
        guard: 'Phòng thủ Ki (giữ)',
        charge: 'Gồng Ki (giữ)',
        dash: 'Lướt nhanh',
        boost: 'Tăng tốc (giữ khi đi/bay)',
        fly: 'Bay / Hạ cánh',
        nimbus: 'Gọi Cân Đẩu Vân',
        interact: 'Tương tác NPC / Hái đậu / Câu cá',
        inventory: 'Hành trang & Trang bị',
        skills: 'Bảng Kỹ Năng',
        mentor: 'Truyền Thụ Võ Đạo',
        quests: 'Sổ Nhiệm Vụ',
        map: 'Bản Đồ Thế Giới',
        radar: 'Rada Ngọc Rồng',
        economy: 'Rèn / Vòng quay / Capsule',
        senzu: 'Cây Đậu Thần',
        options: 'Tùy Chọn Hệ Thống',
      };
      body = `
        <div class="opt-keys-grid">
          ${Object.keys(DEFAULT_KEYBINDS)
            .map((k) => {
              const listening = this.rebindingKey === k;
              const code = s.keybinds[k] ?? DEFAULT_KEYBINDS[k];
              return `
              <div class="opt-key-row">
                <span class="opt-key-lbl">${keyLabels[k] ?? k.toUpperCase()}</span>
                <button type="button" class="opt-kbd-btn ${listening ? 'listening' : ''}" data-rebind="${k}" title="Bấm để đổi phím">
                  ${listening ? 'Nhấn phím...' : formatKeyCode(code)}
                </button>
              </div>`;
            })
            .join('')}
        </div>
        <div class="opt-keys-foot">
          <span class="opt-keys-hint">Bấm vào phím để đổi (tự hoán đổi nếu trùng · <b>Esc</b> để hủy). Cố định: <b>WASD</b> di chuyển · <b>1–9, 0</b> chiêu thức · <b>Enter</b> chat.</span>
          <button type="button" class="opt-preset-btn" id="btn-reset-keys" style="padding:6px 12px;white-space:nowrap"><strong>Phím mặc định</strong></button>
        </div>
      `;
    }

    return `
      <div class="panel-box opt-shell">
        <div class="opt-header">
          <div class="opt-header-left">
            <div class="opt-header-ico">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
            </div>
            <div>
              <div class="opt-header-title">TUỲ CHỌN HỆ THỐNG <span class="opt-hk">O</span></div>
              <div class="opt-header-sub">Tinh chỉnh trải nghiệm chiến đấu, hiển thị & âm thanh</div>
            </div>
          </div>
          <button type="button" class="panel-close-btn" data-close="1" aria-label="Đóng">✕</button>
        </div>
        <div class="opt-layout">
          <nav class="opt-nav" aria-label="Danh mục tùy chọn">
            ${tabs
              .map(
                (t) => `
                <button type="button" class="opt-nav-btn ${this.state.optionTab === t.id ? 'active' : ''}" data-otab="${t.id}">
                  <span class="opt-nav-ico">${t.svg}</span>
                  <span>${t.label}</span>
                </button>`
              )
              .join('')}
          </nav>
          <div class="opt-stage">
            <div class="opt-stage-head">
              <h3>${activeMeta.label}</h3>
              <p>${activeMeta.desc}</p>
            </div>
            <div class="opt-stage-body">${body}</div>
          </div>
        </div>
      </div>
    `;
  }

  private buildEconomyPanel(): string {
    const oreCount = this.state.bag.find((b) => b.id === 'copper_ore')?.count ?? 0;
    const woodCount = this.state.bag.find((b) => b.id === 'forest_wood')?.count ?? 0;
    const capCount = this.state.bag.find((b) => b.id === 'capsule')?.count ?? 0;
    const fishPrices: Array<{ id: string; label: string; iconKey: string; price: number }> = [
      { id: 'fish_paozu', label: 'Cá Paozu', iconKey: 'fish_paozu', price: 250 },
      { id: 'fish_gold', label: 'Cá Vàng', iconKey: 'fish_gold', price: 650 },
      { id: 'fish_dragon', label: 'Cá Rồng', iconKey: 'fish_dragon', price: 1800 },
      { id: 'spirit_mushroom', label: 'Nấm Linh Chi', iconKey: 'mushroom', price: 450 },
    ];
    let sellCount = 0;
    let sellTotalZeni = 0;
    const fishRows = fishPrices.map((f) => {
      const cnt = this.state.bag.find((b) => b.id === f.id)?.count ?? 0;
      sellCount += cnt;
      sellTotalZeni += cnt * f.price;
      return { ...f, count: cnt };
    });

    const equippedSlots = EQUIP_HEX_SLOTS.filter((s) => this.state.equipped?.[s]);
    const forgeSvg = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 12-8.5 8.5c-.83.83-2.17.83-3 0 0 0 0 0 0 0a2.12 2.12 0 0 1 0-3L12 9"/><path d="M17.64 15 22 10.64"/><path d="m20.91 11.7-1.25-1.25c-.6-.6-.93-1.4-.93-2.25v-.86L16.01 4.6a5.56 5.56 0 0 0-3.94-1.64H9l.92.82A6.18 6.18 0 0 1 12 8.4v1.56l2 2h2.47l2.26 1.91"/></svg>`;
    const wheelSvg = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3v6.5M12 14.5V21M3 12h6.5M14.5 12H21M5.6 5.6l4.6 4.6M13.8 13.8l4.6 4.6M18.4 5.6l-4.6 4.6M10.2 13.8l-4.6 4.6"/></svg>`;
    const capSvg = `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m10.5 20.5 10-10a4.95 4.95 0 1 0-7-7l-10 10a4.95 4.95 0 1 0 7 7Z"/><path d="m8.5 8.5 7 7"/></svg>`;
    const crownSvg = `<svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M3 18h18v2H3v-2zm0-2 2-9 5 4 2-6 2 6 5-4 2 9H3z"/></svg>`;

    const tabs: Array<{ id: 'forge' | 'wheel' | 'capsule'; label: string; icon: string; badge?: string }> = [
      { id: 'forge', label: 'Rèn Cường Hóa', icon: forgeSvg, badge: `${equippedSlots.length}` },
      { id: 'wheel', label: 'Vòng Quay May Mắn', icon: wheelSvg },
      { id: 'capsule', label: 'Capsule & Chợ Cá', icon: capSvg, badge: capCount + sellCount > 0 ? `${capCount + sellCount}` : undefined },
    ];
    const tabBar = `<div class="eco-tabs" role="tablist" aria-label="Chức năng Xưởng Rèn">${tabs
      .map(
        (t) => `<button type="button" role="tab" aria-selected="${this.economyTab === t.id}" class="eco-tab ${this.economyTab === t.id ? 'active' : ''}" data-etab="${t.id}">
          ${t.icon}
          <span>${t.label}</span>
          ${t.badge ? `<span class="eco-tab-badge">${t.badge}</span>` : ''}
        </button>`
      )
      .join('')}</div>`;

    const msgTone = this.economyMsg.startsWith('❌') || this.economyMsg.startsWith('💨')
      ? 'err'
      : this.economyMsg.includes('JACKPOT') || this.economyMsg.includes('CAPSULE VÀNG')
        ? 'jackpot'
        : 'ok';
    const cleanMsg = this.economyMsg.replace(/^[❌✅💨🎉💎🫘💊🪨⚡🧪👑✨🌟🟡]\s*/u, '');
    const bannerHtml = this.economyMsg
      ? `<div class="eco-banner ${msgTone}" role="status">
          <span class="eco-banner-dot" aria-hidden="true"></span>
          <span>${cleanMsg}</span>
        </div>`
      : '';

    let body = '';
    if (this.economyTab === 'forge') {
      const cardsHtml = equippedSlots
        .map((slot) => {
          const eq = this.state.equipped[slot]!;
          const lv = eq.enhance ?? 0;
          const isMax = lv >= 10;
          const zeniCost = 5000 + lv * 4500;
          const oreCost = 1 + Math.floor(lv / 2);
          const rate = Math.max(55, 100 - lv * 5);
          const nextGain = Math.max(120, Math.round(eq.powerBonus * 0.18));
          const hasZeni = this.state.zeni >= zeniCost;
          const hasOre = oreCount >= oreCost;
          const canForge = !isMax && hasZeni && hasOre;
          const ico = gearIconHtml(getGearIconId(eq.gearId || '') ?? eq.gearId ?? null, eq.icon, 28);
          const rateTone = rate >= 80 ? 'high' : rate >= 65 ? 'mid' : 'low';
          return `<article class="eco-forge-card rarity-${eq.rarity} ${isMax ? 'is-max' : ''}">
            <div class="eco-fc-head">
              <div class="eco-fc-ico">${ico}</div>
              <div class="eco-fc-meta">
                <div class="eco-fc-name">${eq.name}</div>
                <div class="eco-fc-slot">${eq.slotLabel || EQUIP_SLOT_META[slot].label}</div>
              </div>
              <span class="eco-fc-lv ${isMax ? 'max' : ''}">+${lv}</span>
            </div>
            <div class="eco-fc-stats">
              <div class="eco-fc-stat">
                <span>Lực chiến</span>
                <b>+${fmt(eq.powerBonus)}${isMax ? '' : ` <small>→ +${fmt(eq.powerBonus + nextGain)}</small>`}</b>
              </div>
              <div class="eco-fc-rate-row">
                <span>Tỉ lệ thành công</span>
                <b class="${rateTone}">${isMax ? 'MAX' : `${rate}%`}</b>
              </div>
              <div class="eco-rate-bar"><div class="eco-rate-fill ${rateTone}" style="width:${isMax ? 100 : rate}%"></div></div>
            </div>
            ${
              isMax
                ? `<div class="eco-fc-costs done">Trang bị đã đạt cường hóa tối đa</div>`
                : `<div class="eco-fc-costs">
                    <span class="eco-cost-chip ${hasZeni ? 'ok' : 'short'}">${uiIcon('zeni', 13)} ${fmt(zeniCost)}</span>
                    <span class="eco-cost-chip ${hasOre ? 'ok' : 'short'}">${uiIcon('copper_ore', 13)} ${oreCost} Quặng</span>
                  </div>`
            }
            <button type="button" class="eco-btn-primary ${canForge ? 'ready' : ''}" data-forge-slot="${slot}" ${isMax ? 'disabled' : ''}>
              ${isMax ? 'ĐÃ TỐI ĐA (+10)' : `${forgeSvg}<span>Rèn lên +${lv + 1}</span>`}
            </button>
          </article>`;
        })
        .join('');

      body = `
        <div class="eco-forge-bar">
          <div class="eco-forge-bar-copy">
            <strong>Lò Rèn Cường Hóa Trang Bị</strong>
            <small>Nâng cấp +1 → +10 bằng Zeni &amp; Quặng Đồng. Thất bại giữ nguyên cấp, không vỡ trang bị.</small>
          </div>
          <div class="eco-mat-pills">
            <span class="eco-mat-pill">${uiIcon('copper_ore', 16)}<span>Quặng Đồng</span><b>${fmt(oreCount)}</b></span>
            <span class="eco-mat-pill">${uiIcon('wood', 16)}<span>Gỗ Rừng</span><b>${fmt(woodCount)}</b></span>
          </div>
        </div>
        ${bannerHtml}
        <div class="eco-forge-grid">
          ${cardsHtml || `<div class="eco-empty">Chưa mặc trang bị nào để rèn cường hóa. Hãy mở Túi Đồ (B) để trang bị trước.</div>`}
        </div>
      `;
    } else if (this.economyTab === 'wheel') {
      const prizes: Array<{ short: string; full: string; icon: string; jackpot?: boolean }> = [
        { short: '+25K Z', full: '+25.000 Zeni', icon: uiIcon('zeni', 15) },
        { short: '+20 KC', full: '+20 Kim Cương', icon: uiIcon('diamond', 15) },
        { short: '3 Đậu', full: '3 Đậu Thần', icon: uiIcon('senzu', 15) },
        { short: '2 Cap', full: '2 Viên Capsule', icon: uiIcon('capsule', 15) },
        { short: '4 Quặng', full: '4 Quặng Đồng', icon: uiIcon('copper_ore', 15) },
        { short: '+15K SM', full: '+15.000 Sức Mạnh', icon: uiIcon('power', 15) },
        { short: '5 HP', full: '5 Thuốc HP', icon: uiIcon('hp_pot', 15) },
        { short: 'JACKPOT', full: '80K Z + 1 Cap', icon: crownSvg, jackpot: true },
      ];
      const canSpin = !this.wheelSpinning && this.state.zeni >= 5000;
      const rimDots = Array.from({ length: 16 }, (_, i) => `<span class="eco-wheel-dot" style="--dot-deg:${i * 22.5}deg"></span>`).join('');
      body = `
        <div class="eco-wheel-stage">
          <div class="eco-wheel-arena">
            <div class="eco-wheel-wrap">
              <div class="eco-wheel-pointer" aria-hidden="true">
                <svg viewBox="0 0 28 32" width="28" height="32"><polygon points="14,30 2,4 26,4" fill="#fde047" stroke="#78350f" stroke-width="2.2" stroke-linejoin="round"/></svg>
              </div>
              <div class="eco-wheel-rim" aria-hidden="true">${rimDots}</div>
              <div class="wheel-disc eco-wheel-disc" id="fortune-wheel-disc" style="transform:rotate(${this.wheelAngle}deg)">
                ${prizes
                  .map(
                    (p, i) => `<div class="eco-wheel-lbl ${p.jackpot ? 'jackpot' : ''}" style="transform:rotate(${i * 45 + 22.5}deg) translateY(-92px)">
                      <span class="eco-wl-ico">${p.icon}</span>
                      <span>${p.short}</span>
                    </div>`
                  )
                  .join('')}
              </div>
              <div class="eco-wheel-hub" aria-hidden="true"><span>KAME</span></div>
            </div>
          </div>
          <div class="eco-wheel-side">
            <div class="eco-ws-head">
              <div>
                <div class="eco-ws-kicker">SỰ KIỆN ĐẢO KAME</div>
                <div class="eco-ws-title">Vòng Quay May Mắn</div>
              </div>
              <span class="eco-ws-cost">${uiIcon('zeni', 14)} 5.000 Z / lượt</span>
            </div>
            <div class="eco-ws-desc">100% trúng quà ở mỗi lượt quay — cơ hội nhận <b>Jackpot 80.000 Zeni + 1 Viên Nang Capsule</b>.</div>
            ${bannerHtml}
            <div class="eco-prize-grid">
              ${prizes
                .map(
                  (p) => `<div class="eco-prize-chip ${p.jackpot ? 'jackpot' : ''}">
                    <span class="eco-pc-ico">${p.icon}</span>
                    <span>${p.full}</span>
                  </div>`
                )
                .join('')}
            </div>
            <button type="button" class="eco-btn-primary lg ${canSpin ? 'ready' : ''}" id="btn-spin-wheel" ${this.wheelSpinning ? 'disabled' : ''}>
              ${wheelSvg}
              <span>${this.wheelSpinning ? 'Đang quay thưởng...' : 'Quay Ngay · 5.000 Zeni'}</span>
            </button>
          </div>
        </div>
      `;
    } else {
      const canBuyCap = this.state.zeni >= 8000;
      body = `
        ${bannerHtml}
        <div class="eco-cap-grid">
          <section class="eco-cap-card">
            <div class="eco-cap-top">
              <span class="eco-ws-kicker">CAPSULE CORP · HOI-POI</span>
              <span class="eco-cap-own">Đang có <b>${fmt(capCount)}</b> viên</span>
            </div>
            <div class="eco-cap-hero">
              <div class="eco-cap-orb">
                <img src="/assets/ui/drops/capsule.png" alt="Viên Nang Capsule" />
              </div>
              <div class="eco-cap-title">Viên Nang Capsule Hoi-Poi</div>
              <div class="eco-cap-sub">Nhặt từ Quái / Boss, Vòng Quay hoặc mua trực tiếp để mở quà ngẫu nhiên.</div>
            </div>
            <div class="eco-cap-pool">
              <div class="eco-pool-chip">${uiIcon('diamond', 14)} +35 Kim Cương</div>
              <div class="eco-pool-chip">${uiIcon('copper_ore', 14)} +6 Quặng Đồng</div>
              <div class="eco-pool-chip">${uiIcon('senzu', 14)} +3 Đậu Thần</div>
              <div class="eco-pool-chip gold">${uiIcon('zeni', 14)} Vàng: +35K Z &amp; +500 LC</div>
            </div>
            <div class="eco-cap-actions">
              <button type="button" class="eco-btn-primary lg ${capCount > 0 ? 'ready' : ''}" id="btn-open-capsule" ${capCount <= 0 ? 'disabled' : ''}>
                ${capSvg}
                <span>Mở 1 Capsule</span>
              </button>
              <button type="button" class="eco-btn-ghost ${canBuyCap ? 'can' : ''}" id="btn-buy-capsule">
                <span>Mua 1 viên</span>
                <small>${uiIcon('zeni', 13)} 8.000 Z</small>
              </button>
            </div>
          </section>

          <section class="eco-market-card">
            <div class="eco-cap-top">
              <span class="eco-ws-kicker">THƯƠNG NHÂN BỜ BIỂN</span>
              <span class="eco-market-cnt">Có thể bán: <b>${fmt(sellCount)}</b></span>
            </div>
            <div class="eco-market-title">
              ${uiIcon('fish_gold', 22)}
              <div>
                <strong>Chợ Thu Mua Cá &amp; Nấm Đảo Kame</strong>
                <small>Câu cá ngoài bờ biển (phím <kbd>G</kbd>) và hái Nấm Linh Chi để đổi lấy Zeni.</small>
              </div>
            </div>
            <div class="eco-fish-list">
              ${fishRows
                .map(
                  (f) => `<div class="eco-fish-row ${f.count > 0 ? 'has' : ''}">
                    <div class="eco-fish-left">
                      ${uiIcon(f.iconKey, 20)}
                      <span class="eco-fish-name">${f.label}</span>
                    </div>
                    <span class="eco-fish-price">${fmt(f.price)} Z / cái</span>
                    <span class="eco-fish-qty">×${f.count}</span>
                  </div>`
                )
                .join('')}
            </div>
            <div class="eco-market-foot">
              <div class="eco-market-sum">
                <span>Tổng thu về</span>
                <b>${uiIcon('zeni', 15)} +${fmt(sellTotalZeni)} Zeni</b>
              </div>
              <button type="button" class="eco-btn-primary ${sellCount > 0 ? 'ready' : ''}" id="btn-sell-fish" ${sellCount <= 0 ? 'disabled' : ''}>
                ${uiIcon('zeni', 14)}
                <span>Bán Tất Cả</span>
              </button>
            </div>
          </section>
        </div>
      `;
    }

    return `<div class="panel-box eco-modal-box" role="dialog" aria-label="Xưởng Rèn, Vòng Quay và Capsule">
      <div class="eco-head">
        <div class="eco-head-left">
          <div class="eco-head-ico" aria-hidden="true">${forgeSvg}</div>
          <div>
            <div class="eco-title">XƯỞNG RÈN · VÒNG QUAY · CAPSULE</div>
            <div class="eco-sub">Cường hóa trang bị, thử vận may Đảo Kame &amp; giao dịch Viên Nang Hoi-Poi</div>
          </div>
        </div>
        <div class="eco-head-right">
          <div class="eco-wallet">
            <span class="eco-w-chip gold">${uiIcon('zeni', 14)}<b>${fmtCompact(this.state.zeni)}</b></span>
            <span class="eco-w-chip cyan">${uiIcon('diamond', 14)}<b>${fmt(this.state.diamonds)}</b></span>
            <span class="eco-w-chip">${uiIcon('copper_ore', 14)}<b>${fmt(oreCount)}</b></span>
          </div>
          <button type="button" class="mt-close-btn" data-close="1" aria-label="Đóng bảng Xưởng Rèn">
            <kbd>Esc</kbd>
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>
      </div>
      ${tabBar}
      <div class="eco-body">${body}</div>
    </div>`;
  }

  private buildSenzuTreePanel(): string {
    const info = this.world.getSenzuTreeInfo();
    const senzuInBag = this.state.bag.find((b) => b.id === 'senzu')?.count ?? 0;
    const stage =
      info.beans === 0 ? 0 : info.beans >= Math.ceil(info.maxBeans * 0.75) || info.level >= 3 ? 2 : 1;
    const fillPct = Math.min(100, Math.round((info.beans / Math.max(1, info.maxBeans)) * 100));
    const isMax = info.level >= info.maxLevel;
    const canAffordWater = this.state.zeni >= 1500 && info.waterCd <= 0 && info.beans < info.maxBeans;
    const canAffordUpgrade = !isMax && this.state.zeni >= info.upgradeCost;

    const dropSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`;
    const upSvg = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6"/><path d="m18 9-6-6-6 6"/></svg>`;
    const leafSvg = `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22V12m0 0C12 7 7 4 3 5c0 4 3 8 9 7zm0 0c0-5 5-8 9-7 0 4-3 8-9 7z"/></svg>`;

    const levelDots = Array.from({ length: info.maxLevel }, (_, i) => {
      const lv = i + 1;
      const cls = lv <= info.level ? 'on' : '';
      return `<span class="sz-lv-dot ${cls}" title="Cấp ${lv}"></span>`;
    }).join('');

    return `
      <div class="panel-box sz-shell">
        <div class="sz-header">
          <div class="sz-header-left">
            <div class="sz-header-ico">${leafSvg}</div>
            <div>
              <div class="sz-header-title">
                CÂY ĐẬU THẦN
                <span class="sz-lv-pill">CẤP ${info.level}/${info.maxLevel}</span>
                <span class="opt-hk">U</span>
              </div>
              <div class="sz-header-sub">Trồng tại sân Nhà Quy Lão · Đậu Thần hồi đầy 100% HP &amp; KI</div>
            </div>
          </div>
          <div class="sz-header-right">
            <span class="sz-zeni-pill">${uiIcon('zeni', 14)} ${fmt(this.state.zeni)}</span>
            <button type="button" class="panel-close-btn" data-close="1" aria-label="Đóng">✕</button>
          </div>
        </div>

        <div class="sz-body">
          ${this.economyMsg ? `<div class="sz-banner">${this.economyMsg}</div>` : ''}
          <div class="sz-grid">
            <div class="sz-sanctuary">
              <div class="sz-tree-stage">
                <div class="sz-tree-glow"></div>
                <img class="sz-tree-img" src="/assets/map/economy/senzu_tree_${stage}.png" alt="Cây Đậu Thần Cấp ${info.level}"/>
              </div>
              <div class="sz-lv-track">${levelDots}</div>
              <div class="sz-bean-readout">
                ${uiIcon('senzu', 18)}
                <strong>${info.beans} / ${info.maxBeans}</strong>
                <span>hạt chín</span>
              </div>
              <div class="sz-bar">
                <div class="sz-bar-fill ${info.beans >= info.maxBeans ? 'full' : ''}" style="width:${fillPct}%"></div>
              </div>
              <div class="sz-timer ${info.remSec === 0 ? 'ready' : ''}">
                ${info.remSec > 0 ? `Kết thêm 1 hạt sau <b>${info.remSec}s</b>` : 'Đã đầy hạt chín trên cành'}
              </div>
            </div>

            <div class="sz-controls">
              <div class="sz-metrics">
                <div class="sz-metric">
                  <span class="sz-metric-lbl">Trong túi</span>
                  <strong class="sz-metric-val green">${senzuInBag} hạt</strong>
                </div>
                <div class="sz-metric">
                  <span class="sz-metric-lbl">Tốc độ mọc</span>
                  <strong class="sz-metric-val cyan">${info.growSec}s / hạt</strong>
                </div>
                <div class="sz-metric">
                  <span class="sz-metric-lbl">Sức chứa</span>
                  <strong class="sz-metric-val gold">${info.maxBeans} hạt</strong>
                </div>
              </div>

              <div class="sz-actions">
                <button type="button" class="sz-btn harvest" id="btn-senzu-harvest" ${info.beans <= 0 ? 'disabled' : ''}>
                  <span class="sz-btn-main">
                    ${uiIcon('senzu', 18)}
                    <span>
                      <strong>${info.beans > 0 ? `Hái ngay ${info.beans} Đậu Thần` : 'Chưa có hạt chín'}</strong>
                      <small>Thu hoạch vào hành trang (dùng nhanh ở thanh chiêu)</small>
                    </span>
                  </span>
                  <span class="sz-btn-tag">${info.beans > 0 ? `+${info.beans}` : '0'}</span>
                </button>

                <button type="button" class="sz-btn water" id="btn-senzu-water" ${info.waterCd > 0 ? 'disabled' : ''}>
                  <span class="sz-btn-main">
                    <span class="sz-btn-ico cyan">${dropSvg}</span>
                    <span>
                      <strong>Tưới Nước Thần ${info.waterCd > 0 ? `(${info.waterCd}s)` : ''}</strong>
                      <small>Kích thích kết ngay +2 hạt Đậu Thần trên cành</small>
                    </span>
                  </span>
                  <span class="sz-cost ${canAffordWater ? '' : 'dim'}">${uiIcon('zeni', 12)} 1.500</span>
                </button>

                <button type="button" class="sz-btn upgrade" id="btn-senzu-upgrade" ${isMax ? 'disabled' : ''}>
                  <span class="sz-btn-main">
                    <span class="sz-btn-ico green">${upSvg}</span>
                    <span>
                      <strong>${isMax ? 'Đã đạt Cấp Tối Đa' : `Nâng cấp lên Cấp ${info.level + 1}`}</strong>
                      <small>${isMax ? 'Cây Đậu Thần đã đạt sức mạnh tối thượng' : `Tăng sức chứa lên ${info.maxBeans + 2} hạt · mọc nhanh hơn & đầy cành ngay`}</small>
                    </span>
                  </span>
                  <span class="sz-cost ${canAffordUpgrade ? '' : 'dim'}">${isMax ? 'MAX' : `${uiIcon('zeni', 12)} ${fmt(info.upgradeCost)}`}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  /** Bảng 4 cột Truyền Thụ Võ Đạo giống ảnh mẫu (4 phái lục giác + panel chi tiết bên phải) */
  private buildMentorTreePanel(): string {
    return buildMentorTreePanel.call(this);
  }

  private buildAutoSettingsPanel(): string {
    return buildAutoSettingsPanel.call(this);
  }

  private wirePanelEvents(mount: HTMLElement) {
    wireInventoryPanelEvents.call(this, mount);

    wireAutoPanelEvents.call(this, mount);
    mount.querySelectorAll<HTMLElement>('[data-upgrade-skill]').forEach((el) =>
      el.addEventListener('click', () => {
        const sid = el.dataset.upgradeSkill || '';
        if (this.world.upgradeSkillLevel(sid)) {
          this.renderPanel();
          this.refreshBars();
        }
      })
    );
    mount.querySelectorAll<HTMLSelectElement>('[data-assign-skill]').forEach((el) =>
      el.addEventListener('change', () => {
        const sid = el.dataset.assignSkill || '';
        const val = el.value;
        this.world.assignSkillToHotbar(sid, val === '' ? null : Number(val));
        this.renderPanel();
        this.refreshBars();
      })
    );
    mount.querySelectorAll<HTMLElement>('[data-buy-book]').forEach((el) =>
      el.addEventListener('click', () => {
        const sid = el.dataset.buyBook || '';
        const pay = (el.dataset.pay === 'zeni' ? 'zeni' : 'diamond') as 'zeni' | 'diamond';
        if (this.world.buySkillBook(sid, pay)) {
          this.renderPanel();
          this.refreshBars();
        }
      })
    );
    mount.querySelectorAll<HTMLElement>('[data-goto-books]').forEach((el) =>
      el.addEventListener('click', () => {
        this.state.skillTab = 'books';
        this.sound.click();
        this.renderPanel();
      })
    );

    wireMentorPanelEvents.call(this, mount);
    mount.querySelectorAll('[data-stab]').forEach((el) =>
      el.addEventListener('click', () => {
        this.state.skillTab = (el as HTMLElement).dataset.stab as SkillCategory;
        this.renderPanel();
      })
    );
    mount.querySelectorAll('[data-cast]').forEach((el) =>
      el.addEventListener('click', () => {
        const id = (el as HTMLElement).dataset.cast || '';
        this.togglePanel(null);
        if (id === 'fly') {
          this.world.toggleFly();
          return;
        }
        if (id === 'ssj_gold') {
          this.world.activateTransformForm('ssj');
          return;
        }
        const sk = this.state.skills.find((x) => x.id === id);
        if (sk?.hotkey) {
          const hk = sk.hotkey.toUpperCase();
          if (hk === 'F') { this.world.toggleFly(); return; }
          if (hk === 'C') { this.world.activateTransformForm('ssj'); return; }
          if (hk === 'Y') { this.world.triggerSkill(10); return; }
          const num = Number(hk);
          if (num >= 1 && num <= 9) { this.world.triggerSkill(num - 1); return; }
        }
        if (id === 'mafuba') this.world.triggerSkill(10);
      })
    );
    mount.querySelectorAll('[data-buy-skill]').forEach((el) =>
      el.addEventListener('click', () => {
        const s = this.state.skills.find((x) => x.id === (el as HTMLElement).dataset.buySkill);
        if (s && s.bookPriceZeni && this.state.zeni >= s.bookPriceZeni) {
          this.state.zeni -= s.bookPriceZeni;
          s.unlocked = true;
          this.sound.pickup();
          this.renderPanel();
        }
      })
    );
    wireWorldMapPanelEvents.call(this, mount);
    mount.querySelector('#radar-knob')?.addEventListener('click', () => {
      this.state.radarRange = this.state.radarRange === 160 ? 320 : this.state.radarRange === 320 ? 640 : 160;
      this.sound.click();
      this.renderPanel();
    });
    mount.querySelectorAll<HTMLElement>('[data-radar-range]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const r = Number(btn.dataset.radarRange || 160) as 160 | 320 | 640;
        this.state.radarRange = r;
        this.sound.click();
        this.renderPanel();
      })
    );
    mount.querySelectorAll('[data-open-panel]').forEach((el) =>
      el.addEventListener('click', () => {
        const target = (el as HTMLElement).dataset.openPanel as PanelId;
        this.state.activePanel = target;
        if (target === 'worldmap') {
          this.worldMapPlanet = null;
          const here = getWaypointById(this.state.zoneId);
          if (here) this.selectedWaypointId = here.id;
        }
        this.renderPanel();
        this.updateNavHighlight();
      })
    );
    mount.querySelectorAll('[data-mn-action]').forEach((el) =>
      el.addEventListener('click', () => {
        const act = (el as HTMLElement).dataset.mnAction;
        this.togglePanel(null);
        if (act === 'auth') this.openAuthModal();
        else if (act === 'lb') this.openLeaderboardModal();
        else if (act === 'switch_char') this.onSwitchCharacter?.();
      })
    );
    mount.querySelectorAll('[data-otab]').forEach((el) =>
      el.addEventListener('click', () => {
        this.rebindingKey = null;
        (window as unknown as { __nroRebindingKey?: boolean }).__nroRebindingKey = false;
        this.state.optionTab = (el as HTMLElement).dataset.otab as OptionTab;
        this.renderPanel();
      })
    );
    mount.querySelectorAll('[data-rebind]').forEach((el) =>
      el.addEventListener('click', () => {
        const k = (el as HTMLElement).dataset.rebind!;
        if (this.rebindingKey === k) {
          this.rebindingKey = null;
          (window as unknown as { __nroRebindingKey?: boolean }).__nroRebindingKey = false;
        } else {
          this.rebindingKey = k;
          (window as unknown as { __nroRebindingKey?: boolean }).__nroRebindingKey = true;
        }
        this.sound.click();
        this.renderPanel();
      })
    );
    mount.querySelector('#btn-reset-keys')?.addEventListener('click', () => {
      this.rebindingKey = null;
      (window as unknown as { __nroRebindingKey?: boolean }).__nroRebindingKey = false;
      this.state.settings.keybinds = { ...DEFAULT_KEYBINDS };
      saveGameSettings(this.state.settings);
      this.sound.pickup();
      this.renderPanel();
    });
    mount.querySelectorAll('[data-opt]').forEach((el) =>
      el.addEventListener('change', () => {
        const k = (el as HTMLInputElement).dataset.opt as keyof GameState['settings'];
        (this.state.settings as unknown as Record<string, boolean>)[k] = (el as HTMLInputElement).checked;
        saveGameSettings(this.state.settings);
        this.world.applyGraphicsSettings();
        if (k === 'largePanels') this.renderPanel();
      })
    );
    mount.querySelectorAll('[data-gfx]').forEach((el) =>
      el.addEventListener('click', () => {
        this.state.settings.graphicsPreset = (el as HTMLElement).dataset.gfx as 'high' | 'light' | 'ultralight';
        saveGameSettings(this.state.settings);
        this.world.applyGraphicsSettings();
        this.renderPanel();
      })
    );
    mount.querySelector('#rng-zoom')?.addEventListener('input', (e) => {
      const v = Number((e.target as HTMLInputElement).value);
      this.state.settings.worldZoom = v;
      saveGameSettings(this.state.settings);
      const lbl = mount.querySelector('#val-zoom');
      if (lbl) lbl.textContent = `${v.toFixed(1)}x`;
      this.world.applyGraphicsSettings();
    });
    mount.querySelector('#rng-sfx')?.addEventListener('input', (e) => {
      const v = Number((e.target as HTMLInputElement).value);
      this.state.settings.sfxVol = v;
      this.sound.sfxVol = v / 100;
      saveGameSettings(this.state.settings);
      const lbl = mount.querySelector('#val-sfx');
      if (lbl) lbl.textContent = `${v}%`;
    });
    mount.querySelector('#rng-music')?.addEventListener('input', (e) => {
      const v = Number((e.target as HTMLInputElement).value);
      this.state.settings.musicVol = v;
      this.sound.setMusicVol(v / 100);
      if (v > 0) this.sound.unlockAndStartMusic();
      saveGameSettings(this.state.settings);
      const lbl = mount.querySelector('#val-music');
      if (lbl) lbl.textContent = `${v}%`;
    });
    mount.querySelector('#btn-unstuck')?.addEventListener('click', () => {
      this.world.rescueUnstuck();
      this.togglePanel(null);
    });
    mount.querySelector('#btn-reset-opts')?.addEventListener('click', () => {
      Object.assign(this.state.settings, structuredClone(DEFAULT_SETTINGS));
      saveGameSettings(this.state.settings);
      this.sound.sfxVol = this.state.settings.sfxVol / 100;
      this.sound.setMusicVol(this.state.settings.musicVol / 100);
      this.world.applyGraphicsSettings();
      this.renderPanel();
    });

    // Nhóm 4: Economy Panel (Forge / Fortune Wheel / Capsule & Fish Market)
    mount.querySelectorAll('[data-etab]').forEach((el) =>
      el.addEventListener('click', () => {
        this.economyTab = (el as HTMLElement).dataset.etab as 'forge' | 'wheel' | 'capsule';
        this.economyMsg = '';
        this.renderPanel();
      })
    );
    mount.querySelectorAll('[data-forge-slot]').forEach((el) =>
      el.addEventListener('click', () => {
        const slot = (el as HTMLElement).dataset.forgeSlot as EquipSlot;
        const eq = this.state.equipped ? this.state.equipped[slot] : undefined;
        if (!eq) return;
        const lv = eq.enhance ?? 0;
        if (lv >= 10) return;
        const zeniCost = 5000 + lv * 4500;
        const oreCost = 1 + Math.floor(lv / 2);
        const ore = this.state.bag.find((b) => b.id === 'copper_ore');
        if (this.state.zeni < zeniCost) {
          this.economyMsg = `❌ Không đủ Zeni (cần ${fmt(zeniCost)} Z)!`;
          this.renderPanel();
          return;
        }
        if (!ore || ore.count < oreCost) {
          this.economyMsg = `❌ Thiếu Quặng Đồng (cần ${oreCost} 🪨 — đào ở Hang Rồng hoặc hạ quái)!`;
          this.renderPanel();
          return;
        }
        this.state.zeni -= zeniCost;
        ore.count -= oreCost;
        const rate = Math.max(55, 100 - lv * 5);
        if (Math.random() * 100 <= rate) {
          eq.enhance = lv + 1;
          const bonusAdd = Math.max(120, Math.round(eq.powerBonus * 0.18));
          eq.powerBonus += bonusAdd;
          this.state.scouterPower += bonusAdd;
          this.sound.pickup();
          this.economyMsg = `✅ Cường hóa thành công ${eq.name} lên +${eq.enhance} (+${fmt(bonusAdd)} Lực chiến)!`;
          // Advance story chapter 5 forge step if unlocked
          const q5 = this.state.quests.find((q) => q.id === 'q_story_5' && q.unlocked !== false && !q.done);
          if (q5) {
            q5.progress = Math.min(q5.target, q5.progress + 1);
            if (q5.progress >= q5.target) q5.done = true;
          }
        } else {
          this.sound.melee();
          this.economyMsg = `💨 Rèn thất bại! ${eq.name} vẫn giữ nguyên +${lv}.`;
        }
        this.refreshBars();
        this.renderPanel();
      })
    );
    mount.querySelector('#btn-spin-wheel')?.addEventListener('click', () => {
      if (this.wheelSpinning) return;
      if (this.state.zeni < 5000) {
        this.economyMsg = '❌ Cần 5.000 Zeni để quay!';
        this.renderPanel();
        return;
      }
      this.state.zeni -= 5000;
      this.wheelSpinning = true;
      const winIdx = Math.floor(Math.random() * 8);
      // Spin 4 full rotations + land precisely under top pointer
      const targetMod = (360 - (winIdx * 45 + 22.5)) % 360;
      const curMod = ((this.wheelAngle % 360) + 360) % 360;
      const delta = (targetMod - curMod + 360) % 360;
      this.wheelAngle += 1440 + delta;
      this.sound.dash();
      const disc = mount.querySelector('#fortune-wheel-disc') as HTMLElement | null;
      if (disc) disc.style.transform = `rotate(${this.wheelAngle}deg)`;
      const btn = mount.querySelector('#btn-spin-wheel') as HTMLButtonElement | null;
      if (btn) { btn.disabled = true; btn.textContent = 'Đang quay...'; }
      setTimeout(() => {
        this.wheelSpinning = false;
        if (winIdx === 0) { this.state.zeni += 25000; this.economyMsg = '🎉 Trúng +25.000 Zeni!'; }
        else if (winIdx === 1) { this.state.diamonds += 20; this.economyMsg = '💎 Trúng +20 Kim Cương!'; }
        else if (winIdx === 2) { this.world.addBagItem('senzu', 'Đậu Thần', '🫘', 'epic', 'consumable', 'Hồi đầy 100% HP & KI', 3); this.economyMsg = '🫘 Trúng 3 Đậu Thần!'; }
        else if (winIdx === 3) { this.world.addBagItem('capsule', 'Viên Nang Capsule', '💊', 'epic', 'bag', 'Mở nhận quà ngẫu nhiên', 2); this.economyMsg = '💊 Trúng 2 Viên Nang Capsule!'; }
        else if (winIdx === 4) { this.world.addBagItem('copper_ore', 'Quặng Đồng', '🪨', 'uncommon', 'material', 'Nguyên liệu rèn đồ', 4); this.economyMsg = '🪨 Trúng 4 Quặng Đồng!'; }
        else if (winIdx === 5) { this.state.power += 15000; this.state.scouterPower += 350; this.world.syncPowerTier(); this.economyMsg = '⚡ Trúng +15.000 Sức Mạnh!'; }
        else if (winIdx === 6) { this.world.addBagItem('hp_pot', 'Thuốc Hồi Máu', '🧪', 'common', 'consumable', 'Hồi 50% HP', 5); this.economyMsg = '🧪 Trúng 5 Thuốc Hồi Máu!'; }
        else {
          this.state.zeni += 80000;
          this.world.addBagItem('capsule', 'Viên Nang Capsule', '💊', 'epic', 'bag', 'Mở nhận quà ngẫu nhiên', 1);
          this.economyMsg = '👑 JACKPOT! Trúng +80.000 Zeni & +1 Viên Nang Capsule!';
        }
        this.sound.pickup();
        this.refreshBars();
        if (this.state.activePanel === 'economy') this.renderPanel();
      }, 2200);
    });
    mount.querySelector('#btn-buy-capsule')?.addEventListener('click', () => {
      if (this.state.zeni < 8000) {
        this.economyMsg = '❌ Không đủ 8.000 Zeni!';
        this.renderPanel();
        return;
      }
      this.state.zeni -= 8000;
      this.world.addBagItem('capsule', 'Viên Nang Capsule', '💊', 'rare', 'bag', 'Mở nhận quà ngẫu nhiên', 1);
      this.sound.pickup();
      this.economyMsg = '💊 Đã mua 1 Viên Nang Capsule!';
      this.refreshBars();
      this.renderPanel();
    });
    mount.querySelector('#btn-open-capsule')?.addEventListener('click', () => {
      const cap = this.state.bag.find((b) => b.id === 'capsule');
      if (!cap || cap.count <= 0) return;
      cap.count--;
      const r = Math.random();
      if (r < 0.25) {
        this.state.diamonds += 35;
        this.economyMsg = '✨ Mở Capsule: Nhận +35 Kim Cương!';
      } else if (r < 0.50) {
        this.world.addBagItem('copper_ore', 'Quặng Đồng', '🪨', 'uncommon', 'material', 'Nguyên liệu rèn đồ', 6);
        this.economyMsg = '✨ Mở Capsule: Nhận +6 Quặng Đồng rèn đồ!';
      } else if (r < 0.75) {
        this.world.addBagItem('senzu', 'Đậu Thần', '🫘', 'epic', 'consumable', 'Hồi đầy 100% HP & KI', 3);
        this.economyMsg = '✨ Mở Capsule: Nhận +3 Đậu Thần!';
      } else {
        this.state.zeni += 35000;
        this.state.scouterPower += 500;
        this.economyMsg = '🌟 CAPSULE VÀNG! Nhận +35.000 Zeni & +500 Lực Chiến!';
      }
      this.sound.pickup();
      this.refreshBars();
      this.renderPanel();
    });
    mount.querySelector('#btn-sell-fish')?.addEventListener('click', () => {
      const prices: Record<string, number> = { fish_paozu: 250, fish_gold: 650, fish_dragon: 1800, spirit_mushroom: 450 };
      let total = 0;
      for (const b of this.state.bag) {
        if (prices[b.id] && b.count > 0) {
          total += prices[b.id] * b.count;
          b.count = 0;
        }
      }
      this.state.bag = this.state.bag.filter((b) => b.count > 0 || b.id === 'hp_pot' || b.id === 'senzu');
      if (total > 0) {
        this.state.zeni += total;
        this.sound.pickup();
        this.economyMsg = `🟡 Đã bán toàn bộ cá & nấm, thu về +${fmt(total)} Zeni!`;
      }
      this.refreshBars();
      this.renderPanel();
    });

    // Claim quest reward buttons inside Quest Journal
    mount.querySelectorAll('[data-qtab]').forEach((el) =>
      el.addEventListener('click', () => {
        this.questLogTab = (el as HTMLElement).dataset.qtab as 'main' | 'side' | 'all';
        this.sound.click();
        this.renderPanel();
      })
    );
    mount.querySelectorAll('[data-claim-quest]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const qid = (btn as HTMLElement).dataset.claimQuest;
        if (qid) this.claimQuestReward(qid);
      })
    );

    // NRO-style Cây Đậu Thần panel actions
    mount.querySelector('#btn-senzu-harvest')?.addEventListener('click', () => {
      const n = this.world.harvestSenzuTree();
      if (n > 0) this.economyMsg = `🫘 Đã hái +${n} Đậu Thần vào túi (bấm phím 5 để hồi đầy HP & KI)!`;
      this.refreshBars();
      this.renderPanel();
    });
    mount.querySelector('#btn-senzu-water')?.addEventListener('click', () => {
      this.economyMsg = this.world.waterSenzuTree();
      this.refreshBars();
      this.renderPanel();
    });
    mount.querySelector('#btn-senzu-upgrade')?.addEventListener('click', () => {
      this.economyMsg = this.world.upgradeSenzuTree();
      this.refreshBars();
      this.renderPanel();
    });

    // Hệ thống chuyển kênh (Khu 1 .. Khu 5)
    if (this.channelCdTimer) {
      clearTimeout(this.channelCdTimer);
      this.channelCdTimer = null;
    }
    if (this.state.activePanel === 'channels' && this.world.getChannelSwitchCooldownSec() > 0) {
      this.channelCdTimer = setTimeout(() => {
        this.channelCdTimer = null;
        if (this.state.activePanel === 'channels') this.renderPanel();
      }, 1000);
    }
    mount.querySelector('#btn-ch-refresh')?.addEventListener('click', () => {
      this.sound.click();
      void this.refreshChannelList();
    });
    mount.querySelectorAll<HTMLElement>('[data-switch-ch]').forEach((btn) =>
      btn.addEventListener('click', () => {
        const ch = Number(btn.dataset.switchCh || 1);
        if (this.world.switchChannel(ch)) {
          this.refreshBars();
          this.togglePanel(null);
        }
      })
    );
  }
}
