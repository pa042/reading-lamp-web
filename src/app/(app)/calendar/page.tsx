import { createClient, getUser } from "@/lib/supabase/server";
import CalendarView from "@/components/CalendarView";
import BadgeGrid from "@/components/BadgeGrid";
import ShareCardButton from "@/components/ShareCardButton";
import type { BookStatus } from "@/lib/types";

export default async function CalendarPage() {
  const supabase = await createClient();
  const user = await getUser();

  const [{ data: records }, { data: books }] = await Promise.all([
    supabase
      .from("records")
      .select("id, book_id, book_title, date, page_from, page_to, summary, raw_text")
      .eq("user_id", user!.id)
      .order("created_at", { ascending: false }),
    supabase.from("books").select("id, status").eq("user_id", user!.id),
  ]);

  const bookStatus: Record<string, BookStatus> = {};
  for (const b of books ?? []) bookStatus[b.id as string] = b.status as BookStatus;

  const doneCount = (books ?? []).filter((b) => b.status === "done").length;
  const dates = (records ?? []).map((r) => r.date as string);
  const latest = records?.[0];

  return (
    <>
      <CalendarView records={records ?? []} bookStatus={bookStatus} />
      <div className="mt-5">
        <ShareCardButton
          label="連続記録をシェア"
          kicker="読書の記録"
          title={(latest?.book_title as string) ?? "読書の記録"}
          body={(latest?.summary as string) ?? ""}
          dates={dates}
          doneCount={doneCount}
        />
      </div>
      <BadgeGrid dates={dates} doneCount={doneCount} />
    </>
  );
}
