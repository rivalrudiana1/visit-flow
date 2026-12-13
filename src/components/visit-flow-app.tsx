"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ActivityTable } from "@/components/activity-table";
import { CreateActivityModal } from "@/components/create-activity-modal";
import { FilterBar, type ActivityFilters } from "@/components/filter-bar";
import { Header } from "@/components/header";
import { SummaryCards } from "@/components/summary-cards";
import { useToast } from "@/components/toast";
import { ApiError, apiFetch, isAbortError } from "@/lib/api";
import type { Activity, ActivitySummary, PublicUser } from "@/types";

const initialFilters: ActivityFilters = {
  search: "",
  segment: "",
  status: "",
  from: "",
  to: "",
};

export function VisitFlowApp({ user }: { user: PublicUser }) {
  const router = useRouter();
  const toast = useToast();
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

    const nextStatus =
      activity.status === "VISITED" ? "NOT_VISITED" : "VISITED";

    try {
      await apiFetch(`/api/activities/${activity.id}`, {
        method: "PATCH",
        body: JSON.stringify({
          status: nextStatus,
        }),
      });
      toast.push(
        `Status kunjungan diperbarui menjadi ${nextStatus}.`,
        "success",
      );
      setRefreshKey((key) => key + 1);
    } catch (requestError) {
      if (requestError instanceof ApiError && requestError.status === 401) {
        router.replace("/login");
        return;
      }
      const message =
        requestError instanceof ApiError
          ? requestError.message
          : "Tidak dapat terhubung ke server. Silakan coba lagi.";
      setError(message);
      toast.push(message, "error");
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
      <Header user={user} onCreate={() => setCreateOpen(true)} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="flex flex-col gap-4 sm:gap-5">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-zinc-900 sm:text-2xl">
              Rencana Kunjungan
            </h1>
            <p className="mt-1 text-xs leading-5 text-zinc-500 sm:text-sm">
              Pantau status kunjungan tim sales untuk segmen B2G dan B2B.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex flex-col gap-2 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-[11px] leading-5 text-red-700 sm:flex-row sm:items-center"
            >
              <p className="flex-1">{error}</p>
              <button
                type="button"
                onClick={() => setRefreshKey((key) => key + 1)}
                className="inline-flex h-8 shrink-0 items-center justify-center rounded-md border border-red-200 bg-white px-2.5 text-[11px] font-medium text-red-700 transition-colors hover:border-red-300 hover:bg-red-100/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-700"
              >
                Coba lagi
              </button>
            </div>
          )}

          {!initialLoadFailed && (
            <>
              <SummaryCards summary={summary} loading={loading} />

              <FilterBar
                values={filters}
                searchValue={searchInput}
                onSearchChange={setSearchInput}
                onChange={updateFilters}
                onReset={resetFilters}
                loading={loading}
              />

              <ActivityTable
                activities={activities}
                loading={loading}
                pendingId={pendingId}
                filtered={filtered}
                onToggle={toggleStatus}
                onReset={resetFilters}
              />
            </>
          )}
        </div>
      </main>

      {createOpen && (
        <CreateActivityModal
          defaultSalesName={user.name}
          onClose={() => setCreateOpen(false)}
          onCreated={(entityName) => {
            setCreateOpen(false);
            setRefreshKey((key) => key + 1);
            toast.push(
              `Rencana kunjungan ke ${entityName} berhasil ditambahkan.`,
              "success",
            );
          }}
        />
      )}
    </div>
  );
}
