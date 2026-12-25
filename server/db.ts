import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export const MAX_CHARACTERS = 4;

export interface DbCharacter {
  id: string;
  playerName: string;
  race: string;
  gender?: 'male' | 'female';
  power: number;
  zeni: number;
  zoneName?: string;
  stateJson: string;
  updatedAt: number;
  createdAt: number;
}

export interface DbUser {
  id: string;
  username: string;
  passwordHash: string;
  playerName: string;
  race: string;
  /** JSON string của GameState đã lưu trên client (giữ tương thích ngược) */
  stateJson: string;
  power: number;
  zeni: number;
  characters?: DbCharacter[];
  activeCharId?: string;
  updatedAt: number;
  createdAt: number;
}

export interface DbShape {
  users: DbUser[];
}

function emptyDb(): DbShape {
  return { users: [] };
}

let cache: DbShape | null = null;
let saveTimer: NodeJS.Timeout | null = null;

export function loadDb(): DbShape {
  if (cache) return cache;
  try {
    if (fs.existsSync(DB_FILE)) {
      const raw = fs.readFileSync(DB_FILE, 'utf8');
      const parsed = JSON.parse(raw) as Partial<DbShape>;
      cache = { users: Array.isArray(parsed.users) ? parsed.users : [] };
      ensureBuiltInTestAccount(cache);
      let migrated = false;
      for (const u of cache.users) {
        if (normalizeUserCharacters(u)) migrated = true;
      }
      if (migrated) saveDbSoon(200);
      return cache;
    }
  } catch (err) {
    console.error('[db] Không đọc được db.json, tạo mới:', err);
  }
  cache = emptyDb();
  ensureBuiltInTestAccount(cache);
  for (const u of cache.users) normalizeUserCharacters(u);
  return cache;
}

/** Đảm bảo tương thích ngược 100%: chuyển stateJson cũ thành nhân vật đầu tiên trong characters[] */
export function normalizeUserCharacters(u: DbUser): boolean {
  let changed = false;
  if (!Array.isArray(u.characters)) {
    u.characters = [];
    changed = true;
    if (u.stateJson && u.stateJson.trim().length > 2) {
      let zoneName = 'Đảo Kame';
      let pName = u.playerName || u.username;
      let race = u.race || 'saiyan';
      let power = u.power || 0;
      let zeni = u.zeni || 0;
      try {
        const s = JSON.parse(u.stateJson) as Record<string, unknown>;
        if (typeof s.playerName === 'string' && s.playerName.trim()) pName = s.playerName.trim();
        if (typeof s.race === 'string' && s.race) race = s.race;
        if (typeof s.power === 'number') power = Math.max(power, Math.round(s.power));
        if (typeof s.zeni === 'number') zeni = Math.max(zeni, Math.round(s.zeni));
        if (typeof s.zone === 'string' && s.zone.trim()) zoneName = s.zone.trim();
      } catch {
        /* ignore */
      }
      const ch: DbCharacter = {
        id: newUserId(),
        playerName: pName,
        race,
        power,
        zeni,
        zoneName,
        stateJson: u.stateJson,
        updatedAt: u.updatedAt || Date.now(),
        createdAt: u.createdAt || Date.now(),
      };
      u.characters.push(ch);
      u.activeCharId = ch.id;
    }
  }
  if (u.characters.length > 0) {
    if (!u.activeCharId || !u.characters.some((c) => c.id === u.activeCharId)) {
      u.activeCharId = u.characters[0].id;
      changed = true;
    }
  } else if (u.activeCharId) {
    u.activeCharId = '';
    changed = true;
  }
  return changed;
}

export function getActiveCharacter(u: DbUser): DbCharacter | undefined {
  normalizeUserCharacters(u);
  if (!u.characters || u.characters.length === 0) return undefined;
  return u.characters.find((c) => c.id === u.activeCharId) || u.characters[0];
}

export function syncUserSummaryFromCharacters(u: DbUser): void {
  normalizeUserCharacters(u);
  const chars = u.characters || [];
  if (chars.length === 0) {
    u.power = 0;
    u.zeni = 0;
    u.stateJson = '';
    u.activeCharId = '';
    return;
  }
  const active = getActiveCharacter(u) || chars[0];
  let best = active;
  for (const c of chars) {
    if (c.power > best.power) best = c;
  }
  u.playerName = active.playerName;
  u.race = active.race;
  u.stateJson = active.stateJson;
  u.power = best.power;
  u.zeni = active.zeni;
}

/** Tài khoản test full tài nguyên tự khởi tạo cho bản Beta/Render (xóa khi mở chính thức) */
function ensureBuiltInTestAccount(db: DbShape): void {
  const exists = db.users.some((u) => u.username.toLowerCase() === 'test');
  if (exists) return;
  const now = Date.now();
  const fullState = {
    playerName: 'Chiến Binh Test',
    race: 'saiyan',
    power: 50_000_000_000,
    potential: 99_999_999_999,
    scouterPower: 50_000_000,
    zeni: 999_999_999,
    diamonds: 99_999,
    hp: 25_000,
    maxHp: 25_000,
    ki: 12_000,
    maxKi: 12_000,
    statPoints: 5_000,
    stats: { str: 500, kiPow: 500, vit: 500, hpMaxStat: 5_000, kiMaxStat: 2_000 },
    bag: [
      { id: 'senzu', name: 'Đậu Thần', category: 'consumable', count: 99, rarity: 'legend', icon: '🌿', desc: 'Hồi đầy 100% HP & Ki tức thì (phím 0).' },
      { id: 'egg_normal', name: 'Trứng Đệ Tử Thường', category: 'consumable', count: 10, rarity: 'rare', icon: '🥚', desc: 'Nở ngẫu nhiên 1 trong 4 hành tinh.' },
      { id: 'egg_mythic', name: 'Trứng Đệ Tử Xịn', category: 'consumable', count: 10, rarity: 'legend', icon: '🌟', desc: 'Nở ngẫu nhiên Mabư Jin, Broly hoặc Super Buu.' },
      { id: 'mythic_egg_shard', name: 'Mảnh Trứng Thần Thoại', category: 'material', count: 30, rarity: 'legend', icon: '🔮', desc: 'Ghép 10 mảnh thành 1 Trứng Đệ Tử Xịn.' },
      { id: 'disciple_skill_scroll', name: 'Sách Đổi Chiêu Đệ', category: 'consumable', count: 20, rarity: 'epic', icon: '📜', desc: 'Đổi ngẫu nhiên chiêu trong Ô chiêu đã mở của Đệ tử.' },
      { id: 'skh_chest', name: 'Rương Set Kích Hoạt', category: 'bag', count: 15, rarity: 'legend', icon: '🎁', desc: 'Mở nhận 1 món Set Kích Hoạt theo tộc.' },
      { id: 'potara_shard', name: 'Mảnh Bông tai Porata', category: 'material', count: 50, rarity: 'legend', icon: '💍', desc: 'Ghép Bông tai Porata Cấp 1–3.' },
      { id: 'shard_forge', name: 'Mảnh rèn tuyệt phẩm', category: 'material', count: 99, rarity: 'rare', icon: '🔩', desc: 'Dùng nâng cấp trang bị tại Lò rèn.' },
      { id: 'capsule', name: 'Viên Nang Capsule', category: 'bag', count: 50, rarity: 'rare', icon: '💊', desc: 'Mở trong Xưởng (K) nhận quà ngẫu nhiên.' },
      { id: 'copper_ore', name: 'Quặng Đồng', category: 'material', count: 99, rarity: 'uncommon', icon: '🪨', desc: 'Nguyên liệu rèn cường hóa trang bị.' },
    ],
  };
  db.users.push({
    id: newUserId(),
    username: 'test',
    passwordHash: bcrypt.hashSync('123456', 10),
    playerName: 'Chiến Binh Test',
    race: 'saiyan',
    stateJson: JSON.stringify(fullState),
    power: fullState.power,
    zeni: fullState.zeni,
    updatedAt: now,
    createdAt: now,
  });
}

export function saveDbNow(): void {
  if (!cache) return;
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    const tmp = `${DB_FILE}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(cache, null, 2), 'utf8');
    fs.renameSync(tmp, DB_FILE);
  } catch (err) {
    console.error('[db] Ghi db.json thất bại:', err);
  }
}

/** Ghi gộp (debounce) để tránh ghi đĩa mỗi lần /api/save */
export function saveDbSoon(delayMs = 400): void {
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    saveTimer = null;
    saveDbNow();
  }, delayMs);
}

export function newUserId(): string {
  return crypto.randomBytes(8).toString('hex');
}

export function findUserByUsername(username: string): DbUser | undefined {
  const key = username.trim().toLowerCase();
  return loadDb().users.find((u) => u.username.toLowerCase() === key);
}

export function findUserById(id: string): DbUser | undefined {
  return loadDb().users.find((u) => u.id === id);
}

export function createUser(input: {
  username: string;
  passwordHash: string;
  playerName: string;
  race: string;
}): DbUser {
  const db = loadDb();
  const now = Date.now();
  const user: DbUser = {
    id: newUserId(),
    username: input.username.trim(),
    passwordHash: input.passwordHash,
    playerName: input.playerName.trim() || input.username.trim(),
    race: input.race,
    stateJson: '',
    power: 0,
    zeni: 0,
    characters: [],
    activeCharId: '',
    updatedAt: now,
    createdAt: now,
  };
  db.users.push(user);
  saveDbSoon(0);
  return user;
}

export function updateUser(id: string, patch: Partial<DbUser>): DbUser | undefined {
  const user = findUserById(id);
  if (!user) return undefined;
  Object.assign(user, patch, { updatedAt: Date.now() });
  saveDbSoon();
  return user;
}

/** Top N người chơi theo Sức Mạnh */
export function getLeaderboard(limit = 20): DbUser[] {
  return [...loadDb().users]
    .filter((u) => u.power > 0 || u.stateJson !== '' || u.updatedAt > u.createdAt)
    .sort((a, b) => b.power - a.power || b.updatedAt - a.updatedAt)
    .slice(0, limit);
}
