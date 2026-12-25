export type RaceId = 'saiyan' | 'frieza' | 'namek' | 'earth';

export type PanelId =
  | null
  | 'inventory'
  | 'skills'
  | 'quests'
  | 'worldmap'
  | 'radar'
  | 'economy'
  | 'senzu_tree'
  | 'auto_settings'
  | 'mentor_tree'
  | 'channels'
  | 'menu'
  | 'options';

export type InventoryTab = 'bag' | 'stats' | 'appearance' | 'fashion' | 'disciple';
export type DiscipleSubTab = 'stats' | 'gear' | 'reserve';
export type DiscipleFaction = 'saiyan' | 'namek' | 'earth' | 'frieza' | 'majin';
export type DiscipleSkillKind = 'melee' | 'ki' | 'support' | 'ultimate';
export interface DiscipleSkillSlot {
  /** 0..3 tương ứng Ô chiêu 1..4 */
  slot: number;
  id: string;
  name: string;
  /** Tên hành tinh / hệ (Xayda, Namek, Trái Đất, Frieza) */
  planet: string;
  kind: DiscipleSkillKind;
  kiCost: number;
  cooldown: number;
  desc: string;
  color: string;
}
export interface DiscipleTrainAlloc {
  hp: number;
  ki: number;
  atk: number;
}
export type SkillCategory = 'support' | 'ki' | 'melee' | 'transform' | 'books';
export type OptionTab = 'game' | 'ui' | 'overhead' | 'graphics' | 'audio' | 'keys';
export type GraphicsPreset = 'high' | 'light' | 'ultralight';
export type DiscipleMode = 'follow' | 'protect' | 'attack' | 'home';
export type Rarity = 'common' | 'uncommon' | 'rare' | 'epic' | 'legend';

export interface RaceInfo {
  id: RaceId;
  name: string;
  title: string;
  bodyColor: number;
  accentColor: number;
  hairColor: number;
  auraColor: number;
  transformAuraColor: number;
  hasTail: boolean;
  bonusDesc: string;
}

export interface CoreStats {
  str: number;      // Sức mạnh (cận chiến)
  kiPow: number;    // Khí công
  vit: number;      // Sức bền
  hpMaxStat: number;
  kiMaxStat: number;
}

/** 11 ô trang bị trên Paperdoll lục giác */
export type EquipSlot =
  | 'armor' // Áo giáp
  | 'pants' // Quần chiến đấu
  | 'gloves' // Găng tay
  | 'boots' // Giày chiến đấu
  | 'radar' // Máy dò / Rađa
  | 'fashion' // Cải trang
  | 'potara' // Bông tai Porata
  | 'aura' // Hào quang
  | 'wing' // Lưng / Đeo lưng
  | 'pet' // Thú cưng
  | 'mount' // Thú cưỡi / Phi thuyền
  | 'special_aura' // Hào quang đặc biệt
  | 'core'; // Lõi năng lượng

/** Bản đồ trang bị đang mặc theo slot */
export type EquippedMap = Partial<Record<EquipSlot, EquipmentItem>>;

export type GearTierId = 'tan_thu' | 'vai_tho' | 'luong_long' | 'kaio' | 'than_linh' | 'huy_diet';

export interface EquipmentItem {
  slot: EquipSlot | string;
  slotLabel: string;
  name: string;
  setName?: string;
  rarity: Rarity;
  powerBonus: number;
  enhance?: number;
  icon: string;
  desc: string;
  /** ID món trong NRO_EQUIPMENT_CATALOG (equipmentData.ts) — dùng để tra chỉ số & icon khi mặc */
  gearId?: string;
  /** Bậc trang bị (Tân Thủ / Vải Thô / Lưỡng Long / Kaio / Thần Linh / Hủy Diệt) */
  tier?: GearTierId;
  /** Tộc được mặc ('all' = mọi tộc) */
  requiredRace?: RaceId | 'all';
  /** Set Kích Hoạt (SKH) nếu thuộc bộ */
  setId?: 'songoku' | 'kakarot' | 'pikkoro' | 'frieza';
  setPieces?: number;
  setBonusDesc?: string;
}

export interface LootEntry {
  id: string;
  name: string;
  icon: string;
  rarity: Rarity;
  category: 'gear' | 'consumable' | 'material' | 'bag' | 'zeni';
  count: number;
  desc: string;
  gearId?: string;
}

export interface LootBagView {
  id: string;
  sourceName: string;
  isBoss: boolean;
  items: LootEntry[];
}

export interface NpcDialogueView {
  npcId: string;
  speakerName: string;
  title: string;
  line: string;
  questState: 'none' | 'offer' | 'in_progress' | 'complete';
  quest: QuestDef | null;
  actions: { id: string; label: string; description?: string }[];
}

export interface BagItem {
  id: string;
  name: string;
  category: 'gear' | 'consumable' | 'material' | 'bag';
  count: number;
  rarity: Rarity;
  icon: string;
  desc: string;
  /** ID món trang bị trong NRO_EQUIPMENT_CATALOG */
  gearId?: string;
  /** Dữ liệu gốc của trang bị không thuộc catalog (đồ khởi đầu) để mặc lại được sau khi tháo */
  equipData?: EquipmentItem;
  /** Bậc trang bị (nếu là trang bị catalog) */
  tier?: GearTierId;
}

export interface SkillDef {
  id: string;
  name: string;
  category: SkillCategory;
  icon: string;
  kiCost: number;
  cooldown: number;
  mastery: number; // 0..5
  maxMastery: number;
  desc: string;
  color: string;
  unlocked: boolean;
  unlockReq?: string;
  powerMult?: number;
  bookPriceZeni?: number;
  bookPriceDiamond?: number;
  transformTier?: number;
  level?: number; // Cấp bậc skill hiện tại (1..7, mặc định 1)
  maxLevel?: number; // Cấp tối đa (7)
  masteryExp?: number; // Kinh nghiệm Độ Thông Thạo chiêu thức (mặc định 0)
  castType?: string; // Cơ chế tung chiêu: Cận chiến, Định hướng (Giữ ngắm), Chọn vùng AoE (Giữ), ...
  rangeLabel?: string; // Tầm ảnh hưởng, vd: 'Tầm ném 18m · Nổ 8m'
  damageLabel?: string; // Hiệu quả / sát thương, vd: '290% Sức đánh'
  hotkey?: string; // Phím tắt hiển thị ('1'..'9', 'Y', 'F', 'C')
}

export interface DiscipleDef {
  id: string;
  name: string;
  race: string;
  role: string;
  rarity: Rarity;
  shards: number;
  shardsRequired: number;
  skillName: string;
  passiveName: string;
  color: string;
  unlocked: boolean;
  source?: string;
  /** Sức mạnh riêng của đệ tử (đồng bộ với state.disciplePower khi ra trận) */
  power?: number;
  /** Hệ / hành tinh gốc: quyết định pool chiêu + sprite + hợp thể */
  faction?: DiscipleFaction;
  /** Nguồn gốc: đệ cổ điển / trứng thường / trứng xịn */
  origin?: 'classic' | 'egg_normal' | 'egg_mythic';
  /** 4 ô chiêu thức (null = chưa mở khóa) */
  skills?: (DiscipleSkillSlot | null)[];
  /** Điểm huấn luyện đã cộng theo từng chỉ số */
  trainAlloc?: DiscipleTrainAlloc;
  /** Trang bị riêng của đệ tử (9 ô) */
  equipped?: EquippedMap;
  /** Thể lực hiện tại / tối đa */
  stamina?: number;
  maxStamina?: number;
  /** Khóa bộ sprite trong /assets/sprites/disciples/<sprite>/ */
  sprite?: string;
  /** URL ảnh đại diện */
  portrait?: string;
  /** Mô tả nội tại hợp thể riêng (3 đệ thần thoại) */
  fusionPerk?: 'mabuu_jin' | 'broly' | 'super_buu';
}

export interface DragonBallState {
  star: number;
  name: string;
  zone: string;
  channel: string;
  x: number;
  z: number;
  collected: boolean;
}

export interface WaypointDef {
  id: string;
  name: string;
  region: string;
  minPower: number;
  cost: number;
  mapX: number; // 0..100 %
  mapY: number; // 0..100 %
  kind: 'town' | 'dungeon' | 'warp' | 'boss' | 'shop' | 'bank' | 'auction' | 'craft';
  major?: boolean;
  sceneTheme: 'hang-rong' | 'kame' | 'namek' | 'desert' | 'mountain';
}

export interface QuestRewardItem {
  id: string;
  name: string;
  icon: string;
  rarity: Rarity;
  category: 'gear' | 'consumable' | 'material' | 'bag';
  count: number;
  desc: string;
}

export interface QuestDef {
  id: string;
  chapter: number;
  title: string;
  type: 'main' | 'side' | 'contract';
  zone: string;
  objective: string;
  storyIntro?: string;
  storyComplete?: string;
  npcName?: string;
  progress: number;
  target: number;
  rewardZeni: number;
  rewardPower: number;
  rewardDiamonds?: number;
  rewardItems?: QuestRewardItem[];
  rewardTitle?: string;
  reward?: string;
  done: boolean;
  claimed?: boolean;
  unlocked?: boolean;
  nextQuestId?: string;
}

export interface ChatMessage {
  id: number;
  channel: 'Hệ thống' | 'Thế giới' | 'Khu vực' | 'Bang hội';
  sender?: string;
  text: string;
  time: string;
}

export interface GameSettings {
  rightClickMove: boolean;
  autoAim: boolean;
  autoTarget: boolean;
  keepTargetOnGround: boolean;
  typewriterDialogue: boolean;
  largePanels: boolean;
  showFps: boolean;
  overheadSelfName: boolean;
  overheadSelfHp: boolean;
  overheadPlayerName: boolean;
  overheadPlayerHp: boolean;
  overheadMobName: boolean;
  overheadMobHp: boolean;
  overheadNpcName: boolean;
  graphicsPreset: GraphicsPreset;
  fpsLimit: 30 | 60 | 0;
  lighting: boolean;
  cameraEffects: boolean;
  otherPlayerSkills: 'always' | 'crowded' | 'hidden';
  worldZoom: number;
  musicVol: number;
  sfxVol: number;
  keybinds: Record<string, string>;
}

export interface MobHudProjection {
  id: string;
  name: string;
  hp: number;
  maxHp: number;
  x: number;
  y: number;
  visible: boolean;
  isBoss: boolean;
  targeted: boolean;
}

export interface FloatingDamage {
  id: number;
  text: string;
  x: number;
  y: number;
  color: string;
  life: number;
  isCrit: boolean;
  /** Phân loại chữ bay để tạo kiểu riêng cho +SM / +TN */
  kind?: 'dmg' | 'sm' | 'tn';
}

export interface MinimapSnapshot {
  playerX: number;
  playerZ: number;
  playerYaw: number;
  mobs: { x: number; z: number; isBoss: boolean }[];
  balls: { x: number; z: number; star: number }[];
  disciple: { x: number; z: number } | null;
  caveX: number;
  caveZ: number;
  fps: number;
  /** Tên hành tinh & khu vực hiện tại (hiện trên khung minimap) */
  planetId?: string;
  planetName?: string;
  zoneName?: string;
  /** NPC quanh khu vực */
  npcs?: { x: number; z: number; name: string }[];
  /** Người chơi online quanh khu vực */
  players?: { x: number; z: number }[];
  /** Cổng chuyển khu vực kế tiếp (kèm hướng đi) */
  portals?: { x: number; z: number; label: string; angle: number }[];
}

export type Gender = 'male' | 'female';

export interface GameState {
  playerName: string;
  race: RaceId;
  gender?: Gender;
  tier: number;
  tierLabel: string;
  power: number;
  /** Tiềm năng tích lũy của người chơi (từ đánh quái / đệ tử chia sẻ) */
  potential?: number;
  scouterPower: number;
  karma: number;
  zeni: number;
  diamonds: number;
  hp: number;
  maxHp: number;
  ki: number;
  maxKi: number;
  flying: boolean;
  charging: boolean;
  guarding: boolean;
  transformed: boolean;
  fused: boolean;
  autoFarm: boolean;
  autoFarmRadius: number;
  channel: string;
  zoneId: string;
  zoneName: string;
  zoneSubtitle: string;
  isSafe: boolean;
  weather: string;
  onlineCount: number;
  statPoints: number;
  stats: CoreStats;
  /** Trang bị đang mặc theo từng slot (armor / pants / gloves / boots / radar / fashion / potara / aura / wing / pet / mount) */
  equipped: EquippedMap;
  bag: BagItem[];
  showFashion: boolean;
  activeTitle: string;
  activeFrame: string;
  skills: SkillDef[];
  activeDiscipleId: string;
  discipleMode: DiscipleMode;
  disciplePower: number;
  /** Tiềm năng tích lũy của đệ tử đang ra trận */
  disciplePotential?: number;
  discipleCombatPower: number;
  discipleHp: number;
  discipleMaxHp: number;
  discipleKi: number;
  discipleMaxKi: number;
  discipleTrainPoints: number;
  discipleShardsHeld: number;
  /** Thể lực đệ tử đang ra trận */
  discipleStamina: number;
  discipleMaxStamina: number;
  /** Các mốc cảnh giới đã nhận quà đột phá (1 lần) */
  claimedPowerTiers?: number[];
  /** Đệ tử đang ra trận có bị cạn thể lực (hiện bong bóng xin đậu thần) */
  discipleHungry?: boolean;
  disciples: DiscipleDef[];
  quests: QuestDef[];
  dragonBalls: DragonBallState[];
  radarRange: 160 | 320 | 640;
  chat: ChatMessage[];
  activePanel: PanelId;
  inventoryTab: InventoryTab;
  discipleTab: DiscipleSubTab;
  skillTab: SkillCategory;
  optionTab: OptionTab;
  /** Cây Truyền Thụ Võ Đạo (4 nhánh · Phái Chính / Phái Phụ) */
  mentorTree?: {
    primaryBranchId: 'tank' | 'melee' | 'ki' | 'support' | null;
    secondaryBranchId: 'tank' | 'melee' | 'ki' | 'support' | null;
    ranks: Partial<Record<string, number>>;
    totalUnlockedPoints: number;
  };
  /** Số điểm Truyền Thụ đã mua bằng Tiềm Năng */
  mentorBoughtPoints?: number;
  /** Mục tiêu quái/boss đang được chọn khóa (hiển thị trên Target Frame HUD) */
  selectedTarget?: {
    id: string;
    name: string;
    hp: number;
    maxHp: number;
    powerTier: number;
    powerEstimate: number;
    isElite: boolean;
    isBoss: boolean;
    aiStyle?: string;
    enraged?: boolean;
    distance: number;
  } | null;
  settings: GameSettings;
}

export const AUTO_SETTINGS_STORAGE_KEY = 'nro_auto_settings_v1';
export const AUTO_REVIVE_DIAMOND_COST = 2;

export interface AutoSettings {
  /** Bật/tắt từng chiêu thức theo skill.id (true = dùng khi Auto) */
  enabledSkills: Record<string, boolean>;
  /** Khoảng cách tìm & đánh quái (200..900 px) */
  rangePx: number;
  /** Ưu tiên đánh Quái Tinh Anh / Boss trước */
  prioritizeEliteBoss: boolean;
  /** Tự gồng Ki khi hết Ki (nếu không có bình Ki) */
  autoChargeKi: boolean;
  /** Tự hồi HP khi dưới X% (0..95) */
  hpRecoverPct: number;
  /** Tự hồi KI khi dưới Y% (0..95) */
  kiRecoverPct: number;
  /** Tự hồi sinh tại chỗ bằng Kim Cương (mặc định TẮT) */
  autoReviveDiamond: boolean;
  /** Bật/tắt tự động nhặt vật phẩm rơi */
  autoLootEnabled: boolean;
  lootGroups: {
    currency: boolean;
    consumables: boolean;
    materials: boolean;
    dragonBalls: boolean;
    disciples: boolean;
    skhChest: boolean;
  };
  lootGearRarity: Record<Rarity, boolean>;
}

export const DEFAULT_AUTO_SETTINGS: AutoSettings = {
  enabledSkills: {},
  rangePx: 500,
  prioritizeEliteBoss: true,
  autoChargeKi: true,
  hpRecoverPct: 45,
  kiRecoverPct: 30,
  autoReviveDiamond: false,
  autoLootEnabled: true,
  lootGroups: {
    currency: true,
    consumables: true,
    materials: true,
    dragonBalls: true,
    disciples: true,
    skhChest: true,
  },
  lootGearRarity: {
    common: true,
    uncommon: true,
    rare: true,
    epic: true,
    legend: true,
  },
};

export function loadAutoSettings(): AutoSettings {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(AUTO_SETTINGS_STORAGE_KEY) : null;
    if (!raw) return structuredClone(DEFAULT_AUTO_SETTINGS);
    const parsed = JSON.parse(raw) as Partial<AutoSettings>;
    return {
      ...DEFAULT_AUTO_SETTINGS,
      ...parsed,
      rangePx: Math.max(200, Math.min(900, Number(parsed.rangePx ?? DEFAULT_AUTO_SETTINGS.rangePx))),
      hpRecoverPct: Math.max(0, Math.min(95, Number(parsed.hpRecoverPct ?? DEFAULT_AUTO_SETTINGS.hpRecoverPct))),
      kiRecoverPct: Math.max(0, Math.min(95, Number(parsed.kiRecoverPct ?? DEFAULT_AUTO_SETTINGS.kiRecoverPct))),
      enabledSkills: { ...(parsed.enabledSkills ?? {}) },
      lootGroups: { ...DEFAULT_AUTO_SETTINGS.lootGroups, ...(parsed.lootGroups ?? {}) },
      lootGearRarity: { ...DEFAULT_AUTO_SETTINGS.lootGearRarity, ...(parsed.lootGearRarity ?? {}) },
    };
  } catch {
    return structuredClone(DEFAULT_AUTO_SETTINGS);
  }
}

export function saveAutoSettings(cfg: AutoSettings): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(AUTO_SETTINGS_STORAGE_KEY, JSON.stringify(cfg));
    }
  } catch {
    // Bỏ qua nếu trình duyệt chặn storage
  }
}
