"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/toast";
import { Spinner } from "@/components/ui";
import { ApiError, apiFetch, isAbortError } from "@/lib/api";
import type { EntityOption, Segment } from "@/types";

type FormErrors = {
  entity?: string;
  visitDate?: string;
  salesName?: string;
};

function todayISO(): string {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 10);
}

const field =
  "h-11 w-full rounded-md border border-zinc-200 bg-white px-2.5 text-xs text-zinc-900 outline-none transition-colors placeholder:text-zinc-500 focus:border-zinc-500 focus:ring-2 focus:ring-zinc-900/10 lg:h-9";
const fieldError = "border-red-300 focus:border-red-400 focus:ring-red-100";
const label = "mb-1 block text-[10px] font-medium text-zinc-500";

export function CreateActivityModal({
  defaultSalesName,
  onClose,
  onCreated,
}: {
  defaultSalesName: string;
  onClose: () => void;
  onCreated: (entityName: string) => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [segment, setSegment] = useState<Segment>("B2G");
  const [search, setSearch] = useState("");
  const [entities, setEntities] = useState<EntityOption[]>([]);
  const [selected, setSelected] = useState<EntityOption | null>(null);
  const [entityLoading, setEntityLoading] = useState(true);
  const [entityError, setEntityError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const [visitDate, setVisitDate] = useState(todayISO);
  const [salesName, setSalesName] = useState(defaultSalesName);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    const previouslyFocused = document.activeElement;
    dialog.showModal();
    dialog.querySelector<HTMLInputElement>("#entity-search")?.focus();

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus();
      }
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setEntityLoading(true);
      setEntityError(null);

      try {
        const params = new URLSearchParams({ segment });
        if (search.trim()) {
          params.set("search", search.trim());
        }

        const payload = await apiFetch<{ data: EntityOption[] }>(
          `/api/entities?${params.toString()}`,
          { signal: controller.signal },
        );
        setEntities(payload.data);
      } catch (error) {
        if (isAbortError(error)) {
          return;
        }
        if (error instanceof ApiError && error.status === 401) {
          router.replace("/login");
          return;
        }
        setEntities([]);
        setEntityError(
          error instanceof Error
            ? error.message
            : "Gagal memuat daftar entitas.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setEntityLoading(false);
        }
      }
    }, 250);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [segment, search, retryKey, router]);

  function changeSegment(next: Segment) {
    setSegment(next);
    setSelected(null);
    setEntities([]);
    setEntityError(null);
    setEntityLoading(true);
    setErrors((current) => ({ ...current, entity: undefined }));
  }

  function validate(): boolean {
    const next: FormErrors = {};

    if (!selected) {
      next.entity = "Pilih entitas terlebih dahulu.";
    }
    if (!visitDate) {
      next.visitDate = "Tanggal kunjungan wajib diisi.";
    }

    const name = salesName.trim();
    if (!name) {
      next.salesName = "Nama sales wajib diisi.";
    } else if (name.length < 2) {
      next.salesName = "Nama sales minimal 2 karakter.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitError(null);

    if (!validate() || !selected) {
      return;
    }

    setSubmitting(true);

    try {
      await apiFetch("/api/activities", {
        method: "POST",
        body: JSON.stringify({
          entityId: selected.id,
          segment,
          visitDate,
          salesName: salesName.trim(),
        }),
      });
      onCreated(selected.name);
    } catch (error) {
      if (error instanceof ApiError && error.status === 401) {
        router.replace("/login");
        return;
      }
      const message =
        error instanceof ApiError
          ? error.message
          : "Tidak dapat terhubung ke server. Silakan coba lagi.";
      setSubmitError(message);
      toast.push(message, "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="create-activity-title"
      aria-describedby="create-activity-desc"
      onClose={onClose}
      onCancel={(event) => {
        event.preventDefault();
        if (!submitting) {
          onClose();
        }
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-lg border border-zinc-200 bg-white p-0 text-zinc-900"
    >
      <div className="flex items-start justify-between gap-4 border-b border-zinc-200 px-5 py-4">
        <div>
          <h2
            id="create-activity-title"
            className="text-sm font-semibold tracking-tight text-zinc-900"
          >
            Tambah Rencana Kunjungan
          </h2>
          <p
            id="create-activity-desc"
            className="mt-0.5 text-[11px] text-zinc-500"
          >
            Pilih entitas, tanggal, dan sales yang bertugas.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          disabled={submitting}
          aria-label="Tutup"
          className="-mr-1 -mt-1 flex size-9 shrink-0 items-center justify-center rounded text-lg leading-none text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          ×
        </button>
      </div>

      <form noValidate onSubmit={handleSubmit}>
        <div className="space-y-5 px-5 py-4">
          <fieldset>
            <legend className={label}>Segmen</legend>
            <div className="grid grid-cols-2 gap-2">
              {(["B2G", "B2B"] as const).map((option) => {
                const active = segment === option;
                return (
                  <button
                    key={option}
                    type="button"
                    aria-pressed={active}
                    onClick={() => changeSegment(option)}
                    className={`flex h-11 flex-col items-start justify-center rounded-md border px-3 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 ${
                      active
                        ? "border-zinc-900 bg-zinc-900 text-white"
                        : "border-zinc-200 bg-white text-zinc-900 hover:border-zinc-300 hover:bg-zinc-50"
                    }`}
                  >
                    <span className="font-mono text-xs font-medium">
                      {option}
                    </span>
                    <span
                      className={`text-[10px] ${
                        active ? "text-zinc-400" : "text-zinc-500"
                      }`}
                    >
                      {option === "B2G" ? "Pemerintah" : "Bisnis"}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor="entity-search" className={label}>
              Entitas
            </label>
            <input
              id="entity-search"
              type="search"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setEntityError(null);
                setEntityLoading(true);
              }}
              placeholder="Cari nama entitas"
              aria-invalid={Boolean(errors.entity)}
              aria-describedby={`entity-help${errors.entity ? " entity-error" : ""}`}
              className={`${field} ${errors.entity ? fieldError : ""}`}
            />

            <div
              id="entity-results"
              className="mt-2 max-h-44 overflow-y-auto rounded-md border border-zinc-200"
            >
              {entityLoading ? (
                <div className="flex items-center justify-center gap-2 px-3 py-6 text-[11px] text-zinc-500">
                  <Spinner className="size-3 text-zinc-500" />
                  Mencari entitas...
                </div>
              ) : entityError ? (
                <div className="flex flex-col items-center gap-2 px-4 py-5 text-center">
                  <p className="text-[11px] text-red-600">{entityError}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setEntityLoading(true);
                      setRetryKey((key) => key + 1);
                    }}
                    className="text-[11px] font-medium text-zinc-700 underline underline-offset-2"
                  >
                    Coba lagi
                  </button>
                </div>
              ) : entities.length === 0 ? (
                <p className="px-3 py-6 text-center text-[11px] text-zinc-500">
                  Entitas tidak ditemukan untuk segmen ini.
                </p>
              ) : (
                entities.map((entity) => {
                  const active = selected?.id === entity.id;
                  return (
                    <button
                      key={entity.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => {
                        setSelected(entity);
                        setErrors((current) => ({
                          ...current,
                          entity: undefined,
                        }));
                      }}
                      className={`flex w-full items-center justify-between gap-3 border-b border-zinc-100 px-3 py-2.5 text-left transition-colors last:border-0 ${
                        active ? "bg-zinc-50" : "hover:bg-zinc-50"
                      }`}
                    >
                      <span className="min-w-0">
                        <span className="block text-xs font-medium text-zinc-900">
                          {entity.name}
                          <span className="font-normal text-zinc-500">
                            {" "}
                            — {entity.type} • {entity.region}
                          </span>
                        </span>
                        <span className="mt-1 flex items-center gap-2">
                          <span className="font-mono text-[9px] uppercase tracking-[0.06em] text-zinc-500">
                            {entity.segment}
                          </span>
                          {entity.source === "HISTORY" && (
                            <span className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.06em] text-zinc-500">
                              Riwayat
                            </span>
                          )}
                        </span>
                      </span>
                      {active && (
                        <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.08em] text-zinc-500">
                          Dipilih
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {errors.entity && (
              <p id="entity-error" className="mt-1.5 text-[11px] text-red-600">
                {errors.entity}
              </p>
            )}
            <p id="entity-help" className="mt-1.5 text-[11px] text-zinc-500">
              Pilih dari master entitas atau riwayat kunjungan.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="visit-date" className={label}>
                Tanggal kunjungan
              </label>
              <input
                id="visit-date"
                type="date"
                value={visitDate}
                onChange={(event) => setVisitDate(event.target.value)}
                aria-invalid={Boolean(errors.visitDate)}
                aria-describedby={
                  errors.visitDate ? "visit-date-error" : undefined
                }
                className={`${field} font-mono tabular-nums ${
                  errors.visitDate ? fieldError : ""
                }`}
              />
              {errors.visitDate && (
                <p
                  id="visit-date-error"
                  className="mt-1.5 text-[11px] text-red-600"
                >
                  {errors.visitDate}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="sales-name" className={label}>
                Nama sales
              </label>
              <input
                id="sales-name"
                type="text"
                value={salesName}
                onChange={(event) => setSalesName(event.target.value)}
                placeholder="Nama sales"
                aria-invalid={Boolean(errors.salesName)}
                aria-describedby={
                  errors.salesName ? "sales-name-error" : undefined
                }
                className={`${field} ${
                  errors.salesName ? fieldError : ""
                }`}
              />
              {errors.salesName && (
                <p
                  id="sales-name-error"
                  className="mt-1.5 text-[11px] text-red-600"
                >
                  {errors.salesName}
                </p>
              )}
            </div>
          </div>

          {submitError && (
            <p
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-[11px] leading-5 text-red-700"
            >
              {submitError}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-zinc-200 px-5 py-3">
          <p className="mr-auto hidden text-[10px] text-zinc-500 sm:block">
            Status awal: belum dikunjungi
          </p>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="inline-flex h-11 items-center rounded-md border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-not-allowed disabled:opacity-50 lg:h-9"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className="inline-flex h-11 items-center gap-1.5 rounded-md bg-zinc-900 px-3.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 disabled:cursor-not-allowed disabled:opacity-60 lg:h-9"
          >
            {submitting && <Spinner />}
            Simpan Kunjungan
          </button>
        </div>
      </form>
    </dialog>
  );
}
