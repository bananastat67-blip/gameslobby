import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  GAMES,
  GameEntry,
  bestKey,
  externalLinkOf,
  fmtScore,
  isPlayableInLobby,
} from "./data/games";
import {
  blip,
  chime,
  isSoundOn,
  setSoundOn,
  unlockAudio,
} from "./utils/audio";
import { SyncDoc, SyncState, lobbySync } from "./utils/sync";
import { GameCard } from "./components/GameCard";
import { PlayerModal } from "./components/PlayerModal";
import { HowToModal } from "./components/HowToModal";
import { LeaderboardModal } from "./components/LeaderboardModal";
import { LobbyCustomization, CustomizeModal } from "./components/CustomizeModal";
import { LiveChatDrawer } from "./components/LiveChatDrawer";
import { MeetModal } from "./components/MeetModal";
import { useLobbyChat } from "./utils/chat";

const RECENT_KEY = "lobby_recent_v1";
const THEME_KEY = "lobby_theme_v1";
const CUSTOM_KEY = "lobby_custom_v1";
const CUSTOM_GAMES_KEY = "lobby_custom_games_v1";
const FAV_KEY = "lobby_favorites_v1";

const DEFAULT_CUSTOM: LobbyCustomization = {
  accent: "",
  vibe: "neon",
  size: "cozy",
  motion: "full",
  sort: "default",
  name: "",
};

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [sound, setSound] = useState<boolean>(() => isSoundOn());
  const [isLight, setIsLight] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved) return saved === "light";
      return !!window.matchMedia?.("(prefers-color-scheme: light)").matches;
    } catch {
      return false;
    }
  });

  const [custom, setCustom] = useState<LobbyCustomization>(() => {
    const saved = loadJson<Partial<LobbyCustomization> | null>(CUSTOM_KEY, null);
    const merged: LobbyCustomization = {
      accent: saved?.accent ?? DEFAULT_CUSTOM.accent,
      vibe: saved?.vibe ?? DEFAULT_CUSTOM.vibe,
      size: saved?.size ?? DEFAULT_CUSTOM.size,
      motion: saved?.motion ?? DEFAULT_CUSTOM.motion,
      sort: saved?.sort ?? DEFAULT_CUSTOM.sort,
      name: saved?.name ?? DEFAULT_CUSTOM.name,
    };
    if (
      !saved &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    ) {
      merged.motion = "calm";
    }
    return merged;
  });

  const [customGames, setCustomGames] = useState<GameEntry[]>(() =>
    loadJson<GameEntry[]>(CUSTOM_GAMES_KEY, [])
  );
  const [favoriteKeys, setFavoriteKeys] = useState<string[]>(() =>
    loadJson<string[]>(FAV_KEY, [])
  );
  const [recentNames, setRecentNames] = useState<string[]>(() =>
    loadJson<string[]>(RECENT_KEY, [])
  );
  const [activeCat, setActiveCat] = useState<string>("All");
  const [genreFilter, setGenreFilter] = useState<string>("All");
  const [query, setQuery] = useState<string>("");
  const [focusIdx, setFocusIdx] = useState<number>(0);

  const [activeGame, setActiveGame] = useState<GameEntry | null>(null);
  const [howToGame, setHowToGame] = useState<GameEntry | null>(null);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [showCustomize, setShowCustomize] = useState<boolean>(false);
  const [showChat, setShowChat] = useState<boolean>(false);
  const [showMeet, setShowMeet] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string>("");
  const [toastVisible, setToastVisible] = useState<boolean>(false);

  const chat = useLobbyChat({
    isOpen: showChat,
    playingGame: activeGame?.name,
  });

  const [{ doc: syncDoc, state: syncState }, setSyncSnapshot] = useState<{
    doc: SyncDoc;
    state: SyncState;
  }>(() => lobbySync.getSnapshot());

  const searchRef = useRef<HTMLInputElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setToastVisible(true);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastVisible(false);
    }, 3200);
  }, []);

  // Subscribe to cross-device sync updates
  useEffect(() => {
    const unsub = lobbySync.subscribe((doc, state) => {
      setSyncSnapshot({
        doc: {
          plays: { ...doc.plays },
          scores: { ...doc.scores },
          savedAt: doc.savedAt,
        },
        state,
      });
    });

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") lobbySync.pull();
    }, 45000);
    const onOnline = () => lobbySync.pull();
    window.addEventListener("online", onOnline);

    return () => {
      unsub();
      window.clearInterval(interval);
      window.removeEventListener("online", onOnline);
    };
  }, []);

  // Unlock Web Audio on first gesture
  useEffect(() => {
    const onFirstGesture = () => {
      unlockAudio();
    };
    window.addEventListener("pointerdown", onFirstGesture, { once: true });
    window.addEventListener("keydown", onFirstGesture, { once: true });
    return () => {
      window.removeEventListener("pointerdown", onFirstGesture);
      window.removeEventListener("keydown", onFirstGesture);
    };
  }, []);

  // Apply theme & customization classes to document.body
  const logoWord = (custom.name || "LOBBY").toUpperCase().slice(0, 12);

  useEffect(() => {
    const b = document.body;
    b.classList.toggle("light", isLight);
    if (custom.accent) {
      b.style.setProperty("--hot", custom.accent);
    } else {
      b.style.removeProperty("--hot");
    }
    b.classList.toggle("has-accent", !!custom.accent);
    b.classList.toggle("v-sunset", custom.vibe === "sunset");
    b.classList.toggle("v-ocean", custom.vibe === "ocean");
    b.classList.toggle("v-mono", custom.vibe === "mono");
    b.style.setProperty(
      "--card-min",
      custom.size === "compact"
        ? "205px"
        : custom.size === "large"
        ? "320px"
        : "250px"
    );
    b.classList.toggle("calm", custom.motion === "calm");
    b.classList.toggle("long-name", logoWord.length > 7);
  }, [isLight, custom, logoWord]);

  const allGames = useMemo(
    () => [...GAMES, ...customGames],
    [customGames]
  );

  const categories = useMemo(() => {
    const cats = ["All", "Favorites"];
    allGames.forEach((g) => {
      if (!cats.includes(g.cat)) cats.push(g.cat);
    });
    return cats;
  }, [allGames]);

  const genres = useMemo(() => {
    const list: string[] = [];
    allGames.forEach((g) => {
      if (!list.includes(g.genre)) list.push(g.genre);
    });
    return list.sort();
  }, [allGames]);

  const visibleGames = useMemo(() => {
    const ordered = allGames.slice();
    if (custom.sort === "az") {
      ordered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (custom.sort === "plays") {
      ordered.sort(
        (a, b) =>
          lobbySync.playsOf(bestKey(b)) - lobbySync.playsOf(bestKey(a)) ||
          a.name.localeCompare(b.name)
      );
    } else if (custom.sort === "best") {
      ordered.sort(
        (a, b) =>
          lobbySync.best(bestKey(b)) - lobbySync.best(bestKey(a)) ||
          a.name.localeCompare(b.name)
      );
    }

    const q = query.trim().toLowerCase();
    return ordered.filter((g) => {
      if (activeCat === "Favorites") {
        if (!favoriteKeys.includes(bestKey(g))) return false;
      } else if (activeCat !== "All" && g.cat !== activeCat) {
        return false;
      }
      if (genreFilter !== "All" && g.genre !== genreFilter) return false;
      if (!q) return true;
      const hay = `${g.name} ${g.genre} ${g.cat} ${g.blurb}`.toLowerCase();
      return q.split(/\s+/).every((term) => (term ? hay.includes(term) : true));
    });
  }, [allGames, activeCat, favoriteKeys, genreFilter, query, custom.sort, syncDoc]);

  const recentGames = useMemo(() => {
    return recentNames
      .map((name) => allGames.find((g) => g.name === name))
      .filter((g): g is GameEntry => !!g)
      .slice(0, 4);
  }, [allGames, recentNames]);

  const markRecent = useCallback((name: string) => {
    setRecentNames((prev) => {
      const next = [name, ...prev.filter((n) => n !== name)].slice(0, 4);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const toggleFavorite = useCallback((game: GameEntry) => {
    const key = bestKey(game);
    setFavoriteKeys((prev) => {
      const exists = prev.includes(key);
      const next = exists ? prev.filter((k) => k !== key) : [key, ...prev];
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      blip(exists ? 420 : 980, 0.06, "triangle", 0.04);
      return next;
    });
  }, []);

  const launchGame = useCallback(
    (game: GameEntry, triggerEl?: HTMLElement | null) => {
      lastFocusRef.current =
        triggerEl || (document.activeElement as HTMLElement | null);
      chime([600, 900, 1200]);
      markRecent(game.name);
      try {
        lobbySync.bump(bestKey(game));
      } catch {
        // ignore
      }
      chat.recordGameView(bestKey(game));
      if (isPlayableInLobby(game)) {
        setActiveGame(game);
      }
    },
    [markRecent, chat]
  );

  const handleRemoveCustomGame = useCallback(
    (target: GameEntry) => {
      const targetKey = bestKey(target);
      setCustomGames((prev) => {
        const next = prev.filter((g) => bestKey(g) !== targetKey);
        try {
          localStorage.setItem(CUSTOM_GAMES_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      setRecentNames((prev) => {
        const next = prev.filter((n) => n !== target.name);
        try {
          localStorage.setItem(RECENT_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
      blip(300, 0.08, "triangle", 0.04);
      showToast(`Removed ${target.name}`);
    },
    [showToast]
  );

  const handleClosePlayer = useCallback(
    (harvested?: { id: string; score: number }) => {
      if (harvested && harvested.score > 0) {
        if (lobbySync.score(harvested.id, harvested.score)) {
          const match = allGames.find((g) => bestKey(g) === harvested.id);
          showToast(
            `New best on ${match?.name || harvested.id} — ${fmtScore(
              harvested.score
            )}`
          );
          blip(1040, 0.1, "triangle", 0.05);
        }
      }
      setActiveGame(null);
      chat.clearLastGameAck();
      window.setTimeout(() => {
        lastFocusRef.current?.focus?.();
      }, 20);
    },
    [allGames, showToast, chat]
  );

  const handleScoreReported = useCallback(
    (id: string, value: number) => {
      if (lobbySync.score(id, value)) {
        const match = allGames.find((g) => bestKey(g) === id);
        showToast(
          `New best on ${match?.name || id} — ${fmtScore(value)}`
        );
        blip(1040, 0.1, "triangle", 0.05);
      }
    },
    [allGames, showToast]
  );

  const handleSurpriseMe = () => {
    const playable = allGames.filter((g) => isPlayableInLobby(g));
    const pool =
      activeCat === "All"
        ? playable
        : activeCat === "Favorites"
        ? playable.filter((g) => favoriteKeys.includes(bestKey(g)))
        : playable.filter((g) => g.cat === activeCat);
    const list = pool.length ? pool : playable;
    if (!list.length) return;
    const pick = list[Math.floor(Math.random() * list.length)];
    chime([500, 750, 1000, 1300]);
    launchGame(pick);
  };

  const handleToggleSound = () => {
    const next = !sound;
    setSound(next);
    setSoundOn(next);
    if (next) chime([520, 780]);
  };

  const handleSetLight = useCallback((nextLight: boolean) => {
    setIsLight(nextLight);
    try {
      localStorage.setItem(THEME_KEY, nextLight ? "light" : "dark");
    } catch {
      // ignore
    }
  }, []);

  const handleUpdateCustom = useCallback(
    <K extends keyof LobbyCustomization>(key: K, value: LobbyCustomization[K]) => {
      setCustom((prev) => {
        const next = { ...prev, [key]: value };
        try {
          localStorage.setItem(CUSTOM_KEY, JSON.stringify(next));
        } catch {
          // ignore
        }
        return next;
      });
    },
    []
  );

  const handleResetCustom = useCallback(() => {
    setCustom(DEFAULT_CUSTOM);
    try {
      localStorage.setItem(CUSTOM_KEY, JSON.stringify(DEFAULT_CUSTOM));
    } catch {
      // ignore
    }
    showToast("Lobby customization reset");
  }, [showToast]);

  const handleResetFilters = () => {
    setQuery("");
    setGenreFilter("All");
    setActiveCat("All");
    setFocusIdx(0);
    searchRef.current?.focus();
    blip(420, 0.1, "triangle", 0.04);
  };

  const moveFocus = useCallback(
    (next: number) => {
      if (!visibleGames.length) return;
      const clamped = Math.max(0, Math.min(next, visibleGames.length - 1));
      setFocusIdx(clamped);
      const el = cardRefs.current[clamped];
      if (el) {
        el.focus();
        el.scrollIntoView?.({ block: "nearest", behavior: "smooth" });
      }
      blip(660, 0.04, "square", 0.02);
    },
    [visibleGames.length]
  );

  // Global keyboard shortcuts (search /, H for how-to, C for customize, arrow grid navigation)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        activeGame ||
        howToGame ||
        showLeaderboard ||
        showCustomize ||
        showChat ||
        showMeet
      ) {
        return;
      }
      const activeEl = document.activeElement as HTMLElement | null;
      const tag = activeEl?.tagName || "";
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;

      if (e.key === "/" || (e.key === "k" && (e.metaKey || e.ctrlKey))) {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
        return;
      }

      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === "h" || e.key === "H" || e.key === "?") {
        e.preventDefault();
        lastFocusRef.current = activeEl;
        setHowToGame(visibleGames[focusIdx] || allGames[0]);
        return;
      }

      if (e.key === "c" || e.key === "C") {
        e.preventDefault();
        lastFocusRef.current = activeEl;
        setShowCustomize(true);
        return;
      }

      if (!visibleGames.length) return;

      const currentIdx = cardRefs.current.findIndex((el) => el === activeEl);
      let cols = 1;
      const firstCard = cardRefs.current[0];
      if (firstCard) {
        const firstTop = firstCard.offsetTop;
        cols = 0;
        for (let i = 0; i < visibleGames.length; i++) {
          const el = cardRefs.current[i];
          if (el && el.offsetTop === firstTop) cols++;
          else break;
        }
        if (cols < 1) cols = 1;
      }

      const last = visibleGames.length - 1;
      let next = -1;
      if (e.key === "ArrowRight")
        next = currentIdx < 0 ? 0 : currentIdx >= last ? 0 : currentIdx + 1;
      else if (e.key === "ArrowLeft")
        next = currentIdx <= 0 ? (currentIdx < 0 ? 0 : last) : currentIdx - 1;
      else if (e.key === "ArrowDown")
        next = currentIdx < 0 ? 0 : Math.min(currentIdx + cols, last);
      else if (e.key === "ArrowUp")
        next = currentIdx < 0 ? 0 : Math.max(currentIdx - cols, 0);
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = last;
      else if (e.key === "Enter" && currentIdx < 0) next = 0;

      if (next > -1) {
        e.preventDefault();
        moveFocus(next);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    activeGame,
    howToGame,
    showLeaderboard,
    showCustomize,
    showChat,
    showMeet,
    allGames,
    visibleGames,
    focusIdx,
    moveFocus,
  ]);

  const filtersDirty =
    !!query.trim() || genreFilter !== "All" || activeCat !== "All";

  const statusBits: string[] = [];
  if (query.trim()) statusBits.push(`“${query.trim()}”`);
  if (genreFilter !== "All") statusBits.push(genreFilter);
  if (activeCat !== "All") statusBits.push(activeCat);

  const actionBtnClass = `text-xs font-bold tracking-[0.12em] uppercase rounded-full px-4 py-2.5 border transition-all inline-flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0 ${
    isLight
      ? "text-[#12162a] bg-white border-slate-900/14 shadow-sm hover:bg-[#f1f4fd] hover:border-slate-900/25 hover:-translate-y-0.5"
      : "text-[#eef1ff] bg-white/5 border-white/12 hover:bg-white/11 hover:border-white/28 hover:-translate-y-0.5"
  }`;

  return (
    <>
      <div className="lobby-scanlines" aria-hidden="true" />

      <div className="relative z-[2] max-w-[1240px] mx-auto px-5 sm:px-6 pt-9 pb-16">
        {/* Header */}
        <header className="flex flex-wrap items-end justify-between gap-5">
          <div>
            <h1 className="lobby-logo m-0">
              THE<span>{logoWord}</span>
            </h1>
            <p
              className={`mt-3.5 mb-0 text-[13px] tracking-[0.2em] uppercase font-medium ${
                isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
              }`}
            >
              {allGames.length} cabinets &middot; one room &middot; pick your poison
            </p>
            <div
              className={`mt-2 flex flex-wrap items-center gap-2 text-[11px] tracking-[0.14em] uppercase font-bold tabular-nums ${
                isLight ? "text-[#3f4866]" : "text-[#b6bfde]"
              }`}
              aria-live="polite"
            >
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#5ee08a] animate-pulse" />
                {chat.viewState.liveViewers}{" "}
                {chat.viewState.liveViewers === 1 ? "watching" : "watching"} live
              </span>
              <span className="opacity-45">&middot;</span>
              <span>
                {chat.viewState.lobbyViews}{" "}
                {chat.viewState.lobbyViews === 1 ? "unique view" : "unique views"}
              </span>
              <span className="opacity-45">&middot;</span>
              <span
                className={
                  chat.viewState.lobbyStatus === "counted"
                    ? "text-[#5ee08a]"
                    : isLight
                    ? "text-[#5d6684]"
                    : "text-[#8b93b5]"
                }
              >
                {chat.viewState.lobbyStatus === "counted"
                  ? "View counted"
                  : chat.viewState.lobbyStatus === "already_viewed"
                  ? "Already viewed — view not counted"
                  : "Checking view..."}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleSurpriseMe}
              style={{
                background: "linear-gradient(180deg, #ff5c8a, var(--hot))",
                boxShadow: "0 10px 26px -14px var(--hot)",
              }}
              className="text-xs font-bold tracking-[0.12em] uppercase rounded-full px-4 py-2.5 text-white border border-transparent cursor-pointer transition-transform hover:-translate-y-0.5 whitespace-nowrap shrink-0"
            >
              Surprise me
            </button>

            <button
              type="button"
              aria-pressed={sound}
              onClick={handleToggleSound}
              className={actionBtnClass}
            >
              {sound ? "\u266A Sound on" : "\u2715 Sound off"}
            </button>

            <button
              type="button"
              title="How to play (H)"
              onClick={(e) => {
                lastFocusRef.current = e.currentTarget;
                setHowToGame(visibleGames[focusIdx] || allGames[0]);
              }}
              className={actionBtnClass}
            >
              How to play
            </button>

            <button
              type="button"
              aria-pressed={isLight}
              title={isLight ? "Switch to dark mode" : "Switch to bright mode"}
              onClick={() => {
                const next = !isLight;
                handleSetLight(next);
                blip(next ? 720 : 520, 0.07, "triangle", 0.035);
              }}
              className={actionBtnClass}
            >
              {isLight ? "\u263E Dark" : "\u2600 Bright"}
            </button>

            <button
              type="button"
              title="Customize the lobby (C)"
              onClick={(e) => {
                lastFocusRef.current = e.currentTarget;
                setShowCustomize(true);
              }}
              className={actionBtnClass}
            >
              Customize
            </button>

            <button
              type="button"
              onClick={(e) => {
                lastFocusRef.current = e.currentTarget;
                blip(760, 0.06, "square", 0.04);
                setShowLeaderboard(true);
              }}
              className={actionBtnClass}
            >
              Most played
            </button>

            <button
              type="button"
              onClick={(e) => {
                lastFocusRef.current = e.currentTarget;
                setShowChat(true);
              }}
              className={actionBtnClass}
            >
              Live chat
              {chat.unreadCount > 0 ? (
                <span
                  style={{ backgroundColor: "var(--hot)" }}
                  className="text-[10px] leading-none font-extrabold text-white rounded-full px-1.5 py-0.5 tabular-nums"
                >
                  {chat.unreadCount}
                </span>
              ) : chat.users.length > 0 ? (
                <span className="opacity-65 tabular-nums">
                  ({chat.users.length})
                </span>
              ) : null}
            </button>

            <button
              type="button"
              onClick={(e) => {
                lastFocusRef.current = e.currentTarget;
                setShowMeet(true);
              }}
              className={actionBtnClass}
            >
              Google Meet
              {chat.activeMeet && (
                <span className="w-2 h-2 rounded-full bg-[#5ee08a]" />
              )}
            </button>
          </div>
        </header>

        {/* Neon Marquee Ticker */}
        <div className="lobby-ticker" aria-hidden="true">
          <div className="lobby-ticker-run">
            {[...allGames, ...allGames].map((g, idx) => (
              <React.Fragment key={`${bestKey(g)}-${idx}`}>
                <b>{g.name}</b>
                <i>&#9670;</i>
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Search + Genre Controls */}
        <div
          className="flex flex-wrap items-center gap-2.5 mt-5"
          role="search"
        >
          <label
            htmlFor="lobby-search"
            className={`relative flex items-center gap-2.5 flex-[1_1_300px] min-w-[210px] h-11 rounded-full border px-3.5 transition-colors ${
              isLight
                ? "bg-white/90 border-slate-900/14 focus-within:border-[var(--hot)]"
                : "bg-[#080a14]/80 border-white/14 focus-within:border-[var(--hot)] focus-within:bg-[#0c0e1a]/95"
            }`}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              aria-hidden="true"
              className="opacity-55 shrink-0"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-4.2-4.2" />
            </svg>
            <input
              ref={searchRef}
              id="lobby-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setFocusIdx(0);
              }}
              onKeyDown={(e) => {
                if (e.key === "Escape") {
                  e.preventDefault();
                  if (query) {
                    setQuery("");
                    setFocusIdx(0);
                  } else {
                    e.currentTarget.blur();
                  }
                } else if (e.key === "Enter" && visibleGames.length) {
                  e.preventDefault();
                  cardRefs.current[0]?.focus();
                } else if (e.key === "ArrowDown" && visibleGames.length) {
                  e.preventDefault();
                  moveFocus(0);
                }
              }}
              placeholder="Search cabinets — name, genre, or vibe..."
              autoComplete="off"
              spellCheck={false}
              aria-label="Search games"
              className={`flex-1 min-w-0 bg-transparent border-0 outline-none text-[13.5px] font-medium py-2.5 ${
                isLight
                  ? "text-[#12162a] placeholder:text-[#7c86a4]"
                  : "text-[#eef1ff] placeholder:text-[#79819f]"
              }`}
            />
            {query ? (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  setFocusIdx(0);
                  searchRef.current?.focus();
                }}
                className={`w-[22px] h-[22px] rounded-full text-xs leading-none cursor-pointer shrink-0 ${
                  isLight
                    ? "bg-slate-900/10 text-[#12162a]"
                    : "bg-white/10 text-white"
                }`}
              >
                &times;
              </button>
            ) : (
              <kbd
                aria-hidden="true"
                className={`text-[10.5px] font-bold border border-b-2 rounded px-1.5 py-0.5 leading-tight shrink-0 ${
                  isLight
                    ? "text-[#5d6684] border-slate-900/20"
                    : "text-[#8b93b5] border-white/16"
                }`}
              >
                /
              </kbd>
            )}
          </label>

          <label
            htmlFor="genreSel"
            className={`flex items-center gap-2 h-11 px-4 rounded-full border ${
              isLight
                ? "bg-white/90 border-slate-900/14"
                : "bg-[#080a14]/80 border-white/14"
            }`}
          >
            <span
              className={`text-[10px] font-bold tracking-[0.18em] uppercase ${
                isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
              }`}
            >
              Genre
            </span>
            <select
              id="genreSel"
              aria-label="Filter by genre"
              value={genreFilter}
              onChange={(e) => {
                setGenreFilter(e.target.value);
                setFocusIdx(0);
                blip(620, 0.06, "square", 0.03);
              }}
              className={`bg-transparent border-0 outline-none font-bold text-xs tracking-[0.04em] cursor-pointer max-w-[180px] ${
                isLight ? "text-[#12162a]" : "text-[#eef1ff]"
              }`}
            >
              <option
                value="All"
                className={isLight ? "bg-white" : "bg-[#0b0e1a]"}
              >
                All genres
              </option>
              {genres.map((g) => (
                <option
                  key={g}
                  value={g}
                  className={isLight ? "bg-white" : "bg-[#0b0e1a]"}
                >
                  {g}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            disabled={!filtersDirty}
            onClick={handleResetFilters}
            className={`${actionBtnClass} h-11 disabled:opacity-35 disabled:pointer-events-none`}
          >
            Reset
          </button>
        </div>

        {/* Category Filter Tabs */}
        <nav
          className="flex gap-2 flex-wrap mt-6"
          aria-label="Filter games by category"
        >
          {categories.map((cat) => {
            const active = activeCat === cat;
            return (
              <button
                key={cat}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setActiveCat(cat);
                  setFocusIdx(0);
                  blip(600, 0.07, "square", 0.04);
                }}
                style={
                  active
                    ? isLight
                      ? {
                          background:
                            "linear-gradient(180deg, #2a3150, #12162a)",
                          color: "#ffffff",
                        }
                      : {
                          background:
                            "linear-gradient(180deg, #ff5c8a, var(--hot))",
                          color: "#0b0410",
                        }
                    : undefined
                }
                className={`text-[11.5px] font-bold tracking-[0.13em] uppercase rounded-full px-4 py-2 border cursor-pointer transition-all whitespace-nowrap shrink-0 ${
                  active
                    ? "border-transparent shadow-md"
                    : isLight
                    ? "text-[#5d6684] border-slate-900/16 bg-white/70 hover:text-[#12162a] hover:border-[var(--hot)]/50"
                    : "text-[#8b93b5] border-white/13 bg-transparent hover:text-white hover:border-[var(--hot)]/55 hover:bg-[var(--hot)]/10"
                }`}
              >
                {cat === "Favorites" && favoriteKeys.length > 0
                  ? `${cat} (${favoriteKeys.length})`
                  : cat}
              </button>
            );
          })}
        </nav>

        {/* Recently Played */}
        {recentGames.length > 0 && (
          <section
            aria-label="Recently played"
            className="flex items-center gap-2.5 flex-wrap mt-5"
          >
            <span
              className={`text-[11px] tracking-[0.18em] uppercase font-semibold ${
                isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
              }`}
            >
              Recently played
            </span>
            <div className="flex gap-2 flex-wrap">
              {recentGames.map((g) => {
                const externalHref = externalLinkOf(g);
                const chipClass = `text-[12.5px] font-semibold border rounded-lg px-3 py-1.5 inline-flex items-center gap-2 cursor-pointer transition-transform hover:-translate-y-0.5 no-underline ${
                  isLight
                    ? "bg-white text-[#12162a] border-slate-900/14 hover:border-slate-900/30"
                    : "bg-white/4 text-[#eef1ff] border-white/10 hover:border-white/30"
                }`;
                const inner = (
                  <>
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: g.color }}
                    />
                    {g.name}
                  </>
                );

                return externalHref ? (
                  <a
                    key={bestKey(g)}
                    href={externalHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={(e) => launchGame(g, e.currentTarget)}
                    className={chipClass}
                  >
                    {inner}
                  </a>
                ) : (
                  <button
                    key={bestKey(g)}
                    type="button"
                    onClick={(e) => launchGame(g, e.currentTarget)}
                    className={chipClass}
                  >
                    {inner}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Cabinet Grid */}
        <main className="lobby-grid" id="grid">
          {visibleGames.length === 0 ? (
            <div
              className={`col-span-full text-center py-16 px-6 border border-dashed rounded-[20px] ${
                isLight
                  ? "border-slate-900/20 text-[#5d6684]"
                  : "border-white/16 text-[#8b93b5]"
              }`}
            >
              <strong
                style={{ fontFamily: "var(--font-display)" }}
                className={`block text-[19px] tracking-[0.06em] mb-2 ${
                  isLight ? "text-[#12162a]" : "text-white"
                }`}
              >
                {activeCat === "Favorites" && !query.trim() && genreFilter === "All"
                  ? "NO FAVORITES YET"
                  : "NO CABINETS MATCH"}
              </strong>
              <span className="text-[13px]">
                {activeCat === "Favorites" && !query.trim() && genreFilter === "All"
                  ? "Click the star icon on any cabinet to pin it here."
                  : `Nothing for “${query.trim() || genreFilter}”. Try another word, or hit Reset.`}
              </span>
            </div>
          ) : (
            visibleGames.map((game, idx) => {
              const id = bestKey(game);
              const cabinetNumber = allGames.indexOf(game) + 1;
              const best = syncDoc.scores[id]?.best || 0;
              return (
                <GameCard
                  key={id}
                  game={game}
                  cabinetNumber={cabinetNumber}
                  bestScore={best}
                  viewCount={chat.viewState.gameViews[id] || 0}
                  hasViewed={chat.viewState.viewedGames.includes(id)}
                  isFavorite={favoriteKeys.includes(id)}
                  tabIndex={idx === focusIdx ? 0 : -1}
                  isLight={isLight}
                  cardRef={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  onLaunch={launchGame}
                  onOpenHowTo={(g, triggerEl) => {
                    lastFocusRef.current = triggerEl || null;
                    setHowToGame(g);
                  }}
                  onToggleFavorite={toggleFavorite}
                  onRemoveCustom={handleRemoveCustomGame}
                  onFocusCard={() => setFocusIdx(idx)}
                />
              );
            })
          )}
        </main>

        {/* Footer */}
        <footer
          className={`mt-14 pt-5 border-t flex flex-wrap gap-3.5 justify-between items-center text-xs tracking-[0.05em] ${
            isLight
              ? "border-slate-900/12 text-[#5d6684]"
              : "border-white/10 text-[#8b93b5]"
          }`}
        >
          <span>
            <kbd className="font-bold px-1.5 py-0.5 rounded border border-current/20">
              &larr;
            </kbd>{" "}
            <kbd className="font-bold px-1.5 py-0.5 rounded border border-current/20">
              &uarr;
            </kbd>{" "}
            <kbd className="font-bold px-1.5 py-0.5 rounded border border-current/20">
              &darr;
            </kbd>{" "}
            <kbd className="font-bold px-1.5 py-0.5 rounded border border-current/20">
              &rarr;
            </kbd>{" "}
            to move &middot;{" "}
            <kbd className="font-bold px-1.5 py-0.5 rounded border border-current/20">
              Enter
            </kbd>{" "}
            to launch &middot;{" "}
            <kbd className="font-bold px-1.5 py-0.5 rounded border border-current/20">
              /
            </kbd>{" "}
            search &middot;{" "}
            <kbd className="font-bold px-1.5 py-0.5 rounded border border-current/20">
              H
            </kbd>{" "}
            controls &middot;{" "}
            <kbd className="font-bold px-1.5 py-0.5 rounded border border-current/20">
              Esc
            </kbd>{" "}
            close
          </span>
          <span role="status" aria-live="polite" className="tabular-nums">
            {visibleGames.length} of {allGames.length} cabinets shown
            {statusBits.length ? ` · ${statusBits.join(" · ")}` : ""}
          </span>
        </footer>
      </div>

      {/* Toast */}
      <div
        className={`fixed left-1/2 bottom-7 -translate-x-1/2 z-[120] rounded-xl px-5 py-3 text-[13px] font-semibold bg-[#111528] text-white border border-white/16 shadow-2xl max-w-[88vw] text-center pointer-events-none transition-all duration-300 ${
          toastVisible
            ? "opacity-100 translate-y-0"
            : "opacity-0 translate-y-6"
        }`}
      >
        {toastMsg}
      </div>

      {/* Game Player Overlay */}
      <PlayerModal
        game={activeGame}
        isLight={isLight}
        chatUnreadCount={chat.unreadCount}
        viewCount={
          activeGame ? chat.viewState.gameViews[bestKey(activeGame)] || 0 : undefined
        }
        viewAck={chat.lastGameAck}
        onOpenChat={() => setShowChat(true)}
        onClose={handleClosePlayer}
        onScoreReported={handleScoreReported}
        onNotify={showToast}
      />

      {/* How To Play Modal */}
      <HowToModal
        game={howToGame}
        games={allGames}
        isLight={isLight}
        onSelectGame={(g) => setHowToGame(g)}
        onPlay={(g) => {
          setHowToGame(null);
          launchGame(g);
        }}
        onClose={() => {
          setHowToGame(null);
          window.setTimeout(() => lastFocusRef.current?.focus?.(), 20);
        }}
      />

      {/* Most Played & High Scores Modal */}
      <LeaderboardModal
        open={showLeaderboard}
        games={allGames}
        isLight={isLight}
        syncDoc={syncDoc}
        syncState={syncState}
        onPlayGame={(g) => launchGame(g)}
        onNotify={showToast}
        onClose={() => {
          setShowLeaderboard(false);
          window.setTimeout(() => lastFocusRef.current?.focus?.(), 20);
        }}
      />

      {/* Customize Modal */}
      <CustomizeModal
        open={showCustomize}
        isLight={isLight}
        custom={custom}
        onToggleLight={handleSetLight}
        onUpdate={handleUpdateCustom}
        onReset={handleResetCustom}
        onClose={() => {
          setShowCustomize(false);
          window.setTimeout(() => lastFocusRef.current?.focus?.(), 20);
        }}
      />

      {/* Live Lobby Chat Drawer */}
      <LiveChatDrawer
        open={showChat}
        isLight={isLight}
        room={chat.room}
        deviceId={chat.deviceId}
        profile={chat.profile}
        messages={chat.messages}
        users={chat.users}
        games={allGames}
        currentGame={activeGame}
        activeMeet={chat.activeMeet}
        onOpenMeet={() => {
          setShowChat(false);
          setShowMeet(true);
        }}
        onLaunchGame={(game) => {
          setShowChat(false);
          launchGame(game);
        }}
        onSendMessage={chat.sendMessage}
        onUpdateProfile={chat.updateProfile}
        onClose={() => {
          setShowChat(false);
          window.setTimeout(() => lastFocusRef.current?.focus?.(), 20);
        }}
      />

      {/* Google Meet Call Modal */}
      <MeetModal
        open={showMeet}
        isLight={isLight}
        room={chat.room}
        activeMeet={chat.activeMeet}
        onShareMeet={chat.shareMeetCall}
        onClearMeet={chat.clearMeetCall}
        onPostToChat={(text) => {
          chat.sendMessage(text);
        }}
        onNotify={showToast}
        onClose={() => {
          setShowMeet(false);
          window.setTimeout(() => lastFocusRef.current?.focus?.(), 20);
        }}
      />
    </>
  );
}
