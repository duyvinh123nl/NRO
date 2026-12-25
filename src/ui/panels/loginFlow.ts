import { RACES } from '../../data/gameData';
import { getPowerTierInfo } from '../../data/powerTiers';
import { CharacterPreview2D } from '../../engine/characterPreview';
import {
  multiplayer,
  type CharacterSummary,
  type MultiplayerUser,
} from '../../net/multiplayer';
import type { RaceId } from '../../types';
import { fmt, fmtCompact, getPortrait, showInGameConfirm } from './uiHelpers';

export interface EnterWorldPayload {
  mode: 'online' | 'offline';
  savedState: unknown;
  user?: MultiplayerUser;
  character?: CharacterSummary;
}

export interface LoginFlowCallbacks {
  onEnterWorld: (payload: EnterWorldPayload) => void;
  onVisibilityChange?: (visible: boolean) => void;
}

const MAX_SLOTS = 4;
const TOKEN_KEY = 'nro_mp_token';

interface RaceStatBar {
  label: string;
  value: number;
}

interface RaceCreateCard {
  id: RaceId;
  label: string;
  planet: string;
  tag: string;
  color: string;
  desc: string;
  bars: RaceStatBar[];
}

const RACE_CREATE_CARDS: RaceCreateCard[] = [
  {
    id: 'saiyan',
    label: 'Xayda',
    planet: 'Hành Tinh Vegeta',
    tag: 'Sát thương · Chí mạng',
    color: '#fbbf24',
    desc: 'Bùng nổ cận chiến, chí mạng cực đại, hóa Super Saiyan & Khỉ Đột.',
    bars: [
      { label: 'Sức đánh', value: 96 },
      { label: 'Khí công', value: 78 },
      { label: 'Sinh lực', value: 84 },
      { label: 'Tốc độ', value: 82 },
    ],
  },
  {
    id: 'namek',
    label: 'Namek',
    planet: 'Hành Tinh Namek',
    tag: 'Hồi phục · Bền bỉ',
    color: '#4ade80',
    desc: 'Trị thương mạnh mẽ, giáp bền bỉ & dẫn dắt Đệ tử vượt trội.',
    bars: [
      { label: 'Sức đánh', value: 72 },
      { label: 'Khí công', value: 82 },
      { label: 'Sinh lực', value: 96 },
      { label: 'Khống chế', value: 86 },
    ],
  },
  {
    id: 'earth',
    label: 'Trái Đất',
    planet: 'Hành Tinh Trái Đất',
    tag: 'Toàn diện · Khống chế',
    color: '#38bdf8',
    desc: 'Kamehameha, Thái Dương Hạ San, Dịch Chuyển & Quả Cầu Kênh Khi.',
    bars: [
      { label: 'Sức đánh', value: 84 },
      { label: 'Khí công', value: 88 },
      { label: 'Sinh lực', value: 80 },
      { label: 'Khống chế', value: 94 },
    ],
  },
  {
    id: 'frieza',
    label: 'Frieza',
    planet: 'Đế Chế Frieza',
    tag: 'Khí công · Tầm xa',
    color: '#c084fc',
    desc: 'KI dồi dào, hồi chiêu cực nhanh, chưởng xuyên giáp & Golden Frieza.',
    bars: [
      { label: 'Sức đánh', value: 80 },
      { label: 'Khí công', value: 96 },
      { label: 'Sinh lực', value: 74 },
      { label: 'Tốc độ', value: 92 },
    ],
  },
];

// Inline SVG icons (ui-ux-pro-max: crisp vector icons, zero raw emojis)
const ICON_USER = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
const ICON_LOCK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>`;
const ICON_BOLT = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`;
const ICON_LOGOUT = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`;
const ICON_BACK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="15 18 9 12 15 6"/></svg>`;
const ICON_TRASH = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`;
const ICON_PLAY = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"/></svg>`;
const ICON_CHECK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;
const ICON_PLUS = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`;
const ICON_SPARK = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"/></svg>`;
const ICON_ROTATE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`;
const ICON_PIN = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>`;

function raceEmblemSvg(r: string): string {
  if (r === 'saiyan') {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2L14.8 8.5L21 9.2L16.2 13.8L17.6 20.5L12 17L6.4 20.5L7.8 13.8L3 9.2L9.2 8.5L12 2z"/></svg>`;
  }
  if (r === 'namek') {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c4.5 0 8 3.5 8 8 0 5.2-4.5 9-8 10-3.5-1-8-4.8-8-10 0-4.5 3.5-8 8-8z"/><path d="M12 8v8"/><path d="M8 12h8"/></svg>`;
  }
  if (r === 'earth') {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18"/><path d="M12 3a14 14 0 0 0 0 18"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 20 8 17 20 7 20 4 8 12 2"/><circle cx="12" cy="12" r="3"/></svg>`;
}

function escHtml(s: string): string {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function raceLabel(r: string): string {
  if (r === 'saiyan') return 'Xayda';
  if (r === 'namek') return 'Namek';
  if (r === 'earth') return 'Trái Đất';
  if (r === 'frieza') return 'Frieza';
  return RACES[r as RaceId]?.title || 'Xayda';
}

function raceColor(r: string): string {
  if (r === 'saiyan') return '#fbbf24';
  if (r === 'namek') return '#4ade80';
  if (r === 'earth') return '#38bdf8';
  if (r === 'frieza') return '#c084fc';
  return '#fbbf24';
}

type ScreenMode = 'checking' | 'auth' | 'select' | 'create';

export class LoginFlowController {
  private overlay: HTMLElement | null = null;
  private previews: CharacterPreview2D[] = [];
  private screen: ScreenMode = 'checking';
  private authTab: 'login' | 'register' = 'login';
  private authError = '';
  private busy = false;
  private selectedCharId = '';
  private createRace: RaceId = 'saiyan';
  private createGender: 'male' | 'female' = 'male';
  private createName = '';
  private createError = '';
  private visible = false;
  private callbacks: LoginFlowCallbacks;

  constructor(callbacks: LoginFlowCallbacks) {
    this.callbacks = callbacks;
  }

  public isOpen(): boolean {
    return this.visible;
  }

  public async start(): Promise<void> {
    this.showOverlay();
    this.screen = 'checking';
    this.authError = '';
    this.render();

    const savedToken = localStorage.getItem(TOKEN_KEY);
    if (savedToken) {
      multiplayer.token = savedToken;
      const me = await multiplayer.fetchMe();
      if (me.ok && me.user) {
        this.enterCharacterStage();
        return;
      }
      if (multiplayer.serverOnline) {
        localStorage.removeItem(TOKEN_KEY);
        multiplayer.token = null;
      } else {
        this.authError = 'Máy chủ đang ngoại tuyến. Bạn có thể bấm "Chơi nhanh (Offline)" ở góc dưới.';
      }
    }

    this.screen = 'auth';
    this.render();
  }

  /** Gọi từ Menu (Esc) -> "Đổi nhân vật" */
  public async openCharacterSelect(): Promise<void> {
    this.showOverlay();
    this.authError = '';
    this.createError = '';
    if (multiplayer.token) {
      this.screen = 'checking';
      this.render();
      const me = await multiplayer.fetchMe();
      if (me.ok && me.user) {
        this.enterCharacterStage();
        return;
      }
      if (multiplayer.serverOnline) {
        localStorage.removeItem(TOKEN_KEY);
        multiplayer.logout();
      }
    }
    this.screen = 'auth';
    this.render();
  }

  private enterCharacterStage(): void {
    const chars = multiplayer.characters || [];
    if (chars.length === 0) {
      this.screen = 'create';
      this.createRace = 'saiyan';
      this.createName = '';
      this.createError = '';
    } else {
      this.screen = 'select';
      this.selectedCharId =
        chars.find((c) => c.id === multiplayer.activeCharId)?.id || chars[0].id;
    }
    this.render();
  }

  private showOverlay(): void {
    if (!this.overlay) {
      const el = document.createElement('div');
      el.id = 'login-flow-overlay';
      el.className = 'lf-overlay';
      document.body.appendChild(el);
      this.overlay = el;
    }
    this.overlay.classList.remove('lf-hidden');
    if (!this.visible) {
      this.visible = true;
      document.body.classList.add('login-flow-open');
      this.callbacks.onVisibilityChange?.(true);
    }
  }

  public hideOverlay(): void {
    this.destroyPreviews();
    if (this.overlay) {
      this.overlay.classList.add('lf-hidden');
      this.overlay.innerHTML = '';
    }
    if (this.visible) {
      this.visible = false;
      document.body.classList.remove('login-flow-open');
      this.callbacks.onVisibilityChange?.(false);
    }
  }

  private destroyPreviews(): void {
    for (const p of this.previews) {
      try {
        p.dispose();
      } catch {
        /* ignore */
      }
    }
    this.previews = [];
  }

  private render(): void {
    if (!this.overlay) return;
    this.destroyPreviews();

    if (this.screen === 'checking') {
      this.overlay.innerHTML = `
        <div class="lf-bg lf-bg-focus"></div>
        <div class="lf-stage lf-center">
          <div class="lf-logo-wrap">
            <div class="lf-logo lf-logo-metal">
              <span class="lf-logo-gold" data-text="NGỌC RỒNG">NGỌC RỒNG</span>
              <span class="lf-logo-white" data-text="THẾ GIỚI MỞ">THẾ GIỚI MỞ</span>
            </div>
            <div class="lf-subtitle">Đang kết nối máy chủ &amp; kiểm tra phiên đăng nhập...</div>
          </div>
          <div class="lf-spinner" role="status" aria-label="Đang tải"></div>
        </div>`;
      return;
    }

    if (this.screen === 'auth') {
      this.renderAuthScreen();
      return;
    }

    if (this.screen === 'create') {
      this.renderCreateScreen();
      return;
    }

    this.renderSelectScreen();
  }

  // ============================ MÀN 1: ĐĂNG NHẬP / ĐĂNG KÝ ============================
  private renderAuthScreen(): void {
    if (!this.overlay) return;
    const isReg = this.authTab === 'register';
    this.overlay.innerHTML = `
      <div class="lf-bg lf-bg-clear"></div>
      <div class="lf-stage lf-auth-stage">
        <div class="lf-logo-wrap lf-auth-logo-wrap">
          <div class="lf-logo lf-logo-metal">
            <span class="lf-logo-gold" data-text="NGỌC RỒNG">NGỌC RỒNG</span>
            <span class="lf-logo-white" data-text="THẾ GIỚI MỞ">THẾ GIỚI MỞ</span>
          </div>
          <div class="lf-subtitle lf-auth-sub">2D OPEN WORLD MMORPG · BETA</div>
        </div>

        <div class="lf-glass-card lf-auth-card">
          <div class="lf-tabs" role="tablist" aria-label="Chế độ tài khoản">
            <button type="button" role="tab" aria-selected="${!isReg}" class="lf-tab ${!isReg ? 'active' : ''}" data-lf-tab="login">Đăng nhập</button>
            <button type="button" role="tab" aria-selected="${isReg}" class="lf-tab ${isReg ? 'active' : ''}" data-lf-tab="register">Đăng ký</button>
          </div>

          <form id="lf-auth-form" class="lf-form" autocomplete="on">
            <label class="lf-field">
              <span class="lf-field-label">Tên đăng nhập</span>
              <div class="lf-input-box">
                <span class="lf-input-ico">${ICON_USER}</span>
                <input id="lf-user" type="text" maxlength="24" autocomplete="username" placeholder="Tài khoản (3–24 ký tự)" required />
              </div>
            </label>
            <label class="lf-field">
              <span class="lf-field-label">Mật khẩu</span>
              <div class="lf-input-box">
                <span class="lf-input-ico">${ICON_LOCK}</span>
                <input id="lf-pass" type="password" maxlength="48" autocomplete="${isReg ? 'new-password' : 'current-password'}" placeholder="Mật khẩu (≥ 4 ký tự)" required />
              </div>
            </label>
            ${
              isReg
                ? `<label class="lf-field">
                    <span class="lf-field-label">Nhập lại mật khẩu</span>
                    <div class="lf-input-box">
                      <span class="lf-input-ico">${ICON_LOCK}</span>
                      <input id="lf-pass2" type="password" maxlength="48" autocomplete="new-password" placeholder="Xác nhận mật khẩu" required />
                    </div>
                  </label>`
                : ''
            }
            ${this.authError ? `<div class="lf-error" role="alert">${escHtml(this.authError)}</div>` : ''}
            <button type="submit" class="lf-btn-gold lf-btn-full" ${this.busy ? 'disabled' : ''}>
              ${this.busy ? 'Đang xử lý...' : isReg ? 'TẠO TÀI KHOẢN' : 'ĐĂNG NHẬP'}
            </button>
          </form>

          ${
            !isReg
              ? `<div class="lf-test-hint">
                  <span>Thử nghiệm: <b>test</b> / <b>123456</b></span>
                  <button type="button" class="lf-link-btn" id="lf-fill-test">Điền nhanh</button>
                </div>`
              : `<div class="lf-test-hint"><span>Mỗi tài khoản tạo tối đa <b>4 nhân vật</b> khác hành tinh.</span></div>`
          }
        </div>
      </div>

      <button type="button" class="lf-offline-btn" id="lf-offline-btn">
        <span class="lf-btn-ico">${ICON_BOLT}</span>
        <span>Chơi nhanh (Offline)</span>
      </button>`;

    this.overlay.querySelectorAll<HTMLElement>('[data-lf-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const t = btn.dataset.lfTab === 'register' ? 'register' : 'login';
        if (this.authTab !== t) {
          this.authTab = t;
          this.authError = '';
          this.render();
        }
      });
    });

    this.overlay.querySelector('#lf-fill-test')?.addEventListener('click', () => {
      const u = this.overlay?.querySelector<HTMLInputElement>('#lf-user');
      const p = this.overlay?.querySelector<HTMLInputElement>('#lf-pass');
      if (u) u.value = 'test';
      if (p) p.value = '123456';
      u?.focus();
    });

    this.overlay.querySelector('#lf-offline-btn')?.addEventListener('click', () => {
      this.hideOverlay();
      this.callbacks.onEnterWorld({ mode: 'offline', savedState: null });
    });

    this.overlay.querySelector('#lf-auth-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (this.busy) return;
      const u = (this.overlay?.querySelector<HTMLInputElement>('#lf-user')?.value || '').trim();
      const p = this.overlay?.querySelector<HTMLInputElement>('#lf-pass')?.value || '';
      const p2 = this.overlay?.querySelector<HTMLInputElement>('#lf-pass2')?.value || '';

      if (isReg && p !== p2) {
        this.authError = 'Mật khẩu xác nhận không khớp.';
        this.render();
        return;
      }

      this.busy = true;
      this.authError = '';
      this.render();

      const res = isReg
        ? await multiplayer.register(u, p)
        : await multiplayer.login(u, p);

      this.busy = false;
      if (res.ok && res.token && res.user) {
        localStorage.setItem(TOKEN_KEY, res.token);
        this.enterCharacterStage();
      } else {
        this.authError = res.error || 'Đăng nhập thất bại.';
        this.render();
      }
    });
  }

  // ============================ MÀN 2: CHỌN NHÂN VẬT (4 Ô) ============================
  private renderSelectScreen(): void {
    if (!this.overlay) return;
    const chars = multiplayer.characters || [];
    const sel = chars.find((c) => c.id === this.selectedCharId) || chars[0];
    if (!sel) {
      this.screen = 'create';
      this.render();
      return;
    }
    this.selectedCharId = sel.id;
    const tierInfo = getPowerTierInfo(sel.power || 0);
    const rCol = raceColor(sel.race);
    const username = multiplayer.user?.username || '';
    const emptySlots = Math.max(0, MAX_SLOTS - chars.length);

    const emptyCardsHtml = Array.from({ length: emptySlots }, (_, idx) => `
      <button type="button" class="lf-slot-card lf-slot-new" data-lf-goto-create="1">
        <span class="lf-plus-ico">${ICON_PLUS}</span>
        <div class="lf-slot-meta">
          <div class="lf-slot-name">
            <b>Tạo nhân vật mới</b>
            <span class="lf-slot-empty-tag">Ô trống #${chars.length + idx + 1}</span>
          </div>
          <div class="lf-slot-sub">Chọn 1 trong 4 hành tinh: Xayda · Namek · Trái Đất · Frieza</div>
        </div>
      </button>
    `).join('');

    this.overlay.innerHTML = `
      <div class="lf-bg lf-bg-focus"></div>
      <div class="lf-stage lf-select-stage">
        <header class="lf-top-bar">
          <div class="lf-logo lf-logo-metal sm">
            <span class="lf-logo-gold" data-text="NGỌC RỒNG">NGỌC RỒNG</span>
            <span class="lf-logo-white" data-text="THẾ GIỚI MỞ">THẾ GIỚI MỞ</span>
          </div>
          <div class="lf-acc-bar">
            <div class="lf-acc-pill">
              <span class="lf-acc-ico">${ICON_USER}</span>
              <span class="lf-acc-name"><b>${escHtml(username)}</b></span>
              <span class="lf-acc-count">${chars.length}/${MAX_SLOTS}</span>
            </div>
            <button type="button" class="lf-btn-ghost" id="lf-logout-btn">
              <span class="lf-btn-ico">${ICON_LOGOUT}</span>
              <span>Đăng xuất</span>
            </button>
          </div>
        </header>

        <div class="lf-select-grid">
          <section class="lf-glass-card lf-preview-panel" style="--race-col:${rCol}">
            <div class="lf-preview-badge-top">
              <span class="lf-race-pill" style="--race-col:${rCol}">
                <span class="lf-race-emblem">${raceEmblemSvg(sel.race)}</span>
                <span>Hành Tinh ${raceLabel(sel.race)}</span>
              </span>
            </div>

            <div class="lf-preview-stage">
              <div class="lf-preview-aura"></div>
              <div class="lf-hex-pedestal" aria-hidden="true">
                <div class="lf-hex-plate"></div>
                <div class="lf-hex-ring"></div>
              </div>
              <canvas id="lf-sel-canvas" width="224" height="224"></canvas>
              <div class="lf-drag-hint">
                <span class="lf-hint-ico">${ICON_ROTATE}</span>
                <span>Kéo để xoay nhân vật</span>
              </div>
            </div>

            <div class="lf-preview-info">
              <h2 class="lf-char-name">${escHtml(sel.playerName)}</h2>
              <div class="lf-tier-line">Bậc ${tierInfo.current.tier} · ${escHtml(tierInfo.current.name)}</div>
              <div class="lf-stat-chips">
                <div class="lf-chip">
                  <span>Sức mạnh</span>
                  <b class="lf-num">${fmt(sel.power || 0)}</b>
                </div>
                <div class="lf-chip">
                  <span>Zeni</span>
                  <b class="lf-num lf-gold-txt">${fmtCompact(sel.zeni || 0)}</b>
                </div>
                <div class="lf-chip">
                  <span>Khu vực</span>
                  <b class="lf-zone-txt"><span class="lf-pin-ico">${ICON_PIN}</span>${escHtml(sel.zoneName || 'Đảo Kame')}</b>
                </div>
              </div>
            </div>
          </section>

          <section class="lf-glass-card lf-slots-panel">
            <div class="lf-slots-head">
              <h3>CHỌN NHÂN VẬT</h3>
              <span class="lf-slots-badge">${chars.length} / ${MAX_SLOTS} Ô</span>
            </div>

            <div class="lf-slot-list" role="listbox" aria-label="Danh sách nhân vật">
              ${chars
                .map((c) => {
                  const active = c.id === sel.id;
                  const t = getPowerTierInfo(c.power || 0);
                  const col = raceColor(c.race);
                  return `
                    <button type="button" role="option" aria-selected="${active}" class="lf-slot-card ${active ? 'active' : ''}" data-lf-char="${escHtml(c.id)}" style="--race-col:${col}">
                      <div class="lf-slot-ava-wrap">
                        <img class="lf-slot-ava" src="${getPortrait((c.race as RaceId) || 'saiyan')}" alt="${escHtml(c.playerName)}" />
                      </div>
                      <div class="lf-slot-meta">
                        <div class="lf-slot-name">
                          <b>${escHtml(c.playerName)}</b>
                          <span class="lf-slot-race-tag">${raceLabel(c.race)}</span>
                        </div>
                        <div class="lf-slot-sub">Bậc ${t.current.tier} · SM <strong class="lf-num">${fmtCompact(c.power || 0)}</strong> · ${escHtml(c.zoneName || 'Đảo Kame')}</div>
                      </div>
                      ${active ? `<span class="lf-slot-check" aria-hidden="true">${ICON_CHECK}</span>` : ''}
                    </button>`;
                })
                .join('')}
              ${emptyCardsHtml}
            </div>

            ${this.authError ? `<div class="lf-error" role="alert">${escHtml(this.authError)}</div>` : ''}

            <div class="lf-select-actions">
              <button type="button" class="lf-btn-danger-sm" id="lf-delete-char" ${this.busy ? 'disabled' : ''}>
                <span class="lf-btn-ico">${ICON_TRASH}</span>
                <span>Xóa</span>
              </button>
              <button type="button" class="lf-btn-gold lf-btn-enter" id="lf-enter-world" ${this.busy ? 'disabled' : ''}>
                ${this.busy ? 'Đang vào thế giới...' : `<span class="lf-btn-ico">${ICON_PLAY}</span><span>VÀO THẾ GIỚI</span>`}
              </button>
            </div>
          </section>
        </div>
      </div>`;

    const canvas = this.overlay.querySelector<HTMLCanvasElement>('#lf-sel-canvas');
    if (canvas) {
      this.previews.push(new CharacterPreview2D(canvas, (sel.race as RaceId) || 'saiyan', false, undefined, sel.gender || 'male'));
    }

    this.overlay.querySelectorAll<HTMLElement>('[data-lf-char]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const cid = btn.dataset.lfChar || '';
        if (cid && cid !== this.selectedCharId) {
          this.selectedCharId = cid;
          this.authError = '';
          this.render();
        }
      });
    });

    this.overlay.querySelectorAll<HTMLElement>('[data-lf-goto-create]').forEach((btn) => {
      btn.addEventListener('click', () => {
        this.screen = 'create';
        this.createRace = 'saiyan';
        this.createName = '';
        this.createError = '';
        this.render();
      });
    });

    this.overlay.querySelector('#lf-logout-btn')?.addEventListener('click', () => {
      localStorage.removeItem(TOKEN_KEY);
      multiplayer.logout();
      this.screen = 'auth';
      this.authError = '';
      this.render();
    });

    this.overlay.querySelector('#lf-delete-char')?.addEventListener('click', () => {
      showInGameConfirm({
        title: 'Xóa nhân vật vĩnh viễn?',
        message: `Bạn có chắc muốn xóa nhân vật "${sel.playerName}" (${raceLabel(sel.race)} · SM ${fmt(sel.power || 0)})?\nHành động này không thể hoàn tác!`,
        confirmLabel: 'Xóa nhân vật',
        cancelLabel: 'Hủy',
        danger: true,
        onConfirm: () => {
          void (async () => {
            this.busy = true;
            this.render();
            const res = await multiplayer.deleteCharacter(sel.id);
            this.busy = false;
            if (res.ok) {
              this.authError = '';
              this.enterCharacterStage();
            } else {
              this.authError = res.error || 'Không thể xóa nhân vật.';
              this.render();
            }
          })();
        },
      });
    });

    this.overlay.querySelector('#lf-enter-world')?.addEventListener('click', async () => {
      if (this.busy) return;
      this.busy = true;
      this.authError = '';
      this.render();
      const res = await multiplayer.selectCharacter(sel.id);
      this.busy = false;
      if (res.ok) {
        this.hideOverlay();
        this.callbacks.onEnterWorld({
          mode: 'online',
          savedState: res.savedState ?? null,
          user: res.user || multiplayer.user || undefined,
          character: res.character || sel,
        });
      } else {
        this.authError = res.error || 'Không tải được dữ liệu nhân vật.';
        this.render();
      }
    });
  }

  // ============================ MÀN 3: TẠO NHÂN VẬT MỚI ============================
  private renderCreateScreen(): void {
    if (!this.overlay) return;
    const hasExisting = (multiplayer.characters || []).length > 0;
    const username = multiplayer.user?.username || '';
    const activeRace = RACE_CREATE_CARDS.find((r) => r.id === this.createRace) || RACE_CREATE_CARDS[0];

    this.overlay.innerHTML = `
      <div class="lf-bg lf-bg-focus"></div>
      <div class="lf-stage lf-create-stage">
        <header class="lf-top-bar">
          <div class="lf-logo lf-logo-metal sm">
            <span class="lf-logo-gold" data-text="TẠO">TẠO</span>
            <span class="lf-logo-white" data-text="NHÂN VẬT MỚI">NHÂN VẬT MỚI</span>
          </div>
          <div class="lf-acc-bar">
            <div class="lf-acc-pill">
              <span class="lf-acc-ico">${ICON_USER}</span>
              <span class="lf-acc-name"><b>${escHtml(username)}</b></span>
            </div>
            ${
              hasExisting
                ? `<button type="button" class="lf-btn-ghost" id="lf-back-select">
                    <span class="lf-btn-ico">${ICON_BACK}</span>
                    <span>Quay lại</span>
                  </button>`
                : `<button type="button" class="lf-btn-ghost" id="lf-logout-btn">
                    <span class="lf-btn-ico">${ICON_LOGOUT}</span>
                    <span>Đăng xuất</span>
                  </button>`
            }
          </div>
        </header>

        <div class="lf-glass-card lf-create-shell" style="--race-col:${activeRace.color}">
          <div class="lf-create-grid">
            <div class="lf-planet-col" role="radiogroup" aria-label="Chọn hành tinh">
              <div class="lf-col-label">CHỌN HÀNH TINH</div>
              <div class="lf-planet-list">
                ${RACE_CREATE_CARDS.map((rc) => {
                  const active = this.createRace === rc.id;
                  return `
                    <button type="button" role="radio" aria-checked="${active}" class="lf-planet-card ${active ? 'active' : ''}" data-lf-race="${rc.id}" style="--race-col:${rc.color}">
                      <div class="lf-planet-ava">
                        <img src="${getPortrait(rc.id)}" alt="${rc.label}" />
                      </div>
                      <div class="lf-planet-meta">
                        <div class="lf-planet-name">${rc.label}</div>
                        <div class="lf-planet-tag">${rc.tag}</div>
                      </div>
                      <span class="lf-planet-emblem">${raceEmblemSvg(rc.id)}</span>
                    </button>`;
                }).join('')}
              </div>
            </div>

            <div class="lf-create-center">
              <span class="lf-race-pill" style="--race-col:${activeRace.color}">
                <span class="lf-race-emblem">${raceEmblemSvg(activeRace.id)}</span>
                <span>${activeRace.planet}</span>
              </span>
              <div class="lf-preview-stage lf-create-preview-stage">
                <div class="lf-preview-aura"></div>
                <div class="lf-hex-pedestal" aria-hidden="true">
                  <div class="lf-hex-plate"></div>
                  <div class="lf-hex-ring"></div>
                </div>
                <canvas id="lf-create-canvas" width="212" height="212"></canvas>
              </div>
              <div class="lf-drag-hint">
                <span class="lf-hint-ico">${ICON_ROTATE}</span>
                <span>Kéo để xoay xem tạo hình</span>
              </div>
            </div>

            <div class="lf-create-detail">
              <div class="lf-detail-head">
                <h2 class="lf-detail-title">${activeRace.label}</h2>
                <span class="lf-detail-tag">${activeRace.tag}</span>
              </div>
              <p class="lf-detail-desc">${activeRace.desc}</p>

              <div class="lf-stat-bars">
                ${activeRace.bars
                  .map(
                    (b) => `
                  <div class="lf-sbar-row">
                    <div class="lf-sbar-head">
                      <span>${b.label}</span>
                      <b class="lf-num">${b.value}</b>
                    </div>
                    <div class="lf-sbar-track">
                      <div class="lf-sbar-fill" style="width:${b.value}%"></div>
                    </div>
                  </div>`
                  )
                  .join('')}
              </div>

              <form id="lf-create-form" class="lf-create-form">
                <div class="lf-field" style="margin-bottom:8px;">
                  <span class="lf-field-label">Giới tính</span>
                  <div class="lf-tabs" style="margin-top:4px;">
                    <button type="button" class="lf-tab ${this.createGender === 'male' ? 'active' : ''}" data-gender="male">♂ Nam</button>
                    <button type="button" class="lf-tab ${this.createGender === 'female' ? 'active' : ''}" data-gender="female">♀ Nữ</button>
                  </div>
                </div>
                <label class="lf-field lf-create-name-field">
                  <div class="lf-field-top">
                    <span class="lf-field-label">Tên nhân vật</span>
                    <span class="lf-char-count lf-num" id="lf-name-count">${this.createName.length}/18</span>
                  </div>
                  <div class="lf-input-box">
                    <span class="lf-input-ico">${ICON_USER}</span>
                    <input id="lf-char-name" type="text" maxlength="18" value="${escHtml(this.createName)}" placeholder="Nhập tên 3–18 ký tự (vd: SonGokuVN)" required />
                  </div>
                </label>
                ${this.createError ? `<div class="lf-error" role="alert">${escHtml(this.createError)}</div>` : ''}
                <button type="submit" class="lf-btn-gold lf-btn-full lf-btn-create" ${this.busy ? 'disabled' : ''}>
                  ${this.busy ? 'Đang khởi tạo...' : `<span class="lf-btn-ico">${ICON_SPARK}</span><span>TẠO &amp; VÀO GAME</span>`}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>`;

    const cv = this.overlay.querySelector<HTMLCanvasElement>('#lf-create-canvas');
    if (cv) {
      this.previews.push(new CharacterPreview2D(cv, activeRace.id, false, undefined, this.createGender));
    }

    this.overlay.querySelectorAll<HTMLButtonElement>('[data-gender]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const g = btn.dataset.gender === 'female' ? 'female' : 'male';
        if (g !== this.createGender) {
          this.createGender = g;
          this.render();
        }
      });
    });

    const nameInput = this.overlay.querySelector<HTMLInputElement>('#lf-char-name');
    const nameCount = this.overlay.querySelector<HTMLElement>('#lf-name-count');
    nameInput?.addEventListener('input', () => {
      this.createName = nameInput.value;
      if (nameCount) nameCount.textContent = `${this.createName.length}/18`;
    });

    this.overlay.querySelectorAll<HTMLElement>('[data-lf-race]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const r = btn.dataset.lfRace as RaceId;
        if (r && r !== this.createRace) {
          this.createRace = r;
          this.createError = '';
          this.render();
        }
      });
    });

    this.overlay.querySelector('#lf-back-select')?.addEventListener('click', () => {
      this.screen = 'select';
      this.createError = '';
      this.render();
    });

    this.overlay.querySelector('#lf-logout-btn')?.addEventListener('click', () => {
      localStorage.removeItem(TOKEN_KEY);
      multiplayer.logout();
      this.screen = 'auth';
      this.authError = '';
      this.render();
    });

    this.overlay.querySelector('#lf-create-form')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (this.busy) return;
      const pname = (this.overlay?.querySelector<HTMLInputElement>('#lf-char-name')?.value || '').replace(/\s+/g, ' ').trim();
      this.createName = pname;
      if (pname.length < 3 || pname.length > 18) {
        this.createError = 'Tên nhân vật cần từ 3 đến 18 ký tự.';
        this.render();
        return;
      }
      this.busy = true;
      this.createError = '';
      this.render();
      const res = await multiplayer.createCharacter(pname, this.createRace, this.createGender);
      this.busy = false;
      if (res.ok && res.character) {
        this.hideOverlay();
        this.callbacks.onEnterWorld({
          mode: 'online',
          savedState: null,
          user: res.user || multiplayer.user || undefined,
          character: res.character,
        });
      } else {
        this.createError = res.error || 'Không thể tạo nhân vật.';
        this.render();
      }
    });
  }
}
