"use client";

import type { Segment, VisitStatus } from "@/types";

export type ActivityFilters = {
  search: string;
  segment: "" | Segment;
  status: "" | VisitStatus;
  from: string;
  to: string;
};

const control =
  "h-11 w-full rounded-md border border-zinc-200 bg-white px-2.5 text-xs text-zinc-900 outline-none transition-colors placeholder:text-zinc-500 focus:border-zinc-500 focus:ring-2 focus:ring-zinc-900/10 lg:h-9";

const label = "mb-1 block text-[10px] font-medium text-zinc-500";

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
      aria-busy={loading}
      className="rounded-lg border border-zinc-200 bg-white"
    >
      <div className="grid grid-cols-2 gap-2.5 p-3 sm:grid-cols-4 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,0.7fr)_minmax(0,0.9fr)_minmax(0,0.8fr)_minmax(0,0.8fr)_auto] lg:items-end">
        <div className="col-span-2 sm:col-span-2 lg:col-span-1">
          <label htmlFor="filter-search" className={label}>
            Cari entitas atau sales
          </label>
          <input
            id="filter-search"
            type="search"
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Nama entitas atau sales"
            className={control}
          />
        </div>

        <div>
          <label htmlFor="filter-segment" className={label}>
            Segmen
          </label>
          <select
            id="filter-segment"
            value={values.segment}
            onChange={(event) =>
              onChange({ segment: event.target.value as "" | Segment })
            }
            className={control}
          >
            <option value="">Semua</option>
            <option value="B2G">B2G</option>
            <option value="B2B">B2B</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-status" className={label}>
            Status
          </label>
          <select
            id="filter-status"
            value={values.status}
            onChange={(event) =>
              onChange({ status: event.target.value as "" | VisitStatus })
            }
            className={control}
          >
            <option value="">Semua</option>
            <option value="VISITED">Dikunjungi</option>
            <option value="NOT_VISITED">Belum dikunjungi</option>
          </select>
        </div>

        <div>
          <label htmlFor="filter-from" className={label}>
            Dari
          </label>
          <input
            id="filter-from"
            type="date"
            value={values.from}
            max={values.to || undefined}
            onChange={(event) => onChange({ from: event.target.value })}
            className={`${control} font-mono tabular-nums`}
          />
        </div>

        <div>
          <label htmlFor="filter-to" className={label}>
            Sampai
          </label>
          <input
            id="filter-to"
            type="date"
            value={values.to}
            min={values.from || undefined}
            onChange={(event) => onChange({ to: event.target.value })}
            className={`${control} font-mono tabular-nums`}
          />
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={activeCount === 0}
          className="col-span-2 inline-flex h-11 items-center justify-center rounded-md border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-not-allowed disabled:opacity-40 sm:col-span-2 lg:col-span-1 lg:h-9"
        >
          Reset{activeCount > 0 ? ` (${activeCount})` : ""}
        </button>
      </div>
    </section>
  );
}
