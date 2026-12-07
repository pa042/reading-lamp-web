"use client";

import { useState } from "react";
import { computeStreak } from "@/lib/utils";

type Props = {
  label?: string;
  kicker: string;
  title: string;
  body: string;
  dates: string[];
  doneCount: number;
  className?: string;
};

const FONT = '"Zen Kaku Gothic New","Hiragino Sans","Yu Gothic",sans-serif';

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxW: number, maxLines: number) {
  const lines: string[] = [];
  let cur = "";
  for (const ch of Array.from(text.replace(/\s*\n\s*/g, " "))) {
    if (cur && ctx.measureText(cur + ch).width > maxW) {
      lines.push(cur);
      cur = ch;
    } else cur += ch;
  }
  if (cur) lines.push(cur);
  if (lines.length > maxLines) {
    lines.length = maxLines;
    lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + "…";
  }
  return lines;
}

function drawCard(o: { kicker: string; title: string; body: string; sub: string; streak: number }) {
  const W = 1080;
  const H = 1920;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const x = c.getContext("2d")!;

  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#2f8049");
  g.addColorStop(1, "#173d24");
  x.fillStyle = g;
  x.fillRect(0, 0, W, H);
  const glow = x.createRadialGradient(W / 2, 240, 10, W / 2, 240, 560);
  glow.addColorStop(0, "rgba(255,226,140,.45)");
  glow.addColorStop(1, "rgba(255,226,140,0)");
  x.fillStyle = glow;
  x.fillRect(0, 0, W, H);

  x.fillStyle = "rgba(255,255,255,.85)";
  x.font = `700 44px ${FONT}`;
  x.fillText(o.kicker, 96, 210);

  x.fillStyle = "#fbfaf6";
  x.beginPath();
  x.roundRect(72, 290, W - 144, 1190, 28);
  x.fill();

  x.fillStyle = "#1c2321";
  x.font = `700 58px ${FONT}`;
  let y = 410;
  for (const l of wrapLines(x, o.title, W - 288, 2)) {
    x.fillText(l, 144, y);
    y += 76;
  }
  y += 50;
  x.font = `400 52px ${FONT}`;
  for (const l of wrapLines(x, o.body, W - 288, 9)) {
    const w = x.measureText(l).width;
    x.fillStyle = "rgba(255,214,70,.75)";
    x.fillRect(138, y - 24, w + 12, 30);
    x.fillStyle = "#1c2321";
    x.fillText(l, 144, y);
    y += 88;
  }
  x.fillStyle = "#6f7a75";
  x.font = `400 36px ${FONT}`;
  x.fillText(o.sub, 144, 1420);

  x.fillStyle = "#ffffff";
  x.font = `700 140px ${FONT}`;
  x.fillText(String(o.streak), 96, 1700);
  const bw = x.measureText(String(o.streak)).width;
  x.font = `700 46px ${FONT}`;
  x.fillText("日連続で記録中", 96 + bw + 24, 1700);
  x.fillStyle = "rgba(255,255,255,.75)";
  x.font = `400 34px ${FONT}`;
  x.fillText("リーディングランプ", 96, 1820);
  return c.toDataURL("image/png");
}

export default function ShareCardButton({
  label = "シェアカードを作る",
  kicker,
  title,
  body,
  dates,
  doneCount,
  className,
}: Props) {
  const [url, setUrl] = useState<string | null>(null);

  async function open() {
    try {
      await Promise.all([
        document.fonts.load(`700 58px "Zen Kaku Gothic New"`),
        document.fonts.load(`400 52px "Zen Kaku Gothic New"`),
      ]);
    } catch {}
    setUrl(
      drawCard({
        kicker,
        title,
        body,
        sub: `読了 ${doneCount}冊 ・ 記録 ${dates.length}回`,
        streak: computeStreak(new Set(dates)),
      })
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={open}
        className={
          className ??
          "rounded border border-accent text-accent text-sm font-bold px-4 py-2 hover:bg-surface-2"
        }
      >
        {label}
      </button>
      {url && (
        <div
          role="dialog"
          aria-label="シェアカード"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-5"
          onClick={(e) => {
            if (e.target === e.currentTarget) setUrl(null);
          }}
        >
          <div className="w-full max-w-[380px] max-h-full overflow-auto rounded-xl bg-page p-4 flex flex-col gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt="シェアカード" className="w-full rounded-lg" />
            <p className="text-sm text-ink-soft">
              画像を長押し（パソコンは右クリック）で保存して、インスタのストーリーなどに載せられます。
            </p>
            <button
              type="button"
              onClick={() => setUrl(null)}
              className="rounded bg-accent text-on-accent font-bold text-sm px-4.5 py-2.5"
            >
              閉じる
            </button>
          </div>
        </div>
      )}
    </>
  );
}
