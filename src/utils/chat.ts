import { useCallback, useEffect, useRef, useState } from "react";
import { blip } from "./audio";
import { lobbySync } from "./sync";

export interface ChatMessage {
  id: string;
  room: string;
  senderId: string;
  senderName: string;
  senderColor: string;
  playingGame?: string;
  text: string;
  createdAt: number;
  pending?: boolean;
  reactions?: Record<string, string[]>;
}

export interface ChatUser {
  senderId: string;
  name: string;
  color: string;
  playingGame?: string;
  joinedAt: number;
}

export interface ChatProfile {
  name: string;
  color: string;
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

export interface ReactionBurst {
  id: string;
  emoji: string;
  senderId: string;
  senderName: string;
  senderColor: string;
  xPercent: number;
}

export interface LiveViewState {
  lobbyViews: number;
  liveViewers: number;
  hasViewedLobby: boolean;
  lobbyStatus: "checking" | "counted" | "already_viewed";
  gameViews: Record<string, number>;
  viewedGames: string[];
}

export interface GameViewAck {
  gameId: string;
  counted: boolean;
  alreadyViewed: boolean;
  total: number;
}

export const CHAT_COLORS = [
  "#7ef0ff",
  "#ff2e6b",
  "#ffd24a",
  "#5ee08a",
  "#b28dff",
  "#ff9d3d",
];

export const QUICK_EMOJIS = ["🔥", "🏆", "⚡", "🎮", "👏", "😂"];

const PROFILE_KEY = "lobby_chat_profile_v1";

function loadProfile(): ChatProfile {
  const defaultIdx =
    lobbySync.device
      .split("")
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % CHAT_COLORS.length;
  const fallback: ChatProfile = {
    name: `PLAYER-${lobbySync.device.slice(-3).toUpperCase()}`,
    color: CHAT_COLORS[defaultIdx] || "#7ef0ff",
  };
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<ChatProfile>;
    return {
      name: (parsed.name || fallback.name).trim().slice(0, 24) || fallback.name,
      color:
        parsed.color && /^#[0-9a-fA-F]{6}$/.test(parsed.color)
          ? parsed.color
          : fallback.color,
    };
  } catch {
    return fallback;
  }
}

export function useLobbyChat(options: {
  isOpen: boolean;
  playingGame?: string;
}) {
  const { isOpen, playingGame } = options;
  const [profile, setProfile] = useState<ChatProfile>(() => loadProfile());
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [users, setUsers] = useState<ChatUser[]>([]);
  const [activeMeet, setActiveMeet] = useState<LobbyMeetCall | null>(null);
  const [activePoll, setActivePoll] = useState<LobbyPoll | null>(null);
  const [activeChallenge, setActiveChallenge] = useState<LobbyChallenge | null>(null);
  const [typingUsers, setTypingUsers] = useState<Record<string, string>>({});
  const [bursts, setBursts] = useState<ReactionBurst[]>([]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [viewState, setViewState] = useState<LiveViewState>({
    lobbyViews: 0,
    liveViewers: 0,
    hasViewedLobby: false,
    lobbyStatus: "checking",
    gameViews: {},
    viewedGames: [],
  });
  const [lastGameAck, setLastGameAck] = useState<GameViewAck | null>(null);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const attemptRef = useRef<number>(0);
  const pendingQueueRef = useRef<{ id: string; text: string }[]>([]);
  const isOpenRef = useRef<boolean>(isOpen);
  const profileRef = useRef<ChatProfile>(profile);
  const playingGameRef = useRef<string | undefined>(playingGame);
  const disposedRef = useRef<boolean>(false);
  const typingTimersRef = useRef<Record<string, number>>({});
  const countedThisMountRef = useRef<boolean | null>(null);

  isOpenRef.current = isOpen;
  profileRef.current = profile;
  playingGameRef.current = playingGame;

  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
    }
  }, [isOpen]);

  const sendRaw = useCallback((payload: unknown): boolean => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return false;
    try {
      ws.send(JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }, []);

  useEffect(() => {
    disposedRef.current = false;

    const flushPending = () => {
      if (!pendingQueueRef.current.length) return;
      const remaining: { id: string; text: string }[] = [];
      for (const item of pendingQueueRef.current) {
        if (!sendRaw({ type: "chat:send", id: item.id, text: item.text })) {
          remaining.push(item);
        }
      }
      pendingQueueRef.current = remaining;
    };

    const connect = () => {
      if (disposedRef.current) return;
      const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
      const wsUrl = `${proto}//${window.location.host}/ws/chat`;

      let ws: WebSocket;
      try {
        ws = new WebSocket(wsUrl);
      } catch {
        scheduleReconnect();
        return;
      }

      wsRef.current = ws;

      ws.onopen = () => {
        attemptRef.current = 0;
        sendRaw({
          type: "chat:join",
          room: lobbySync.room,
          senderId: lobbySync.device,
          name: profileRef.current.name,
          color: profileRef.current.color,
          playingGame: playingGameRef.current || "",
        });
        flushPending();
      };

      ws.onmessage = (evt) => {
        let data: {
          type?: string;
          messages?: ChatMessage[];
          message?: ChatMessage;
          users?: ChatUser[];
          meet?: LobbyMeetCall | null;
          poll?: LobbyPoll | null;
          challenge?: LobbyChallenge | null;
          views?: {
            lobbyViews?: number;
            liveViewers?: number;
            hasViewedLobby?: boolean;
            countedThisVisit?: boolean;
            gameViews?: Record<string, number>;
            viewedGames?: string[];
          };
          lobbyViews?: number;
          liveViewers?: number;
          gameViews?: Record<string, number>;
          gameId?: string;
          counted?: boolean;
          alreadyViewed?: boolean;
          total?: number;
          viewedGames?: string[];
          senderId?: string;
          senderName?: string;
          senderColor?: string;
          isTyping?: boolean;
          id?: string;
          emoji?: string;
        };
        try {
          data = JSON.parse(String(evt.data));
        } catch {
          return;
        }

        if (data.type === "chat:init") {
          const incoming = Array.isArray(data.messages) ? data.messages : [];
          setMessages((prev) => {
            const byId = new Map<string, ChatMessage>();
            for (const m of incoming) {
              byId.set(m.id, { ...m, pending: false });
            }
            for (const m of prev) {
              if (m.pending && !byId.has(m.id)) {
                byId.set(m.id, m);
              }
            }
            return Array.from(byId.values()).sort(
              (a, b) => a.createdAt - b.createdAt
            );
          });
          if (Array.isArray(data.users)) {
            setUsers(data.users);
          }
          if (data.meet !== undefined) {
            setActiveMeet(data.meet);
          }
          if (data.poll !== undefined) {
            setActivePoll(data.poll);
          }
          if (data.challenge !== undefined) {
            setActiveChallenge(data.challenge);
          }
          if (data.views) {
            if (countedThisMountRef.current === null) {
              countedThisMountRef.current = Boolean(data.views.countedThisVisit);
            }
            const counted = countedThisMountRef.current;
            setViewState({
              lobbyViews: Number(data.views.lobbyViews) || 0,
              liveViewers: Number(data.views.liveViewers) || 0,
              hasViewedLobby: Boolean(data.views.hasViewedLobby),
              lobbyStatus: counted ? "counted" : "already_viewed",
              gameViews: data.views.gameViews || {},
              viewedGames: Array.isArray(data.views.viewedGames)
                ? data.views.viewedGames
                : [],
            });
          }
          return;
        }

        if (data.type === "views:update") {
          setViewState((prev) => ({
            ...prev,
            lobbyViews:
              typeof data.lobbyViews === "number"
                ? data.lobbyViews
                : prev.lobbyViews,
            liveViewers:
              typeof data.liveViewers === "number"
                ? data.liveViewers
                : prev.liveViewers,
            gameViews:
              data.gameViews && typeof data.gameViews === "object"
                ? data.gameViews
                : prev.gameViews,
          }));
          return;
        }

        if (data.type === "views:game_ack" && data.gameId) {
          const gid = data.gameId;
          const total = Number(data.total) || 0;
          const counted = Boolean(data.counted);
          setViewState((prev) => ({
            ...prev,
            gameViews: { ...prev.gameViews, [gid]: total },
            viewedGames: Array.isArray(data.viewedGames)
              ? data.viewedGames
              : prev.viewedGames.includes(gid)
              ? prev.viewedGames
              : [...prev.viewedGames, gid],
          }));
          setLastGameAck({
            gameId: gid,
            counted,
            alreadyViewed: Boolean(data.alreadyViewed),
            total,
          });
          return;
        }

        if (data.type === "meet:update") {
          setActiveMeet(data.meet || null);
          return;
        }

        if (data.type === "poll:update") {
          setActivePoll(data.poll || null);
          return;
        }

        if (data.type === "challenge:update") {
          setActiveChallenge(data.challenge || null);
          return;
        }

        if (data.type === "chat:typing" && data.senderId) {
          const sid = data.senderId;
          if (sid === lobbySync.device) return;
          if (typingTimersRef.current[sid]) {
            window.clearTimeout(typingTimersRef.current[sid]);
            delete typingTimersRef.current[sid];
          }
          if (data.isTyping) {
            setTypingUsers((prev) => ({
              ...prev,
              [sid]: data.senderName || "Someone",
            }));
            typingTimersRef.current[sid] = window.setTimeout(() => {
              setTypingUsers((prev) => {
                const copy = { ...prev };
                delete copy[sid];
                return copy;
              });
            }, 3200);
          } else {
            setTypingUsers((prev) => {
              const copy = { ...prev };
              delete copy[sid];
              return copy;
            });
          }
          return;
        }

        if (data.type === "reaction:burst" && data.emoji) {
          const burstId =
            data.id || `b_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
          const burst: ReactionBurst = {
            id: burstId,
            emoji: data.emoji,
            senderId: data.senderId || "",
            senderName: data.senderName || "Player",
            senderColor: data.senderColor || "#7ef0ff",
            xPercent: 12 + Math.floor(Math.random() * 76),
          };
          setBursts((prev) => [...prev.slice(-14), burst]);
          if (burst.senderId !== lobbySync.device) {
            blip(960, 0.04, "triangle", 0.02);
          }
          window.setTimeout(() => {
            setBursts((prev) => prev.filter((b) => b.id !== burstId));
          }, 2600);
          return;
        }

        if (data.type === "chat:message_update" && data.message) {
          const updated = data.message;
          setMessages((prev) =>
            prev.map((m) => (m.id === updated.id ? { ...updated, pending: false } : m))
          );
          return;
        }

        if (data.type === "chat:message" && data.message) {
          const incoming = data.message;
          let wasNewFromOther = false;
          setMessages((prev) => {
            const idx = prev.findIndex((m) => m.id === incoming.id);
            if (idx >= 0) {
              const copy = prev.slice();
              copy[idx] = { ...incoming, pending: false };
              return copy;
            }
            if (incoming.senderId !== lobbySync.device) {
              wasNewFromOther = true;
            }
            return [...prev, { ...incoming, pending: false }].slice(-120);
          });

          if (wasNewFromOther) {
            if (!isOpenRef.current) {
              setUnreadCount((c) => c + 1);
            }
            blip(880, 0.05, "triangle", 0.025);
          }
          return;
        }

        if (data.type === "presence:update" && Array.isArray(data.users)) {
          setUsers(data.users);
        }
      };

      ws.onclose = () => {
        if (wsRef.current === ws) {
          wsRef.current = null;
        }
        if (!disposedRef.current) {
          scheduleReconnect();
        }
      };

      ws.onerror = () => {
        // close event follows and triggers reconnect
      };
    };

    const scheduleReconnect = () => {
      if (disposedRef.current || reconnectTimerRef.current !== null) return;
      const delay = Math.min(8000, 800 * Math.pow(2, attemptRef.current));
      attemptRef.current = Math.min(attemptRef.current + 1, 5);
      reconnectTimerRef.current = window.setTimeout(() => {
        reconnectTimerRef.current = null;
        connect();
      }, delay);
    };

    connect();

    const pingInterval = window.setInterval(() => {
      sendRaw({ type: "ping" });
    }, 25000);

    return () => {
      disposedRef.current = true;
      window.clearInterval(pingInterval);
      Object.values(typingTimersRef.current).forEach((t) =>
        window.clearTimeout(t)
      );
      typingTimersRef.current = {};
      if (reconnectTimerRef.current !== null) {
        window.clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      if (wsRef.current) {
        try {
          wsRef.current.close();
        } catch {
          // ignore
        }
        wsRef.current = null;
      }
    };
  }, [sendRaw]);

  useEffect(() => {
    sendRaw({
      type: "chat:profile",
      playingGame: playingGame || "",
    });
  }, [playingGame, sendRaw]);

  const updateProfile = useCallback(
    (patch: Partial<ChatProfile>) => {
      setProfile((prev) => {
        const next: ChatProfile = {
          name:
            patch.name !== undefined
              ? patch.name.trim().slice(0, 24) || prev.name
              : prev.name,
          color:
            patch.color && /^#[0-9a-fA-F]{6}$/.test(patch.color)
              ? patch.color
              : prev.color,
        };
        try {
          localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        sendRaw({
          type: "chat:profile",
          name: next.name,
          color: next.color,
        });
        return next;
      });
    },
    [sendRaw]
  );

  const sendMessage = useCallback(
    (rawText: string) => {
      const text = rawText.trim().slice(0, 500);
      if (!text) return false;

      const id = `m_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const optimistic: ChatMessage = {
        id,
        room: lobbySync.room,
        senderId: lobbySync.device,
        senderName: profileRef.current.name,
        senderColor: profileRef.current.color,
        playingGame: playingGameRef.current,
        text,
        createdAt: Date.now(),
        pending: true,
        reactions: {},
      };

      setMessages((prev) => [...prev, optimistic].slice(-120));
      blip(660, 0.05, "square", 0.025);

      if (!sendRaw({ type: "chat:send", id, text })) {
        pendingQueueRef.current.push({ id, text });
      }
      sendRaw({ type: "chat:typing", isTyping: false });
      return true;
    },
    [sendRaw]
  );

  const toggleMessageReaction = useCallback(
    (messageId: string, emoji: string) => {
      sendRaw({ type: "chat:react", messageId, emoji });
      blip(780, 0.04, "triangle", 0.02);
    },
    [sendRaw]
  );

  const sendReactionBurst = useCallback(
    (emoji: string) => {
      sendRaw({ type: "reaction:send", emoji });
      blip(920, 0.05, "triangle", 0.025);
    },
    [sendRaw]
  );

  const setTyping = useCallback(
    (isTyping: boolean) => {
      sendRaw({ type: "chat:typing", isTyping });
    },
    [sendRaw]
  );

  const shareMeetCall = useCallback(
    (info: { spaceName: string; meetingUri: string; meetingCode: string }) => {
      const next: LobbyMeetCall = {
        ...info,
        hostId: lobbySync.device,
        hostName: profileRef.current.name,
        createdAt: Date.now(),
      };
      setActiveMeet(next);
      sendRaw({
        type: "meet:set",
        spaceName: info.spaceName,
        meetingUri: info.meetingUri,
        meetingCode: info.meetingCode,
      });
    },
    [sendRaw]
  );

  const clearMeetCall = useCallback(() => {
    setActiveMeet(null);
    sendRaw({ type: "meet:clear" });
  }, [sendRaw]);

  const createPoll = useCallback(
    (question: string, optionsList: string[]) => {
      sendRaw({ type: "poll:create", question, options: optionsList });
    },
    [sendRaw]
  );

  const votePoll = useCallback(
    (optionId: string) => {
      sendRaw({ type: "poll:vote", optionId });
      blip(720, 0.05, "square", 0.025);
    },
    [sendRaw]
  );

  const clearPoll = useCallback(() => {
    setActivePoll(null);
    sendRaw({ type: "poll:clear" });
  }, [sendRaw]);

  const createChallenge = useCallback(
    (gameName: string, durationSec: number) => {
      sendRaw({ type: "challenge:create", gameName, durationSec });
    },
    [sendRaw]
  );

  const joinChallenge = useCallback(() => {
    sendRaw({ type: "challenge:join" });
  }, [sendRaw]);

  const reportChallengeScore = useCallback(
    (score: number) => {
      sendRaw({ type: "challenge:score", score });
    },
    [sendRaw]
  );

  const clearChallenge = useCallback(() => {
    setActiveChallenge(null);
    sendRaw({ type: "challenge:clear" });
  }, [sendRaw]);

  const recordGameView = useCallback(
    (gameId: string) => {
      if (!gameId) return;
      if (sendRaw({ type: "views:game", gameId })) return;
      fetch(`/api/views/${encodeURIComponent(lobbySync.room)}/visit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ viewerId: lobbySync.device, gameId }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((res) => {
          if (!res) return;
          setViewState((prev) => ({
            ...prev,
            lobbyViews: Number(res.lobbyViews) || prev.lobbyViews,
            liveViewers: Number(res.liveViewers) || prev.liveViewers,
            gameViews: res.gameViews || prev.gameViews,
            viewedGames: Array.isArray(res.viewedGames)
              ? res.viewedGames
              : prev.viewedGames,
          }));
          setLastGameAck({
            gameId,
            counted: Boolean(res.counted),
            alreadyViewed: Boolean(res.alreadyViewed),
            total: Number(res.gameViews?.[gameId]) || 0,
          });
        })
        .catch(() => {
          // ignore offline fallback failure
        });
    },
    [sendRaw]
  );

  const clearLastGameAck = useCallback(() => {
    setLastGameAck(null);
  }, []);

  return {
    room: lobbySync.room,
    deviceId: lobbySync.device,
    profile,
    messages,
    users,
    activeMeet,
    activePoll,
    activeChallenge,
    typingNames: Object.values(typingUsers),
    bursts,
    unreadCount,
    viewState,
    lastGameAck,
    recordGameView,
    clearLastGameAck,
    updateProfile,
    sendMessage,
    toggleMessageReaction,
    sendReactionBurst,
    setTyping,
    shareMeetCall,
    clearMeetCall,
    createPoll,
    votePoll,
    clearPoll,
    createChallenge,
    joinChallenge,
    reportChallengeScore,
    clearChallenge,
  };
}
