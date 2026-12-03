export interface ScoreRecord {
  best: number;
  by: string;
  at: number;
}

export interface SyncDoc {
  plays: Record<string, Record<string, number>>;
  scores: Record<string, ScoreRecord>;
  savedAt: number;
}

export type SyncState = "local" | "syncing" | "online" | "offline";

const BUCKET = "Enks9EjrEFYCRRH5b3tpBS";
const BASE = `https://kvdb.io/${BUCKET}/lobby-room-`;
const DEVICE_KEY = "lobby_device_v1";
const ROOM_KEY = "lobby_room_v1";

function readStorage<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

function resolveDeviceId(): string {
  const existing = readStorage<string>(DEVICE_KEY);
  if (existing) return existing;
  const fresh = "d" + Math.random().toString(36).slice(2, 9);
  writeStorage(DEVICE_KEY, fresh);
  return fresh;
}

function resolveRoom(): string {
  const match = /[?&]room=([^&#]+)/.exec(window.location.search || "");
  const raw = match ? decodeURIComponent(match[1]) : readStorage<string>(ROOM_KEY) || "";
  const clean = String(raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 40);
  const room = clean || "main";
  writeStorage(ROOM_KEY, room === "main" ? "" : room);
  return room;
}

export class LobbySync {
  readonly room: string;
  readonly device: string;
  private cacheKey: string;
  private doc: SyncDoc = { plays: {}, scores: {}, savedAt: 0 };
  private state: SyncState = "local";
  private listeners = new Set<(doc: SyncDoc, state: SyncState) => void>();
  private timer: number | null = null;
  private inflight = false;
  private dirty = false;

  constructor() {
    this.device = resolveDeviceId();
    this.room = resolveRoom();
    this.cacheKey = `lobby_sync_v1:${this.room}`;
    const cached = readStorage<SyncDoc>(this.cacheKey);
    if (cached) this.merge(cached);
    this.pull();
  }

  private emit(): void {
    this.listeners.forEach((fn) => {
      try {
        fn(this.doc, this.state);
      } catch {
        // ignore listener failure
      }
    });
  }

  private setState(next: SyncState): void {
    if (this.state === next) return;
    this.state = next;
    this.emit();
  }

  private persist(): void {
    this.doc.savedAt = Date.now();
    writeStorage(this.cacheKey, this.doc);
    this.emit();
  }

  private merge(src: Partial<SyncDoc> | null): boolean {
    if (!src || typeof src !== "object") return false;
    let changed = false;
    const plays = src.plays || {};
    Object.keys(plays).forEach((name) => {
      const row = plays[name];
      if (!row || typeof row !== "object") return;
      const mine = this.doc.plays[name] || (this.doc.plays[name] = {});
      Object.keys(row).forEach((dev) => {
        const n = Number(row[dev]);
        if (!Number.isFinite(n) || n <= 0) return;
        if (!(dev in mine) || mine[dev] < n) {
          mine[dev] = n;
          changed = true;
        }
      });
    });

    const scores = src.scores || {};
    Object.keys(scores).forEach((name) => {
      const s = scores[name];
      if (!s) return;
      const v = Number(s.best);
      if (!Number.isFinite(v) || v <= 0) return;
      const mine = this.doc.scores[name];
      if (!mine || !(mine.best >= v)) {
        this.doc.scores[name] = {
          best: v,
          by: s.by || "",
          at: s.at || 0,
        };
        changed = true;
      }
    });
    return changed;
  }

  private remoteBehind(remote: Partial<SyncDoc> | null): boolean {
    if (!remote) return true;
    const plays = remote.plays || {};
    const scores = remote.scores || {};
    for (const name of Object.keys(this.doc.plays)) {
      const mine = this.doc.plays[name] || {};
      const theirs = plays[name] || {};
      for (const dev of Object.keys(mine)) {
        if (!(dev in theirs) || theirs[dev] < mine[dev]) return true;
      }
    }
    for (const name of Object.keys(this.doc.scores)) {
      const rs = scores[name];
      if (!rs || !(Number(rs.best) >= this.doc.scores[name].best)) return true;
    }
    return false;
  }

  private schedule(delay = 900): void {
    if (this.timer !== null) window.clearTimeout(this.timer);
    this.timer = window.setTimeout(() => this.push(), delay);
  }

  push(): void {
    if (this.inflight) {
      this.dirty = true;
      return;
    }
    this.inflight = true;
    this.setState("syncing");
    fetch(BASE + encodeURIComponent(this.room), {
      method: "PUT",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({
        plays: this.doc.plays,
        scores: this.doc.scores,
        savedAt: this.doc.savedAt,
      }),
      cache: "no-store",
      keepalive: true,
    })
      .then((r) => {
        if (!r.ok) throw new Error(`http ${r.status}`);
        this.setState("online");
      })
      .catch(() => {
        this.setState("offline");
      })
      .finally(() => {
        this.inflight = false;
        if (this.dirty) {
          this.dirty = false;
          this.schedule(0);
        }
      });
  }

  pull(): void {
    fetch(`${BASE}${encodeURIComponent(this.room)}?${Date.now()}`, {
      cache: "no-store",
    })
      .then((r) => (r.ok ? r.text() : null))
      .then((txt) => {
        if (!txt) throw new Error("empty");
        const remote = JSON.parse(txt) as Partial<SyncDoc>;
        if (this.merge(remote)) this.persist();
        this.setState("online");
        if (this.remoteBehind(remote)) this.schedule(1200);
      })
      .catch(() => {
        this.setState(this.state === "local" ? "local" : "offline");
      });
  }

  playsOf(name: string): number {
    const row = this.doc.plays[name];
    if (!row) return 0;
    return Object.keys(row).reduce((sum, dev) => sum + (Number(row[dev]) || 0), 0);
  }

  totals(): Record<string, number> {
    const out: Record<string, number> = {};
    Object.keys(this.doc.plays).forEach((name) => {
      out[name] = this.playsOf(name);
    });
    return out;
  }

  bump(name: string): void {
    const row = this.doc.plays[name] || (this.doc.plays[name] = {});
    row[this.device] = (row[this.device] || 0) + 1;
    this.persist();
    this.schedule();
  }

  best(name: string): number {
    const s = this.doc.scores[name];
    return s && s.best > 0 ? s.best : 0;
  }

  score(name: string, value: number): boolean {
    const v = Number(value);
    if (!Number.isFinite(v) || v <= 0 || v > 1e12) return false;
    const cur = this.best(name);
    if (v <= cur) return false;
    this.doc.scores[name] = { best: v, by: this.device, at: Date.now() };
    this.persist();
    this.schedule();
    return true;
  }

  shareLink(): string {
    const base = window.location.href.split("#")[0].split("?")[0];
    return this.room === "main"
      ? base
      : `${base}?room=${encodeURIComponent(this.room)}`;
  }

  getSnapshot(): { doc: SyncDoc; state: SyncState } {
    return { doc: this.doc, state: this.state };
  }

  subscribe(fn: (doc: SyncDoc, state: SyncState) => void): () => void {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }
}

export const lobbySync = new LobbySync();
