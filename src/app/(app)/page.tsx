import Link from "next/link";
import { createClient, getUser } from "@/lib/supabase/server";
import TimelineFeed from "@/components/TimelineFeed";
import HomeNudge from "@/components/HomeNudge";
import { HomeIcon } from "@/components/NavIcons";
import type { BookStatus } from "@/lib/types";

const PAGE_SIZE = 30;

export default async function HomePage({ searchParams }: PageProps<"/">) {
  const sp = await searchParams;
  const requested = Number(Array.isArray(sp.limit) ? sp.limit[0] : sp.limit);
  const limit = Number.isFinite(requested) && requested > 0 ? Math.min(requested, 1000) : PAGE_SIZE;

  const supabase = await createClient();
  const user = await getUser();

  const [{ data: records }, { data: allDates }, { data: books }] = await Promise.all([
    // Only the newest cards; older ones load with "もっと見る".
    supabase
      .from("records")
      .select("id, book_id, book_title, date, page_from, page_to, summary, raw_text")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false })
      .limit(limit),
    // Dates alone are small; streaks and badges need all of them.
    supabase.from("records").select("date").eq("user_id", user!.id),
    supabase.from("books").select("id, status").eq("user_id", user!.id),
  ]);

  const bookStatus: Record<string, BookStatus> = {};
  for (const b of books ?? []) bookStatus[b.id as string] = b.status as BookStatus;
  const doneCount = (books ?? []).filter((b) => b.status === "done").length;
  const dates = (allDates ?? []).map((r) => r.date as string);
  const first = records?.[0];
  const latest = first
    ? { book_title: first.book_title as string, summary: (first.summary as string) ?? "", date: first.date as string }
    : null;
  const hasMore = dates.length > (records?.length ?? 0);

  return (
    <section>
      <header className="mb-7">
        <p className="flex items-center gap-1.5 text-xs tracking-[0.16em] uppercase text-accent font-bold mb-2">
          <HomeIcon className="w-3.5 h-3.5" />
          ホーム
        </p>
        <h1 className="text-2xl font-black mb-2">読んだ記録を振り返る</h1>
        <p className="text-sm text-ink-soft">新しい記録から順に並んでいます。</p>
      </header>
      <HomeNudge dates={dates} doneCount={doneCount} latest={latest} />
      <TimelineFeed records={records ?? []} bookStatus={bookStatus} />
      {hasMore && (
        <div className="mt-6 flex justify-center">
          <Link
            href={`/?limit=${limit + PAGE_SIZE}`}
            scroll={false}
            className="rounded border border-line text-sm font-bold px-5 py-2.5 hover:border-accent"
          >
            もっと見る（残り{dates.length - (records?.length ?? 0)}件）
          </Link>
        </div>
      )}
    </section>
  );
}
