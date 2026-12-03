import React, { useEffect, useMemo, useRef, useState } from "react";
import { GAMES, GameEntry, bestKey, externalLinkOf, fmtScore } from "../data/games";
import {
  ACHIEVEMENTS,
  SocialMilestoneFlags,
  computePassportSummary,
  formatDurationShort,
} from "../utils/arcadeStats";
import { blip } from "../utils/audio";
import { SyncDoc } from "../utils/sync";

interface PassportModalProps {
  open: boolean;
  isLight: boolean;
  games?: GameEntry[];
  playerName: string;
  playerColor: string;
  syncDoc: SyncDoc;
  playtimeByGame: Record<string, number>;
  favoriteKeys: string[];
  queuedKeys: string[];
  notesByGame: Record<string, string>;
  flags: SocialMilestoneFlags;
  onPlayGame: (game: GameEntry) => void;
  onMoveQueue: (key: string, dir: -1 | 1) => void;
  onRemoveQueue: (key: string) => void;
  onClearQueue: () => void;
  onOpenHowTo: (game: GameEntry) => void;
  onClose: () => void;
}

type TabKey = "overview" | "queue" | "history";

export const PassportModal: React.FC<PassportModalProps> = ({
  open,
  isLight,
  games = GAMES,
  playerName,
  playerColor,
  syncDoc,
  playtimeByGame,
  favoriteKeys,
  queuedKeys,
  notesByGame,
  flags,
  onPlayGame,
  onMoveQueue,
  onRemoveQueue,
  onClearQueue,
  onOpenHowTo,
  onClose,
}) => {
  const [tab, setTab] = useState<TabKey>("overview");
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    closeRef.current?.focus();
    blip(720, 0.06, "square", 0.035);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const summary = useMemo(
    () =>
      computePassportSummary({
        games,
        syncDoc,
        playtimeByGame,
        favoritesCount: favoriteKeys.length,
        notesByGame,
        queueCount: queuedKeys.length,
        flags,
      }),
    [
      games,
      syncDoc,
      playtimeByGame,
      favoriteKeys.length,
      notesByGame,
      queuedKeys.length,
      flags,
    ]
  );

  const queuedGames = useMemo(
    () =>
      queuedKeys
        .map((k) => games.find((g) => bestKey(g) === k))
        .filter((g): g is GameEntry => !!g),
    [queuedKeys, games]
  );

  const historyRows = useMemo(() => {
    return games
      .map((g) => {
        const k = bestKey(g);
        const row = syncDoc.plays[k];
        const plays = row
          ? Object.values(row).reduce((sum, v) => sum + (Number(v) || 0), 0)
          : 0;
        const best = syncDoc.scores[k]?.best || 0;
        const secs = playtimeByGame[k] || 0;
        const note = (notesByGame[k] || "").trim();
        return { game: g, key: k, plays, best, secs, note };
      })
      .filter((r) => r.plays > 0 || r.best > 0 || r.secs > 0 || r.note.length > 0)
      .sort(
        (a, b) =>
          b.plays - a.plays || b.secs - a.secs || b.best - a.best
      );
  }, [games, syncDoc, playtimeByGame, notesByGame]);

  if (!open) return null;

  return (
    <div
      className={`fixed inset-0 z-[136] flex items-center justify-center p-5 backdrop-blur-md ${
        isLight ? "bg-[#e8ebf6]/88" : "bg-[#04060c]/86"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="passportTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full max-w-[680px] max-h-[88vh] flex flex-col rounded-[22px] p-6 border shadow-2xl ${
          isLight
            ? "bg-white border-slate-900/12 text-[#12162a]"
            : "bg-gradient-to-b from-[#0d1120] to-[#080b14] border-white/12 text-[#eef1ff]"
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <span
              style={{ backgroundColor: playerColor }}
              className="w-11 h-11 rounded-2xl grid place-items-center text-lg font-extrabold text-[#050814] shrink-0 shadow-md"
            >
              {playerName.slice(0, 2).toUpperCase()}
            </span>
            <div>
              <h2
                id="passportTitle"
                style={{ fontFamily: "var(--font-display)" }}
                className="text-[20px] tracking-[0.1em] m-0"
              >
                ARCADE PASSPORT
              </h2>
              <p
                className={`text-[11px] font-bold tracking-[0.14em] uppercase mt-0.5 mb-0 ${
                  isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
                }`}
              >
                {playerName} &middot; Lv.{summary.level} {summary.rankTitle}
              </p>
            </div>
          </div>

          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Close passport"
            className={`w-8 h-8 rounded-full border grid place-items-center text-base font-bold cursor-pointer ${
              isLight
                ? "bg-[#f4f6fc] border-slate-900/15 text-[#12162a]"
                : "bg-white/5 border-white/15 text-[#eef1ff]"
            }`}
          >
            &times;
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 flex-wrap mb-4">
          {(
            [
              ["overview", `Profile & Badges (${summary.unlockedCount}/${ACHIEVEMENTS.length})`],
              ["queue", `Play Queue (${queuedGames.length})`],
              ["history", `Cabinet Log (${historyRows.length})`],
            ] as [TabKey, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTab(key);
                blip(600, 0.05, "square", 0.025);
              }}
              className={`text-[11px] font-bold tracking-[0.1em] uppercase rounded-full px-3.5 py-2 border cursor-pointer transition-colors ${
                tab === key
                  ? "bg-[var(--hot)] border-transparent text-white"
                  : isLight
                  ? "bg-[#f4f6fc] border-slate-900/14 text-[#3c4460]"
                  : "bg-white/5 border-white/14 text-[#c9d4f5]"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto pr-1">
          {tab === "overview" && (
            <div className="flex flex-col gap-5">
              {/* XP & Level Bar */}
              <div
                className={`rounded-2xl p-4 border ${
                  isLight
                    ? "bg-[#f4f6fc] border-slate-900/10"
                    : "bg-white/[0.04] border-white/10"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold mb-2">
                  <span className="tabular-nums">
                    Level {summary.level} &middot; {summary.rankTitle}
                  </span>
                  <span className="tabular-nums text-[var(--hot)]">
                    {summary.totalXp} XP / {summary.nextThreshold} XP
                  </span>
                </div>
                <div
                  className={`h-2.5 rounded-full overflow-hidden ${
                    isLight ? "bg-slate-900/10" : "bg-white/10"
                  }`}
                >
                  <div
                    className="h-full rounded-full transition-all"
                    style={{
                      width: `${Math.max(4, summary.levelProgress)}%`,
                      background: "linear-gradient(90deg, var(--hot), #ffd24a)",
                    }}
                  />
                </div>
              </div>

              {/* Real Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {[
                  ["Total Plays", String(summary.totalPlays)],
                  ["Cabinets Tried", `${summary.uniqueCabinetsPlayed}/${games.length}`],
                  ["Time Played", formatDurationShort(summary.totalSecondsPlayed)],
                  ["Room Records", String(summary.recordCount)],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    className={`rounded-xl p-3 border ${
                      isLight
                        ? "bg-slate-50 border-slate-900/10"
                        : "bg-white/[0.03] border-white/10"
                    }`}
                  >
                    <div
                      className={`text-[10px] font-bold uppercase tracking-[0.14em] mb-1 ${
                        isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
                      }`}
                    >
                      {label}
                    </div>
                    <div
                      style={{ fontFamily: "var(--font-display)" }}
                      className="text-lg tabular-nums"
                    >
                      {val}
                    </div>
                  </div>
                ))}
              </div>

              {/* Achievements */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <span
                    className={`text-[10.5px] font-extrabold tracking-[0.18em] uppercase ${
                      isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
                    }`}
                  >
                    Achievements
                  </span>
                  <span className="text-[11px] font-bold tabular-nums opacity-75">
                    Top category: {summary.topCategory}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ACHIEVEMENTS.map((a) => {
                    const unlocked = summary.unlockedIds.has(a.id);
                    return (
                      <div
                        key={a.id}
                        className={`rounded-xl p-3 border flex items-start justify-between gap-2.5 ${
                          unlocked
                            ? isLight
                              ? "bg-emerald-50 border-emerald-300"
                              : "bg-emerald-500/12 border-emerald-400/35"
                            : isLight
                            ? "bg-slate-50 border-slate-900/10 opacity-65"
                            : "bg-white/[0.025] border-white/10 opacity-60"
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-extrabold tracking-[0.04em]">
                            {unlocked ? "★ " : "☆ "}
                            {a.title}
                          </div>
                          <p
                            className={`text-[11.5px] m-0 mt-0.5 leading-snug ${
                              isLight ? "text-[#4a5370]" : "text-[#9ca6c9]"
                            }`}
                          >
                            {a.desc}
                          </p>
                        </div>
                        <span className="text-[10px] font-extrabold tabular-nums shrink-0 text-[#e5a500]">
                          +{a.xp} XP
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {tab === "queue" && (
            <div className="flex flex-col gap-3">
              {queuedGames.length === 0 ? (
                <div
                  className={`py-12 px-4 text-center rounded-2xl border border-dashed ${
                    isLight
                      ? "border-slate-900/18 text-[#5d6684]"
                      : "border-white/16 text-[#8b93b5]"
                  }`}
                >
                  <p className="text-sm font-bold m-0 mb-1">Your play queue is empty</p>
                  <p className="text-xs m-0">
                    Hit the <strong>+</strong> button on any cabinet card to line up games back-to-back.
                  </p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold opacity-75">
                      {queuedGames.length} cabinet{queuedGames.length === 1 ? "" : "s"} lined up
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onPlayGame(queuedGames[0]);
                          onClose();
                        }}
                        style={{ backgroundColor: "var(--hot)" }}
                        className="text-[10.5px] font-extrabold tracking-[0.12em] uppercase rounded-full px-3.5 py-1.5 text-white cursor-pointer"
                      >
                        Play next &#9656;
                      </button>
                      <button
                        type="button"
                        onClick={onClearQueue}
                        className={`text-[10.5px] font-bold tracking-[0.12em] uppercase rounded-full px-3 py-1.5 border cursor-pointer ${
                          isLight
                            ? "border-slate-900/15 text-[#3c4460]"
                            : "border-white/15 text-[#c9d4f5]"
                        }`}
                      >
                        Clear
                      </button>
                    </div>
                  </div>

                  {queuedGames.map((g, idx) => {
                    const k = bestKey(g);
                    const extHref = externalLinkOf(g);
                    return (
                      <div
                        key={k}
                        className={`rounded-xl px-3.5 py-2.5 border flex items-center justify-between gap-2 ${
                          isLight
                            ? "bg-slate-50 border-slate-900/10"
                            : "bg-white/[0.03] border-white/10"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-xs font-extrabold tabular-nums opacity-60">
                            {idx + 1}.
                          </span>
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: g.color }}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold truncate">
                              {g.name}
                            </div>
                            <div className="text-[10.5px] opacity-70 truncate">
                              {g.genre} &middot; {g.cat}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => onMoveQueue(k, -1)}
                            aria-label={`Move ${g.name} up`}
                            className="w-7 h-7 rounded-full border border-current/20 text-xs font-bold cursor-pointer disabled:opacity-30"
                          >
                            &uarr;
                          </button>
                          <button
                            type="button"
                            disabled={idx === queuedGames.length - 1}
                            onClick={() => onMoveQueue(k, 1)}
                            aria-label={`Move ${g.name} down`}
                            className="w-7 h-7 rounded-full border border-current/20 text-xs font-bold cursor-pointer disabled:opacity-30"
                          >
                            &darr;
                          </button>
                          {extHref ? (
                            <a
                              href={extHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => {
                                onPlayGame(g);
                                onClose();
                              }}
                              className="text-[10.5px] font-bold uppercase tracking-[0.1em] rounded-full px-3 py-1 bg-[var(--hot)] text-white no-underline"
                            >
                              Open &#8599;
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                onPlayGame(g);
                                onClose();
                              }}
                              className="text-[10.5px] font-bold uppercase tracking-[0.1em] rounded-full px-3 py-1 bg-[var(--hot)] text-white cursor-pointer"
                            >
                              Play &#9656;
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onRemoveQueue(k)}
                            aria-label={`Remove ${g.name} from queue`}
                            className="w-7 h-7 rounded-full border border-current/20 text-xs font-bold cursor-pointer hover:text-rose-400"
                          >
                            &times;
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </>
              )}
            </div>
          )}

          {tab === "history" && (
            <div className="flex flex-col gap-2.5">
              {historyRows.length === 0 ? (
                <div
                  className={`py-12 px-4 text-center rounded-2xl border border-dashed ${
                    isLight
                      ? "border-slate-900/18 text-[#5d6684]"
                      : "border-white/16 text-[#8b93b5]"
                  }`}
                >
                  <p className="text-sm font-bold m-0 mb-1">No cabinet sessions yet</p>
                  <p className="text-xs m-0">
                    Launch any game or write notes in its info card to build your arcade log.
                  </p>
                </div>
              ) : (
                historyRows.map((row) => (
                  <div
                    key={row.key}
                    className={`rounded-xl p-3 border flex items-center justify-between gap-3 ${
                      isLight
                        ? "bg-slate-50 border-slate-900/10"
                        : "bg-white/[0.03] border-white/10"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: row.game.color }}
                        />
                        <span className="text-xs font-extrabold truncate">
                          {row.game.name}
                        </span>
                      </div>
                      <div
                        className={`text-[11px] mt-0.5 tabular-nums ${
                          isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
                        }`}
                      >
                        {row.plays} play{row.plays === 1 ? "" : "s"} &middot;{" "}
                        {formatDurationShort(row.secs)}
                        {row.best > 0 ? ` · Best ${fmtScore(row.best)}` : ""}
                      </div>
                      {row.note && (
                        <p className="text-[11.5px] m-0 mt-1 italic opacity-85 truncate">
                          &ldquo;{row.note}&rdquo;
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onOpenHowTo(row.game);
                        }}
                        className="text-[10.5px] font-bold uppercase rounded-full px-2.5 py-1 border border-current/20 cursor-pointer"
                      >
                        Notes
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          onPlayGame(row.game);
                          onClose();
                        }}
                        style={{ backgroundColor: row.game.color }}
                        className="text-[10.5px] font-extrabold uppercase rounded-full px-3 py-1 text-[#05101a] cursor-pointer"
                      >
                        Play
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
