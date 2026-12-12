"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Plus } from "lucide-react";
import { ActivityTable } from "@/components/activity-table";
import { CreateActivityModal } from "@/components/create-activity-modal";
import { FilterBar, type ActivityFilters } from "@/components/filter-bar";
import { Header } from "@/components/header";
import { SummaryCards } from "@/components/summary-cards";
import { ApiError, apiFetch, isAbortError } from "@/lib/api";
import type {
  Activity,
  ActivitySummary,
  PublicUser,
} from "@/types";

const initialFilters: ActivityFilters = {
  search: "",
  segment: "",
  status: "",
  from: "",
  to: "",
};

export function VisitFlowApp({ user }: { user: PublicUser }) {
  const router = useRouter();
  const [filters, setFilters] = useState<ActivityFilters>(initialFilters);
  const [searchInput, setSearchInput] = useState("");
  const [activities, setActivities] = useState<Activity[]>([]);
  const [summary, setSummary] = useState<ActivitySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => {
      const search = searchInput.trim();
      setFilters((current) =>
        current.search === search ? current : { ...current, search },
      );
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (filters.search) params.set("search", filters.search);
      if (filters.segment) params.set("segment", filters.segment);
      if (filters.status) params.set("status", filters.status);
      if (filters.from) params.set("from", filters.from);
      if (filters.to) params.set("to", filters.to);
      const query = params.toString();

      try {
        const payload = await apiFetch<{
          data: Activity[];
          summary: ActivitySummary;
        }>(`/api/activities${query ? `?${query}` : ""}`, {
          signal: controller.signal,
        });

        if (controller.signal.aborted) {
          return;
        }
        setActivities(payload.data);
        setSummary(payload.summary);
      } catch (requestError) {
        if (isAbortError(requestError)) {
          return;
        }
        if (requestError instanceof ApiError && requestError.status === 401) {
          router.replace("/login");
          return;
        }
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Gagal memuat data kunjungan.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    load();
    return () => controller.abort();
  }, [filters, refreshKey, router]);

  function updateFilters(patch: Partial<ActivityFilters>) {
    setFilters((current) => ({ ...current, ...patch }));
  }

  function resetFilters() {
    setSearchInput("");
    setFilters(initialFilters);
    setError(null);
  }

  async function toggleStatus(activity: Activity) {
    if (pendingId) {
      return;
    }

    setPendingId(activity.id);
    setError(null);

    try {
      await apiFetch(`/api/activities/${activity.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status:
            activity.status === "VISITED" ? "NOT_VISITED" : "VISITED",
        }),
      });
      setRefreshKey((key) => key + 1);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) {
        router.replace("/login");
        return;
      }
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Gagal memperbarui status kunjungan.",
      );
    } finally {
      setPendingId(null);
    }
  }

  const filtered = Boolean(
    filters.search ||
      filters.segment ||
      filters.status ||
      filters.from ||
      filters.to,
  );
  const initialLoadFailed = Boolean(error && summary === null);

  return (
    <div className="flex min-h-screen flex-col">
      <Header user={user} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:gap-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-zinc-400">
                Dashboard
              </p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-zinc-900">
                Rencana Kunjungan
              </h1>
              <p className="mt-1 text-sm text-zinc-500">
                Pantau dan perbarui status kunjungan sales.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreateOpen(true)}
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-zinc-900 px-3.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 sm:w-auto"
            >
              <Plus className="size-3.5" aria-hidden />
              Tambah Kunjungan
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700"
            >
              <AlertCircle className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <p className="flex-1 leading-5">{error}</p>
              <button
                type="button"
                onClick={() => setRefreshKey((key) => key + 1)}
                className="shrink-0 font-medium underline underline-offset-2 hover:text-red-800"
              >
                Coba lagi
              </button>
            </div>
          )}

          {!initialLoadFailed && (
            <SummaryCards summary={summary} loading={loading} />
          )}

          <FilterBar
            values={filters}
            searchValue={searchInput}
            onSearchChange={setSearchInput}
            onChange={updateFilters}
            onReset={resetFilters}
            loading={loading}
          />

          {!initialLoadFailed && (
            <ActivityTable
              activities={activities}
              loading={loading}
              pendingId={pendingId}
              filtered={filtered}
              onToggle={toggleStatus}
              onReset={resetFilters}
            />
          )}
        </div>
      </main>

      {createOpen && (
        <CreateActivityModal
          defaultSalesName={user.name}
          onClose={() => setCreateOpen(false)}
          onCreated={() => {
            setCreateOpen(false);
            setRefreshKey((key) => key + 1);
          }}
        />
      )}
    </div>
  );
}
