import { longestStreak } from "./utils";

export type BadgeStats = { total: number; longest: number; done: number };

export type Badge = {
  id: string;
  name: string;
  desc: string;
  test: (s: BadgeStats) => boolean;
};

export const BADGES: Badge[] = [
  { id: "first", name: "最初の灯り", desc: "はじめて記録した", test: (s) => s.total >= 1 },
  { id: "s3", name: "3日連続", desc: "3日続けて記録した", test: (s) => s.longest >= 3 },
  { id: "s7", name: "1週間連続", desc: "7日続けて記録した", test: (s) => s.longest >= 7 },
  { id: "s30", name: "30日連続", desc: "30日続けて記録した", test: (s) => s.longest >= 30 },
  { id: "r10", name: "記録10回", desc: "記録を10回書いた", test: (s) => s.total >= 10 },
  { id: "r50", name: "記録50回", desc: "記録を50回書いた", test: (s) => s.total >= 50 },
  { id: "r100", name: "記録100回", desc: "記録を100回書いた", test: (s) => s.total >= 100 },
  { id: "d1", name: "はじめての読了", desc: "1冊読み終えた", test: (s) => s.done >= 1 },
  { id: "d5", name: "5冊読了", desc: "5冊読み終えた", test: (s) => s.done >= 5 },
  { id: "d10", name: "10冊読了", desc: "10冊読み終えた", test: (s) => s.done >= 10 },
];

export function badgeStats(dates: string[], doneCount: number): BadgeStats {
  return { total: dates.length, longest: longestStreak(new Set(dates)), done: doneCount };
}

const SEEN_KEY = "reading-lamp-badges-seen";

/** Badges earned since this device last looked. Marks them as seen. */
export function takeNewBadges(stats: BadgeStats): Badge[] {
  const earned = BADGES.filter((b) => b.test(stats));
  let seen: string[] | null = null;
  try {
    seen = JSON.parse(localStorage.getItem(SEEN_KEY) ?? "null");
  } catch {
    seen = null;
  }
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify(earned.map((b) => b.id)));
  } catch {}
  // First visit on this device: everything already earned counts as seen.
  if (!Array.isArray(seen)) return [];
  return earned.filter((b) => !seen!.includes(b.id));
}
