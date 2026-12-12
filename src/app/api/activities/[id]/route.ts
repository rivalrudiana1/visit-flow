import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import {
  activityIdSchema,
  updateActivityStatusSchema,
} from "@/lib/validators";
import type { Activity } from "@/types";

const UNAUTHORIZED = "Sesi tidak valid atau tidak ditemukan.";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getSession(request);
  if (!session) {
    return NextResponse.json({ error: UNAUTHORIZED }, { status: 401 });
  }

  const { id: rawId } = await params;
  const id = activityIdSchema.safeParse(rawId);
  if (!id.success) {
    return NextResponse.json(
      { error: id.error.issues[0]?.message ?? "ID aktivitas tidak valid." },
      { status: 400 },
    );
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Body request tidak valid." },
      { status: 400 },
    );
  }

  const parsed = updateActivityStatusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid." },
      { status: 400 },
    );
  }

  try {
    const db = await getDb();
    const updated = await db
      .collection<Activity>("activities")
      .findOneAndUpdate(
        { id: id.data },
        { $set: { status: parsed.data.status, updatedAt: new Date() } },
        { returnDocument: "after", projection: { _id: 0 } },
      );

    if (!updated) {
      return NextResponse.json(
        { error: "Aktivitas tidak ditemukan." },
        { status: 404 },
      );
    }

    return NextResponse.json({ data: updated });
  } catch (error) {
    console.error("Gagal memperbarui aktivitas:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 },
    );
  }
}
