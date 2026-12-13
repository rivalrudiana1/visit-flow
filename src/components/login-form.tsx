"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { flashToast, useToast } from "@/components/toast";
import { Brand, Spinner } from "@/components/ui";
import { ApiError, apiFetch } from "@/lib/api";
import type { PublicUser } from "@/types";

const demoAccounts = [
  {
    label: "Isi Akun Demo Admin",
    email: "admin@visitflow.id",
    password: "Admin123!",
  },
  {
    label: "Isi Akun Demo Sales",
    email: "sales@visitflow.id",
    password: "Sales123!",
  },
] as const;

const field =
  "h-11 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-500 focus:border-zinc-500 focus:ring-2 focus:ring-zinc-900/10";

export function LoginForm() {
  const router = useRouter();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(() => setIsLoading(false));

    function resetLoading() {
      setIsLoading(false);
    }

    window.addEventListener("pageshow", resetLoading);
    return () => window.removeEventListener("pageshow", resetLoading);
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const payload = await apiFetch<{ user: PublicUser }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });

      flashToast(`Berhasil masuk sebagai ${payload.user.name}.`, "success");
      router.replace("/");
      router.refresh();
    } catch (requestError) {
      const message =
        requestError instanceof ApiError
          ? requestError.message
          : "Tidak dapat terhubung ke server. Silakan coba lagi.";

      setError(message);
      toast.push(message, "error");
    } finally {
      setIsLoading(false);
    }
  }

  function fillDemo(account: (typeof demoAccounts)[number]) {
    setEmail(account.email);
    setPassword(account.password);
    setError(null);
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-[380px]">
        <div className="mb-6 flex items-center justify-between gap-3">
          <Brand />
          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-zinc-500">
            Internal
          </span>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white p-5 sm:p-6">
          <h1 className="text-lg font-semibold tracking-tight text-zinc-900">
            Masuk ke Visit Flow
          </h1>
          <p className="mt-1 text-xs leading-5 text-zinc-500">
            Kelola rencana dan status kunjungan tim sales.
          </p>

          <form noValidate onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="email"
                className="mb-1.5 block text-xs font-medium text-zinc-600"
              >
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                  setError(null);
                }}
                placeholder="nama@visitflow.id"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "login-error" : undefined}
                className={field}
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-medium text-zinc-600"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  setError(null);
                }}
                placeholder="••••••••"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "login-error" : undefined}
                className={field}
              />
            </div>

            {error && (
              <p
                id="login-error"
                role="alert"
                className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] leading-5 text-red-700"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              aria-busy={isLoading}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Spinner />
                  Memproses
                </>
              ) : (
                "Masuk"
              )}
            </button>
          </form>

          <div className="mt-5 border-t border-zinc-200 pt-4">
            <p className="text-[11px] font-medium text-zinc-500">
              Akun demo
            </p>
            <div className="mt-2 grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
              {demoAccounts.map((account) => (
                <button
                  key={account.email}
                  type="button"
                  onClick={() => fillDemo(account)}
                  className="inline-flex h-11 items-center justify-center rounded-md border border-zinc-200 bg-white px-2 text-[11px] font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
                >
                  {account.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-4 text-center text-[11px] text-zinc-500">
          Akses khusus tim internal Visit Flow.
        </p>
      </div>
    </main>
  );
}
