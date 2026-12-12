import { NextRequest } from "next/server";
import type { Db } from "mongodb";
import {
  GET as getActivities,
  POST as postActivity,
} from "@/app/api/activities/route";
import { PATCH as patchActivity } from "@/app/api/activities/[id]/route";
import { GET as getEntities } from "@/app/api/entities/route";
import { signToken } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import type {
  Activity,
  ActivitySummary,
  Entity,
  EntityOption,
  Segment,
  VisitStatus,
} from "@/types";

jest.setTimeout(30_000);

const baseUrl = "http://localhost:3000";
const unauthorizedMessage = "Sesi tidak valid atau tidak ditemukan.";

type ActivityListBody = { data: Activity[]; summary: ActivitySummary };
type EntityListBody = { data: EntityOption[] };
type ActivityBody = { data: Activity };
type ErrorBody = { error: string };

const epoch = new Date("2026-03-01T00:00:00.000Z");

function activity(
  id: string,
  entityId: string,
  entityName: string,
  entityType: string,
  entityRegion: string,
  segment: Segment,
  visitDate: string,
  status: VisitStatus,
  salesName: string,
  createdAt: string,
): Activity {
  return {
    id,
    entityId,
    entityName,
    entityType,
    entityRegion,
    segment,
    visitDate,
    status,
    salesName,
    createdAt: new Date(createdAt),
    updatedAt: new Date(createdAt),
  };
}

const masterEntities: Entity[] = [
  {
    id: "ent-test-1",
    name: "Kantor Alpha",
    type: "Instansi",
    segment: "B2G",
    region: "Bandung",
    createdAt: epoch,
  },
  {
    id: "ent-test-2",
    name: "Toko Beta",
    type: "Perusahaan",
    segment: "B2B",
    region: "Jakarta",
    createdAt: epoch,
  },
  {
    id: "ent-test-3",
    name: "Mitra Gamma",
    type: "Instansi",
    segment: "B2G",
    region: "Bandung",
    createdAt: epoch,
  },
  {
    id: "ent-test-3-dup",
    name: "Mitra Gamma",
    type: "Instansi",
    segment: "B2G",
    region: "Bandung",
    createdAt: epoch,
  },
  {
    id: "ent-test-4",
    name: "Mitra Gamma",
    type: "Perusahaan",
    segment: "B2B",
    region: "Cimahi",
    createdAt: epoch,
  },
];

const activityFixtures: Activity[] = [
  activity(
    "act-t001",
    "ent-test-1",
    "Kantor Alpha",
    "Instansi",
    "Bandung",
    "B2G",
    "2026-04-01",
    "VISITED",
    "Budi Santoso",
    "2026-04-01T08:00:00.000Z",
  ),
  activity(
    "act-t002",
    "ent-test-2",
    "Toko Beta",
    "Perusahaan",
    "Jakarta",
    "B2B",
    "2026-04-03",
    "NOT_VISITED",
    "Siti Rahma",
    "2026-04-03T08:00:00.000Z",
  ),
  activity(
    "act-t003",
    "ent-test-3",
    "Mitra Gamma",
    "Instansi",
    "Bandung",
    "B2G",
    "2026-04-05",
    "VISITED",
    "Andi Pratama",
    "2026-04-05T08:00:00.000Z",
  ),
  activity(
    "act-t004",
    "ent-test-4",
    "Mitra Gamma",
    "Perusahaan",
    "Cimahi",
    "B2B",
    "2026-04-05",
    "NOT_VISITED",
    "Siti Rahma",
    "2026-04-05T09:00:00.000Z",
  ),
  activity(
    "act-t005",
    "ent-test-history",
    "Klinik Delta",
    "Klinik",
    "Bandung",
    "B2B",
    "2026-04-08",
    "VISITED",
    "Budi Santoso",
    "2026-04-08T08:00:00.000Z",
  ),
  activity(
    "act-t006",
    "ent-test-1",
    "Kantor Alpha",
    "Instansi",
    "Bandung",
    "B2G",
    "2026-04-10",
    "NOT_VISITED",
    "Budi Santoso",
    "2026-04-10T08:00:00.000Z",
  ),
  activity(
    "act-t007",
    "ent-test-2",
    "Toko Beta",
    "Perusahaan",
    "Jakarta",
    "B2B",
    "2026-04-12",
    "VISITED",
    "Andi Pratama",
    "2026-04-12T08:00:00.000Z",
  ),
  activity(
    "act-t008",
    "ent-test-history",
    "Klinik Delta",
    "Klinik",
    "Bandung",
    "B2B",
    "2026-04-08",
    "VISITED",
    "Siti Rahma",
    "2026-04-08T09:00:00.000Z",
  ),
];

let db: Db;
let token: string;

function authedRequest(
  path: string,
  init?: { method?: string; body?: string },
): NextRequest {
  return new NextRequest(`${baseUrl}${path}`, {
    ...init,
    headers: { cookie: `visitflow_token=${token}` },
  });
}

async function listActivities(query = ""): Promise<{
  response: Awaited<ReturnType<typeof getActivities>>;
  body: ActivityListBody;
}> {
  const response = await getActivities(
    authedRequest(`/api/activities${query}`),
  );
  return { response, body: (await response.json()) as ActivityListBody };
}

async function createActivity(body: unknown): Promise<{
  response: Awaited<ReturnType<typeof postActivity>>;
  body: ActivityBody & ErrorBody;
}> {
  const response = await postActivity(
    authedRequest("/api/activities", {
      method: "POST",
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
  return { response, body: (await response.json()) as ActivityBody & ErrorBody };
}

async function updateStatus(
  id: string,
  body: unknown,
): Promise<{
  response: Awaited<ReturnType<typeof patchActivity>>;
  body: ActivityBody & ErrorBody;
}> {
  const response = await patchActivity(
    authedRequest(`/api/activities/${id}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),
    { params: Promise.resolve({ id }) },
  );
  return { response, body: (await response.json()) as ActivityBody & ErrorBody };
}

async function listEntities(query = ""): Promise<{
  response: Awaited<ReturnType<typeof getEntities>>;
  body: EntityListBody & ErrorBody;
}> {
  const response = await getEntities(
    authedRequest(`/api/entities${query}`),
  );
  return { response, body: (await response.json()) as EntityListBody & ErrorBody };
}

beforeAll(async () => {
  process.env.MONGODB_URI =
    process.env.TEST_MONGODB_URI ?? "mongodb://127.0.0.1:27017";
  process.env.MONGODB_DB = "visit_flow_test";
  process.env.JWT_SECRET = "test-secret";

  try {
    db = await getDb();
  } catch (error) {
    throw new Error(
      `Test integrasi membutuhkan MongoDB di ${process.env.MONGODB_URI}. ` +
        `Jalankan MongoDB terlebih dahulu. Penyebab: ${
          error instanceof Error ? error.message : String(error)
        }`,
    );
  }

  await Promise.all([
    db.collection("users").deleteMany({}),
    db.collection("entities").deleteMany({}),
    db.collection("activities").deleteMany({}),
  ]);

  await Promise.all([
    db.collection<Entity>("entities").insertMany(masterEntities),
    db.collection<Activity>("activities").insertMany(activityFixtures),
  ]);

  token = await signToken({
    sub: "usr-test",
    name: "Penguji Visit Flow",
    email: "test@visitflow.id",
    role: "ADMIN",
  });
});

afterAll(async () => {
  if (db) {
    await Promise.all([
      db.collection("users").deleteMany({}),
      db.collection("entities").deleteMany({}),
      db.collection("activities").deleteMany({}),
    ]);
    await db.client.close();
  }

  const globalMongo = globalThis as typeof globalThis & {
    _mongoClientPromise?: Promise<unknown>;
    _mongoIndexesPromise?: Promise<void>;
  };
  delete globalMongo._mongoClientPromise;
  delete globalMongo._mongoIndexesPromise;
});

describe("proteksi autentikasi endpoint", () => {
  it("menolak semua endpoint tanpa token", async () => {
    const responses = await Promise.all([
      getActivities(new NextRequest(`${baseUrl}/api/activities`)),
      postActivity(
        new NextRequest(`${baseUrl}/api/activities`, {
          method: "POST",
          body: "{}",
        }),
      ),
      getEntities(new NextRequest(`${baseUrl}/api/entities`)),
      patchActivity(
        new NextRequest(`${baseUrl}/api/activities/act-t001`, {
          method: "PATCH",
          body: JSON.stringify({ status: "VISITED" }),
        }),
        { params: Promise.resolve({ id: "act-t001" }) },
      ),
    ]);

    for (const response of responses) {
      expect(response.status).toBe(401);
      await expect(response.json()).resolves.toEqual({
        error: unauthorizedMessage,
      });
    }
  });
});

describe("GET /api/activities", () => {
  it("menggabungkan filter dan menjaga summary konsisten", async () => {
    const queries = [
      "",
      "?segment=B2B",
      "?status=VISITED",
      "?from=2026-04-05&to=2026-04-08",
      "?search=SITI",
      "?segment=B2B&status=VISITED&from=2026-04-05&to=2026-04-08&search=klinik",
    ];

    for (const query of queries) {
      const { response, body } = await listActivities(query);
      expect(response.status).toBe(200);
      expect(body.summary.total).toBe(body.data.length);
      expect(body.summary.visited + body.summary.notVisited).toBe(
        body.summary.total,
      );
    }
  });

  it("mengembalikan seluruh data terurut dari tanggal terbaru", async () => {
    const { body } = await listActivities();
    expect(body.summary).toEqual({ total: 8, visited: 5, notVisited: 3 });
    expect(body.data.map((item) => item.id)).toEqual([
      "act-t007",
      "act-t006",
      "act-t008",
      "act-t005",
      "act-t004",
      "act-t003",
      "act-t002",
      "act-t001",
    ]);
    expect(body.data.every((item) => !("_id" in item))).toBe(true);
  });

  it("memfilter segmen, status, dan rentang tanggal inklusif", async () => {
    const segment = await listActivities("?segment=B2B");
    expect(segment.body.summary).toEqual({
      total: 5,
      visited: 3,
      notVisited: 2,
    });

    const status = await listActivities("?status=NOT_VISITED");
    expect(status.body.summary).toEqual({
      total: 3,
      visited: 0,
      notVisited: 3,
    });

    const range = await listActivities(
      "?from=2026-04-05&to=2026-04-08",
    );
    expect(range.body.summary).toEqual({
      total: 4,
      visited: 3,
      notVisited: 1,
    });
    expect(
      range.body.data.every(
        (item) => item.visitDate >= "2026-04-05" && item.visitDate <= "2026-04-08",
      ),
    ).toBe(true);

    const singleDay = await listActivities(
      "?from=2026-04-05&to=2026-04-05",
    );
    expect(singleDay.body.data.map((item) => item.id).sort()).toEqual([
      "act-t003",
      "act-t004",
    ]);
  });

  it("mencari entityName dan salesName tanpa membedakan huruf besar", async () => {
    const byEntity = await listActivities("?search=mitra");
    expect(byEntity.body.data.map((item) => item.id).sort()).toEqual([
      "act-t003",
      "act-t004",
    ]);

    const bySales = await listActivities("?search=SITI");
    expect(bySales.body.data.map((item) => item.id).sort()).toEqual([
      "act-t002",
      "act-t004",
      "act-t008",
    ]);
  });

  it("menerapkan semua filter sekaligus", async () => {
    const { response, body } = await listActivities(
      "?segment=B2B&status=VISITED&from=2026-04-05&to=2026-04-08&search=KLINIK",
    );
    expect(response.status).toBe(200);
    expect(body.summary).toEqual({ total: 2, visited: 2, notVisited: 0 });
    expect(body.data.map((item) => item.id).sort()).toEqual([
      "act-t005",
      "act-t008",
    ]);
    for (const item of body.data) {
      expect(item.segment).toBe("B2B");
      expect(item.status).toBe("VISITED");
      expect(item.entityName).toBe("Klinik Delta");
      expect(item.visitDate >= "2026-04-05").toBe(true);
      expect(item.visitDate <= "2026-04-08").toBe(true);
    }
  });

  it("meng-escape karakter regex pada pencarian", async () => {
    const { response, body } = await listActivities("?search=.*");
    expect(response.status).toBe(200);
    expect(body.data).toEqual([]);
    expect(body.summary).toEqual({ total: 0, visited: 0, notVisited: 0 });
  });

  it("menolak parameter filter yang tidak valid", async () => {
    const cases = [
      "?segment=B2C",
      "?from=2026-02-30",
      "?from=2026-04-10&to=2026-04-01",
    ];

    for (const query of cases) {
      const { response, body } = await listActivities(query);
      expect(response.status).toBe(400);
      expect(body).toHaveProperty("error");
    }
  });
});

describe("GET /api/entities", () => {
  it("memprioritaskan master dan mendeduplikasi nama yang sama", async () => {
    const { response, body } = await listEntities("?search=mitra");
    expect(response.status).toBe(200);
    expect(body.data).toHaveLength(2);
    expect(
      body.data.map((item) => `${item.name}|${item.type}|${item.segment}`),
    ).toEqual([
      "Mitra Gamma|Instansi|B2G",
      "Mitra Gamma|Perusahaan|B2B",
    ]);
    expect(body.data.every((item) => item.source === "MASTER")).toBe(true);
  });

  it("tidak mencampur hasil riwayat saat master sudah ditemukan", async () => {
    const { body } = await listEntities("?search=alpha");
    expect(body.data).toHaveLength(1);
    expect(body.data[0]).toMatchObject({
      id: "ent-test-1",
      name: "Kantor Alpha",
      source: "MASTER",
    });
  });

  it("memakai riwayat kunjungan bila master kosong", async () => {
    const { response, body } = await listEntities("?search=klinik");
    expect(response.status).toBe(200);
    expect(body.data).toHaveLength(1);
    expect(body.data[0]).toMatchObject({
      name: "Klinik Delta",
      type: "Klinik",
      segment: "B2B",
      region: "Bandung",
      source: "HISTORY",
    });
  });

  it("menghormati filter segmen pada fallback riwayat", async () => {
    const { response, body } = await listEntities(
      "?segment=B2G&search=klinik",
    );
    expect(response.status).toBe(200);
    expect(body.data).toEqual([]);

    const invalid = await listEntities("?segment=X");
    expect(invalid.response.status).toBe(400);
  });
});

describe("POST /api/activities", () => {
  it("membuat kunjungan dari master dengan status awal NOT_VISITED", async () => {
    const { response, body } = await createActivity({
      entityId: "ent-test-1",
      segment: "B2G",
      visitDate: "2026-05-01",
      salesName: "Rina Test",
    });

    expect(response.status).toBe(201);
    expect(body.data).toMatchObject({
      entityId: "ent-test-1",
      entityName: "Kantor Alpha",
      entityType: "Instansi",
      entityRegion: "Bandung",
      segment: "B2G",
      visitDate: "2026-05-01",
      salesName: "Rina Test",
      status: "NOT_VISITED",
    });
    expect(body.data.id).toMatch(/^act-/);
    expect("_id" in body.data).toBe(false);
  });

  it("membuat kunjungan dari entitas yang hanya ada di riwayat", async () => {
    const { response, body } = await createActivity({
      entityId: "ent-test-history",
      segment: "B2B",
      visitDate: "2026-05-02",
      salesName: "Rina Test",
    });

    expect(response.status).toBe(201);
    expect(body.data).toMatchObject({
      entityId: "ent-test-history",
      entityName: "Klinik Delta",
      entityType: "Klinik",
      entityRegion: "Bandung",
      status: "NOT_VISITED",
    });
  });

  it("menolak entitas yang tidak ditemukan pada master maupun riwayat", async () => {
    const { response, body } = await createActivity({
      entityId: "ent-tidak-ada",
      segment: "B2B",
      visitDate: "2026-05-03",
      salesName: "Rina Test",
    });

    expect(response.status).toBe(404);
    expect(body.error).toContain("tidak ditemukan");
  });

  it("menolak segmen yang tidak sesuai dengan entitas master", async () => {
    const { response, body } = await createActivity({
      entityId: "ent-test-1",
      segment: "B2B",
      visitDate: "2026-05-03",
      salesName: "Rina Test",
    });

    expect(response.status).toBe(400);
    expect(body.error).toContain("Segment");
  });

  it("memvalidasi payload tambah kunjungan", async () => {
    const cases = [
      {
        entityId: "ent-test-1",
        segment: "B2G",
        visitDate: "2026-05-03",
        salesName: "A",
      },
      {
        entityId: "ent-test-1",
        segment: "B2G",
        visitDate: "2026-02-30",
        salesName: "Rina Test",
      },
      {
        segment: "B2G",
        visitDate: "2026-05-03",
        salesName: "Rina Test",
      },
    ];

    for (const payload of cases) {
      const { response, body } = await createActivity(payload);
      expect(response.status).toBe(400);
      expect(body.error).toBeTruthy();
    }

    const invalidJson = await createActivity("{bukan-json");
    expect(invalidJson.response.status).toBe(400);
  });
});

describe("PATCH /api/activities/[id]", () => {
  it("memperbarui status dan updatedAt", async () => {
    const { response, body } = await updateStatus("act-t002", {
      status: "VISITED",
    });

    expect(response.status).toBe(200);
    expect(body.data).toMatchObject({
      id: "act-t002",
      status: "VISITED",
    });
    expect(new Date(body.data.updatedAt).getTime()).toBeGreaterThan(
      new Date(body.data.createdAt).getTime(),
    );
    expect("_id" in body.data).toBe(false);
  });

  it("menolak status yang tidak dikenal", async () => {
    const { response, body } = await updateStatus("act-t002", {
      status: "DONE",
    });
    expect(response.status).toBe(400);
    expect(body.error).toContain("Status");
  });

  it("menolak id yang tidak valid atau dimanipulasi", async () => {
    for (const id of ["not-valid", "../../etc/passwd", "$ne"]) {
      const { response } = await updateStatus(id, { status: "VISITED" });
      expect(response.status).toBe(400);
    }
  });

  it("mengembalikan 404 untuk aktivitas yang tidak ada", async () => {
    const { response, body } = await updateStatus(
      "act-00000000-0000-0000-0000-000000000000",
      { status: "VISITED" },
    );
    expect(response.status).toBe(404);
    expect(body.error).toContain("tidak ditemukan");
  });
});
