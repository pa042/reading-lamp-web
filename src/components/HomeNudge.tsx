"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { computeStreak, fmtDate } from "@/lib/utils";
import { badgeStats, takeNewBadges, type Badge } from "@/lib/badges";
import ShareCardButton from "./ShareCardButton";

type Latest = { book_title: string; summary: string; date: string } | null;

export default function HomeNudge({
  dates,
  doneCount,
  latest,
}: {
  dates: string[];
  doneCount: number;
  latest: Latest;
}) {
  // "Today" must be the phone's own date, so this renders only after mount.
  const [view, setView] = useState<{ today: boolean; streak: number; fresh: Badge[] } | null>(null);

  useEffect(() => {
    const set = new Set(dates);
    // Client-only: needs the device's date and localStorage, so it can't run during SSR.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setView({
      today: set.has(fmtDate(new Date())),
      streak: computeStreak(set),
      fresh: takeNewBadges(badgeStats(dates, doneCount)),
    });
  }, [dates, doneCount]);

  if (!view || dates.length === 0) return null;

  return (
    <div className="mb-6 flex flex-col gap-3">
      {view.fresh.length > 0 && (
        <Link
          href="/calendar"
          className="rounded-lg border border-accent bg-surface px-4 py-3 text-sm font-bold shadow-[var(--shadow-card)]"
        >
          ★ バッジ獲得：{view.fresh.map((b) => b.name).join("、")}
        </Link>
      )}
      <div
        className="rounded-lg px-5 py-4 flex flex-wrap items-center gap-x-4 gap-y-2"
        style={{ background: "var(--color-accent-tint)" }}
      >
        <p className="font-black w-full">
          {view.today
            ? "今日のランプは灯っています"
            : view.streak > 0
              ? `今日書けば${view.streak + 1}日連続`
              : "今日、ランプを灯そう"}
        </p>
        <p className="text-sm text-ink-soft flex-1 min-w-[200px]">
          {view.today
            ? `${view.streak}日連続。明日も一行だけ書けば続きます。`
            : "心に残ったことを一行書くだけでOK。"}
        </p>
        {view.today ? (
          <ShareCardButton
            label="連続記録をシェア"
            kicker={latest ? "今日も読んだ" : "読書の記録"}
            title={latest?.book_title ?? "読書の記録"}
            body={latest?.summary ?? ""}
            dates={dates}
            doneCount={doneCount}
          />
        ) : (
          <Link href="/new" className="rounded bg-accent text-on-accent font-bold text-sm px-4.5 py-2.5">
            今日の記録を書く
          </Link>
        )}
      </div>
    </div>
  );
}
