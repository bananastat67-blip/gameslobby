import React from "react";
import { GameEntry, externalLinkOf, fmtScore } from "../data/games";
import { blip } from "../utils/audio";

interface GameCardProps {
  game: GameEntry;
  cabinetNumber: number;
  bestScore: number;
  viewCount?: number;
  hasViewed?: boolean;
  isFavorite?: boolean;
  tabIndex: number;
  isLight: boolean;
  cardRef?: (el: HTMLElement | null) => void;
  onLaunch: (game: GameEntry, triggerEl?: HTMLElement | null) => void;
  onOpenHowTo: (game: GameEntry, triggerEl?: HTMLElement | null) => void;
  onToggleFavorite?: (game: GameEntry) => void;
  onRemoveCustom?: (game: GameEntry) => void;
  onFocusCard: () => void;
}

export const GameCard: React.FC<GameCardProps> = ({
  game,
  cabinetNumber,
  bestScore,
  viewCount = 0,
  hasViewed = false,
  isFavorite = false,
  tabIndex,
  isLight,
  cardRef,
  onLaunch,
  onOpenHowTo,
  onToggleFavorite,
  onRemoveCustom,
  onFocusCard,
}) => {
  const externalHref = externalLinkOf(game);

  const posterContent = (
    <div className="cabinet-poster">
      <span
        className={`absolute top-2.5 left-3 z-[3] text-[10px] font-bold tracking-[0.16em] uppercase px-2 py-1 rounded ${
          isLight
            ? "bg-white/85 text-slate-900 border border-slate-900/15"
            : "bg-black/55 text-white border border-white/15"
        }`}
      >
        {game.genre}
      </span>

      <span className="cabinet-num" aria-hidden="true">
        {String(cabinetNumber).padStart(2, "0")}
      </span>

      <svg
        viewBox="0 0 100 100"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: game.art }}
      />

      <div className="absolute left-3 bottom-2.5 z-[4] flex items-center gap-1.5">
        <button
          type="button"
          tabIndex={-1}
          aria-label={`How to play ${game.name}`}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onOpenHowTo(game, e.currentTarget);
          }}
          onKeyDown={(e) => e.stopPropagation()}
          className={`w-7 h-7 rounded-full grid place-items-center text-xs font-extrabold transition-all opacity-40 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 ${
            isLight
              ? "bg-white/95 text-slate-900 border border-slate-900/25 hover:bg-slate-900 hover:text-white"
              : "bg-[#060810]/80 text-[#dfe6ff] border border-white/25 hover:bg-white hover:text-slate-950"
          }`}
        >
          ?
        </button>

        {onToggleFavorite && (
          <button
            type="button"
            tabIndex={-1}
            aria-pressed={isFavorite}
            aria-label={
              isFavorite
                ? `Remove ${game.name} from favorites`
                : `Add ${game.name} to favorites`
            }
            title={isFavorite ? "Favorited" : "Favorite this cabinet"}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onToggleFavorite(game);
            }}
            onKeyDown={(e) => e.stopPropagation()}
            className={`w-7 h-7 rounded-full grid place-items-center text-sm leading-none transition-all ${
              isFavorite
                ? isLight
                  ? "opacity-100 bg-amber-100 text-amber-600 border border-amber-400"
                  : "opacity-100 bg-[#060810]/90 text-[#ffd24a] border border-[#ffd24a]/60"
                : isLight
                ? "opacity-40 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 bg-white/95 text-slate-700 border border-slate-900/25 hover:text-amber-600"
                : "opacity-40 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 bg-[#060810]/80 text-[#dfe6ff] border border-white/25 hover:text-[#ffd24a]"
            }`}
          >
            {isFavorite ? "\u2605" : "\u2606"}
          </button>
        )}

        {game.isCustom && onRemoveCustom && (
          <button
            type="button"
            tabIndex={-1}
            title={`Remove ${game.name}`}
            aria-label={`Remove ${game.name}`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onRemoveCustom(game);
            }}
            onKeyDown={(e) => e.stopPropagation()}
            className={`w-7 h-7 rounded-full grid place-items-center text-xs font-extrabold transition-all opacity-40 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 ${
              isLight
                ? "bg-white/95 text-rose-700 border border-rose-700/25 hover:bg-rose-600 hover:text-white"
                : "bg-[#060810]/80 text-rose-300 border border-rose-400/30 hover:bg-rose-600 hover:text-white"
            }`}
          >
            &times;
          </button>
        )}
      </div>

      {bestScore > 0 && (
        <span
          title="Best score in this lobby"
          className={`absolute right-3 bottom-2.5 z-[3] text-[10px] font-bold tracking-[0.12em] uppercase px-2 py-0.5 rounded tabular-nums ${
            isLight
              ? "bg-white/90 text-slate-900 border border-slate-900/15"
              : "bg-[#05060d]/80 text-white border border-white/15"
          }`}
        >
          BEST{" "}
          <strong
            style={{
              color: isLight ? "#0c1022" : game.color,
              fontFamily: "var(--font-display)",
            }}
            className="text-[11px] ml-0.5"
          >
            {fmtScore(bestScore)}
          </strong>
        </span>
      )}
    </div>
  );

  const bodyContent = (
    <div className="p-4 flex flex-col flex-1 justify-between gap-3">
      <div>
        <h2 className="cabinet-name m-0 mb-1.5">{game.name}</h2>
        <p
          className={`m-0 text-[13px] leading-relaxed line-clamp-2 ${
            isLight ? "text-[#515a76]" : "text-[#8b93b5]"
          }`}
        >
          {game.blurb}
        </p>
      </div>

      <div
        className={`flex items-center justify-between gap-2 pt-3 border-t text-[11px] font-bold tracking-[0.14em] uppercase transition-colors ${
          isLight
            ? "border-slate-900/10 text-[#5d6684] group-hover:text-slate-950"
            : "border-white/10 text-[#8b93b5] group-hover:text-white"
        }`}
      >
        <span className="truncate">
          {externalHref ? "Open link" : "Play now"}
          <span className="ml-2 opacity-65 font-semibold normal-case tracking-[0.04em] tabular-nums">
            &middot; {viewCount} {viewCount === 1 ? "view" : "views"}
            {hasViewed ? " (viewed)" : ""}
          </span>
        </span>
        <span
          aria-hidden="true"
          style={{
            backgroundColor: isLight
              ? `color-mix(in srgb, ${game.color} 18%, #fff)`
              : `color-mix(in srgb, ${game.color} 22%, transparent)`,
            borderColor: `color-mix(in srgb, ${game.color} 55%, transparent)`,
            color: isLight ? "#0c1022" : "#ffffff",
          }}
          className="w-6 h-6 rounded-full border grid place-items-center text-xs transition-transform group-hover:translate-x-1 shrink-0"
        >
          {externalHref ? "\u2197" : "\u25B8"}
        </span>
      </div>
    </div>
  );

  if (externalHref) {
    return (
      <a
        ref={cardRef as React.Ref<HTMLAnchorElement>}
        href={externalHref}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={tabIndex}
        aria-label={`Open ${game.name}`}
        style={{ "--c": game.color } as React.CSSProperties}
        className="cabinet-card group no-underline text-inherit"
        onMouseEnter={() => blip(880, 0.05, "square", 0.025)}
        onFocus={() => {
          onFocusCard();
          blip(760, 0.05, "square", 0.02);
        }}
        onClick={(e) => onLaunch(game, e.currentTarget)}
      >
        {posterContent}
        {bodyContent}
      </a>
    );
  }

  return (
    <div
      ref={cardRef as React.Ref<HTMLDivElement>}
      role="button"
      tabIndex={tabIndex}
      aria-label={`Play ${game.name}`}
      style={{ "--c": game.color } as React.CSSProperties}
      className="cabinet-card group"
      onMouseEnter={() => blip(880, 0.05, "square", 0.025)}
      onFocus={() => {
        onFocusCard();
        blip(760, 0.05, "square", 0.02);
      }}
      onClick={(e) => onLaunch(game, e.currentTarget)}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onLaunch(game, e.currentTarget);
        }
      }}
    >
      {posterContent}
      {bodyContent}
    </div>
  );
};
