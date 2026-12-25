import { type GameState, type PanelId } from '../../types';
import {
  PLANET_TABS,
  ZONE_CONNECTIONS,
  WAYPOINTS,
  getPlanetForZoneId,
  getPlanetRouteEdges,
  getSpaceRoutesFrom,
  getWaypointById,
  getWaypointWarpCost,
  getWaypointsForPlanet,
  planetLabel,
  type PlanetId,
  type SpaceRoute,
  type Waypoint,
  type ZoneKind,
} from '../../data/gameData';
import type { World2D } from '../../engine/world2d';
import type { SoundEngine } from '../../engine/sound';
import { fmt, svgIco } from './uiHelpers';

let wmPanX = 0;
let wmPanY = 0;
const WM_MIN_ZOOM = 1;
const WM_MAX_ZOOM = 2.6;

function clampWmPan(zoom: number, frame: HTMLElement | null): void {
  if (zoom <= 1.001 || !frame) {
    wmPanX = 0;
    wmPanY = 0;
    return;
  }
  const maxX = ((zoom - 1) * frame.clientWidth) / 2;
  const maxY = ((zoom - 1) * frame.clientHeight) / 2;
  wmPanX = Math.max(-maxX, Math.min(maxX, wmPanX));
  wmPanY = Math.max(-maxY, Math.min(maxY, wmPanY));
}

export interface WorldMapPanelHost {
  state: GameState;
  world: World2D;
  sound: SoundEngine;
  worldMapPlanet: PlanetId | null;
  selectedWaypointId: string;
  mapZoom: number;
  mapFilters: {
    town: boolean; dungeon: boolean; warp: boolean; boss: boolean; bank: boolean; auction: boolean; shop: boolean; craft: boolean;
  };
  renderPanel(): void;
  refreshBars(): void;
  togglePanel(panel: PanelId | null): void;
  headerHtml(title: string, extra?: string): string;
}

export function buildWorldMapPanel(this: WorldMapPanelHost): string {
    const curPlanet = getPlanetForZoneId(this.state.zoneId);
    const planet: PlanetId = this.worldMapPlanet || curPlanet;
    const pTab = PLANET_TABS[planet];
    const zoneList = getWaypointsForPlanet(planet);
    const sel = zoneList.find((w) => w.id === this.selectedWaypointId) || zoneList.find((w) => w.id === this.state.zoneId) || zoneList[0];
    const curWpNow = getWaypointById(this.state.zoneId);
    const hereLabel = curWpNow ? curWpNow.vietnameseName : this.state.zoneName;
    const edges = getPlanetRouteEdges(planet);
    const kindIcon = (k: ZoneKind[]) =>
      k.includes('boss_arena')
        ? svgIco('skull', 14)
        : k.includes('dungeon')
        ? svgIco('dragon', 14)
        : k.includes('warp_gate')
        ? svgIco('portal', 14)
        : k.includes('town') || k.includes('safe_hub')
        ? svgIco('town', 14)
        : svgIco('leaf', 14);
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
          ${isHere ? `<span class="wm-pin-here">${svgIco('pin', 12)} Bạn đang ở đây</span>` : ''}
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
              <div class="wm-map-frame ${this.mapZoom > 1.01 ? 'zoomed' : ''}" id="wm-map-frame" style="--pt-color:${pTab.themeColor}">
                <div class="wm-zoom-bar">
                  <button class="wm-zoom-btn" id="map-zoom-out" title="Thu nhỏ (−)">−</button>
                  <button class="wm-zoom-btn wm-zoom-pct" id="map-zoom-reset" title="Đặt lại 100%">${Math.round(Math.max(WM_MIN_ZOOM, this.mapZoom || 1) * 100)}%</button>
                  <button class="wm-zoom-btn" id="map-zoom-in" title="Phóng to (+)">+</button>
                </div>
                <div class="wm-map-inner" id="wm-map-inner" style="transform:translate(${wmPanX}px, ${wmPanY}px) scale(${Math.max(WM_MIN_ZOOM, this.mapZoom || 1)});transform-origin:center center;">
                  <img class="wm-map-img" src="${pTab.bgImage}?v=2" alt="${pTab.vietnameseName}" draggable="false" />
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
                  <span class="wm-badge gold">${svgIco('sword', 12)} ${sel.recommendedTier}</span>
                  <span class="wm-badge ${reqOk ? 'ok' : 'no'}">${reqOk ? `${svgIco('check', 12)} Đủ` : `${svgIco('close', 12)} Thiếu`} Sức mạnh: ${fmt(this.state.power)} / ${fmt(sel.minPower)}</span>
                  ${sel.hasSpaceport ? `<span class="wm-badge warp">${svgIco('rocket', 12)} Có phi thuyền</span>` : ''}
                </div>
                <div class="wm-info-row"><label>Quái</label><div class="wm-chips">${sel.mobs.map((m) => `<span class="wm-chip mob">${m}</span>`).join('')}</div></div>
                <div class="wm-info-row"><label>Boss</label><div class="wm-chips">${sel.bosses.length ? sel.bosses.map((b) => `<span class="wm-chip boss">${svgIco('skull', 12)} ${b}</span>`).join('') : '<span class="wm-muted">Không có Boss</span>'}</div></div>
                <div class="wm-info-row"><label>Rơi đồ</label><div class="wm-chips">${sel.lootHighlights.map((l) => `<span class="wm-chip loot">${l}</span>`).join('')}</div></div>
                <div class="wm-info-row"><label>Kích thước</label><b>${sel.worldSize.width} × ${sel.worldSize.height}</b></div>
                <div class="wm-info-row"><label>Phí dịch chuyển</label><b style="color:#fde047">${fmt(selCost)} Z</b></div>
                <button class="btn-gold wm-teleport-btn" id="btn-teleport" ${canPay ? '' : 'disabled'}>${isHereSel ? `${svgIco('pin', 14)} Bạn đang ở khu vực này` : `${svgIco('rocket', 14)} Dịch chuyển / Bay tới ngay`} · ${fmt(selCost)} Z</button>
                ${routes.length ? `<div class="wm-routes"><div class="wm-routes-title">TUYẾN PHI THUYỀN / CỔNG KHÔNG GIAN</div>${routes.map((r) => `<div class="wm-route"><b>${r.description}</b><small>${fmt(r.cost)} Z · Yêu cầu Bậc ${r.requiredPowerTier}</small></div>`).join('')}</div>` : ''}
              </div>
              <div class="wm-zone-list">${zoneListHtml}</div>
            </div>
          </div>
        </div>
      </div>
    `;
  }

export function wireWorldMapPanelEvents(this: WorldMapPanelHost, mount: HTMLElement): void {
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
        this.mapZoom = 1;
        wmPanX = 0;
        wmPanY = 0;
        const list = getWaypointsForPlanet(pid);
        if (!list.some((w) => w.id === this.selectedWaypointId)) {
          this.selectedWaypointId = (list.find((w) => w.id === this.state.zoneId) || list[0])?.id || '';
        }
        this.sound.click();
        this.renderPanel();
      })
    );
    const frame = mount.querySelector<HTMLElement>('#wm-map-frame');
    const inner = mount.querySelector<HTMLElement>('#wm-map-inner');
    const pctBtn = mount.querySelector<HTMLElement>('#map-zoom-reset');
    const applyZoomTransform = () => {
      this.mapZoom = Math.max(WM_MIN_ZOOM, Math.min(WM_MAX_ZOOM, Math.round((this.mapZoom || 1) * 100) / 100));
      clampWmPan(this.mapZoom, frame);
      if (inner) inner.style.transform = `translate(${wmPanX}px, ${wmPanY}px) scale(${this.mapZoom})`;
      if (pctBtn) pctBtn.textContent = `${Math.round(this.mapZoom * 100)}%`;
      frame?.classList.toggle('zoomed', this.mapZoom > 1.01);
    };
    applyZoomTransform();

    mount.querySelector('#map-zoom-in')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.mapZoom = (this.mapZoom || 1) + 0.3;
      applyZoomTransform();
    });
    mount.querySelector('#map-zoom-out')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.mapZoom = (this.mapZoom || 1) - 0.3;
      applyZoomTransform();
    });
    pctBtn?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.mapZoom = 1;
      wmPanX = 0;
      wmPanY = 0;
      applyZoomTransform();
    });

    if (frame) {
      frame.addEventListener(
        'wheel',
        (e) => {
          e.preventDefault();
          const delta = e.deltaY < 0 ? 0.22 : -0.22;
          this.mapZoom = (this.mapZoom || 1) + delta;
          applyZoomTransform();
        },
        { passive: false }
      );
      let dragging = false;
      let moved = false;
      let sx = 0;
      let sy = 0;
      let bx = 0;
      let by = 0;
      frame.addEventListener('pointerdown', (e) => {
        if ((e.target as HTMLElement).closest('.wm-zoom-bar')) return;
        if ((this.mapZoom || 1) <= 1.01) return;
        dragging = true;
        moved = false;
        sx = e.clientX;
        sy = e.clientY;
        bx = wmPanX;
        by = wmPanY;
        frame.classList.add('dragging');
      });
      const onMove = (e: PointerEvent) => {
        if (!dragging) return;
        const dx = e.clientX - sx;
        const dy = e.clientY - sy;
        if (Math.hypot(dx, dy) > 4) moved = true;
        wmPanX = bx + dx;
        wmPanY = by + dy;
        applyZoomTransform();
      };
      const onUp = () => {
        if (!dragging) return;
        dragging = false;
        frame.classList.remove('dragging');
        if (moved) {
          // Chặn click lạc vào ghim ngay sau khi vừa kéo bản đồ
          const swallow = (ev: MouseEvent) => {
            ev.stopPropagation();
            ev.preventDefault();
          };
          frame.addEventListener('click', swallow, { capture: true, once: true });
          setTimeout(() => frame.removeEventListener('click', swallow, { capture: true }), 80);
        }
      };
      window.addEventListener('pointermove', onMove);
      window.addEventListener('pointerup', onUp);
    }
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
}
