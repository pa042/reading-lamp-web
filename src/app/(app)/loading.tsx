// Shown instantly while a tab's data loads, so a tap switches screens right away.
export default function Loading() {
  return (
    <section aria-busy="true" aria-label="読み込み中">
      <div className="mb-7">
        <div className="h-3 w-16 rounded bg-surface-2 mb-3 animate-pulse" />
        <div className="h-7 w-56 rounded bg-surface-2 mb-2 animate-pulse" />
        <div className="h-4 w-40 rounded bg-surface-2 animate-pulse" />
      </div>
      <div className="flex flex-col gap-3.5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-lg border border-line bg-surface px-4 py-4 animate-pulse">
            <div className="h-3 w-24 rounded bg-surface-2 mb-3" />
            <div className="h-4 w-3/4 rounded bg-surface-2 mb-2" />
            <div className="h-4 w-1/2 rounded bg-surface-2" />
          </div>
        ))}
      </div>
    </section>
  );
}
