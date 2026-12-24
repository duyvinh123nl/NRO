import { RaceId } from '../../types';
import { getGearIconId } from '../../data/gameData';

export const fmt = (n: number) => Math.floor(n).toLocaleString('vi-VN');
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
export const getPortrait = (id: RaceId | 'krillin') => PORTRAIT_MAP[id] || '/assets/portraits/namek.jpg';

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
        <span>⚠️</span><span>${opts.title}</span>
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
