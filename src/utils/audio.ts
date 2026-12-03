export type SoundPack = "8bit" | "soft" | "synth";

const SOUND_KEY = "lobby_sound_v1";
const SOUND_PACK_KEY = "lobby_sound_pack_v1";

let audioCtx: AudioContext | null = null;
let soundEnabled = (() => {
  try {
    const raw = localStorage.getItem(SOUND_KEY);
    return raw ? JSON.parse(raw) !== false : true;
  } catch {
    return true;
  }
})();

let currentSoundPack: SoundPack = (() => {
  try {
    const raw = localStorage.getItem(SOUND_PACK_KEY);
    if (raw === "soft" || raw === "synth" || raw === "8bit") return raw;
    return "8bit";
  } catch {
    return "8bit";
  }
})();

export function isSoundOn(): boolean {
  return soundEnabled;
}

export function setSoundOn(next: boolean): void {
  soundEnabled = next;
  try {
    localStorage.setItem(SOUND_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}

export function getSoundPack(): SoundPack {
  return currentSoundPack;
}

export function setSoundPack(pack: SoundPack): void {
  currentSoundPack = pack;
  try {
    localStorage.setItem(SOUND_PACK_KEY, pack);
  } catch {
    // ignore
  }
}

export function unlockAudio(): AudioContext | null {
  if (!audioCtx && typeof window !== "undefined") {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (Ctor) {
      try {
        audioCtx = new Ctor();
      } catch {
        audioCtx = null;
      }
    }
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function mapOscType(requested: OscillatorType): {
  type: OscillatorType;
  volScale: number;
  freqScale: number;
} {
  if (currentSoundPack === "soft") {
    return {
      type: requested === "square" ? "sine" : "triangle",
      volScale: 0.75,
      freqScale: 1,
    };
  }
  if (currentSoundPack === "synth") {
    return {
      type: requested === "square" ? "sawtooth" : "triangle",
      volScale: 0.8,
      freqScale: 0.92,
    };
  }
  return { type: requested, volScale: 1, freqScale: 1 };
}

export function blip(
  freq: number,
  dur = 0.12,
  type: OscillatorType = "square",
  vol = 0.05
): void {
  if (!soundEnabled) return;
  const ctx = unlockAudio();
  if (!ctx) return;
  try {
    const mapped = mapOscType(type);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = mapped.type;
    osc.frequency.value = freq * mapped.freqScale;
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(
      vol * mapped.volScale,
      ctx.currentTime + 0.01
    );
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur + 0.02);
  } catch {
    // ignore audio errors
  }
}

export function chime(notes: number[] = [440, 660, 880]): void {
  notes.forEach((f, idx) => {
    window.setTimeout(() => {
      blip(f, 0.16, "triangle", 0.06);
    }, idx * 70);
  });
}

export function fanfare(): void {
  const seq = [523.25, 659.25, 783.99, 1046.5];
  seq.forEach((f, idx) => {
    window.setTimeout(() => {
      blip(f, idx === seq.length - 1 ? 0.34 : 0.14, "triangle", 0.065);
    }, idx * 85);
  });
}
