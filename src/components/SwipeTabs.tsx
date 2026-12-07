"use client";

import { useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

const TAB_ORDER = ["/", "/new", "/calendar", "/shelf"];
const SWIPE_THRESHOLD = 60;

export default function SwipeTabs({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const start = useRef<{ x: number; y: number } | null>(null);

  const tabIndex = TAB_ORDER.indexOf(pathname);

  function handleTouchStart(e: React.TouchEvent) {
    if (tabIndex === -1) {
      start.current = null;
      return;
    }
    const target = e.target as HTMLElement;
    if (target.closest("input, textarea, select")) {
      start.current = null;
      return;
    }
    const t = e.touches[0];
    start.current = { x: t.clientX, y: t.clientY };
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (!start.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.current.x;
    const dy = t.clientY - start.current.y;
    start.current = null;

    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy) * 1.5) return;

    const nextIndex = dx < 0 ? tabIndex + 1 : tabIndex - 1;
    if (nextIndex < 0 || nextIndex >= TAB_ORDER.length) return;
    router.push(TAB_ORDER[nextIndex]);
  }

  return (
    <div className="contents" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
      {children}
    </div>
  );
}
