"use client";

import { ChevronDown, Filter, Loader2, RotateCcw, Search } from "lucide-react";
import type { Segment, VisitStatus } from "@/types";

export type ActivityFilters = {
  search: string;
  segment: "" | Segment;
  status: "" | VisitStatus;
  from: string;
  to: string;
};

const control =
  "h-9 w-full rounded-md border border-zinc-200 bg-white text-sm text-zinc-900 outline-none transition-colors placeholder:text-zinc-400 focus:border-zinc-400 focus:ring-2 focus:ring-zinc-200";

const label = "mb-1.5 block text-[11px] font-medium text-zinc-500";

export function FilterBar({
  values,
  searchValue,
  onSearchChange,
  onChange,
  onReset,
  loading,
}: {
  values: ActivityFilters;
  searchValue: string;
  onSearchChange: (value: string) => void;
  onChange: (patch: Partial<ActivityFilters>) => void;
  onReset: () => void;
  loading: boolean;
}) {
  const activeCount = [
    searchValue.trim(),
    values.segment,
    values.status,
    values.from,
    values.to,
  ].filter(Boolean).length;

  return (
    <section
      aria-label="Filter kunjungan"
      className="overflow-hidden rounded-lg border border-zinc-200 bg-white"
    >
      <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-4 py-2.5">
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-600">
          <Filter className="size-3.5" aria-hidden />
          Filter
          {activeCount > 0 && (
            <span className="rounded-full bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] text-zinc-600">
              {activeCount}
            </span>
          )}
          {loading && (
            <Loader2
              className="size-3.5 animate-spin text-zinc-400"
              aria-label="Memperbarui data"
            />
          )}
        </div>
        <button
          type="button"
          onClick={onReset}
          disabled={activeCount === 0}
          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-zinc-500 transition-colors hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <RotateCcw className="size-3" aria-hidden />
          Reset filter
        </button>
      </div>

      <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,0.8fr)_minmax(0,0.9fr)_minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <label htmlFor="filter-search" className={label}>
            Cari entitas atau sales
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-zinc-400"
              aria-hidden
            />
            <input
              id="filter-search"
              type="search"
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Nama entitas atau sales…"
              className={`${control} pl-9 pr-3`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-segment" className={label}>
            Segmen
          </label>
          <div className="relative">
            <select
              id="filter-segment"
              value={values.segment}
              onChange={(event) =>
                onChange({ segment: event.target.value as "" | Segment })
              }
              className={`${control} appearance-none pl-3 pr-8`}
            >
              <option value="">Semua</option>
              <option value="B2G">B2G</option>
              <option value="B2B">B2B</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400"
              aria-hidden
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-status" className={label}>
            Status
          </label>
          <div className="relative">
            <select
              id="filter-status"
              value={values.status}
              onChange={(event) =>
                onChange({ status: event.target.value as "" | VisitStatus })
              }
              className={`${control} appearance-none pl-3 pr-8`}
            >
              <option value="">Semua</option>
              <option value="VISITED">Dikunjungi</option>
              <option value="NOT_VISITED">Belum dikunjungi</option>
            </select>
            <ChevronDown
              className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400"
              aria-hidden
            />
          </div>
        </div>

        <div>
          <label htmlFor="filter-from" className={label}>
            Dari tanggal
          </label>
          <input
            id="filter-from"
            type="date"
            value={values.from}
            max={values.to || undefined}
            onChange={(event) => onChange({ from: event.target.value })}
            className={`${control} px-3 font-mono text-xs`}
          />
        </div>

        <div>
          <label htmlFor="filter-to" className={label}>
            Sampai tanggal
          </label>
          <input
            id="filter-to"
            type="date"
            value={values.to}
            min={values.from || undefined}
            onChange={(event) => onChange({ to: event.target.value })}
            className={`${control} px-3 font-mono text-xs`}
          />
        </div>
      </div>
    </section>
  );
}
