"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, Route } from "lucide-react";
import { apiFetch } from "@/lib/api";
import type { PublicUser } from "@/types";

export function Header({ user }: { user: PublicUser }) {
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Tetap kembali ke halaman login bila sesi sudah tidak berlaku.
    } finally {
      router.replace("/login");
      router.refresh();
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 items-center justify-center rounded-md bg-zinc-900 text-white">
            <Route className="size-4" strokeWidth={2} aria-hidden />
          </span>
          <span className="text-sm font-semibold tracking-tight text-zinc-900">
            Visit Flow
          </span>
        </div>

        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <div className="min-w-0 text-right">
            <p className="max-w-28 truncate text-xs font-medium leading-4 text-zinc-900 sm:max-w-none">
              {user.name}
            </p>
            <p className="hidden text-[11px] leading-4 text-zinc-500 sm:block">
              {user.email}
            </p>
          </div>
          <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2 py-0.5 font-mono text-[10px] font-medium tracking-wide text-zinc-600">
            {user.role}
          </span>
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            aria-label="Keluar dari akun"
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loggingOut ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden />
            ) : (
              <LogOut className="size-3.5" aria-hidden />
            )}
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </div>
    </header>
  );
}
