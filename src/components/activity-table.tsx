"use client";

import type { Activity, Segment, VisitStatus } from "@/types";
import { Spinner } from "@/components/ui";

const segmentDot: Record<Segment, string> = {
  B2G: "bg-sky-500",
  B2B: "bg-zinc-500",
};

const statusStyle: Record<VisitStatus, string> = {
  VISITED: "border-emerald-200 bg-emerald-50 text-emerald-700",
  NOT_VISITED: "border-amber-200 bg-amber-50 text-amber-700",
};

const statusDot: Record<VisitStatus, string> = {
  VISITED: "bg-emerald-500",
  NOT_VISITED: "bg-amber-500",
};

function SegmentBadge({ segment }: { segment: Segment }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2 py-1 font-mono text-[10px] font-medium leading-none text-zinc-600">
      <span className={`size-1.5 rounded-full ${segmentDot[segment]}`} />
      {segment}
    </span>
  );
}

function StatusBadge({ status }: { status: VisitStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-1 text-[10px] font-medium leading-none ${statusStyle[status]}`}
    >
      <span className={`size-1.5 rounded-full ${statusDot[status]}`} />
      {status === "VISITED" ? "Dikunjungi" : "Belum dikunjungi"}
    </span>
  );
}

function ToggleButton({
  activity,
  pending,
  disabled,
  onToggle,
  fullWidth = false,
}: {
  activity: Activity;
  pending: boolean;
  disabled: boolean;
  onToggle: (activity: Activity) => void;
  fullWidth?: boolean;
}) {
  const target =
    activity.status === "VISITED" ? "belum dikunjungi" : "dikunjungi";

  return (
    <button
      type="button"
      onClick={() => onToggle(activity)}
      disabled={disabled}
      aria-label={`Tandai ${activity.entityName} sebagai ${target}`}
      className={`inline-flex h-11 items-center justify-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2.5 text-[11px] font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-not-allowed disabled:opacity-50 lg:h-8 ${
        fullWidth ? "w-full" : ""
      }`}
    >
      {pending ? (
        <>
          <Spinner className="size-3" />
          Menyimpan
        </>
      ) : activity.status === "VISITED" ? (
        "Tandai belum"
      ) : (
        "Tandai dikunjungi"
      )}
    </button>
  );
}

function SkeletonRows() {
  return (
    <>
      <div className="hidden md:block">
        <table className="w-full min-w-[760px] border-collapse">
          <tbody>
            {Array.from({ length: 5 }).map((_, rowIndex) => (
              <tr
                key={rowIndex}
                className="border-b border-zinc-100 last:border-0"
              >
                {[52, 16, 30, 22, 26, 18].map((width, cellIndex) => (
                  <td key={cellIndex} className="px-4 py-4">
                    <div
                      className="h-3 animate-pulse rounded bg-zinc-100"
                      style={{ width: `${width}%` }}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-zinc-100 md:hidden">
        {Array.from({ length: 3 }).map((_, index) => (
          <div key={index} className="space-y-3 p-4">
            <div className="h-4 w-2/3 animate-pulse rounded bg-zinc-100" />
            <div className="h-3 w-1/2 animate-pulse rounded bg-zinc-100" />
            <div className="h-8 w-full animate-pulse rounded bg-zinc-100" />
          </div>
        ))}
      </div>
    </>
  );
}

export function ActivityTable({
  activities,
  loading,
  pendingId,
  filtered,
  onToggle,
  onReset,
}: {
  activities: Activity[];
  loading: boolean;
  pendingId: string | null;
  filtered: boolean;
  onToggle: (activity: Activity) => void;
  onReset: () => void;
}) {
  const initialLoading = loading && activities.length === 0;

  return (
    <section
      aria-label="Daftar kunjungan"
      aria-busy={loading}
      className="overflow-hidden rounded-lg border border-zinc-200 bg-white"
    >
      <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-4 py-3">
        <div>
          <h2 className="text-sm font-semibold tracking-tight text-zinc-900">
            Daftar Kunjungan
          </h2>
          <p className="mt-0.5 text-[11px] text-zinc-500" aria-live="polite">
            {initialLoading
              ? "Memuat data kunjungan..."
              : loading
                ? "Memperbarui data kunjungan..."
                : `${activities.length} rencana ditampilkan`}
          </p>
        </div>

        <div className="flex items-center gap-2 text-[10px] text-zinc-500">
          {loading && <Spinner className="size-3 text-zinc-500" />}
          <span className="hidden font-mono uppercase tracking-[0.08em] sm:block">
            Terbaru di atas
          </span>
        </div>
      </div>

      {initialLoading ? (
        <SkeletonRows />
      ) : activities.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
          <span className="flex size-9 items-center justify-center rounded-md border border-zinc-200 bg-zinc-50 font-mono text-sm text-zinc-500">
            0
          </span>
          <h3 className="mt-3 text-sm font-medium text-zinc-900">
            {filtered
              ? "Tidak ada kunjungan yang cocok"
              : "Belum ada rencana kunjungan"}
          </h3>
          <p className="mt-1 max-w-sm text-xs leading-5 text-zinc-500">
            {filtered
              ? "Coba ubah kata kunci, segmen, status, atau rentang tanggal."
              : "Tambahkan rencana pertama melalui tombol Rencana Kunjungan di header."}
          </p>
          {filtered && (
            <button
              type="button"
              onClick={onReset}
              className="mt-4 inline-flex h-11 items-center rounded-md border border-zinc-200 bg-white px-2.5 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 lg:h-8"
            >
              Reset filter
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <caption className="sr-only">
                Daftar rencana kunjungan sales
              </caption>
              <thead>
                <tr className="border-b border-zinc-200 bg-zinc-50 text-[10px] font-medium text-zinc-500">
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Entitas
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Segmen
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Sales
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Tanggal
                  </th>
                  <th scope="col" className="px-4 py-2.5 font-medium">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right font-medium">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {activities.map((activity) => (
                  <tr
                    key={activity.id}
                    className="border-b border-zinc-100 transition-colors last:border-0 hover:bg-zinc-50/70"
                  >
                    <td className="px-4 py-3.5">
                      <p className="text-[13px] font-medium text-zinc-900">
                        {activity.entityName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-zinc-500">
                        {activity.entityType} · {activity.entityRegion}
                      </p>
                    </td>
                    <td className="px-4 py-3.5">
                      <SegmentBadge segment={activity.segment} />
                    </td>
                    <td className="px-4 py-3.5 text-xs text-zinc-700">
                      {activity.salesName}
                    </td>
                    <td className="px-4 py-3.5">
                      <time
                        dateTime={activity.visitDate}
                        className="font-mono text-[11px] tabular-nums text-zinc-700"
                      >
                        {activity.visitDate}
                      </time>
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={activity.status} />
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <ToggleButton
                        activity={activity}
                        pending={pendingId === activity.id}
                        disabled={pendingId !== null}
                        onToggle={onToggle}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="divide-y divide-zinc-100 md:hidden">
            {activities.map((activity) => (
              <article key={activity.id} className="p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-zinc-900">
                      {activity.entityName}
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-500">
                      {activity.entityType} · {activity.entityRegion}
                    </p>
                  </div>
                  <StatusBadge status={activity.status} />
                </div>

                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5">
                  <div>
                    <dt className="text-[10px] text-zinc-500">Segmen</dt>
                    <dd className="mt-1">
                      <SegmentBadge segment={activity.segment} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] text-zinc-500">Tanggal</dt>
                    <dd className="mt-1">
                      <time
                        dateTime={activity.visitDate}
                        className="font-mono text-[11px] tabular-nums text-zinc-700"
                      >
                        {activity.visitDate}
                      </time>
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-[10px] text-zinc-500">Sales</dt>
                    <dd className="mt-1 text-xs text-zinc-700">
                      {activity.salesName}
                    </dd>
                  </div>
                </dl>

                <div className="mt-3">
                  <ToggleButton
                    activity={activity}
                    pending={pendingId === activity.id}
                    disabled={pendingId !== null}
                    onToggle={onToggle}
                    fullWidth
                  />
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
