"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";

export type ToastTone = "success" | "error" | "info";

type ToastItem = {
  id: number;
  message: string;
  tone: ToastTone;
};

type ToastContextValue = {
  push: (message: string, tone?: ToastTone) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);
const FLASH_KEY = "visitflow.flash";
const TOAST_DURATION = 3800;

const toneDot: Record<ToastTone, string> = {
  success: "bg-emerald-500",
  error: "bg-red-500",
  info: "bg-zinc-400",
};

export function flashToast(message: string, tone: ToastTone = "success") {
  try {
    window.sessionStorage.setItem(FLASH_KEY, JSON.stringify({ message, tone }));
  } catch {
    // sessionStorage bisa diblokir; notifikasi langsung tetap tersedia.
  }
}

function consumeFlash(): { message: string; tone: ToastTone } | null {
  try {
    const raw = window.sessionStorage.getItem(FLASH_KEY);
    if (!raw) {
      return null;
    }

    window.sessionStorage.removeItem(FLASH_KEY);
    const parsed: unknown = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed === "object" &&
      "message" in parsed &&
      typeof parsed.message === "string" &&
      "tone" in parsed &&
      (parsed.tone === "success" ||
        parsed.tone === "error" ||
        parsed.tone === "info")
    ) {
      return { message: parsed.message, tone: parsed.tone };
    }
  } catch {
    // Flash yang rusak diabaikan.
  }

  return null;
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast harus dipakai di dalam ToastProvider");
  }
  return context;
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const push = useCallback(
    (message: string, tone: ToastTone = "info") => {
      const id = nextId.current;
      nextId.current += 1;
      setToasts((current) => [...current.slice(-2), { id, message, tone }]);
      timers.current.set(
        id,
        setTimeout(() => dismiss(id), TOAST_DURATION),
      );
    },
    [dismiss],
  );

  useEffect(() => {
    const flash = consumeFlash();
    if (flash) {
      push(flash.message, flash.tone);
    }
  }, [pathname, push]);

  useEffect(() => {
    const activeTimers = timers.current;
    return () => {
      activeTimers.forEach(clearTimeout);
      activeTimers.clear();
    };
  }, []);

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div
        aria-label="Notifikasi"
        className="pointer-events-none fixed inset-x-3 top-3 z-[80] flex flex-col items-end gap-2 sm:inset-x-auto sm:right-4 sm:top-4"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.tone === "error" ? "alert" : "status"}
            className="vf-toast-in pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-md border border-zinc-200 bg-white px-3 py-2.5 shadow-[0_1px_2px_rgba(24,24,27,0.05)]"
          >
            <span
              aria-hidden
              className={`mt-1.5 size-1.5 shrink-0 rounded-full ${toneDot[toast.tone]}`}
            />
            <p className="min-w-0 flex-1 text-xs leading-5 text-zinc-700">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Tutup notifikasi"
              className="-mr-2 -mt-2 flex size-10 shrink-0 items-center justify-center rounded text-base leading-none text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
