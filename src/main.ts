import './ui/styles.css';
import { createInitialState, EQUIP_SLOTS, getSkillsForRace, INITIAL_DRAGON_BALLS, INITIAL_QUESTS, TITLES } from './data/gameData';
import { SoundEngine } from './engine/sound';
import { World2D } from './engine/world2d';
import { HUDController } from './ui/hud';
import { LoginFlowController } from './ui/panels/loginFlow';
import { multiplayer, formatZoneChannelRoom } from './net/multiplayer';
import type { EquipSlot, RaceId } from './types';

const canvas = document.getElementById('world-canvas') as HTMLCanvasElement;
const hudRoot = document.getElementById('hud-root') as HTMLElement;
const labelsRoot = document.getElementById('world-labels') as HTMLElement;

const state = createInitialState();
const sound = new SoundEngine();
sound.sfxVol = state.settings.sfxVol / 100;
sound.setMusicVol(state.settings.musicVol / 100);
const unlockBgm = () => sound.unlockAndStartMusic();
window.addEventListener('pointerdown', unlockBgm, { once: true });
window.addEventListener('keydown', unlockBgm, { once: true });

let hud: HUDController;

const world = new World2D(canvas, state, sound, {
  onHudSync: (mobs, damages, minimap) => {
    hud?.updateProjections(mobs, damages, minimap);
  },
  onNotify: (msg, channel = 'Hệ thống') => {
    state.chat.push({ id: Date.now(), channel, text: msg, time: '' });
    hud?.refreshChat();
  },
  onStateChange: () => {
    hud?.refreshBars();
  },
});

// Broadcast chiêu thức địa phương sang các người chơi khác cùng phòng
const origTriggerSkill = world.triggerSkill.bind(world);
world.triggerSkill = (slotIndex, aimDir, targetPos) => {
  origTriggerSkill(slotIndex, aimDir, targetPos);
  if (multiplayer.connected) {
    multiplayer.sendSkill(slotIndex, aimDir?.dx ?? 1, aimDir?.dz ?? 0, targetPos?.x, targetPos?.z);
  }
};

// Gắn toàn bộ sự kiện Multiplayer thời gian thực (Socket.IO)
multiplayer.callbacks = {
  onRemotePlayers: (list) => world.setRemotePlayers(list),
  onPlayerJoined: (pl) => world.upsertRemotePlayer(pl),
  onPlayerMoved: (pl) => world.upsertRemotePlayer(pl),
  onPlayerLeft: (id) => world.removeRemotePlayer(id),
  onRemoteSkill: (ev) => world.playRemoteSkillFx(ev.id, ev.slotIndex, ev.dx, ev.dz, ev.tx, ev.tz),
  onChat: (msg) => {
    const ch = msg.channel === 'Thế giới' || msg.channel === 'Bang hội' || msg.channel === 'Hệ thống' ? msg.channel : 'Khu vực';
    state.chat.push({
      id: Date.now() + Math.random(),
      channel: ch,
      sender: msg.sender,
      text: msg.text,
      time: msg.time || '',
    });
    hud?.refreshChat();
  },
  onOnlineCount: (count) => {
    state.onlineCount = Math.max(1, count);
    hud?.setOnlineStatus(multiplayer.connected, state.onlineCount);
  },
  onConnectionChange: (connected) => {
    hud?.setOnlineStatus(connected, state.onlineCount);
  },
};

function resetToFreshStarter(playerName: string, race: RaceId) {
  state.playerName = playerName;
  state.race = race;
  state.tier = 0;
  state.tierLabel = 'Tân Thủ · Bậc 0';
  state.power = 0;
  state.potential = 0;
  state.scouterPower = 5;
  state.karma = 0;
  state.zeni = 0;
  state.diamonds = 0;
  state.hp = 150;
  state.maxHp = 150;
  state.ki = 100;
  state.maxKi = 100;
  state.statPoints = 0;
  state.stats = { str: 15, kiPow: 15, vit: 15, hpMaxStat: 150, kiMaxStat: 100 };
  // Xóa sạch trang bị, túi đồ và đệ tử cho tài khoản mới tinh!
  state.equipped = {};
  state.bag = [];
  state.activeDiscipleId = '';
  state.discipleMode = 'home';
  state.disciplePower = 0;
  state.discipleCombatPower = 0;
  state.discipleHp = 0;
  state.discipleMaxHp = 100;
  state.discipleKi = 0;
  state.discipleMaxKi = 100;
  state.discipleTrainPoints = 0;
  state.discipleShardsHeld = 0;
  state.disciples = state.disciples.map((d) => ({ ...d, shards: 0, unlocked: false }));
  state.activeTitle = TITLES[0];
  state.skills = getSkillsForRace(race);
  state.quests = INITIAL_QUESTS.map((q) => ({ ...q, progress: 0, done: false, claimed: false }));
  state.dragonBalls = INITIAL_DRAGON_BALLS.map((b) => ({ ...b, collected: false }));
  // Tài khoản mới vẫn được tặng bộ Tân Thủ + Bông tai Porata C1 để chơi ngay
  world.onStateReplaced();
  world.grantStarterGearIfNeeded();
}

function applySavedAccountState(saved: unknown, user?: { playerName?: string; race?: string; power?: number; zeni?: number }) {
  const race = ((user?.race || state.race || 'saiyan') as RaceId);
  const pname = user?.playerName || state.playerName;
  if (saved && typeof saved === 'object' && Object.keys(saved as object).length > 0) {
    const s = saved as Record<string, unknown>;
    if (typeof s.tier === 'number') state.tier = s.tier;
    if (typeof s.tierLabel === 'string') state.tierLabel = s.tierLabel;
    if (typeof s.hp === 'number') state.hp = s.hp;
    if (typeof s.maxHp === 'number') state.maxHp = s.maxHp;
    if (typeof s.ki === 'number') state.ki = s.ki;
    if (typeof s.maxKi === 'number') state.maxKi = s.maxKi;
    if (typeof s.power === 'number') state.power = s.power;
    if (typeof s.potential === 'number') state.potential = s.potential;
    if (typeof s.disciplePotential === 'number') state.disciplePotential = s.disciplePotential;
    if (s.mentorTree && typeof s.mentorTree === 'object') {
      state.mentorTree = s.mentorTree as typeof state.mentorTree;
    }
    if (typeof s.mentorBoughtPoints === 'number') {
      state.mentorBoughtPoints = s.mentorBoughtPoints;
    }
    if (typeof s.scouterPower === 'number') state.scouterPower = s.scouterPower;
    if (typeof s.karma === 'number') state.karma = s.karma;
    if (typeof s.zeni === 'number') state.zeni = s.zeni;
    if (typeof s.diamonds === 'number') state.diamonds = s.diamonds;
    if (typeof s.statPoints === 'number') state.statPoints = s.statPoints;
    if (s.stats && typeof s.stats === 'object') state.stats = { ...state.stats, ...(s.stats as typeof state.stats) };
    if (typeof s.activeDiscipleId === 'string') state.activeDiscipleId = s.activeDiscipleId;
    if (typeof s.discipleMode === 'string') state.discipleMode = s.discipleMode as typeof state.discipleMode;
    if (typeof s.disciplePower === 'number') state.disciplePower = s.disciplePower;
    if (typeof s.discipleCombatPower === 'number') state.discipleCombatPower = s.discipleCombatPower;
    if (typeof s.discipleTrainPoints === 'number') state.discipleTrainPoints = s.discipleTrainPoints;
    if (typeof s.discipleShardsHeld === 'number') state.discipleShardsHeld = s.discipleShardsHeld;
    if (Array.isArray(s.disciples)) state.disciples = s.disciples as typeof state.disciples;
    if (s.equipped && typeof s.equipped === 'object' && !Array.isArray(s.equipped)) {
      state.equipped = s.equipped as typeof state.equipped;
    } else if (Array.isArray(s.equipment)) {
      // Tự động chuyển save cũ (mảng equipment) sang bản đồ equipped[slot]
      const migrated: typeof state.equipped = {};
      for (const raw of s.equipment as Record<string, unknown>[]) {
        if (!raw || typeof raw !== 'object') continue;
        let slot = String(raw.slot || '');
        if (slot === 'wings') slot = 'wing';
        if ((EQUIP_SLOTS as readonly string[]).includes(slot)) migrated[slot as EquipSlot] = raw as never;
      }
      state.equipped = migrated;
    }
    if (typeof s.race === 'string') state.race = s.race as RaceId;
    if (s.gender === 'female' || s.gender === 'male') state.gender = s.gender;
    if (typeof s.playerName === 'string' && s.playerName.trim()) state.playerName = s.playerName;
    if (Array.isArray(s.bag)) state.bag = s.bag as typeof state.bag;
    if (Array.isArray(s.quests)) state.quests = s.quests as typeof state.quests;
    if (Array.isArray(s.dragonBalls)) state.dragonBalls = s.dragonBalls as typeof state.dragonBalls;
    state.skills = getSkillsForRace(state.race);
    // Giữ tương thích save cũ & khôi phục unlocked / level / masteryExp từng chiêu nếu save đã lưu
    if (Array.isArray(s.skills)) {
      const savedMap = new Map<string, { unlocked?: boolean; level?: number; masteryExp?: number }>();
      for (const rs of s.skills as { id?: string; unlocked?: boolean; level?: number; masteryExp?: number }[]) {
        if (rs && typeof rs.id === 'string') savedMap.set(rs.id, rs);
      }
      for (const sk of state.skills) {
        const sv = savedMap.get(sk.id);
        if (typeof sv?.unlocked === 'boolean') sk.unlocked = sv.unlocked || sk.unlocked;
        sk.level = Math.max(1, Math.min(7, Math.round(sv?.level ?? sk.level ?? 1)));
        sk.masteryExp = Math.max(0, Math.round(sv?.masteryExp ?? sk.masteryExp ?? 0));
      }
    }
    // Ghi nhận lại mốc chỉ số trang bị theo save vừa nạp, rồi tặng bộ Tân Thủ nếu tài khoản chưa có đồ
    world.onStateReplaced();
    world.grantStarterGearIfNeeded();
  } else if (user) {
    // Tài khoản mới đăng ký (chưa có savedState) -> khởi tạo hoàn toàn từ mốc 0 Tân Thủ!
    resetToFreshStarter(pname, race);
    void multiplayer.saveState(state);
  }
  if (user?.playerName) state.playerName = user.playerName;
  if (user?.race) {
    const prevRace = state.race;
    state.race = user.race as RaceId;
    if (prevRace !== state.race) {
      state.skills = getSkillsForRace(state.race);
    }
  }
  hud?.refreshBars();
}

let inWorld = false;

let lastZone = formatZoneChannelRoom(state.zoneId, state.channel);
window.setInterval(() => {
  if (!inWorld || !multiplayer.connected) return;
  const snap = world.getLocalSyncSnapshot();
  const roomKey = formatZoneChannelRoom(state.zoneId, state.channel);
  if (roomKey !== lastZone) {
    lastZone = roomKey;
    multiplayer.switchZone(roomKey, snap);
  } else {
    multiplayer.sendMove(snap);
  }
}, 70);

// Tự động lưu tiến độ nhân vật lên server mỗi 15 giây khi đang ở trong thế giới
window.setInterval(() => {
  if (inWorld && multiplayer.token && multiplayer.activeCharId) {
    void multiplayer.saveState(state);
  }
}, 15000);

window.addEventListener('beforeunload', () => {
  if (inWorld && multiplayer.token && multiplayer.activeCharId) {
    void multiplayer.saveState(state);
  }
});

const loginFlow = new LoginFlowController({
  onVisibilityChange: (open) => {
    if (open) {
      inWorld = false;
      state.activePanel = null;
      hud?.renderPanel();
    }
  },
  onEnterWorld: ({ mode, savedState, user, character }) => {
    if (mode === 'online') {
      applySavedAccountState(savedState, {
        playerName: character?.playerName ?? user?.playerName,
        race: character?.race ?? user?.race,
        power: character?.power ?? user?.power,
        zeni: character?.zeni ?? user?.zeni,
      });
      if (character?.gender === 'female' || character?.gender === 'male') {
        state.gender = character.gender;
      } else if (!state.gender) {
        state.gender = 'male';
      }
      hud?.updateAuthButton();
      inWorld = true;
      lastZone = formatZoneChannelRoom(state.zoneId, state.channel);
      multiplayer.connectSocket({
        zoneId: lastZone,
        playerName: state.playerName,
        race: state.race,
        snapshot: world.getLocalSyncSnapshot(),
      });
    } else {
      multiplayer.disconnect();
      inWorld = true;
      hud?.updateAuthButton();
      hud?.refreshBars();
    }
  },
});

async function handleSwitchCharacter() {
  if (inWorld && multiplayer.token && multiplayer.activeCharId) {
    await multiplayer.saveState(state);
  }
  inWorld = false;
  multiplayer.disconnect();
  void loginFlow.openCharacterSelect();
}

hud = new HUDController(hudRoot, labelsRoot, state, world, sound, {
  onAccountLoaded: (saved, user) => {
    applySavedAccountState(saved, user);
    inWorld = true;
    lastZone = formatZoneChannelRoom(state.zoneId, state.channel);
    multiplayer.connectSocket({
      zoneId: lastZone,
      playerName: state.playerName,
      race: state.race,
      snapshot: world.getLocalSyncSnapshot(),
    });
  },
  onSwitchCharacter: () => {
    void handleSwitchCharacter();
  },
});

void loginFlow.start();
