import {
  type BagItem,
  type DiscipleMode,
  type DiscipleSubTab,
  type EquipSlot,
  type GameState,
  type InventoryTab,
  type RaceId,
  type Rarity,
} from '../../types';

let showAllStatsPanel = false;
import {
  buildPowerTierTooltip,
  computeBuyableStatPointsFromTn,
  computeGearBonuses,
  computeProgressiveStatTnCost,
  countEquippedSetPieces,
  DISCIPLE_GEAR_SLOTS,
  DISCIPLE_SKILL_SLOT_LABELS,
  DISCIPLE_SKILL_UNLOCK_POWERS,
  DISCIPLE_TRAIN_ATK_PCT_PER_POINT,
  DISCIPLE_TRAIN_HP_PER_POINT,
  DISCIPLE_TRAIN_KI_PER_POINT,
  EQUIP_HEX_LAYOUT,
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
  getTotalUpgradedStatPoints,
  isRaceTransformUnlocked,
  RACE_TRANSFORM_INFO,
  RACES,
  raceDisplayName,
  SET_ID_BY_RACE,
  splitGearDesc,
  TITLES,
  type ActiveSetBonusInfo,
} from '../../data/gameData';
import { CharacterPreview2D, getDisciplePortraitSrc, type World2D } from '../../engine/world2d';
import type { SoundEngine } from '../../engine/sound';
import { fmt, getPortrait, itemIcon, uiIcon, gearIconHtml, bagGearIconId, showInGameConfirm, svgIco } from './uiHelpers';

export interface GearTooltipInfo {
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
}

export interface InventoryPanelHost {
  state: GameState;
  world: World2D;
  sound: SoundEngine;
  preview3d: CharacterPreview2D | null;
  invBagFilter: 'all' | 'gear' | 'consumable' | 'material' | 'other';
  invSearchQuery: string;
  invSearchOpen: boolean;
  invSelectedItemIdx: number;
  invStatStep: '1' | '10' | 'max';
  itemTipEl: HTMLElement | null;
  fashionLookGearId: string | null;
  bagCtxEl: HTMLElement | null;
  renderPanel(): void;
  refreshBars(): void;
  refreshChat(): void;
  buildInvSetBoxHtml(setInfo: ActiveSetBonusInfo | null, fallback: string): string;
  hideItemTooltip(): void;
  hideBagContextMenu(): void;
  isValuableForConfirm(b: BagItem): boolean;
  showBagContextMenu(bagIndex: number, x: number, y: number): void;
  runBagContextAction(idx: number, action: string): void;
  positionItemTooltip(x: number, y: number): void;
  showItemTooltip(kind: 'bag' | 'equipped', key: string | number, x: number, y: number): void;
  buildBagTooltipHtml(bagIndex: number): string;
  buildEquippedTooltipHtml(slot: EquipSlot): string;
  buildGearTooltipHtml(info: GearTooltipInfo): string;
  buildFashionTab(fmtCompact: (n: number) => string): string;
  buildDiscipleTab(): string;
}

  /** Nội dung thanh .inv-set-box: trạng thái Set Kích Hoạt đang mặc (2/4/5 món) */
export function buildInvSetBoxHtml(this: InventoryPanelHost, setInfo: ActiveSetBonusInfo | null, fallback: string): string {
    if (!setInfo) {
      const raceSet = SET_ID_BY_RACE[this.state.race];
      const def = GEAR_SET_BONUSES[raceSet];
      return `<div class="inv-set-head">
          <span class="inv-set-ico">${svgIco('star', 14)}</span>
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
          `<div class="inv-set-line ${on ? 'on' : 'off'}"><em>${need} món</em><span>${text}</span><i>${on ? `${svgIco('check', 12)} Kích hoạt` : `${Math.min(setInfo.pieces, need)}/${need}`}</i></div>`
      )
      .join('');
    return `<div class="inv-set-head">
        <span class="inv-set-ico">${svgIco(setInfo.piece5Active ? 'sparkle' : 'star', 15)}</span>
        <b>${setInfo.name} (${setInfo.pieces}/5)</b>
        ${setInfo.piece5Active ? `<span class="inv-set-full">KÍCH HOẠT 5/5</span>` : `<span class="inv-set-next">Thiếu ${5 - setInfo.pieces} món để đủ bộ</span>`}
      </div>
      <div class="inv-set-bar"><div class="inv-set-fill" style="width:${pct}%"></div></div>
      <div class="inv-set-lines">${rows}</div>
      <div class="inv-set-sel">${fallback}</div>`;
  }

  // ======================= ITEM HOVER TOOLTIP (trang bị / túi đồ) =======================
export function hideItemTooltip(this: InventoryPanelHost) {
    document.getElementById('item-tooltip-pop')?.remove();
    this.itemTipEl = null;
  }

  // ======================= BAG CONTEXT MENU (chuột phải trong túi đồ) =======================
export function hideBagContextMenu(this: InventoryPanelHost) {
    this.bagCtxEl?.remove();
    this.bagCtxEl = null;
  }

  /** Vật phẩm quý cần hộp xác nhận trước khi bán / vứt */
export function isValuableForConfirm(this: InventoryPanelHost, b: BagItem): boolean {
    if (!b) return false;
    if (b.rarity === 'epic' || b.rarity === 'legend') return true;
    if (b.id === 'skh_chest' || b.id.startsWith('ngoc_rong') || b.id === 'db4' || b.id.startsWith('db')) return true;
    const gid = getGearIdFromBagItem(b) || b.gearId || '';
    const entry = gid ? getGearCatalogById(gid) : undefined;
    if (entry && (entry.setId || entry.slot === 'potara')) return true;
    return false;
  }

export function showBagContextMenu(this: InventoryPanelHost, bagIndex: number, x: number, y: number) {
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
    if (isChest) primary = `<button class="bag-ctx-btn" data-ctx-action="open"><span>${svgIco('gift', 14)}</span> Dùng / Mở</button>`;
    else if (isGear) primary = `<button class="bag-ctx-btn" data-ctx-action="equip"><span>${svgIco('sword', 14)}</span> Mặc</button>`;
    else if (isConsumable) primary = `<button class="bag-ctx-btn" data-ctx-action="use"><span>${svgIco('sparkle', 14)}</span> Dùng / Mở</button>`;
    const canSellAll = b.count > 1 && !this.world.isProtectedBagItem(b) && price > 0;
    const sellAll = canSellAll
      ? `<button class="bag-ctx-btn sell" data-ctx-action="sellall"><span>${svgIco('coin', 14)}</span> Bán tất cả x${b.count} (+${fmt(price * b.count)} Zeni)</button>`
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
      <button class="bag-ctx-btn sell" data-ctx-action="sell1"><span>${svgIco('coin', 14)}</span> Bán 1 (+${fmt(price)} Zeni)</button>
      ${sellAll}
      <button class="bag-ctx-btn danger" data-ctx-action="discard"><span>${svgIco('close', 14)}</span> Vứt bỏ</button>`;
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

export function runBagContextAction(this: InventoryPanelHost, idx: number, action: string) {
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
      const doSell = () => {
        this.world.sellBagItem(idx, qty);
        this.renderPanel();
      };
      if (this.isValuableForConfirm(b)) {
        showInGameConfirm({
          title: 'Xác nhận bán vật phẩm quý',
          message: `${b.name} là vật phẩm quý hiếm!\nBạn có chắc muốn bán ${qty > 1 ? `x${qty} ` : ''}${b.name} với giá ${fmt(total)} Zeni?`,
          confirmLabel: `Bán (+${fmt(total)} Z)`,
          onConfirm: doSell,
        });
        return;
      }
      doSell();
      return;
    }
    if (action === 'discard') {
      const doDiscard = () => {
        this.world.discardBagItem(idx, 1);
        this.renderPanel();
      };
      if (this.isValuableForConfirm(b)) {
        showInGameConfirm({
          title: 'Xác nhận vứt vật phẩm quý',
          message: `${b.name} là vật phẩm quý hiếm!\nBạn có chắc muốn vứt bỏ vĩnh viễn (không nhận Zeni)?`,
          confirmLabel: 'Vứt bỏ',
          danger: true,
          onConfirm: doDiscard,
        });
        return;
      }
      doDiscard();
    }
  }

export function positionItemTooltip(this: InventoryPanelHost, x: number, y: number) {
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

export function showItemTooltip(this: InventoryPanelHost, kind: 'bag' | 'equipped', key: string | number, x: number, y: number) {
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

export function buildBagTooltipHtml(this: InventoryPanelHost, bagIndex: number): string {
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

export function buildEquippedTooltipHtml(this: InventoryPanelHost, slot: EquipSlot): string {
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

export function buildGearTooltipHtml(this: InventoryPanelHost, info: GearTooltipInfo): string {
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
          <div class="it-set-title"><span>${svgIco('bolt', 13)} Set Kích Hoạt · ${def.name}</span><b>${pieces}/5</b></div>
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
      <div class="it-tip-power">${svgIco('bolt', 13)} Lực chiến <b>+${fmt(info.powerBonus)}</b>${info.enhance ? ` · Cường hóa <b>+${info.enhance}</b>` : ''}${info.sellPrice !== undefined ? ` · ${svgIco('coin', 13)} Bán <b>${fmt(info.sellPrice)}</b> Z` : ''}</div>
      ${setHtml}
      ${info.desc ? `<div class="it-tip-desc">${info.desc}</div>` : ''}
      <div class="it-tip-hint" style="color:${info.hintColor}">${info.hint}</div>`;
  }

export function buildInventoryPanel(this: InventoryPanelHost): string {
    const fmtCompact = (n: number) => {
      if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(2).replace('.', ',')} tỉ`;
      if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2).replace('.', ',')} tr`;
      if (n >= 10_000) return `${(n / 1_000).toFixed(1)}k`;
      return fmt(n);
    };
    const fmtStack = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1).replace(/\.0$/, '')}k` : `${n}`);
    const spentHeaderPts = getTotalUpgradedStatPoints(this.state.stats);
    const tnHeaderBuy = computeBuyableStatPointsFromTn(Math.max(0, Math.floor(this.state.potential ?? 0)), spentHeaderPts);
    const totalStatPtsBadge = Math.max(0, this.state.statPoints) + tnHeaderBuy.buyable;
    const tabs: { id: InventoryTab; label: string; key?: string; badge?: number; badgeId?: string }[] = [
      { id: 'bag', label: 'TÚI', key: 'I' },
      { id: 'stats', label: 'CHỈ SỐ', key: 'C', badge: totalStatPtsBadge > 0 ? totalStatPtsBadge : undefined, badgeId: 'inv-stats-tab-badge' },
      { id: 'appearance', label: 'NGOẠI HÌNH' },
      { id: 'fashion', label: 'THỜI TRANG' },
      { id: 'disciple', label: 'ĐỆ TỬ' },
    ];
    const tabBar = `<div class="inv-pro-tabs">${tabs
      .map(
        (t) => `<button class="inv-pro-tab ${this.state.inventoryTab === t.id ? 'active' : ''}" data-inv-tab="${t.id}">
          <span>${t.label}</span>
          ${t.key ? `<kbd>${t.key}</kbd>` : ''}
          ${t.badge ? `<em class="inv-tab-badge"${t.badgeId ? ` id="${t.badgeId}"` : ''}>${t.badge}</em>` : ''}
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

          ${(() => {
            const cs = this.world.getComputedPlayerStats?.();
            const gb = computeGearBonuses(this.state.equipped);
            const tAtk = 0;
            const atkVal = cs ? cs.atk : Math.max(1, Math.round((this.state.stats.str + gb.str) * (1 + (gb.dmgPct + tAtk) / 100)));
            const kiAtkVal = cs ? cs.kiAtk : Math.max(1, Math.round((this.state.stats.kiPow + gb.kiPow) * (1 + (gb.kiDmgPct + gb.dmgPct + tAtk) / 100)));
            return `<div class="inv-stat-pair">
            <div class="inv-stat-box" title="${cs ? `Gốc ${fmt(cs.baseHp)} + Đồ ${fmt(cs.flatHp)} · +${cs.hpPct}%` : ''}"><span>HP TỐI ĐA</span><b>${fmt(this.state.maxHp)}</b></div>
            <div class="inv-stat-box" title="${cs ? `Gốc ${fmt(cs.baseKi)} + Đồ ${fmt(cs.flatKi)} · +${cs.kiPct}%` : ''}"><span>KI TỐI ĐA</span><b>${fmt(this.state.maxKi)}</b></div>
            <div class="inv-stat-box"><span>SỨC ĐÁNH</span><b style="color:#fbbf24">${fmt(atkVal)}</b></div>
            <div class="inv-stat-box"><span>CÔNG KI</span><b style="color:#38bdf8">${fmt(kiAtkVal)}</b></div>
          </div>`;
          })()}

          <div class="inv-tier-wrap" title="${pTierTip.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">
            <div class="inv-tier-top">
              <span>SỨC MẠNH · BẬC ${pTierInfo.current.tier} · <b style="color:${pTierInfo.current.color}">${pTierInfo.current.name.toUpperCase()}</b></span>
              <b id="inv-live-tier-val">${fmt(this.state.power)} / ${pTierInfo.isMax ? 'MAX' : fmt(tierGoal)}</b>
            </div>
            <div class="inv-tier-bar"><div class="inv-tier-fill" id="inv-live-tier-fill" style="width:${tierPct}%;${pTierInfo.isMax ? 'background:linear-gradient(90deg,#f59e0b,#fde047)' : ''}"></div></div>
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
        ? `<b style="color:#fde047">${setInfo.name} (${setInfo.pieces}/5)</b> ${setInfo.piece5Active ? `${svgIco('sparkle', 13)} KÍCH HOẠT ĐỦ BỘ` : '· còn thiếu ' + (5 - setInfo.pieces) + ' món' + (setInfo.piece2Active || setInfo.piece4Active ? ' · áp dụng mốc 2/4 món' : '')}`
        : 'Chưa mặc món trang bị thuộc bộ Set Kích Hoạt';

      body = `
        <div class="inv-pro-grid">
          ${buildLeftPaperdoll()}
          <div class="inv-pro-right">
            <div class="inv-filter-bar">
              <div class="inv-filter-pills">
                <button class="inv-fpill ${this.invBagFilter === 'all' ? 'active' : ''}" data-bag-filter="all">⊞ <span>${allBag.length}</span></button>
                <button class="inv-fpill ${this.invBagFilter === 'gear' ? 'active' : ''}" data-bag-filter="gear">${svgIco('sword', 13)} <span>${cntGear}</span></button>
                <button class="inv-fpill ${this.invBagFilter === 'consumable' ? 'active' : ''}" data-bag-filter="consumable">${svgIco('heart', 13)} <span>${cntCons}</span></button>
                <button class="inv-fpill ${this.invBagFilter === 'material' ? 'active' : ''}" data-bag-filter="material">${svgIco('diamond', 13)} <span>${cntMat}</span></button>
                <button class="inv-fpill ${this.invBagFilter === 'other' ? 'active' : ''}" data-bag-filter="other">${svgIco('gift', 13)} <span>${cntOther}</span></button>
              </div>
              <div class="inv-filter-tools">
                <button class="inv-tbtn inv-tbtn-sell" id="inv-btn-sell-junk" title="Bán nhanh toàn bộ trang bị Thường / Tân Thủ trong túi">${svgIco('coin', 13)} Bán đồ thường</button>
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
      const tnNow = Math.max(0, Math.floor(this.state.potential ?? 0));
      const spentPts = getTotalUpgradedStatPoints(s);
      const tnBuy = computeBuyableStatPointsFromTn(tnNow, spentPts);
      const totalAvailPts = Math.max(0, this.state.statPoints) + tnBuy.buyable;
      const stepAmt = this.invStatStep === 'max' ? Math.max(1, totalAvailPts) : Number(this.invStatStep);
      const cs = this.world.getComputedPlayerStats?.();
      const statRows: { key: keyof typeof s; name: string; sub: string; val: number; ico: string; theme: string; pct: number; bonusPct: number }[] = [
        { key: 'str', name: 'Sức mạnh', sub: cs ? `Gốc ${fmt(s.str)} · Tổng Sức đánh ${fmt(cs.atk)}` : 'Đòn đánh cận chiến', val: s.str, ico: svgIco('fist', 18), theme: 'str', pct: Math.min(100, Math.round((s.str / 1000) * 100)), bonusPct: 18 },
        { key: 'kiPow', name: 'Khí công', sub: cs ? `Gốc ${fmt(s.kiPow)} · Tổng Công Ki ${fmt(cs.kiAtk)}` : 'Chiêu thức Ki', val: s.kiPow, ico: svgIco('ki', 18), theme: 'ki', pct: Math.min(100, Math.round((s.kiPow / 1200) * 100)), bonusPct: 0 },
        { key: 'vit', name: 'Sức bền', sub: 'Đỡ đòn và kháng Ki', val: s.vit, ico: svgIco('shield', 18), theme: 'vit', pct: Math.min(100, Math.round((s.vit / 1000) * 100)), bonusPct: 14 },
        { key: 'hpMaxStat', name: 'Máu', sub: cs ? `Gốc ${fmt(cs.baseHp)} + Đồ ${fmt(cs.flatHp)}${cs.hpPct ? ` · +${cs.hpPct}%` : ''}` : 'Máu tối đa', val: this.state.maxHp, ico: svgIco('heart', 18), theme: 'hp', pct: Math.min(100, Math.round((this.state.maxHp / 6000) * 100)), bonusPct: 26 },
        { key: 'kiMaxStat', name: 'Ki tối đa', sub: cs ? `Gốc ${fmt(cs.baseKi)} + Đồ ${fmt(cs.flatKi)}${cs.kiPct ? ` · +${cs.kiPct}%` : ''}` : 'Ki tối đa', val: this.state.maxKi, ico: svgIco('bolt', 18), theme: 'mp', pct: Math.min(100, Math.round((this.state.maxKi / 1000) * 100)), bonusPct: 10 },
      ];
      body = `
        <div class="inv-pro-grid">
          ${buildLeftPaperdoll()}
          <div class="inv-pro-right inv-stats-panel">
            <div class="st-top-card">
              <div class="st-pts-num" id="st-live-pts-num">${fmt(totalAvailPts)}</div>
              <div class="st-pts-meta">
                <div class="st-pts-title">ĐIỂM MUA ĐƯỢC</div>
                <div class="st-pts-sub" id="st-live-pts-sub">Tiềm năng ${fmt(tnNow)} · điểm kế ${fmt(tnBuy.nextCost)} TN · tối đa 619/chỉ số · ★★ +10% điểm chỉ số</div>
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
                    <div class="st-input-box">${totalAvailPts > 0 ? Math.min(totalAvailPts, stepAmt) : 0}</div>
                    <button class="st-plus-btn" data-add-stat="${r.key}" data-amt="${stepAmt}" title="Cộng +${Math.min(totalAvailPts, stepAmt)} ${r.name} (điểm kế ${fmt(tnBuy.nextCost)} TN)">+</button>
                  </div>`
                )
                .join('')}
            </div>

            ${(() => {
              const gb = computeGearBonuses(this.state.equipped);
              const mb = this.world.getMentorBonuses?.();
              const critPct = +(5 + gb.critPct + (mb?.critPct ?? 0)).toFixed(1);
              const critDmgPct = +(50 + gb.critDmgPct + (mb?.critDmgPct ?? 0)).toFixed(1);
              const drPct = +(gb.drPct + (mb?.drPct ?? 0)).toFixed(1);
              const piercePct = +(gb.piercePct + (mb?.piercePct ?? 0)).toFixed(1);
              const dodgePct = +(gb.dodgePct + (mb?.dodgePct ?? 0)).toFixed(1);
              const speedPct = +(gb.speedPct + (mb?.speedPct ?? 0)).toFixed(1);
              const hpRegenPct = +(gb.hpRegenPct + (mb?.hpRegenPct ?? 0)).toFixed(1);
              const kiRegenPct = +(gb.kiRegenPct + (mb?.kiRegenPct ?? 0)).toFixed(1);
              const kiStealPct = +(gb.kiStealPct + (mb?.kiStealPct ?? 0)).toFixed(1);
              const cdReducePct = +(gb.cdReducePct + (mb?.cdReducePct ?? 0)).toFixed(1);
              const lifeStealPct = +(mb?.lifeStealPct ?? 0).toFixed(1);
              const tnsmPct = +(mb?.tnsmGainPct ?? 0).toFixed(1);
              const bossDmgPct = +(mb?.bossDmgPct ?? 0).toFixed(1);
              const cs = this.world.getComputedPlayerStats?.();
              const atkTotal = cs?.atk ?? Math.round((s.str + gb.str) * (1 + gb.dmgPct / 100));
              const kiAtkTotal = cs?.kiAtk ?? Math.round((s.kiPow + gb.kiPow) * (1 + (gb.kiDmgPct + gb.dmgPct) / 100));
              const extras: string[] = [];
              if (drPct > 0) extras.push(`Giảm ST +${drPct}%`);
              if (piercePct > 0) extras.push(`Xuyên giáp +${piercePct}%`);
              if (dodgePct > 0) extras.push(`Né tránh +${dodgePct}%`);
              if (speedPct > 0) extras.push(`Tốc chạy +${speedPct}%`);
              if (lifeStealPct > 0) extras.push(`Hút máu +${lifeStealPct}%`);
              if (kiStealPct > 0) extras.push(`Hút Ki +${kiStealPct}%`);
              if (cdReducePct > 0) extras.push(`Giảm hồi chiêu +${cdReducePct}%`);
              if (hpRegenPct > 0) extras.push(`Hồi HP +${hpRegenPct}%`);
              if (kiRegenPct > 0) extras.push(`Hồi Ki +${kiRegenPct}%`);
              if (tnsmPct > 0) extras.push(`TNSM +${tnsmPct}%`);
              if (bossDmgPct > 0) extras.push(`ST Boss +${bossDmgPct}%`);
              const allRows: [string, string][] = [
                ['HP tối đa', fmt(this.state.maxHp)],
                ['KI tối đa', fmt(this.state.maxKi)],
                ['Sức đánh', fmt(atkTotal)],
                ['Công Ki', fmt(kiAtkTotal)],
                ['Sức bền (VIT)', fmt(s.vit)],
                ['Giảm sát thương', `${drPct}%`],
                ['Tỉ lệ Chí mạng', `${critPct}%`],
                ['ST Chí mạng', `+${critDmgPct}%`],
                ['Xuyên giáp', `${piercePct}%`],
                ['Né tránh', `${dodgePct}%`],
                ['Hút máu / Hút Ki', `${lifeStealPct}% / ${kiStealPct}%`],
                ['Hồi HP / Hồi Ki', `+${hpRegenPct}% / +${kiRegenPct}%`],
                ['Tốc chạy / Giảm CD', `+${speedPct}% / -${cdReducePct}%`],
                ['TNSM / ST Boss', `+${tnsmPct}% / +${bossDmgPct}%`],
              ];
              return `
            <div class="st-summary-4">
              <div class="st-sum-card"><span>HP TỐI ĐA</span><b>${fmt(this.state.maxHp)}</b></div>
              <div class="st-sum-card"><span>KI TỐI ĐA</span><b>${fmt(this.state.maxKi)}</b></div>
              <div class="st-sum-card"><span>CHÍ MẠNG</span><b>${critPct}%</b></div>
              <div class="st-sum-card"><span>ST CHÍ MẠNG</span><b>+${critDmgPct}%</b></div>
            </div>

            ${
              showAllStatsPanel
                ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px 14px;padding:10px 12px;margin:8px 0;border-radius:8px;background:rgba(15,23,42,0.85);border:1px solid rgba(250,204,21,0.28);font-size:12px;">
                    ${allRows.map(([k, v]) => `<div style="display:flex;justify-content:space-between;gap:8px;border-bottom:1px solid rgba(148,163,184,0.12);padding-bottom:3px;"><span style="color:#94a3b8">${k}</span><b style="color:#f8fafc">${v}</b></div>`).join('')}
                  </div>`
                : `<div class="st-extra-text">${extras.length ? extras.join(' · ') : 'Chưa có chỉ số phụ cộng thêm từ trang bị hoặc Truyền Thụ.'}</div>`
            }

            <div class="st-footer">
              <button class="st-foot-btn ${showAllStatsPanel ? 'active' : ''}" id="st-btn-all">${showAllStatsPanel ? 'Thu gọn chỉ số' : 'Tất cả chỉ số'}</button>
              <span class="st-foot-hint">Chọn mức ×1 / ×10 / Tối đa rồi bấm +</span>
              <button class="st-foot-btn" id="st-btn-reset">Đặt lại - 14.600 Z</button>
            </div>`;
            })()}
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
          <span class="inv-pro-sub" id="inv-live-power-sub">${RACES[this.state.race].name.toUpperCase()} · ${fmt(this.state.power)} SỨC MẠNH</span>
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
export function buildFashionTab(this: InventoryPanelHost, fmtCompact: (n: number) => string): string {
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

        ${(() => {
          const gb = computeGearBonuses(this.state.equipped);
          const cs = this.world.getComputedPlayerStats?.();
          const tAtk = 0;
          const atkVal = cs ? cs.atk : Math.max(1, Math.round((this.state.stats.str + gb.str) * (1 + (gb.dmgPct + tAtk) / 100)));
          const kiAtkVal = cs ? cs.kiAtk : Math.max(1, Math.round((this.state.stats.kiPow + gb.kiPow) * (1 + (gb.kiDmgPct + gb.dmgPct + tAtk) / 100)));
          return `<div class="inv-stat-pair">
          <div class="inv-stat-box"><span>HP TỐI ĐA</span><b>${fmt(this.state.maxHp)}</b></div>
          <div class="inv-stat-box"><span>KI TỐI ĐA</span><b>${fmt(this.state.maxKi)}</b></div>
          <div class="inv-stat-box"><span>SỨC ĐÁNH</span><b style="color:#fbbf24">${fmt(atkVal)}</b></div>
          <div class="inv-stat-box"><span>CÔNG KI</span><b style="color:#38bdf8">${fmt(kiAtkVal)}</b></div>
        </div>`;
        })()}

        <div class="inv-tier-wrap" title="${buildPowerTierTooltip(this.state.power).replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">
          <div class="inv-tier-top">
            <span>SỨC MẠNH · BẬC ${getPowerTierInfo(this.state.power).current.tier} · <b style="color:${getPowerTierInfo(this.state.power).current.color}">${getPowerTierInfo(this.state.power).current.name.toUpperCase()}</b></span>
            <b id="inv-live-tier-val">${fmt(this.state.power)} / ${getPowerTierInfo(this.state.power).isMax ? 'MAX' : fmt(getPowerTierInfo(this.state.power).next!.minPower)}</b>
          </div>
          <div class="inv-tier-bar"><div class="inv-tier-fill" id="inv-live-tier-fill" style="width:${getPowerTierInfo(this.state.power).isMax ? 100 : getPowerTierInfo(this.state.power).pct}%;${getPowerTierInfo(this.state.power).isMax ? 'background:linear-gradient(90deg,#f59e0b,#fde047)' : ''}"></div></div>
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
export function buildDiscipleTab(this: InventoryPanelHost): string {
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
          <div class="inv-stat-box"><span>SỨC MẠNH</span><b id="inv-live-disc-pow">${fmt(dPow)}</b></div>
        </div>

        <div class="inv-tier-wrap" title="${escAttr(dTierTip)}">
          <div class="inv-tier-top">
            <span>SỨC MẠNH · BẬC ${dTier.current.tier} · <b style="color:${dTier.current.color}">${dTier.current.name.toUpperCase()}</b></span>
            <b id="inv-live-disc-tier-val">${fmt(dPow)} / ${dTier.isMax ? 'MAX' : fmt(dGoal)}</b>
          </div>
          <div class="inv-tier-bar"><div class="inv-tier-fill disc-tier-fill" id="inv-live-disc-tier-fill" style="width:${dPct}%"></div></div>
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

export function wireInventoryPanelEvents(this: InventoryPanelHost, mount: HTMLElement): void {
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
    mount.querySelector('#st-btn-all')?.addEventListener('click', () => {
      showAllStatsPanel = !showAllStatsPanel;
      this.sound.click();
      this.renderPanel();
    });
    mount.querySelector('#st-btn-reset')?.addEventListener('click', () => {
      const refund = getTotalUpgradedStatPoints(this.state.stats);
      if (refund <= 0) {
        this.state.chat.push({ id: Date.now(), channel: 'Hệ thống', text: 'Các chỉ số đã ở mức mặc định, không có điểm để đặt lại!', time: '' });
        this.refreshChat();
        return;
      }
      if (this.state.zeni < 14600) {
        this.state.chat.push({ id: Date.now(), channel: 'Hệ thống', text: 'Không đủ 14.600 Zeni để đặt lại chỉ số!', time: '' });
        this.refreshChat();
        return;
      }
      this.state.zeni -= 14600;
      this.state.stats.str = 15;
      this.state.stats.kiPow = 15;
      this.state.stats.vit = 15;
      this.state.stats.hpMaxStat = 150;
      this.state.stats.kiMaxStat = 100;
      this.state.statPoints += refund;
      this.world.ensureEquippedAndTierVitals?.(true);
      this.state.chat.push({ id: Date.now(), channel: 'Hệ thống', text: `🔄 Đã đặt lại 5 chỉ số về gốc, hoàn trả +${fmt(refund)} điểm chỉ số!`, time: '' });
      this.refreshChat();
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
        const reqAmt = Math.max(1, Number((el as HTMLElement).dataset.amt || 1));
        const tnNow = Math.max(0, Math.floor(this.state.potential ?? 0));
        const spentPts = getTotalUpgradedStatPoints(this.state.stats);
        const tnBuy = computeBuyableStatPointsFromTn(tnNow, spentPts);
        const freePts = Math.max(0, this.state.statPoints);
        const totalAvail = freePts + tnBuy.buyable;
        if (totalAvail <= 0) return;
        const amt = Math.min(reqAmt, totalAvail);
        const useFree = Math.min(freePts, amt);
        const useTnPts = amt - useFree;
        this.state.statPoints = Math.max(0, freePts - useFree);
        if (useTnPts > 0) {
          const tnCost = computeProgressiveStatTnCost(spentPts, useTnPts);
          this.state.potential = Math.max(0, tnNow - tnCost);
        }
        this.state.stats[key] += amt;
        if (key === 'hpMaxStat' || key === 'kiMaxStat') {
          this.world.ensureEquippedAndTierVitals?.(false);
        }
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
}
