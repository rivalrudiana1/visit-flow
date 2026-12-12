import { z } from "zod";

const dateOnly = z
  .string("Tanggal harus berformat YYYY-MM-DD.")
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Tanggal harus berformat YYYY-MM-DD.")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value
    );
  }, "Tanggal tidak valid.");

export const segmentSchema = z.enum(
  ["B2G", "B2B"],
  "Segment harus B2G atau B2B.",
);

export const activityStatusSchema = z.enum(
  ["VISITED", "NOT_VISITED"],
  "Status harus VISITED atau NOT_VISITED.",
);

export const createActivitySchema = z.object({
  entityId: z
    .string("Entity wajib dipilih.")
    .trim()
    .min(1, "Entity wajib dipilih."),
  segment: segmentSchema,
  visitDate: dateOnly,
  salesName: z
    .string("Nama sales wajib diisi.")
    .trim()
    .min(2, "Nama sales minimal 2 karakter."),
});

export const updateActivityStatusSchema = z.object({
  status: activityStatusSchema,
});

export const activityIdSchema = z
  .string()
  .regex(/^act-[A-Za-z0-9_-]{1,64}$/, "ID aktivitas tidak valid.");

export const activityQuerySchema = z
  .object({
    segment: segmentSchema.optional(),
    status: activityStatusSchema.optional(),
    from: dateOnly.optional(),
    to: dateOnly.optional(),
    search: z
      .string("Pencarian harus berupa teks.")
      .trim()
      .max(100, "Pencarian maksimal 100 karakter.")
      .optional(),
  })
  .refine(
    (query) => !query.from || !query.to || query.from <= query.to,
    "Tanggal awal tidak boleh melebihi tanggal akhir.",
  );

export const entityQuerySchema = z.object({
  segment: segmentSchema.optional(),
  search: z
    .string("Pencarian harus berupa teks.")
    .trim()
    .max(100, "Pencarian maksimal 100 karakter.")
    .optional(),
});
