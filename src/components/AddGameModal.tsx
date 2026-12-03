import React, { useEffect, useRef, useState } from "react";
import { GameEntry, safeUrl } from "../data/games";
import { blip } from "../utils/audio";

const COLORS = [
  "#7ef0ff",
  "#ff2e6b",
  "#ffd24a",
  "#5ee08a",
  "#b28dff",
  "#ff9d3d",
  "#ff5cc8",
];

const CATEGORIES = [
  "Arcade",
  "Survival",
  "Puzzle",
  "Chill",
  "Sports",
  "Sandbox",
  "Strategy",
  "Fighting",
];

interface AddGameModalProps {
  open: boolean;
  isLight: boolean;
  onAdd: (game: GameEntry) => void;
  onClose: () => void;
}

export const AddGameModal: React.FC<AddGameModalProps> = ({
  open,
  isLight,
  onAdd,
  onClose,
}) => {
  const nameRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<"url" | "html">("url");
  const [name, setName] = useState("");
  const [genre, setGenre] = useState("Web game");
  const [cat, setCat] = useState("Arcade");
  const [color, setColor] = useState("#7ef0ff");
  const [blurb, setBlurb] = useState("");
  const [url, setUrl] = useState("");
  const [htmlCode, setHtmlCode] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    nameRef.current?.focus();
    blip(700, 0.06, "square", 0.035);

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

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!name.trim()) {
      setName(file.name.replace(/\.[^.]+$/, "").toUpperCase().slice(0, 32));
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setHtmlCode(reader.result);
        setError("");
      }
    };
    reader.readAsText(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim().toUpperCase().slice(0, 40);
    if (!cleanName) {
      setError("Enter a cabinet name.");
      return;
    }

    if (mode === "url") {
      const valid = safeUrl(url.trim());
      if (!valid) {
        setError("Enter a valid http:// or https:// URL.");
        return;
      }
      onAdd({
        name: cleanName,
        genre: genre.trim() || "External link",
        cat,
        color,
        blurb: blurb.trim() || "Custom web cabinet added to this lobby.",
        url: valid,
        isCustom: true,
        art: `<rect x="18" y="18" width="64" height="64" rx="14" fill="#0c1526" stroke="${color}" stroke-width="3"/><path d="M50 28l5.5 16.5L72 50l-16.5 5.5L50 72l-5.5-16.5L28 50l16.5-5.5z" fill="${color}"/>`,
      });
    } else {
      if (!htmlCode.trim()) {
        setError("Paste HTML code or upload an .html file.");
        return;
      }
      onAdd({
        name: cleanName,
        genre: genre.trim() || "HTML cartridge",
        cat,
        color,
        blurb: blurb.trim() || "Custom HTML cabinet running inside the lobby player.",
        customHtml: htmlCode,
        isCustom: true,
        art: `<rect x="16" y="20" width="68" height="60" rx="10" fill="#0d1324" stroke="${color}" stroke-width="3"/><path d="M36 42l-10 8 10 8M64 42l10 8-10 8M54 36l-8 28" stroke="${color}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
      });
    }

    setName("");
    setBlurb("");
    setUrl("");
    setHtmlCode("");
    setError("");
    onClose();
  };

  const inputClass = `w-full rounded-[10px] border px-3 py-2.5 text-[13px] font-medium outline-none ${
    isLight
      ? "bg-[#f4f6fc] border-slate-900/16 text-[#12162a] placeholder:text-[#7c86a4]"
      : "bg-white/5 border-white/16 text-[#eef1ff] placeholder:text-[#79819f] focus:border-[#7ef0ff]/60"
  }`;

  const labelClass = `block text-[10px] font-extrabold tracking-[0.2em] uppercase mb-1.5 ${
    isLight ? "text-[#5d6684]" : "text-[#7d87ab]"
  }`;

  return (
    <div
      className={`fixed inset-0 z-[136] flex items-center justify-center p-5 backdrop-blur-md ${
        isLight ? "bg-[#e8ebf6]/88" : "bg-[#04060c]/86"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="addGameTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <form
        onSubmit={handleSubmit}
        className={`w-full max-w-[540px] max-h-[90vh] overflow-auto rounded-[20px] p-6 border shadow-2xl ${
          isLight
            ? "bg-white border-slate-900/12 text-[#12162a]"
            : "bg-gradient-to-b from-[#0d1120] to-[#080b14] border-white/12 text-[#eef1ff]"
        }`}
      >
        <h2
          id="addGameTitle"
          style={{ fontFamily: "var(--font-display)" }}
          className="text-[22px] tracking-[0.12em] m-0 mb-1"
        >
          ADD CABINET
        </h2>
        <p
          className={`text-[11px] tracking-[0.16em] uppercase m-0 mb-4 ${
            isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
          }`}
        >
          Link any app URL or embed a standalone HTML game
        </p>

        <div className="flex gap-2 mb-4" role="group" aria-label="Cabinet source">
          <button
            type="button"
            onClick={() => setMode("url")}
            className={`flex-1 rounded-full py-2 text-xs font-bold uppercase tracking-[0.1em] border cursor-pointer ${
              mode === "url"
                ? isLight
                  ? "bg-[#12162a] text-white border-[#12162a]"
                  : "bg-white text-[#0b0e1a] border-white"
                : isLight
                ? "bg-[#f4f6fc] text-[#3c4460] border-slate-900/14"
                : "bg-white/5 text-[#c9d4f5] border-white/14"
            }`}
          >
            Web Link (URL)
          </button>
          <button
            type="button"
            onClick={() => setMode("html")}
            className={`flex-1 rounded-full py-2 text-xs font-bold uppercase tracking-[0.1em] border cursor-pointer ${
              mode === "html"
                ? isLight
                  ? "bg-[#12162a] text-white border-[#12162a]"
                  : "bg-white text-[#0b0e1a] border-white"
                : isLight
                ? "bg-[#f4f6fc] text-[#3c4460] border-slate-900/14"
                : "bg-white/5 text-[#c9d4f5] border-white/14"
            }`}
          >
            HTML Cartridge
          </button>
        </div>

        <div className="grid gap-3.5">
          <div>
            <label htmlFor="addName" className={labelClass}>
              Cabinet Name
            </label>
            <input
              ref={nameRef}
              id="addName"
              type="text"
              maxLength={40}
              placeholder="e.g. NEON DRIFT"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          </div>

          {mode === "url" ? (
            <div>
              <label htmlFor="addUrl" className={labelClass}>
                App or Game URL
              </label>
              <input
                id="addUrl"
                type="url"
                placeholder="https://..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className={inputClass}
              />
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="addHtml" className={`${labelClass} mb-0`}>
                  HTML Source
                </label>
                <label className="text-[11px] font-bold text-[var(--hot)] cursor-pointer hover:underline">
                  Upload .html file
                  <input
                    type="file"
                    accept=".html,.htm,text/html"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <textarea
                id="addHtml"
                rows={4}
                placeholder="<!doctype html>..."
                value={htmlCode}
                onChange={(e) => setHtmlCode(e.target.value)}
                className={`${inputClass} font-mono text-xs`}
              />
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="addCat" className={labelClass}>
                Category
              </label>
              <select
                id="addCat"
                value={cat}
                onChange={(e) => setCat(e.target.value)}
                className={inputClass}
              >
                {CATEGORIES.map((c) => (
                  <option
                    key={c}
                    value={c}
                    className={isLight ? "bg-white" : "bg-[#0b0e1a]"}
                  >
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="addGenre" className={labelClass}>
                Genre Label
              </label>
              <input
                id="addGenre"
                type="text"
                maxLength={24}
                placeholder="Arcade"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="addBlurb" className={labelClass}>
              Description
            </label>
            <input
              id="addBlurb"
              type="text"
              maxLength={140}
              placeholder="Short pitch for this cabinet..."
              value={blurb}
              onChange={(e) => setBlurb(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <span className={labelClass}>Cabinet Color</span>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Color ${c}`}
                  aria-pressed={color === c}
                  onClick={() => setColor(c)}
                  style={{ backgroundColor: c }}
                  className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                    color === c
                      ? isLight
                        ? "border-slate-900 scale-110"
                        : "border-white scale-110"
                      : "border-transparent"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

        {error && (
          <p className="mt-3 mb-0 text-xs font-semibold text-rose-400">
            {error}
          </p>
        )}

        <div
          className={`flex items-center justify-end gap-2.5 mt-5 pt-4 border-t ${
            isLight ? "border-slate-900/10" : "border-white/10"
          }`}
        >
          <button
            type="button"
            onClick={onClose}
            className={`text-[11px] font-bold tracking-[0.14em] uppercase rounded-full px-4 py-2.5 border cursor-pointer ${
              isLight
                ? "bg-[#f4f6fc] text-[#12162a] border-slate-900/15 hover:bg-slate-200"
                : "bg-white/5 text-[#eef1ff] border-white/15 hover:bg-white/12"
            }`}
          >
            Cancel
          </button>
          <button
            type="submit"
            style={{ backgroundColor: color }}
            className="text-[11px] font-bold tracking-[0.14em] uppercase rounded-full px-5 py-2.5 text-[#05101a] cursor-pointer"
          >
            Add to lobby
          </button>
        </div>
      </form>
    </div>
  );
};
