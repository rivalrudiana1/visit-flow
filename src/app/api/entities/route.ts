import type { Filter } from "mongodb";
import { NextResponse, type NextRequest } from "next/server";
import { getSession } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import { entityQuerySchema } from "@/lib/validators";
import type { Activity, Entity, EntityOption } from "@/types";

const UNAUTHORIZED = "Sesi tidak valid atau tidak ditemukan.";

type HistoryEntity = Omit<EntityOption, "source">;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(request: NextRequest) {
  const session = await getSession(request);
  if (!session) {
    return NextResponse.json({ error: UNAUTHORIZED }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const parsed = entityQuerySchema.safeParse({
    segment: searchParams.get("segment") ?? undefined,
    search: searchParams.get("search") ?? undefined,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Parameter tidak valid." },
      { status: 400 },
    );
  }

  const { segment, search } = parsed.data;

  try {
    const db = await getDb();
    const regex = search ? new RegExp(escapeRegex(search), "i") : null;

    const masterFilter: Filter<Entity> = {};
    if (segment) {
      masterFilter.segment = segment;
    }
    if (regex) {
      masterFilter.name = regex;
    }

    const masterDocs = await db
      .collection<Entity>("entities")
      .find(masterFilter)
      .sort({ name: 1, type: 1 })
      .toArray();

    const seen = new Set<string>();
    const master: EntityOption[] = [];
    for (const entity of masterDocs) {
      const key = `${entity.name}\u0000${entity.type}\u0000${entity.segment}`;
      if (seen.has(key)) {
        continue;
      }
      seen.add(key);
      master.push({
        id: entity.id,
        name: entity.name,
        type: entity.type,
        segment: entity.segment,
        region: entity.region,
        source: "MASTER",
      });
    }

    if (master.length > 0) {
      return NextResponse.json({ data: master });
    }

    const historyFilter: Filter<Activity> = {};
    if (segment) {
      historyFilter.segment = segment;
    }
    if (regex) {
      historyFilter.entityName = regex;
    }

    const historyDocs = await db
      .collection<Activity>("activities")
      .aggregate<HistoryEntity>([
        { $match: historyFilter },
        { $sort: { visitDate: -1, createdAt: -1 } },
        {
          $group: {
            _id: {
              name: "$entityName",
              type: "$entityType",
              segment: "$segment",
            },
            id: { $first: "$entityId" },
            name: { $first: "$entityName" },
            type: { $first: "$entityType" },
            segment: { $first: "$segment" },
            region: { $first: "$entityRegion" },
          },
        },
        { $project: { _id: 0 } },
        { $sort: { name: 1, type: 1 } },
      ])
      .toArray();

    const history: EntityOption[] = historyDocs.map((entity) => ({
      ...entity,
      source: "HISTORY",
    }));

    return NextResponse.json({ data: history });
  } catch (error) {
    console.error("Gagal mengambil entitas:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 },
    );
  }
}
