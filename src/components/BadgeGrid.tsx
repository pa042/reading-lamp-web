import { BADGES, badgeStats } from "@/lib/badges";

export default function BadgeGrid({ dates, doneCount }: { dates: string[]; doneCount: number }) {
  const stats = badgeStats(dates, doneCount);
  const got = BADGES.filter((b) => b.test(stats)).length;

  return (
    <div className="mt-6">
      <h2 className="text-base font-bold mb-3">
        バッジ <span className="font-mono text-xs text-ink-soft font-normal">{got} / {BADGES.length}</span>
      </h2>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-2.5">
        {BADGES.map((b) => {
          const on = b.test(stats);
          return (
            <div
              key={b.id}
              className={`rounded-lg border px-3 py-3 flex flex-col gap-0.5 ${
                on ? "border-accent bg-surface shadow-[var(--shadow-card)]" : "border-dashed border-line opacity-60"
              }`}
            >
              <span aria-hidden="true" className={`text-lg leading-none ${on ? "text-accent" : "text-ink-soft"}`}>
                {on ? "★" : "☆"}
              </span>
              <span className="text-sm font-bold">{b.name}</span>
              <span className="text-xs text-ink-soft">{b.desc}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
