import { RaceId } from '../../types';
import { getGearIconId } from '../../data/gameData';

export const fmt = (n: number) => Math.floor(n).toLocaleString('vi-VN');

/** Bộ icon SVG nét mảnh đồng bộ toàn game (stroke-width 2, currentColor) — thay thế Emoji Windows */
export const UI_SVG = {
  sword: '<path d="M14.5 17.5L3 6V3h3l11.5 11.5"/><path d="M13 19l6-6"/><path d="M16 16l4 4"/><path d="M19 21l2-2"/>',
  fist: '<path d="M18 11V6a2 2 0 0 0-4 0"/><path d="M14 10V5a2 2 0 0 0-4 0v5"/><path d="M10 10V6a2 2 0 0 0-4 0v8"/><path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2a8 8 0 0 1-8-8v-2a2 2 0 0 1 4 0"/>',
  ki: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="M12 3v2"/><path d="M12 19v2"/><path d="M3 12h2"/><path d="M19 12h2"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
  heart: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
  crit: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4"/><path d="M12 18v4"/><path d="M2 12h4"/><path d="M18 12h4"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  skull: '<circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><path d="M8 20v2h8v-2"/><path d="M12.5 17l-.5-1-.5 1"/><path d="M16 20a2 2 0 0 0 1.56-3.25 8 8 0 1 0-11.12 0A2 2 0 0 0 8 20"/>',
  dragon: '<path d="M4 18c2-6 5-12 10-14 2 2 4 2 6 1-1 3-2 5-5 6 2 1 3 3 2 6-3-1-6 0-8 3-2-1-4-2-5-2z"/><circle cx="13" cy="8" r="1"/>',
  town: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h14V9.5"/><path d="M9 20v-6h6v6"/>',
  leaf: '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  portal: '<path d="M12 3a9 9 0 1 0 9 9"/><path d="M12 7a5 5 0 1 0 5 5"/><circle cx="12" cy="12" r="1.5"/>',
  pin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  refresh: '<polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>',
  warning: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  scroll: '<path d="M8 21h12a2 2 0 0 0 2-2v-2H10v2a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v3h4"/><path d="M19 17V5a2 2 0 0 0-2-2H4"/><path d="M15 8h-5"/><path d="M15 12h-5"/>',
  egg: '<path d="M12 22c4.5 0 7-3.6 7-8.5C19 7.8 15.5 2 12 2S5 7.8 5 13.5C5 18.4 7.5 22 12 22z"/>',
  sparkle: '<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/>',
  gift: '<polyline points="20 12 20 22 4 22 4 12"/><rect x="2" y="7" width="20" height="5"/><line x1="12" y1="22" x2="12" y2="7"/><path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"/><path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14.5 9.5c-.5-1-1.5-1.5-2.5-1.5-1.5 0-2.5.8-2.5 2s1 1.7 2.5 2 2.5.8 2.5 2-1 2-2.5 2c-1 0-2-.5-2.5-1.5"/><line x1="12" y1="6.5" x2="12" y2="17.5"/>',
  diamond: '<polygon points="6 3 18 3 22 9 12 22 2 9 6 3"/><line x1="2" y1="9" x2="22" y2="9"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  close: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/>',
  compass: '<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  bot: '<rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><path d="M12 7v4"/><line x1="8" y1="16" x2="8.01" y2="16"/><line x1="16" y1="16" x2="16.01" y2="16"/>',
  flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  crown: '<path d="M2 4l3 12h14l3-12-6 7-4-7-4 7-6-7z"/><line x1="3" y1="20" x2="21" y2="20"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
} as const;

export type UiSvgName = keyof typeof UI_SVG;

export const svgIco = (name: UiSvgName, size = 15, cls = ''): string =>
  `<svg class="ui-svg-ico${cls ? ` ${cls}` : ''}" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;vertical-align:-0.16em;flex-shrink:0" aria-hidden="true">${UI_SVG[name]}</svg>`;
export const fmtCompact = (n: number) => {
  const v = Math.floor(n);
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(2).replace(/\.00$/, '')}T`;
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2).replace(/\.00$/, '')}Tr`;
  if (v >= 100_000) return `${Math.round(v / 1_000)}K`;
  return v.toLocaleString('vi-VN');
};
const PORTRAIT_MAP: Record<RaceId | 'krillin', string> = {
  frieza: '/assets/portraits/frieza_sprite.png',
  saiyan: '/assets/portraits/goku_forged.png',
  namek: '/assets/portraits/namek.jpg',
  earth: '/assets/portraits/earth_sprite.png',
  krillin: '/assets/portraits/krillin.jpg',
};
const FEMALE_PORTRAIT_MAP: Partial<Record<RaceId, string>> = {
  saiyan: '/assets/portraits/saiyan_female.png',
  earth: '/assets/portraits/earth_female.png',
  namek: '/assets/portraits/namek_female.png',
  frieza: '/assets/portraits/frieza_female.png',
};

export const getPortrait = (id: RaceId | 'krillin', gender?: 'male' | 'female') => {
  if (gender === 'female' && id !== 'krillin' && FEMALE_PORTRAIT_MAP[id]) {
    return FEMALE_PORTRAIT_MAP[id]!;
  }
  return PORTRAIT_MAP[id] || '/assets/portraits/namek.jpg';
};

export const ITEM_ICON_SRC: Record<string, string> = {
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
  dragon_ball: '/assets/ui/drops/dragon_ball.png',
  dragon_ball_1: '/assets/ui/drops/dragon_ball_1.png',
  dragon_ball_2: '/assets/ui/drops/dragon_ball_2.png',
  dragon_ball_3: '/assets/ui/drops/dragon_ball_3.png',
  dragon_ball_4: '/assets/ui/drops/dragon_ball_4.png',
  dragon_ball_5: '/assets/ui/drops/dragon_ball_5.png',
  dragon_ball_6: '/assets/ui/drops/dragon_ball_6.png',
  dragon_ball_7: '/assets/ui/drops/dragon_ball_7.png',
};
export const dragonBallImg = (star: number, cls = 'rdr-ball-ico sm') =>
  `<img class="${cls}" src="/assets/ui/drops/dragon_ball_${Math.max(1, Math.min(7, Math.round(star)))}.png" onerror="this.onerror=null;this.src='/assets/ui/drops/dragon_ball.png'" alt="Ngọc Rồng ${star} Sao" />`;
export const uiIcon = (key: string, size = 16) =>
  `<img class="ui-ico" src="${ITEM_ICON_SRC[key] || ITEM_ICON_SRC.zeni}" style="width:${size}px;height:${size}px" alt="" />`;
export const itemIcon = (id: string, fallback: string, size = 16) =>
  ITEM_ICON_SRC[id]
    ? `<img class="ui-ico" src="${ITEM_ICON_SRC[id]}" style="width:${size}px;height:${size}px" alt="" />`
    : fallback;
export const SKILL_ICON_SRC: Record<string, string> = {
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
export const skillIcon = (id: string, fallback: string, size = 24) =>
  SKILL_ICON_SRC[id]
    ? `<img class="ui-ico" src="${SKILL_ICON_SRC[id]}" style="width:${size}px;height:${size}px;border-radius:3px" alt="" />`
    : fallback;

/** Icon ảnh thật /assets/ui/gear/<id>.png cho trang bị, tự fallback emoji nếu ảnh lỗi/không tồn tại */
export const gearIconHtml = (iconId: string | null, fallbackEmoji: string, size = 32) => {
  const fs = Math.max(12, Math.round(size * 0.72));
  if (!iconId) {
    return `<span class="gear-ico-fallback" style="font-size:${fs}px;line-height:1">${fallbackEmoji}</span>`;
  }
  return `<span class="gear-ico" style="width:${size}px;height:${size}px"><span class="gear-ico-fallback" style="display:none;font-size:${fs}px;line-height:1">${fallbackEmoji}</span><img src="/assets/ui/gear/${iconId}.png" alt="" draggable="false" onerror="this.style.display='none';if(this.previousElementSibling)this.previousElementSibling.style.display='inline-flex'" /></span>`;
};

/** Lấy id icon gear (cho tooltip/ô túi) từ một BagItem */
export const bagGearIconId = (b: { id: string; category: string; gearId?: string }): string | null => {
  if (b.gearId) return getGearIconId(b.gearId);
  if (b.category === 'gear') return getGearIconId(b.id.endsWith('.png') ? b.id : b.id.startsWith('gear_') ? b.id : `gear_${b.id}`);
  return getGearIconId(b.id);
};

export function showInGameConfirm(opts: {
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  onConfirm: () => void;
}): void {
  document.getElementById('nro-ingame-confirm')?.remove();
  const overlay = document.createElement('div');
  overlay.id = 'nro-ingame-confirm';
  overlay.style.cssText =
    'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(4,8,18,0.72);font-family:"Be Vietnam Pro",system-ui,sans-serif;';
  const accent = opts.danger ? '#ef4444' : '#f59e0b';
  const btnBg = opts.danger
    ? 'linear-gradient(180deg,#ef4444,#b91c1c)'
    : 'linear-gradient(180deg,#f59e0b,#d97706)';
  overlay.innerHTML = `
    <div style="width:min(400px,92vw);background:linear-gradient(180deg,#111a2e,#0a1020);border:1px solid ${accent}88;border-radius:12px;box-shadow:0 18px 48px rgba(0,0,0,0.65);overflow:hidden;color:#f1f5f9;">
      <div style="padding:12px 16px;background:rgba(255,255,255,0.03);border-bottom:1px solid rgba(148,163,184,0.14);font-weight:800;font-size:14px;color:${opts.danger ? '#fca5a5' : '#fde047'};display:flex;align-items:center;gap:8px;">
        ${svgIco('warning', 16)}<span>${opts.title}</span>
      </div>
      <div style="padding:14px 16px;font-size:13px;line-height:1.55;color:#cbd5e1;white-space:pre-line;">${opts.message}</div>
      <div style="padding:10px 16px 14px;display:flex;justify-content:flex-end;gap:8px;">
        <button id="nro-cf-cancel" style="padding:7px 14px;border-radius:7px;border:1px solid rgba(148,163,184,0.3);background:rgba(30,41,59,0.85);color:#cbd5e1;font-weight:700;font-size:12.5px;cursor:pointer;">${opts.cancelLabel ?? 'Hủy'}</button>
        <button id="nro-cf-ok" style="padding:7px 16px;border-radius:7px;border:none;background:${btnBg};color:#fff;font-weight:800;font-size:12.5px;cursor:pointer;box-shadow:0 4px 14px ${accent}44;">${opts.confirmLabel ?? 'Xác nhận'}</button>
      </div>
    </div>`;
  const close = () => {
    window.removeEventListener('keydown', onKey, true);
    overlay.remove();
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      e.stopPropagation();
      close();
    }
  };
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });
  overlay.querySelector('#nro-cf-cancel')?.addEventListener('click', close);
  overlay.querySelector('#nro-cf-ok')?.addEventListener('click', () => {
    close();
    opts.onConfirm();
  });
  window.addEventListener('keydown', onKey, true);
  document.body.appendChild(overlay);
}
