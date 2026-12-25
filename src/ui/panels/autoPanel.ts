import { AUTO_REVIVE_DIAMOND_COST, Rarity, type GameState } from '../../types';
import { raceDisplayName } from '../../data/gameData';
import type { World2D } from '../../engine/world2d';
import type { SoundEngine } from '../../engine/sound';
import { skillIcon, svgIco } from './uiHelpers';

export interface AutoPanelHost {
  state: GameState;
  world: World2D;
  sound: SoundEngine;
  autoTab: 'combat' | 'loot';
  renderPanel(): void;
  refreshBars(): void;
  headerHtml(title: string, extra?: string): string;
}

export function buildAutoSettingsPanel(this: AutoPanelHost): string {
    const cfg = this.world.autoSettings;
    const tabsHtml = `
      <div class="auto-tabs" role="tablist">
        <button class="auto-tab ${this.autoTab === 'combat' ? 'active' : ''}" data-auto-tab="combat">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/></svg>
          <span>CHIẾN ĐẤU</span>
        </button>
        <button class="auto-tab ${this.autoTab === 'loot' ? 'active' : ''}" data-auto-tab="loot">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.1" aria-hidden="true"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
          <span>NHẶT ĐỒ</span>
        </button>
      </div>`;

    let body = '';
    if (this.autoTab === 'combat') {
      const skillsHtml = this.state.skills
        .filter((sk) => sk.hotkey !== '0')
        .map((sk) => {
          const checked = sk.unlocked && this.world.isAutoSkillEnabled(sk.id);
          return `
            <label class="auto-skill-card ${checked ? 'is-on' : ''} ${sk.unlocked ? '' : 'locked'}" title="${sk.unlocked ? `${sk.name} · ${sk.kiCost} KI · CD ${sk.cooldown}s` : `Chưa mở khóa (${sk.unlockReq || 'Cần học sách'})`}">
              <input class="auto-sk-chk" type="checkbox" data-auto-skill="${sk.id}" ${checked ? 'checked' : ''} ${sk.unlocked ? '' : 'disabled'} />
              <span class="auto-sk-ico" style="--sk-col:${sk.color}">
                ${skillIcon(sk.id, sk.icon, 28)}
                ${sk.hotkey ? `<kbd class="auto-sk-key">${sk.hotkey}</kbd>` : ''}
              </span>
              <span class="auto-sk-meta">
                <b>${sk.name}</b>
                <small>${sk.unlocked ? `${sk.kiCost} KI · ${sk.cooldown}s` : 'Chưa mở khóa'}</small>
              </span>
              <span class="auto-sk-pill" aria-hidden="true">${sk.unlocked ? (checked ? 'ON' : 'OFF') : svgIco('lock', 12)}</span>
            </label>`;
        })
        .join('');

      body = `
        <div class="auto-sec">
          <div class="auto-sec-head">
            <span class="auto-sec-title"><span class="auto-step">01</span> CHIÊU THỨC TỰ ĐỘNG · ${raceDisplayName(this.state.race).toUpperCase()}</span>
            <span class="auto-sec-hint">Nhấn thẻ để bật / tắt</span>
          </div>
          <div class="auto-skill-grid">${skillsHtml}</div>
        </div>

        <div class="auto-two-col">
          <div class="auto-sec">
            <div class="auto-sec-head">
              <span class="auto-sec-title"><span class="auto-step">02</span> PHẠM VI ĐÁNH QUÁI</span>
              <b class="auto-val-badge" id="auto-range-val">${cfg.rangePx}px</b>
            </div>
            <input type="range" class="auto-slider" id="auto-range-slider" min="200" max="900" step="25" value="${cfg.rangePx}" />
            <div class="auto-presets">
              ${[
                [300, 'Gần 300'],
                [500, 'Vừa 500'],
                [750, 'Rộng 750'],
                [900, 'Toàn khu'],
              ]
                .map(
                  ([val, lbl]) =>
                    `<button class="auto-preset-btn ${cfg.rangePx === val ? 'active' : ''}" data-auto-range="${val}">${lbl}</button>`
                )
                .join('')}
            </div>
          </div>

          <div class="auto-sec">
            <div class="auto-sec-head">
              <span class="auto-sec-title"><span class="auto-step">03</span> MỤC TIÊU & NẠP KI</span>
            </div>
            <label class="auto-toggle-row">
              <span class="auto-toggle-copy">
                <b>Ưu tiên Tinh Anh / Boss</b>
                <small>Tự khóa mục tiêu mạnh trước</small>
              </span>
              <span class="auto-switch">
                <input type="checkbox" id="auto-prio-elite" ${cfg.prioritizeEliteBoss ? 'checked' : ''} />
                <span class="auto-switch-track"></span>
              </span>
            </label>
            <label class="auto-toggle-row">
              <span class="auto-toggle-copy">
                <b>Tự gồng Ki khi cạn</b>
                <small>Tự nạp khi hết bình Ki</small>
              </span>
              <span class="auto-switch">
                <input type="checkbox" id="auto-charge-ki" ${cfg.autoChargeKi ? 'checked' : ''} />
                <span class="auto-switch-track"></span>
              </span>
            </label>
          </div>
        </div>

        <div class="auto-sec">
          <div class="auto-sec-head">
            <span class="auto-sec-title"><span class="auto-step">04</span> TỰ ĐỘNG HỒI PHỤC</span>
            <span class="auto-sec-hint">Kéo về 0% để tắt</span>
          </div>
          <div class="auto-recover-grid">
            <div class="auto-recover-card hp">
              <div class="auto-rec-top">
                <span class="auto-rec-lbl">
                  <img class="auto-drop-ico" src="/assets/ui/drops/hp_pot.png" alt="" />
                  Hồi HP khi dưới
                </span>
                <b class="auto-rec-val hp" id="auto-hp-val">${cfg.hpRecoverPct}%</b>
              </div>
              <input type="range" class="auto-slider slider-hp" id="auto-hp-slider" min="0" max="95" step="5" value="${cfg.hpRecoverPct}" />
              <small class="auto-rec-hint">Ưu tiên Thuốc HP · dưới 25% tự ăn Đậu Thần</small>
            </div>
            <div class="auto-recover-card ki">
              <div class="auto-rec-top">
                <span class="auto-rec-lbl">
                  <img class="auto-drop-ico" src="/assets/ui/drops/ki_pot.png" alt="" />
                  Hồi KI khi dưới
                </span>
                <b class="auto-rec-val ki" id="auto-ki-val">${cfg.kiRecoverPct}%</b>
              </div>
              <input type="range" class="auto-slider slider-ki" id="auto-ki-slider" min="0" max="95" step="5" value="${cfg.kiRecoverPct}" />
              <small class="auto-rec-hint">Ưu tiên Bình KI · hết bình tự gồng Ki</small>
            </div>
          </div>
        </div>

        <div class="auto-sec auto-sec-revive">
          <label class="auto-toggle-row">
            <span class="auto-revive-left">
              <img class="auto-drop-ico lg" src="/assets/ui/drops/diamond.png" alt="" />
              <span class="auto-toggle-copy">
                <b>Tự động hồi sinh tại chỗ bằng Kim Cương</b>
                <small>Tiêu hao <b style="color:#38bdf8">${AUTO_REVIVE_DIAMOND_COST} KC/lần</b> · hết KC tự về Đảo Kame an toàn</small>
              </span>
            </span>
            <span class="auto-switch">
              <input type="checkbox" id="auto-revive-dia" ${cfg.autoReviveDiamond ? 'checked' : ''} />
              <span class="auto-switch-track"></span>
            </span>
          </label>
        </div>`;
    } else {
      const groupItems: [keyof typeof cfg.lootGroups, string, string, string][] = [
        ['currency', 'Vàng & Kim Cương', 'Zeni rơi & KC thưởng', '/assets/ui/drops/zeni.png'],
        ['consumables', 'Đậu Thần & Bình hồi', 'Đậu Thần · Thuốc HP · Bình KI', '/assets/ui/drops/senzu.png'],
        ['materials', 'Nguyên liệu & Capsule', 'Quặng · Đá rèn · Viên nang', '/assets/ui/drops/shard_forge.png'],
        ['dragonBalls', 'Ngọc Rồng (1–7 sao)', 'Tự thu thập Ngọc Rồng rơi', '/assets/ui/drops/dragon_ball.png'],
        ['disciples', 'Đệ Tử & Sách Chiêu', 'Trứng thường/thần · Mảnh · Sách', '/assets/ui/drops/egg_mythic.png'],
        ['skhChest', 'Rương Set Kích Hoạt', 'Rương SKH & đồ sự kiện', '/assets/ui/drops/skh_chest.png'],
      ];
      const rarities: [Rarity, string, string][] = [
        ['common', 'Thường', '#cbd5e1'],
        ['uncommon', 'Khá', '#4ade80'],
        ['rare', 'Hiếm', '#38bdf8'],
        ['epic', 'Sử Thi', '#c084fc'],
        ['legend', 'Huyền Thoại+', '#fbbf24'],
      ];
      body = `
        <div class="auto-sec auto-master-card ${cfg.autoLootEnabled ? 'is-on' : ''}">
          <label class="auto-toggle-row">
            <span class="auto-revive-left">
              <img class="auto-drop-ico lg" src="/assets/ui/drops/capsule.png" alt="" />
              <span class="auto-toggle-copy">
                <b>Tự động nhặt vật phẩm rơi</b>
                <small>Tự gom vật phẩm đã chọn xung quanh khi săn quái</small>
              </span>
            </span>
            <span class="auto-switch">
              <input type="checkbox" id="auto-loot-master" ${cfg.autoLootEnabled ? 'checked' : ''} />
              <span class="auto-switch-track"></span>
            </span>
          </label>
        </div>

        <div class="auto-sec ${cfg.autoLootEnabled ? '' : 'dimmed'}">
          <div class="auto-sec-head">
            <span class="auto-sec-title"><span class="auto-step">01</span> NHÓM VẬT PHẨM TỰ NHẶT</span>
          </div>
          <div class="auto-loot-grid">
            ${groupItems
              .map(
                ([k, lbl, sub, ico]) => `
                  <label class="auto-loot-card ${cfg.lootGroups[k] ? 'is-on' : ''}">
                    <img class="auto-drop-ico md" src="${ico}" alt="" />
                    <span class="auto-toggle-copy">
                      <b>${lbl}</b>
                      <small>${sub}</small>
                    </span>
                    <span class="auto-switch sm">
                      <input type="checkbox" data-auto-loot-group="${k}" ${cfg.lootGroups[k] ? 'checked' : ''} ${cfg.autoLootEnabled ? '' : 'disabled'} />
                      <span class="auto-switch-track"></span>
                    </span>
                  </label>`
              )
              .join('')}
          </div>
        </div>

        <div class="auto-sec ${cfg.autoLootEnabled ? '' : 'dimmed'}">
          <div class="auto-sec-head">
            <span class="auto-sec-title"><span class="auto-step">02</span> TRANG BỊ THEO PHẨM CHẤT</span>
          </div>
          <div class="auto-rarity-row">
            ${rarities
              .map(
                ([r, lbl, col]) => `
                  <label class="auto-rarity-chip ${cfg.lootGearRarity[r] ? 'is-on' : ''}" style="--rar-col:${col}">
                    <input type="checkbox" data-auto-loot-rarity="${r}" ${cfg.lootGearRarity[r] ? 'checked' : ''} ${cfg.autoLootEnabled ? '' : 'disabled'} />
                    <span class="auto-rarity-dot"></span>
                    <span>${lbl}</span>
                  </label>`
              )
              .join('')}
          </div>
        </div>

        <div class="auto-quick-bar">
          <button class="auto-qbtn" id="auto-loot-all">${svgIco('check', 13)} Chọn tất cả</button>
          <button class="auto-qbtn gold" id="auto-loot-rare">${svgIco('star', 13)} Chỉ nhặt đồ xịn (Hiếm+)</button>
        </div>`;
    }

    const statusBadge = `<span class="auto-status-pill ${this.state.autoFarm ? 'on' : 'off'}"><span class="auto-status-dot"></span>${this.state.autoFarm ? 'ĐANG CHẠY' : 'ĐANG TẮT'}</span>`;

    return `<div class="panel-box auto-modal-box">
      ${this.headerHtml('CÀI ĐẶT AUTO', statusBadge)}
      ${tabsHtml}
      <div class="panel-body auto-modal-body">${body}</div>
      <div class="auto-modal-foot">
        <span class="auto-save-note">${svgIco('check', 13)} Cấu hình tự động lưu</span>
        <div class="auto-foot-actions">
          <button class="auto-run-btn ${this.state.autoFarm ? 'stop' : 'start'}" id="auto-toggle-run">${this.state.autoFarm ? '⏹ TẮT AUTO FARM' : '▶ BẬT AUTO FARM'}</button>
          <button class="btn-ghost auto-close-btn" data-close="1">Đóng</button>
        </div>
      </div>
    </div>`;
  }

export function wireAutoPanelEvents(this: AutoPanelHost, mount: HTMLElement): void {
    // ---- Cài đặt Auto (2 tab: Chiến Đấu · Nhặt Đồ) ----
    mount.querySelectorAll('[data-auto-tab]').forEach((el) =>
      el.addEventListener('click', () => {
        this.autoTab = (el as HTMLElement).dataset.autoTab as 'combat' | 'loot';
        this.sound.click();
        this.renderPanel();
      })
    );
    mount.querySelectorAll<HTMLInputElement>('[data-auto-skill]').forEach((el) =>
      el.addEventListener('change', () => {
        const sid = el.dataset.autoSkill || '';
        const next = structuredClone(this.world.autoSettings);
        next.enabledSkills[sid] = el.checked;
        this.world.updateAutoSettings(next);
        const card = el.closest('.auto-skill-card');
        if (card) {
          card.classList.toggle('is-on', el.checked);
          const pill = card.querySelector('.auto-sk-pill');
          if (pill) pill.textContent = el.checked ? 'ON' : 'OFF';
        }
      })
    );
    const rangeSlider = mount.querySelector<HTMLInputElement>('#auto-range-slider');
    rangeSlider?.addEventListener('input', () => {
      const val = Number(rangeSlider.value);
      const lbl = mount.querySelector('#auto-range-val');
      if (lbl) lbl.textContent = `${val}px`;
      const next = structuredClone(this.world.autoSettings);
      next.rangePx = val;
      this.world.updateAutoSettings(next);
      mount.querySelectorAll<HTMLElement>('[data-auto-range]').forEach((b) =>
        b.classList.toggle('active', Number(b.dataset.autoRange) === val)
      );
    });
    mount.querySelectorAll<HTMLElement>('[data-auto-range]').forEach((el) =>
      el.addEventListener('click', () => {
        const val = Number(el.dataset.autoRange || 500);
        const next = structuredClone(this.world.autoSettings);
        next.rangePx = val;
        this.world.updateAutoSettings(next);
        this.sound.click();
        this.renderPanel();
      })
    );
    mount.querySelector<HTMLInputElement>('#auto-prio-elite')?.addEventListener('change', (e) => {
      const next = structuredClone(this.world.autoSettings);
      next.prioritizeEliteBoss = (e.target as HTMLInputElement).checked;
      this.world.updateAutoSettings(next);
    });
    mount.querySelector<HTMLInputElement>('#auto-charge-ki')?.addEventListener('change', (e) => {
      const next = structuredClone(this.world.autoSettings);
      next.autoChargeKi = (e.target as HTMLInputElement).checked;
      this.world.updateAutoSettings(next);
    });
    const hpSlider = mount.querySelector<HTMLInputElement>('#auto-hp-slider');
    hpSlider?.addEventListener('input', () => {
      const val = Number(hpSlider.value);
      const lbl = mount.querySelector('#auto-hp-val');
      if (lbl) lbl.textContent = `${val}%`;
      const next = structuredClone(this.world.autoSettings);
      next.hpRecoverPct = val;
      this.world.updateAutoSettings(next);
    });
    const kiSlider = mount.querySelector<HTMLInputElement>('#auto-ki-slider');
    kiSlider?.addEventListener('input', () => {
      const val = Number(kiSlider.value);
      const lbl = mount.querySelector('#auto-ki-val');
      if (lbl) lbl.textContent = `${val}%`;
      const next = structuredClone(this.world.autoSettings);
      next.kiRecoverPct = val;
      this.world.updateAutoSettings(next);
    });
    mount.querySelector<HTMLInputElement>('#auto-revive-dia')?.addEventListener('change', (e) => {
      const next = structuredClone(this.world.autoSettings);
      next.autoReviveDiamond = (e.target as HTMLInputElement).checked;
      this.world.updateAutoSettings(next);
    });
    mount.querySelector<HTMLInputElement>('#auto-loot-master')?.addEventListener('change', (e) => {
      const next = structuredClone(this.world.autoSettings);
      next.autoLootEnabled = (e.target as HTMLInputElement).checked;
      this.world.updateAutoSettings(next);
      this.renderPanel();
    });
    mount.querySelectorAll<HTMLInputElement>('[data-auto-loot-group]').forEach((el) =>
      el.addEventListener('change', () => {
        const k = el.dataset.autoLootGroup as keyof typeof this.world.autoSettings.lootGroups;
        const next = structuredClone(this.world.autoSettings);
        next.lootGroups[k] = el.checked;
        this.world.updateAutoSettings(next);
        el.closest('.auto-loot-card')?.classList.toggle('is-on', el.checked);
      })
    );
    mount.querySelectorAll<HTMLInputElement>('[data-auto-loot-rarity]').forEach((el) =>
      el.addEventListener('change', () => {
        const r = el.dataset.autoLootRarity as Rarity;
        const next = structuredClone(this.world.autoSettings);
        next.lootGearRarity[r] = el.checked;
        this.world.updateAutoSettings(next);
        el.closest('.auto-rarity-chip')?.classList.toggle('is-on', el.checked);
      })
    );
    mount.querySelector('#auto-loot-all')?.addEventListener('click', () => {
      const next = structuredClone(this.world.autoSettings);
      next.autoLootEnabled = true;
      next.lootGroups = { currency: true, consumables: true, materials: true, dragonBalls: true, disciples: true, skhChest: true };
      next.lootGearRarity = { common: true, uncommon: true, rare: true, epic: true, legend: true };
      this.world.updateAutoSettings(next);
      this.sound.click();
      this.renderPanel();
    });
    mount.querySelector('#auto-loot-rare')?.addEventListener('click', () => {
      const next = structuredClone(this.world.autoSettings);
      next.autoLootEnabled = true;
      next.lootGroups = { currency: true, consumables: true, materials: false, dragonBalls: true, disciples: true, skhChest: true };
      next.lootGearRarity = { common: false, uncommon: false, rare: true, epic: true, legend: true };
      this.world.updateAutoSettings(next);
      this.sound.click();
      this.renderPanel();
    });
    mount.querySelector('#auto-toggle-run')?.addEventListener('click', () => {
      this.state.autoFarm = !this.state.autoFarm;
      this.sound.click();
      this.refreshBars();
      this.renderPanel();
    });
}
