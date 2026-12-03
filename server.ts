import express from "express";
import fs from "fs";
import http from "http";
import path from "path";
import { fileURLToPath } from "url";
import { WebSocket, WebSocketServer } from "ws";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === "production";
const HISTORY_FILE = "/tmp/lobby-chat-history.json";
const VIEWS_FILE = "/tmp/lobby-views.json";
const MAX_MESSAGES_PER_ROOM = 100;
const MAX_TEXT_LENGTH = 500;
const MAX_NAME_LENGTH = 24;
const ALLOWED_REACTIONS = new Set(["🔥", "👍", "🏆", "😂", "⚡", "🎮", "👏"]);

export interface ChatMessage {
  id: string;
  room: string;
  senderId: string;
  senderName: string;
  senderColor: string;
  playingGame?: string;
  text: string;
  createdAt: number;
  reactions?: Record<string, string[]>;
}

export interface ChatUser {
  senderId: string;
  name: string;
  color: string;
  playingGame?: string;
  joinedAt: number;
}

export interface LobbyMeetCall {
  spaceName: string;
  meetingUri: string;
  meetingCode: string;
  hostId: string;
  hostName: string;
  createdAt: number;
}

export interface LobbyPollOption {
  id: string;
  label: string;
  votes: string[];
}

export interface LobbyPoll {
  id: string;
  question: string;
  hostId: string;
  hostName: string;
  options: LobbyPollOption[];
  createdAt: number;
}

export interface LobbyChallengeEntry {
  senderId: string;
  name: string;
  color: string;
  score: number;
  updatedAt: number;
}

export interface LobbyChallenge {
  id: string;
  gameName: string;
  hostId: string;
  hostName: string;
  durationSec: number;
  startedAt: number;
  endsAt: number;
  entries: Record<string, LobbyChallengeEntry>;
}

interface ConnectedClient {
  ws: WebSocket;
  clientId: string;
  room: string;
  senderId: string;
  name: string;
  color: string;
  playingGame?: string;
  joinedAt: number;
  isAlive: boolean;
}

function cleanRoom(raw: unknown): string {
  const s = String(raw || "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 40);
  return s || "main";
}

function cleanName(raw: unknown, fallback = "PLAYER"): string {
  const s = String(raw || "")
    .replace(/[\r\n\t]/g, " ")
    .trim()
    .slice(0, MAX_NAME_LENGTH);
  return s || fallback;
}

function cleanColor(raw: unknown): string {
  const s = String(raw || "").trim();
  return /^#[0-9a-fA-F]{6}$/.test(s) ? s : "#7ef0ff";
}

function cleanGame(raw: unknown): string | undefined {
  const s = String(raw || "")
    .replace(/[\r\n\t]/g, " ")
    .trim()
    .slice(0, 48);
  return s || undefined;
}

function cleanText(raw: unknown): string {
  return String(raw || "")
    .replace(/\r\n/g, "\n")
    .trim()
    .slice(0, MAX_TEXT_LENGTH);
}

function cleanEmoji(raw: unknown): string | null {
  const s = String(raw || "").trim();
  return ALLOWED_REACTIONS.has(s) ? s : null;
}

function loadHistory(): Record<string, ChatMessage[]> {
  try {
    if (!fs.existsSync(HISTORY_FILE)) return {};
    const parsed = JSON.parse(fs.readFileSync(HISTORY_FILE, "utf8"));
    if (!parsed || typeof parsed !== "object") return {};
    const out: Record<string, ChatMessage[]> = {};
    for (const [room, list] of Object.entries(parsed)) {
      if (!Array.isArray(list)) continue;
      out[cleanRoom(room)] = list
        .filter(
          (m): m is ChatMessage =>
            !!m &&
            typeof m === "object" &&
            typeof m.id === "string" &&
            typeof m.text === "string" &&
            typeof m.createdAt === "number"
        )
        .slice(-MAX_MESSAGES_PER_ROOM);
    }
    return out;
  } catch {
    return {};
  }
}

interface ViewsStore {
  lobby: Record<string, string[]>;
  games: Record<string, Record<string, string[]>>;
}

function cleanViewerId(raw: unknown): string {
  return String(raw || "")
    .replace(/[^a-z0-9_-]/gi, "")
    .slice(0, 48);
}

function loadViews(): ViewsStore {
  try {
    if (!fs.existsSync(VIEWS_FILE)) return { lobby: {}, games: {} };
    const parsed = JSON.parse(fs.readFileSync(VIEWS_FILE, "utf8"));
    if (!parsed || typeof parsed !== "object") return { lobby: {}, games: {} };
    const lobby: Record<string, string[]> = {};
    const games: Record<string, Record<string, string[]>> = {};

    if (parsed.lobby && typeof parsed.lobby === "object") {
      for (const [room, list] of Object.entries(parsed.lobby)) {
        if (!Array.isArray(list)) continue;
        lobby[cleanRoom(room)] = Array.from(
          new Set(list.map(cleanViewerId).filter(Boolean))
        );
      }
    }

    if (parsed.games && typeof parsed.games === "object") {
      for (const [room, byGame] of Object.entries(parsed.games)) {
        if (!byGame || typeof byGame !== "object") continue;
        const r = cleanRoom(room);
        games[r] = {};
        for (const [gameKey, list] of Object.entries(
          byGame as Record<string, unknown>
        )) {
          if (!Array.isArray(list)) continue;
          const cleanKey = cleanGame(gameKey);
          if (!cleanKey) continue;
          games[r][cleanKey] = Array.from(
            new Set(list.map(cleanViewerId).filter(Boolean))
          );
        }
      }
    }
    return { lobby, games };
  } catch {
    return { lobby: {}, games: {} };
  }
}

const roomMessages: Record<string, ChatMessage[]> = loadHistory();
const viewsStore: ViewsStore = loadViews();
const roomClients = new Map<string, Set<ConnectedClient>>();
const roomMeet: Record<string, LobbyMeetCall | null> = {};
const roomPolls: Record<string, LobbyPoll | null> = {};
const roomChallenges: Record<string, LobbyChallenge | null> = {};
let saveTimer: NodeJS.Timeout | null = null;
let saveViewsTimer: NodeJS.Timeout | null = null;

function cleanMeetUri(raw: unknown): string | null {
  try {
    const u = new URL(String(raw || "").trim());
    if (u.protocol !== "https:" || u.hostname !== "meet.google.com") return null;
    return u.href;
  } catch {
    return null;
  }
}

function schedulePersist(): void {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      fs.writeFileSync(HISTORY_FILE, JSON.stringify(roomMessages), "utf8");
    } catch {
      // ignore disk write issues in ephemeral containers
    }
  }, 400);
}

function schedulePersistViews(): void {
  if (saveViewsTimer) return;
  saveViewsTimer = setTimeout(() => {
    saveViewsTimer = null;
    try {
      fs.writeFileSync(VIEWS_FILE, JSON.stringify(viewsStore), "utf8");
    } catch {
      // ignore disk write issues in ephemeral containers
    }
  }, 300);
}

function recordLobbyView(
  room: string,
  viewerId: string
): { counted: boolean; total: number } {
  const cleanId = cleanViewerId(viewerId);
  const list = viewsStore.lobby[room] || (viewsStore.lobby[room] = []);
  if (!cleanId) return { counted: false, total: list.length };
  if (list.includes(cleanId)) {
    return { counted: false, total: list.length };
  }
  list.push(cleanId);
  schedulePersistViews();
  return { counted: true, total: list.length };
}

function recordGameView(
  room: string,
  gameKey: string,
  viewerId: string
): { counted: boolean; total: number } {
  const cleanId = cleanViewerId(viewerId);
  const cleanG = cleanGame(gameKey);
  if (!cleanG) return { counted: false, total: 0 };
  const roomMap = viewsStore.games[room] || (viewsStore.games[room] = {});
  const list = roomMap[cleanG] || (roomMap[cleanG] = []);
  if (!cleanId) return { counted: false, total: list.length };
  if (list.includes(cleanId)) {
    return { counted: false, total: list.length };
  }
  list.push(cleanId);
  schedulePersistViews();
  return { counted: true, total: list.length };
}

function getViewsSummary(room: string, viewerId?: string) {
  const cleanId = cleanViewerId(viewerId);
  const lobbyList = viewsStore.lobby[room] || [];
  const roomGames = viewsStore.games[room] || {};
  const gameViews: Record<string, number> = {};
  const viewedGames: string[] = [];
  for (const [gKey, list] of Object.entries(roomGames)) {
    gameViews[gKey] = list.length;
    if (cleanId && list.includes(cleanId)) {
      viewedGames.push(gKey);
    }
  }
  return {
    room,
    lobbyViews: lobbyList.length,
    liveViewers: getRoomUsers(room).length,
    hasViewedLobby: cleanId ? lobbyList.includes(cleanId) : false,
    gameViews,
    viewedGames,
  };
}

function getRoomUsers(room: string): ChatUser[] {
  const clients = roomClients.get(room);
  if (!clients) return [];
  const bySender = new Map<string, ChatUser>();
  for (const c of clients) {
    const existing = bySender.get(c.senderId);
    if (!existing || c.joinedAt >= existing.joinedAt) {
      bySender.set(c.senderId, {
        senderId: c.senderId,
        name: c.name,
        color: c.color,
        playingGame: c.playingGame,
        joinedAt: c.joinedAt,
      });
    }
  }
  return Array.from(bySender.values()).sort((a, b) => a.joinedAt - b.joinedAt);
}

function sendJson(ws: WebSocket, payload: unknown): void {
  if (ws.readyState !== WebSocket.OPEN) return;
  try {
    ws.send(JSON.stringify(payload));
  } catch {
    // ignore send error on closing socket
  }
}

function broadcastRoom(room: string, payload: unknown): void {
  const clients = roomClients.get(room);
  if (!clients) return;
  const serialized = JSON.stringify(payload);
  for (const c of clients) {
    if (c.ws.readyState === WebSocket.OPEN) {
      try {
        c.ws.send(serialized);
      } catch {
        // ignore
      }
    }
  }
}

function detachClient(client: ConnectedClient): void {
  if (!client.room) return;
  const set = roomClients.get(client.room);
  if (!set) return;
  if (set.delete(client)) {
    const prevRoom = client.room;
    client.room = "";
    if (set.size === 0) {
      roomClients.delete(prevRoom);
    }
    broadcastRoom(prevRoom, {
      type: "presence:update",
      room: prevRoom,
      users: getRoomUsers(prevRoom),
    });
    const summary = getViewsSummary(prevRoom);
    broadcastRoom(prevRoom, {
      type: "views:update",
      room: prevRoom,
      lobbyViews: summary.lobbyViews,
      liveViewers: summary.liveViewers,
      gameViews: summary.gameViews,
    });
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get("/api/chat/room/:room", (req, res) => {
    const room = cleanRoom(req.params.room);
    res.json({
      room,
      messages: roomMessages[room] || [],
      users: getRoomUsers(room),
      meet: roomMeet[room] || null,
      poll: roomPolls[room] || null,
      challenge: roomChallenges[room] || null,
    });
  });

  app.get("/api/views/:room", (req, res) => {
    const room = cleanRoom(req.params.room);
    const viewerId = cleanViewerId(req.query.viewerId);
    res.json(getViewsSummary(room, viewerId));
  });

  app.post("/api/views/:room/visit", (req, res) => {
    const room = cleanRoom(req.params.room);
    const viewerId = cleanViewerId(req.body?.viewerId);
    const gameId = cleanGame(req.body?.gameId);
    if (!viewerId) {
      res.status(400).json({ error: "Missing viewerId" });
      return;
    }
    const result = gameId
      ? recordGameView(room, gameId, viewerId)
      : recordLobbyView(room, viewerId);
    const summary = getViewsSummary(room, viewerId);
    if (result.counted) {
      broadcastRoom(room, {
        type: "views:update",
        room,
        lobbyViews: summary.lobbyViews,
        liveViewers: summary.liveViewers,
        gameViews: summary.gameViews,
      });
    }
    res.json({
      ...summary,
      counted: result.counted,
      alreadyViewed: !result.counted,
      gameId: gameId || null,
    });
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  } else {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  }

  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({
    server: httpServer,
    path: "/ws/chat",
  });

  const heartbeat = setInterval(() => {
    for (const set of roomClients.values()) {
      for (const client of set) {
        if (!client.isAlive) {
          detachClient(client);
          client.ws.terminate();
          continue;
        }
        client.isAlive = false;
        try {
          client.ws.ping();
        } catch {
          // ignore
        }
      }
    }
  }, 30000);

  wss.on("close", () => {
    clearInterval(heartbeat);
  });

  wss.on("connection", (ws) => {
    const client: ConnectedClient = {
      ws,
      clientId: Math.random().toString(36).slice(2, 10),
      room: "",
      senderId: "",
      name: "PLAYER",
      color: "#7ef0ff",
      joinedAt: Date.now(),
      isAlive: true,
    };

    ws.on("pong", () => {
      client.isAlive = true;
    });

    ws.on("message", (raw) => {
      client.isAlive = true;
      let msg: Record<string, unknown>;
      try {
        msg = JSON.parse(raw.toString()) as Record<string, unknown>;
      } catch {
        return;
      }

      const type = String(msg.type || "");

      if (type === "ping") {
        sendJson(ws, { type: "pong" });
        return;
      }

      if (type === "chat:join") {
        const nextRoom = cleanRoom(msg.room);
        const senderId =
          String(msg.senderId || "")
            .replace(/[^a-z0-9_-]/gi, "")
            .slice(0, 40) || client.clientId;
        const name = cleanName(msg.name, `PLAYER-${senderId.slice(-3).toUpperCase()}`);
        const color = cleanColor(msg.color);
        const playingGame = cleanGame(msg.playingGame);

        if (client.room && client.room !== nextRoom) {
          detachClient(client);
        }

        client.room = nextRoom;
        client.senderId = senderId;
        client.name = name;
        client.color = color;
        client.playingGame = playingGame;
        client.joinedAt = Date.now();

        let set = roomClients.get(nextRoom);
        if (!set) {
          set = new Set();
          roomClients.set(nextRoom, set);
        }
        set.add(client);

        const visitResult = recordLobbyView(nextRoom, senderId);
        const viewsSummary = getViewsSummary(nextRoom, senderId);

        sendJson(ws, {
          type: "chat:init",
          room: nextRoom,
          messages: roomMessages[nextRoom] || [],
          users: getRoomUsers(nextRoom),
          meet: roomMeet[nextRoom] || null,
          poll: roomPolls[nextRoom] || null,
          challenge: roomChallenges[nextRoom] || null,
          views: {
            ...viewsSummary,
            countedThisVisit: visitResult.counted,
          },
        });

        broadcastRoom(nextRoom, {
          type: "presence:update",
          room: nextRoom,
          users: getRoomUsers(nextRoom),
        });
        broadcastRoom(nextRoom, {
          type: "views:update",
          room: nextRoom,
          lobbyViews: viewsSummary.lobbyViews,
          liveViewers: viewsSummary.liveViewers,
          gameViews: viewsSummary.gameViews,
        });
        return;
      }

      if (!client.room) return;

      if (type === "views:game") {
        const gameId = cleanGame(msg.gameId);
        if (!gameId) return;
        const result = recordGameView(client.room, gameId, client.senderId);
        const summary = getViewsSummary(client.room, client.senderId);
        sendJson(ws, {
          type: "views:game_ack",
          room: client.room,
          gameId,
          counted: result.counted,
          alreadyViewed: !result.counted,
          total: result.total,
          viewedGames: summary.viewedGames,
        });
        if (result.counted) {
          broadcastRoom(client.room, {
            type: "views:update",
            room: client.room,
            lobbyViews: summary.lobbyViews,
            liveViewers: summary.liveViewers,
            gameViews: summary.gameViews,
          });
        }
        return;
      }

      if (type === "chat:profile") {
        if (msg.name !== undefined) {
          client.name = cleanName(msg.name, client.name);
        }
        if (msg.color !== undefined) {
          client.color = cleanColor(msg.color);
        }
        if (msg.playingGame !== undefined) {
          client.playingGame = cleanGame(msg.playingGame);
        }
        broadcastRoom(client.room, {
          type: "presence:update",
          room: client.room,
          users: getRoomUsers(client.room),
        });
        return;
      }

      if (type === "chat:typing") {
        broadcastRoom(client.room, {
          type: "chat:typing",
          room: client.room,
          senderId: client.senderId,
          senderName: client.name,
          isTyping: Boolean(msg.isTyping),
        });
        return;
      }

      if (type === "reaction:send") {
        const emoji = cleanEmoji(msg.emoji);
        if (!emoji) return;
        broadcastRoom(client.room, {
          type: "reaction:burst",
          room: client.room,
          id: `r_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          emoji,
          senderId: client.senderId,
          senderName: client.name,
          senderColor: client.color,
          createdAt: Date.now(),
        });
        return;
      }

      if (type === "chat:react") {
        const messageId = String(msg.messageId || "").slice(0, 64);
        const emoji = cleanEmoji(msg.emoji);
        if (!messageId || !emoji) return;
        const list = roomMessages[client.room];
        if (!list) return;
        const target = list.find((m) => m.id === messageId);
        if (!target) return;
        if (!target.reactions) target.reactions = {};
        const voters = target.reactions[emoji] || [];
        const has = voters.includes(client.senderId);
        const nextVoters = has
          ? voters.filter((id) => id !== client.senderId)
          : [...voters, client.senderId];
        if (nextVoters.length === 0) {
          delete target.reactions[emoji];
        } else {
          target.reactions[emoji] = nextVoters;
        }
        schedulePersist();
        broadcastRoom(client.room, {
          type: "chat:message_update",
          room: client.room,
          message: target,
        });
        return;
      }

      if (type === "meet:set") {
        const meetingUri = cleanMeetUri(msg.meetingUri);
        if (!meetingUri) return;
        const spaceName = String(msg.spaceName || "")
          .replace(/[^a-zA-Z0-9_/-]/g, "")
          .slice(0, 80);
        const meetingCode = String(msg.meetingCode || "")
          .replace(/[^a-zA-Z0-9-]/g, "")
          .slice(0, 32);
        const entry: LobbyMeetCall = {
          spaceName,
          meetingUri,
          meetingCode,
          hostId: client.senderId,
          hostName: client.name,
          createdAt: Date.now(),
        };
        roomMeet[client.room] = entry;
        broadcastRoom(client.room, {
          type: "meet:update",
          room: client.room,
          meet: entry,
        });
        return;
      }

      if (type === "meet:clear") {
        roomMeet[client.room] = null;
        broadcastRoom(client.room, {
          type: "meet:update",
          room: client.room,
          meet: null,
        });
        return;
      }

      if (type === "poll:create") {
        const rawOptions = Array.isArray(msg.options) ? msg.options : [];
        const labels = rawOptions
          .map((o) => String(o || "").replace(/[\r\n\t]/g, " ").trim().slice(0, 48))
          .filter(Boolean)
          .slice(0, 4);
        if (labels.length < 2) return;
        const question =
          String(msg.question || "Next game in the lobby?")
            .replace(/[\r\n\t]/g, " ")
            .trim()
            .slice(0, 80) || "Next game in the lobby?";
        const poll: LobbyPoll = {
          id: `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          question,
          hostId: client.senderId,
          hostName: client.name,
          options: labels.map((label, idx) => ({
            id: `o_${idx}`,
            label,
            votes: [],
          })),
          createdAt: Date.now(),
        };
        roomPolls[client.room] = poll;
        broadcastRoom(client.room, {
          type: "poll:update",
          room: client.room,
          poll,
        });
        return;
      }

      if (type === "poll:vote") {
        const poll = roomPolls[client.room];
        if (!poll) return;
        const optionId = String(msg.optionId || "");
        const target = poll.options.find((o) => o.id === optionId);
        if (!target) return;
        const alreadyVotedThis = target.votes.includes(client.senderId);
        for (const opt of poll.options) {
          opt.votes = opt.votes.filter((id) => id !== client.senderId);
        }
        if (!alreadyVotedThis) {
          target.votes.push(client.senderId);
        }
        broadcastRoom(client.room, {
          type: "poll:update",
          room: client.room,
          poll,
        });
        return;
      }

      if (type === "poll:clear") {
        roomPolls[client.room] = null;
        broadcastRoom(client.room, {
          type: "poll:update",
          room: client.room,
          poll: null,
        });
        return;
      }

      if (type === "challenge:create") {
        const gameName = cleanGame(msg.gameName);
        if (!gameName) return;
        const rawDur = Number(msg.durationSec);
        const durationSec =
          rawDur === 120 || rawDur === 180 ? rawDur : 60;
        const now = Date.now();
        const challenge: LobbyChallenge = {
          id: `c_${now}_${Math.random().toString(36).slice(2, 6)}`,
          gameName,
          hostId: client.senderId,
          hostName: client.name,
          durationSec,
          startedAt: now,
          endsAt: now + durationSec * 1000,
          entries: {
            [client.senderId]: {
              senderId: client.senderId,
              name: client.name,
              color: client.color,
              score: 0,
              updatedAt: now,
            },
          },
        };
        roomChallenges[client.room] = challenge;
        broadcastRoom(client.room, {
          type: "challenge:update",
          room: client.room,
          challenge,
        });
        return;
      }

      if (type === "challenge:join") {
        const ch = roomChallenges[client.room];
        if (!ch) return;
        if (!ch.entries[client.senderId]) {
          ch.entries[client.senderId] = {
            senderId: client.senderId,
            name: client.name,
            color: client.color,
            score: 0,
            updatedAt: Date.now(),
          };
          broadcastRoom(client.room, {
            type: "challenge:update",
            room: client.room,
            challenge: ch,
          });
        }
        return;
      }

      if (type === "challenge:score") {
        const ch = roomChallenges[client.room];
        if (!ch) return;
        const score = Number(msg.score);
        if (!Number.isFinite(score) || score < 0 || score > 1e12) return;
        const prev = ch.entries[client.senderId];
        const nextBest = prev ? Math.max(prev.score, score) : score;
        ch.entries[client.senderId] = {
          senderId: client.senderId,
          name: client.name,
          color: client.color,
          score: nextBest,
          updatedAt: Date.now(),
        };
        broadcastRoom(client.room, {
          type: "challenge:update",
          room: client.room,
          challenge: ch,
        });
        return;
      }

      if (type === "challenge:clear") {
        roomChallenges[client.room] = null;
        broadcastRoom(client.room, {
          type: "challenge:update",
          room: client.room,
          challenge: null,
        });
        return;
      }

      if (type === "chat:send") {
        const text = cleanText(msg.text);
        if (!text) return;

        const msgId =
          String(msg.id || "")
            .replace(/[^a-z0-9_-]/gi, "")
            .slice(0, 48) ||
          `m_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

        const list =
          roomMessages[client.room] || (roomMessages[client.room] = []);

        const existing = list.find((m) => m.id === msgId);
        if (existing) {
          sendJson(ws, {
            type: "chat:message",
            room: client.room,
            message: existing,
          });
          return;
        }

        const entry: ChatMessage = {
          id: msgId,
          room: client.room,
          senderId: client.senderId,
          senderName: client.name,
          senderColor: client.color,
          playingGame: client.playingGame,
          text,
          createdAt: Date.now(),
          reactions: {},
        };

        list.push(entry);
        if (list.length > MAX_MESSAGES_PER_ROOM) {
          list.splice(0, list.length - MAX_MESSAGES_PER_ROOM);
        }
        schedulePersist();

        broadcastRoom(client.room, {
          type: "chat:message",
          room: client.room,
          message: entry,
        });
      }
    });

    ws.on("close", () => {
      detachClient(client);
    });

    ws.on("error", () => {
      detachClient(client);
    });
  });

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Lobby server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
