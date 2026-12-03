import React, { useEffect, useRef, useState } from "react";
import { GameEntry, bestKey, safeUrl } from "../data/games";
import {
  buildInjectedMarkup,
  harvestFrameScore,
  hasGL,
  noGlCard,
} from "../utils/player";
import { blip } from "../utils/audio";
import { GameViewAck } from "../utils/chat";

interface PlayerModalProps {
  game: GameEntry | null;
  isLight: boolean;
  chatUnreadCount?: number;
  viewCount?: number;
  viewAck?: GameViewAck | null;
  onOpenChat?: () => void;
  onClose: (finalHarvestedScore?: { id: string; score: number }) => void;
  onScoreReported: (id: string, value: number) => void;
  onNotify: (msg: string) => void;
}

export const PlayerModal: React.FC<PlayerModalProps> = ({
  game,
  isLight,
  chatUnreadCount = 0,
  viewCount,
  viewAck,
  onOpenChat,
  onClose,
  onScoreReported,
  onNotify,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLIFrameElement | null>(null);
  const activeGameRef = useRef<GameEntry | null>(null);
  const [srcDoc, setSrcDoc] = useState<string>("");
  const [iframeSrc, setIframeSrc] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [frameKey, setFrameKey] = useState<number>(0);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener("fullscreenchange", onFsChange);
    return () => document.removeEventListener("fullscreenchange", onFsChange);
  }, []);

  useEffect(() => {
    if (!game) {
      activeGameRef.current = null;
      setSrcDoc("");
      setIframeSrc("");
      setLoading(false);
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";
    let targetGame = game;

    if (targetGame.gpu && !hasGL(targetGame.gl || 1) && targetGame.fallback) {
      onNotify("3D is off here — running the 2D build instead");
      targetGame = {
        ...targetGame,
        embed: targetGame.fallback,
        gpu: false,
      };
    } else if (targetGame.gpu && !hasGL(targetGame.gl || 1)) {
      onNotify("This cabinet needs 3D graphics (WebGL)");
      activeGameRef.current = targetGame;
      setSrcDoc(noGlCard(targetGame.name));
      setFrameKey((k) => k + 1);
      setLoading(false);
      blip(220, 0.12, "triangle", 0.05);
      return;
    }

    activeGameRef.current = targetGame;
    let cancelled = false;
    setLoading(true);
    setSrcDoc("");
    setIframeSrc("");

    if (targetGame.customHtml) {
      const markup = buildInjectedMarkup(targetGame, targetGame.customHtml);
      setSrcDoc(markup);
      setFrameKey((k) => k + 1);
      setLoading(false);
      blip(440, 0.09, "square", 0.05);
      window.setTimeout(() => {
        try {
          frameRef.current?.focus();
          frameRef.current?.contentWindow?.focus();
        } catch {
          // ignore
        }
      }, 250);
      return;
    }

    const safeEmbedUrl = safeUrl(targetGame.embedUrl);
    if (safeEmbedUrl) {
      setIframeSrc(safeEmbedUrl);
      setFrameKey((k) => k + 1);
      blip(440, 0.09, "square", 0.05);
      return;
    }

    if (!targetGame.embed) {
      setLoading(false);
      onNotify(`${targetGame.name} opens in an external tab`);
      onClose();
      return;
    }

    fetch(`/games/${encodeURIComponent(targetGame.embed)}.html`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.text();
      })
      .then((rawHtml) => {
        if (cancelled) return;
        const markup = buildInjectedMarkup(targetGame, rawHtml);
        setSrcDoc(markup);
        setFrameKey((k) => k + 1);
        setLoading(false);
        blip(440, 0.09, "square", 0.05);
        window.setTimeout(() => {
          try {
            frameRef.current?.focus();
            frameRef.current?.contentWindow?.focus();
          } catch {
            // ignore
          }
        }, 250);
      })
      .catch(() => {
        if (cancelled) return;
        setLoading(false);
        onNotify(`Could not load ${targetGame.name} — please try again`);
        onClose();
      });

    return () => {
      cancelled = true;
    };
  }, [game]);

  const handleClose = () => {
    const active = activeGameRef.current;
    let harvested: { id: string; score: number } | undefined;
    if (active) {
      const score = harvestFrameScore(frameRef.current, active);
      if (score > 0) {
        harvested = { id: bestKey(active), score };
      }
    }
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    }
    setSrcDoc("");
    setIframeSrc("");
    blip(220, 0.1, "triangle", 0.05);
    onClose(harvested);
  };

  const handleRestart = () => {
    if (iframeSrc) setLoading(true);
    setFrameKey((k) => k + 1);
    blip(540, 0.07, "square", 0.04);
    window.setTimeout(() => {
      try {
        frameRef.current?.focus();
        frameRef.current?.contentWindow?.focus();
      } catch {
        // ignore
      }
    }, 150);
  };

  const handleToggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (containerRef.current?.requestFullscreen) {
        await containerRef.current.requestFullscreen();
      } else {
        onNotify("Fullscreen is not supported in this browser view");
      }
    } catch {
      onNotify("Fullscreen was blocked by the browser");
    }
  };

  useEffect(() => {
    if (!game) return;

    const onMessage = (e: MessageEvent) => {
      if (e.source !== frameRef.current?.contentWindow) return;
      if (e.data === "lobby:close") {
        handleClose();
        return;
      }
      if (
        e.data &&
        typeof e.data === "object" &&
        (e.data as { type?: string }).type === "lobby:score"
      ) {
        const d = e.data as { game?: string; value?: number };
        const id = String(d.game || "");
        const val = Number(d.value);
        if (id && Number.isFinite(val)) {
          onScoreReported(id, val);
        }
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Esc") {
        e.preventDefault();
        handleClose();
      }
    };

    window.addEventListener("message", onMessage);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("message", onMessage);
      window.removeEventListener("keydown", onKeyDown);
    };
  });

  if (!game) return null;

  return (
    <div
      ref={containerRef}
      className={`fixed inset-0 z-[90] flex flex-col ${
        isLight ? "bg-[#f4f6fc]" : "bg-[#04050b]"
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={`${game.name} game cabinet`}
    >
      <div
        className={`h-11 flex-none flex items-center justify-between gap-3 px-4 border-b ${
          isLight
            ? "bg-white border-slate-900/12"
            : "bg-[#07080f] border-white/10"
        }`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span
            style={{ fontFamily: "var(--font-display)" }}
            className={`text-[13px] tracking-[0.09em] truncate ${
              isLight ? "text-[#0c1022]" : "text-white/95"
            }`}
          >
            {game.name}
          </span>
          {typeof viewCount === "number" && (
            <span
              className={`hidden md:inline-flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.08em] uppercase whitespace-nowrap ${
                isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
              }`}
            >
              <span>
                {viewCount} {viewCount === 1 ? "view" : "views"}
              </span>
              {viewAck && viewAck.gameId === bestKey(game) && (
                <span
                  className={
                    viewAck.counted
                      ? "text-[#5ee08a]"
                      : isLight
                      ? "text-[#475569]"
                      : "text-[#94a3b8]"
                  }
                >
                  &middot;{" "}
                  {viewAck.counted
                    ? "New view counted"
                    : "Already viewed — view not counted"}
                </span>
              )}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRestart}
            className={`hidden sm:inline-flex text-[11px] font-bold tracking-[0.14em] uppercase rounded-full px-3 py-1.5 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isLight
                ? "text-[#12162a] bg-slate-900/5 border-slate-900/15 hover:bg-slate-900/10"
                : "text-[#eef1ff] bg-white/5 border-white/15 hover:bg-white/12"
            }`}
          >
            Restart
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            className={`hidden sm:inline-flex text-[11px] font-bold tracking-[0.14em] uppercase rounded-full px-3 py-1.5 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isLight
                ? "text-[#12162a] bg-slate-900/5 border-slate-900/15 hover:bg-slate-900/10"
                : "text-[#eef1ff] bg-white/5 border-white/15 hover:bg-white/12"
            }`}
          >
            {isFullscreen ? "Exit full" : "Fullscreen"}
          </button>

          {onOpenChat && (
            <button
              type="button"
              onClick={onOpenChat}
              className={`text-[11px] font-bold tracking-[0.14em] uppercase rounded-full px-3.5 py-1.5 border transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                isLight
                  ? "text-[#12162a] bg-slate-900/5 border-slate-900/15 hover:bg-slate-900/10"
                  : "text-[#eef1ff] bg-white/5 border-white/15 hover:bg-white/12"
              }`}
            >
              Live chat
              {chatUnreadCount > 0 && (
                <span
                  style={{ backgroundColor: "var(--hot)" }}
                  className="text-[10px] leading-none font-extrabold text-white rounded-full px-1.5 py-0.5 tabular-nums"
                >
                  {chatUnreadCount}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={handleClose}
            className={`text-[11px] font-bold tracking-[0.14em] uppercase rounded-full px-3.5 py-1.5 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              isLight
                ? "text-[#12162a] bg-slate-900/5 border-slate-900/15 hover:bg-[var(--hot)] hover:border-[var(--hot)] hover:text-white"
                : "text-[#eef1ff] bg-white/5 border-white/15 hover:bg-[var(--hot)] hover:border-[var(--hot)] hover:text-white"
            }`}
          >
            &larr; Back to lobby
          </button>
        </div>
      </div>

      <div className="relative flex-1 w-full h-full">
        {loading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <div
              className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin"
              style={{ borderColor: `${game.color} transparent ${game.color} ${game.color}` }}
            />
            <span
              className={`text-xs font-semibold tracking-[0.18em] uppercase ${
                isLight ? "text-slate-600" : "text-[#8b93b5]"
              }`}
            >
              Loading {game.name}...
            </span>
          </div>
        )}
        {iframeSrc && (
          <iframe
            key={frameKey}
            ref={frameRef}
            title={game.name}
            src={iframeSrc}
            allow="autoplay; fullscreen; gamepad"
            onLoad={() => {
              setLoading(false);
              try {
                frameRef.current?.focus();
                frameRef.current?.contentWindow?.focus();
              } catch {
                // ignore
              }
            }}
            onMouseDown={() => {
              try {
                frameRef.current?.contentWindow?.focus();
              } catch {
                // ignore
              }
            }}
            className="w-full h-full border-0 block bg-[#04050b]"
          />
        )}
        {srcDoc && (
          <iframe
            key={frameKey}
            ref={frameRef}
            title={game.name}
            srcDoc={srcDoc}
            allow="autoplay; fullscreen; gamepad"
            onLoad={() => {
              try {
                frameRef.current?.contentWindow?.focus();
              } catch {
                // ignore
              }
            }}
            onMouseDown={() => {
              try {
                frameRef.current?.contentWindow?.focus();
              } catch {
                // ignore
              }
            }}
            className="w-full h-full border-0 block bg-[#04050b]"
          />
        )}
      </div>
    </div>
  );
};
