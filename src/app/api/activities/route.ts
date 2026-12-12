import type { Filter } from "mongodb";
import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import {
  activityQuerySchema,
  createActivitySchema,
} from "@/lib/validators";
import type { Activity, ActivitySummary, Entity } from "@/types";

const UNAUTHORIZED = "Sesi tidak valid atau tidak ditemukan.";

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  const session = await getSession(request);
  if (!session) {
    return NextResponse.json({ error: UNAUTHORIZED }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const parsed = activityQuerySchema.safeParse({
    segment: searchParams.get("segment") ?? undefined,
    status: searchParams.get("status") ?? undefined,
    from: searchParams.get("from") ?? undefined,
    to: searchParams.get("to") ?? undefined,
    search: searchParams.get("search") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Parameter tidak valid." },
      { status: 400 },
    );
  }

  const { segment, status, from, to, search } = parsed.data;
  const filter: Filter<Activity> = {};

  if (segment) {
    filter.segment = segment;
  }
  if (status) {
    filter.status = status;
  }
  if (from || to) {
    filter.visitDate = {
      ...(from && { $gte: from }),
      ...(to && { $lte: to }),
    };
  }
  if (search) {
    const regex = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ entityName: regex }, { salesName: regex }];
  }

  try {
    const db = await getDb();
    const [result] = await db
      .collection<Activity>("activities")
      .aggregate<{ data: Activity[]; summary: ActivitySummary[] }>([
        { $match: filter },
        {
          $facet: {
            data: [
              { $sort: { visitDate: -1, createdAt: -1 } },
              { $project: { _id: 0 } },
            ],
            summary: [
              {
                $group: {
                  _id: null,
                  total: { $sum: 1 },
                  visited: {
                    $sum: { $cond: [{ $eq: ["$status", "VISITED"] }, 1, 0] },
                  },
                  notVisited: {
                    $sum: { $cond: [{ $eq: ["$status", "NOT_VISITED"] }, 1, 0] },
                  },
                },
              },
              { $project: { _id: 0 } },
            ],
          },
        },
      ])
      .toArray();

    return NextResponse.json({
      data: result?.data ?? [],
      summary:
        result?.summary[0] ?? { total: 0, visited: 0, notVisited: 0 },
    });
  } catch (error) {
    console.error("Gagal mengambil aktivitas:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  const session = await getSession(request);
  if (!session) {
    return NextResponse.json({ error: UNAUTHORIZED }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { error: "Body request tidak valid." },
      { status: 400 },
    );
  }

  const parsed = createActivitySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Data tidak valid." },
      { status: 400 },
    );
  }

  const { entityId, segment, visitDate, salesName } = parsed.data;

  try {
    const db = await getDb();
    const entities = db.collection<Entity>("entities");
    const activities = db.collection<Activity>("activities");

    let entityName: string;
    let entityType: string;
    let entityRegion: string;

    const entity = await entities.findOne({ id: entityId });
    if (entity) {
      if (entity.segment !== segment) {
        return NextResponse.json(
          { error: "Segment tidak sesuai dengan data entitas." },
          { status: 400 },
        );
      }
      entityName = entity.name;
      entityType = entity.type;
      entityRegion = entity.region;
    } else {
      const history = await activities.findOne(
        { entityId, segment },
        { sort: { visitDate: -1, createdAt: -1 } },
      );

      if (!history) {
        return NextResponse.json(
          {
            error:
              "Entitas tidak ditemukan pada master maupun riwayat kunjungan.",
          },
          { status: 404 },
        );
      }

      entityName = history.entityName;
      entityType = history.entityType;
      entityRegion = history.entityRegion;
    }

    const now = new Date();
    const activity: Activity = {
      id: `act-${randomUUID()}`,
      entityId,
      entityName,
      entityType,
      entityRegion,
      segment,
      visitDate,
      status: "NOT_VISITED",
      salesName,
      createdAt: now,
      updatedAt: now,
    };

    await activities.insertOne({ ...activity });

    return NextResponse.json({ data: activity }, { status: 201 });
  } catch (error) {
    console.error("Gagal membuat aktivitas:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 },
    );
  }
}
