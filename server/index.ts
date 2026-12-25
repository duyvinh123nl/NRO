import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Server as SocketIOServer, type Socket } from 'socket.io';
import {
  createUser,
  findUserById,
  findUserByUsername,
  getActiveCharacter,
  getLeaderboard,
  loadDb,
  MAX_CHARACTERS,
  newUserId,
  normalizeUserCharacters,
  saveDbNow,
  saveDbSoon,
  syncUserSummaryFromCharacters,
  updateUser,
  type DbCharacter,
  type DbUser,
} from './db.ts';

const PORT = Number(process.env.PORT || 3001);
const JWT_SECRET = process.env.JWT_SECRET || 'ngoc-rong-openworld-dev-secret';
const JWT_EXPIRES_IN = '7d';
const VALID_RACES = new Set(['saiyan', 'namek', 'earth', 'frieza']);
const ALLOWED_ORIGINS = ['http://localhost:5173', 'http://127.0.0.1:5173'];

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '2mb' }));

const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, {
  cors: { origin: true, methods: ['GET', 'POST'], credentials: true },
});

interface PublicUser {
  id: string;
  username: string;
  playerName: string;
  race: string;
  power: number;
  zeni: number;
  updatedAt: number;
  createdAt: number;
}

function toPublicUser(u: DbUser): PublicUser {
  return {
    id: u.id,
    username: u.username,
    playerName: u.playerName,
    race: u.race,
    power: u.power,
    zeni: u.zeni,
    updatedAt: u.updatedAt,
    createdAt: u.createdAt,
  };
}

interface PublicCharacter {
  id: string;
  playerName: string;
  race: string;
  gender?: 'male' | 'female';
  power: number;
  zeni: number;
  zoneName?: string;
  updatedAt: number;
  createdAt: number;
}

function toPublicCharacter(c: DbCharacter): PublicCharacter {
  return {
    id: c.id,
    playerName: c.playerName,
    race: c.race,
    gender: c.gender === 'female' ? 'female' : 'male',
    power: c.power,
    zeni: c.zeni,
    zoneName: c.zoneName || 'Đảo Kame',
    updatedAt: c.updatedAt,
    createdAt: c.createdAt,
  };
}

function toPublicCharacters(u: DbUser): PublicCharacter[] {
  normalizeUserCharacters(u);
  return (u.characters || []).map(toPublicCharacter);
}

function parseSavedStateJson(raw?: string): unknown {
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function parseSavedState(u: DbUser): unknown {
  const active = getActiveCharacter(u);
  if (active) return parseSavedStateJson(active.stateJson);
  return parseSavedStateJson(u.stateJson);
}

function signToken(u: DbUser): string {
  return jwt.sign({ sub: u.id, username: u.username }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function authFromHeader(req: express.Request): DbUser | null {
  const h = req.headers.authorization || '';
  const m = /^Bearer\s+(.+)$/i.exec(h);
  if (!m) return null;
  try {
    const payload = jwt.verify(m[1], JWT_SECRET) as { sub?: string };
    if (!payload?.sub) return null;
    return findUserById(payload.sub) || null;
  } catch {
    return null;
  }
}

// ============================ REST API ============================
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'ngoc-rong-multiplayer', time: Date.now(), users: loadDb().users.length });
});

app.post('/api/auth/register', (req, res) => {
  try {
    const body = req.body || {};
    const username = String(body.username ?? '').trim();
    const password = String(body.password ?? '');
    const playerName = String(body.playerName ?? username).trim().slice(0, 24) || username;
    const race = VALID_RACES.has(String(body.race)) ? String(body.race) : 'saiyan';
    if (username.length < 3 || username.length > 24) {
      return res.status(400).json({ ok: false, error: 'Tên đăng nhập cần từ 3 đến 24 ký tự.' });
    }
    if (!/^[a-zA-Z0-9_.-]+$/.test(username)) {
      return res.status(400).json({ ok: false, error: 'Tên đăng nhập chỉ gồm chữ, số, dấu _, . và -.' });
    }
    if (password.length < 4) {
      return res.status(400).json({ ok: false, error: 'Mật khẩu cần ít nhất 4 ký tự.' });
    }
    if (findUserByUsername(username)) {
      return res.status(409).json({ ok: false, error: 'Tên đăng nhập đã tồn tại.' });
    }
    const passwordHash = bcrypt.hashSync(password, 10);
    const user = createUser({ username, passwordHash, playerName, race });
    saveDbNow();
    return res.json({
      ok: true,
      token: signToken(user),
      user: toPublicUser(user),
      characters: toPublicCharacters(user),
      activeCharId: user.activeCharId || '',
    });
  } catch (err) {
    console.error('[register]', err);
    return res.status(500).json({ ok: false, error: 'Lỗi máy chủ khi đăng ký.' });
  }
});

app.post('/api/auth/login', (req, res) => {
  try {
    const body = req.body || {};
    const username = String(body.username ?? '').trim();
    const password = String(body.password ?? '');
    const user = findUserByUsername(username);
    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      return res.status(401).json({ ok: false, error: 'Sai tên đăng nhập hoặc mật khẩu.' });
    }
    normalizeUserCharacters(user);
    return res.json({
      ok: true,
      token: signToken(user),
      user: toPublicUser(user),
      characters: toPublicCharacters(user),
      activeCharId: user.activeCharId || '',
      savedState: parseSavedState(user),
    });
  } catch (err) {
    console.error('[login]', err);
    return res.status(500).json({ ok: false, error: 'Lỗi máy chủ khi đăng nhập.' });
  }
});

app.get('/api/auth/me', (req, res) => {
  const user = authFromHeader(req);
  if (!user) return res.status(401).json({ ok: false, error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.' });
  normalizeUserCharacters(user);
  return res.json({
    ok: true,
    user: toPublicUser(user),
    characters: toPublicCharacters(user),
    activeCharId: user.activeCharId || '',
    savedState: parseSavedState(user),
  });
});

// ============================ CHARACTERS API (MAX 4) ============================
app.post('/api/characters/create', (req, res) => {
  const user = authFromHeader(req);
  if (!user) return res.status(401).json({ ok: false, error: 'Chưa đăng nhập.' });
  try {
    normalizeUserCharacters(user);
    const chars = user.characters || (user.characters = []);
    if (chars.length >= MAX_CHARACTERS) {
      return res.status(400).json({ ok: false, error: `Mỗi tài khoản chỉ tạo tối đa ${MAX_CHARACTERS} nhân vật.` });
    }
    const body = req.body || {};
    const playerName = String(body.playerName ?? '').replace(/\s+/g, ' ').trim();
    const race = String(body.race ?? 'saiyan');
    const gender: 'male' | 'female' = body.gender === 'female' ? 'female' : 'male';
    if (playerName.length < 3 || playerName.length > 18) {
      return res.status(400).json({ ok: false, error: 'Tên nhân vật cần từ 3 đến 18 ký tự.' });
    }
    if (!VALID_RACES.has(race)) {
      return res.status(400).json({ ok: false, error: 'Hành tinh không hợp lệ.' });
    }
    const now = Date.now();
    const ch: DbCharacter = {
      id: newUserId(),
      playerName,
      race,
      gender,
      power: 0,
      zeni: 0,
      zoneName: 'Đảo Kame',
      stateJson: '',
      updatedAt: now,
      createdAt: now,
    };
    chars.push(ch);
    user.activeCharId = ch.id;
    syncUserSummaryFromCharacters(user);
    user.updatedAt = now;
    saveDbNow();
    return res.json({
      ok: true,
      character: toPublicCharacter(ch),
      characters: toPublicCharacters(user),
      activeCharId: user.activeCharId,
      savedState: null,
      user: toPublicUser(user),
    });
  } catch (err) {
    console.error('[characters/create]', err);
    return res.status(500).json({ ok: false, error: 'Lỗi máy chủ khi tạo nhân vật.' });
  }
});

app.post('/api/characters/select', (req, res) => {
  const user = authFromHeader(req);
  if (!user) return res.status(401).json({ ok: false, error: 'Chưa đăng nhập.' });
  try {
    normalizeUserCharacters(user);
    const charId = String((req.body || {}).characterId ?? '');
    const ch = (user.characters || []).find((c) => c.id === charId);
    if (!ch) return res.status(404).json({ ok: false, error: 'Không tìm thấy nhân vật.' });
    user.activeCharId = ch.id;
    syncUserSummaryFromCharacters(user);
    saveDbSoon();
    return res.json({
      ok: true,
      character: toPublicCharacter(ch),
      characters: toPublicCharacters(user),
      activeCharId: user.activeCharId,
      savedState: parseSavedStateJson(ch.stateJson),
      user: toPublicUser(user),
    });
  } catch (err) {
    console.error('[characters/select]', err);
    return res.status(500).json({ ok: false, error: 'Lỗi máy chủ khi chọn nhân vật.' });
  }
});

app.delete('/api/characters/:id', (req, res) => {
  const user = authFromHeader(req);
  if (!user) return res.status(401).json({ ok: false, error: 'Chưa đăng nhập.' });
  try {
    normalizeUserCharacters(user);
    const chars = user.characters || [];
    const idx = chars.findIndex((c) => c.id === req.params.id);
    if (idx < 0) return res.status(404).json({ ok: false, error: 'Không tìm thấy nhân vật.' });
    chars.splice(idx, 1);
    if (user.activeCharId === req.params.id) {
      user.activeCharId = chars[0]?.id || '';
    }
    syncUserSummaryFromCharacters(user);
    user.updatedAt = Date.now();
    saveDbNow();
    return res.json({
      ok: true,
      characters: toPublicCharacters(user),
      activeCharId: user.activeCharId || '',
      user: toPublicUser(user),
    });
  } catch (err) {
    console.error('[characters/delete]', err);
    return res.status(500).json({ ok: false, error: 'Lỗi máy chủ khi xóa nhân vật.' });
  }
});

app.post('/api/save', (req, res) => {
  const user = authFromHeader(req);
  if (!user) return res.status(401).json({ ok: false, error: 'Chưa đăng nhập.' });
  try {
    normalizeUserCharacters(user);
    const body = req.body || {};
    const state = body.state;
    if (!state || typeof state !== 'object') {
      return res.status(400).json({ ok: false, error: 'Thiếu dữ liệu state.' });
    }
    const power = Math.max(0, Math.round(Number(body.power ?? state.power ?? 0) || 0));
    const zeni = Math.max(0, Math.round(Number(body.zeni ?? state.zeni ?? 0) || 0));
    const race = VALID_RACES.has(String(body.race ?? state.race)) ? String(body.race ?? state.race) : user.race;
    const playerName = String(body.playerName ?? state.playerName ?? user.playerName).trim().slice(0, 24) || user.playerName;
    const zoneName = String(body.zoneName ?? state.zone ?? 'Đảo Kame').trim().slice(0, 48) || 'Đảo Kame';
    let stateJson: string;
    try {
      stateJson = JSON.stringify(state);
    } catch {
      return res.status(400).json({ ok: false, error: 'State không hợp lệ.' });
    }
    const now = Date.now();
    const chars = user.characters || (user.characters = []);
    const targetId = String(body.characterId || user.activeCharId || '');
    let ch = chars.find((c) => c.id === targetId);
    if (!ch && chars.length > 0) ch = chars[0];
    if (!ch) {
      ch = {
        id: newUserId(),
        playerName,
        race,
        power,
        zeni,
        zoneName,
        stateJson,
        updatedAt: now,
        createdAt: now,
      };
      chars.push(ch);
      user.activeCharId = ch.id;
    } else {
      ch.playerName = playerName;
      ch.race = race;
      ch.power = power;
      ch.zeni = zeni;
      ch.zoneName = zoneName;
      ch.stateJson = stateJson;
      ch.updatedAt = now;
      user.activeCharId = ch.id;
    }
    syncUserSummaryFromCharacters(user);
    const updated = updateUser(user.id, {
      stateJson: user.stateJson,
      power: user.power,
      zeni: user.zeni,
      race: user.race,
      playerName: user.playerName,
      characters: user.characters,
      activeCharId: user.activeCharId,
    });
    return res.json({
      ok: true,
      updatedAt: updated?.updatedAt ?? now,
      activeCharId: user.activeCharId,
      user: updated ? toPublicUser(updated) : toPublicUser(user),
    });
  } catch (err) {
    console.error('[save]', err);
    return res.status(500).json({ ok: false, error: 'Lỗi máy chủ khi lưu tiến độ.' });
  }
});

app.get('/api/leaderboard', (_req, res) => {
  try {
    const top = getLeaderboard(20).map((u, i) => ({
      rank: i + 1,
      id: u.id,
      playerName: u.playerName,
      race: u.race,
      power: u.power,
      zeni: u.zeni,
      updatedAt: u.updatedAt,
    }));
    return res.json({ ok: true, leaderboard: top });
  } catch (err) {
    console.error('[leaderboard]', err);
    return res.status(500).json({ ok: false, error: 'Lỗi máy chủ khi tải bảng xếp hạng.' });
  }
});

// ============================ SOCKET.IO REALTIME ============================
interface PublicPlayer {
  id: string;
  userId?: string;
  playerName: string;
  race: string;
  zoneId: string;
  x: number;
  z: number;
  facingDir: string;
  moving: boolean;
  hp: number;
  maxHp: number;
  power: number;
  flying: boolean;
  transformForm: string;
  giantNamek: boolean;
  apeActive: boolean;
}

const normalizeZone = (z: unknown): string => {
  const s = String(z || 'kame').trim().toLowerCase();
  return s.slice(0, 48) || 'kame';
};
const num = (v: unknown, fallback = 0): number => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

function zoneRoom(zoneId: string): string {
  return `zone:${zoneId}`;
}

const zonePlayers = new Map<string, Map<string, PublicPlayer>>();

function getZoneMap(zoneId: string): Map<string, PublicPlayer> {
  let m = zonePlayers.get(zoneId);
  if (!m) {
    m = new Map();
    zonePlayers.set(zoneId, m);
  }
  return m;
}

function onlineCount(zoneId: string): number {
  return getZoneMap(zoneId).size;
}

const MAX_CHANNELS = 5;
const CHANNEL_CAPACITY = 20;

// Danh sách số người chơi đang online ở 5 kênh (Khu 1..Khu 5) của 1 bản đồ
app.get('/api/channels', (req, res) => {
  const baseZone = normalizeZone(req.query.zoneId ?? 'kame').split('#')[0] || 'kame';
  const channels = Array.from({ length: MAX_CHANNELS }, (_, idx) => {
    const id = idx + 1;
    const roomKey = `${baseZone}#ch${id}`;
    const players = onlineCount(roomKey);
    return { id, label: `Khu ${id}`, players, max: CHANNEL_CAPACITY };
  });
  res.json({ ok: true, zoneId: baseZone, maxChannels: MAX_CHANNELS, channels });
});

function resolveSocketIdentity(socket: Socket): { id: string; userId?: string; playerName: string; race: string } {
  const auth = (socket.handshake.auth || {}) as { token?: string; playerName?: string; race?: string };
  if (auth.token) {
    try {
      const payload = jwt.verify(auth.token, JWT_SECRET) as { sub?: string };
      const user = payload?.sub ? findUserById(payload.sub) : undefined;
      if (user) {
        return { id: user.id, userId: user.id, playerName: user.playerName, race: user.race };
      }
    } catch {
      // token hết hạn -> rơi xuống guest
    }
  }
  const guestId = `guest_${socket.id}`;
  const playerName = String(auth.playerName || `Khách_${socket.id.slice(0, 4)}`).slice(0, 24);
  const race = VALID_RACES.has(String(auth.race)) ? String(auth.race) : 'saiyan';
  return { id: guestId, playerName, race };
}

io.on('connection', (socket) => {
  const ident = resolveSocketIdentity(socket);
  let currentZone: string | null = null;

  const leaveCurrentZone = () => {
    if (!currentZone) return;
    const oldZone = currentZone;
    currentZone = null;
    socket.leave(zoneRoom(oldZone));
    getZoneMap(oldZone).delete(ident.id);
    socket.to(zoneRoom(oldZone)).emit('player:left', { id: ident.id, zoneId: oldZone });
    io.to(zoneRoom(oldZone)).emit('online:count', { zoneId: oldZone, count: onlineCount(oldZone) });
  };

  const handleJoin = (payload: Record<string, unknown> | undefined) => {
    const p = payload || {};
    const zoneId = normalizeZone(p.zoneId ?? p.zone ?? currentZone ?? 'kame');
    const existing = currentZone ? getZoneMap(currentZone).get(ident.id) : undefined;
    const player: PublicPlayer = {
      id: ident.id,
      userId: ident.userId,
      playerName: String(p.playerName ?? existing?.playerName ?? ident.playerName).slice(0, 24),
      race: VALID_RACES.has(String(p.race ?? existing?.race ?? ident.race)) ? String(p.race ?? existing?.race ?? ident.race) : 'saiyan',
      zoneId,
      x: num(p.x, existing?.x ?? 0),
      z: num(p.z, existing?.z ?? 18),
      facingDir: String(p.facingDir ?? existing?.facingDir ?? 'front'),
      moving: Boolean(p.moving ?? existing?.moving ?? false),
      hp: num(p.hp, existing?.hp ?? 100),
      maxHp: Math.max(1, num(p.maxHp, existing?.maxHp ?? 100)),
      power: num(p.power, existing?.power ?? 0),
      flying: Boolean(p.flying ?? existing?.flying ?? false),
      transformForm: String(p.transformForm ?? existing?.transformForm ?? 'none'),
      giantNamek: Boolean(p.giantNamek ?? existing?.giantNamek ?? false),
      apeActive: Boolean(p.apeActive ?? existing?.apeActive ?? false),
    };

    if (currentZone && currentZone !== zoneId) {
      leaveCurrentZone();
    }
    if (!currentZone) {
      currentZone = zoneId;
      socket.join(zoneRoom(zoneId));
    }
    const map = getZoneMap(zoneId);
    map.set(ident.id, player);
    // Danh sách người chơi khác trong phòng gửi riêng cho người vừa vào
    const others = [...map.values()].filter((pl) => pl.id !== ident.id);
    socket.emit('player:list', { zoneId, players: others });
    socket.to(zoneRoom(zoneId)).emit('player:joined', player);
    io.to(zoneRoom(zoneId)).emit('online:count', { zoneId, count: onlineCount(zoneId) });
  };

  socket.on('player:join', handleJoin);
  socket.on('zone:switch', handleJoin);

  socket.on('player:move', (payload: Record<string, unknown> | undefined) => {
    if (!currentZone) return;
    const map = getZoneMap(currentZone);
    const pl = map.get(ident.id);
    if (!pl) return;
    const p = payload || {};
    if (p.x !== undefined) pl.x = num(p.x, pl.x);
    if (p.z !== undefined) pl.z = num(p.z, pl.z);
    if (p.facingDir !== undefined) pl.facingDir = String(p.facingDir);
    if (p.moving !== undefined) pl.moving = Boolean(p.moving);
    if (p.race !== undefined && VALID_RACES.has(String(p.race))) pl.race = String(p.race);
    if (p.hp !== undefined) pl.hp = num(p.hp, pl.hp);
    if (p.maxHp !== undefined) pl.maxHp = Math.max(1, num(p.maxHp, pl.maxHp));
    if (p.power !== undefined) pl.power = num(p.power, pl.power);
    if (p.playerName !== undefined) pl.playerName = String(p.playerName).slice(0, 24);
    if (p.flying !== undefined) pl.flying = Boolean(p.flying);
    if (p.transformForm !== undefined) pl.transformForm = String(p.transformForm);
    if (p.giantNamek !== undefined) pl.giantNamek = Boolean(p.giantNamek);
    if (p.apeActive !== undefined) pl.apeActive = Boolean(p.apeActive);
    socket.to(zoneRoom(currentZone)).emit('player:moved', pl);
  });

  socket.on('player:skill', (payload: Record<string, unknown> | undefined) => {
    if (!currentZone) return;
    const map = getZoneMap(currentZone);
    const pl = map.get(ident.id);
    if (!pl) return;
    const p = payload || {};
    socket.to(zoneRoom(currentZone)).emit('player:skilled', {
      id: ident.id,
      playerName: pl.playerName,
      race: pl.race,
      slotIndex: Math.round(num(p.slotIndex, 0)),
      dx: num(p.dx, 1),
      dz: num(p.dz, 0),
      tx: p.tx !== undefined ? num(p.tx) : undefined,
      tz: p.tz !== undefined ? num(p.tz) : undefined,
      time: Date.now(),
    });
  });

  socket.on('chat:send', (payload: Record<string, unknown> | undefined) => {
    if (!currentZone) return;
    const map = getZoneMap(currentZone);
    const pl = map.get(ident.id);
    const p = payload || {};
    const rawText = String(p.text ?? '').replace(/\s+/g, ' ').trim().slice(0, 240);
    if (!rawText) return;
    const channel = String(p.channel ?? 'Khu vực');
    const now = new Date();
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const msg = {
      id: `${Date.now()}_${socket.id.slice(0, 4)}`,
      channel,
      sender: pl?.playerName || ident.playerName,
      senderId: ident.id,
      zoneId: currentZone,
      text: rawText,
      time,
    };
    if (channel === 'Thế giới') {
      io.emit('chat:message', msg);
    } else {
      io.to(zoneRoom(currentZone)).emit('chat:message', msg);
    }
  });

  socket.on('disconnect', () => {
    leaveCurrentZone();
  });
});

// Serve bản build Vite (dist/) khi deploy production (Render / Railway)
const DIST_DIR = resolve(dirname(fileURLToPath(import.meta.url)), '../dist');
if (existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.use((req, res, next) => {
    if (req.method === 'GET' && !req.path.startsWith('/api') && !req.path.startsWith('/socket.io')) {
      res.sendFile(resolve(DIST_DIR, 'index.html'));
      return;
    }
    next();
  });
}

httpServer.listen(PORT, '0.0.0.0', () => {
  console.log(`[server] Ngọc Rồng Multiplayer API + Socket.IO đang chạy tại http://0.0.0.0:${PORT}`);
  if (existsSync(DIST_DIR)) console.log(`[server] Đang serve Frontend từ ${DIST_DIR}`);
});
