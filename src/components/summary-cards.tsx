import { CalendarDays, CircleCheck, CircleDashed } from "lucide-react";
import type { ActivitySummary } from "@/types";

const cards = [
  {
    key: "total",
    label: "Total Kunjungan",
    hint: "Pada filter aktif",
    icon: CalendarDays,
    dot: "bg-zinc-400",
    iconClass: "text-zinc-400",
  },
  {
    key: "visited",
    label: "Sudah Dikunjungi",
    hint: "Kunjungan selesai",
    icon: CircleCheck,
    dot: "bg-emerald-500",
    iconClass: "text-emerald-500",
  },
  {
    key: "notVisited",
    label: "Belum Dikunjungi",
    hint: "Menunggu tindak lanjut",
    icon: CircleDashed,
    dot: "bg-amber-500",
    iconClass: "text-amber-500",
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
      className="grid gap-3 sm:grid-cols-3"
    >
      {cards.map((card) => {
        const Icon = card.icon;
        const value = summary ? summary[card.key] : null;

        return (
          <div
            key={card.key}
            className="rounded-lg border border-zinc-200 bg-white p-4 sm:p-5"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-xs font-medium text-zinc-500">{card.label}</p>
              <Icon className={`size-4 ${card.iconClass}`} aria-hidden />
            </div>

            {value === null ? (
              <div className="mt-3 h-8 w-14 animate-pulse rounded bg-zinc-100" />
            ) : (
              <p className="mt-2 font-mono text-3xl font-semibold tabular-nums tracking-tight text-zinc-900">
                {value}
              </p>
            )}

            <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-zinc-500">
              <span className={`size-1.5 rounded-full ${card.dot}`} />
              {card.hint}
            </div>
          </div>
        );
      })}
    </section>
  );
}
