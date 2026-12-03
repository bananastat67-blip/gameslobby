import React, { useEffect, useRef, useState } from "react";
import { GAMES, GameEntry, bestKey, externalLinkOf, fmtScore } from "../data/games";
import { SyncDoc, SyncState, lobbySync } from "../utils/sync";
import { blip } from "../utils/audio";

interface LeaderboardModalProps {
  open: boolean;
  games?: GameEntry[];
  isLight: boolean;
  syncDoc: SyncDoc;
  syncState: SyncState;
  onPlayGame: (game: GameEntry) => void;
  onNotify: (msg: string) => void;
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({
  open,
  games = GAMES,
  isLight,
  syncDoc,
  syncState,
  onPlayGame,
  onNotify,
  onClose,
}) => {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    lobbySync.pull();
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const totals: Record<string, number> = {};
  Object.keys(syncDoc.plays).forEach((id) => {
    const row = syncDoc.plays[id];
    totals[id] = Object.keys(row).reduce((sum, d) => sum + (Number(row[d]) || 0), 0);
  });

  const playRows = games
    .map((g, i) => ({
      game: g,
      i,
      n: totals[bestKey(g)] || 0,
    }))
    .filter((r) => r.n > 0)
    .sort((a, b) => b.n - a.n || a.i - b.i)
    .slice(0, 10);

  const scoreRows = games
    .map((g, i) => ({
      game: g,
      i,
      v: syncDoc.scores[bestKey(g)]?.best || 0,
    }))
    .filter((r) => r.v > 0)
    .sort((a, b) => b.v - a.v || a.i - b.i)
    .slice(0, 10);

  const maxPlays = playRows[0]?.n || 1;
  const maxScore = scoreRows[0]?.v || 1;

  const syncText =
    syncState === "online"
      ? `Synced · room ${lobbySync.room}`
      : syncState === "syncing"
      ? "Syncing..."
      : syncState === "offline"
      ? "Offline — saved on this device"
      : "Local only";

  const handleCopy = () => {
    const link = lobbySync.shareLink();
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(link).then(
        () => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
        },
        () => onNotify(`Sync link: ${link}`)
      );
    } else {
      onNotify(`Sync link: ${link}`);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-[130] flex items-center justify-center p-5 backdrop-blur-md ${
        isLight ? "bg-[#e8ebf6]/88" : "bg-[#04060c]/84"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="tpHeading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full max-w-[600px] rounded-[18px] p-6 border shadow-2xl ${
          isLight
            ? "bg-white border-slate-900/12 text-[#12162a]"
            : "bg-gradient-to-b from-[#0d1120] to-[#080b14] border-white/12 text-[#eef1ff]"
        }`}
      >
        <h2
          id="tpHeading"
          style={{ fontFamily: "var(--font-display)" }}
          className="text-[20px] tracking-[0.14em] m-0 mb-1"
        >
          MOST PLAYED
        </h2>
        <div
          className={`text-[11px] tracking-[0.22em] uppercase mb-4 ${
            isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
          }`}
        >
          Cabinets sorted by plays in this room
        </div>

        <ol className="list-none m-0 p-0 flex flex-col gap-2 max-h-[28vh] overflow-auto">
          {playRows.length === 0 ? (
            <li
              className={`py-4 text-center text-[12.5px] leading-relaxed ${
                isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
              }`}
            >
              Nothing played yet.
              <br />
              The board fills as you open cabinets.
            </li>
          ) : (
            playRows.map((row, idx) => {
              const externalHref = externalLinkOf(row.game);
              const rowClass = `w-full grid grid-cols-[34px_1fr_120px_44px] items-center gap-2.5 px-2.5 py-2 rounded-[10px] border border-transparent cursor-pointer transition-colors text-left no-underline text-inherit ${
                isLight
                  ? "bg-slate-900/4 hover:bg-[var(--hot)]/10 hover:border-[var(--hot)]/30"
                  : "bg-white/4 hover:bg-[var(--hot)]/12 hover:border-[var(--hot)]/40"
              }`;
              const inner = (
                <>
                  <span className="font-bold text-xs text-[var(--hot)] tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="font-bold text-[13px] tracking-[0.04em] truncate">
                    {row.game.name}
                  </span>
                  <span
                    className={`h-1.5 rounded-full overflow-hidden ${
                      isLight ? "bg-slate-900/10" : "bg-white/10"
                    }`}
                  >
                    <i
                      className="block h-full rounded-full"
                      style={{
                        width: `${Math.max(8, Math.round((row.n / maxPlays) * 100))}%`,
                        background: "linear-gradient(90deg, #ff2e6b, #ff9d3d)",
                      }}
                    />
                  </span>
                  <span className="text-right font-extrabold text-xs text-[#e5a500] tabular-nums">
                    {row.n}
                  </span>
                </>
              );

              return (
                <li key={bestKey(row.game)}>
                  {externalHref ? (
                    <a
                      href={externalHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        blip(600, 0.06, "square", 0.03);
                        onClose();
                        onPlayGame(row.game);
                      }}
                      className={rowClass}
                    >
                      {inner}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        blip(600, 0.06, "square", 0.03);
                        onClose();
                        onPlayGame(row.game);
                      }}
                      className={rowClass}
                    >
                      {inner}
                    </button>
                  )}
                </li>
              );
            })
          )}
        </ol>

        <h3
          style={{ fontFamily: "var(--font-display)" }}
          className={`text-[12px] tracking-[0.2em] mt-5 mb-2 pt-3.5 border-t ${
            isLight
              ? "border-slate-900/10 text-[#5d6684]"
              : "border-white/10 text-[#9aa3c7]"
          }`}
        >
          HIGH SCORES
        </h3>

        <ol className="list-none m-0 p-0 flex flex-col gap-2 max-h-[26vh] overflow-auto">
          {scoreRows.length === 0 ? (
            <li
              className={`py-3 text-center text-[12.5px] leading-relaxed ${
                isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
              }`}
            >
              No scores recorded yet.
              <br />
              A cabinet reports its record when you close it.
            </li>
          ) : (
            scoreRows.map((row, idx) => {
              const externalHref = externalLinkOf(row.game);
              const rowClass = `w-full grid grid-cols-[34px_1fr_110px_64px] items-center gap-2.5 px-2.5 py-2 rounded-[10px] border border-transparent cursor-pointer transition-colors text-left no-underline text-inherit ${
                isLight
                  ? "bg-slate-900/4 hover:bg-[var(--hot)]/10 hover:border-[var(--hot)]/30"
                  : "bg-white/4 hover:bg-[var(--hot)]/12 hover:border-[var(--hot)]/40"
              }`;
              const inner = (
                <>
                  <span className="font-bold text-xs text-[var(--hot)] tabular-nums">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span className="font-bold text-[13px] tracking-[0.04em] truncate">
                    {row.game.name}
                  </span>
                  <span
                    className={`h-1.5 rounded-full overflow-hidden ${
                      isLight ? "bg-slate-900/10" : "bg-white/10"
                    }`}
                  >
                    <i
                      className="block h-full rounded-full"
                      style={{
                        width: `${Math.max(8, Math.round((row.v / maxScore) * 100))}%`,
                        background: "linear-gradient(90deg, #ff2e6b, #ff9d3d)",
                      }}
                    />
                  </span>
                  <span
                    style={{ fontFamily: "var(--font-display)" }}
                    className="text-right text-[12px] text-[#e5a500] tabular-nums"
                  >
                    {fmtScore(row.v)}
                  </span>
                </>
              );

              return (
                <li key={bestKey(row.game)}>
                  {externalHref ? (
                    <a
                      href={externalHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => {
                        blip(600, 0.06, "square", 0.03);
                        onClose();
                        onPlayGame(row.game);
                      }}
                      className={rowClass}
                    >
                      {inner}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        blip(600, 0.06, "square", 0.03);
                        onClose();
                        onPlayGame(row.game);
                      }}
                      className={rowClass}
                    >
                      {inner}
                    </button>
                  )}
                </li>
              );
            })
          )}
        </ol>

        <div className="flex items-center justify-between gap-3 mt-4 pt-3 border-t border-white/10 flex-wrap">
          <span
            className={`text-[10.5px] tracking-[0.12em] uppercase ${
              isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
            }`}
          >
            {syncText}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className={`text-[11px] font-bold tracking-[0.12em] uppercase rounded-full px-3.5 py-2 border cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                isLight
                  ? "bg-[#f4f6fc] text-[#12162a] border-slate-900/15 hover:bg-slate-200"
                  : "bg-white/5 text-[#eef1ff] border-white/15 hover:bg-white/12"
              }`}
            >
              {copied ? "Copied!" : "Copy sync link"}
            </button>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className={`text-[11px] font-bold tracking-[0.12em] uppercase rounded-full px-4 py-2 border cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                isLight
                  ? "bg-slate-900 text-white border-slate-900 hover:bg-slate-800"
                  : "bg-white/10 text-white border-white/20 hover:bg-white/18"
              }`}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
