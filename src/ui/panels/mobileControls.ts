import type { GameState } from '../../types';
import type { World2D } from '../../engine/world2d';
import { isSkillUnlockedByPower } from '../../data/gameData';
import { skillIcon } from './uiHelpers';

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
        <span>📱 Xoay ngang điện thoại để chơi dễ hơn</span>
        <button type="button" class="mob-rotate-close" id="mob-rotate-close" aria-label="Đóng">×</button>
      </div>

      <div class="mob-drawer-toggles">
        <button type="button" class="mob-mini-toggle" id="mob-toggle-chat" title="Bật/tắt khung Chat">💬</button>
        <button type="button" class="mob-mini-toggle" id="mob-toggle-quest" title="Bật/tắt Nhiệm vụ">📜</button>
      </div>

      <div class="mob-joy-zone" id="mob-joy-zone">
        <div class="mob-joy-base" id="mob-joy-base">
          <div class="mob-joy-knob" id="mob-joy-knob"></div>
        </div>
      </div>

      <div class="mob-combat-cluster" id="mob-combat-cluster">
        <div class="mob-util-row">
          <button type="button" class="mob-util-btn" id="mob-btn-fly" data-mob-act="fly" title="Bay (F)">✈<span>Bay</span></button>
          <button type="button" class="mob-util-btn" id="mob-btn-dash" data-mob-act="dash" title="Lướt (Shift)">💨<span>Lướt</span></button>
          <button type="button" class="mob-util-btn" id="mob-btn-senzu" data-mob-act="senzu" title="Đậu Thần (0)">🫘<span id="mob-senzu-cnt">0</span></button>
          <button type="button" class="mob-util-btn" id="mob-btn-npc" data-mob-act="interact" title="Tương tác NPC (G)">💬<span>NPC</span></button>
          <button type="button" class="mob-util-btn" id="mob-btn-tab" data-mob-act="target" title="Đổi mục tiêu (Tab)">🎯<span>M.Tiêu</span></button>
        </div>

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

    bindTap(this.root.querySelector('#mob-btn-atk'), () => this.world.triggerSkill(0));
    bindTap(this.root.querySelector('#mob-btn-page'), () => {
      this.page = this.page === 0 ? 1 : 0;
      const lbl = this.root.querySelector('#mob-page-lbl');
      if (lbl) lbl.textContent = this.page === 0 ? '2-5' : '6-9';
      this.lastIconsSig = '';
      this.sync(true);
    });

    this.root.querySelectorAll<HTMLElement>('[data-mob-arc]').forEach((btn) => {
      const idx = Number(btn.dataset.mobArc || 0);
      bindTap(btn, () => {
        const slotIndex = (this.page === 0 ? 1 : 5) + idx;
        this.world.triggerSkill(slotIndex);
      });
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

    bindTap(this.root.querySelector('#mob-toggle-chat'), () => {
      const on = document.body.classList.toggle('mob-chat-open');
      this.root.querySelector('#mob-toggle-chat')?.classList.toggle('active', on);
    });
    bindTap(this.root.querySelector('#mob-toggle-quest'), () => {
      const on = document.body.classList.toggle('mob-quest-open');
      this.root.querySelector('#mob-toggle-quest')?.classList.toggle('active', on);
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
    if (joy) joy.style.display = modalOpen ? 'none' : 'flex';
    if (combat) combat.style.display = modalOpen ? 'none' : 'flex';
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
