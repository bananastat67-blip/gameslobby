import React, { useEffect, useRef, useState } from "react";
import { GAMES, GameEntry, bestKey, externalLinkOf } from "../data/games";
import { blip } from "../utils/audio";
import {
  CHAT_COLORS,
  ChatMessage,
  ChatProfile,
  ChatUser,
  LobbyMeetCall,
} from "../utils/chat";
import { safeMeetHref } from "../utils/meet";

interface LiveChatDrawerProps {
  open: boolean;
  isLight: boolean;
  room: string;
  deviceId: string;
  profile: ChatProfile;
  messages: ChatMessage[];
  users: ChatUser[];
  games?: GameEntry[];
  currentGame?: GameEntry | null;
  activeMeet?: LobbyMeetCall | null;
  onOpenMeet?: () => void;
  onLaunchGame?: (game: GameEntry) => void;
  onSendMessage: (text: string) => boolean;
  onUpdateProfile: (patch: Partial<ChatProfile>) => void;
  onClose: () => void;
}

function fmtTime(ts: number): string {
  try {
    return new Date(ts).toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export const LiveChatDrawer: React.FC<LiveChatDrawerProps> = ({
  open,
  isLight,
  room,
  deviceId,
  profile,
  messages,
  users,
  games = GAMES,
  currentGame = null,
  activeMeet = null,
  onOpenMeet,
  onLaunchGame,
  onSendMessage,
  onUpdateProfile,
  onClose,
}) => {
  const [draft, setDraft] = useState("");
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.name);
  const [showRoomBar, setShowRoomBar] = useState(false);
  const [roomDraft, setRoomDraft] = useState(room);
  const [copiedRoom, setCopiedRoom] = useState(false);
  const [showInviteBar, setShowInviteBar] = useState(false);
  const [inviteKey, setInviteKey] = useState<string>(() =>
    bestKey(currentGame || games[0])
  );

  const inputRef = useRef<HTMLInputElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setNameDraft(profile.name);
  }, [profile.name]);

  useEffect(() => {
    setRoomDraft(room);
  }, [room]);

  useEffect(() => {
    if (currentGame) {
      setInviteKey(bestKey(currentGame));
    }
  }, [currentGame]);

  useEffect(() => {
    if (!open) {
      setShowRoomBar(false);
      setShowInviteBar(false);
      return;
    }
    blip(700, 0.05, "square", 0.03);
    const t = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 40);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        if (editingName) {
          setEditingName(false);
          setNameDraft(profile.name);
        } else {
          blip(300, 0.06, "triangle", 0.03);
          onClose();
        }
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open, editingName, profile.name, onClose]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const el = listRef.current;
    el.scrollTop = el.scrollHeight;
  }, [open, messages.length]);

  if (!open) return null;

  const commitName = () => {
    const cleaned = nameDraft.trim();
    if (cleaned) {
      onUpdateProfile({ name: cleaned });
    } else {
      setNameDraft(profile.name);
    }
    setEditingName(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim()) return;
    if (onSendMessage(draft)) {
      setDraft("");
    }
  };

  return (
    <div
      className={`fixed inset-0 z-[140] flex justify-end backdrop-blur-sm ${
        isLight ? "bg-[#12162a]/25" : "bg-[#02040a]/65"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="lobbyChatHeading"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          blip(300, 0.06, "triangle", 0.03);
          onClose();
        }
      }}
    >
      <aside
        className={`w-full max-w-[420px] h-full flex flex-col border-l shadow-2xl ${
          isLight
            ? "bg-[#f7f8fd] border-slate-900/14 text-[#12162a]"
            : "bg-gradient-to-b from-[#0d1120] to-[#070912] border-white/12 text-[#eef1ff]"
        }`}
      >
        {/* Top Header */}
        <div
          className={`px-5 py-4 border-b flex items-center justify-between gap-3 ${
            isLight ? "bg-white border-slate-900/10" : "bg-[#0a0d1a] border-white/10"
          }`}
        >
          <div>
            <h2
              id="lobbyChatHeading"
              style={{ fontFamily: "var(--font-display)" }}
              className="text-[18px] tracking-[0.12em] m-0 leading-tight"
            >
              LOBBY CHAT
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span
                className={`text-[10.5px] font-bold tracking-[0.16em] uppercase ${
                  isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
                }`}
              >
                Room {room} &middot; {users.length} in room
              </span>
              <button
                type="button"
                onClick={() => setShowRoomBar((v) => !v)}
                className="text-[10px] font-extrabold tracking-[0.12em] uppercase text-[var(--hot)] hover:underline cursor-pointer bg-transparent border-0 p-0"
              >
                {showRoomBar ? "Hide" : "Switch"}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onOpenMeet && (
              <button
                type="button"
                onClick={onOpenMeet}
                className={`text-[10.5px] font-bold tracking-[0.12em] uppercase rounded-full px-3 py-1.5 border cursor-pointer transition-colors ${
                  isLight
                    ? "bg-[#f4f6fc] border-slate-900/15 text-[#12162a] hover:bg-slate-200"
                    : "bg-white/5 border-white/15 text-[#eef1ff] hover:bg-white/12"
                }`}
              >
                {activeMeet ? "Meet live" : "Google Meet"}
              </button>
            )}

            <button
              type="button"
              aria-label="Close live chat"
              onClick={() => {
                blip(300, 0.06, "triangle", 0.03);
                onClose();
              }}
              className={`w-8 h-8 rounded-full border grid place-items-center text-base font-bold cursor-pointer transition-colors ${
                isLight
                  ? "bg-[#f4f6fc] border-slate-900/15 text-[#12162a] hover:bg-slate-200"
                  : "bg-white/5 border-white/15 text-[#eef1ff] hover:bg-white/12"
              }`}
            >
              &times;
            </button>
          </div>
        </div>

        {/* Inline Room Switcher */}
        {showRoomBar && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const clean = roomDraft
                .trim()
                .toLowerCase()
                .replace(/[^a-z0-9_-]/g, "")
                .slice(0, 40);
              const nextRoom = clean || "main";
              const url = new URL(window.location.href);
              if (nextRoom === "main") url.searchParams.delete("room");
              else url.searchParams.set("room", nextRoom);
              window.location.assign(url.toString());
            }}
            className={`px-5 py-3 border-b flex flex-col gap-2 ${
              isLight
                ? "bg-slate-50 border-slate-900/10"
                : "bg-white/[0.03] border-white/10"
            }`}
          >
            <div className="flex items-center gap-2">
              <input
                type="text"
                maxLength={40}
                value={roomDraft}
                onChange={(e) => setRoomDraft(e.target.value)}
                placeholder="Room code (e.g. squad)"
                aria-label="Room code"
                className={`flex-1 min-w-0 rounded-full border px-3 py-1.5 text-xs font-bold outline-none ${
                  isLight
                    ? "bg-white border-slate-900/15 text-[#12162a]"
                    : "bg-black/40 border-white/16 text-white"
                }`}
              />
              <button
                type="submit"
                style={{ backgroundColor: "var(--hot)" }}
                className="text-[10.5px] font-bold tracking-[0.12em] uppercase rounded-full px-3.5 py-1.5 text-white cursor-pointer shrink-0"
              >
                Join
              </button>
            </div>
            <div className="flex items-center justify-between gap-2 text-[10.5px]">
              <button
                type="button"
                onClick={() =>
                  setRoomDraft(`arc-${Math.random().toString(36).slice(2, 6)}`)
                }
                className="font-bold uppercase tracking-[0.12em] text-[var(--hot)] hover:underline cursor-pointer bg-transparent border-0 p-0"
              >
                Random code
              </button>
              <button
                type="button"
                onClick={() => {
                  const url = new URL(window.location.href);
                  if (room === "main") url.searchParams.delete("room");
                  else url.searchParams.set("room", room);
                  navigator.clipboard?.writeText(url.toString()).then(() => {
                    setCopiedRoom(true);
                    window.setTimeout(() => setCopiedRoom(false), 1600);
                  });
                }}
                className={`font-bold uppercase tracking-[0.12em] hover:underline cursor-pointer bg-transparent border-0 p-0 ${
                  isLight ? "text-[#3c4460]" : "text-[#c9d4f5]"
                }`}
              >
                {copiedRoom ? "Copied invite!" : "Copy room link"}
              </button>
            </div>
          </form>
        )}

        {/* Active Room Google Meet Banner */}
        {activeMeet && safeMeetHref(activeMeet.meetingUri) && (
          <div
            className={`px-5 py-2.5 border-b flex items-center justify-between gap-2 ${
              isLight
                ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                : "bg-emerald-500/10 border-emerald-400/20 text-emerald-100"
            }`}
          >
            <span className="text-xs font-semibold truncate">
              Meet call by <strong>{activeMeet.hostName}</strong>
            </span>
            <a
              href={safeMeetHref(activeMeet.meetingUri) || "#"}
              target="_blank"
              rel="noopener noreferrer"
              style={{ backgroundColor: "#5ee08a" }}
              className="text-[10.5px] font-extrabold tracking-[0.12em] uppercase rounded-full px-3 py-1 text-[#05101a] no-underline shrink-0"
            >
              Join &#8599;
            </a>
          </div>
        )}

        {/* Player Handle + Color Picker */}
        <div
          className={`px-5 py-3 border-b flex flex-col gap-2.5 ${
            isLight
              ? "bg-white/70 border-slate-900/10"
              : "bg-white/[0.025] border-white/10"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: profile.color }}
              />
              {editingName ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    commitName();
                  }}
                  className="flex items-center gap-1.5 flex-1 min-w-0"
                >
                  <input
                    ref={nameInputRef}
                    type="text"
                    maxLength={24}
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    onBlur={commitName}
                    aria-label="Your chat handle"
                    className={`flex-1 min-w-0 rounded-md border px-2 py-1 text-xs font-bold outline-none ${
                      isLight
                        ? "bg-white border-slate-900/20 text-[#12162a]"
                        : "bg-black/40 border-white/25 text-white"
                    }`}
                  />
                </form>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setEditingName(true);
                    window.setTimeout(() => nameInputRef.current?.select(), 20);
                  }}
                  title="Change your arcade handle"
                  className="text-left text-xs font-extrabold tracking-[0.06em] truncate cursor-pointer hover:underline bg-transparent border-0 p-0 text-inherit"
                >
                  {profile.name}
                  <span
                    className={`ml-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] ${
                      isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
                    }`}
                  >
                    (edit)
                  </span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {CHAT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Handle color ${c}`}
                  aria-pressed={profile.color === c}
                  onClick={() => onUpdateProfile({ color: c })}
                  style={{ backgroundColor: c }}
                  className={`w-4 h-4 rounded-full border cursor-pointer transition-transform ${
                    profile.color === c
                      ? isLight
                        ? "border-slate-900 scale-115"
                        : "border-white scale-115"
                      : "border-transparent opacity-70 hover:opacity-100"
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Active Players in Room */}
          {users.length > 0 && (
            <div className="flex items-center gap-1.5 flex-wrap">
              {users.map((u) => {
                const isMe = u.senderId === deviceId;
                return (
                  <span
                    key={u.senderId}
                    className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                      isLight
                        ? "bg-white border-slate-900/10 text-[#2c344d]"
                        : "bg-white/5 border-white/10 text-[#cdd5ec]"
                    }`}
                  >
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: u.color }}
                    />
                    <span className="truncate max-w-[110px]">
                      {u.name}
                      {isMe ? " (you)" : ""}
                    </span>
                    {u.playingGame && (
                      <span
                        className={`text-[10px] uppercase tracking-[0.06em] truncate max-w-[110px] ${
                          isLight ? "text-[#5d6684]" : "text-[#7ef0ff]"
                        }`}
                      >
                        &middot; {u.playingGame}
                      </span>
                    )}
                  </span>
                );
              })}
            </div>
          )}
        </div>

        {/* Message Feed */}
        <div
          ref={listRef}
          className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-3"
        >
          {messages.length === 0 ? (
            <div
              className={`my-auto text-center px-4 py-8 rounded-2xl border border-dashed ${
                isLight
                  ? "border-slate-900/16 text-[#5d6684]"
                  : "border-white/14 text-[#8b93b5]"
              }`}
            >
              <p
                style={{ fontFamily: "var(--font-display)" }}
                className={`text-sm tracking-[0.12em] m-0 mb-1.5 ${
                  isLight ? "text-[#12162a]" : "text-white"
                }`}
              >
                ROOM IS QUIET
              </p>
              <p className="text-xs leading-relaxed m-0">
                Say hi, challenge someone to beat your high score, or call out a cabinet to play.
              </p>
            </div>
          ) : (
            messages.map((m, idx) => {
              const isMe = m.senderId === deviceId;
              const prev = idx > 0 ? messages[idx - 1] : null;
              const grouped =
                !!prev &&
                prev.senderId === m.senderId &&
                m.createdAt - prev.createdAt < 120000;

              return (
                <div
                  key={m.id}
                  className={`flex flex-col ${
                    isMe ? "items-end" : "items-start"
                  } ${grouped ? "-mt-1.5" : ""}`}
                >
                  {!grouped && (
                    <div className="flex items-baseline gap-2 mb-1 px-1">
                      <span
                        className="text-[11px] font-extrabold tracking-[0.04em]"
                        style={{
                          color: isLight ? "#12162a" : m.senderColor,
                        }}
                      >
                        {m.senderName}
                      </span>
                      {m.playingGame && (
                        <span
                          className={`text-[9.5px] font-bold uppercase tracking-[0.1em] ${
                            isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
                          }`}
                        >
                          in {m.playingGame}
                        </span>
                      )}
                      <span
                        className={`text-[10px] tabular-nums ${
                          isLight ? "text-[#7c86a4]" : "text-[#697294]"
                        }`}
                      >
                        {fmtTime(m.createdAt)}
                      </span>
                    </div>
                  )}

                  <div
                    style={
                      isMe
                        ? {
                            background:
                              "linear-gradient(135deg, var(--hot), color-mix(in srgb, var(--hot) 78%, #7b2cbf))",
                          }
                        : undefined
                    }
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-[13px] leading-relaxed whitespace-pre-wrap break-words ${
                      isMe
                        ? "text-white rounded-br-sm shadow-sm"
                        : isLight
                        ? "bg-white border border-slate-900/12 text-[#12162a] rounded-bl-sm shadow-xs"
                        : "bg-white/8 border border-white/10 text-[#eef1ff] rounded-bl-sm"
                    } ${m.pending ? "opacity-75" : ""}`}
                  >
                    {m.text
                      .split(/(https:\/\/meet\.google\.com\/[a-zA-Z0-9_-]+|\[play:[^\]]+\])/g)
                      .map((part, i) => {
                        const meetHref = safeMeetHref(part);
                        if (meetHref) {
                          return (
                            <a
                              key={i}
                              href={meetHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="underline font-bold break-all text-inherit"
                            >
                              {part}
                            </a>
                          );
                        }
                        const playMatch = /^\[play:([^\]]+)\]$/.exec(part);
                        if (playMatch) {
                          const targetName = playMatch[1].trim();
                          const targetGame = games.find(
                            (g) => g.name.toUpperCase() === targetName.toUpperCase()
                          );
                          if (targetGame) {
                            const extHref = externalLinkOf(targetGame);
                            const chipClass = `mt-1.5 w-full inline-flex items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-[11px] font-extrabold tracking-[0.1em] uppercase no-underline border cursor-pointer transition-transform hover:-translate-y-0.5 ${
                              isMe
                                ? "bg-black/25 text-white border-white/25"
                                : isLight
                                ? "bg-[#f4f6fc] text-[#12162a] border-slate-900/15"
                                : "bg-black/35 text-white border-white/20"
                            }`;
                            return extHref ? (
                              <a
                                key={i}
                                href={extHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={chipClass}
                              >
                                <span>Play {targetGame.name}</span>
                                <span aria-hidden="true">&#8599;</span>
                              </a>
                            ) : (
                              <button
                                key={i}
                                type="button"
                                onClick={() => onLaunchGame?.(targetGame)}
                                className={chipClass}
                              >
                                <span>Play {targetGame.name}</span>
                                <span aria-hidden="true">&#9656;</span>
                              </button>
                            );
                          }
                        }
                        return <React.Fragment key={i}>{part}</React.Fragment>;
                      })}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Optional Game Invite Picker Bar */}
        {showInviteBar && (
          <div
            className={`px-4 py-2.5 border-t flex items-center gap-2 ${
              isLight
                ? "bg-slate-50 border-slate-900/10"
                : "bg-white/[0.03] border-white/10"
            }`}
          >
            <select
              aria-label="Pick cabinet to invite"
              value={inviteKey}
              onChange={(e) => setInviteKey(e.target.value)}
              className={`flex-1 min-w-0 rounded-full border px-3 py-1.5 text-xs font-bold outline-none cursor-pointer ${
                isLight
                  ? "bg-white border-slate-900/15 text-[#12162a]"
                  : "bg-black/40 border-white/16 text-white"
              }`}
            >
              {games.map((g) => (
                <option
                  key={bestKey(g)}
                  value={bestKey(g)}
                  className={isLight ? "bg-white" : "bg-[#0b0e1a]"}
                >
                  {g.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => {
                const target = games.find((g) => bestKey(g) === inviteKey);
                if (!target) return;
                onSendMessage(`Let's play! [play:${target.name}]`);
                setShowInviteBar(false);
              }}
              style={{ backgroundColor: "var(--hot)" }}
              className="text-[10.5px] font-bold tracking-[0.12em] uppercase rounded-full px-3.5 py-1.5 text-white cursor-pointer shrink-0"
            >
              Send invite
            </button>
          </div>
        )}

        {/* Message Input Bar */}
        <form
          onSubmit={handleSubmit}
          className={`p-4 border-t flex items-center gap-2 ${
            isLight
              ? "bg-white border-slate-900/10"
              : "bg-[#0a0d1a] border-white/10"
          }`}
        >
          <button
            type="button"
            title="Invite room to play a cabinet"
            aria-label="Invite room to play a cabinet"
            aria-pressed={showInviteBar}
            onClick={() => setShowInviteBar((v) => !v)}
            className={`text-[11px] font-bold tracking-[0.1em] uppercase rounded-full px-3 py-2.5 border cursor-pointer transition-colors shrink-0 ${
              showInviteBar
                ? "border-[var(--hot)] text-[var(--hot)] bg-[var(--hot)]/10"
                : isLight
                ? "bg-[#f4f6fc] border-slate-900/15 text-[#3c4460] hover:bg-slate-200"
                : "bg-white/6 border-white/14 text-[#c9d4f5] hover:bg-white/12"
            }`}
          >
            Invite
          </button>
          <input
            ref={inputRef}
            type="text"
            maxLength={500}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Message the lobby..."
            aria-label="Message the lobby"
            className={`flex-1 min-w-0 rounded-full border px-4 py-2.5 text-[13px] font-medium outline-none ${
              isLight
                ? "bg-[#f4f6fc] border-slate-900/15 text-[#12162a] placeholder:text-[#7c86a4] focus:border-[var(--hot)]"
                : "bg-white/6 border-white/14 text-[#eef1ff] placeholder:text-[#79819f] focus:border-[var(--hot)]"
            }`}
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            style={{ backgroundColor: "var(--hot)" }}
            className="text-[11px] font-bold tracking-[0.14em] uppercase rounded-full px-4 py-2.5 text-white cursor-pointer transition-transform hover:-translate-y-0.5 disabled:opacity-40 disabled:pointer-events-none shrink-0"
          >
            Send
          </button>
        </form>
      </aside>
    </div>
  );
};
