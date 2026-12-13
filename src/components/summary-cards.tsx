import type { ActivitySummary } from "@/types";

const cards = [
  {
    key: "total",
    label: "Total Rencana",
    code: "TOTAL",
    hint: "Sesuai filter aktif",
    dot: "bg-zinc-400",
  },
  {
    key: "visited",
    label: "Sudah Dikunjungi",
    code: "VISITED",
    hint: "Kunjungan selesai",
    dot: "bg-emerald-500",
  },
  {
    key: "notVisited",
    label: "Belum Dikunjungi",
    code: "NOT_VISITED",
    hint: "Perlu tindak lanjut",
    dot: "bg-amber-500",
  },
] as const;

export function SummaryCards({
  summary,
  loading,
}: {
  summary: ActivitySummary | null;
  loading: boolean;
}) {
  return (
    <section
      aria-label="Ringkasan kunjungan"
      aria-busy={loading}
      className="grid grid-cols-3 overflow-hidden rounded-lg border border-zinc-200 bg-white"
    >
      {cards.map((card, index) => {
        const value = summary ? summary[card.key] : null;

        return (
          <div
            key={card.key}
            className={`flex h-full min-w-0 flex-col px-3 py-3.5 sm:px-5 sm:py-4 ${
              index > 0 ? "border-l border-zinc-200" : ""
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="text-[11px] font-medium leading-4 text-zinc-500 sm:text-xs">
                {card.label}
              </p>
              <span className="hidden font-mono text-[9px] uppercase tracking-[0.08em] text-zinc-500 sm:block">
                {card.code}
              </span>
            </div>

            {value === null ? (
              <span className="mt-auto block h-8 w-12 animate-pulse rounded bg-zinc-100" />
            ) : (
              <p className="mt-auto pt-1.5 font-mono text-[28px] font-semibold leading-none tracking-tight tabular-nums text-zinc-900 sm:text-4xl">
                {value}
              </p>
            )}

            <p className="mt-2 flex items-center gap-1.5 text-[10px] leading-4 text-zinc-500 sm:text-[11px]">
              <span className={`size-1.5 shrink-0 rounded-full ${card.dot}`} />
              <span className="truncate">{card.hint}</span>
            </p>
          </div>
        );
      })}
    </section>
  );
}
