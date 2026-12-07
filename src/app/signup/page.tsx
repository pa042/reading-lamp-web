"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import AuthMark from "@/components/AuthMark";

export default function SignupPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "error" | "check-email">("idle");
  const [errorMsg, setErrorMsg] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email || password.length < 8) {
      setStatus("error");
      setErrorMsg("パスワードは8文字以上にしてください。");
      return;
    }
    setStatus("sending");
    setErrorMsg("");
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
    });
    if (error) {
      setStatus("error");
      setErrorMsg(
        error.message.includes("already registered")
          ? "このメールアドレスはすでに登録されています。ログインしてください。"
          : error.message
      );
      return;
    }
    if (data.session) {
      // Email confirmation is off: the account is ready right away.
      router.push("/");
      router.refresh();
      return;
    }
    setStatus("check-email");
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-16 bg-surface">
      <div className="w-full max-w-sm">
        <AuthMark />

        <div className="rounded-lg border border-line bg-page px-7 py-8 shadow-[var(--shadow-card)]">
          {status === "check-email" ? (
            <>
              <h1 className="text-xl font-black mb-1.5">確認メールを送りました</h1>
              <p className="text-sm text-ink-soft">
                {email} に届いたメールのリンクを開くと、登録が完了してログインできます。届かないときは迷惑メールフォルダも確認してください。
              </p>
            </>
          ) : (
            <>
              <h1 className="text-xl font-black mb-1.5">アカウントを作る</h1>
              <p className="text-sm text-ink-soft mb-7">
                メールアドレスとパスワードを決めてください。記録は自分にしか見えません。
              </p>

              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="email" className="text-xs font-bold text-ink-soft">
                    メールアドレス
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="password" className="text-xs font-bold text-ink-soft">
                    パスワード（8文字以上）
                  </label>
                  <input
                    id="password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
                {status === "error" && <p className="text-sm text-danger">{errorMsg}</p>}
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="rounded bg-accent text-on-accent font-bold py-2.5 mt-1 transition-colors hover:bg-accent-bright disabled:opacity-50"
                >
                  {status === "sending" ? "登録中…" : "登録する"}
                </button>
              </form>
            </>
          )}
        </div>

        <p className="text-sm text-ink-soft text-center mt-5">
          アカウントを持っている人は{" "}
          <Link href="/login" className="text-accent font-bold underline underline-offset-2">
            ログイン
          </Link>
        </p>
      </div>
    </div>
  );
}
