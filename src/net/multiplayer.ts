import { io, type Socket } from 'socket.io-client';

export type RaceKey = 'saiyan' | 'namek' | 'earth' | 'frieza';

export interface MultiplayerUser {
  id: string;
  username: string;
  playerName: string;
  race: RaceKey | string;
  power: number;
  zeni: number;
  updatedAt: number;
  createdAt?: number;
}

export interface CharacterSummary {
  id: string;
  playerName: string;
  race: RaceKey | string;
  gender?: 'male' | 'female';
  power: number;
  zeni: number;
  zoneName?: string;
  updatedAt: number;
  createdAt?: number;
}

export interface AuthResult {
  ok: boolean;
  token?: string;
  user?: MultiplayerUser;
  characters?: CharacterSummary[];
  activeCharId?: string;
  savedState?: unknown;
  error?: string;
}

export interface CharacterActionResult {
  ok: boolean;
  character?: CharacterSummary;
  characters?: CharacterSummary[];
  activeCharId?: string;
  savedState?: unknown;
  user?: MultiplayerUser;
  error?: string;
}

export const MAX_CHANNELS = 5;
export const CHANNEL_CAPACITY = 20;

export interface ChannelStatusInfo {
  id: number;
  label: string;
  players: number;
  max: number;
}

export function parseChannelNumber(channel?: string): number {
  const m = String(channel || '').match(/(\d+)/);
  const n = m ? parseInt(m[1], 10) : 1;
  return Math.max(1, Math.min(MAX_CHANNELS, Number.isFinite(n) ? n : 1));
}

export function formatZoneChannelRoom(zoneId: string, channel?: string): string {
  const base = String(zoneId || 'kame').trim().toLowerCase().split('#')[0] || 'kame';
  return `${base}#ch${parseChannelNumber(channel)}`;
}

export interface LeaderboardEntry {
  rank: number;
  id: string;
  playerName: string;
  race: string;
  power: number;
  zeni: number;
  updatedAt: number;
}

export interface RemotePlayerState {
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

export interface RemoteSkillEvent {
  id: string;
  playerName?: string;
  race?: string;
  slotIndex: number;
  dx: number;
  dz: number;
  tx?: number;
  tz?: number;
  time?: number;
}

export interface ChatPayload {
  id?: string;
  channel: string;
  sender?: string;
  senderId?: string;
  zoneId?: string;
  text: string;
  time: string;
}

export interface LocalSyncSnapshot {
  x: number;
  z: number;
  facingDir: string;
  moving: boolean;
  race: string;
  hp: number;
  maxHp: number;
  power: number;
  playerName: string;
  flying: boolean;
  transformForm: string;
  giantNamek: boolean;
  apeActive: boolean;
}

export interface MultiplayerCallbacks {
  onRemotePlayers?: (players: RemotePlayerState[]) => void;
  onPlayerJoined?: (player: RemotePlayerState) => void;
  onPlayerMoved?: (player: RemotePlayerState) => void;
  onPlayerLeft?: (id: string) => void;
  onRemoteSkill?: (event: RemoteSkillEvent) => void;
  onChat?: (msg: ChatPayload) => void;
  onOnlineCount?: (count: number, zoneId: string) => void;
  onConnectionChange?: (connected: boolean) => void;
}

const DEFAULT_BASE_URL =
  typeof window !== 'undefined' && window.location.port !== '5173'
    ? window.location.origin
    : 'http://localhost:3001';
const MOVE_THROTTLE_MS = 60;

function safeJsonParse<T>(text: string, fallback: T): T {
  try {
    return JSON.parse(text) as T;
  } catch {
    return fallback;
  }
}

/**
 * SDK client cho server multiplayer Ngọc Rồng (REST + Socket.IO).
 * Mọi lỗi kết nối đều bị nuốt êm ái để game vẫn chạy offline bình thường.
 */
export class MultiplayerClient {
  public readonly baseUrl: string;
  public token: string | null = null;
  public user: MultiplayerUser | null = null;
  public characters: CharacterSummary[] = [];
  public activeCharId = '';
  public zoneId = 'kame';
  public connected = false;
  public callbacks: MultiplayerCallbacks = {};
  public serverOnline = false;

  private socket: Socket | null = null;
  private lastMoveSentAt = 0;
  private moveTimer: ReturnType<typeof setTimeout> | null = null;
  private pendingMove: Record<string, unknown> | null = null;
  private lastMovePayload: Record<string, unknown> | null = null;

  constructor(baseUrl: string = DEFAULT_BASE_URL) {
    this.baseUrl = baseUrl.replace(/\/+$/, '');
  }

  // ============================ REST API ============================
  private async request<T>(path: string, init: RequestInit = {}, timeoutMs = 6000): Promise<T & { ok?: boolean; error?: string }> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        ...(init.headers as Record<string, string> | undefined),
      };
      if (this.token) headers.Authorization = `Bearer ${this.token}`;
      const res = await fetch(`${this.baseUrl}${path}`, { ...init, headers, signal: controller.signal });
      const data = safeJsonParse<Record<string, unknown>>(await res.text(), {});
      this.serverOnline = true;
      if (!res.ok) {
        return { ...(data as object), ok: false, error: String(data.error || `HTTP ${res.status}`) } as T & { ok?: boolean; error?: string };
      }
      return data as T & { ok?: boolean; error?: string };
    } catch (err) {
      this.serverOnline = false;
      return { ok: false, error: 'Không kết nối được máy chủ (đang chơi offline).' } as T & { ok?: boolean; error?: string };
    } finally {
      clearTimeout(timer);
    }
  }

  async register(username: string, password: string, playerName = '', race = 'saiyan'): Promise<AuthResult> {
    const r = await this.request<AuthResult>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, password, playerName: playerName || username, race }),
    });
    if (r.ok && r.token && r.user) {
      this.token = r.token;
      this.user = r.user;
      this.characters = Array.isArray(r.characters) ? r.characters : [];
      this.activeCharId = r.activeCharId || '';
    }
    return r;
  }

  async login(username: string, password: string): Promise<AuthResult> {
    const r = await this.request<AuthResult>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (r.ok && r.token && r.user) {
      this.token = r.token;
      this.user = r.user;
      this.characters = Array.isArray(r.characters) ? r.characters : [];
      this.activeCharId = r.activeCharId || '';
    }
    return r;
  }

  async fetchMe(): Promise<AuthResult> {
    if (!this.token) return { ok: false, error: 'Chưa đăng nhập.' };
    const r = await this.request<AuthResult>('/api/auth/me', { method: 'GET' });
    if (r.ok && r.user) {
      this.user = r.user;
      this.characters = Array.isArray(r.characters) ? r.characters : [];
      this.activeCharId = r.activeCharId || '';
    }
    return r;
  }

  async createCharacter(playerName: string, race: string, gender: 'male' | 'female' = 'male'): Promise<CharacterActionResult> {
    if (!this.token) return { ok: false, error: 'Chưa đăng nhập.' };
    const r = await this.request<CharacterActionResult>('/api/characters/create', {
      method: 'POST',
      body: JSON.stringify({ playerName, race, gender }),
    });
    if (r.ok) {
      if (r.user) this.user = r.user;
      if (Array.isArray(r.characters)) this.characters = r.characters;
      if (typeof r.activeCharId === 'string') this.activeCharId = r.activeCharId;
    }
    return r;
  }

  async selectCharacter(characterId: string): Promise<CharacterActionResult> {
    if (!this.token) return { ok: false, error: 'Chưa đăng nhập.' };
    const r = await this.request<CharacterActionResult>('/api/characters/select', {
      method: 'POST',
      body: JSON.stringify({ characterId }),
    });
    if (r.ok) {
      if (r.user) this.user = r.user;
      if (Array.isArray(r.characters)) this.characters = r.characters;
      if (typeof r.activeCharId === 'string') this.activeCharId = r.activeCharId;
    }
    return r;
  }

  async deleteCharacter(characterId: string): Promise<CharacterActionResult> {
    if (!this.token) return { ok: false, error: 'Chưa đăng nhập.' };
    const r = await this.request<CharacterActionResult>(`/api/characters/${encodeURIComponent(characterId)}`, {
      method: 'DELETE',
    });
    if (r.ok) {
      if (r.user) this.user = r.user;
      if (Array.isArray(r.characters)) this.characters = r.characters;
      if (typeof r.activeCharId === 'string') this.activeCharId = r.activeCharId;
    }
    return r;
  }

  logout(): void {
    this.token = null;
    this.user = null;
    this.characters = [];
    this.activeCharId = '';
    this.disconnect();
  }

  async saveState(
    state: unknown,
    meta?: { power?: number; zeni?: number; race?: string; playerName?: string; zoneName?: string; characterId?: string }
  ): Promise<{ ok: boolean; updatedAt?: number; error?: string }> {
    if (!this.token) return { ok: false, error: 'Chưa đăng nhập.' };
    const s = (state && typeof state === 'object' ? state : {}) as Record<string, unknown>;
    const body = {
      state,
      characterId: meta?.characterId ?? this.activeCharId,
      power: meta?.power ?? s.power ?? 0,
      zeni: meta?.zeni ?? s.zeni ?? 0,
      race: meta?.race ?? s.race ?? 'saiyan',
      playerName: meta?.playerName ?? s.playerName ?? this.user?.playerName ?? '',
      zoneName: meta?.zoneName ?? s.zone ?? 'Đảo Kame',
    };
    const r = await this.request<{ ok: boolean; updatedAt?: number; activeCharId?: string; user?: MultiplayerUser }>('/api/save', {
      method: 'POST',
      body: JSON.stringify(body),
      keepalive: true,
    } as RequestInit);
    if (r.ok) {
      if (r.user) this.user = r.user;
      if (typeof r.activeCharId === 'string') this.activeCharId = r.activeCharId;
    }
    return { ok: Boolean(r.ok), updatedAt: r.updatedAt, error: r.error };
  }

  async fetchLeaderboard(): Promise<{ ok: boolean; leaderboard: LeaderboardEntry[]; error?: string }> {
    const r = await this.request<{ ok: boolean; leaderboard: LeaderboardEntry[] }>('/api/leaderboard', { method: 'GET' });
    return { ok: Boolean(r.ok), leaderboard: Array.isArray(r.leaderboard) ? r.leaderboard : [], error: r.error };
  }

  async fetchChannels(zoneId: string): Promise<{ ok: boolean; channels: ChannelStatusInfo[]; error?: string }> {
    const base = encodeURIComponent(String(zoneId || 'kame').split('#')[0] || 'kame');
    const r = await this.request<{ ok: boolean; channels: ChannelStatusInfo[] }>(`/api/channels?zoneId=${base}`, { method: 'GET' }, 3500);
    if (r.ok && Array.isArray(r.channels) && r.channels.length > 0) {
      return { ok: true, channels: r.channels };
    }
    return { ok: false, channels: [], error: r.error };
  }

  // ============================ SOCKET.IO ============================
  connectSocket(opts?: { zoneId?: string; playerName?: string; race?: string; snapshot?: Partial<LocalSyncSnapshot> }): Socket | null {
    if (typeof window === 'undefined') return null;
    try {
      if (this.socket) {
        this.socket.removeAllListeners();
        this.socket.disconnect();
        this.socket = null;
      }
      const auth: Record<string, string> = {};
      if (this.token) auth.token = this.token;
      if (opts?.playerName || this.user?.playerName) auth.playerName = String(opts?.playerName || this.user?.playerName);
      if (opts?.race || this.user?.race) auth.race = String(opts?.race || this.user?.race);
      this.zoneId = opts?.zoneId || this.zoneId || 'kame';

      const socket = io(this.baseUrl, {
        auth,
        transports: ['websocket', 'polling'],
        reconnection: true,
        reconnectionAttempts: Infinity,
        reconnectionDelay: 1500,
        reconnectionDelayMax: 8000,
        timeout: 5000,
      });
      this.socket = socket;

      socket.on('connect', () => {
        this.connected = true;
        this.serverOnline = true;
        this.callbacks.onConnectionChange?.(true);
        const snap = opts?.snapshot;
        socket.emit('player:join', {
          zoneId: this.zoneId,
          playerName: opts?.playerName || this.user?.playerName,
          race: opts?.race || this.user?.race,
          ...(snap || {}),
        });
        if (this.lastMovePayload) socket.emit('player:move', this.lastMovePayload);
      });
      socket.on('disconnect', () => {
        this.connected = false;
        this.callbacks.onConnectionChange?.(false);
      });
      socket.on('connect_error', () => {
        this.connected = false;
        this.serverOnline = false;
      });
      socket.on('player:list', (data: { zoneId?: string; players?: RemotePlayerState[] }) => {
        this.callbacks.onRemotePlayers?.(Array.isArray(data?.players) ? data.players : []);
      });
      socket.on('player:joined', (pl: RemotePlayerState) => {
        if (pl && pl.id) this.callbacks.onPlayerJoined?.(pl);
      });
      socket.on('player:moved', (pl: RemotePlayerState) => {
        if (pl && pl.id) this.callbacks.onPlayerMoved?.(pl);
      });
      socket.on('player:left', (data: { id?: string }) => {
        if (data?.id) this.callbacks.onPlayerLeft?.(data.id);
      });
      socket.on('player:skilled', (ev: RemoteSkillEvent) => {
        if (ev && ev.id) this.callbacks.onRemoteSkill?.(ev);
      });
      socket.on('chat:message', (msg: ChatPayload) => {
        if (msg && typeof msg.text === 'string') this.callbacks.onChat?.(msg);
      });
      socket.on('online:count', (data: { count?: number; zoneId?: string }) => {
        if (data && typeof data.count === 'number') this.callbacks.onOnlineCount?.(data.count, data.zoneId || this.zoneId);
      });
      return socket;
    } catch {
      this.connected = false;
      return null;
    }
  }

  /** Gửi vị trí/trạng thái — throttle ~60ms, luôn gửi bản mới nhất sau khi hết throttle */
  sendMove(snapshot: Partial<LocalSyncSnapshot>): void {
    this.lastMovePayload = { ...snapshot };
    if (!this.socket || !this.socket.connected) return;
    const now = Date.now();
    const since = now - this.lastMoveSentAt;
    if (since >= MOVE_THROTTLE_MS) {
      this.flushMove();
    } else if (!this.moveTimer) {
      this.pendingMove = { ...snapshot };
      this.moveTimer = setTimeout(() => {
        this.moveTimer = null;
        if (this.pendingMove) {
          const p = this.pendingMove;
          this.pendingMove = null;
          this.lastMoveSentAt = Date.now();
          this.socket?.emit('player:move', p);
        }
      }, MOVE_THROTTLE_MS - since);
    } else {
      this.pendingMove = { ...snapshot };
    }
  }

  private flushMove(): void {
    if (!this.socket || !this.socket.connected || !this.lastMovePayload) return;
    if (this.moveTimer) {
      clearTimeout(this.moveTimer);
      this.moveTimer = null;
    }
    this.pendingMove = null;
    this.lastMoveSentAt = Date.now();
    this.socket.emit('player:move', this.lastMovePayload);
  }

  sendSkill(slotIndex: number, dx: number, dz: number, tx?: number, tz?: number): void {
    if (!this.socket || !this.socket.connected) return;
    try {
      this.socket.emit('player:skill', { slotIndex, dx, dz, tx, tz });
    } catch {
      /* offline */
    }
  }

  sendChat(channel: string, text: string): void {
    const clean = text.replace(/\s+/g, ' ').trim().slice(0, 240);
    if (!clean) return;
    if (!this.socket || !this.socket.connected) return;
    try {
      this.socket.emit('chat:send', { channel, text: clean });
    } catch {
      /* offline */
    }
  }

  switchZone(zoneId: string, snapshot?: Partial<LocalSyncSnapshot>): void {
    const next = String(zoneId || 'kame').trim().toLowerCase() || 'kame';
    if (next === this.zoneId && this.socket?.connected) return;
    this.zoneId = next;
    if (!this.socket) return;
    if (this.socket.connected) {
      this.socket.emit('player:join', { zoneId: next, ...(snapshot || this.lastMovePayload || {}) });
    }
  }

  disconnect(): void {
    if (this.moveTimer) {
      clearTimeout(this.moveTimer);
      this.moveTimer = null;
    }
    this.pendingMove = null;
    if (this.socket) {
      try {
        this.socket.removeAllListeners();
        this.socket.disconnect();
      } catch {
        /* ignore */
      }
      this.socket = null;
    }
    this.connected = false;
  }
}

/** Instance dùng chung toàn game (UI đăng nhập/BXH và engine đều dùng chung) */
export const multiplayer = new MultiplayerClient();
