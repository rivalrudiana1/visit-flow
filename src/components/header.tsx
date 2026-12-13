"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Plus } from "lucide-react";
import { flashToast } from "@/components/toast";
import { Brand, Spinner } from "@/components/ui";
import { ApiError, apiFetch } from "@/lib/api";
import type { PublicUser } from "@/types";

export function Header({
  user,
  onCreate,
}: {
  user: PublicUser;
  onCreate: () => void;
}) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <Brand />

          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onCreate}
              aria-label="Tambah rencana kunjungan"
              className="inline-flex h-11 w-11 items-center justify-center gap-1.5 rounded-md bg-zinc-900 px-0 text-xs font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 sm:w-auto sm:px-3.5 lg:h-9"
            >
              <Plus className="size-3.5" aria-hidden />
              <span className="hidden sm:inline">Rencana Kunjungan</span>
            </button>

            <span className="hidden h-5 w-px bg-zinc-200 min-[380px]:block" />

            <div className="hidden min-w-0 text-right min-[380px]:block">
              <p className="max-w-24 truncate text-[11px] font-medium leading-4 text-zinc-900 sm:max-w-none sm:text-xs">
                {user.name}
              </p>
              <p className="font-mono text-[9px] uppercase leading-3 tracking-[0.08em] text-zinc-500 sm:text-[10px]">
                {user.role}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              aria-label="Keluar dari akun"
              className="inline-flex h-11 w-11 items-center justify-center gap-1.5 rounded-md border border-zinc-200 bg-white px-0 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 sm:w-auto sm:px-2.5 lg:h-9"
            >
              <LogOut className="size-3.5" aria-hidden />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {confirmOpen && (
        <LogoutDialog
          user={user}
          onCancel={() => setConfirmOpen(false)}
        />
      )}
    </>
  );
}

function LogoutDialog({
  user,
  onCancel,
}: {
  user: PublicUser;
  onCancel: () => void;
}) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    dialogRef.current?.showModal();

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  async function handleLogout() {
    setLoggingOut(true);
    setError(null);

    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
      flashToast("Anda telah keluar dari sesi.", "success");
      router.replace("/login");
      router.refresh();
    } catch (requestError) {
      setError(
        requestError instanceof ApiError
          ? requestError.message
          : "Tidak dapat terhubung ke server. Silakan coba lagi.",
      );
      setLoggingOut(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="logout-title"
      aria-describedby="logout-desc"
      onClose={onCancel}
      onCancel={(event) => {
        event.preventDefault();
        if (!loggingOut) {
          onCancel();
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !loggingOut) {
          onCancel();
        }
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-sm rounded-lg border border-zinc-200 bg-white p-0 text-zinc-900"
    >
      <div className="px-5 py-4">
        <h2
          id="logout-title"
          className="text-sm font-semibold tracking-tight text-zinc-900"
        >
          Keluar dari sesi?
        </h2>
        <p
          id="logout-desc"
          className="mt-1.5 text-xs leading-5 text-zinc-500"
        >
          Anda akan keluar dari akun{" "}
          <span className="font-medium text-zinc-700">{user.name}</span>.
          Rencana kunjungan tetap tersimpan.
        </p>

        {error && (
          <p
            role="alert"
            className="mt-3 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] leading-5 text-red-700"
          >
            {error}
          </p>
        )}
      </div>

      <div className="flex items-center justify-end gap-2 border-t border-zinc-200 px-5 py-3">
        <button
          type="button"
          onClick={onCancel}
          disabled={loggingOut}
          autoFocus
          className="inline-flex h-11 items-center rounded-md border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-not-allowed disabled:opacity-50 lg:h-9"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          aria-busy={loggingOut}
          className="inline-flex h-11 items-center gap-1.5 rounded-md bg-zinc-900 px-3.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-not-allowed disabled:opacity-60 lg:h-9"
        >
          {loggingOut && <Spinner />}
          Ya, Keluar
        </button>
      </div>
    </dialog>
  );
}
