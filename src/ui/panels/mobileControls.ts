import type { GameState } from '../../types';
import type { World2D } from '../../engine/world2d';
import { isSkillUnlockedByPower } from '../../data/gameData';
import { skillIcon, uiIcon } from './uiHelpers';

const STORAGE_KEY = 'nro_mobile_controls';
const JOY_MAX_R = 52;
const JOY_DEADZONE = 0.12;

export function isMobileControlsEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const pref = localStorage.getItem(STORAGE_KEY);
    if (pref === 'on' || pref === '1') return true;
    if (pref === 'off' || pref === '0') return false;
  } catch {
    /* ignore */
  }
  const coarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
  const touch = (navigator.maxTouchPoints ?? 0) > 0;
  return coarse || touch || window.innerWidth <= 960;
}

export class MobileControls {
  private root: HTMLElement;
  private state: GameState;
  private world: World2D;
  private page = 0; // 0: slots 1..4 (phím 2..5), 1: slots 5..8 (phím 6..9)
  private joyPointerId: number | null = null;
  private joyBaseEl: HTMLElement | null = null;
  private joyKnobEl: HTMLElement | null = null;
  private rotateDismissed = false;
  private lastSyncAt = 0;
  private lastIconsSig = '';
  private active = false;
  private boundResize: () => void;

  constructor(root: HTMLElement, state: GameState, world: World2D) {
    this.root = root;
    this.state = state;
    this.world = world;
    this.boundResize = () => this.refreshVisibility();
    window.addEventListener('resize', this.boundResize);
    window.addEventListener('orientationchange', this.boundResize);
    this.mount();
    this.refreshVisibility();
  }

  private mount(): void {
    this.root.innerHTML = `
      <div class="mob-rotate-banner" id="mob-rotate-banner" style="display:none">
        <span>Xoay ngang điện thoại để chơi dễ hơn</span>
        <button type="button" class="mob-rotate-close" id="mob-rotate-close" aria-label="Đóng">×</button>
      </div>

      <div class="mob-joy-zone" id="mob-joy-zone">
        <div class="mob-joy-base" id="mob-joy-base">
          <div class="mob-joy-knob" id="mob-joy-knob"></div>
        </div>
      </div>

      <div class="mob-util-row" id="mob-util-row">
        <button type="button" class="mob-util-btn" id="mob-btn-fly" data-mob-act="fly" title="Bay (F)">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/></svg>
          <span>Bay</span>
        </button>
        <button type="button" class="mob-util-btn" id="mob-btn-dash" data-mob-act="dash" title="Lướt (Shift)">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h11m0 0-4-4m4 4-4 4M18 6l4 6-4 6"/></svg>
          <span>Lướt</span>
        </button>
        <button type="button" class="mob-util-btn" id="mob-btn-senzu" data-mob-act="senzu" title="Đậu Thần (0)">
          ${uiIcon('senzu', 15)}
          <span id="mob-senzu-cnt">0</span>
        </button>
        <button type="button" class="mob-util-btn" id="mob-btn-npc" data-mob-act="interact" title="Tương tác NPC (G)">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
          <span>NPC</span>
        </button>
        <button type="button" class="mob-util-btn" id="mob-btn-tab" data-mob-act="target" title="Đổi mục tiêu (Tab)">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>
          <span>M.Tiêu</span>
        </button>
      </div>

      <div class="mob-combat-cluster" id="mob-combat-cluster">
        <div class="mob-cancel-zone" id="mob-cancel-btn" style="display:none">✕ Hủy</div>
        <div class="mob-skill-arc">
          <button type="button" class="mob-sk-btn mob-sk-0" data-mob-arc="0"><span class="mob-sk-ico"></span><span class="mob-sk-cd"></span></button>
          <button type="button" class="mob-sk-btn mob-sk-1" data-mob-arc="1"><span class="mob-sk-ico"></span><span class="mob-sk-cd"></span></button>
          <button type="button" class="mob-sk-btn mob-sk-2" data-mob-arc="2"><span class="mob-sk-ico"></span><span class="mob-sk-cd"></span></button>
          <button type="button" class="mob-sk-btn mob-sk-3" data-mob-arc="3"><span class="mob-sk-ico"></span><span class="mob-sk-cd"></span></button>
          <button type="button" class="mob-page-btn" id="mob-btn-page" title="Đổi bộ chiêu 2–5 / 6–9">⇄<small id="mob-page-lbl">2-5</small></button>
          <button type="button" class="mob-atk-btn" id="mob-btn-atk" title="Đánh thường (1)">
            <span class="mob-sk-ico" id="mob-atk-ico">👊</span>
            <span class="mob-atk-lbl">ĐÁNH</span>
          </button>
          <div class="mob-aim-ring" id="mob-aim-ring" style="display:none">
            <div class="mob-aim-dot" id="mob-aim-dot"></div>
          </div>
        </div>
      </div>
    `;

    this.joyBaseEl = this.root.querySelector('#mob-joy-base');
    this.joyKnobEl = this.root.querySelector('#mob-joy-knob');
    this.wireJoystick();
    this.wireButtons();
  }

  private wireJoystick(): void {
    const zone = this.root.querySelector('#mob-joy-zone') as HTMLElement | null;
    if (!zone || !this.joyBaseEl || !this.joyKnobEl) return;

    const updateStick = (clientX: number, clientY: number) => {
      if (!this.joyBaseEl || !this.joyKnobEl) return;
      const rect = this.joyBaseEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let dx = clientX - cx;
      let dy = clientY - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > JOY_MAX_R) {
        dx = (dx / dist) * JOY_MAX_R;
        dy = (dy / dist) * JOY_MAX_R;
      }
      this.joyKnobEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0)`;
      const nx = dx / JOY_MAX_R;
      const nz = dy / JOY_MAX_R;
      const mag = Math.hypot(nx, nz);
      if (mag < JOY_DEADZONE) {
        this.world.setVirtualMove(0, 0);
      } else {
        // Chuẩn hóa 8 hướng mượt theo góc kéo
        this.world.setVirtualMove(nx / mag, nz / mag);
      }
    };

    const resetStick = () => {
      this.joyPointerId = null;
      if (this.joyKnobEl) this.joyKnobEl.style.transform = 'translate3d(0, 0, 0)';
      this.joyBaseEl?.classList.remove('active');
      this.world.setVirtualMove(0, 0);
    };

    zone.addEventListener('pointerdown', (e) => {
      if (this.joyPointerId !== null) return;
      e.preventDefault();
      e.stopPropagation();
      this.joyPointerId = e.pointerId;
      try { zone.setPointerCapture(e.pointerId); } catch { /* ignore */ }
      this.joyBaseEl?.classList.add('active');
      updateStick(e.clientX, e.clientY);
    });
    zone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== this.joyPointerId) return;
      e.preventDefault();
      updateStick(e.clientX, e.clientY);
    });
    const endHandler = (e: PointerEvent) => {
      if (e.pointerId !== this.joyPointerId) return;
      e.preventDefault();
      resetStick();
    };
    zone.addEventListener('pointerup', endHandler);
    zone.addEventListener('pointercancel', endHandler);
    zone.addEventListener('lostpointercapture', () => {
      if (this.joyPointerId !== null) resetStick();
    });
  }

  private wireButtons(): void {
    const bindTap = (el: Element | null, fn: () => void) => {
      if (!el) return;
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        el.classList.add('pressed');
        fn();
      });
      const clear = () => el.classList.remove('pressed');
      el.addEventListener('pointerup', clear);
      el.addEventListener('pointercancel', clear);
      el.addEventListener('pointerleave', clear);
    };

    // Cử chỉ kiểu Liên Quân cho nút chiêu & nút Đánh: Chạm nhanh tự nhắm mục tiêu · Giữ & Kéo định hướng · Kéo lên ✕ Hủy để hủy chiêu
    const cancelEl = this.root.querySelector('#mob-cancel-btn') as HTMLElement | null;
    const aimRing = this.root.querySelector('#mob-aim-ring') as HTMLElement | null;
    const aimDot = this.root.querySelector('#mob-aim-dot') as HTMLElement | null;
    const AIM_THRESHOLD = 14;
    const AIM_RING_R = 34;

    const bindAimSkill = (el: HTMLElement | null, getSlot: () => number) => {
      if (!el) return;
      let pid: number | null = null;
      let cx = 0;
      let cy = 0;
      let isAiming = false;
      let aimX = 0;
      let aimZ = 0;
      let overCancel = false;

      const isOverCancel = (x: number, y: number): boolean => {
        if (!cancelEl || cancelEl.style.display === 'none') return false;
        const r = cancelEl.getBoundingClientRect();
        return x >= r.left - 14 && x <= r.right + 14 && y >= r.top - 14 && y <= r.bottom + 14;
      };

      const cleanup = () => {
        pid = null;
        isAiming = false;
        overCancel = false;
        el.classList.remove('pressed', 'aiming');
        if (cancelEl) {
          cancelEl.style.display = 'none';
          cancelEl.classList.remove('hot');
        }
        if (aimRing) aimRing.style.display = 'none';
        this.world.clearMobileAimPreview();
      };

      el.addEventListener('pointerdown', (e) => {
        if (pid !== null) return;
        e.preventDefault();
        e.stopPropagation();
        pid = e.pointerId;
        try { el.setPointerCapture(e.pointerId); } catch { /* ignore */ }
        const r = el.getBoundingClientRect();
        cx = r.left + r.width / 2;
        cy = r.top + r.height / 2;
        isAiming = false;
        overCancel = false;
        el.classList.add('pressed');
        if (cancelEl) {
          cancelEl.style.display = 'flex';
          cancelEl.classList.remove('hot');
        }
      });

      el.addEventListener('pointermove', (e) => {
        if (e.pointerId !== pid) return;
        e.preventDefault();
        const dx = e.clientX - cx;
        const dy = e.clientY - cy;
        const dist = Math.hypot(dx, dy);
        overCancel = isOverCancel(e.clientX, e.clientY);
        cancelEl?.classList.toggle('hot', overCancel);

        if (dist > AIM_THRESHOLD) {
          isAiming = true;
          el.classList.add('aiming');
          aimX = dx / dist;
          aimZ = dy / dist;
          if (!overCancel) {
            this.world.setMobileAimPreview(getSlot(), aimX, aimZ);
          } else {
            this.world.clearMobileAimPreview();
          }
          if (aimRing && aimDot) {
            const arcRect = el.offsetParent?.getBoundingClientRect();
            if (arcRect) {
              aimRing.style.display = 'flex';
              aimRing.style.left = `${cx - arcRect.left}px`;
              aimRing.style.top = `${cy - arcRect.top}px`;
              const clamped = Math.min(dist, AIM_RING_R);
              aimDot.style.transform = `translate3d(${(aimX * clamped).toFixed(1)}px, ${(aimZ * clamped).toFixed(1)}px, 0)`;
            }
          }
        }
      });

      const finish = (e: PointerEvent, canceled: boolean) => {
        if (e.pointerId !== pid) return;
        e.preventDefault();
        const slot = getSlot();
        const shouldCancel = canceled || overCancel;
        const hadAim = isAiming;
        const fx = aimX;
        const fz = aimZ;
        cleanup();
        if (shouldCancel) return;
        if (hadAim) {
          this.world.castSkillWithTargetOrDir(slot, { dx: fx, dz: fz });
        } else {
          this.world.castSkillWithTargetOrDir(slot);
        }
      };

      el.addEventListener('pointerup', (e) => finish(e, false));
      el.addEventListener('pointercancel', (e) => finish(e, true));
    };

    bindAimSkill(this.root.querySelector('#mob-btn-atk'), () => 0);
    bindTap(this.root.querySelector('#mob-btn-page'), () => {
      this.page = this.page === 0 ? 1 : 0;
      const lbl = this.root.querySelector('#mob-page-lbl');
      if (lbl) lbl.textContent = this.page === 0 ? '2-5' : '6-9';
      this.lastIconsSig = '';
      this.sync(true);
    });

    this.root.querySelectorAll<HTMLElement>('[data-mob-arc]').forEach((btn) => {
      const idx = Number(btn.dataset.mobArc || 0);
      bindAimSkill(btn, () => (this.page === 0 ? 1 : 5) + idx);
    });

    bindTap(this.root.querySelector('[data-mob-act="fly"]'), () => this.world.toggleFly());
    bindTap(this.root.querySelector('[data-mob-act="dash"]'), () => this.world.triggerDash());
    bindTap(this.root.querySelector('[data-mob-act="senzu"]'), () => this.world.triggerSkill(9));
    bindTap(this.root.querySelector('[data-mob-act="interact"]'), () => this.world.interactNearestNpc());
    bindTap(this.root.querySelector('[data-mob-act="target"]'), () => this.world.cycleTargetMob());

    bindTap(this.root.querySelector('#mob-rotate-close'), () => {
      this.rotateDismissed = true;
      const b = this.root.querySelector('#mob-rotate-banner') as HTMLElement | null;
      if (b) b.style.display = 'none';
    });
  }

  public refreshVisibility(): void {
    this.active = isMobileControlsEnabled();
    document.body.classList.toggle('mobile-ui-active', this.active);
    this.root.style.display = this.active ? 'block' : 'none';
    if (!this.active) {
      this.world.setVirtualMove(0, 0);
      return;
    }
    const banner = this.root.querySelector('#mob-rotate-banner') as HTMLElement | null;
    if (banner) {
      const isPortrait = window.innerHeight > window.innerWidth && window.innerWidth <= 960;
      banner.style.display = isPortrait && !this.rotateDismissed ? 'flex' : 'none';
    }
    this.sync(true);
  }

  public sync(force = false): void {
    if (!this.active) return;
    const now = performance.now();
    if (!force && now - this.lastSyncAt < 95) return;
    this.lastSyncAt = now;

    // Ẩn cụm điều khiển cảm ứng khi đang mở Modal hoặc hộp thoại NPC
    const modalOpen = Boolean(this.state.activePanel);
    const joy = this.root.querySelector('#mob-joy-zone') as HTMLElement | null;
    const combat = this.root.querySelector('#mob-combat-cluster') as HTMLElement | null;
    const util = this.root.querySelector('#mob-util-row') as HTMLElement | null;
    if (joy) joy.style.display = modalOpen ? 'none' : 'flex';
    if (combat) combat.style.display = modalOpen ? 'none' : 'flex';
    if (util) util.style.display = modalOpen ? 'none' : 'flex';
    if (modalOpen && this.joyPointerId !== null) {
      this.joyPointerId = null;
      if (this.joyKnobEl) this.joyKnobEl.style.transform = 'translate3d(0, 0, 0)';
      this.world.setVirtualMove(0, 0);
      return;
    }

    // Cập nhật trạng thái Bay & số lượng Đậu Thần
    this.root.querySelector('#mob-btn-fly')?.classList.toggle('active', Boolean(this.state.flying));
    const senzuCnt = this.state.bag.find((b) => b.id === 'senzu')?.count ?? 0;
    const senzuEl = this.root.querySelector('#mob-senzu-cnt');
    if (senzuEl) senzuEl.textContent = String(senzuCnt);

    // Cập nhật icon 4 chiêu + nút Đánh khi đổi tộc / đổi trang / đổi hotbar
    const baseSlot = this.page === 0 ? 1 : 5;
    const atkSk = this.world.getSkillForSlot(0);
    const slots = [0, 1, 2, 3].map((i) => this.world.getSkillForSlot(baseSlot + i));
    const sig = `${this.state.race}|${this.page}|${atkSk?.id || ''}|${slots.map((s) => s?.id || '').join(',')}|${Math.floor(this.state.power / 1000)}`;
    if (sig !== this.lastIconsSig) {
      this.lastIconsSig = sig;
      const atkIco = this.root.querySelector('#mob-atk-ico');
      if (atkIco && atkSk) atkIco.innerHTML = skillIcon(atkSk.id, atkSk.icon, 34);
      this.root.querySelectorAll<HTMLElement>('[data-mob-arc]').forEach((btn, idx) => {
        const sk = slots[idx];
        const ico = btn.querySelector('.mob-sk-ico');
        if (!sk) {
          if (ico) ico.innerHTML = `<span class="mob-sk-empty">${baseSlot + idx + 1}</span>`;
          btn.classList.add('empty');
          btn.classList.remove('locked');
          return;
        }
        btn.classList.remove('empty');
        const unlocked = isSkillUnlockedByPower(sk.id, this.state.power);
        btn.classList.toggle('locked', !unlocked);
        if (ico) ico.innerHTML = skillIcon(sk.id, sk.icon, 28);
      });
    }

    // Cập nhật số giây hồi chiêu
    this.root.querySelectorAll<HTMLElement>('[data-mob-arc]').forEach((btn, idx) => {
      const cdEl = btn.querySelector('.mob-sk-cd') as HTMLElement | null;
      if (!cdEl) return;
      const cd = this.world.getSkillCooldown(baseSlot + idx);
      if (cd.rem > 0.05) {
        cdEl.style.display = 'flex';
        cdEl.textContent = cd.rem >= 1 ? String(Math.ceil(cd.rem)) : cd.rem.toFixed(1);
      } else {
        cdEl.style.display = 'none';
      }
    });
  }
}
