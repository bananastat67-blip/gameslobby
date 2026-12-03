import React, { useEffect, useMemo, useRef, useState } from "react";
import { GAMES, GameEntry, bestKey, externalLinkOf } from "../data/games";
import { blip, fanfare } from "../utils/audio";

interface RouletteModalProps {
  open: boolean;
  isLight: boolean;
  games?: GameEntry[];
  favoriteKeys: string[];
  queuedKeys: string[];
  onPlay: (game: GameEntry) => void;
  onSpinUsed: () => void;
  onClose: () => void;
}

export const RouletteModal: React.FC<RouletteModalProps> = ({
  open,
  isLight,
  games = GAMES,
  favoriteKeys,
  queuedKeys,
  onPlay,
  onSpinUsed,
  onClose,
}) => {
  const [poolFilter, setPoolFilter] = useState<string>("All");
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [winner, setWinner] = useState<GameEntry | null>(null);
  const tickTimerRef = useRef<number | null>(null);
  const finishTimerRef = useRef<number | null>(null);

  const categories = useMemo(() => {
    const list = ["All"];
    if (favoriteKeys.length > 0) list.push("Favorites");
    if (queuedKeys.length > 0) list.push("Queued");
    for (const g of games) {
      if (!list.includes(g.cat)) list.push(g.cat);
    }
    return list;
  }, [games, favoriteKeys.length, queuedKeys.length]);

  const pool = useMemo(() => {
    let filtered = games;
    if (poolFilter === "Favorites") {
      filtered = games.filter((g) => favoriteKeys.includes(bestKey(g)));
    } else if (poolFilter === "Queued") {
      filtered = games.filter((g) => queuedKeys.includes(bestKey(g)));
    } else if (poolFilter !== "All") {
      filtered = games.filter((g) => g.cat === poolFilter);
    }
    if (!filtered.length) filtered = games;
    // Cap displayed slices to 12 for crisp legibility; shuffle deterministically on filter change
    return filtered.slice(0, 12);
  }, [games, poolFilter, favoriteKeys, queuedKeys]);

  useEffect(() => {
    if (!open) {
      if (tickTimerRef.current) window.clearTimeout(tickTimerRef.current);
      if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
      setSpinning(false);
      return;
    }
    blip(700, 0.06, "square", 0.035);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      if (tickTimerRef.current) window.clearTimeout(tickTimerRef.current);
      if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    };
  }, [open, onClose]);

  if (!open) return null;

  const sliceAngle = 360 / Math.max(1, pool.length);

  const conicGradient = pool
    .map((g, idx) => {
      const start = idx * sliceAngle;
      const end = (idx + 1) * sliceAngle;
      return `${g.color} ${start}deg ${end}deg`;
    })
    .join(", ");

  const handleSpin = () => {
    if (spinning || pool.length === 0) return;
    onSpinUsed();
    setWinner(null);
    setSpinning(true);

    const pickIdx = Math.floor(Math.random() * pool.length);
    const picked = pool[pickIdx];
    // Pointer is at top (0deg). Center of slice pickIdx is at (pickIdx + 0.5) * sliceAngle.
    // Rotating clockwise by targetAngle puts that slice under top pointer:
    const sliceCenter = (pickIdx + 0.5) * sliceAngle;
    const extraSpins = 5 * 360;
    const jitter = (Math.random() - 0.5) * sliceAngle * 0.55;
    const desiredMod = (360 - (sliceCenter + jitter) + 360) % 360;
    const curMod = ((rotation % 360) + 360) % 360;
    const delta = ((desiredMod - curMod + 360) % 360) + extraSpins;
    const nextRot = rotation + delta;

    setRotation(nextRot);

    // Progressive audio ticks as wheel slows
    let step = 0;
    const totalTicks = 22;
    const scheduleTick = () => {
      if (step >= totalTicks) return;
      blip(480 + (step % 4) * 90, 0.04, "square", 0.03);
      step += 1;
      const interval = 55 + Math.pow(step / totalTicks, 2.2) * 280;
      tickTimerRef.current = window.setTimeout(scheduleTick, interval);
    };
    scheduleTick();

    finishTimerRef.current = window.setTimeout(() => {
      setSpinning(false);
      setWinner(picked);
      fanfare();
    }, 3400);
  };

  const winnerExt = winner ? externalLinkOf(winner) : null;

  return (
    <div
      className={`fixed inset-0 z-[136] flex items-center justify-center p-5 backdrop-blur-md ${
        isLight ? "bg-[#e8ebf6]/88" : "bg-[#04060c]/86"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="rouletteTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget && !spinning) onClose();
      }}
    >
      <div
        className={`w-full max-w-[540px] rounded-[22px] p-6 border shadow-2xl ${
          isLight
            ? "bg-white border-slate-900/12 text-[#12162a]"
            : "bg-gradient-to-b from-[#0d1120] to-[#080b14] border-white/12 text-[#eef1ff]"
        }`}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2
              id="rouletteTitle"
              style={{ fontFamily: "var(--font-display)" }}
              className="text-[22px] tracking-[0.12em] m-0"
            >
              ARCADE ROULETTE
            </h2>
            <p
              className={`text-[11px] font-bold tracking-[0.16em] uppercase mt-1 mb-0 ${
                isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
              }`}
            >
              Spin the wheel &middot; fate picks your next cabinet
            </p>
          </div>
          <button
            type="button"
            disabled={spinning}
            onClick={onClose}
            aria-label="Close roulette"
            className={`w-8 h-8 rounded-full border grid place-items-center text-base font-bold cursor-pointer disabled:opacity-40 ${
              isLight
                ? "bg-[#f4f6fc] border-slate-900/15 text-[#12162a]"
                : "bg-white/5 border-white/15 text-[#eef1ff]"
            }`}
          >
            &times;
          </button>
        </div>

        {/* Pool Filter */}
        <div className="flex items-center gap-1.5 flex-wrap mb-5">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              disabled={spinning}
              onClick={() => {
                setPoolFilter(cat);
                setWinner(null);
              }}
              className={`text-[10.5px] font-bold tracking-[0.12em] uppercase rounded-full px-3 py-1.5 border cursor-pointer transition-colors disabled:opacity-50 ${
                poolFilter === cat
                  ? "bg-[var(--hot)] border-transparent text-white"
                  : isLight
                  ? "bg-[#f4f6fc] border-slate-900/14 text-[#3c4460]"
                  : "bg-white/5 border-white/14 text-[#c9d4f5]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Wheel */}
        <div className="relative flex items-center justify-center my-3">
          {/* Top Pointer */}
          <div
            aria-hidden="true"
            className="absolute -top-2.5 z-20 w-0 h-0 border-l-[12px] border-r-[12px] border-t-[20px] border-l-transparent border-r-transparent drop-shadow-md"
            style={{ borderTopColor: isLight ? "#12162a" : "#ffffff" }}
          />

          <div
            style={{
              width: "260px",
              height: "260px",
              transform: `rotate(${rotation}deg)`,
              transition: spinning
                ? "transform 3.35s cubic-bezier(0.12, 0.85, 0.18, 1)"
                : "none",
              background: `conic-gradient(${conicGradient})`,
            }}
            className="relative rounded-full border-4 border-white/25 shadow-2xl overflow-hidden select-none"
          >
            {pool.map((g, idx) => {
              const angle = idx * sliceAngle + sliceAngle / 2;
              return (
                <div
                  key={bestKey(g)}
                  style={{
                    transform: `rotate(${angle}deg)`,
                  }}
                  className="absolute inset-0 flex justify-center pt-4 pointer-events-none"
                >
                  <span
                    className="text-[9px] font-extrabold tracking-[0.06em] uppercase text-[#050814] max-w-[78px] truncate px-1 bg-white/60 rounded"
                    style={{ height: "fit-content" }}
                  >
                    {g.name}
                  </span>
                </div>
              );
            })}
            <div
              className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full border-4 grid place-items-center font-extrabold text-[10px] tracking-[0.14em] uppercase shadow-lg ${
                isLight
                  ? "bg-white border-slate-900 text-[#12162a]"
                  : "bg-[#0a0d18] border-white text-white"
              }`}
            >
              SPIN
            </div>
          </div>
        </div>

        {/* Winner / Action Row */}
        <div className="mt-5 flex flex-col items-center gap-3">
          {winner ? (
            <div
              className={`w-full rounded-2xl p-4 border flex items-center justify-between gap-3 ${
                isLight
                  ? "bg-[#f4f6fc] border-slate-900/12"
                  : "bg-white/6 border-white/15"
              }`}
            >
              <div className="min-w-0">
                <span
                  className={`block text-[10px] font-extrabold tracking-[0.18em] uppercase ${
                    isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
                  }`}
                >
                  Selected cabinet &middot; {winner.genre}
                </span>
                <strong
                  style={{ fontFamily: "var(--font-display)", color: isLight ? "#12162a" : winner.color }}
                  className="block text-lg tracking-[0.04em] truncate"
                >
                  {winner.name}
                </strong>
              </div>
              {winnerExt ? (
                <a
                  href={winnerExt}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    onPlay(winner);
                    onClose();
                  }}
                  style={{ backgroundColor: winner.color }}
                  className="text-[11px] font-extrabold tracking-[0.12em] uppercase rounded-full px-4 py-2.5 text-[#05101a] no-underline shrink-0"
                >
                  Open &#8599;
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    onPlay(winner);
                    onClose();
                  }}
                  style={{ backgroundColor: winner.color }}
                  className="text-[11px] font-extrabold tracking-[0.12em] uppercase rounded-full px-4 py-2.5 text-[#05101a] cursor-pointer shrink-0"
                >
                  Launch &#9656;
                </button>
              )}
            </div>
          ) : (
            <p
              className={`text-xs m-0 text-center ${
                isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
              }`}
            >
              {pool.length} cabinet{pool.length === 1 ? "" : "s"} in the wheel ({poolFilter})
            </p>
          )}

          <div className="flex items-center justify-center gap-2.5 w-full">
            <button
              type="button"
              disabled={spinning}
              onClick={handleSpin}
              style={{ backgroundColor: "var(--hot)" }}
              className="text-xs font-extrabold tracking-[0.16em] uppercase rounded-full px-6 py-3 text-white cursor-pointer transition-transform hover:-translate-y-0.5 disabled:opacity-50"
            >
              {spinning ? "Spinning..." : winner ? "Spin again" : "Spin the wheel"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
