import { GameEntry, bestKey } from "../data/games";
import { SyncDoc } from "./sync";

export const PLAYTIME_KEY = "lobby_playtime_v1";
export const NOTES_KEY = "lobby_notes_v1";
export const QUEUE_KEY = "lobby_queue_v1";
export const SOCIAL_FLAGS_KEY = "lobby_social_flags_v1";

export interface SocialMilestoneFlags {
  sentChat: boolean;
  joinedChallenge: boolean;
  votedPoll: boolean;
  usedRoulette: boolean;
  sharedMeet: boolean;
}

export const DEFAULT_SOCIAL_FLAGS: SocialMilestoneFlags = {
  sentChat: false,
  joinedChallenge: false,
  votedPoll: false,
  usedRoulette: false,
  sharedMeet: false,
};

export interface AchievementDef {
  id: string;
  title: string;
  desc: string;
  xp: number;
  check: (ctx: AchievementContext) => boolean;
}

export interface AchievementContext {
  totalPlays: number;
  uniqueCabinetsPlayed: number;
  totalMinutesPlayed: number;
  recordCount: number;
  favoritesCount: number;
  notesCount: number;
  queueCount: number;
  flags: SocialMilestoneFlags;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: "first_quarter",
    title: "First Quarter",
    desc: "Launch your first arcade cabinet.",
    xp: 50,
    check: (c) => c.totalPlays >= 1,
  },
  {
    id: "cabinet_hopper",
    title: "Cabinet Hopper",
    desc: "Try 5 different cabinets in the lobby.",
    xp: 120,
    check: (c) => c.uniqueCabinetsPlayed >= 5,
  },
  {
    id: "regular_patron",
    title: "Arcade Regular",
    desc: "Reach 15 total cabinet plays in this room.",
    xp: 180,
    check: (c) => c.totalPlays >= 15,
  },
  {
    id: "trophy_hunter",
    title: "Record Breaker",
    desc: "Set a room high score on 3 different cabinets.",
    xp: 200,
    check: (c) => c.recordCount >= 3,
  },
  {
    id: "curator",
    title: "Personal Curator",
    desc: "Pin at least 3 favorites to your shelf.",
    xp: 80,
    check: (c) => c.favoritesCount >= 3,
  },
  {
    id: "marathon",
    title: "Pocket Full of Quarters",
    desc: "Play for at least 10 minutes across the arcade.",
    xp: 220,
    check: (c) => c.totalMinutesPlayed >= 10,
  },
  {
    id: "strategist",
    title: "Cabinet Strategist",
    desc: "Save personal strategy notes on any game.",
    xp: 75,
    check: (c) => c.notesCount >= 1,
  },
  {
    id: "wheel_spinner",
    title: "Lucky Spin",
    desc: "Spin the Arcade Roulette wheel.",
    xp: 75,
    check: (c) => c.flags.usedRoulette,
  },
  {
    id: "room_voice",
    title: "Lobby Regular",
    desc: "Send a message in Live Chat.",
    xp: 80,
    check: (c) => c.flags.sentChat,
  },
  {
    id: "duelist",
    title: "Challenger",
    desc: "Start or join a timed Room Challenge.",
    xp: 150,
    check: (c) => c.flags.joinedChallenge,
  },
];

export function formatDurationShort(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const secs = s % 60;
  if (hrs > 0) return `${hrs}h ${mins}m`;
  if (mins > 0) return `${mins}m ${secs}s`;
  return `${secs}s`;
}

export function formatStopwatch(totalSec: number): string {
  const s = Math.max(0, Math.floor(totalSec));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function computePassportSummary(params: {
  games: GameEntry[];
  syncDoc: SyncDoc;
  playtimeByGame: Record<string, number>;
  favoritesCount: number;
  notesByGame: Record<string, string>;
  queueCount: number;
  flags: SocialMilestoneFlags;
}) {
  const {
    games,
    syncDoc,
    playtimeByGame,
    favoritesCount,
    notesByGame,
    queueCount,
    flags,
  } = params;

  let totalPlays = 0;
  let uniqueCabinetsPlayed = 0;
  const genrePlays: Record<string, number> = {};

  for (const g of games) {
    const k = bestKey(g);
    const row = syncDoc.plays[k];
    const plays = row
      ? Object.values(row).reduce((sum, v) => sum + (Number(v) || 0), 0)
      : 0;
    if (plays > 0) {
      totalPlays += plays;
      uniqueCabinetsPlayed += 1;
      genrePlays[g.cat] = (genrePlays[g.cat] || 0) + plays;
    }
  }

  const totalSecondsPlayed = Object.values(playtimeByGame).reduce(
    (sum, s) => sum + (Number(s) || 0),
    0
  );
  const totalMinutesPlayed = Math.floor(totalSecondsPlayed / 60);
  const recordCount = Object.values(syncDoc.scores).filter(
    (s) => s && s.best > 0
  ).length;
  const notesCount = Object.values(notesByGame).filter((n) => n.trim().length > 0).length;

  let topCategory = "All-Rounder";
  let topCatPlays = 0;
  for (const [cat, count] of Object.entries(genrePlays)) {
    if (count > topCatPlays) {
      topCatPlays = count;
      topCategory = cat;
    }
  }

  const ctx: AchievementContext = {
    totalPlays,
    uniqueCabinetsPlayed,
    totalMinutesPlayed,
    recordCount,
    favoritesCount,
    notesCount,
    queueCount,
    flags,
  };

  const unlocked = ACHIEVEMENTS.filter((a) => a.check(ctx));
  const achievementXp = unlocked.reduce((sum, a) => sum + a.xp, 0);
  const activityXp =
    totalPlays * 15 + uniqueCabinetsPlayed * 25 + totalMinutesPlayed * 10;
  const totalXp = achievementXp + activityXp;

  // Progressive XP curve: 150 XP per level step * scaling
  const level = Math.max(1, Math.floor(Math.sqrt(totalXp / 90)) + 1);
  const prevThreshold = (level - 1) * (level - 1) * 90;
  const nextThreshold = level * level * 90;
  const levelProgress = Math.min(
    100,
    Math.max(
      0,
      Math.round(
        ((totalXp - prevThreshold) / Math.max(1, nextThreshold - prevThreshold)) *
          100
      )
    )
  );

  const titles = [
    "Coin Dropper",
    "Token Hustler",
    "Cabinet Chaser",
    "High-Score Ace",
    "Arcade Legend",
    "Lobby Grandmaster",
  ];
  const rankTitle = titles[Math.min(titles.length - 1, Math.floor((level - 1) / 2))];

  return {
    totalPlays,
    uniqueCabinetsPlayed,
    totalSecondsPlayed,
    totalMinutesPlayed,
    recordCount,
    topCategory,
    unlockedIds: new Set(unlocked.map((a) => a.id)),
    unlockedCount: unlocked.length,
    totalXp,
    level,
    levelProgress,
    nextThreshold,
    rankTitle,
  };
}
