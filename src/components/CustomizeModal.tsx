import React, { useEffect, useRef } from "react";
import { blip } from "../utils/audio";

export type BackdropVibe = "neon" | "sunset" | "ocean" | "mono";
export type CabinetSize = "compact" | "cozy" | "large";
export type SortMode = "default" | "az" | "plays" | "best";
export type MotionMode = "full" | "calm";

export interface LobbyCustomization {
  accent: string;
  vibe: BackdropVibe;
  size: CabinetSize;
  motion: MotionMode;
  sort: SortMode;
  name: string;
}

const ACCENTS = [
  "",
  "#ff2e6b",
  "#b28dff",
  "#7ef0ff",
  "#5ee08a",
  "#ffb03d",
  "#ff5cd0",
];

interface CustomizeModalProps {
  open: boolean;
  isLight: boolean;
  custom: LobbyCustomization;
  onToggleLight: (wantLight: boolean) => void;
  onUpdate: <K extends keyof LobbyCustomization>(
    key: K,
    value: LobbyCustomization[K]
  ) => void;
  onReset: () => void;
  onClose: () => void;
}

export const CustomizeModal: React.FC<CustomizeModalProps> = ({
  open,
  isLight,
  custom,
  onToggleLight,
  onUpdate,
  onReset,
  onClose,
}) => {
  const nameRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    nameRef.current?.focus();
    blip(700, 0.06, "square", 0.035);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        blip(300, 0.06, "triangle", 0.03);
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  const segBtnClass = (active: boolean) =>
    `flex-1 min-w-[74px] text-[10.5px] font-extrabold tracking-[0.1em] uppercase rounded-full py-2.5 px-2 border cursor-pointer transition-colors whitespace-nowrap ${
      active
        ? isLight
          ? "bg-[#12162a] border-[#12162a] text-white"
          : "bg-white border-white text-[#0b0e1a]"
        : isLight
        ? "bg-[#f4f6fc] border-slate-900/14 text-[#3c4460] hover:bg-[#e9edf9] hover:text-[#12162a]"
        : "bg-white/5 border-white/14 text-[#c9d4f5] hover:bg-white/12 hover:text-white"
    }`;

  return (
    <div
      className={`fixed inset-0 z-[136] flex items-center justify-center p-5 backdrop-blur-md ${
        isLight ? "bg-[#e8ebf6]/88" : "bg-[#04060c]/86"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="cpTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          blip(300, 0.06, "triangle", 0.03);
          onClose();
        }
      }}
    >
      <div
        className={`w-full max-w-[520px] max-h-[88vh] overflow-auto rounded-[20px] p-6 border shadow-2xl ${
          isLight
            ? "bg-white border-slate-900/12 text-[#12162a]"
            : "bg-gradient-to-b from-[#0d1120] to-[#080b14] border-white/12 text-[#eef1ff]"
        }`}
      >
        <h2
          id="cpTitle"
          style={{ fontFamily: "var(--font-display)" }}
          className="text-[22px] tracking-[0.12em] m-0 mb-1"
        >
          CUSTOMIZE
        </h2>
        <p
          className={`text-[11px] tracking-[0.16em] uppercase m-0 mb-4 ${
            isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
          }`}
        >
          Look, feel &amp; room — saved on this device
        </p>

        {/* Lobby name */}
        <div className="mb-4">
          <label
            htmlFor="cpName"
            className={`block text-[9.5px] font-extrabold tracking-[0.22em] uppercase mb-2 ${
              isLight ? "text-[#5d6684]" : "text-[#7d87ab]"
            }`}
          >
            Lobby name (THE ___)
          </label>
          <input
            ref={nameRef}
            id="cpName"
            type="text"
            maxLength={12}
            placeholder="LOBBY"
            value={custom.name}
            onChange={(e) =>
              onUpdate("name", e.target.value.replace(/[<>]/g, "").slice(0, 12))
            }
            className={`w-full rounded-[10px] border px-3 py-2.5 text-[13px] font-bold tracking-[0.08em] outline-none ${
              isLight
                ? "bg-[#f4f6fc] border-slate-900/16 text-[#12162a]"
                : "bg-white/5 border-white/16 text-[#eef1ff] focus:border-[#7ef0ff]/60"
            }`}
          />
        </div>

        {/* Mode */}
        <div className="mb-4">
          <span
            className={`block text-[9.5px] font-extrabold tracking-[0.22em] uppercase mb-2 ${
              isLight ? "text-[#5d6684]" : "text-[#7d87ab]"
            }`}
          >
            Mode
          </span>
          <div className="flex gap-1.5 flex-wrap" role="group" aria-label="Color mode">
            <button
              type="button"
              aria-pressed={!isLight}
              onClick={() => {
                onToggleLight(false);
                blip(520, 0.05, "square", 0.03);
              }}
              className={segBtnClass(!isLight)}
            >
              Dark
            </button>
            <button
              type="button"
              aria-pressed={isLight}
              onClick={() => {
                onToggleLight(true);
                blip(720, 0.05, "square", 0.03);
              }}
              className={segBtnClass(isLight)}
            >
              Bright
            </button>
          </div>
        </div>

        {/* Accent */}
        <div className="mb-4">
          <span
            className={`block text-[9.5px] font-extrabold tracking-[0.22em] uppercase mb-2 ${
              isLight ? "text-[#5d6684]" : "text-[#7d87ab]"
            }`}
          >
            Accent
          </span>
          <div className="flex gap-2 flex-wrap items-center" role="group" aria-label="Accent color">
            {ACCENTS.map((c) => {
              const selected = (custom.accent || "") === c;
              return (
                <button
                  key={c || "default"}
                  type="button"
                  aria-label={c ? `Accent ${c}` : "Default accent"}
                  aria-pressed={selected}
                  onClick={() => {
                    onUpdate("accent", c);
                    blip(640, 0.05, "square", 0.03);
                  }}
                  style={{
                    background: c || "linear-gradient(135deg,#ff2e6b,#7ef0ff)",
                  }}
                  className={`w-[30px] h-[30px] rounded-full border-2 cursor-pointer transition-transform ${
                    selected
                      ? isLight
                        ? "border-[#12162a] scale-110"
                        : "border-white scale-110"
                      : "border-transparent"
                  }`}
                />
              );
            })}
            <input
              type="color"
              aria-label="Custom accent color"
              value={custom.accent || "#ff2e6b"}
              onChange={(e) => onUpdate("accent", e.target.value)}
              className="w-[30px] h-[30px] rounded-full border-2 border-dashed border-current cursor-pointer bg-transparent p-0"
            />
          </div>
        </div>

        {/* Backdrop vibe */}
        <div className="mb-4">
          <span
            className={`block text-[9.5px] font-extrabold tracking-[0.22em] uppercase mb-2 ${
              isLight ? "text-[#5d6684]" : "text-[#7d87ab]"
            }`}
          >
            Backdrop
          </span>
          <div className="flex gap-1.5 flex-wrap" role="group" aria-label="Backdrop">
            {(["neon", "sunset", "ocean", "mono"] as BackdropVibe[]).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={custom.vibe === v}
                onClick={() => {
                  onUpdate("vibe", v);
                  blip(640, 0.05, "square", 0.03);
                }}
                className={segBtnClass(custom.vibe === v)}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {/* Cabinet size */}
        <div className="mb-4">
          <span
            className={`block text-[9.5px] font-extrabold tracking-[0.22em] uppercase mb-2 ${
              isLight ? "text-[#5d6684]" : "text-[#7d87ab]"
            }`}
          >
            Cabinet size
          </span>
          <div className="flex gap-1.5 flex-wrap" role="group" aria-label="Cabinet size">
            {(["compact", "cozy", "large"] as CabinetSize[]).map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={custom.size === s}
                onClick={() => {
                  onUpdate("size", s);
                  blip(640, 0.05, "square", 0.03);
                }}
                className={segBtnClass(custom.size === s)}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Sort order */}
        <div className="mb-4">
          <label
            htmlFor="cpSort"
            className={`block text-[9.5px] font-extrabold tracking-[0.22em] uppercase mb-2 ${
              isLight ? "text-[#5d6684]" : "text-[#7d87ab]"
            }`}
          >
            Order
          </label>
          <select
            id="cpSort"
            value={custom.sort}
            onChange={(e) => onUpdate("sort", e.target.value as SortMode)}
            className={`w-full rounded-[10px] border px-3 py-2.5 text-xs font-bold cursor-pointer ${
              isLight
                ? "bg-[#f4f6fc] border-slate-900/16 text-[#12162a]"
                : "bg-white/5 border-white/16 text-[#eef1ff]"
            }`}
          >
            <option value="default" className={isLight ? "bg-white" : "bg-[#0b0e1a]"}>
              Cabinet order
            </option>
            <option value="az" className={isLight ? "bg-white" : "bg-[#0b0e1a]"}>
              Name (A&ndash;Z)
            </option>
            <option value="plays" className={isLight ? "bg-white" : "bg-[#0b0e1a]"}>
              Most played
            </option>
            <option value="best" className={isLight ? "bg-white" : "bg-[#0b0e1a]"}>
              Best score first
            </option>
          </select>
        </div>

        {/* Motion */}
        <div className="mb-4">
          <span
            className={`block text-[9.5px] font-extrabold tracking-[0.22em] uppercase mb-2 ${
              isLight ? "text-[#5d6684]" : "text-[#7d87ab]"
            }`}
          >
            Motion
          </span>
          <div className="flex gap-1.5 flex-wrap" role="group" aria-label="Motion">
            {(["full", "calm"] as MotionMode[]).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={custom.motion === m}
                onClick={() => {
                  onUpdate("motion", m);
                  blip(640, 0.05, "square", 0.03);
                }}
                className={segBtnClass(custom.motion === m)}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div
          className={`flex items-center gap-2.5 mt-5 pt-3.5 border-t ${
            isLight ? "border-slate-900/10" : "border-white/10"
          }`}
        >
          <button
            type="button"
            onClick={onReset}
            className={`text-[11px] font-bold tracking-[0.14em] uppercase rounded-full px-4 py-2.5 border cursor-pointer ${
              isLight
                ? "bg-[#f4f6fc] text-[#12162a] border-slate-900/15 hover:bg-slate-200"
                : "bg-white/5 text-[#eef1ff] border-white/15 hover:bg-white/12"
            }`}
          >
            Reset
          </button>
          <span className="flex-1" />
          <button
            type="button"
            onClick={() => {
              blip(300, 0.06, "triangle", 0.03);
              onClose();
            }}
            className={`text-[11px] font-bold tracking-[0.14em] uppercase rounded-full px-4 py-2.5 border cursor-pointer ${
              isLight
                ? "bg-[#12162a] text-white border-[#12162a] hover:bg-slate-800"
                : "bg-white text-[#0b0e1a] border-white hover:bg-white/90"
            }`}
          >
            Done
          </button>
        </div>

        <p
          className={`text-[10.5px] tracking-[0.06em] mt-3 mb-0 leading-relaxed ${
            isLight ? "text-[#5d6684]" : "text-[#7d87ab]"
          }`}
        >
          Cabinet art belongs to the games themselves &mdash; the theme, accent,
          backdrop and density are the lobby&rsquo;s.
        </p>
      </div>
    </div>
  );
};
