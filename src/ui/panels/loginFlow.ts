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

const RACE_CREATE_CARDS: {
  id: RaceId;
  label: string;
  tag: string;
  color: string;
  desc: string;
  stats: string;
}[] = [
  {
    id: 'saiyan',
    label: 'Xayda',
    tag: 'Sát thương · Chí mạng',
    color: '#fbbf24',
    desc: 'Bùng nổ sát thương cận chiến, biến Super Saiyan & Khỉ Đột.',
    stats: 'HP 150 · KI 100 · ST 15',
  },
  {
    id: 'namek',
    label: 'Namek',
    tag: 'Hồi phục · Bền bỉ',
    color: '#4ade80',
    desc: 'Trị thương mạnh mẽ, chống chịu tốt & tối ưu nuôi Đệ tử.',
    stats: 'HP 150 · KI 100 · Thủ cao',
  },
  {
    id: 'earth',
    label: 'Trái Đất',
    tag: 'Toàn diện · Khống chế',
    color: '#38bdf8',
    desc: 'Kamehameha, Thái Dương Hạ San, Dịch Chuyển & Quả Cầu Kênh Khi.',
    stats: 'HP 150 · KI 100 · Linh hoạt',
  },
  {
    id: 'frieza',
    label: 'Frieza',
    tag: 'Khí công · Tầm xa',
    color: '#c084fc',
    desc: 'KI dồi dào, hồi chiêu nhanh, chưởng xuyên giáp & Golden Frieza.',
    stats: 'HP 150 · KI 100 · Hồi nhanh',
  },
];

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
        <div class="lf-bg"></div>
        <div class="lf-stage lf-center">
          <div class="lf-logo-wrap">
            <div class="lf-logo">NGỌC RỒNG <span>THẾ GIỚI MỞ</span></div>
            <div class="lf-subtitle">Đang kiểm tra phiên đăng nhập...</div>
          </div>
          <div class="lf-spinner"></div>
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
      <div class="lf-bg"></div>
      <div class="lf-stage lf-auth-stage">
        <div class="lf-logo-wrap">
          <div class="lf-logo">NGỌC RỒNG <span>THẾ GIỚI MỞ</span></div>
          <div class="lf-subtitle">2D TOP-DOWN OPEN WORLD · PHIÊN BẢN BETA</div>
        </div>

        <div class="lf-glass-card lf-auth-card">
          <div class="lf-tabs">
            <button type="button" class="lf-tab ${!isReg ? 'active' : ''}" data-lf-tab="login">Đăng nhập</button>
            <button type="button" class="lf-tab ${isReg ? 'active' : ''}" data-lf-tab="register">Đăng ký</button>
          </div>

          <form id="lf-auth-form" class="lf-form" autocomplete="on">
            <label class="lf-field">
              <span>Tên đăng nhập</span>
              <input id="lf-user" type="text" maxlength="24" autocomplete="username" placeholder="Nhập tài khoản (3–24 ký tự)" required />
            </label>
            <label class="lf-field">
              <span>Mật khẩu</span>
              <input id="lf-pass" type="password" maxlength="48" autocomplete="${isReg ? 'new-password' : 'current-password'}" placeholder="Nhập mật khẩu (≥ 4 ký tự)" required />
            </label>
            ${
              isReg
                ? `<label class="lf-field">
                    <span>Nhập lại mật khẩu</span>
                    <input id="lf-pass2" type="password" maxlength="48" autocomplete="new-password" placeholder="Xác nhận mật khẩu" required />
                  </label>`
                : ''
            }
            ${this.authError ? `<div class="lf-error">${escHtml(this.authError)}</div>` : ''}
            <button type="submit" class="lf-btn-gold lf-btn-full" ${this.busy ? 'disabled' : ''}>
              ${this.busy ? 'Đang xử lý...' : isReg ? 'TẠO TÀI KHOẢN' : 'ĐĂNG NHẬP'}
            </button>
          </form>

          ${
            !isReg
              ? `<div class="lf-test-hint">
                  <span>Tài khoản thử nghiệm: <b>test</b> / <b>123456</b></span>
                  <button type="button" class="lf-link-btn" id="lf-fill-test">Điền nhanh</button>
                </div>`
              : `<div class="lf-test-hint"><span>Sau khi đăng ký bạn sẽ tạo tối đa 4 nhân vật trên tài khoản.</span></div>`
          }
        </div>

        <button type="button" class="lf-offline-btn" id="lf-offline-btn">
          ⚡ Chơi nhanh (Offline)
        </button>
      </div>`;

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

  // ============================ MÀN 2A: CHỌN NHÂN VẬT ============================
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

    this.overlay.innerHTML = `
      <div class="lf-bg"></div>
      <div class="lf-stage lf-select-stage">
        <div class="lf-top-bar">
          <div class="lf-logo sm">NGỌC RỒNG <span>THẾ GIỚI MỞ</span></div>
          <div class="lf-acc-bar">
            <span class="lf-acc-name">Tài khoản: <b>${escHtml(username)}</b> (${chars.length}/${MAX_SLOTS})</span>
            <button type="button" class="lf-btn-ghost" id="lf-logout-btn">Đăng xuất</button>
          </div>
        </div>

        <div class="lf-select-grid">
          <div class="lf-glass-card lf-preview-panel">
            <div class="lf-preview-stage">
              <div class="lf-preview-glow" style="--race-col:${rCol}"></div>
              <canvas id="lf-sel-canvas" width="220" height="220"></canvas>
              <div class="lf-drag-hint">Kéo để xoay nhân vật</div>
            </div>
            <div class="lf-preview-info">
              <div class="lf-char-title-row">
                <h2>${escHtml(sel.playerName)}</h2>
                <span class="lf-race-pill" style="color:${rCol};border-color:${rCol}55">${raceLabel(sel.race)}</span>
              </div>
              <div class="lf-tier-line">Bậc ${tierInfo.current.tier} · ${escHtml(tierInfo.current.name)}</div>
              <div class="lf-stat-chips">
                <div class="lf-chip"><span>Sức mạnh</span><b>${fmt(sel.power || 0)}</b></div>
                <div class="lf-chip"><span>Zeni</span><b style="color:#fde047">${fmtCompact(sel.zeni || 0)}</b></div>
                <div class="lf-chip"><span>Vị trí</span><b>${escHtml(sel.zoneName || 'Đảo Kame')}</b></div>
              </div>
            </div>
          </div>

          <div class="lf-glass-card lf-slots-panel">
            <div class="lf-slots-head">
              <h3>CHỌN NHÂN VẬT</h3>
              <span>${chars.length} / ${MAX_SLOTS} ô</span>
            </div>

            <div class="lf-slot-list">
              ${chars
                .map((c) => {
                  const active = c.id === sel.id;
                  const t = getPowerTierInfo(c.power || 0);
                  const col = raceColor(c.race);
                  return `
                    <button type="button" class="lf-slot-card ${active ? 'active' : ''}" data-lf-char="${escHtml(c.id)}">
                      <img class="lf-slot-ava" src="${getPortrait((c.race as RaceId) || 'saiyan')}" alt="" />
                      <div class="lf-slot-meta">
                        <div class="lf-slot-name">
                          <b>${escHtml(c.playerName)}</b>
                          <span style="color:${col}">${raceLabel(c.race)}</span>
                        </div>
                        <div class="lf-slot-sub">Bậc ${t.current.tier} · SM ${fmtCompact(c.power || 0)} · ${escHtml(c.zoneName || 'Đảo Kame')}</div>
                      </div>
                      ${active ? '<span class="lf-slot-check">✓</span>' : ''}
                    </button>`;
                })
                .join('')}

              ${
                emptySlots > 0
                  ? `<button type="button" class="lf-slot-card lf-slot-new" id="lf-goto-create">
                      <span class="lf-plus-ico">+</span>
                      <div class="lf-slot-meta">
                        <b>Tạo nhân vật mới</b>
                        <div class="lf-slot-sub">Còn trống ${emptySlots} ô nhân vật</div>
                      </div>
                    </button>`
                  : ''
              }
            </div>

            ${this.authError ? `<div class="lf-error">${escHtml(this.authError)}</div>` : ''}

            <div class="lf-select-actions">
              <button type="button" class="lf-btn-danger-sm" id="lf-delete-char" ${this.busy ? 'disabled' : ''}>
                🗑 Xóa nhân vật
              </button>
              <button type="button" class="lf-btn-gold lf-btn-enter" id="lf-enter-world" ${this.busy ? 'disabled' : ''}>
                ${this.busy ? 'Đang tải...' : '▶ VÀO THẾ GIỚI'}
              </button>
            </div>
          </div>
        </div>
      </div>`;

    const canvas = this.overlay.querySelector<HTMLCanvasElement>('#lf-sel-canvas');
    if (canvas) {
      this.previews.push(new CharacterPreview2D(canvas, (sel.race as RaceId) || 'saiyan'));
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

    this.overlay.querySelector('#lf-goto-create')?.addEventListener('click', () => {
      this.screen = 'create';
      this.createRace = 'saiyan';
      this.createName = '';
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

  // ============================ MÀN 2B: TẠO NHÂN VẬT MỚI ============================
  private renderCreateScreen(): void {
    if (!this.overlay) return;
    const hasExisting = (multiplayer.characters || []).length > 0;
    const username = multiplayer.user?.username || '';

    this.overlay.innerHTML = `
      <div class="lf-bg"></div>
      <div class="lf-stage lf-create-stage">
        <div class="lf-top-bar">
          <div class="lf-logo sm">TẠO <span>NHÂN VẬT MỚI</span></div>
          <div class="lf-acc-bar">
            <span class="lf-acc-name">Tài khoản: <b>${escHtml(username)}</b></span>
            ${
              hasExisting
                ? `<button type="button" class="lf-btn-ghost" id="lf-back-select">← Quay lại</button>`
                : `<button type="button" class="lf-btn-ghost" id="lf-logout-btn">Đăng xuất</button>`
            }
          </div>
        </div>

        <div class="lf-glass-card lf-create-card">
          <div class="lf-race-grid">
            ${RACE_CREATE_CARDS.map((rc) => {
              const active = this.createRace === rc.id;
              return `
                <button type="button" class="lf-race-card ${active ? 'active' : ''}" data-lf-race="${rc.id}" style="--race-col:${rc.color}">
                  <div class="lf-race-preview-wrap">
                    <canvas class="lf-race-canvas" data-race-canvas="${rc.id}" width="116" height="116"></canvas>
                  </div>
                  <div class="lf-race-name" style="color:${rc.color}">${rc.label}</div>
                  <div class="lf-race-tag">${rc.tag}</div>
                  <div class="lf-race-desc">${rc.desc}</div>
                  <div class="lf-race-stats">${rc.stats}</div>
                </button>`;
            }).join('')}
          </div>

          <form id="lf-create-form" class="lf-create-footer">
            <div class="lf-create-input-wrap">
              <label for="lf-char-name">Tên nhân vật (3–18 ký tự)</label>
              <input id="lf-char-name" type="text" maxlength="18" value="${escHtml(this.createName)}" placeholder="Ví dụ: SonGokuVN" required />
            </div>
            <button type="submit" class="lf-btn-gold lf-btn-create" ${this.busy ? 'disabled' : ''}>
              ${this.busy ? 'Đang tạo...' : '✨ TẠO & VÀO GAME'}
            </button>
          </form>
          ${this.createError ? `<div class="lf-error">${escHtml(this.createError)}</div>` : ''}
        </div>
      </div>`;

    this.overlay.querySelectorAll<HTMLCanvasElement>('[data-race-canvas]').forEach((cv) => {
      const r = (cv.dataset.raceCanvas || 'saiyan') as RaceId;
      this.previews.push(new CharacterPreview2D(cv, r));
    });

    const nameInput = this.overlay.querySelector<HTMLInputElement>('#lf-char-name');
    nameInput?.addEventListener('input', () => {
      this.createName = nameInput.value;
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
      const res = await multiplayer.createCharacter(pname, this.createRace);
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
