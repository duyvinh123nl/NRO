import {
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
import {
  buildPowerTierTooltip,
  countEquippedSetPieces,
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
import { multiplayer, type MultiplayerUser } from '../net/multiplayer';

const fmt = (n: number) => Math.floor(n).toLocaleString('vi-VN');
const PORTRAIT_MAP: Record<RaceId | 'krillin', string> = {
  frieza: '/assets/portraits/frieza_sprite.png',
  saiyan: '/assets/portraits/goku_forged.png',
  namek: '/assets/portraits/namek.jpg',
  earth: '/assets/portraits/earth_sprite.png',
  krillin: '/assets/portraits/krillin.jpg',
};
const getPortrait = (id: RaceId | 'krillin') => PORTRAIT_MAP[id] || '/assets/portraits/namek.jpg';

const ITEM_ICON_SRC: Record<string, string> = {
  zeni: '/assets/ui/icons/zeni.png',
  zeni_drop: '/assets/ui/icons/zeni.png',
  power: '/assets/ui/icons/power.png',
  diamond: '/assets/ui/icons/diamond.png',
  capsule: '/assets/ui/icons/capsule.png',
  copper_ore: '/assets/ui/icons/copper_ore.png',
  forest_wood: '/assets/ui/icons/wood.png',
  wood: '/assets/ui/icons/wood.png',
  spirit_mushroom: '/assets/ui/icons/mushroom.png',
  mushroom: '/assets/ui/icons/mushroom.png',
  senzu: '/assets/ui/icons/senzu.png',
  hp_pot: '/assets/ui/icons/hp_pot.png',
  fish_paozu: '/assets/ui/icons/fish_paozu.png',
  fish_gold: '/assets/ui/icons/fish_gold.png',
  fish_dragon: '/assets/ui/icons/fish_dragon.png',
};
const uiIcon = (key: string, size = 16) =>
  `<img class="ui-ico" src="${ITEM_ICON_SRC[key] || ITEM_ICON_SRC.zeni}" style="width:${size}px;height:${size}px" alt="" />`;
const itemIcon = (id: string, fallback: string, size = 16) =>
  ITEM_ICON_SRC[id]
    ? `<img class="ui-ico" src="${ITEM_ICON_SRC[id]}" style="width:${size}px;height:${size}px" alt="" />`
    : fallback;
const SKILL_ICON_SRC: Record<string, string> = {
  galick_punch: '/assets/ui/skills/galick_punch.png',
  atomic: '/assets/ui/skills/atomic.png',
  regen_energy: '/assets/ui/skills/regen_energy.png',
  giant_ape: '/assets/ui/skills/giant_ape.png',
  self_destruct: '/assets/ui/skills/self_destruct.png',
  energy_shield: '/assets/ui/skills/energy_shield.png',
  energy_bind: '/assets/ui/skills/energy_bind.png',
  whistle_buff: '/assets/ui/skills/whistle_buff.png',
  cadic_barrage: '/assets/ui/skills/cadic_barrage.png',
  demon_punch: '/assets/ui/skills/namek_demon_punch.png',
  masenko: '/assets/ui/skills/namek_masenko.png',
  heal_namek: '/assets/ui/skills/namek_heal.png',
  demon_egg: '/assets/ui/skills/namek_demon_egg.png',
  giant_namek: '/assets/ui/skills/namek_giant.png',
  multi_form: '/assets/ui/skills/namek_multiform.png',
  combo_flurry: '/assets/ui/skills/namek_flurry.png',
  chocolate_beam: '/assets/ui/skills/namek_chocolate.png',
  dragon_egg: '/assets/ui/skills/namek_dragon_egg.png',
  mafuba: '/assets/ui/skills/namek_mafuba.png',
  earth_dragon_punch: '/assets/ui/skills/earth_dragon_punch.png',
  earth_kame: '/assets/ui/skills/earth_kame.png',
  earth_solar_flare: '/assets/ui/skills/earth_solar_flare.png',
  earth_kaioken: '/assets/ui/skills/earth_kaioken.png',
  earth_spirit_bomb: '/assets/ui/skills/earth_spirit_bomb.png',
  earth_shield: '/assets/ui/skills/earth_shield.png',
  earth_teleport: '/assets/ui/skills/earth_teleport.png',
  earth_hypnosis: '/assets/ui/skills/earth_hypnosis.png',
  earth_super_kame: '/assets/ui/skills/earth_super_kame.png',
  frieza_tail_strike: '/assets/ui/skills/frieza_tail_strike.png',
  frieza_death_beam: '/assets/ui/skills/frieza_death_beam.png',
  frieza_death_saucer: '/assets/ui/skills/frieza_death_saucer.png',
  frieza_golden: '/assets/ui/skills/frieza_golden.png',
  frieza_death_ball: '/assets/ui/skills/frieza_death_ball.png',
  frieza_shield: '/assets/ui/skills/frieza_shield.png',
  frieza_telekinesis: '/assets/ui/skills/frieza_telekinesis.png',
  frieza_nova_strike: '/assets/ui/skills/frieza_nova_strike.png',
  frieza_supernova: '/assets/ui/skills/frieza_supernova.png',
};
const skillIcon = (id: string, fallback: string, size = 24) =>
  SKILL_ICON_SRC[id]
    ? `<img class="ui-ico" src="${SKILL_ICON_SRC[id]}" style="width:${size}px;height:${size}px;border-radius:3px" alt="" />`
    : fallback;

/** Icon ảnh thật /assets/ui/gear/<id>.png cho trang bị, tự fallback emoji nếu ảnh lỗi/không tồn tại */
const gearIconHtml = (iconId: string | null, fallbackEmoji: string, size = 32) => {
  const fs = Math.max(12, Math.round(size * 0.72));
  if (!iconId) {
    return `<span class="gear-ico-fallback" style="font-size:${fs}px;line-height:1">${fallbackEmoji}</span>`;
  }
  return `<span class="gear-ico" style="width:${size}px;height:${size}px"><span class="gear-ico-fallback" style="display:none;font-size:${fs}px;line-height:1">${fallbackEmoji}</span><img src="/assets/ui/gear/${iconId}.png" alt="" draggable="false" onerror="this.style.display='none';if(this.previousElementSibling)this.previousElementSibling.style.display='inline-flex'" /></span>`;
};

/** Lấy id icon gear (cho tooltip/ô túi) từ một BagItem */
const bagGearIconId = (b: { id: string; category: string; gearId?: string }): string | null => {
  if (b.gearId) return getGearIconId(b.gearId);
  if (b.category === 'gear') return getGearIconId(b.id.endsWith('.png') ? b.id : b.id.startsWith('gear_') ? b.id : `gear_${b.id}`);
  return getGearIconId(b.id);
};


export class HUDController {
  private root: HTMLElement;
  private labelsRoot: HTMLElement;
  private state: GameState;
  private world: World2D;
  private sound: SoundEngine;

  private preview3d: CharacterPreview2D | null = null;
  private minimapCanvas: HTMLCanvasElement | null = null;
  private chatChannel: 'Khu vực' | 'Thế giới' | 'Bang hội' = 'Khu vực';
  private mapZoom = 1;
  private selectedWaypointId = 'kame_island';
  /** Tab hành tinh đang chọn ở Bản đồ phím M (null = tự mở theo hành tinh nhân vật đang đứng) */
  private worldMapPlanet: PlanetId | null = null;
  private mapFilters = {
    town: true, dungeon: true, warp: true, boss: true, bank: true, auction: true, shop: true, craft: true,
  };
  private lastSnap: MinimapSnapshot | null = null;
  private economyTab: 'forge' | 'wheel' | 'capsule' = 'forge';
  private economyMsg = '';
  private wheelAngle = 0;
  private wheelSpinning = false;
  private lastLootSig = '';
  private lastHotbarRace: RaceId | null = null;
  private questBannerMsg = '';
  private invBagFilter: 'all' | 'gear' | 'consumable' | 'material' | 'other' = 'all';
  private invSearchQuery = '';
  private invSearchOpen = false;
  private invSelectedItemIdx = -1;
  private invStatStep: '1' | '10' | 'max' = '1';
  private itemTipEl: HTMLElement | null = null;
  /** Cải trang đang được chọn làm ngoại hình thời trang (Hình) */
  private fashionLookGearId: string | null = null;
  /** Menu chuột phải trong túi đồ */
  private bagCtxEl: HTMLElement | null = null;
  private mpOnline = false;
  private onAccountLoaded?: (savedState: unknown, user?: MultiplayerUser) => void;

  constructor(
    root: HTMLElement,
    labelsRoot: HTMLElement,
    state: GameState,
    world: World2D,
    sound: SoundEngine,
    opts?: { onAccountLoaded?: (savedState: unknown, user?: MultiplayerUser) => void }
  ) {
    this.root = root;
    this.labelsRoot = labelsRoot;
    this.state = state;
    this.world = world;
    this.sound = sound;
    this.onAccountLoaded = opts?.onAccountLoaded;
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
      const map: Record<string, PanelId> = {
        KeyI: 'inventory',
        KeyT: 'skills',
        KeyL: 'quests',
        KeyM: 'worldmap',
        KeyX: 'radar',
        KeyK: 'economy',
        KeyU: 'senzu_tree',
        Escape: 'menu',
        KeyO: 'options',
      };
      if (map[e.code]) {
        e.preventDefault();
        this.togglePanel(map[e.code]);
      }
    });
  }

  public togglePanel(panel: PanelId) {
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

  public refreshBars() {
    const hpFill = document.getElementById('hud-hp-fill');
    const hpTxt = document.getElementById('hud-hp-txt');
    const kiTxt = document.getElementById('hud-ki-txt');
    const kiSegs = document.getElementById('hud-ki-segs');
    const zTitle = document.getElementById('hud-zone-title');
    const zSub = document.getElementById('hud-zone-sub');
    const autoBtn = document.getElementById('btn-autofarm');
    const avImg = document.getElementById('hud-avatar-img') as HTMLImageElement | null;
    if (avImg) avImg.src = getPortrait(this.state.race);
    this.syncHotbarForRace();

    const hpPct = Math.max(0, Math.min(100, Math.round((this.state.hp / this.state.maxHp) * 100)));
    const kiPct = Math.max(0, Math.min(100, Math.round((this.state.ki / this.state.maxKi) * 100)));
    if (hpFill) hpFill.style.width = `${hpPct}%`;
    if (hpTxt) hpTxt.textContent = `${hpPct}%`;
    if (kiTxt) kiTxt.textContent = `${kiPct}%`;
    if (kiSegs) {
      const lit = Math.round((this.state.ki / this.state.maxKi) * 10);
      Array.from(kiSegs.children).forEach((el, i) => el.classList.toggle('on', i < lit));
    }
    if (zTitle) zTitle.textContent = this.state.zoneName;
    if (zSub) zSub.textContent = `◆ ${this.state.zoneSubtitle}`;
    const mmZone = document.getElementById('mm-zone-name');
    const curWpNow = getWaypointById(this.state.zoneId);
    if (mmZone) mmZone.textContent = curWpNow ? curWpNow.vietnameseName : this.state.zoneName;
    const mmPlanet = document.getElementById('mm-planet-name');
    if (mmPlanet) mmPlanet.textContent = planetLabel(getPlanetForZoneId(this.state.zoneId));
    const qtList = document.getElementById('hud-quest-tracker');
    if (qtList) {
      const visibleQs = this.state.quests
        .filter((q) => q.unlocked !== false && !q.claimed)
        .slice(0, 3);
      qtList.innerHTML = `<div class="qt-head">NHIỆM VỤ</div>` + (visibleQs.length === 0
        ? `<div class="qt-card" data-open-quests="1"><div class="qt-title">✓ Đã xong toàn bộ nhiệm vụ!</div></div>`
        : visibleQs.map((q, idx) => `
        <div class="qt-card ${idx === 0 ? 'primary' : ''} ${q.done && !q.claimed ? 'ready-claim' : ''}" data-open-quests="1">
          <div class="qt-title">${q.done ? '🎁 ' : q.type === 'main' ? '★ ' : '◆ '}${q.title}</div>
          <div class="qt-prog">${q.progress} / ${q.target}${q.done && !q.claimed ? ' · <b style="color:#4ade80">Hoàn thành!</b>' : ''}</div>
          ${idx === 0 ? `<div class="qt-desc">${q.objective}</div>` : ''}
          ${q.done && !q.claimed ? `<button class="qt-claim-btn" data-claim-quest="${q.id}">🎁 NHẬN THƯỞNG</button>` : ''}
        </div>
      `).join(''));
      qtList.querySelectorAll('[data-claim-quest]').forEach((btn) => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const qid = (btn as HTMLElement).dataset.claimQuest;
          if (qid) this.claimQuestReward(qid);
        });
      });
      qtList.querySelectorAll('[data-open-quests]').forEach((el) => {
        el.addEventListener('click', () => this.togglePanel('quests'));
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
    log.innerHTML = this.state.chat
      .slice(-8)
      .map(
        (m) =>
          `<div class="chat-line"><span class="ch">[${m.channel}]</span> ${
            m.sender ? `<b>${m.sender}:</b> ` : ''
          }${m.text}</div>`
      )
      .join('');
    log.scrollTop = log.scrollHeight;
  }

  public updateProjections(mobs: MobHudProjection[], damages: FloatingDamage[], snap: MinimapSnapshot) {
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
    if (clkEl) clkEl.textContent = `${atmo.icon} ${atmo.timeStr}`;
    if (wthEl) wthEl.textContent = `· ${atmo.weather}`;
    if (wthBtn) wthBtn.textContent = atmo.icon;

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
      html += `<div class="dmg-float ${d.isCrit ? 'crit' : ''}" style="left:${d.x}px;top:${d.y}px;color:${d.color};opacity:${Math.min(1, d.life * 1.4)}">${d.text}</div>`;
    }
    this.labelsRoot.innerHTML = html;

    // Cập nhật hiệu ứng hồi chiêu + số giây đếm ngược trên toàn bộ icon chiêu thức (1..9 & Y)
    const cdSlots: [number, string][] = [
      [0, 'slot-0'], [1, 'slot-1'], [2, 'slot-2'], [3, 'slot-3'], [4, 'slot-4'],
      [5, 'slot-5'], [6, 'slot-6'], [7, 'slot-7'], [8, 'slot-8'], [10, 'slot-ult'],
    ];
    for (const [idx, btnId] of cdSlots) {
      const btn = document.getElementById(btnId);
      const cdEl = document.getElementById(`cd-slot-${idx}`);
      if (!cdEl) continue;
      const info = idx === 0 ? this.world.getMeleeCooldown() : this.world.getSkillCooldown(idx);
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

    // Update live Scouter target lock panel
    const scEl = document.getElementById('hud-scouter');
    if (scEl) {
      const tgt = this.world.getTargetedMobInfo();
      if (tgt) {
        const hpPct = Math.max(0, Math.min(100, (tgt.hp / tgt.maxHp) * 100));
        scEl.style.display = 'flex';
        scEl.classList.toggle('boss', tgt.isBoss);
        const nameEl = document.getElementById('sc-name');
        const pwEl = document.getElementById('sc-power');
        const hpFill = document.getElementById('sc-hp-fill');
        const hpTxt = document.getElementById('sc-hp-txt');
        if (nameEl) nameEl.textContent = `${tgt.isBoss ? '★ ' : ''}${tgt.name} · ${tgt.dist}m`;
        if (pwEl) pwEl.textContent = `LC ${fmt(tgt.powerLevel)}`;
        if (hpFill) hpFill.style.width = `${hpPct}%`;
        if (hpTxt) hpTxt.textContent = `${fmt(tgt.hp)} / ${fmt(tgt.maxHp)}`;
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
              <span>${bag.isBoss ? '👑 ' : '📦 '}${bag.sourceName}</span>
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

  private drawMinimap(snap: MinimapSnapshot) {
    const cv = this.minimapCanvas;
    if (!cv) return;
    const ctx = cv.getContext('2d');
    if (!ctx) return;
    const w = cv.width;
    const h = cv.height;
    const cx = w / 2;
    const cy = h / 2;
    const scale = 1.9;

    ctx.clearRect(0, 0, w, h);
    // Crisp terrain minimap palette matching reference
    ctx.fillStyle = '#193b21';
    ctx.fillRect(0, 0, w, h);

    // Subtle forest canopy speckles along sides
    ctx.fillStyle = '#122b18';
    ctx.fillRect(0, 0, w * 0.24, h);
    ctx.fillRect(w * 0.76, 0, w * 0.24, h);

    // Road stripe
    ctx.fillStyle = '#8b5e3c';
    ctx.fillRect(cx + (0 - snap.playerX) * scale - 9, 0, 18, h);

    // Cave landmark
    const cavePx = cx + (snap.caveX - snap.playerX) * scale;
    const cavePy = cy + (snap.caveZ - snap.playerZ) * scale;
    ctx.fillStyle = '#475569';
    ctx.fillRect(cavePx - 14, cavePy - 8, 28, 12);
    ctx.fillStyle = '#f97316';
    ctx.fillRect(cavePx - 3, cavePy - 2, 6, 4);

    // Mobs
    for (const m of snap.mobs) {
      const mx = cx + (m.x - snap.playerX) * scale;
      const my = cy + (m.z - snap.playerZ) * scale;
      ctx.fillStyle = m.isBoss ? '#c084fc' : '#ef4444';
      ctx.beginPath();
      ctx.arc(mx, my, m.isBoss ? 4.5 : 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Dragon Balls
    for (const b of snap.balls) {
      const bx = cx + (b.x - snap.playerX) * scale;
      const by = cy + (b.z - snap.playerZ) * scale;
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(bx, by, 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Disciple
    if (snap.disciple) {
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.arc(cx + (snap.disciple.x - snap.playerX) * scale, cy + (snap.disciple.z - snap.playerZ) * scale, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // NPC (Quy Lão Kame...) — hình vuông xanh lá
    for (const n of snap.npcs || []) {
      const nx = cx + (n.x - snap.playerX) * scale;
      const ny = cy + (n.z - snap.playerZ) * scale;
      if (Math.hypot(nx - cx, ny - cy) > 64) continue;
      ctx.fillStyle = '#4ade80';
      ctx.strokeStyle = '#052e16';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.rect(nx - 3, ny - 3, 6, 6);
      ctx.fill();
      ctx.stroke();
    }

    // Người chơi online — chấm xanh ngọc
    for (const pl of snap.players || []) {
      const nx = cx + (pl.x - snap.playerX) * scale;
      const ny = cy + (pl.z - snap.playerZ) * scale;
      if (Math.hypot(nx - cx, ny - cy) > 66) continue;
      ctx.fillStyle = '#22d3ee';
      ctx.strokeStyle = '#083344';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(nx, ny, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Cổng chuyển khu vực kế tiếp: mũi tên vàng hướng đi sát vành minimap
    for (const pt of snap.portals || []) {
      const rr = 56;
      const ax = cx + Math.cos(pt.angle) * rr;
      const ay = cy + Math.sin(pt.angle) * rr;
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(pt.angle + Math.PI / 2);
      ctx.fillStyle = '#fde047';
      ctx.strokeStyle = '#3b2f05';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -7.5);
      ctx.lineTo(6, 4.5);
      ctx.lineTo(0, 1.5);
      ctx.lineTo(-6, 4.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Boss: vòng sáng tím nhấp nháy
    for (const m of snap.mobs) {
      if (!m.isBoss) continue;
      const mx = cx + (m.x - snap.playerX) * scale;
      const my = cy + (m.z - snap.playerZ) * scale;
      const pulse = 0.5 + 0.5 * Math.sin(performance.now() / 220);
      ctx.strokeStyle = `rgba(192,132,252,${0.45 + pulse * 0.5})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(mx, my, 7 + pulse * 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Player arrow
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(snap.playerYaw);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.lineTo(-4.5, -5);
    ctx.lineTo(4.5, -5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  private renderShell() {
    this.root.innerHTML = `
      <div class="hud-top-left">
        <div class="karma-pill" title="Hệ thống đạo đức Karma">KARMA +${this.state.karma} · ANH HÙNG</div>
      </div>

      <div class="hud-top-center">
        <div class="zone-title" id="hud-zone-title">${this.state.zoneName}</div>
        <div class="zone-sub" id="hud-zone-sub">◆ ${this.state.zoneSubtitle}</div>
      </div>

      <div class="scouter-panel" id="hud-scouter" style="display:none">
        <div class="sc-top">
          <span class="sc-name" id="sc-name">Quái vật</span>
          <span class="sc-power" id="sc-power">LC 4.200</span>
        </div>
        <div class="sc-hp-bar">
          <div class="sc-hp-fill" id="sc-hp-fill" style="width:100%"></div>
          <span class="sc-hp-txt" id="sc-hp-txt">100 / 100</span>
        </div>
        <div class="sc-foot">SCOUTER · [Tab] đổi mục tiêu</div>
      </div>

      <div class="hud-top-right">
        <div class="top-right-row">
          <div class="top-actions">
            <button class="icon-btn" id="btn-mp-auth" title="Đăng nhập / Đăng ký tài khoản lưu Cloud">👤 Đăng nhập</button>
            <button class="icon-btn" id="btn-mp-lb" title="Bảng Xếp Hạng Sức Mạnh Toàn Server">🏆 BXH</button>
            <button class="icon-btn" id="btn-reset-cd" title="Reset hồi chiêu toàn bộ skill + đầy HP/KI để test nhanh" style="color:#fde047;border-color:rgba(250,204,21,0.45)">⚡ CD</button>
            <button class="icon-btn sq" id="btn-weather" title="Đổi Thời gian / Thời tiết (Nắng · Hoàng hôn · Đêm · Mưa giông)">☀</button>
            <button class="icon-btn sq" id="btn-autofarm" title="Bật/tắt Auto Farm">🤖</button>
            <button class="icon-btn sq" id="btn-fullscreen" title="Toàn màn hình">⛶</button>
            <span class="safe-pill">SAFE</span>
          </div>
          <div class="top-right-col">
            <div class="minimap-shell">
              <div class="minimap-n">N</div>
              <div class="minimap-wrap" id="btn-mm-open-map" title="Nhấn M để mở Bản đồ Thế giới">
                <canvas id="minimap-canvas" width="196" height="196"></canvas>
                <span class="minimap-m-tag">M</span>
              </div>
              <div class="fps-pill" id="hud-fps">60fps</div>
            </div>
            <div class="minimap-meta">
              <div class="minimap-meta-planet" id="mm-planet-name">${planetLabel(getPlanetForZoneId(this.state.zoneId))}</div>
              <div class="minimap-meta-top">
                <strong id="mm-zone-name">${getWaypointById(this.state.zoneId)?.vietnameseName || this.state.zoneName}</strong>
                <span class="ch-tag">${this.state.channel}</span>
              </div>
              <div class="minimap-meta-sub">
                <span id="mm-clock">☀ 12:00</span>
                <span id="mm-weather">· ${this.state.weather}</span>
                <span class="online-dot" id="hud-online-dot">● ${this.state.onlineCount} online</span>
              </div>
            </div>
            <div class="quest-tracker" id="hud-quest-tracker"></div>
          </div>
        </div>
      </div>

      <div class="hud-bottom-left hud-interactive">
        <div class="chat-log" id="chat-log"></div>
        <div class="chat-input-row">
          <input id="chat-input" placeholder="Enter trò chuyện · Tab đổi kênh..." />
          <button class="btn-ghost" id="chat-send" style="padding:2px 8px;font-size:10.5px;border-radius:2px">Gửi</button>
        </div>
      </div>

      <div class="hud-bottom-center">
        <div class="status-deck-wrap">
          <div class="status-deck-border">
            <div class="status-deck">
              <div class="bar-wrap">
                <div class="bar-inline">
                  <div class="hp-fill" id="hud-hp-fill" style="width:100%"></div>
                  <span class="bar-tag-left">HP</span>
                  <span class="bar-tag-right" id="hud-hp-txt">100%</span>
                </div>
                <div class="power-strip"><div class="power-strip-fill"></div></div>
              </div>
              <div class="hex-spacer"></div>
              <div class="bar-wrap">
                <div class="ki-row">
                  <span class="ki-label">KI</span>
                  <div class="ki-segments" id="hud-ki-segs">${Array.from({ length: 10 }, () => '<div class="ki-seg on"></div>').join('')}</div>
                  <span class="ki-pct" id="hud-ki-txt">100%</span>
                </div>
                <div class="power-strip"><div class="power-strip-fill ki"></div></div>
              </div>
            </div>
          </div>
          <div class="hex-avatar-shell" title="${this.state.playerName}">
            <div class="hex-avatar-border">
              <div class="hex-avatar-inner">
                <img id="hud-avatar-img" src="${getPortrait(this.state.race)}" alt="${this.state.playerName}" />
              </div>
            </div>
            <span class="tier-pill">${this.state.tier}</span>
          </div>
        </div>
        <div class="hotbar-dock">
          <button class="slot-btn dash" id="btn-dash" title="Lướt (Shift)">LƯỚT</button>
          <div class="hotbar-row">
            <button class="slot-btn" id="slot-0" title="1 / E / Chuột trái · Đấm Galick (CD 0.4s · 5 KI)"><img class="slot-icon" src="/assets/ui/skills/galick_punch.png" alt="Đấm Galick" /><span class="slot-cd" id="cd-slot-0"></span><span class="slot-key">1</span></button>
            <button class="slot-btn" id="slot-1" title="2 · Atomic (Chưởng đơn mục tiêu)"><img class="slot-icon" src="/assets/ui/skills/atomic.png" alt="Atomic" /><span class="slot-cd" id="cd-slot-1"></span><span class="slot-key">2</span></button>
            <button class="slot-btn" id="slot-2" title="3 · Tái tạo năng lượng (Hồi HP/KI + 3 đòn Chí Mạng)"><img class="slot-icon" src="/assets/ui/skills/regen_energy.png" alt="Tái tạo năng lượng" /><span class="slot-cd" id="cd-slot-2"></span><span class="slot-key">3</span></button>
            <button class="slot-btn" id="slot-3" title="4 · Biến khỉ (Hóa Khỉ Đột khổng lồ)"><img class="slot-icon" src="/assets/ui/skills/giant_ape.png" alt="Biến khỉ" /><span class="slot-cd" id="cd-slot-3"></span><span class="slot-key">4</span></button>
            <button class="slot-btn" id="slot-4" title="5 · Tự phát nổ (Hy sinh HP gây nổ cực lớn)"><img class="slot-icon" src="/assets/ui/skills/self_destruct.png" alt="Tự phát nổ" /><span class="slot-cd" id="cd-slot-4"></span><span class="slot-key">5</span></button>
            <button class="slot-btn" id="slot-5" title="6 · Khiên năng lượng (Miễn nhiễm ST 5s)"><img class="slot-icon" src="/assets/ui/skills/energy_shield.png" alt="Khiên năng lượng" /><span class="slot-cd" id="cd-slot-5"></span><span class="slot-key">6</span></button>
            <button class="slot-btn" id="slot-6" title="7 · Trói (Khống chế mục tiêu 4.5s)"><img class="slot-icon" src="/assets/ui/skills/energy_bind.png" alt="Trói" /><span class="slot-cd" id="cd-slot-6"></span><span class="slot-key">7</span></button>
            <button class="slot-btn" id="slot-7" title="8 · Huýt sáo (Buff +35% Max HP bản thân & đệ tử)"><img class="slot-icon" src="/assets/ui/skills/whistle_buff.png" alt="Huýt sáo" /><span class="slot-cd" id="cd-slot-7"></span><span class="slot-key">8</span></button>
            <button class="slot-btn" id="slot-8" title="9 · Cadic Liên Hoàn Chưởng (Bắn liên hoàn 6 cầu năng lượng)"><img class="slot-icon" src="/assets/ui/skills/cadic_barrage.png" alt="Cadic Liên Hoàn Chưởng" /><span class="slot-cd" id="cd-slot-8"></span><span class="slot-key">9</span></button>
            <button class="slot-btn" id="slot-ult" title="Y · Tuyệt kỹ Ma Phong Ba (Nhốt đối thủ vào bình)" style="display:none;border-color:rgba(16,185,129,0.75)"><img class="slot-icon" src="/assets/ui/skills/namek_mafuba.png" alt="Ma Phong Ba" /><span class="slot-cd" id="cd-slot-10"></span><span class="slot-key" style="color:#34d399">Y</span></button>
            <button class="slot-btn" id="slot-9" title="0 · Đậu Thần (Hồi đầy 100% HP & KI)"><img class="slot-icon" src="/assets/ui/icons/senzu.png" alt="Đậu Thần" style="padding:4px" /><span class="slot-cnt" id="cnt-senzu">5</span><span class="slot-key">0</span></button>
          </div>
        </div>
      </div>

      <div class="hud-bottom-right">
        <button class="nav-btn" data-panel="inventory" title="Hành trang & Đệ tử (I)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg><small>I</small></button>
        <button class="nav-btn" data-panel="skills" title="Chiêu thức & Biến hình (T)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2c.5 4.5-3 6.5-3 10.5a4.5 4.5 0 0 0 9 0c0-3-2-5-3-7.5-.5 2-2 3-3 1.5z"/></svg><small>T</small></button>
        <button class="nav-btn" data-panel="economy" title="Xưởng Rèn · Vòng Quay · Capsule (K)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></svg><small>K</small></button>
        <button class="nav-btn" data-panel="quests" title="Nhiệm vụ (L)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="13" y2="17"/></svg><small>L</small></button>
        <button class="nav-btn" data-panel="worldmap" title="Bản đồ thế giới (M)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="1 6 1 22 8 18 16 22 23 18 23 2 16 6 8 2 1 6"/><line x1="8" y1="2" x2="8" y2="18"/><line x1="16" y1="6" x2="16" y2="22"/></svg><small>M</small></button>
        <button class="nav-btn" data-panel="radar" title="Ra đa ngọc rồng (X)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="3" x2="12" y2="9"/></svg><small>X</small></button>
        <button class="nav-btn" data-panel="menu" title="Menu chính (Esc)"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg><small>Esc</small></button>
      </div>

      <div class="loot-window hud-interactive" id="hud-loot-window" style="display:none"></div>
      <div id="panel-mount"></div>
    `;

    this.minimapCanvas = document.getElementById('minimap-canvas') as HTMLCanvasElement;
    document.getElementById('btn-mm-open-map')?.addEventListener('click', () => this.togglePanel('worldmap'));

    document.getElementById('btn-reset-cd')?.addEventListener('click', () => {
      this.world.resetAllCooldowns();
    });

    document.getElementById('btn-weather')?.addEventListener('click', () => {
      this.world.cycleWeatherPreset();
    });

    document.getElementById('btn-autofarm')?.addEventListener('click', () => {
      this.state.autoFarm = !this.state.autoFarm;
      this.sound.click();
      this.state.chat.push({
        id: Date.now(),
        channel: 'Hệ thống',
        text: this.state.autoFarm ? 'Đã BẬT Auto Farm (bán kính 22m).' : 'Đã TẮT Auto Farm.',
        time: '',
      });
      this.refreshBars();
    });

    document.getElementById('btn-fullscreen')?.addEventListener('click', () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
      else document.exitFullscreen?.();
    });

    document.getElementById('btn-dash')?.addEventListener('click', () => this.world.triggerDash());
    for (let i = 0; i < 10; i++) {
      const el = document.getElementById(`slot-${i}`);
      el?.addEventListener('click', () => this.world.triggerSkill(i));
      el?.addEventListener('mouseenter', () => this.showSkillTooltip(i, el));
      el?.addEventListener('mouseleave', () => this.hideSkillTooltip());
    }
    const ultEl = document.getElementById('slot-ult');
    ultEl?.addEventListener('click', () => this.world.triggerSkill(10));
    ultEl?.addEventListener('mouseenter', () => this.showSkillTooltip(10, ultEl));
    ultEl?.addEventListener('mouseleave', () => this.hideSkillTooltip());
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
        this.chatChannel = order[(order.indexOf(this.chatChannel) + 1) % order.length];
        (e.target as HTMLInputElement).placeholder = `Kênh ${this.chatChannel}...`;
      }
    });

    this.refreshBars();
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
    if (multiplayer.user) {
      btn.textContent = `${this.mpOnline ? '🟢' : '👤'} ${multiplayer.user.playerName}`;
      btn.style.color = '#86efac';
      btn.style.borderColor = 'rgba(74,222,128,0.45)';
    } else {
      btn.textContent = '👤 Đăng nhập';
      btn.style.color = '';
      btn.style.borderColor = '';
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
            <span>👤 TÀI KHOẢN ONLINE</span>
            <button class="mp-x" id="mp-close">✕</button>
          </div>
          <div class="mp-body">
            <div class="mp-info-row"><span>Tài khoản:</span><b>${u.username}</b></div>
            <div class="mp-info-row"><span>Nhân vật:</span><b style="color:#fde047">${this.state.playerName}</b></div>
            <div class="mp-info-row"><span>Hành tinh:</span><b>${RACES[this.state.race]?.name || this.state.race}</b></div>
            <div class="mp-info-row"><span>Trạng thái:</span><b style="color:${this.mpOnline ? '#4ade80' : '#f87171'}">${this.mpOnline ? '🟢 Đang kết nối máy chủ' : '⚪ Offline'}</b></div>
            <div class="mp-msg" id="mp-msg"></div>
            <div class="mp-actions">
              <button class="mp-btn-primary" id="mp-save-now">💾 Lưu Cloud ngay</button>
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
            <span>🐉 NGỌC RỒNG ONLINE · MÁY CHỦ</span>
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
              <button class="mp-btn-primary" id="mp-submit">${mode === 'login' ? '⚡ Vào Game Online' : '✨ Tạo Tài Khoản'}</button>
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
      <div class="mp-modal mp-modal-wide">
        <div class="mp-head">
          <span>🏆 BẢNG XẾP HẠNG SỨC MẠNH TOÀN SERVER</span>
          <button class="mp-x" id="mp-close">✕</button>
        </div>
        <div class="mp-body" id="mp-lb-body">
          <div style="text-align:center;color:#94a3b8;padding:18px">Đang tải bảng xếp hạng...</div>
        </div>
      </div>`;
    wrap.querySelector('#mp-close')?.addEventListener('click', () => this.closeMpModal());
    wrap.addEventListener('click', (e) => {
      if (e.target === wrap) this.closeMpModal();
    });
    document.body.appendChild(wrap);

    const res = await multiplayer.fetchLeaderboard();
    const body = wrap.querySelector('#mp-lb-body');
    if (!body) return;
    if (!res.ok) {
      body.innerHTML = `<div style="text-align:center;color:#f87171;padding:16px">${res.error || 'Không tải được bảng xếp hạng (kiểm tra server cổng 3001).'}</div>`;
      return;
    }
    if (res.leaderboard.length === 0) {
      body.innerHTML = `<div style="text-align:center;color:#cbd5e1;padding:18px">Chưa có võ sĩ nào đăng ký tài khoản. Hãy là người đầu tiên lên TOP 1!</div>`;
      return;
    }
    const medal = (r: number) => (r === 1 ? '🥇' : r === 2 ? '🥈' : r === 3 ? '🥉' : `#${r}`);
    const raceName = (id: string) => (id === 'namek' ? 'Namek' : id === 'earth' ? 'Trái Đất' : id === 'frieza' ? 'Frieza' : 'Xayda');
    body.innerHTML = `
      <div class="mp-lb-list">
        ${res.leaderboard.map((row) => `
          <div class="mp-lb-row ${row.rank <= 3 ? 'top' : ''}">
            <span class="mp-lb-rank">${medal(row.rank)}</span>
            <span class="mp-lb-name">${row.playerName} <small>(${raceName(row.race)})</small></span>
            <span class="mp-lb-pow">⚡ ${fmt(row.power)}</span>
            <span class="mp-lb-zeni">🪙 ${fmt(row.zeni)}</span>
          </div>
        `).join('')}
      </div>`;
  }

  private syncHotbarForRace() {
    if (this.lastHotbarRace === this.state.race) return;
    this.lastHotbarRace = this.state.race;
    const isNamek = this.state.race === 'namek';
    const isEarth = this.state.race === 'earth';
    const isFrieza = this.state.race === 'frieza';
    const slots: { title: string; icon: string }[] = isNamek
      ? [
          { title: '1 / E / Chuột trái · Đấm Demon (CD 0.35s · 4 KI)', icon: '/assets/ui/skills/namek_demon_punch.png' },
          { title: '2 · Masenko (Chưởng vàng định hướng)', icon: '/assets/ui/skills/namek_masenko.png' },
          { title: '3 · Trị thương (Hồi HP bản thân & đệ tử)', icon: '/assets/ui/skills/namek_heal.png' },
          { title: '4 · Demon Egg (Triệu hồi Tambourine 30s)', icon: '/assets/ui/skills/namek_demon_egg.png' },
          { title: '5 · Giant Namek (Khổng lồ hóa 18s)', icon: '/assets/ui/skills/namek_giant.png' },
          { title: '6 · Multi-form (2 phân thân Đấm Demon 30s)', icon: '/assets/ui/skills/namek_multiform.png' },
          { title: '7 · Liên hoàn (Chuỗi 3 đòn cận chiến nhanh)', icon: '/assets/ui/skills/namek_flurry.png' },
          { title: '8 · Sô cô la (Biến mục tiêu thành kẹo 4.5s)', icon: '/assets/ui/skills/namek_chocolate.png' },
          { title: '9 · Dragon Egg (Triệu hồi Cymbal 30s)', icon: '/assets/ui/skills/namek_dragon_egg.png' },
        ]
      : isEarth
      ? [
          { title: '1 / E / Chuột trái · Đấm Dragon (CD 0.35s · 4 KI)', icon: '/assets/ui/skills/earth_dragon_punch.png' },
          { title: '2 · Kamejoko (Chưởng định hướng sát thương đơn cực lớn)', icon: '/assets/ui/skills/earth_kame.png' },
          { title: '3 · Thái Dương Hạ San (Làm choáng / mù diện rộng 3.5s)', icon: '/assets/ui/skills/earth_solar_flare.png' },
          { title: '4 · Kaioken (Tăng mạnh sát thương, tiêu hao HP & KI)', icon: '/assets/ui/skills/earth_kaioken.png' },
          { title: '5 · Quả Cầu Kênh Khi (Giữ chọn điểm rơi nổ AoE khổng lồ)', icon: '/assets/ui/skills/earth_spirit_bomb.png' },
          { title: '6 · Khiên Năng Lượng (Chặn 100% sát thương 5.5s)', icon: '/assets/ui/skills/earth_shield.png' },
          { title: '7 · Dịch Chuyển Tức Thời (Áp sát mục tiêu + choáng nhẹ)', icon: '/assets/ui/skills/earth_teleport.png' },
          { title: '8 · Thôi Miên (Ru ngủ bất động mục tiêu 5s)', icon: '/assets/ui/skills/earth_hypnosis.png' },
          { title: '9 · Super Kamejoko (Tuyệt kỹ chưởng lực khổng lồ)', icon: '/assets/ui/skills/earth_super_kame.png' },
        ]
      : isFrieza
      ? [
          { title: '1 / E / Chuột trái · Quật Đuôi (CD 0.35s · 4 KI)', icon: '/assets/ui/skills/frieza_tail_strike.png' },
          { title: '2 · Death Beam (Tia laser tím xuyên định hướng)', icon: '/assets/ui/skills/frieza_death_beam.png' },
          { title: '3 · Đĩa Tử Thần (Phóng 2 đĩa năng lượng cắt xuyên)', icon: '/assets/ui/skills/frieza_death_saucer.png' },
          { title: '4 · Golden Frieza (Biến hình Hoàng Kim +75% ST, +25% tốc độ)', icon: '/assets/ui/skills/frieza_golden.png' },
          { title: '5 · Death Ball (Giữ chọn điểm rơi nổ Cầu Hủy Diệt AoE)', icon: '/assets/ui/skills/frieza_death_ball.png' },
          { title: '6 · Khiên Năng Lượng (Chặn 100% sát thương 5.5s)', icon: '/assets/ui/skills/frieza_shield.png' },
          { title: '7 · Niệm Lực Bóp Nghẹt (Giữ chọn mục tiêu nhấc bổng & khóa cứng 4s)', icon: '/assets/ui/skills/frieza_telekinesis.png' },
          { title: '8 · Nova Strike (Giữ định hướng lao bọc khí đâm xuyên hất tung)', icon: '/assets/ui/skills/frieza_nova_strike.png' },
          { title: '9 · Supernova (Tuyệt kỹ mặt trời lửa khổng lồ hủy diệt 10m)', icon: '/assets/ui/skills/frieza_supernova.png' },
        ]
      : [
          { title: '1 / E / Chuột trái · Đấm Galick (CD 0.4s · 5 KI)', icon: '/assets/ui/skills/galick_punch.png' },
          { title: '2 · Atomic (Chưởng định hướng)', icon: '/assets/ui/skills/atomic.png' },
          { title: '3 · Tái tạo năng lượng (Đứng gồng hồi HP/KI + 3 đòn Chí Mạng)', icon: '/assets/ui/skills/regen_energy.png' },
          { title: '4 · Biến khỉ (Hóa Khỉ Đột khổng lồ)', icon: '/assets/ui/skills/giant_ape.png' },
          { title: '5 · Tự phát nổ (Hy sinh HP gây nổ cực lớn)', icon: '/assets/ui/skills/self_destruct.png' },
          { title: '6 · Khiên năng lượng (Miễn nhiễm ST 5s)', icon: '/assets/ui/skills/energy_shield.png' },
          { title: '7 · Trói (Tia định hướng khống chế 4.5s)', icon: '/assets/ui/skills/energy_bind.png' },
          { title: '8 · Huýt sáo (Buff +35% Max HP bản thân & đệ tử)', icon: '/assets/ui/skills/whistle_buff.png' },
          { title: '9 · Cadic Liên Hoàn Chưởng (Bắn liên hoàn 6 chưởng định hướng)', icon: '/assets/ui/skills/cadic_barrage.png' },
        ];
    slots.forEach((cfg, i) => {
      const btn = document.getElementById(`slot-${i}`);
      if (!btn) return;
      btn.removeAttribute('title');
      const img = btn.querySelector('img.slot-icon') as HTMLImageElement | null;
      if (img) img.src = cfg.icon;
    });
    const ult = document.getElementById('slot-ult');
    if (ult) {
      ult.removeAttribute('title');
      ult.style.display = isNamek ? 'flex' : 'none';
    }
    document.getElementById('slot-9')?.removeAttribute('title');
  }

  private hideSkillTooltip() {
    document.getElementById('skill-tooltip-pop')?.remove();
  }

  private showSkillTooltip(slotIndex: number, anchor: HTMLElement) {
    this.hideSkillTooltip();
    const pop = document.createElement('div');
    pop.id = 'skill-tooltip-pop';
    pop.className = 'sk-tip';

    if (slotIndex === 9) {
      const senzu = this.state.bag.find((b) => b.id === 'senzu');
      const cnt = senzu?.count ?? 0;
      pop.innerHTML = `
        <div class="sk-tip-head">
          <div class="sk-tip-ico">🫘</div>
          <div class="sk-tip-title-wrap">
            <div class="sk-tip-name" style="color:#4ade80">Đậu Thần <kbd>0</kbd></div>
            <div class="sk-tip-tags"><span class="sk-tip-tag">Vật phẩm tiêu hao</span><span class="sk-tip-lv">Còn ${cnt} hạt</span></div>
          </div>
        </div>
        <div class="sk-tip-stats">
          <div><span>⚡ Tiêu hao</span><b>0 KI</b></div>
          <div><span>⏱ Hồi chiêu</span><b>0s</b></div>
          <div><span>🎯 Phạm vi</span><b>Bản thân</b></div>
          <div><span>💥 Hiệu quả</span><b>Hồi 100% HP & KI</b></div>
        </div>
        <div class="sk-tip-desc">Thần dược từ Tháp Karin giúp hồi phục lập tức toàn bộ sinh lực và nội lực ngay cả khi đang bay chiến đấu.</div>`;
    } else {
      const raceSkills = getSkillsForRace(this.state.race);
      const sk = slotIndex === 10
        ? raceSkills.find((s) => s.id === 'mafuba') || raceSkills[9]
        : raceSkills[slotIndex];
      if (!sk) return;
      const cd = slotIndex === 0 ? this.world.getMeleeCooldown() : this.world.getSkillCooldown(slotIndex);
      const lv = sk.level ?? Math.max(1, sk.mastery);
      const maxLv = sk.maxLevel ?? 7;
      const mastPct = Math.min(100, Math.round(((sk.mastery ?? 0) / Math.max(1, sk.maxMastery || 5)) * 100));
      const keyLbl = sk.hotkey || (slotIndex === 10 ? 'Y' : `${slotIndex + 1}`);
      const icoHtml = SKILL_ICON_SRC[sk.id]
        ? `<img src="${SKILL_ICON_SRC[sk.id]}" alt="" />`
        : `<span>${sk.icon}</span>`;
      pop.innerHTML = `
        <div class="sk-tip-head">
          <div class="sk-tip-ico" style="border-color:${sk.color}">${icoHtml}</div>
          <div class="sk-tip-title-wrap">
            <div class="sk-tip-name" style="color:${sk.color}">${sk.name} <kbd>${keyLbl}</kbd></div>
            <div class="sk-tip-tags">
              <span class="sk-tip-tag">${sk.castType || 'Kỹ năng chiến đấu'}</span>
              <span class="sk-tip-lv">Cấp ${lv}/${maxLv}</span>
            </div>
          </div>
        </div>
        <div class="sk-tip-stats">
          <div><span>⚡ Tiêu hao</span><b>${sk.kiCost} KI</b></div>
          <div><span>⏱ Hồi chiêu</span><b>${sk.cooldown}s${cd.rem > 0.05 ? ` <em style="color:#f87171">(còn ${cd.rem.toFixed(1)}s)</em>` : ''}</b></div>
          <div><span>🎯 Tầm chiêu</span><b>${sk.rangeLabel || 'Cận chiến'}</b></div>
          <div><span>💥 Hiệu quả</span><b style="color:#fde047">${sk.damageLabel || (sk.powerMult ? `${Math.round(sk.powerMult * 100)}% ST` : 'Hỗ trợ')}</b></div>
        </div>
        <div class="sk-tip-desc">${sk.desc}</div>
        <div class="sk-tip-mast">
          <div class="sk-tip-mast-top"><span>Độ thuần thục</span><b>${sk.mastery}/${sk.maxMastery} (${mastPct}%)</b></div>
          <div class="sk-tip-mast-bar"><div class="sk-tip-mast-fill" style="width:${mastPct}%;background:${sk.color}"></div></div>
        </div>`;
    }

    document.body.appendChild(pop);
    const rect = anchor.getBoundingClientRect();
    const pr = pop.getBoundingClientRect();
    const left = Math.max(12, Math.min(window.innerWidth - pr.width - 12, rect.left + rect.width / 2 - pr.width / 2));
    const top = Math.max(12, rect.top - pr.height - 12);
    pop.style.left = `${left}px`;
    pop.style.top = `${top}px`;
  }

  /** Nội dung thanh .inv-set-box: trạng thái Set Kích Hoạt đang mặc (2/4/5 món) */
  private buildInvSetBoxHtml(setInfo: ActiveSetBonusInfo | null, fallback: string): string {
    if (!setInfo) {
      const raceSet = SET_ID_BY_RACE[this.state.race];
      const def = GEAR_SET_BONUSES[raceSet];
      return `<div class="inv-set-head">
          <span class="inv-set-ico">☆</span>
          <b>Chưa kích hoạt Set Kích Hoạt</b>
          <span class="inv-set-next">Tộc ${RACES[this.state.race].name} · mặc 2 món ${def.name} để bắt đầu</span>
        </div>
        <div class="inv-set-bar"><div class="inv-set-fill" style="width:0%"></div></div>
        <div class="inv-set-lines">
          <div class="inv-set-line off"><em>2 món</em><span>${def.piece2}</span><i>0/2</i></div>
          <div class="inv-set-line off"><em>4 món</em><span>${def.piece4}</span><i>0/4</i></div>
          <div class="inv-set-line off"><em>5 món</em><span>${def.piece5}</span><i>0/5</i></div>
        </div>
        <div class="inv-set-sel">${fallback}</div>`;
    }
    const def = GEAR_SET_BONUSES[setInfo.setId];
    const pct = Math.round((setInfo.pieces / 5) * 100);
    const tiers: [number, string, boolean][] = [
      [2, def.piece2, setInfo.piece2Active],
      [4, def.piece4, setInfo.piece4Active],
      [5, def.piece5, setInfo.piece5Active],
    ];
    const rows = tiers
      .map(
        ([need, text, on]) =>
          `<div class="inv-set-line ${on ? 'on' : 'off'}"><em>${need} món</em><span>${text}</span><i>${on ? '✔ Kích hoạt' : `${Math.min(setInfo.pieces, need)}/${need}`}</i></div>`
      )
      .join('');
    return `<div class="inv-set-head">
        <span class="inv-set-ico">${setInfo.piece5Active ? '🌟' : '⭐'}</span>
        <b>${setInfo.name} (${setInfo.pieces}/5)</b>
        ${setInfo.piece5Active ? `<span class="inv-set-full">KÍCH HOẠT 5/5</span>` : `<span class="inv-set-next">Thiếu ${5 - setInfo.pieces} món để đủ bộ</span>`}
      </div>
      <div class="inv-set-bar"><div class="inv-set-fill" style="width:${pct}%"></div></div>
      <div class="inv-set-lines">${rows}</div>
      <div class="inv-set-sel">${fallback}</div>`;
  }

  // ======================= ITEM HOVER TOOLTIP (trang bị / túi đồ) =======================
  private hideItemTooltip() {
    document.getElementById('item-tooltip-pop')?.remove();
    this.itemTipEl = null;
  }

  // ======================= BAG CONTEXT MENU (chuột phải trong túi đồ) =======================
  private hideBagContextMenu() {
    this.bagCtxEl?.remove();
    this.bagCtxEl = null;
  }

  /** Vật phẩm quý cần hộp xác nhận trước khi bán / vứt */
  private isValuableForConfirm(b: BagItem): boolean {
    if (!b) return false;
    if (b.rarity === 'epic' || b.rarity === 'legend') return true;
    if (b.id === 'skh_chest' || b.id.startsWith('ngoc_rong') || b.id === 'db4' || b.id.startsWith('db')) return true;
    const gid = getGearIdFromBagItem(b) || b.gearId || '';
    const entry = gid ? getGearCatalogById(gid) : undefined;
    if (entry && (entry.setId || entry.slot === 'potara')) return true;
    return false;
  }

  private showBagContextMenu(bagIndex: number, x: number, y: number) {
    const b = this.state.bag[bagIndex];
    if (!b) return;
    this.hideBagContextMenu();
    this.hideItemTooltip();
    const price = this.world.getItemSellPrice(b);
    const gid = b.category === 'gear' ? getGearIdFromBagItem(b) || b.gearId || null : null;
    const entry = gid ? getGearCatalogById(gid) : undefined;
    const isGear = b.category === 'gear' || Boolean(entry);
    const isChest = b.id === 'skh_chest';
    const isConsumable = b.category === 'consumable';
    const rMeta = GEAR_RARITY_META[b.rarity] || GEAR_RARITY_META.common;

    let primary = '';
    if (isChest) primary = `<button class="bag-ctx-btn" data-ctx-action="open"><span>✨</span> Dùng / Mở</button>`;
    else if (isGear) primary = `<button class="bag-ctx-btn" data-ctx-action="equip"><span>⚔️</span> Mặc</button>`;
    else if (isConsumable) primary = `<button class="bag-ctx-btn" data-ctx-action="use"><span>✨</span> Dùng / Mở</button>`;
    const canSellAll = b.count > 1 && !this.world.isProtectedBagItem(b) && price > 0;
    const sellAll = canSellAll
      ? `<button class="bag-ctx-btn sell" data-ctx-action="sellall"><span>💰</span> Bán tất cả x${b.count} (+${fmt(price * b.count)} Zeni)</button>`
      : '';

    const menu = document.createElement('div');
    menu.id = 'bag-context-menu';
    menu.className = 'bag-ctx';
    menu.innerHTML = `
      <div class="bag-ctx-head">
        <b style="color:${rMeta.color}">${b.name}</b>
        <small>${b.count > 1 ? `x${b.count} · ` : ''}${fmt(price)} Z/món</small>
      </div>
      ${primary}
      <button class="bag-ctx-btn sell" data-ctx-action="sell1"><span>💰</span> Bán 1 (+${fmt(price)} Zeni)</button>
      ${sellAll}
      <button class="bag-ctx-btn danger" data-ctx-action="discard"><span>🗑️</span> Vứt bỏ</button>`;
    document.body.appendChild(menu);
    const r = menu.getBoundingClientRect();
    menu.style.left = `${Math.max(8, Math.min(window.innerWidth - r.width - 8, x))}px`;
    menu.style.top = `${Math.max(8, Math.min(window.innerHeight - r.height - 8, y))}px`;
    this.bagCtxEl = menu;

    const onOutside = (ev: PointerEvent) => {
      if (menu.contains(ev.target as Node)) return;
      close();
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') close();
    };
    const close = () => {
      this.hideBagContextMenu();
      window.removeEventListener('pointerdown', onOutside, true);
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('resize', close);
    };
    window.addEventListener('pointerdown', onOutside, true);
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('resize', close);

    menu.querySelectorAll<HTMLElement>('[data-ctx-action]').forEach((btn) => {
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const action = btn.dataset.ctxAction || '';
        close();
        this.runBagContextAction(bagIndex, action);
      });
    });
  }

  private runBagContextAction(idx: number, action: string) {
    const b = this.state.bag[idx];
    if (!b) return;
    if (action === 'equip') {
      this.world.equipBagItem(idx);
      this.renderPanel();
      return;
    }
    if (action === 'open') {
      this.world.openSkhChest(idx);
      this.renderPanel();
      return;
    }
    if (action === 'use') {
      this.world.useConsumableBagItem(idx);
      this.renderPanel();
      return;
    }
    if (action === 'sell1' || action === 'sellall') {
      const qty = action === 'sellall' ? b.count : 1;
      const total = this.world.getItemSellPrice(b) * qty;
      if (this.isValuableForConfirm(b)) {
        const ok = window.confirm(
          `⚠️ Cảnh báo: ${b.name} là vật phẩm quý hiếm!\nBạn có chắc muốn bán ${qty > 1 ? `x${qty} ` : ''}${b.name} với giá ${fmt(total)} Zeni?`
        );
        if (!ok) return;
      }
      this.world.sellBagItem(idx, qty);
      this.renderPanel();
      return;
    }
    if (action === 'discard') {
      if (this.isValuableForConfirm(b)) {
        const ok = window.confirm(
          `⚠️ Cảnh báo: ${b.name} là vật phẩm quý hiếm!\nBạn có chắc muốn vứt bỏ ${b.name}? Vật phẩm sẽ biến mất vĩnh viễn và không nhận được Zeni.`
        );
        if (!ok) return;
      }
      this.world.discardBagItem(idx, 1);
      this.renderPanel();
    }
  }

  private positionItemTooltip(x: number, y: number) {
    const el = this.itemTipEl;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const pad = 12;
    let left = x + 20;
    let top = y + 18;
    if (left + r.width + pad > window.innerWidth) left = x - r.width - 20;
    if (top + r.height + pad > window.innerHeight) top = Math.max(pad, window.innerHeight - r.height - pad);
    if (left < pad) left = pad;
    if (top < pad) top = pad;
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
  }

  private showItemTooltip(kind: 'bag' | 'equipped', key: string | number, x: number, y: number) {
    const html = kind === 'equipped' ? this.buildEquippedTooltipHtml(String(key) as EquipSlot) : this.buildBagTooltipHtml(Number(key));
    if (!html) return;
    this.hideItemTooltip();
    const pop = document.createElement('div');
    pop.id = 'item-tooltip-pop';
    pop.className = 'it-tip';
    pop.innerHTML = html;
    document.body.appendChild(pop);
    this.itemTipEl = pop;
    this.positionItemTooltip(x, y);
  }

  private buildBagTooltipHtml(bagIndex: number): string {
    const b = this.state.bag[bagIndex];
    if (!b) return '';
    if (b.id === 'skh_chest') {
      const setDef = GEAR_SET_BONUSES[SET_ID_BY_RACE[this.state.race]];
      const rMeta = GEAR_RARITY_META[b.rarity] ?? GEAR_RARITY_META.epic;
      return `
        <div class="it-tip-head">
          <div class="it-tip-ico" style="border-color:${rMeta.color}">${gearIconHtml('skh_chest', b.icon, 38)}</div>
          <div class="it-tip-title-wrap">
            <div class="it-tip-name" style="color:${rMeta.color}">${b.name}${b.count > 1 ? ` <kbd>x${b.count}</kbd>` : ''}</div>
            <div class="it-tip-tags">
              <span class="it-tag rar" style="color:${rMeta.color};border-color:${rMeta.color}">${rMeta.label}</span>
              <span class="it-tag slot">Rương SKH</span>
            </div>
          </div>
        </div>
        <div class="it-tip-race ok"><span>Tộc hiện tại</span><b>${RACES[this.state.race].name} → ${setDef.name}</b></div>
        <div class="it-tip-race"><span>Phần thưởng</span><b>1 món Set Kích Hoạt ngẫu nhiên</b></div>
        <div class="it-tip-desc">${b.desc}</div>
        <div class="it-tip-set-box">
          <div class="it-set-title"><span>${setDef.name}</span><b>2 / 4 / 5 món</b></div>
          <div class="it-set-row"><em>2 món</em><span>${setDef.piece2}</span></div>
          <div class="it-set-row"><em>4 món</em><span>${setDef.piece4}</span></div>
          <div class="it-set-row"><em>5 món</em><span>${setDef.piece5}</span></div>
        </div>
        <div class="it-tip-price">💰 Giá bán: <b>${fmt(this.world.getItemSellPrice(b))}</b> Zeni</div>
        <div class="it-tip-hint" style="color:#fde047">🖱 Click trái: Mở rương · Chuột phải: Bán / Vứt</div>`;
    }
    const gearId = b.category === 'gear' ? getGearIdFromBagItem(b) || b.gearId || null : null;
    const entry = gearId ? getGearCatalogById(gearId) : undefined;
    if (entry) {
      const reqRace = entry.requiredRace ?? 'all';
      const raceOk = reqRace === 'all' || reqRace === this.state.race;
      return this.buildGearTooltipHtml({
        name: entry.name,
        rarity: entry.rarity,
        iconId: entry.id,
        iconEmoji: entry.icon,
        tier: entry.tier,
        slotLabel: entry.slotLabel,
        requiredRace: reqRace,
        setId: entry.setId,
        desc: entry.desc,
        powerBonus: entry.powerBonus,
        sellPrice: this.world.getItemSellPrice(b),
        hint: raceOk ? '🖱 Click trái: Mặc · Chuột phải: Bán / Vứt' : `⛔ Không đúng tộc (${raceDisplayName(reqRace)}) — không thể mặc`,
        hintColor: raceOk ? '#4ade80' : '#f87171',
      });
    }
    if (b.equipData) {
      const eqd = b.equipData;
      const meta = EQUIP_SLOT_META[eqd.slot as EquipSlot];
      const reqRace = eqd.requiredRace ?? 'all';
      const raceOk = reqRace === 'all' || reqRace === this.state.race;
      return this.buildGearTooltipHtml({
        name: eqd.name,
        rarity: eqd.rarity,
        iconId: eqd.gearId ?? null,
        iconEmoji: eqd.icon,
        tier: eqd.tier,
        slotLabel: eqd.slotLabel ?? meta?.label,
        requiredRace: reqRace,
        setId: eqd.setId,
        desc: eqd.desc,
        powerBonus: eqd.powerBonus,
        sellPrice: this.world.getItemSellPrice(b),
        hint: raceOk ? '🖱 Click trái: Mặc · Chuột phải: Bán / Vứt' : `⛔ Không đúng tộc (${raceDisplayName(reqRace)}) — không thể mặc`,
        hintColor: raceOk ? '#4ade80' : '#f87171',
      });
    }
    // Vật phẩm tiêu hao / nguyên liệu / khác
    const rMeta = GEAR_RARITY_META[b.rarity] ?? GEAR_RARITY_META.common;
    const iconId = bagGearIconId(b);
    const kindLabel = b.category === 'consumable' ? 'Vật phẩm tiêu hao' : b.category === 'material' ? 'Nguyên liệu' : b.category === 'gear' ? 'Trang bị' : 'Vật phẩm';
    return `
      <div class="it-tip-head">
        <div class="it-tip-ico" style="border-color:${rMeta.color}">${iconId ? gearIconHtml(iconId, b.icon, 38) : `<span style="font-size:24px">${b.icon}</span>`}</div>
        <div class="it-tip-title-wrap">
          <div class="it-tip-name" style="color:${rMeta.color}">${b.name} <kbd>x${b.count}</kbd></div>
          <div class="it-tip-tags">
            <span class="it-tag rar" style="color:${rMeta.color};border-color:${rMeta.color}">${rMeta.label}</span>
            <span class="it-tag slot">${kindLabel}</span>
          </div>
        </div>
      </div>
      <div class="it-tip-desc">${b.desc}</div>
      <div class="it-tip-price">💰 Giá bán: <b>${fmt(this.world.getItemSellPrice(b))}</b> Zeni</div>
      <div class="it-tip-hint" style="color:#94a3b8">🖱 Click trái: Chọn · Chuột phải: Bán / Vứt</div>`;
  }

  private buildEquippedTooltipHtml(slot: EquipSlot): string {
    const eq = this.state.equipped ? this.state.equipped[slot] : undefined;
    if (!eq) return '';
    const entry = eq.gearId ? getGearCatalogById(eq.gearId) : undefined;
    const meta = EQUIP_SLOT_META[slot];
    return this.buildGearTooltipHtml({
      name: eq.name,
      rarity: eq.rarity,
      iconId: entry?.id ?? (eq.gearId || null),
      iconEmoji: eq.icon || meta?.icon || '❔',
      tier: entry?.tier ?? eq.tier,
      slotLabel: entry?.slotLabel ?? eq.slotLabel ?? meta?.label,
      requiredRace: entry?.requiredRace ?? eq.requiredRace ?? 'all',
      setId: entry?.setId ?? eq.setId,
      desc: entry?.desc ?? eq.desc,
      powerBonus: eq.powerBonus,
      enhance: eq.enhance,
      hint: '🖱 Click để tháo về túi đồ',
      hintColor: '#fbbf24',
    });
  }

  private buildGearTooltipHtml(info: {
    name: string;
    rarity: Rarity;
    iconId: string | null;
    iconEmoji: string;
    tier?: string;
    slotLabel?: string;
    requiredRace?: RaceId | 'all';
    setId?: 'songoku' | 'kakarot' | 'pikkoro' | 'frieza';
    desc: string;
    powerBonus: number;
    enhance?: number;
    sellPrice?: number;
    hint: string;
    hintColor: string;
  }): string {
    const rMeta = GEAR_RARITY_META[info.rarity] ?? GEAR_RARITY_META.common;
    const tierMeta = info.tier ? GEAR_TIERS[info.tier as keyof typeof GEAR_TIERS] : undefined;
    const req = info.requiredRace ?? 'all';
    const raceOk = req === 'all' || req === this.state.race;
    const titleColor = info.setId ? '#fde047' : rMeta.color;
    const lines = splitGearDesc(info.desc);

    let setHtml = '';
    if (info.setId && GEAR_SET_BONUSES[info.setId]) {
      const def = GEAR_SET_BONUSES[info.setId];
      const pieces = countEquippedSetPieces(this.state.equipped)[info.setId] ?? 0;
      const row = (need: number, text: string) =>
        `<div class="it-set-row ${pieces >= need ? 'on' : ''}"><em>${need} món</em><span>${text}</span></div>`;
      setHtml = `
        <div class="it-tip-set-box">
          <div class="it-set-title"><span>⚡ Set Kích Hoạt · ${def.name}</span><b>${pieces}/5</b></div>
          ${row(2, def.piece2)}
          ${row(4, def.piece4)}
          ${row(5, def.piece5)}
        </div>`;
    }

    const statsHtml = lines.length
      ? `<div class="it-tip-stats">${lines
          .map((l) =>
            l.isStat
              ? `<div class="it-stat plus"><span class="it-stat-bullet">◆</span><span>${l.text}</span></div>`
              : `<div class="it-stat fx"><span class="it-stat-bullet">✦</span><span>${l.text}</span></div>`
          )
          .join('')}</div>`
      : '';

    return `
      <div class="it-tip-head">
        <div class="it-tip-ico" style="border-color:${rMeta.color}">${gearIconHtml(info.iconId, info.iconEmoji, 38)}</div>
        <div class="it-tip-title-wrap">
          <div class="it-tip-name" style="color:${titleColor}">${info.name}${info.enhance ? ` <em class="it-enh">+${info.enhance}</em>` : ''}</div>
          <div class="it-tip-tags">
            ${tierMeta ? `<span class="it-tag tier" style="color:${tierMeta.color};border-color:${tierMeta.color}">Bậc ${tierMeta.name}</span>` : ''}
            ${info.slotLabel ? `<span class="it-tag slot">${info.slotLabel}</span>` : ''}
            <span class="it-tag rar" style="color:${rMeta.color};border-color:${rMeta.color}">${rMeta.label}</span>
            ${info.setId ? `<span class="it-tag skh">SKH · ${GEAR_SET_BONUSES[info.setId].name}</span>` : ''}
          </div>
        </div>
      </div>
      <div class="it-tip-race ${raceOk ? 'ok' : 'bad'}">
        <span>Tộc sử dụng</span>
        <b>${req === 'all' ? 'Mọi tộc' : raceOk ? raceDisplayName(req) : `${raceDisplayName(req)} — không khớp tộc hiện tại (${RACES[this.state.race].name})`}</b>
      </div>
      ${statsHtml}
      <div class="it-tip-power">⚡ Lực chiến <b>+${fmt(info.powerBonus)}</b>${info.enhance ? ` · Cường hóa <b>+${info.enhance}</b>` : ''}${info.sellPrice !== undefined ? ` · 💰 Bán <b>${fmt(info.sellPrice)}</b> Z` : ''}</div>
      ${setHtml}
      ${info.desc ? `<div class="it-tip-desc">${info.desc}</div>` : ''}
      <div class="it-tip-hint" style="color:${info.hintColor}">${info.hint}</div>`;
  }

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

  private renderPanel() {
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
    else if (this.state.activePanel === 'menu') content = this.buildMenuPanel();
    else if (this.state.activePanel === 'options') content = this.buildOptionsPanel();

    mount.innerHTML = `<div class="panel-overlay" id="panel-bg">${content}</div>`;
    mount.querySelector('#panel-bg')?.addEventListener('click', (e) => {
      if ((e.target as HTMLElement).id === 'panel-bg') this.togglePanel(null);
    });
    mount.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', () => this.togglePanel(null)));
    this.wirePanelEvents(mount);
  }

  private headerHtml(title: string, extra = '') {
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
    const fmtCompact = (n: number) => {
      if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2).replace('.', ',')} tỉ`;
      if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2).replace('.', ',')} tr`;
      if (n >= 10_000) return `${(n / 1_000).toFixed(1)}k`;
      return fmt(n);
    };
    const fmtStack = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : `${n}`);
    const tabs: { id: InventoryTab; label: string; key?: string; badge?: number }[] = [
      { id: 'bag', label: 'TÚI', key: 'I' },
      { id: 'stats', label: 'CHỈ SỐ', key: 'C', badge: this.state.statPoints > 0 ? this.state.statPoints : undefined },
      { id: 'appearance', label: 'NGOẠI HÌNH' },
      { id: 'fashion', label: 'THỜI TRANG' },
      { id: 'disciple', label: 'ĐỆ TỬ' },
    ];
    const tabBar = `<div class="inv-pro-tabs">${tabs
      .map(
        (t) => `<button class="inv-pro-tab ${this.state.inventoryTab === t.id ? 'active' : ''}" data-inv-tab="${t.id}">
          <span>${t.label}</span>
          ${t.key ? `<kbd>${t.key}</kbd>` : ''}
          ${t.badge ? `<em class="inv-tab-badge">${t.badge}</em>` : ''}
        </button>`
      )
      .join('')}</div>`;

    // Cột trái Paperdoll lục giác dùng chung cho cả tab TÚI và tab CHỈ SỐ (giống hệt ảnh mẫu!)
    const buildLeftPaperdoll = () => {
      const equipped = this.state.equipped || {};
      const hexSlot = (slot: EquipSlot) => {
        const meta = EQUIP_SLOT_META[slot];
        const eq = equipped[slot];
        const hasItem = Boolean(eq);
        const entry = eq?.gearId ? getGearCatalogById(eq.gearId) : undefined;
        const ico = hasItem && eq
          ? gearIconHtml(entry?.id ?? eq.gearId ?? getGearIconId(eq.gearId || ''), eq.icon || meta.icon, 38)
          : `<span class="gear-ico-fallback" style="font-size:22px">${meta.icon}</span>`;
        const isSet = Boolean(entry?.setId || eq?.setId);
        const tipAttrs = hasItem ? `data-tip-kind="equipped" data-tip-slot="${slot}"` : '';
        return `<div class="inv-hex-wrap ${hasItem ? 'has-item' : ''}" data-equip-slot="${slot}" ${tipAttrs} aria-label="${hasItem && eq ? eq.name : meta.hexLabel}">
          <div class="inv-hex-outer ${slot === 'potara' ? 'purple' : ''} ${hasItem ? 'filled' : 'empty'} rarity-${eq?.rarity ?? 'common'}">
            <div class="inv-hex-inner">
              <span class="inv-hex-ico ${hasItem ? '' : 'dim'}">${ico}</span>
            </div>
          </div>
          ${isSet ? `<span class="inv-hex-set">BỘ</span>` : ''}
          ${hasItem ? `<span class="inv-hex-label">${meta.label}</span>` : ''}
        </div>`;
      };
      const pTierInfo = getPowerTierInfo(this.state.power);
      const tierGoal = pTierInfo.next ? pTierInfo.next.minPower : pTierInfo.current.minPower;
      const tierPct = pTierInfo.isMax ? 100 : pTierInfo.pct;
      const pTierTip = buildPowerTierTooltip(this.state.power);
      return `
        <div class="inv-pro-left">
          <div class="inv-paperdoll">
            <div class="inv-hex-col">
              ${EQUIP_HEX_LAYOUT.left.map(hexSlot).join('')}
            </div>
            <div class="inv-stage-center">
              <div class="inv-rot-bar">
                <button class="inv-rot-btn" id="inv-rot-left" title="Xoay trái">◀</button>
                <button class="inv-rot-btn" id="inv-rot-right" title="Xoay phải">▶</button>
              </div>
              <div class="inv-spotlight">
                <canvas id="char-preview-canvas" width="144" height="176"></canvas>
                <div class="inv-pedestal"></div>
              </div>
              <div class="inv-race-mini">
                ${(['saiyan', 'namek', 'earth', 'frieza'] as RaceId[])
                  .map((r) => `<button class="inv-race-dot ${this.state.race === r ? 'active' : ''}" data-race="${r}" title="Đổi sang ${RACES[r].name}"><img src="${getPortrait(r)}" alt=""/></button>`)
                  .join('')}
              </div>
            </div>
            <div class="inv-hex-col">
              ${EQUIP_HEX_LAYOUT.right.map(hexSlot).join('')}
            </div>
          </div>

          <div class="inv-hex-bottom">
            ${EQUIP_HEX_LAYOUT.bottom.map(hexSlot).join('')}
          </div>

          <div class="inv-cp-card">
            <div>
              <div class="inv-cp-lbl">SỨC CHIẾN ĐẤU</div>
              <div class="inv-cp-sub">Chỉ số máy dò</div>
            </div>
            <div class="inv-cp-val">${fmt(this.state.scouterPower)}</div>
          </div>

          <div class="inv-stat-pair">
            <div class="inv-stat-box"><span>HP TỐI ĐA</span><b>${fmt(this.state.maxHp)}</b></div>
            <div class="inv-stat-box"><span>KI TỐI ĐA</span><b>${fmt(this.state.maxKi)}</b></div>
          </div>

          <div class="inv-tier-wrap" title="${pTierTip.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">
            <div class="inv-tier-top">
              <span>SỨC MẠNH · BẬC ${pTierInfo.current.tier} · <b style="color:${pTierInfo.current.color}">${pTierInfo.current.name.toUpperCase()}</b></span>
              <b>${fmtCompact(this.state.power)} / ${pTierInfo.isMax ? 'MAX' : fmtCompact(tierGoal)}</b>
            </div>
            <div class="inv-tier-bar"><div class="inv-tier-fill" style="width:${tierPct}%;${pTierInfo.isMax ? 'background:linear-gradient(90deg,#f59e0b,#fde047)' : ''}"></div></div>
          </div>
        </div>`;
    };

    let body = '';
    if (this.state.inventoryTab === 'bag') {
      // Phân loại & lọc vật phẩm trong túi
      const allBag = this.state.bag;
      const cntGear = allBag.filter((b) => b.category === 'gear').length;
      const cntCons = allBag.filter((b) => b.category === 'consumable').length;
      const cntMat = allBag.filter((b) => b.category === 'material').length;
      const cntOther = allBag.length - cntGear - cntCons - cntMat;

      const filtered = allBag.filter((b) => {
        if (this.invBagFilter === 'gear' && b.category !== 'gear' && b.id !== 'skh_chest') return false;
        if (this.invBagFilter === 'consumable' && b.category !== 'consumable') return false;
        if (this.invBagFilter === 'material' && b.category !== 'material') return false;
        if (this.invBagFilter === 'other' && (b.category === 'gear' || b.category === 'consumable' || b.category === 'material' || b.id === 'skh_chest')) return false;
        if (this.invSearchQuery.trim()) {
          const q = this.invSearchQuery.trim().toLowerCase();
          if (!b.name.toLowerCase().includes(q) && !b.desc.toLowerCase().includes(q)) return false;
        }
        return true;
      });

      const maxSlots = 218;
      const isShowingFullBag = this.invBagFilter === 'all' && !this.invSearchQuery.trim();
      const totalRender = isShowingFullBag
        ? Math.max(maxSlots, filtered.length)
        : Math.max(48, Math.ceil(filtered.length / 8) * 8);
      const gridCells: string[] = [];
      for (let i = 0; i < totalRender; i++) {
        const b = filtered[i];
        if (b) {
          const realIdx = this.state.bag.indexOf(b);
          const sel = this.invSelectedItemIdx === realIdx ? 'selected' : '';
          const isChest = b.id === 'skh_chest';
          const gearId = b.category === 'gear' ? getGearIdFromBagItem(b) || b.gearId || null : null;
          const iconId = isChest ? 'skh_chest' : bagGearIconId({ id: gearId ? `gear_${gearId}` : b.id, category: b.category, gearId: b.gearId });
          const isEquip = b.category === 'gear' || isChest;
          const cellIcon = isEquip
            ? gearIconHtml(iconId, b.icon, 40)
            : itemIcon(b.id, b.icon, 34);
          gridCells.push(`<button class="inv-cell filled rarity-${b.rarity} ${sel} ${isEquip ? 'equippable' : ''} ${isChest ? 'chest' : ''}" data-bag-idx="${realIdx}" data-tip-kind="bag" data-bag-tip="${realIdx}" aria-label="${b.name}">
            <div class="inv-cell-ico">${cellIcon}</div>
            ${b.count > 1 ? `<span class="inv-cell-cnt">${fmtStack(b.count)}</span>` : ''}
            ${isEquip ? `<span class="inv-cell-equip-tag">${isChest ? 'MỞ' : 'MẶC'}</span>` : ''}
            <span class="inv-cell-bar"></span>
          </button>`);
        } else {
          gridCells.push(`<div class="inv-cell empty"></div>`);
        }
      }

      const usedSlots = allBag.length;
      const capPct = Math.min(100, Math.round((usedSlots / maxSlots) * 100));
      const totalKg = (allBag.reduce((acc, b) => acc + Math.min(b.count, 500) * 0.15, 0)).toFixed(1);
      const setInfo = this.world.getActiveSetBonus();
      const selItem = this.invSelectedItemIdx >= 0 ? this.state.bag[this.invSelectedItemIdx] : null;
      const gearSetStatus = selItem
        ? `<b style="color:#fde047">${selItem.name}</b> (x${selItem.count}) — ${selItem.desc}`
        : setInfo
        ? `<b style="color:#fde047">${setInfo.name} (${setInfo.pieces}/5)</b> ${setInfo.piece5Active ? '✨ KÍCH HOẠT ĐỦ BỘ' : '· còn thiếu ' + (5 - setInfo.pieces) + ' món' + (setInfo.piece2Active || setInfo.piece4Active ? ' · áp dụng mốc 2/4 món' : '')}`
        : 'Chưa mặc món trang bị thuộc bộ Set Kích Hoạt';

      body = `
        <div class="inv-pro-grid">
          ${buildLeftPaperdoll()}
          <div class="inv-pro-right">
            <div class="inv-filter-bar">
              <div class="inv-filter-pills">
                <button class="inv-fpill ${this.invBagFilter === 'all' ? 'active' : ''}" data-bag-filter="all">⊞ <span>${allBag.length}</span></button>
                <button class="inv-fpill ${this.invBagFilter === 'gear' ? 'active' : ''}" data-bag-filter="gear">⚔ <span>${cntGear}</span></button>
                <button class="inv-fpill ${this.invBagFilter === 'consumable' ? 'active' : ''}" data-bag-filter="consumable">🫘 <span>${cntCons}</span></button>
                <button class="inv-fpill ${this.invBagFilter === 'material' ? 'active' : ''}" data-bag-filter="material">💎 <span>${cntMat}</span></button>
                <button class="inv-fpill ${this.invBagFilter === 'other' ? 'active' : ''}" data-bag-filter="other">🔗 <span>${cntOther}</span></button>
              </div>
              <div class="inv-filter-tools">
                <button class="inv-tbtn inv-tbtn-sell" id="inv-btn-sell-junk" title="Bán nhanh toàn bộ trang bị Thường / Tân Thủ trong túi">💰 Bán đồ thường</button>
                <button class="inv-tbtn ${this.invSearchOpen ? 'active' : ''}" id="inv-btn-search" title="Tìm vật phẩm">🔍</button>
                <button class="inv-tbtn" id="inv-btn-sort" title="Sắp xếp túi theo phẩm chất">☰</button>
              </div>
            </div>
            ${this.invSearchOpen ? `<input class="inv-search-inp" id="inv-search-inp" placeholder="Tìm tên vật phẩm..." value="${this.invSearchQuery}" />` : ''}

            <div class="inv-bag-grid">${gridCells.join('')}</div>

            <div class="inv-bag-foot">
              <div class="inv-cap-row">
                <span class="inv-cap-lbl">Ô TÚI</span>
                <div class="inv-cap-bar"><div class="inv-cap-fill" style="width:${capPct}%"></div></div>
                <span class="inv-cap-num">${usedSlots} / ${maxSlots}</span>
                <span class="inv-cap-tag">Thời hạn</span>
                <span class="inv-cap-kg">${totalKg} kg</span>
              </div>
              <div class="inv-set-box ${setInfo ? 'active' : ''}">${this.buildInvSetBoxHtml(setInfo, gearSetStatus)}</div>
            </div>
          </div>
        </div>
      `;
    } else if (this.state.inventoryTab === 'stats') {
      const s = this.state.stats;
      const stepAmt = this.invStatStep === 'max' ? Math.max(1, this.state.statPoints) : Number(this.invStatStep);
      const statRows: { key: keyof typeof s; name: string; sub: string; val: number; ico: string; theme: string; pct: number; bonusPct: number }[] = [
        { key: 'str', name: 'Sức mạnh', sub: 'Đòn đánh cận chiến', val: s.str, ico: '👊', theme: 'str', pct: Math.min(100, Math.round((s.str / 1000) * 100)), bonusPct: 18 },
        { key: 'kiPow', name: 'Khí công', sub: 'Chiêu thức Ki', val: s.kiPow, ico: '◎', theme: 'ki', pct: Math.min(100, Math.round((s.kiPow / 1200) * 100)), bonusPct: 0 },
        { key: 'vit', name: 'Sức bền', sub: 'Đỡ đòn và kháng Ki', val: s.vit, ico: '🛡', theme: 'vit', pct: Math.min(100, Math.round((s.vit / 1000) * 100)), bonusPct: 14 },
        { key: 'hpMaxStat', name: 'Máu', sub: 'Máu tối đa', val: this.state.maxHp, ico: '☀', theme: 'hp', pct: Math.min(100, Math.round((this.state.maxHp / 6000) * 100)), bonusPct: 26 },
        { key: 'kiMaxStat', name: 'Ki tối đa', sub: 'Ki tối đa', val: this.state.maxKi, ico: '🎯', theme: 'mp', pct: Math.min(100, Math.round((this.state.maxKi / 1000) * 100)), bonusPct: 10 },
      ];
      body = `
        <div class="inv-pro-grid">
          ${buildLeftPaperdoll()}
          <div class="inv-pro-right inv-stats-panel">
            <div class="st-top-card">
              <div class="st-pts-num">${this.state.statPoints}</div>
              <div class="st-pts-meta">
                <div class="st-pts-title">ĐIỂM MUA ĐƯỢC</div>
                <div class="st-pts-sub">Tiềm năng ${fmtCompact(this.state.power)} · tối đa 619/chỉ số · ★★ +10% điểm chỉ số</div>
              </div>
              <div class="st-step-group">
                <button class="st-step-btn ${this.invStatStep === '1' ? 'active' : ''}" data-stat-step="1">×1</button>
                <button class="st-step-btn ${this.invStatStep === '10' ? 'active' : ''}" data-stat-step="10">×10</button>
                <button class="st-step-btn ${this.invStatStep === 'max' ? 'active' : ''}" data-stat-step="max">Tối đa</button>
              </div>
            </div>

            <div class="st-rows">
              ${statRows
                .map(
                  (r) => `<div class="st-row">
                    <div class="st-hex st-hex-${r.theme}">${r.ico}</div>
                    <div class="st-info">
                      <div class="st-name">${r.name}</div>
                      <div class="st-sub">${r.sub}</div>
                      <div class="st-bar">
                        ${r.bonusPct > 0 ? `<span class="st-bar-a" style="width:${r.bonusPct}%"></span>` : ''}
                        <span class="st-bar-b" style="width:${Math.max(6, r.pct)}%"></span>
                      </div>
                    </div>
                    <div class="st-val">${fmt(r.val)}</div>
                    <div class="st-input-box">${this.state.statPoints > 0 ? Math.min(this.state.statPoints, stepAmt) : 0}</div>
                    <button class="st-plus-btn" data-add-stat="${r.key}" data-amt="${stepAmt}" title="Cộng +${stepAmt} ${r.name}">+</button>
                  </div>`
                )
                .join('')}
            </div>

            <div class="st-summary-4">
              <div class="st-sum-card"><span>HP TỐI ĐA</span><b>${fmt(this.state.maxHp)}</b></div>
              <div class="st-sum-card"><span>KI TỐI ĐA</span><b>${fmt(this.state.maxKi)}</b></div>
              <div class="st-sum-card"><span>CHÍ MẠNG</span><b>26,9%</b></div>
              <div class="st-sum-card"><span>ST CHÍ MẠNG</span><b>+109%</b></div>
            </div>

            <div class="st-extra-text">
              Hút máu +3% · Sức mạnh và Tiềm năng nhận +120% · Hút Ki +21% · Tiết kiệm Ki khi biến hình +6% · Giảm hồi chiêu +9% · Tỉ lệ chí mạng +15.3% · Sát thương chí mạng +62.2% · ST Boss +15%
            </div>

            <div class="st-footer">
              <button class="st-foot-btn" id="st-btn-all">Tất cả chỉ số</button>
              <span class="st-foot-hint">Chọn mức ×1 / ×10 / Tối đa rồi bấm +</span>
              <button class="st-foot-btn" id="st-btn-reset">Đặt lại - 14.600 Z</button>
            </div>
          </div>
        </div>
      `;
    } else if (this.state.inventoryTab === 'appearance') {
      body = `
        <div class="grid-2">
          <div class="card">
            <div style="font-weight:800;color:#fde047;margin-bottom:8px">DANH HIỆU (113 có thể mở)</div>
            <div class="pill-row">
              ${TITLES.map((t) => `<button class="btn-ghost ${this.state.activeTitle === t ? 'active' : ''}" data-title="${t}">${t}</button>`).join('')}
            </div>
          </div>
          <div class="card">
            <div style="font-weight:800;color:#fde047;margin-bottom:8px">KHUNG TÊN (19 mẫu)</div>
            <div class="pill-row">
              ${FRAMES.map((f) => `<button class="btn-ghost ${this.state.activeFrame === f ? 'active' : ''}" data-frame="${f}">${f}</button>`).join('')}
            </div>
          </div>
        </div>
      `;
    } else if (this.state.inventoryTab === 'fashion') {
      body = this.buildFashionTab(fmtCompact);
    } else {
      body = this.buildDiscipleTab();
    }

    return `<div class="panel-box inv-pro-shell ${this.state.settings.largePanels ? 'large' : ''}">
      <div class="inv-pro-header">
        <div class="inv-pro-ident">
          <span class="inv-pro-name">${this.state.playerName.toUpperCase()}</span>
          <span class="inv-pro-sub">${RACES[this.state.race].name.toUpperCase()} · ${fmtCompact(this.state.power).toUpperCase()} SỨC MẠNH</span>
        </div>
        <div class="inv-pro-currencies">
          <span class="inv-cur zeni">${uiIcon('zeni', 18)} <b>${fmt(this.state.zeni)}</b></span>
          <span class="inv-cur dia">${uiIcon('diamond', 17)} <b>${fmt(this.state.diamonds)}</b> <button class="inv-dia-plus" title="Nạp Kim Cương">+</button></span>
          <button class="inv-pro-close" data-close="1">✕</button>
        </div>
      </div>
      ${tabBar}
      <div class="panel-body inv-pro-body">${body}</div>
    </div>`;
  }

  // =====================================================================================
  // TAB THỜI TRANG (fashion): Cải trang (chỉ số) tách riêng Thời trang (hình ảnh)
  // =====================================================================================
  private buildFashionTab(fmtCompact: (n: number) => string): string {
    const tierGoal = Math.max(1000, (this.state.tier + 1) * 1_500_000);
    const tierPct = Math.min(100, Math.round((this.state.power / tierGoal) * 100));
    const eq = this.state.equipped || {};
    const fashionEq = eq.fashion;
    const fashionEntry = fashionEq?.gearId ? getGearCatalogById(fashionEq.gearId) : undefined;

    type OwnedFashion = { gearId: string; name: string; icon: string; rarity: Rarity; equipped: boolean; desc: string; tier?: string; setId?: string };
    const owned: OwnedFashion[] = [];
    if (fashionEq) {
      owned.push({
        gearId: fashionEntry?.id || fashionEq.gearId || `legacy:${fashionEq.name}`,
        name: fashionEq.name,
        icon: fashionEq.icon,
        rarity: fashionEq.rarity,
        equipped: true,
        desc: fashionEntry?.desc ?? fashionEq.desc,
        tier: fashionEntry?.tier ?? fashionEq.tier,
        setId: fashionEntry?.setId ?? fashionEq.setId,
      });
    }
    for (const b of this.state.bag) {
      if (b.category !== 'gear') continue;
      const gid = getGearIdFromBagItem(b) || b.gearId || null;
      const e = gid ? getGearCatalogById(gid) : undefined;
      if (e && e.slot === 'fashion' && !owned.some((o) => o.gearId === e.id)) {
        owned.push({ gearId: e.id, name: e.name, icon: e.icon, rarity: e.rarity, equipped: false, desc: e.desc, tier: e.tier, setId: e.setId });
      }
    }
    // Hình thời trang đang chọn: ưu tiên mục người chơi đã chọn, mặc định là cải trang đang mặc
    const look = owned.find((o) => o.gearId === this.fashionLookGearId) || owned.find((o) => o.equipped) || null;
    const rMetaOf = (r: Rarity) => GEAR_RARITY_META[r] ?? GEAR_RARITY_META.common;

    const ownIcon = (o: OwnedFashion, size: number) => {
      const entry = getGearCatalogById(o.gearId);
      return entry ? gearIconHtml(entry.id, o.icon, size) : `<span class="gear-ico-fallback" style="font-size:${Math.round(size * 0.72)}px">${o.icon}</span>`;
    };

    const card1 = fashionEq
      ? `<div class="fas-card active">
          <div class="fas-ico">${ownIcon(owned[0], 40)}</div>
          <div class="fas-card-text">
            <div class="fas-mini">CẢI TRANG · CHỈ SỐ</div>
            <div class="fas-name">${fashionEq.name}</div>
            <div class="fas-desc">${fashionEntry?.desc ?? fashionEq.desc} · <b>+${fmt(fashionEq.powerBonus)} LC</b></div>
          </div>
        </div>`
      : `<div class="fas-card">
          <div class="fas-ico empty">🧥</div>
          <div class="fas-card-text">
            <div class="fas-mini">CẢI TRANG · CHỈ SỐ</div>
            <div class="fas-name dim">Chưa mặc cải trang</div>
            <div class="fas-desc">Mặc cải trang trong Túi đồ để nhận chỉ số cộng thêm.</div>
          </div>
        </div>`;

    const card2 = look
      ? `<div class="fas-card look">
          <div class="fas-ico hanger">${ownIcon(look, 40)}</div>
          <div class="fas-card-text">
            <div class="fas-mini">THỜI TRANG · HÌNH</div>
            <div class="fas-name">${look.name}</div>
            <div class="fas-desc">${this.state.showFashion ? 'Đang phát sáng ngoại hình này cho mọi người thấy' : 'Đang tắt công tắc — mọi người thấy hình cải trang'} · <span style="color:${rMetaOf(look.rarity).color}">${rMetaOf(look.rarity).label}</span></div>
          </div>
        </div>`
      : `<div class="fas-card look">
          <div class="fas-ico hanger empty">👕</div>
          <div class="fas-card-text">
            <div class="fas-mini">THỜI TRANG · HÌNH</div>
            <div class="fas-name dim">Trống: chọn bên dưới</div>
            <div class="fas-desc">Bạn chưa sở hữu cải trang nào để đổi ngoại hình.</div>
          </div>
        </div>`;

    const rows = owned.length
      ? owned
          .map((o) => {
            const rm = rMetaOf(o.rarity);
            const isLook = look && look.gearId === o.gearId;
            const tierMeta = o.tier ? GEAR_TIERS[o.tier as keyof typeof GEAR_TIERS] : undefined;
            return `<div class="fas-row ${isLook ? 'selected' : ''}" data-fashion-row="${o.gearId}">
              <div class="fas-row-ico ${o.equipped ? 'equipped' : ''}">${ownIcon(o, 34)}</div>
              <div class="fas-row-info">
                <div class="fas-row-name" style="color:${rm.color}">${o.name}${o.equipped ? '<span class="fas-tag wear">ĐANG MẶC</span>' : ''}${isLook ? '<span class="fas-tag look">HÌNH</span>' : ''}</div>
                <div class="fas-row-sub">${tierMeta ? `Bậc ${tierMeta.name} · ` : ''}${o.desc}</div>
              </div>
              <button class="fas-row-btn ${o.equipped ? 'wear' : ''}" data-fashion-pick="${o.gearId}">${o.equipped ? 'ĐANG MẶC · CHUYỂN' : 'CHỌN HÌNH'}</button>
            </div>`;
          })
          .join('')
      : `<div class="fas-empty">Chưa có cải trang nào. Săn Boss hoặc xem Chợ để kiếm Cải trang Chiến Thần!</div>`;

    const left = `
      <div class="inv-pro-left">
        <div class="inv-stage-center fas-stage">
          <div class="inv-rot-bar">
            <button class="inv-rot-btn" id="inv-rot-left" title="Xoay trái">◀</button>
            <button class="inv-rot-btn" id="inv-rot-right" title="Xoay phải">▶</button>
          </div>
          <div class="inv-spotlight">
            <canvas id="char-preview-canvas" width="144" height="176"></canvas>
            <div class="inv-pedestal"></div>
          </div>
        </div>

        <div class="inv-cp-card">
          <div>
            <div class="inv-cp-lbl">SỨC CHIẾN ĐẤU</div>
            <div class="inv-cp-sub">Chỉ số máy dò</div>
          </div>
          <div class="inv-cp-val">${fmt(this.state.scouterPower)}</div>
        </div>

        <div class="inv-stat-pair">
          <div class="inv-stat-box"><span>HP TỐI ĐA</span><b>${fmt(this.state.maxHp)}</b></div>
          <div class="inv-stat-box"><span>KI TỐI ĐA</span><b>${fmt(this.state.maxKi)}</b></div>
        </div>

        <div class="inv-tier-wrap" title="${buildPowerTierTooltip(this.state.power).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">
          <div class="inv-tier-top">
            <span>SỨC MẠNH · BẬC ${getPowerTierInfo(this.state.power).current.tier} · <b style="color:${getPowerTierInfo(this.state.power).current.color}">${getPowerTierInfo(this.state.power).current.name.toUpperCase()}</b></span>
            <b>${fmtCompact(this.state.power)} / ${getPowerTierInfo(this.state.power).isMax ? 'MAX' : fmtCompact(getPowerTierInfo(this.state.power).next!.minPower)}</b>
          </div>
          <div class="inv-tier-bar"><div class="inv-tier-fill" style="width:${getPowerTierInfo(this.state.power).isMax ? 100 : getPowerTierInfo(this.state.power).pct}%;${getPowerTierInfo(this.state.power).isMax ? 'background:linear-gradient(90deg,#f59e0b,#fde047)' : ''}"></div></div>
        </div>
      </div>`;

    const right = `
      <div class="inv-pro-right fas-panel">
        <div class="fas-sec-title">ĐANG MẶC</div>
        ${card1}
        ${card2}

        <button class="fas-toggle ${this.state.showFashion ? 'on' : 'off'}" id="btn-toggle-fashion" title="Bật/tắt hiển thị ngoại hình thời trang">
          <span class="fas-toggle-lbl"><span class="fas-toggle-ico">👗</span> Hiện thời trang</span>
          <span class="fas-toggle-state">${this.state.showFashion ? 'BẬT' : 'TẮT'}</span>
        </button>

        <div class="fas-list-head">
          <span>CẢI TRANG CÓ HÌNH</span>
          <b>${owned.length} món</b>
        </div>
        <div class="fas-list">${rows}</div>

        <div class="fas-note">Thời trang chỉ đổi hình, không cộng chỉ số. Mọi người thấy hình thời trang; tắt công tắc thì thấy hình cải trang.</div>
      </div>`;

    return `<div class="inv-pro-grid fashion-grid">${left}${right}</div>`;
  }

  // =====================================================================================
  // TAB ĐỆ TỬ (disciple): Paperdoll 9 ô lục giác + 3 sub-tab (Chỉ số · Đồ · Dự bị)
  // =====================================================================================
  private buildDiscipleTab(): string {
    const fmtCompact = (n: number) => {
      if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2).replace('.', ',')} tỉ`;
      if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2).replace('.', ',')} tr`;
      if (n >= 10_000) return `${(n / 1_000).toFixed(1)}k`;
      return fmt(n);
    };
    const fmtPower = (n: number) => {
      if (n >= 1_000_000_000) {
        const v = n / 1_000_000_000;
        return `${(Math.round(v * 10) / 10).toString().replace('.', ',')} tỷ`;
      }
      if (n >= 1_000_000) return `${Math.round(n / 1_000_000)} triệu`;
      return fmt(n);
    };
    const escAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    const active = this.world.getActiveDisciple() || this.state.disciples[0];
    if (!active) return `<div class="disc-sub-card">Chưa có đệ tử. Hãy mở Trứng Đệ Tử trong tab Dự bị!</div>`;
    const rarityMeta: Record<string, { label: string; color: string; border: string }> = {
      common: { label: 'THƯỜNG', color: '#cbd5e1', border: 'rgba(148,163,184,0.6)' },
      uncommon: { label: 'KHÁ', color: '#4ade80', border: 'rgba(74,222,128,0.7)' },
      rare: { label: 'HIẾM', color: '#38bdf8', border: 'rgba(56,189,248,0.75)' },
      epic: { label: 'SỬ THI', color: '#c084fc', border: 'rgba(192,132,252,0.85)' },
      legend: { label: 'THẦN THOẠI', color: '#fde047', border: 'rgba(250,204,21,0.9)' },
    };
    const rMeta = rarityMeta[active.rarity] || rarityMeta.common;
    const subTabs: { id: DiscipleSubTab; label: string; ico: string }[] = [
      { id: 'stats', label: 'Chỉ số', ico: '📊' },
      { id: 'gear', label: 'Đồ', ico: '🛡️' },
      { id: 'reserve', label: 'Dự bị', ico: '🎒' },
    ];
    if (!subTabs.some((t) => t.id === this.state.discipleTab)) this.state.discipleTab = 'stats';

    const dPow = Math.max(0, this.state.disciplePower);
    const dStats = this.world.computeDiscipleStats(active);
    const spriteKey = active.sprite || 'earth';
    const portraitSrc = active.portrait || getDisciplePortraitSrc(spriteKey);
    const alloc = active.trainAlloc || { hp: 0, ki: 0, atk: 0 };
    const profile = this.world.getDiscipleProfile(active);
    const scrollCnt = this.state.bag.find((b) => b.id === 'disciple_skill_scroll')?.count ?? 0;
    const fused = this.state.fused;

    // ----- Cột trái: Paperdoll Đệ tử -----
    const leftSlot = (ico: string, label: string, slot: EquipSlot) => {
      const it = active.equipped?.[slot];
      const icoHtml = it ? gearIconHtml(getGearIconId(it.gearId || '') || null, it.icon || ico, 26) : `<span class="inv-hex-ico dim">${ico}</span>`;
      return `<div class="inv-hex-wrap disc-hex" aria-label="${label}" title="${escAttr(it ? `${it.name} (${it.desc})` : label)}">
        <div class="inv-hex-outer ${it ? 'filled' : 'empty'}">
          <div class="inv-hex-inner">${icoHtml}</div>
        </div>
        <span class="disc-hex-lbl">${label}</span>
      </div>`;
    };
    const dTier = getDisciplePowerTierInfo(dPow);
    const dGoal = dTier.next ? dTier.next.minPower : dTier.current.minPower;
    const dPct = dTier.isMax ? 100 : dTier.pct;
    const dTierTip = `Bậc ${dTier.current.tier} · ${dTier.current.name} (mốc ${dTier.current.minPower.toLocaleString('vi-VN')})${dTier.next ? `\nKế tiếp: Bậc ${dTier.next.tier} · ${dTier.next.name} tại ${dTier.next.minPower.toLocaleString('vi-VN')} Sức mạnh (+${dTier.next.trainPointsBonus} Điểm Huấn Luyện)` : '\nĐã đạt bậc tối đa của đệ tử'}`;

    const left = `
      <div class="inv-pro-left disc-left">
        <div class="disc-head">
          <div class="disc-head-row">
            <img class="portrait-thumb" src="${portraitSrc}" alt="${active.name}" />
            <span class="disc-head-name">${active.name.toUpperCase()}</span>
            <span class="disc-rarity-badge" style="color:${rMeta.color};border-color:${rMeta.border};background:${rMeta.border.replace(/[\d.]+\)$/, '0.14)')}">${rMeta.label}</span>
          </div>
          <div class="disc-head-sub">${active.race} · ${active.role} · ${active.unlocked ? 'Đã chiêu mộ' : 'Chưa chiêu mộ'}</div>
          <div class="disc-head-profile" title="${escAttr(profile.fusionBonusDesc)}">
            <span class="disc-role-tag">${profile.roleTag}</span>
            <span class="disc-fusion-desc">⚡ ${profile.fusionBonusDesc}</span>
          </div>
        </div>

        <div class="inv-paperdoll disc-paperdoll">
          <div class="inv-hex-col">
            ${leftSlot('🎓', 'Mũ', 'radar')}
            ${leftSlot('🦺', 'Áo', 'armor')}
            ${leftSlot('👖', 'Quần', 'pants')}
            ${leftSlot('🥾', 'Giày', 'boots')}
          </div>
          <div class="inv-stage-center">
            <div class="inv-rot-bar">
              <button class="inv-rot-btn" id="inv-rot-left" title="Xoay trái">◀</button>
              <button class="inv-rot-btn" id="inv-rot-right" title="Xoay phải">▶</button>
            </div>
            <div class="inv-spotlight">
              <canvas id="disciple-preview-canvas" width="144" height="176"></canvas>
              <div class="inv-pedestal"></div>
            </div>
          </div>
          <div class="inv-hex-col">
            ${leftSlot('⚔️', 'Vũ khí', 'aura')}
            ${leftSlot('🧤', 'Găng', 'gloves')}
            ${leftSlot('📿', 'Bùa', 'potara')}
            ${leftSlot('🎒', 'Cánh', 'wing')}
          </div>
        </div>
        <div class="disc-hex-bottom">${leftSlot('🧥', 'Cải trang', 'fashion')}</div>

        <div class="inv-cp-card disc-cp">
          <div>
            <div class="inv-cp-lbl">LỰC CHIẾN</div>
            <div class="inv-cp-sub">Của đệ tử ${active.name}</div>
          </div>
          <div class="inv-cp-val">${fmt(this.state.discipleCombatPower)}</div>
        </div>

        <div class="inv-stat-pair">
          <div class="inv-stat-box"><span>HP</span><b>${fmt(this.state.discipleHp)} / ${fmt(this.state.discipleMaxHp)}</b></div>
          <div class="inv-stat-box"><span>KI</span><b>${fmt(this.state.discipleKi)} / ${fmt(this.state.discipleMaxKi)}</b></div>
        </div>
        <div class="inv-stat-pair">
          <div class="inv-stat-box"><span>THỂ LỰC</span><b style="color:${(this.state.discipleStamina / Math.max(1, this.state.discipleMaxStamina)) < 0.15 ? '#f87171' : '#4ade80'}">${fmt(this.state.discipleStamina)} / ${fmt(this.state.discipleMaxStamina)}</b></div>
          <div class="inv-stat-box"><span>SỨC MẠNH</span><b>${fmtCompact(dPow)}</b></div>
        </div>

        <div class="inv-tier-wrap" title="${escAttr(dTierTip)}">
          <div class="inv-tier-top">
            <span>SỨC MẠNH · BẬC ${dTier.current.tier} · <b style="color:${dTier.current.color}">${dTier.current.name.toUpperCase()}</b></span>
            <b>${fmtCompact(dPow)} / ${dTier.isMax ? 'MAX' : fmtCompact(dGoal)}</b>
          </div>
          <div class="inv-tier-bar"><div class="inv-tier-fill disc-tier-fill" style="width:${dPct}%"></div></div>
        </div>
      </div>`;

    // ----- Cột phải: 3 sub-tab -----
    let right = '';
    const modeInfo: [DiscipleMode, string, string, string][] = [
      ['follow', 'Đi theo', '🚶', 'Đệ tử bám sát ngay sau lưng và yểm trợ khi bị tấn công.'],
      ['protect', 'Bảo vệ', '🛡️', 'Đệ tử ưu tiên chặn đòn, bảo vệ chủ nhân trong giao tranh.'],
      ['attack', 'Tấn công', '⚔️', 'Đệ tử chủ động lao vào tấn công mục tiêu gần nhất.'],
      ['home', 'Về nhà', '🏠', 'Đệ tử về đứng canh nhà, không tham gia giao tranh.'],
    ];
    const curMode = modeInfo.find(([m]) => m === this.state.discipleMode) || modeInfo[0];

    if (this.state.discipleTab === 'stats') {
      const dodgePct = dStats.dodgePct;
      const fusionTitleOf = getFusionTitle(active);
      const fusionSub = fused ? 'Đang hợp thể' : this.world.canFuse() ? 'Sẵn sàng · cộng chỉ số đệ vào sư phụ theo tộc.' : 'Chưa đủ điều kiện · xem bảng mở khóa bên dưới.';

      // 4 Ô chiêu thức
      const skillCards = [0, 1, 2, 3]
        .map((i) => {
          const sk = active.skills?.[i] ?? null;
          const unlockAt = DISCIPLE_SKILL_UNLOCK_POWERS[i];
          const kindLabel = DISCIPLE_SKILL_SLOT_LABELS[i];
          if (sk) {
            return `<div class="disc-skill-card disc-slot-card ${i === 0 ? 'active' : ''}">
              <div class="disc-skill-head">
                <b>Ô chiêu ${i + 1} · ${sk.name} (${sk.planet})</b>
                <span class="disc-skill-meta">${sk.kiCost} Ki · hồi ${sk.cooldown} giây</span>
              </div>
              <div class="disc-skill-desc">${sk.desc}</div>
              <div class="disc-skill-next">${kindLabel}${i === 0 ? ' · Mở sẵn khi nở' : ` · Mốc ${fmtPower(unlockAt)} Sức mạnh`}</div>
              <div class="disc-skill-actions">
                <button class="disc-reroll-btn" data-disc-reroll="${i}" title="Tốn 1 Sách Đổi Chiêu Đệ để roll lại chiêu cùng pool 4 hành tinh">🎲 Đổi chiêu</button>
                <span class="disc-scroll-cnt">📜 ${scrollCnt}</span>
              </div>
            </div>`;
          }
          const pct = unlockAt > 0 ? Math.min(100, Math.round((dPow / unlockAt) * 100)) : 0;
          return `<div class="disc-skill-card disc-slot-locked">
            <div class="disc-skill-head">
              <b>🔒 Ô chiêu ${i + 1} · Chưa mở khóa</b>
              <span class="disc-skill-meta">${kindLabel}</span>
            </div>
            <div class="disc-skill-next">Đạt ${fmtPower(unlockAt)} Sức mạnh để mở ngẫu nhiên 1 chiêu của 4 hành tinh</div>
            <div class="disc-slot-prog"><div class="disc-slot-prog-fill" style="width:${pct}%"></div></div>
            <div class="disc-slot-prog-txt">Tiến độ: ${fmtCompact(dPow)} / ${fmtCompact(unlockAt)} (${pct}%)</div>
          </div>`;
        })
        .join('');

      // 3 dòng cộng Điểm Huấn Luyện
      const trainRows: { key: 'hp' | 'ki' | 'atk'; name: string; sub: string; ico: string; theme: string }[] = [
        { key: 'hp', name: 'Sinh lực', sub: `HP tối đa (+${DISCIPLE_TRAIN_HP_PER_POINT} HP/điểm)`, ico: '☀', theme: 'hp' },
        { key: 'ki', name: 'Nội lực', sub: `Ki tối đa (+${DISCIPLE_TRAIN_KI_PER_POINT} KI/điểm)`, ico: '◎', theme: 'mp' },
        { key: 'atk', name: 'Sức đánh', sub: `Công và Công Ki (+${DISCIPLE_TRAIN_ATK_PCT_PER_POINT}%/điểm)`, ico: '👊', theme: 'str' },
      ];
      const trainHtml = trainRows
        .map((r) => {
          const dis = this.state.discipleTrainPoints <= 0 ? 'disabled' : '';
          return `<div class="st-row disc-train-row">
            <div class="st-hex st-hex-${r.theme}">${r.ico}</div>
            <div class="st-info">
              <div class="st-name">${r.name}</div>
              <div class="st-sub">${r.sub}</div>
            </div>
            <div class="st-val disc-alloc-val">+${alloc[r.key]}</div>
            <button class="st-plus-btn disc-add-btn" data-disc-train="${r.key}" data-amt="1" ${dis} title="Cộng +1 ${r.name}">+1</button>
            <button class="st-plus-btn disc-add-btn" data-disc-train="${r.key}" data-amt="5" ${dis} title="Cộng +5 ${r.name}">+5</button>
          </div>`;
        })
        .join('');

      // Bảng điều kiện mở khóa Hợp thể & Biến hình
      const okRow = (ok: boolean, label: string, value: string) =>
        `<div class="disc-cond-row ${ok ? 'ok' : 'no'}"><span>${ok ? '✓' : '✗'} ${label}</span><b>${value}</b></div>`;
      const pOk = this.state.scouterPower >= FUSION_REQ_PLAYER_POWER;
      const dOk = this.state.disciplePower >= FUSION_REQ_DISCIPLE_POWER;
      const fusionOpen = pOk && dOk;
      const fusedPow = this.state.scouterPower + this.state.disciplePower;
      const fusedOk = fusedPow >= FUSION_REQ_FUSED_POWER;
      const tInfo = RACE_TRANSFORM_INFO[this.state.race];
      const transformOk = isRaceTransformUnlocked(this.state.race, this.state.scouterPower);
      const formOpen = fusedOk && transformOk;

      right = `
        <div class="disc-stat-row">
          <div class="disc-stat-card atk"><span class="disc-stat-hex">⚔</span><div><small>CÔNG</small><b>${fmt(dStats.atk)}</b></div></div>
          <div class="disc-stat-card kiatk"><span class="disc-stat-hex">✦</span><div><small>CÔNG KI</small><b>${fmt(dStats.kiAtk)}</b></div></div>
          <div class="disc-stat-card def"><span class="disc-stat-hex">🛡</span><div><small>THỦ</small><b>${fmt(dStats.def)}</b></div></div>
          <div class="disc-stat-card dodge"><span class="disc-stat-hex">💨</span><div><small>NÉ</small><b>${dodgePct}%</b></div></div>
        </div>

        <div class="disc-sec-title">KỸ NĂNG ĐỆ TỬ · 4 Ô CHIÊU</div>
        <div class="disc-slot-list">${skillCards}</div>
        <div class="disc-skill-card passive">
          <div class="disc-skill-head">
            <b>Nội tại · ${active.passiveName}</b>
            <span class="disc-skill-meta on">Đang có hiệu lực</span>
          </div>
          <div class="disc-skill-desc">Nội tại bị động luôn kích hoạt cùng đệ tử: hỗ trợ ${active.role.toLowerCase()} và tăng hiệu quả chiến đấu.</div>
          <div class="disc-skill-next">Tự động nâng cấp theo phẩm chất đệ tử (${rMeta.label}).</div>
        </div>

        <div class="disc-sec-title">CHẾ ĐỘ AI CỦA ĐỆ TỬ</div>
        <div class="disc-mode-row">
          ${modeInfo
            .map(
              ([m, l, ico]) => `<button class="disc-mode-btn ${this.state.discipleMode === m ? 'active' : ''}" data-dmode="${m}"><span>${ico}</span>${l}</button>`
            )
            .join('')}
        </div>
        <div class="disc-mode-desc">${curMode[2]}</div>

        <div class="disc-train-bar">
          <div class="disc-train-num">${this.state.discipleTrainPoints}</div>
          <div class="disc-train-meta">
            <div class="disc-train-title">ĐIỂM HUẤN LUYỆN</div>
            <div class="disc-train-sub">Tăng theo Sức mạnh đệ · Mảnh đệ tử còn giữ: ${this.state.discipleShardsHeld}</div>
          </div>
          <button class="disc-train-reset" id="btn-reset-disc-train">Đặt lại - 11.300 Z</button>
        </div>
        <div class="st-rows disc-train-rows">${trainHtml}</div>

        <div class="disc-fusion-box ${fused ? 'on' : ''}">
          <div class="disc-fusion-left">
            <span class="disc-fusion-bolt">⚡</span>
            <div class="disc-fusion-txt">
              <div class="disc-fusion-title">${fusionTitleOf}</div>
              <div class="disc-fusion-sub">${fusionSub}</div>
              <div class="disc-fusion-perk">${profile.fusionBonusDesc}</div>
            </div>
          </div>
          <button class="btn-gold disc-fusion-btn" id="btn-fuse">${fused ? 'Tách thể' : 'Hợp thể'}</button>
        </div>

        <div class="disc-cond-box">
          <div class="disc-cond-group">
            <div class="disc-cond-head ${fusionOpen ? 'ok' : 'no'}">HỢP THỂ: ${fusionOpen ? 'ĐÃ MỞ' : 'CHƯA MỞ'}</div>
            ${okRow(pOk, 'Lực chiến nhân vật', `${fmt(this.state.scouterPower)} / ${fmt(FUSION_REQ_PLAYER_POWER)}`)}
            ${okRow(dOk, 'Lực chiến đệ tử', `${fmt(this.state.disciplePower)} / ${fmt(FUSION_REQ_DISCIPLE_POWER)}`)}
          </div>
          <div class="disc-cond-group">
            <div class="disc-cond-head ${formOpen ? 'ok' : 'no'}">BIẾN HÌNH KHI HỢP THỂ: ${formOpen ? 'ĐÃ MỞ' : 'CHƯA MỞ'}</div>
            ${okRow(fusedOk, 'Lực chiến khi hợp thể', `${fmt(fusedPow)} / ${fmt(FUSION_REQ_FUSED_POWER)}`)}
            ${okRow(transformOk, `Đã mở biến hình tộc`, transformOk ? `Đã mở ${tInfo.name}` : `Chưa mở ${tInfo.name}`)}
          </div>
        </div>`;
    } else if (this.state.discipleTab === 'gear') {
      const equippedCount = DISCIPLE_GEAR_SLOTS.filter((g) => active.equipped?.[g.slot]).length;
      const gearSlotsHtml = DISCIPLE_GEAR_SLOTS.map((g) => {
        const it = active.equipped?.[g.slot];
        return `<button class="disc-gear-slot ${it ? `filled rarity-${it.rarity}` : 'empty'}" data-disc-unequip="${g.slot}" title="${escAttr(it ? `Bấm để tháo ${it.name}` : `Ô ${g.label} trống`)}">
          <span class="disc-gear-ico">${it ? gearIconHtml(getGearIconId(it.gearId || '') || null, it.icon || '🛡', 30) : g.ico}</span>
          <span class="disc-gear-lbl">${g.label}</span>
        </button>`;
      }).join('');
      const gearList = this.state.bag
        .map((b, idx) => ({ b, idx }))
        .filter(({ b }) => b.category === 'gear' || Boolean(getGearIdFromBagItem(b) || b.gearId));
      const gearListHtml = gearList.length
        ? gearList
            .map(({ b, idx }) => {
              const gid = getGearIdFromBagItem(b) || b.gearId || null;
              const entry = gid ? getGearCatalogById(gid) : undefined;
              const slot = entry?.slot as EquipSlot | undefined;
              const usable = slot && DISCIPLE_GEAR_SLOTS.some((g) => g.slot === slot);
              return `<button class="disc-bag-gear ${usable ? '' : 'disabled'}" data-disc-equip="${idx}" ${usable ? '' : 'disabled'} title="${escAttr(b.desc)}">
                ${gearIconHtml(getGearIconId(gid || '') || null, b.icon || '🛡', 26)}
                <span class="disc-bag-gear-name" style="color:${(GEAR_RARITY_META[b.rarity] || GEAR_RARITY_META.common).color}">${b.name}</span>
                <span class="disc-bag-gear-slot">${slot ? (DISCIPLE_GEAR_SLOTS.find((g) => g.slot === slot)?.label ?? 'Không dùng') : 'Không dùng'}</span>
              </button>`;
            })
            .join('')
        : `<div class="disc-sub-desc">Túi sư phụ không có trang bị nào để mặc cho đệ tử.</div>`;
      right = `<div class="disc-sub-card">
          <div class="disc-sub-title">TRANG BỊ ĐỆ TỬ · ${equippedCount} / ${DISCIPLE_GEAR_SLOTS.length} Ô</div>
          <div class="disc-sub-desc">Mặc trang bị từ túi sư phụ cho <b style="color:#fde047">${active.name}</b> — toàn bộ chỉ số HP / KI / Công / Thủ / Lực chiến sẽ cộng vào đệ tử. Bấm ô đã mặc để tháo trả về túi.${fused ? ' <b style="color:#f87171">Đang hợp thể: không thể đổi đồ!</b>' : ''}</div>
        </div>
        <div class="disc-gear-grid">${gearSlotsHtml}</div>
        <div class="disc-sec-title">TRANG BỊ TRONG TÚI SƯ PHỤ (${gearList.length})</div>
        <div class="disc-bag-gear-list">${gearListHtml}</div>`;
    } else {
      const unlockedList = this.state.disciples.filter((d) => d.unlocked);
      const eggNormalCnt = this.state.bag.find((b) => b.id === 'egg_normal')?.count ?? 0;
      const eggMythicCnt = this.state.bag.find((b) => b.id === 'egg_mythic')?.count ?? 0;
      const shardCnt = this.state.bag.find((b) => b.id === 'mythic_egg_shard')?.count ?? 0;
      const resCards = unlockedList
        .map((d) => {
          const rm = rarityMeta[d.rarity] || rarityMeta.common;
          const pSrc = d.portrait || getDisciplePortraitSrc(d.sprite || 'earth');
          const isActive = d.id === active.id;
          return `<div class="disc-res-card ${isActive ? 'active' : ''}">
            <img class="disc-res-portrait" src="${pSrc}" alt="${d.name}" />
            <div class="disc-res-info">
              <b style="color:${d.color}">${d.name}</b>
              <small>${d.race} · ${d.role} · <span style="color:${rm.color};font-weight:900">${rm.label}</span></small>
              <small>⚡ Sức mạnh: <b style="color:#fde047">${fmt(isActive ? this.state.disciplePower : d.power ?? 0)}</b> · Thể lực ${fmt(d.maxStamina ?? 100)}</small>
            </div>
            ${isActive ? `<span class="disc-res-active">ĐANG RA TRẬN</span>` : `<button class="btn-gold disc-res-btn" data-disc-switch="${d.id}">Đổi ra trận</button>`}
          </div>`;
        })
        .join('');
      right = `<div class="disc-sub-card">
          <div class="disc-sub-title">ĐỆ DỰ BỊ · ${unlockedList.length}</div>
          <div class="disc-sub-desc">Mỗi đệ giữ Sức mạnh, 4 ô chiêu và bộ đồ riêng. Đang ra trận: <b style="color:#fde047">${active.name}</b>.</div>
        </div>
        <div class="disc-res-list">${resCards}</div>
        <div class="disc-sub-card disc-egg-card">
          <div class="disc-sub-title">TRỨNG ĐỆ TỬ &amp; VẬT PHẨM</div>
          <div class="disc-egg-row">
            <button class="disc-egg-btn" data-disc-hatch="egg_normal" ${eggNormalCnt <= 0 ? 'disabled' : ''}>🥚 Nở Trứng Đệ Tử Thường (${eggNormalCnt})</button>
            <button class="btn-gold disc-egg-buy" data-disc-buy="egg_normal">Mua 250.000 Z</button>
          </div>
          <div class="disc-egg-hint">Ngẫu nhiên 1 trong 4 hành tinh: Đệ tử Xayda · Namek · Trái Đất · Frieza (Hiếm / Sử thi).</div>
          <div class="disc-egg-row">
            <button class="disc-egg-btn mythic" data-disc-hatch="egg_mythic" ${eggMythicCnt <= 0 ? 'disabled' : ''}>🌟 Nở Trứng Đệ Tử Xịn (${eggMythicCnt})</button>
            <button class="btn-gold disc-egg-buy" data-disc-buy="egg_mythic">Mua 150 💎</button>
          </div>
          <div class="disc-egg-hint">Ngẫu nhiên 1 trong 3 Đệ tử Thần Thoại: Mabư Jin · Broly · Super Buu.</div>
          <div class="disc-egg-row">
            <button class="disc-egg-btn craft" data-disc-craft-mythic ${shardCnt < 10 ? 'disabled' : ''}>🔮 Ghép 10 Mảnh Trứng Thần Thoại → Trứng Xịn (${shardCnt}/10)</button>
          </div>
          <div class="disc-egg-row">
            <button class="disc-egg-btn" data-disc-buy="disciple_skill_scroll">📜 Mua Sách Đổi Chiêu Đệ (60.000 Z) · đang có ${scrollCnt}</button>
          </div>
        </div>`;
    }

    const subTabsHtml = `<div class="disc-tabs disc-tabs-3">${subTabs
      .map(
        (t) => `<button class="disc-tab ${this.state.discipleTab === t.id ? 'active' : ''}" data-dtab="${t.id}" data-disc-tab="${t.id}">
          <span class="disc-tab-ico">${t.ico}</span>
          <span class="disc-tab-lbl">${t.label}</span>
        </button>`
      )
      .join('')}</div>`;

    return `<div class="inv-pro-grid disciple-grid">${left}<div class="inv-pro-right disc-panel">${subTabsHtml}${right}</div></div>`;
  }

  private buildSkillsPanel(): string {
    const cats: [SkillCategory, string][] = [
      ['support', 'HỖ TRỢ'],
      ['ki', 'ĐẠN KI'],
      ['melee', 'CẬN CHIẾN'],
      ['transform', 'BIẾN HÌNH'],
      ['books', 'SÁCH'],
    ];
    const list = this.state.skills.filter((s) => s.category === this.state.skillTab);
    return `
      <div class="panel-box">
        ${this.headerHtml('CHIÊU THỨC & BIẾN HÌNH')}
        <div class="tab-bar">
          ${cats.map(([id, l]) => `<button class="tab-btn ${this.state.skillTab === id ? 'active' : ''}" data-stab="${id}">${l}</button>`).join('')}
        </div>
        <div class="panel-body">
          <div class="album-grid">
            ${list
              .map(
                (s) => `<div class="card ${s.unlocked ? 'rarity-rare' : 'rarity-common'}">
                  <div style="display:flex;justify-content:space-between;align-items:center">
                    <strong style="color:${s.color};display:inline-flex;align-items:center;gap:6px">${skillIcon(s.id, s.icon, 24)} <span>${s.name}</span></strong>
                    <span class="pips">${'●'.repeat(s.mastery)}${'○'.repeat(s.maxMastery - s.mastery)}</span>
                  </div>
                  <div style="font-size:11.5px;color:#cbd5e1;margin:6px 0">${s.desc}</div>
                  <div style="font-size:10.5px;color:#94a3b8">Ki: ${s.kiCost} · Hồi: ${s.cooldown}s</div>
                  ${
                    s.unlocked
                      ? `<button class="btn-gold" style="margin-top:8px" data-cast="${s.id}">Dùng thử ngay</button>`
                      : s.bookPriceZeni
                      ? `<button class="btn-ghost" style="margin-top:8px" data-buy-skill="${s.id}">Mua sách: ${fmt(s.bookPriceZeni)} Z</button>`
                      : `<div style="margin-top:8px;font-size:11px;color:#fca5a5">🔒 ${s.unlockReq}</div>`
                  }
                </div>`
              )
              .join('')}
          </div>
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
    const activeStory =
      mainQuests.find((q) => q.unlocked !== false && !q.claimed) ||
      mainQuests[mainQuests.length - 1];

    const renderRewardChips = (q: (typeof this.state.quests)[number]) => {
      const chips: string[] = [];
      if (q.rewardZeni) chips.push(`<span>${uiIcon('zeni', 14)} +${fmt(q.rewardZeni)} Zeni</span>`);
      if (q.rewardPower) chips.push(`<span>${uiIcon('power', 14)} +${fmt(q.rewardPower)} SM</span>`);
      if (q.rewardDiamonds) chips.push(`<span>${uiIcon('diamond', 14)} +${q.rewardDiamonds} KC</span>`);
      if (q.rewardItems) {
        for (const it of q.rewardItems) {
          chips.push(`<span>${itemIcon(it.id, it.icon, 14)} ${it.name} x${it.count}</span>`);
        }
      }
      if (q.rewardTitle) chips.push(`<span style="color:#c084fc">🏅 ${q.rewardTitle}</span>`);
      return chips.join('');
    };

    const storyHero = activeStory
      ? `<div class="story-hero-card">
          <div class="story-hero-top">
            <span class="story-chap-badge">CỐT TRUYỆN · CHƯƠNG ${activeStory.chapter}</span>
            <span class="story-npc-tag">★ ${activeStory.npcName || 'Quy Lão Kame'} · ${activeStory.zone}</span>
          </div>
          <div class="story-hero-title">${activeStory.title}</div>
          ${activeStory.storyIntro ? `<div class="story-quote">"${activeStory.storyIntro}"</div>` : ''}
          <div class="story-obj-row">
            <span>🎯 ${activeStory.objective}</span>
            <strong style="color:${activeStory.done ? '#4ade80' : '#fde047'}">${activeStory.progress} / ${activeStory.target}</strong>
          </div>
          <div class="story-prog-bar"><div class="story-prog-fill" style="width:${Math.min(100, Math.round((activeStory.progress / Math.max(1, activeStory.target)) * 100))}%"></div></div>
          <div class="story-rewards-row">${renderRewardChips(activeStory)}</div>
          ${
            activeStory.done && !activeStory.claimed
              ? `<button class="btn-gold story-claim-big" data-claim-quest="${activeStory.id}">🎁 TRẢ NHIỆM VỤ & NHẬN THƯỞNG</button>`
              : activeStory.claimed
              ? `<div style="color:#4ade80;font-weight:800;font-size:12px">✅ Bạn đã hoàn thành toàn bộ mạch cốt truyện hiện tại!</div>`
              : ''
          }
        </div>`
      : '';

    const renderRow = (q: (typeof this.state.quests)[number]) => {
      const locked = q.unlocked === false;
      return `<div class="card quest-row ${q.done && !q.claimed ? 'rarity-uncommon' : ''} ${locked ? 'quest-locked' : ''}">
        <div style="flex:1;min-width:220px">
          <div style="font-weight:800;color:${locked ? '#64748b' : q.type === 'main' ? '#fde047' : '#38bdf8'}">
            ${locked ? '🔒 ' : q.claimed ? '✅ ' : q.done ? '🎁 ' : ''}[Chương ${q.chapter}] ${q.title}
          </div>
          <div style="font-size:12px;color:${locked ? '#64748b' : '#cbd5e1'};margin-top:2px">${locked ? 'Hoàn thành chương trước để mở khóa.' : q.objective}</div>
          ${!locked ? `<div class="story-rewards-row" style="margin-top:5px">${renderRewardChips(q)}</div>` : ''}
        </div>
        <div style="text-align:right;display:flex;flex-direction:column;align-items:flex-end;gap:4px">
          <div style="font-weight:900;color:${q.claimed ? '#94a3b8' : q.done ? '#4ade80' : '#fde047'}">${q.progress} / ${q.target}</div>
          ${
            q.claimed
              ? '<span style="font-size:11px;color:#94a3b8;font-weight:700">Đã nhận ✓</span>'
              : q.done && !locked
              ? `<button class="btn-gold" style="padding:4px 10px;font-size:11px" data-claim-quest="${q.id}">🎁 Nhận thưởng</button>`
              : locked
              ? '<span style="font-size:10.5px;color:#64748b">Chưa mở</span>'
              : '<span style="font-size:10.5px;color:#94a3b8">Đang thực hiện</span>'
          }
        </div>
      </div>`;
    };

    return `
      <div class="panel-box ${this.state.settings.largePanels ? 'large' : ''}">
        ${this.headerHtml('NHẬT KÝ CỐT TRUYỆN & NHIỆM VỤ', `<div style="font-size:11px;color:#94a3b8">Hoàn thành mục tiêu và bấm Nhận thưởng (hoặc gặp Quy Lão Kame) để mở chương tiếp theo</div>`)}
        <div class="panel-body" style="display:flex;flex-direction:column;gap:10px">
          ${this.questBannerMsg ? `<div class="econ-banner">${this.questBannerMsg}</div>` : ''}
          ${storyHero}
          <div style="font-size:11px;font-weight:900;letter-spacing:0.8px;color:#fde047;margin-top:2px">LỘ TRÌNH CỐT TRUYỆN CHÍNH</div>
          <div style="display:flex;flex-direction:column;gap:6px">${mainQuests.map(renderRow).join('')}</div>
          ${otherQuests.length ? `<div style="font-size:11px;font-weight:900;letter-spacing:0.8px;color:#38bdf8;margin-top:4px">NHIỆM VỤ PHỤ & HỢP ĐỒNG</div><div style="display:flex;flex-direction:column;gap:6px">${otherQuests.map(renderRow).join('')}</div>` : ''}
        </div>
      </div>
    `;
  }

  private buildWorldMapPanel(): string {
    const curPlanet = getPlanetForZoneId(this.state.zoneId);
    const planet: PlanetId = this.worldMapPlanet || curPlanet;
    const pTab = PLANET_TABS[planet];
    const zoneList = getWaypointsForPlanet(planet);
    const sel = zoneList.find((w) => w.id === this.selectedWaypointId) || zoneList.find((w) => w.id === this.state.zoneId) || zoneList[0];
    const curWpNow = getWaypointById(this.state.zoneId);
    const hereLabel = curWpNow ? curWpNow.vietnameseName : this.state.zoneName;
    const edges = getPlanetRouteEdges(planet);
    const kindIcon = (k: ZoneKind[]) =>
      k.includes('boss_arena') ? '💀' : k.includes('dungeon') ? '🐉' : k.includes('warp_gate') ? '🌀' : k.includes('town') ? '🏘️' : k.includes('safe_hub') ? '🏯' : '🌿';
    const kindColor = (k: ZoneKind[]) =>
      k.includes('boss_arena') ? '#ef4444' : k.includes('dungeon') ? '#c084fc' : k.includes('warp_gate') ? '#38bdf8' : k.includes('town') ? '#4ade80' : '#fbbf24';
    const planetOrder: PlanetId[] = ['earth', 'namek', 'frieza_saiyan', 'divine'];
    const planetTabsHtml = planetOrder
      .map(
        (id) =>
          `<button class="wm-planet-tab ${id === planet ? 'active' : ''}" data-planet="${id}" style="--pt-color:${PLANET_TABS[id].themeColor}">
            <span>${planetLabel(id)}</span>
            ${id === curPlanet ? '<small class="wm-tab-here">● Đang ở</small>' : `<small>Bậc ${PLANET_TABS[id].minPowerTier}–${PLANET_TABS[id].maxPowerTier}</small>`}
          </button>`
      )
      .join('');

    // Tên rút gọn hiển thị trên ghim bản đồ (tên đầy đủ vẫn ở cột chi tiết bên phải)
    const MAP_SHORT_NAMES: Record<string, string> = {
      'Tháp Karin & Thần Điện Thượng Đế': 'Tháp Karin',
      'Đảo Kame (Nhà Quy Lão)': 'Đảo Kame',
      'Rừng Paozu & Nhà Goku': 'Rừng Paozu',
      'Sa Mạc Yamcha & Ốc Đảo': 'Sa Mạc Yamcha',
      'Võ Đài Thiên Hạ Đệ Nhất': 'Võ Đài Thiên Hạ',
    };
    const shortPinName = (n: string) => MAP_SHORT_NAMES[n] || n;

    // Chỉ vẽ đường nối + mũi tên nổi bật cho các tuyến xuất phát từ khu vực đang chọn;
    // các tuyến khác để cực mờ và không có mũi tên để tránh rối mắt.
    const svgLines = edges
      .map(({ from, to }) => {
        const isFromSel = from.id === sel.id || to.id === sel.id;
        if (!isFromSel) {
          return `<line x1="${from.mapX}" y1="${from.mapY}" x2="${to.mapX}" y2="${to.mapY}" class="wm-edge wm-edge-faint" />`;
        }
        const a = from.id === sel.id ? from : to;
        const b = from.id === sel.id ? to : from;
        return `<line x1="${a.mapX}" y1="${a.mapY}" x2="${b.mapX}" y2="${b.mapY}" class="wm-edge wm-edge-active" marker-end="url(#map-arrow)" />`;
      })
      .join('');

    const pinsHtml = zoneList
      .map((w) => {
        const isSel = w.id === sel.id;
        const isHere = w.id === this.state.zoneId;
        const boss = w.kind.includes('boss_arena');
        const col = kindColor(w.kind);
        const locked = this.state.power < w.minPower;
        return `<button class="wm-pin ${isSel ? 'sel' : ''} ${isHere ? 'here' : ''} ${locked ? 'locked' : ''} ${boss ? 'boss' : ''}" style="left:${w.mapX}%;top:${w.mapY}%;--pin-color:${col}" data-wp="${w.id}" data-planet="${planet}" title="${w.vietnameseName} · ${w.recommendedTier} · Lực chiến ${fmt(w.minPower)}+">
          <span class="wm-pin-dot">${kindIcon(w.kind)}</span>
          ${boss ? '<span class="wm-pin-blink"></span>' : ''}
          <span class="wm-pin-label">${shortPinName(w.vietnameseName)}<em class="wm-pin-tier">${w.recommendedTier}</em></span>
          ${isHere ? '<span class="wm-pin-here">📍 Bạn đang ở đây</span>' : ''}
        </button>`;
      })
      .join('');

    const selCost = getWaypointWarpCost(sel);
    const reqOk = this.state.power >= sel.minPower;
    const routes: SpaceRoute[] = getSpaceRoutesFrom(sel.id);
    const canPay = this.state.zeni >= selCost;
    const isHereSel = sel.id === this.state.zoneId;
    const zoneListHtml = zoneList
      .map(
        (w) =>
          `<button class="wm-zone-item ${w.id === sel.id ? 'sel' : ''} ${w.id === this.state.zoneId ? 'here' : ''}" data-wp="${w.id}" data-planet="${planet}" style="--pin-color:${kindColor(w.kind)}">
            <span class="wm-zone-ico">${kindIcon(w.kind)}</span>
            <span class="wm-zone-name">${w.vietnameseName}</span>
            <span class="wm-zone-tier">${w.recommendedTier}</span>
          </button>`
      )
      .join('');

    return `
      <div class="panel-box wm-panel">
        ${this.headerHtml('BẢN ĐỒ THẾ GIỚI 4 HÀNH TINH', `<div class="wm-sub">Bạn đang ở: <b style="color:#fde047">${hereLabel}</b> · ${PLANET_TABS[curPlanet].vietnameseName}</div>`)}
        <div class="panel-body wm-body">
          <div class="wm-planet-tabs">${planetTabsHtml}</div>
          <div class="worldmap-grid wm-grid">
            <div class="wm-map-col">
              <div class="wm-map-frame" style="--pt-color:${pTab.themeColor}">
                <div class="wm-map-inner">
                  <img class="wm-map-img" src="${pTab.bgImage}" alt="${pTab.vietnameseName}" draggable="false" />
                  <svg class="wm-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <defs>
                      <marker id="map-arrow" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="2.4" markerHeight="2.4" orient="auto-start-reverse" markerUnits="userSpaceOnUse">
                        <path d="M 0 0 L 10 5 L 0 10 z" fill="#fde047"></path>
                      </marker>
                    </defs>
                    ${svgLines}
                  </svg>
                  ${pinsHtml}
                </div>
              </div>
              <div class="wm-footer-bar">
                <div class="wm-footer-desc"><b style="color:${pTab.themeColor}">${pTab.vietnameseName}</b> · ${pTab.description}</div>
                <div class="wm-legend">
                  <span><i style="background:#4ade80"></i>Thành thị</span>
                  <span><i style="background:#ef4444"></i>Boss</span>
                  <span><i style="background:#c084fc"></i>Phó bản</span>
                  <span><i style="background:#38bdf8"></i>Cổng</span>
                  <span><i style="background:#fbbf24"></i>Hoang dã</span>
                </div>
              </div>
            </div>
            <div class="wm-info-col">
              <div class="wm-info-card" style="border-color:${pTab.themeColor}66">
                <div class="wm-info-head">
                  <span class="wm-info-icon" style="color:${kindColor(sel.kind)};border-color:${kindColor(sel.kind)}77">${kindIcon(sel.kind)}</span>
                  <div style="min-width:0">
                    <div class="wm-info-name">${sel.vietnameseName}</div>
                    <div class="wm-info-sub">${sel.name} · ${sel.region}</div>
                  </div>
                </div>
                <div class="wm-badges">
                  <span class="wm-badge" style="color:${pTab.themeColor};border-color:${pTab.themeColor}66">${planetLabel(sel.planet)}</span>
                  <span class="wm-badge gold">⚔ ${sel.recommendedTier}</span>
                  <span class="wm-badge ${reqOk ? 'ok' : 'no'}">${reqOk ? '✓ Đủ' : '✗ Thiếu'} Sức mạnh: ${fmt(this.state.power)} / ${fmt(sel.minPower)}</span>
                  ${sel.hasSpaceport ? '<span class="wm-badge warp">🚀 Có phi thuyền</span>' : ''}
                </div>
                <div class="wm-info-row"><label>Quái</label><div class="wm-chips">${sel.mobs.map((m) => `<span class="wm-chip mob">${m}</span>`).join('')}</div></div>
                <div class="wm-info-row"><label>Boss</label><div class="wm-chips">${sel.bosses.length ? sel.bosses.map((b) => `<span class="wm-chip boss">💀 ${b}</span>`).join('') : '<span class="wm-muted">Không có Boss</span>'}</div></div>
                <div class="wm-info-row"><label>Rơi đồ</label><div class="wm-chips">${sel.lootHighlights.map((l) => `<span class="wm-chip loot">${l}</span>`).join('')}</div></div>
                <div class="wm-info-row"><label>Kích thước</label><b>${sel.worldSize.width} × ${sel.worldSize.height}</b></div>
                <div class="wm-info-row"><label>Phí dịch chuyển</label><b style="color:#fde047">${fmt(selCost)} Z</b></div>
                <button class="btn-gold wm-teleport-btn" id="btn-teleport" ${canPay ? '' : 'disabled'}>${isHereSel ? '📍 Bạn đang ở khu vực này' : '🚀 Dịch chuyển / Bay tới ngay'} · ${fmt(selCost)} Z</button>
                ${routes.length ? `<div class="wm-routes"><div class="wm-routes-title">TUYẾN PHI THUYỀN / CỔNG KHÔNG GIAN</div>${routes.map((r) => `<div class="wm-route"><b>${r.description}</b><small>${fmt(r.cost)} Z · Yêu cầu Bậc ${r.requiredPowerTier}</small></div>`).join('')}</div>` : ''}
              </div>
              <div class="wm-zone-list">${zoneListHtml}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private buildRadarPanel(): string {
    const px = this.lastSnap?.playerX ?? 0;
    const pz = this.lastSnap?.playerZ ?? 18;
    const range = this.state.radarRange;
    const uncollected = this.state.dragonBalls.filter((b) => !b.collected);
    const nearest = uncollected.sort((a, b) => Math.hypot(a.x - px, a.z - pz) - Math.hypot(b.x - px, b.z - pz))[0];
    return `
      <div class="panel-box" style="width:min(520px,95vw)">
        ${this.headerHtml('RA ĐA NGỌC RỒNG')}
        <div class="panel-body radar-shell">
          <button class="radar-knob" id="radar-knob">Tầm ${range} ô · Bấm núm đổi tầm</button>
          <div class="radar-scope">
            ${uncollected
              .map((b) => {
                const dx = ((b.x - px) / range) * 110;
                const dy = ((b.z - pz) / range) * 110;
                const clampedX = Math.max(-105, Math.min(105, dx));
                const clampedY = Math.max(-105, Math.min(105, dy));
                return `<div class="radar-blip" style="left:${120 + clampedX}px;top:${120 + clampedY}px" title="${b.star} sao · ${b.zone}"></div>`;
              })
              .join('')}
            <div class="radar-player">▲</div>
          </div>
          <div class="card" style="width:100%;font-size:12px">
            ${
              nearest
                ? `<div style="color:#fde047;font-weight:800">Gần nhất: Ngọc Rồng ${nearest.star} sao (${nearest.name}) · ${Math.round(Math.hypot(nearest.x - px, nearest.z - pz))}m · ${nearest.zone}</div>`
                : `<div style="color:#4ade80;font-weight:800">Bạn đã thu thập đủ cả 7 viên Ngọc Rồng Sao Đen!</div>`
            }
            <div style="margin-top:6px;color:#cbd5e1"><b>Ngọc Rồng Namek:</b> Rơi lúc 13:00 & 21:30 hằng ngày · Đủ 7 viên gọi Rồng Porunga.</div>
            <div style="margin-top:6px;display:grid;grid-template-columns:repeat(2,1fr);gap:3px;font-size:11px;color:#94a3b8">
              ${this.state.dragonBalls.map((b) => `<div>${b.collected ? '✅' : '🟠'} ${b.star} sao: ${b.zone} (${b.channel})</div>`).join('')}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  private buildMenuPanel(): string {
    const groups: { title: string; items: [string, PanelId | null][] }[] = [
      { title: 'NHÂN VẬT', items: [['Hành trang (I)', 'inventory'], ['Chiêu thức (T)', 'skills'], ['Chỉ số (C)', 'inventory']] },
      { title: 'PHIÊU LƯU', items: [['Bản đồ thế giới (M)', 'worldmap'], ['Nhiệm vụ (L)', 'quests'], ['Ra đa ngọc rồng (X)', 'radar']] },
      { title: 'CHIẾN ĐẤU', items: [['Võ đài (F5)', null], ['Bảng Huyền thoại', null]] },
      { title: 'HẰNG NGÀY', items: [['Quà hằng ngày (B)', null], ['Lò rèn', null]] },
      { title: 'CỘNG ĐỒNG', items: [['Bạn bè (F)', null], ['Tổ đội (P)', null], ['Bang hội (G)', null]] },
      { title: 'HỆ THỐNG', items: [['Tuỳ chọn (O)', 'options'], ['Đóng menu', null]] },
    ];
    return `
      <div class="panel-box">
        ${this.headerHtml('MENU CHÍNH')}
        <div class="panel-body menu-cats">
          ${groups
            .map(
              (g) => `<div class="card">
                <div style="font-weight:900;color:#fde047;font-size:12px">${g.title}</div>
                <div class="menu-cat-items">
                  ${g.items
                    .map(([lbl, p]) => `<button class="btn-ghost" style="text-align:left" ${p ? `data-open-panel="${p}"` : 'data-close="1"'}>${lbl}</button>`)
                    .join('')}
                </div>
              </div>`
            )
            .join('')}
        </div>
      </div>
    `;
  }

  private buildOptionsPanel(): string {
    const s = this.state.settings;
    const tabs: [OptionTab, string][] = [
      ['game', 'Trò chơi'],
      ['ui', 'Giao diện'],
      ['overhead', 'Trên đầu'],
      ['graphics', 'Đồ hoạ'],
      ['audio', 'Âm thanh'],
      ['keys', 'Phím bấm'],
    ];
    let body = '';
    if (this.state.optionTab === 'game') {
      body = `
        <label class="stat-row"><span>Tự nhắm chưởng vào mục tiêu</span><input type="checkbox" data-opt="autoAim" ${s.autoAim ? 'checked' : ''}/></label>
        <label class="stat-row"><span>Tự chọn mục tiêu gần nhất</span><input type="checkbox" data-opt="autoTarget" ${s.autoTarget ? 'checked' : ''}/></label>
        <label class="stat-row"><span>Hiệu ứng gõ chữ hội thoại</span><input type="checkbox" data-opt="typewriterDialogue" ${s.typewriterDialogue ? 'checked' : ''}/></label>
      `;
    } else if (this.state.optionTab === 'ui') {
      body = `
        <label class="stat-row"><span>Cửa sổ cỡ lớn (+phóng nhẹ)</span><input type="checkbox" data-opt="largePanels" ${s.largePanels ? 'checked' : ''}/></label>
        <label class="stat-row"><span>Hiện số khung hình / giây (FPS)</span><input type="checkbox" data-opt="showFps" ${s.showFps ? 'checked' : ''}/></label>
        <div class="stat-row">
          <span>Cứu kẹt khẩn cấp (hồi sinh không mất đồ)</span>
          <button class="btn-danger" id="btn-unstuck">CỨU KẸT (TỰ SÁT)</button>
        </div>
      `;
    } else if (this.state.optionTab === 'overhead') {
      body = `
        <label class="stat-row"><span>Hiện tên quái vật</span><input type="checkbox" data-opt="overheadMobName" ${s.overheadMobName ? 'checked' : ''}/></label>
        <label class="stat-row"><span>Hiện thanh máu quái vật</span><input type="checkbox" data-opt="overheadMobHp" ${s.overheadMobHp ? 'checked' : ''}/></label>
        <label class="stat-row"><span>Hiện tên NPC</span><input type="checkbox" data-opt="overheadNpcName" ${s.overheadNpcName ? 'checked' : ''}/></label>
      `;
    } else if (this.state.optionTab === 'graphics') {
      body = `
        <div class="stat-row">
          <span>Mức đồ hoạ 3D</span>
          <div class="pill-row">
            ${([['high', 'Đẹp'], ['light', 'Đồ hoạ nhẹ'], ['ultralight', 'Siêu nhẹ']] as const)
              .map(([k, l]) => `<button class="btn-ghost ${s.graphicsPreset === k ? 'active' : ''}" data-gfx="${k}">${l}</button>`)
              .join('')}
          </div>
        </div>
        <label class="stat-row"><span>Ánh sáng đuốc & hang rồng</span><input type="checkbox" data-opt="lighting" ${s.lighting ? 'checked' : ''}/></label>
        <label class="stat-row"><span>Rung camera khi đánh chí mạng</span><input type="checkbox" data-opt="cameraEffects" ${s.cameraEffects ? 'checked' : ''}/></label>
        <div class="stat-row"><span>Zoom thế giới (${s.worldZoom.toFixed(1)}x)</span><input type="range" min="0.7" max="1.6" step="0.1" value="${s.worldZoom}" id="rng-zoom"/></div>
      `;
    } else if (this.state.optionTab === 'audio') {
      body = `
        <div class="stat-row"><span>Âm lượng nhạc (${s.musicVol}%)</span><input type="range" min="0" max="100" value="${s.musicVol}" id="rng-music"/></div>
        <div class="stat-row"><span>Âm lượng hiệu ứng (${s.sfxVol}%)</span><input type="range" min="0" max="100" value="${s.sfxVol}" id="rng-sfx"/></div>
      `;
    } else {
      body = Object.entries(s.keybinds)
        .map(([k, v]) => `<div class="stat-row"><span>${k.toUpperCase()}</span><strong style="color:#fde047">${v}</strong></div>`)
        .join('');
    }
    return `
      <div class="panel-box" style="width:min(680px,95vw)">
        ${this.headerHtml('TUỲ CHỌN (O)')}
        <div class="tab-bar">
          ${tabs.map(([id, l]) => `<button class="tab-btn ${this.state.optionTab === id ? 'active' : ''}" data-otab="${id}">${l}</button>`).join('')}
        </div>
        <div class="panel-body">${body}</div>
      </div>
    `;
  }

  private buildEconomyPanel(): string {
    const oreCount = this.state.bag.find((b) => b.id === 'copper_ore')?.count ?? 0;
    const woodCount = this.state.bag.find((b) => b.id === 'forest_wood')?.count ?? 0;
    const capCount = this.state.bag.find((b) => b.id === 'capsule')?.count ?? 0;
    const fishIds = ['fish_paozu', 'fish_gold', 'fish_dragon', 'spirit_mushroom'];
    const sellCount = this.state.bag.filter((b) => fishIds.includes(b.id)).reduce((a, b) => a + b.count, 0);

    const tabs: ['forge' | 'wheel' | 'capsule', string][] = [
      ['forge', '⚒️ RÈN CƯỜNG HÓA'],
      ['wheel', '🎡 VÒNG QUAY MAY MẮN'],
      ['capsule', `💊 CAPSULE (${capCount}) & CHỢ CÁ`],
    ];
    const tabBar = `<div class="tab-bar">${tabs
      .map(([id, lbl]) => `<button class="tab-btn ${this.economyTab === id ? 'active' : ''}" data-etab="${id}">${lbl}</button>`)
      .join('')}</div>`;

    let body = '';
    if (this.economyTab === 'forge') {
      body = `
        <div class="card" style="margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px">
          <div>
            <b style="color:#fde047">LÒ RÈN CƯỜNG HÓA TRANG BỊ</b>
            <div style="font-size:11.5px;color:#94a3b8">Dùng <b>Zeni + Quặng Đồng</b> (đào quanh Hang Rồng hoặc rớt từ quái) để nâng cấp +1 → +10.</div>
          </div>
          <div style="font-size:12px;font-weight:800;color:#cbd5e1;display:flex;align-items:center;gap:10px">
            <span style="display:inline-flex;align-items:center;gap:4px">${uiIcon('copper_ore', 16)} Quặng Đồng: <span style="color:#fde047">${oreCount}</span></span>
            <span style="display:inline-flex;align-items:center;gap:4px">${uiIcon('wood', 16)} Gỗ: <span style="color:#fcd34d">${woodCount}</span></span>
          </div>
        </div>
        ${this.economyMsg ? `<div class="econ-banner">${this.economyMsg}</div>` : ''}
        <div class="gear-grid">
          ${EQUIP_HEX_SLOTS.filter((s) => this.state.equipped?.[s])
            .map((slot) => {
              const eq = this.state.equipped[slot]!;
              const lv = eq.enhance ?? 0;
              const zeniCost = 5000 + lv * 4500;
              const oreCost = 1 + Math.floor(lv / 2);
              const rate = Math.max(55, 100 - lv * 5);
              const ico = gearIconHtml(getGearIconId(eq.gearId || '') ?? eq.gearId ?? null, eq.icon, 22);
              return `<div class="card rarity-${eq.rarity}" style="padding:9px;display:flex;flex-direction:column;gap:4px">
                <div style="display:flex;justify-content:space-between;align-items:center">
                  <strong style="font-size:12px;display:inline-flex;align-items:center;gap:5px">${ico} ${eq.name}</strong>
                  <span style="color:#fde047;font-weight:900;font-size:11px">+${lv}</span>
                </div>
                <div style="font-size:10.5px;color:#94a3b8">${eq.slotLabel || EQUIP_SLOT_META[slot].label} · +${fmt(eq.powerBonus)} LC · Tỉ lệ: <b>${rate}%</b></div>
                <div style="font-size:10px;color:#cbd5e1;display:flex;align-items:center;gap:4px">Phí: ${fmt(zeniCost)} ${uiIcon('zeni', 13)} + ${oreCost} ${uiIcon('copper_ore', 13)}</div>
                <button class="btn-gold" style="margin-top:4px;font-size:11px;padding:4px 8px" data-forge-slot="${slot}" ${lv >= 10 ? 'disabled' : ''}>${lv >= 10 ? 'TỐI ĐA (+10)' : '⚒️ Rèn +1'}</button>
              </div>`;
            })
            .join('') || `<div style="grid-column:1/-1;font-size:12px;color:#94a3b8;padding:10px">Chưa mặc trang bị nào để rèn cường hóa.</div>`}
        </div>
      `;
    } else if (this.economyTab === 'wheel') {
      const prizes = [
        '🟡 +25K Zeni',
        '💎 +20 KC',
        '🫘 3 Đậu Thần',
        '💊 2 Capsule',
        '🪨 4 Quặng',
        '⚡ +15K SM',
        '🧪 5 Thuốc HP',
        '👑 JACKPOT',
      ];
      body = `
        <div class="wheel-stage">
          <div class="wheel-wrap">
            <div class="wheel-pointer">▼</div>
            <div class="wheel-disc" id="fortune-wheel-disc" style="transform:rotate(${this.wheelAngle}deg)">
              ${prizes
                .map(
                  (lbl, i) => `<div class="wheel-lbl" style="transform:rotate(${i * 45 + 22.5}deg) translateY(-76px)">${lbl}</div>`
                )
                .join('')}
            </div>
          </div>
          <div class="card" style="max-width:340px;display:flex;flex-direction:column;gap:8px;align-items:flex-start">
            <div style="font-weight:900;color:#fde047;font-size:14px">VÒNG QUAY MAY MẮN ĐẢO KAME</div>
            <div style="font-size:12px;color:#cbd5e1">Phí quay: <b style="color:#fde047">5.000 Zeni / lượt</b> · 100% trúng quà (Viên Nang Capsule, Đậu Thần, Kim Cương, Jackpot 80.000 Zeni!).</div>
            ${this.economyMsg ? `<div class="econ-banner" style="width:100%">${this.economyMsg}</div>` : ''}
            <button class="btn-gold" id="btn-spin-wheel" style="width:100%;padding:8px 14px;font-size:13px" ${this.wheelSpinning ? 'disabled' : ''}>${this.wheelSpinning ? 'Đang quay...' : '🎡 QUAY NGAY (5.000 Z)'}</button>
          </div>
        </div>
      `;
    } else {
      body = `
        ${this.economyMsg ? `<div class="econ-banner">${this.economyMsg}</div>` : ''}
        <div class="grid-2">
          <div class="card" style="display:flex;flex-direction:column;gap:8px;align-items:center;text-align:center;padding:18px">
            ${uiIcon('capsule', 52)}
            <div style="font-weight:900;color:#fde047;font-size:15px">VIÊN NANG CAPSULE HOI-POI</div>
            <div style="font-size:12px;color:#94a3b8">Đang có: <b style="color:#38bdf8;font-size:14px">${capCount}</b> viên (nhặt từ Quái/Boss hoặc Vòng Quay)</div>
            <div style="display:flex;gap:8px;margin-top:6px">
              <button class="btn-gold" id="btn-open-capsule" ${capCount <= 0 ? 'disabled' : ''}>✨ MỞ 1 CAPSULE</button>
              <button class="btn-ghost" id="btn-buy-capsule">Mua 1 viên (8.000 Z)</button>
            </div>
          </div>
          <div class="card" style="display:flex;flex-direction:column;gap:8px;padding:16px">
            <div style="font-weight:900;color:#fde047;display:flex;align-items:center;gap:6px">${uiIcon('fish_gold', 18)} CHỢ THU MUA CÁ & NẤM ĐẢO KAME</div>
            <div style="font-size:12px;color:#cbd5e1">Câu cá ngoài bờ biển Đảo Kame (phím <b>G</b>) và hái Nấm Linh Chi để đổi Zeni rèn đồ & quay thưởng!</div>
            <div style="font-size:12px;color:#94a3b8;display:flex;flex-wrap:wrap;gap:8px;align-items:center">
              <span>${uiIcon('fish_paozu', 15)} Cá Paozu: <b>250 Z</b></span>
              <span>${uiIcon('fish_gold', 15)} Cá Vàng: <b>650 Z</b></span>
              <span>${uiIcon('fish_dragon', 15)} Cá Rồng: <b>1.800 Z</b></span>
              <span>${uiIcon('mushroom', 15)} Nấm Linh Chi: <b>450 Z</b></span>
            </div>
            <div style="margin-top:auto;display:flex;justify-content:space-between;align-items:center">
              <span style="font-size:12px">Đang giữ: <b style="color:#4ade80">${sellCount}</b> vật phẩm bán được</span>
              <button class="btn-gold" id="btn-sell-fish" ${sellCount <= 0 ? 'disabled' : ''}>${uiIcon('zeni', 14)} Bán tất cả</button>
            </div>
          </div>
        </div>
      `;
    }

    return `<div class="panel-box ${this.state.settings.largePanels ? 'large' : ''}">
      ${this.headerHtml('XƯỞNG RÈN · VÒNG QUAY · CAPSULE')}
      ${tabBar}
      <div class="panel-body">${body}</div>
    </div>`;
  }

  private buildSenzuTreePanel(): string {
    const info = this.world.getSenzuTreeInfo();
    const senzuInBag = this.state.bag.find((b) => b.id === 'senzu')?.count ?? 0;
    return `<div class="panel-box" style="max-width:620px">
      ${this.headerHtml(`CÂY ĐẬU THẦN · CẤP ${info.level}/${info.maxLevel}`, `<div style="font-size:11.5px;color:#86efac">Trồng tại sân Nhà Quy Lão · Phím tắt mở nhanh: U</div>`)}
      <div class="panel-body">
        ${this.economyMsg ? `<div class="econ-banner">${this.economyMsg}</div>` : ''}
        <div class="grid-2" style="grid-template-columns:210px 1fr">
          <div class="card" style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;text-align:center">
            ${uiIcon('senzu', 56)}
            <div style="font-weight:900;color:#4ade80;font-size:15px">Cây Đậu Cấp ${info.level}</div>
            <div style="font-size:13px;font-weight:800;color:#fde047;display:flex;align-items:center;gap:5px">${uiIcon('senzu', 16)} ${info.beans} / ${info.maxBeans} hạt chín</div>
            <div style="font-size:11px;color:#94a3b8">${info.remSec > 0 ? `Kết thêm 1 hạt sau ${info.remSec}s` : 'Đã đầy hạt chín trên cành!'}</div>
          </div>
          <div class="card" style="display:flex;flex-direction:column;gap:8px">
            <div class="stat-row"><span>Đậu Thần trong túi (Phím 0)</span><strong style="color:#4ade80">${senzuInBag} hạt</strong></div>
            <div class="stat-row"><span>Tốc độ mọc hạt</span><strong>${info.growSec}s / hạt</strong></div>
            <div class="stat-row"><span>Sức chứa tối đa</span><strong>${info.maxBeans} hạt</strong></div>
            <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px">
              <button class="btn-gold" id="btn-senzu-harvest" ${info.beans <= 0 ? 'disabled' : ''}>🫘 Hái ngay ${info.beans} Đậu Thần</button>
              <button class="btn-ghost" id="btn-senzu-water" ${info.waterCd > 0 ? 'disabled' : ''}>💧 Tưới Nước Thần (+2 hạt ngay · 1.500 Z)${info.waterCd > 0 ? ` [${info.waterCd}s]` : ''}</button>
              <button class="btn-gold" id="btn-senzu-upgrade" ${info.level >= info.maxLevel ? 'disabled' : ''} style="background:linear-gradient(90deg,#16a34a,#22c55e)">${info.level >= info.maxLevel ? '🌟 ĐÃ ĐẠT CẤP TỐI ĐA' : `⬆️ Nâng cấp lên Cấp ${info.level + 1} (${fmt(info.upgradeCost)} Z)`}</button>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  }

  private wirePanelEvents(mount: HTMLElement) {
    // 2D 8-direction Preview canvases inside I / Đệ tử
    const charCv = mount.querySelector('#char-preview-canvas') as HTMLCanvasElement | null;
    if (charCv) this.preview3d = new CharacterPreview2D(charCv, this.state.race, false);
    const discCv = mount.querySelector('#disciple-preview-canvas') as HTMLCanvasElement | null;
    if (discCv) {
      const ad = this.world.getActiveDisciple();
      this.preview3d = new CharacterPreview2D(discCv, 'earth', true, ad?.sprite || (ad?.faction && ad.faction !== 'majin' ? ad.faction : 'earth'));
    }
    mount.querySelector('#inv-rot-left')?.addEventListener('click', () => this.preview3d?.rotate(-1));
    mount.querySelector('#inv-rot-right')?.addEventListener('click', () => this.preview3d?.rotate(1));

    mount.querySelectorAll('[data-inv-tab]').forEach((el) =>
      el.addEventListener('click', () => {
        this.state.inventoryTab = (el as HTMLElement).dataset.invTab as InventoryTab;
        this.renderPanel();
      })
    );
    mount.querySelectorAll('[data-bag-filter]').forEach((el) =>
      el.addEventListener('click', () => {
        this.invBagFilter = (el as HTMLElement).dataset.bagFilter as typeof this.invBagFilter;
        this.invSelectedItemIdx = -1;
        this.renderPanel();
      })
    );
    // Click ô túi: trang bị/cải trang/bông tai → mặc ngay; skh_chest → mở rương; còn lại → chọn xem
    mount.querySelectorAll('[data-bag-idx]').forEach((el) =>
      el.addEventListener('click', () => {
        const idx = Number((el as HTMLElement).dataset.bagIdx);
        const b = this.state.bag[idx];
        if (!b) return;
        this.hideItemTooltip();
        if (b.id === 'skh_chest') {
          this.world.openSkhChest(idx);
          this.renderPanel();
          return;
        }
        if (b.id === 'egg_normal' || b.id === 'egg_mythic') {
          this.world.hatchEgg(b.id);
          this.renderPanel();
          return;
        }
        if (b.category === 'gear' || getGearIdFromBagItem(b)) {
          this.world.equipBagItem(idx);
          this.renderPanel();
          return;
        }
        this.invSelectedItemIdx = this.invSelectedItemIdx === idx ? -1 : idx;
        this.sound.click();
        this.renderPanel();
      })
    );
    // Click ô lục giác đang có đồ → tháo về túi đồ
    mount.querySelectorAll<HTMLElement>('[data-equip-slot]').forEach((el) => {
      el.addEventListener('click', () => {
        const slot = el.dataset.equipSlot as EquipSlot;
        if (!this.state.equipped || !this.state.equipped[slot]) return;
        this.hideItemTooltip();
        if (this.world.unequipSlot(slot)) {
          this.renderPanel();
        }
      });
    });
    // Hover bất kỳ ô đồ nào (11 ô lục giác đang mặc + ô trong túi) → hiện Item Tooltip ngay cạnh con trỏ
    mount.querySelectorAll<HTMLElement>('[data-tip-kind]').forEach((el) => {
      el.addEventListener('mouseenter', (e) => {
        const kind = (el.dataset.tipKind || 'bag') as 'bag' | 'equipped';
        const key = kind === 'equipped' ? el.dataset.tipSlot || '' : Number(el.dataset.bagTip ?? el.dataset.bagIdx ?? -1);
        this.showItemTooltip(kind, key, e.clientX, e.clientY);
      });
      el.addEventListener('mousemove', (e) => this.positionItemTooltip(e.clientX, e.clientY));
      el.addEventListener('mouseleave', () => this.hideItemTooltip());
    });
    mount.querySelector('#inv-btn-search')?.addEventListener('click', () => {
      this.invSearchOpen = !this.invSearchOpen;
      if (!this.invSearchOpen) this.invSearchQuery = '';
      this.renderPanel();
      if (this.invSearchOpen) (mount.querySelector('#inv-search-inp') as HTMLInputElement | null)?.focus();
    });
    mount.querySelector('#inv-search-inp')?.addEventListener('input', (e) => {
      this.invSearchQuery = (e.target as HTMLInputElement).value;
      this.renderPanel();
      const inp = document.getElementById('inv-search-inp') as HTMLInputElement | null;
      if (inp) {
        inp.focus();
        inp.setSelectionRange(inp.value.length, inp.value.length);
      }
    });
    mount.querySelector('#inv-btn-sell-junk')?.addEventListener('click', () => {
      this.hideBagContextMenu();
      this.hideItemTooltip();
      const res = this.world.sellJunkGear();
      if (res.count > 0) this.sound.pickup();
      this.renderPanel();
    });
    // Chuột phải ô đồ trong túi → menu ngữ cảnh Mặc / Dùng / Bán / Vứt
    mount.querySelectorAll('[data-bag-idx]').forEach((el) =>
      el.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const me = e as MouseEvent;
        const idx = Number((el as HTMLElement).dataset.bagIdx);
        if (!this.state.bag[idx]) return;
        this.showBagContextMenu(idx, me.clientX, me.clientY);
      })
    );
    mount.querySelector('#inv-btn-sort')?.addEventListener('click', () => {
      const order: Record<string, number> = { legend: 5, epic: 4, rare: 3, uncommon: 2, common: 1 };
      this.state.bag.sort((a, b) => (order[b.rarity] || 0) - (order[a.rarity] || 0) || b.count - a.count);
      this.sound.click();
      this.renderPanel();
    });
    mount.querySelectorAll('[data-stat-step]').forEach((el) =>
      el.addEventListener('click', () => {
        this.invStatStep = (el as HTMLElement).dataset.statStep as '1' | '10' | 'max';
        this.sound.click();
        this.renderPanel();
      })
    );
    mount.querySelector('#st-btn-reset')?.addEventListener('click', () => {
      if (this.state.zeni < 14600) {
        this.state.chat.push({ id: Date.now(), channel: 'Hệ thống', text: 'Không đủ 14.600 Zeni để đặt lại chỉ số!', time: '' });
        this.refreshChat();
        return;
      }
      const refund =
        Math.max(0, this.state.stats.str - 15) +
        Math.max(0, this.state.stats.kiPow - 15) +
        Math.max(0, this.state.stats.vit - 15);
      if (refund <= 0) return;
      this.state.zeni -= 14600;
      this.state.stats.str = 15;
      this.state.stats.kiPow = 15;
      this.state.stats.vit = 15;
      this.state.statPoints += refund;
      this.sound.pickup();
      this.refreshBars();
      this.renderPanel();
    });
    mount.querySelectorAll('[data-dtab]').forEach((el) =>
      el.addEventListener('click', () => {
        this.state.discipleTab = (el as HTMLElement).dataset.dtab as DiscipleSubTab;
        this.renderPanel();
      })
    );
    mount.querySelectorAll('[data-race]').forEach((el) =>
      el.addEventListener('click', () => {
        const nextRace = (el as HTMLElement).dataset.race as RaceId;
        this.state.skills = getSkillsForRace(nextRace);
        this.world.rebuildPlayerRace(nextRace);
        this.refreshBars();
        this.renderPanel();
      })
    );
    mount.querySelectorAll('[data-add-stat]').forEach((el) =>
      el.addEventListener('click', () => {
        const key = (el as HTMLElement).dataset.addStat as keyof GameState['stats'];
        const amt = Number((el as HTMLElement).dataset.amt || 1);
        if (this.state.statPoints < amt) return;
        this.state.statPoints -= amt;
        this.state.stats[key] += amt;
        if (key === 'hpMaxStat') { this.state.maxHp += amt * 8; this.state.hp += amt * 8; }
        if (key === 'kiMaxStat') { this.state.maxKi += amt * 5; this.state.ki += amt * 5; }
        this.state.scouterPower += amt * 12;
        this.sound.click();
        this.renderPanel();
        this.refreshBars();
      })
    );
    mount.querySelectorAll('[data-title]').forEach((el) =>
      el.addEventListener('click', () => { this.state.activeTitle = (el as HTMLElement).dataset.title || ''; this.renderPanel(); })
    );
    mount.querySelectorAll('[data-frame]').forEach((el) =>
      el.addEventListener('click', () => { this.state.activeFrame = (el as HTMLElement).dataset.frame || ''; this.renderPanel(); })
    );
    mount.querySelector('#btn-toggle-fashion')?.addEventListener('click', () => {
      this.state.showFashion = !this.state.showFashion;
      this.world.applyTransformVisuals();
      this.sound.click();
      this.renderPanel();
    });
    mount.querySelectorAll<HTMLElement>('[data-fashion-pick]').forEach((el) => {
      el.addEventListener('click', () => {
        this.fashionLookGearId = el.dataset.fashionPick || null;
        this.sound.click();
        this.renderPanel();
      });
    });
    mount.querySelector('#btn-reset-disc-train')?.addEventListener('click', () => {
      this.world.resetDiscipleTraining();
      this.renderPanel();
    });
    mount.querySelectorAll<HTMLElement>('[data-disc-train]').forEach((el) =>
      el.addEventListener('click', () => {
        const stat = el.dataset.discTrain as 'hp' | 'ki' | 'atk';
        const amt = Number(el.dataset.amt || 1);
        this.world.trainDiscipleStat(stat, amt);
        this.renderPanel();
      })
    );
    mount.querySelectorAll<HTMLElement>('[data-disc-reroll]').forEach((el) =>
      el.addEventListener('click', () => {
        const slot = Number(el.dataset.discReroll);
        this.world.rerollDiscipleSkill(slot);
        this.renderPanel();
      })
    );
    mount.querySelectorAll<HTMLElement>('[data-disc-hatch]').forEach((el) =>
      el.addEventListener('click', () => {
        this.world.hatchEgg(el.dataset.discHatch || '');
        this.renderPanel();
      })
    );
    mount.querySelectorAll<HTMLElement>('[data-disc-buy]').forEach((el) =>
      el.addEventListener('click', () => {
        this.world.buyDiscipleShopItem(el.dataset.discBuy as 'egg_normal' | 'egg_mythic' | 'disciple_skill_scroll');
        this.renderPanel();
      })
    );
    mount.querySelector('#btn-craft-mythic-egg')?.addEventListener('click', () => {
      this.world.craftMythicEgg();
      this.renderPanel();
    });
    mount.querySelectorAll<HTMLElement>('[data-disc-craft-mythic]').forEach((el) =>
      el.addEventListener('click', () => {
        this.world.craftMythicEgg();
        this.renderPanel();
      })
    );
    mount.querySelectorAll<HTMLElement>('[data-disc-switch]').forEach((el) =>
      el.addEventListener('click', () => {
        this.world.switchDisciple(el.dataset.discSwitch || '');
        this.renderPanel();
      })
    );
    mount.querySelectorAll<HTMLElement>('[data-disc-equip]').forEach((el) =>
      el.addEventListener('click', () => {
        this.world.equipDiscipleItem(Number(el.dataset.discEquip));
        this.renderPanel();
      })
    );
    mount.querySelectorAll<HTMLElement>('[data-disc-unequip]').forEach((el) =>
      el.addEventListener('click', () => {
        this.world.unequipDiscipleItem(el.dataset.discUnequip as EquipSlot);
        this.renderPanel();
      })
    );
    mount.querySelectorAll('[data-dmode]').forEach((el) =>
      el.addEventListener('click', () => {
        this.state.discipleMode = (el as HTMLElement).dataset.dmode as DiscipleMode;
        this.sound.click();
        this.renderPanel();
      })
    );
    mount.querySelector('#btn-fuse')?.addEventListener('click', () => {
      this.world.setFused(!this.state.fused);
      this.renderPanel();
    });
    mount.querySelectorAll('[data-stab]').forEach((el) =>
      el.addEventListener('click', () => {
        this.state.skillTab = (el as HTMLElement).dataset.stab as SkillCategory;
        this.renderPanel();
      })
    );
    mount.querySelectorAll('[data-cast]').forEach((el) =>
      el.addEventListener('click', () => {
        const id = (el as HTMLElement).dataset.cast;
        this.togglePanel(null);
        if (id === 'galick_punch' || id === 'demon_punch') this.world.triggerSkill(0);
        else if (id === 'atomic' || id === 'masenko') this.world.triggerSkill(1);
        else if (id === 'regen_energy' || id === 'heal_namek') this.world.triggerSkill(2);
        else if (id === 'giant_ape' || id === 'demon_egg') this.world.triggerSkill(3);
        else if (id === 'self_destruct' || id === 'giant_namek') this.world.triggerSkill(4);
        else if (id === 'energy_shield' || id === 'multi_form') this.world.triggerSkill(5);
        else if (id === 'energy_bind' || id === 'combo_flurry') this.world.triggerSkill(6);
        else if (id === 'whistle_buff' || id === 'chocolate_beam') this.world.triggerSkill(7);
        else if (id === 'cadic_barrage' || id === 'dragon_egg') this.world.triggerSkill(8);
        else if (id === 'mafuba') this.world.triggerSkill(10);
        else if (id === 'fly') this.world.toggleFly();
        else if (id === 'ssj_gold') this.world.activateTransformForm('ssj');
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
    mount.querySelectorAll('[data-wp]').forEach((el) =>
      el.addEventListener('click', () => {
        const id = (el as HTMLElement).dataset.wp || '';
        const wp = getWaypointById(id);
        if (wp) {
          this.worldMapPlanet = wp.planet;
          this.selectedWaypointId = id;
        } else {
          this.selectedWaypointId = id || 'kame_island';
        }
        this.sound.click();
        this.renderPanel();
      })
    );
    mount.querySelectorAll<HTMLElement>('[data-planet]').forEach((el) =>
      el.addEventListener('click', () => {
        const pid = el.dataset.planet as PlanetId;
        if (!PLANET_TABS[pid]) return;
        this.worldMapPlanet = pid;
        const list = getWaypointsForPlanet(pid);
        if (!list.some((w) => w.id === this.selectedWaypointId)) {
          this.selectedWaypointId = (list.find((w) => w.id === this.state.zoneId) || list[0])?.id || '';
        }
        this.sound.click();
        this.renderPanel();
      })
    );
    mount.querySelector('#map-zoom-in')?.addEventListener('click', () => { this.mapZoom = Math.min(2.0, this.mapZoom + 0.25); this.renderPanel(); });
    mount.querySelector('#map-zoom-out')?.addEventListener('click', () => { this.mapZoom = Math.max(0.85, this.mapZoom - 0.25); this.renderPanel(); });
    mount.querySelectorAll('[data-mfilter]').forEach((el) =>
      el.addEventListener('change', () => {
        const k = (el as HTMLInputElement).dataset.mfilter as keyof typeof this.mapFilters;
        this.mapFilters[k] = (el as HTMLInputElement).checked;
        this.renderPanel();
      })
    );
    mount.querySelector('#btn-teleport')?.addEventListener('click', () => {
      const ok = this.world.warpToWaypoint(this.selectedWaypointId);
      if (ok) {
        this.togglePanel(null);
        this.refreshBars();
      } else {
        this.renderPanel();
      }
    });
    mount.querySelector('#radar-knob')?.addEventListener('click', () => {
      this.state.radarRange = this.state.radarRange === 160 ? 320 : this.state.radarRange === 320 ? 640 : 160;
      this.sound.click();
      this.renderPanel();
    });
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
    mount.querySelectorAll('[data-otab]').forEach((el) =>
      el.addEventListener('click', () => {
        this.state.optionTab = (el as HTMLElement).dataset.otab as OptionTab;
        this.renderPanel();
      })
    );
    mount.querySelectorAll('[data-opt]').forEach((el) =>
      el.addEventListener('change', () => {
        const k = (el as HTMLInputElement).dataset.opt as keyof GameState['settings'];
        (this.state.settings as unknown as Record<string, boolean>)[k] = (el as HTMLInputElement).checked;
        this.world.applyGraphicsSettings();
        if (k === 'largePanels') this.renderPanel();
      })
    );
    mount.querySelectorAll('[data-gfx]').forEach((el) =>
      el.addEventListener('click', () => {
        this.state.settings.graphicsPreset = (el as HTMLElement).dataset.gfx as 'high' | 'light' | 'ultralight';
        this.world.applyGraphicsSettings();
        this.renderPanel();
      })
    );
    mount.querySelector('#rng-zoom')?.addEventListener('input', (e) => {
      this.state.settings.worldZoom = Number((e.target as HTMLInputElement).value);
      this.world.applyGraphicsSettings();
    });
    mount.querySelector('#rng-sfx')?.addEventListener('input', (e) => {
      const v = Number((e.target as HTMLInputElement).value);
      this.state.settings.sfxVol = v;
      this.sound.sfxVol = v / 100;
    });
    mount.querySelector('#rng-music')?.addEventListener('input', (e) => {
      this.state.settings.musicVol = Number((e.target as HTMLInputElement).value);
    });
    mount.querySelector('#btn-unstuck')?.addEventListener('click', () => {
      this.world.rescueUnstuck();
      this.togglePanel(null);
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
  }
}
