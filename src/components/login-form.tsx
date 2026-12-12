"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Loader2,
  Route,
  UserRound,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { PublicUser } from "@/types";

const demoAccounts = [
  {
    role: "ADMIN",
    email: "admin@visitflow.id",
    password: "Admin123!",
  },
  {
    role: "SALES",
    email: "sales@visitflow.id",
    password: "Sales123!",
  },
] as const;

const field =
  "h-10 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      await apiFetch<{ user: PublicUser }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      router.replace("/");
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Gagal masuk. Silakan coba lagi.",
      );
      setSubmitting(false);
    }
  }

  function fillDemo(account: (typeof demoAccounts)[number]) {
    setEmail(account.email);
    setPassword(account.password);
    setError(null);
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-12">
      <div className="w-full max-w-sm">
        <div className="mb-7 flex flex-col items-center text-center">
          <span className="flex size-10 items-center justify-center rounded-lg bg-zinc-900 text-white">
            <Route className="size-5" strokeWidth={2} aria-hidden />
          </span>
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-zinc-900">
            Masuk ke Visit Flow
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Kelola rencana dan status kunjungan sales.
          </p>
        </div>

        <div className="rounded-xl border border-zinc-200 bg-white p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-[11px] font-medium text-zinc-500"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="nama@perusahaan.id"
                className={field}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-[11px] font-medium text-zinc-500"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                className={field}
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
              >
                <AlertCircle
                  className="mt-0.5 size-3.5 shrink-0"
                  aria-hidden
                />
                <p>{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden />
                  Memasukkan…
                </>
              ) : (
                <>
                  Masuk
                  <ArrowRight className="size-4" aria-hidden />
                </>
              )}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-zinc-200" />
            <span className="text-[10px] uppercase tracking-[0.12em] text-zinc-400">
              Akun demo
            </span>
            <span className="h-px flex-1 bg-zinc-200" />
          </div>

          <div className="space-y-2">
            {demoAccounts.map((account) => (
              <button
                key={account.role}
                type="button"
                onClick={() => fillDemo(account)}
                className="flex w-full items-center justify-between gap-3 rounded-md border border-zinc-200 bg-white px-3 py-2.5 text-left transition-colors hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 text-zinc-500">
                    <UserRound className="size-3.5" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-xs font-medium text-zinc-900">
                      Isi Akun Demo{" "}
                      {account.role === "ADMIN" ? "Admin" : "Sales"}
                    </span>
                    <span className="block truncate font-mono text-[10px] text-zinc-500">
                      {account.email}
                    </span>
                  </span>
                </span>
                <span className="shrink-0 font-mono text-[9px] tracking-wide text-zinc-400">
                  {account.role}
                </span>
              </button>
            ))}
          </div>
        </div>

        <p className="mt-6 text-center text-[11px] text-zinc-400">
          Akses khusus tim internal Visit Flow.
        </p>
      </div>
    </main>
  );
}
