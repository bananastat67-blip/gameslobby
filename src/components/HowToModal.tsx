import React, { useEffect, useRef } from "react";
import { GAMES, GameEntry, HOWTO, bestKey, externalLinkOf } from "../data/games";
import { blip } from "../utils/audio";

interface HowToModalProps {
  game: GameEntry | null;
  games?: GameEntry[];
  isLight: boolean;
  onSelectGame: (game: GameEntry) => void;
  onPlay: (game: GameEntry) => void;
  onClose: () => void;
}

export const HowToModal: React.FC<HowToModalProps> = ({
  game,
  games = GAMES,
  isLight,
  onSelectGame,
  onPlay,
  onClose,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!game) return;
    closeBtnRef.current?.focus();
    blip(700, 0.06, "square", 0.035);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        blip(300, 0.07, "triangle", 0.03);
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [game, onClose]);

  if (!game) return null;

  const id = bestKey(game);
  const externalHref = externalLinkOf(game);
  const manual = HOWTO[id] || {
    sum: game.blurb,
    c: [["Mouse / tap", "play"]] as [string, string][],
    tips: [],
  };

  return (
    <div
      className={`fixed inset-0 z-[135] flex items-center justify-center p-5 backdrop-blur-md ${
        isLight ? "bg-[#e8ebf6]/88" : "bg-[#04060c]/86"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="hpName"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          blip(300, 0.07, "triangle", 0.03);
          onClose();
        }
      }}
    >
      <div
        style={
          {
            "--hc": game.color,
            boxShadow: isLight
              ? "0 34px 80px -40px rgba(16, 24, 50, 0.45)"
              : `0 34px 90px rgba(0, 0, 0, 0.72), 0 0 70px -34px ${game.color}`,
          } as React.CSSProperties
        }
        className={`w-full max-w-[560px] max-h-[88vh] overflow-auto rounded-[20px] p-6 border ${
          isLight
            ? "bg-white border-slate-900/12 text-[#12162a]"
            : "bg-gradient-to-b from-[#0d1120] to-[#080b14] border-white/12 text-[#eef1ff]"
        }`}
      >
        <div
          style={{ color: isLight ? "#5d6684" : game.color }}
          className="text-[10.5px] font-bold tracking-[0.2em] uppercase mb-2"
        >
          {game.genre} &middot; {game.cat}
        </div>

        <h2
          id="hpName"
          style={{ fontFamily: "var(--font-display)" }}
          className="text-[clamp(24px,4.5vw,32px)] leading-tight tracking-[0.05em] m-0 mb-2.5"
        >
          {game.name}
        </h2>

        <p
          className={`text-[13.5px] leading-relaxed m-0 mb-5 ${
            isLight ? "text-[#4a5370]" : "text-[#b9c2df]"
          }`}
        >
          {manual.sum || game.blurb}
        </p>

        <div
          className={`text-[10px] font-extrabold tracking-[0.22em] uppercase mb-2.5 ${
            isLight ? "text-[#5d6684]" : "text-[#7d87ab]"
          }`}
        >
          Controls
        </div>
        <ul className="list-none m-0 mb-5 p-0 grid gap-2">
          {manual.c && manual.c.length > 0 ? (
            manual.c.map(([keys, desc], idx) => (
              <li key={idx} className="grid grid-cols-[auto_1fr] gap-2.5 items-center">
                <kbd
                  className={`text-[11px] font-extrabold tracking-[0.06em] rounded-md px-2.5 py-1.5 whitespace-nowrap ${
                    isLight
                      ? "bg-slate-900 text-white border border-slate-900"
                      : "bg-gradient-to-b from-[#e8fbff] to-[#9fe9ff] text-[#071018]"
                  }`}
                >
                  {keys}
                </kbd>
                <span
                  className={`text-[12.5px] ${
                    isLight ? "text-[#2c344d]" : "text-[#cdd5ec]"
                  }`}
                >
                  {desc}
                </span>
              </li>
            ))
          ) : (
            <li className="text-[12.5px] opacity-80">
              Pick it up and play — the controls are on screen.
            </li>
          )}
        </ul>

        {manual.tips && manual.tips.length > 0 && (
          <>
            <div
              className={`text-[10px] font-extrabold tracking-[0.22em] uppercase mb-2 ${
                isLight ? "text-[#5d6684]" : "text-[#7d87ab]"
              }`}
            >
              Tips
            </div>
            <ul className="list-none m-0 mb-2 p-0 grid gap-1.5">
              {manual.tips.map((tip, idx) => (
                <li
                  key={idx}
                  className={`relative pl-4 text-[12.5px] leading-relaxed ${
                    isLight ? "text-[#4a5370]" : "text-[#a9b3d0]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    style={{ color: game.color }}
                    className="absolute left-0 top-0 text-[9px]"
                  >
                    &#9670;
                  </span>
                  {tip}
                </li>
              ))}
            </ul>
          </>
        )}

        <div
          className={`flex items-center gap-2.5 mt-5 pt-4 border-t flex-wrap ${
            isLight ? "border-slate-900/10" : "border-white/10"
          }`}
        >
          <select
            aria-label="Pick another cabinet"
            value={id}
            onChange={(e) => {
              const picked = games.find((g) => bestKey(g) === e.target.value);
              if (picked) onSelectGame(picked);
            }}
            className={`flex-1 min-w-[140px] rounded-full px-3.5 py-2.5 text-xs font-bold border cursor-pointer outline-none ${
              isLight
                ? "bg-[#f4f6fc] text-[#12162a] border-slate-900/15"
                : "bg-white/5 text-[#eef1ff] border-white/15"
            }`}
          >
            {games.map((g) => (
              <option
                key={bestKey(g)}
                value={bestKey(g)}
                className={isLight ? "bg-white text-slate-900" : "bg-[#0b0e1a] text-white"}
              >
                {g.name}
              </option>
            ))}
          </select>

          {externalHref ? (
            <a
              href={externalHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => onPlay(game)}
              style={{ backgroundColor: game.color }}
              className="text-[11px] font-bold tracking-[0.14em] uppercase rounded-full px-4 py-2.5 text-[#05101a] cursor-pointer transition-transform hover:-translate-y-0.5 whitespace-nowrap shrink-0 no-underline inline-flex items-center gap-1"
            >
              Open link &#8599;
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onPlay(game)}
              style={{ backgroundColor: game.color }}
              className="text-[11px] font-bold tracking-[0.14em] uppercase rounded-full px-4 py-2.5 text-[#05101a] cursor-pointer transition-transform hover:-translate-y-0.5 whitespace-nowrap shrink-0"
            >
              Play this one
            </button>
          )}

          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => {
              blip(300, 0.07, "triangle", 0.03);
              onClose();
            }}
            className={`text-[11px] font-bold tracking-[0.14em] uppercase rounded-full px-4 py-2.5 border cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
              isLight
                ? "bg-[#f4f6fc] text-[#12162a] border-slate-900/15 hover:bg-slate-200"
                : "bg-white/5 text-[#eef1ff] border-white/15 hover:bg-white/12"
            }`}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
