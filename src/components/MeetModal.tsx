import React, { useEffect, useRef, useState } from "react";
import { User } from "firebase/auth";
import { blip, chime } from "../utils/audio";
import { LobbyMeetCall } from "../utils/chat";
import {
  MeetSpaceInfo,
  createMeetSpace,
  endMeetActiveConference,
  getCurrentMeetUser,
  googleMeetSignIn,
  initMeetAuth,
  logoutMeetAuth,
  safeMeetHref,
} from "../utils/meet";

interface MeetModalProps {
  open: boolean;
  isLight: boolean;
  room: string;
  activeMeet: LobbyMeetCall | null;
  onShareMeet: (info: {
    spaceName: string;
    meetingUri: string;
    meetingCode: string;
  }) => void;
  onClearMeet: () => void;
  onPostToChat: (text: string) => void;
  onNotify: (msg: string) => void;
  onClose: () => void;
}

type PendingAction =
  | null
  | { kind: "create" }
  | { kind: "postChat"; uri: string }
  | { kind: "endCall"; meet: LobbyMeetCall };

export const MeetModal: React.FC<MeetModalProps> = ({
  open,
  isLight,
  room,
  activeMeet,
  onShareMeet,
  onClearMeet,
  onPostToChat,
  onNotify,
  onClose,
}) => {
  const closeRef = useRef<HTMLButtonElement | null>(null);
  const [user, setUser] = useState<User | null>(() => getCurrentMeetUser());
  const [needsAuth, setNeedsAuth] = useState<boolean>(true);
  const [signingIn, setSigningIn] = useState<boolean>(false);
  const [busy, setBusy] = useState<boolean>(false);
  const [accessType, setAccessType] = useState<"OPEN" | "TRUSTED">("OPEN");
  const [confirmAction, setConfirmAction] = useState<PendingAction>(null);
  const [error, setError] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [manualUri, setManualUri] = useState<string>("");

  useEffect(() => {
    const unsub = initMeetAuth(
      (authedUser) => {
        setUser(authedUser);
        setNeedsAuth(false);
      },
      (maybeUser) => {
        setUser(maybeUser);
        setNeedsAuth(true);
      }
    );
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!open) {
      setConfirmAction(null);
      setError("");
      setManualUri("");
      return;
    }
    closeRef.current?.focus();
    blip(700, 0.06, "square", 0.035);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (confirmAction) {
          setConfirmAction(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, confirmAction, onClose]);

  if (!open) return null;

  const handleSignIn = async () => {
    setSigningIn(true);
    setError("");
    try {
      const res = await googleMeetSignIn();
      setUser(res.user);
      setNeedsAuth(false);
      chime([520, 780]);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "Could not complete Google sign-in.";
      if (!/popup-closed-by-user|cancelled/i.test(msg)) {
        setError(msg);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await logoutMeetAuth();
    setUser(null);
    setNeedsAuth(true);
    setConfirmAction(null);
    blip(300, 0.07, "triangle", 0.03);
  };

  const executeConfirmedAction = async () => {
    if (!confirmAction) return;
    const action = confirmAction;
    setConfirmAction(null);
    setError("");

    if (action.kind === "create") {
      setBusy(true);
      try {
        const space: MeetSpaceInfo = await createMeetSpace(accessType);
        onShareMeet({
          spaceName: space.name,
          meetingUri: space.meetingUri,
          meetingCode: space.meetingCode,
        });
        chime([600, 900, 1200]);
        onNotify("Google Meet call created for this lobby room");
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to start Meet.";
        if (msg === "AUTH_REQUIRED") {
          setNeedsAuth(true);
          setError("Please sign in with Google again to create a Meet link.");
        } else {
          setError(msg);
        }
      } finally {
        setBusy(false);
      }
      return;
    }

    if (action.kind === "postChat") {
      onPostToChat(`Join our Google Meet call: ${action.uri}`);
      onNotify("Posted Google Meet link to Live chat");
      return;
    }

    if (action.kind === "endCall") {
      setBusy(true);
      try {
        if (!needsAuth && action.meet.spaceName) {
          await endMeetActiveConference(action.meet.spaceName);
        }
        onClearMeet();
        blip(300, 0.08, "triangle", 0.04);
        onNotify("Removed active Meet call from this lobby room");
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Failed to end Meet.";
        if (msg === "AUTH_REQUIRED") {
          onClearMeet();
          onNotify("Removed Meet call from lobby");
        } else {
          setError(msg);
        }
      } finally {
        setBusy(false);
      }
    }
  };

  const activeHref = safeMeetHref(activeMeet?.meetingUri);

  const handleShareManualLink = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const raw = manualUri.trim();
    if (!raw) return;
    const candidate = /^[a-z0-9]{3}-[a-z0-9]{4}-[a-z0-9]{3}$/i.test(raw)
      ? `https://meet.google.com/${raw.toLowerCase()}`
      : raw.startsWith("meet.google.com/")
      ? `https://${raw}`
      : raw;
    const verified = safeMeetHref(candidate);
    if (!verified) {
      setError("Enter a valid https://meet.google.com/ link or meeting code (e.g. abc-defg-hij).");
      return;
    }
    const code = new URL(verified).pathname.replace(/^\/+/, "").split("/")[0] || "";
    onShareMeet({
      spaceName: "",
      meetingUri: verified,
      meetingCode: code,
    });
    setManualUri("");
    chime([600, 900, 1200]);
    onNotify("Shared Google Meet link with this lobby room");
  };

  const handleCopy = (href: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(href).then(
        () => {
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1600);
        },
        () => onNotify(`Meet link: ${href}`)
      );
    } else {
      onNotify(`Meet link: ${href}`);
    }
  };

  return (
    <div
      className={`fixed inset-0 z-[138] flex items-center justify-center p-5 backdrop-blur-md ${
        isLight ? "bg-[#e8ebf6]/88" : "bg-[#04060c]/86"
      }`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="meetModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`w-full max-w-[520px] rounded-[20px] p-6 border shadow-2xl ${
          isLight
            ? "bg-white border-slate-900/12 text-[#12162a]"
            : "bg-gradient-to-b from-[#0d1120] to-[#080b14] border-white/12 text-[#eef1ff]"
        }`}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            <h2
              id="meetModalTitle"
              style={{ fontFamily: "var(--font-display)" }}
              className="text-[22px] tracking-[0.12em] m-0"
            >
              GOOGLE MEET
            </h2>
            <p
              className={`text-[11px] font-bold tracking-[0.18em] uppercase mt-1 mb-0 ${
                isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
              }`}
            >
              Room {room} &middot; voice &amp; video call link
            </p>
          </div>
          {user && !needsAuth && (
            <button
              type="button"
              onClick={handleSignOut}
              className={`text-[10.5px] font-bold tracking-[0.12em] uppercase rounded-full px-3 py-1.5 border cursor-pointer ${
                isLight
                  ? "bg-[#f4f6fc] text-[#3c4460] border-slate-900/14 hover:bg-slate-200"
                  : "bg-white/5 text-[#c9d4f5] border-white/14 hover:bg-white/12"
              }`}
            >
              Sign out
            </button>
          )}
        </div>

        {/* Active Room Call Card */}
        {activeHref && activeMeet && (
          <div
            className={`rounded-2xl p-4 border mb-5 ${
              isLight
                ? "bg-[#f4f6fc] border-slate-900/12"
                : "bg-white/[0.04] border-white/12"
            }`}
          >
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="text-[10.5px] font-extrabold tracking-[0.18em] uppercase text-[#5ee08a]">
                Active lobby call
              </span>
              {activeMeet.meetingCode && (
                <span
                  className={`text-xs font-mono font-bold ${
                    isLight ? "text-[#2c344d]" : "text-[#cdd5ec]"
                  }`}
                >
                  {activeMeet.meetingCode}
                </span>
              )}
            </div>
            <p
              className={`text-xs m-0 mb-3 ${
                isLight ? "text-[#4a5370]" : "text-[#a9b3d0]"
              }`}
            >
              Started by <strong className="font-bold">{activeMeet.hostName}</strong>. Clicking join opens Google Meet in a new browser tab.
            </p>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={activeHref}
                target="_blank"
                rel="noopener noreferrer"
                style={{ backgroundColor: "#5ee08a" }}
                className="text-[11px] font-extrabold tracking-[0.12em] uppercase rounded-full px-4 py-2 text-[#05101a] no-underline inline-flex items-center gap-1.5 transition-transform hover:-translate-y-0.5"
              >
                Join Google Meet &#8599;
              </a>

              <button
                type="button"
                onClick={() => handleCopy(activeHref)}
                className={`text-[11px] font-bold tracking-[0.12em] uppercase rounded-full px-3.5 py-2 border cursor-pointer ${
                  isLight
                    ? "bg-white text-[#12162a] border-slate-900/15 hover:bg-slate-100"
                    : "bg-white/6 text-[#eef1ff] border-white/15 hover:bg-white/12"
                }`}
              >
                {copied ? "Copied!" : "Copy link"}
              </button>

              <button
                type="button"
                onClick={() =>
                  setConfirmAction({ kind: "postChat", uri: activeHref })
                }
                className={`text-[11px] font-bold tracking-[0.12em] uppercase rounded-full px-3.5 py-2 border cursor-pointer ${
                  isLight
                    ? "bg-white text-[#12162a] border-slate-900/15 hover:bg-slate-100"
                    : "bg-white/6 text-[#eef1ff] border-white/15 hover:bg-white/12"
                }`}
              >
                Post in chat
              </button>

              <button
                type="button"
                onClick={() =>
                  setConfirmAction({ kind: "endCall", meet: activeMeet })
                }
                className="text-[11px] font-bold tracking-[0.12em] uppercase rounded-full px-3.5 py-2 border border-rose-500/35 text-rose-400 hover:bg-rose-500/15 cursor-pointer"
              >
                End call
              </button>
            </div>
          </div>
        )}

        {/* Confirmation Dialog for Mutating Google Meet / Chat Actions */}
        {confirmAction ? (
          <div
            className={`rounded-2xl p-4 border mb-4 ${
              isLight
                ? "bg-amber-50 border-amber-300 text-[#12162a]"
                : "bg-[#14182b] border-[#7ef0ff]/35 text-[#eef1ff]"
            }`}
          >
            <p className="text-[13px] font-semibold leading-relaxed m-0 mb-3">
              {confirmAction.kind === "create"
                ? `Create a new Google Meet room using ${user?.email || "your Google account"} and share the join link with everyone in Room ${room}?`
                : confirmAction.kind === "postChat"
                ? `Post the Google Meet link (${confirmAction.uri}) to Live chat for everyone in Room ${room}?`
                : "End the active Google Meet call and remove its join link from this lobby room?"}
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmAction(null)}
                className={`text-[11px] font-bold tracking-[0.12em] uppercase rounded-full px-4 py-2 border cursor-pointer ${
                  isLight
                    ? "bg-white text-[#12162a] border-slate-900/15"
                    : "bg-white/6 text-[#eef1ff] border-white/15"
                }`}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={executeConfirmedAction}
                style={{ backgroundColor: "var(--hot)" }}
                className="text-[11px] font-bold tracking-[0.12em] uppercase rounded-full px-4 py-2 text-white cursor-pointer disabled:opacity-50"
              >
                {busy ? "Working..." : "Confirm"}
              </button>
            </div>
          </div>
        ) : needsAuth ? (
          <div
            className={`rounded-2xl p-4 border mb-4 ${
              isLight
                ? "bg-[#f4f6fc] border-slate-900/12"
                : "bg-white/[0.03] border-white/12"
            }`}
          >
            <p
              className={`text-[13px] leading-relaxed m-0 mb-3.5 ${
                isLight ? "text-[#3c4460]" : "text-[#b9c2df]"
              }`}
            >
              Sign in with Google to create a new Google Meet link right inside the lobby for your room.
            </p>

            <button
              type="button"
              disabled={signingIn}
              onClick={handleSignIn}
              className="inline-flex items-center gap-3 rounded-full px-5 py-2.5 bg-white text-[#1f1f1f] border border-[#747775]/40 font-semibold text-sm shadow-sm cursor-pointer hover:bg-[#f8fafd] transition-colors disabled:opacity-60"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 48 48"
                aria-hidden="true"
              >
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
              </svg>
              <span>{signingIn ? "Signing in..." : "Sign in with Google"}</span>
            </button>
            <p
              className={`text-[11px] leading-relaxed m-0 mt-3 ${
                isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
              }`}
            >
              If Google shows an unverified app notice, choose{" "}
              <strong className="font-semibold">Advanced &rarr; Go to app</strong>{" "}
              to continue, or paste a Meet link below.
            </p>
          </div>
        ) : (
          <div
            className={`rounded-2xl p-4 border mb-4 ${
              isLight
                ? "bg-[#f4f6fc] border-slate-900/12"
                : "bg-white/[0.03] border-white/12"
            }`}
          >
            <div
              className={`text-[11px] font-bold tracking-[0.14em] uppercase mb-2 ${
                isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
              }`}
            >
              Signed in as {user?.email || user?.displayName || "Google User"}
            </div>

            <div className="flex items-center justify-between gap-3 flex-wrap mt-3">
              <div className="flex items-center gap-2">
                <label
                  htmlFor="meetAccessSel"
                  className={`text-[11px] font-bold uppercase tracking-[0.12em] ${
                    isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
                  }`}
                >
                  Access
                </label>
                <select
                  id="meetAccessSel"
                  value={accessType}
                  onChange={(e) =>
                    setAccessType(e.target.value as "OPEN" | "TRUSTED")
                  }
                  className={`rounded-full px-3 py-1.5 text-xs font-bold border outline-none cursor-pointer ${
                    isLight
                      ? "bg-white text-[#12162a] border-slate-900/15"
                      : "bg-white/6 text-[#eef1ff] border-white/15"
                  }`}
                >
                  <option
                    value="OPEN"
                    className={isLight ? "bg-white" : "bg-[#0b0e1a]"}
                  >
                    Open (anyone with link)
                  </option>
                  <option
                    value="TRUSTED"
                    className={isLight ? "bg-white" : "bg-[#0b0e1a]"}
                  >
                    Trusted (require knock)
                  </option>
                </select>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirmAction({ kind: "create" })}
                style={{ backgroundColor: "var(--hot)" }}
                className="text-[11px] font-bold tracking-[0.14em] uppercase rounded-full px-4 py-2.5 text-white cursor-pointer transition-transform hover:-translate-y-0.5 disabled:opacity-50"
              >
                {busy
                  ? "Creating..."
                  : activeMeet
                  ? "New Meet call"
                  : "Start Google Meet"}
              </button>
            </div>
          </div>
        )}

        {!confirmAction && (
          <form
            onSubmit={handleShareManualLink}
            className={`rounded-2xl p-3.5 border mb-4 ${
              isLight
                ? "bg-[#f4f6fc] border-slate-900/12"
                : "bg-white/[0.025] border-white/10"
            }`}
          >
            <label
              htmlFor="manualMeetInput"
              className={`block text-[10.5px] font-bold tracking-[0.14em] uppercase mb-2 ${
                isLight ? "text-[#5d6684]" : "text-[#8b93b5]"
              }`}
            >
              Or paste an existing Google Meet link / code
            </label>
            <div className="flex items-center gap-2">
              <input
                id="manualMeetInput"
                type="text"
                value={manualUri}
                onChange={(e) => setManualUri(e.target.value)}
                placeholder="https://meet.google.com/abc-defg-hij"
                className={`flex-1 min-w-0 rounded-full border px-3.5 py-2 text-xs font-medium outline-none ${
                  isLight
                    ? "bg-white text-[#12162a] border-slate-900/15 placeholder:text-[#7c86a4]"
                    : "bg-black/35 text-[#eef1ff] border-white/15 placeholder:text-[#79819f]"
                }`}
              />
              <button
                type="submit"
                disabled={!manualUri.trim()}
                className={`text-[11px] font-bold tracking-[0.12em] uppercase rounded-full px-4 py-2 border cursor-pointer shrink-0 disabled:opacity-40 disabled:pointer-events-none ${
                  isLight
                    ? "bg-white text-[#12162a] border-slate-900/15 hover:bg-slate-100"
                    : "bg-white/8 text-[#eef1ff] border-white/16 hover:bg-white/14"
                }`}
              >
                Share link
              </button>
            </div>
          </form>
        )}

        {error && (
          <p className="text-xs font-semibold text-rose-400 m-0 mb-4">
            {error}
          </p>
        )}

        <div
          className={`flex items-center justify-end pt-3 border-t ${
            isLight ? "border-slate-900/10" : "border-white/10"
          }`}
        >
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className={`text-[11px] font-bold tracking-[0.14em] uppercase rounded-full px-4 py-2.5 border cursor-pointer ${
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
