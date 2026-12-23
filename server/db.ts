import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

export interface DbUser {
  id: string;
  username: string;
  passwordHash: string;
  playerName: string;
  race: string;
  /** JSON string của GameState đã lưu trên client */
  stateJson: string;
  power: number;
  zeni: number;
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
      return cache;
    }
  } catch (err) {
    console.error('[db] Không đọc được db.json, tạo mới:', err);
  }
  cache = emptyDb();
  return cache;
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
