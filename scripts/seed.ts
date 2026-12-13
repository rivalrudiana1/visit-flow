import dotenv from "dotenv";
import { hash } from "bcryptjs";
import type { Activity, Entity, User } from "../src/types";

dotenv.config({ path: ".env.local" });

async function seed() {
  const { getDb } = await import("../src/lib/mongodb");
  const db = await getDb();

  const users: User[] = [
    {
      id: "usr-admin",
      name: "Admin",
      email: "admin@visitflow.id",
      passwordHash: await hash("Admin123!", 10),
      role: "ADMIN",
      createdAt: new Date(),
    },
    {
      id: "usr-sales",
      name: "Dimas Prakoso",
      email: "sales@visitflow.id",
      passwordHash: await hash("Sales123!", 10),
      role: "SALES",
      createdAt: new Date(),
    },
  ];

  const entities: Entity[] = [
    {
      id: "ent-001",
      name: "Graha Medika",
      type: "Instansi",
      segment: "B2G",
      region: "Cimahi",
      createdAt: new Date(),
    },
    {
      id: "ent-002",
      name: "Graha Medika",
      type: "Perusahaan",
      segment: "B2B",
      region: "Bandung",
      createdAt: new Date(),
    },
    {
      id: "ent-003",
      name: "UPTD Puskesmas Sukajadi",
      type: "Instansi",
      segment: "B2G",
      region: "Bandung",
      createdAt: new Date(),
    },
    {
      id: "ent-004",
      name: "CV Karya Mandiri Abadi",
      type: "Perusahaan",
      segment: "B2B",
      region: "Bandung Barat",
      createdAt: new Date(),
    },
    {
      id: "ent-005",
      name: "Balai Penyuluhan Pertanian Lembang",
      type: "Instansi",
      segment: "B2G",
      region: "Bandung Barat",
      createdAt: new Date(),
    },
    {
      id: "ent-006",
      name: "PT Cakrawala Teknik Utama",
      type: "Perusahaan",
      segment: "B2B",
      region: "Bekasi",
      createdAt: new Date(),
    },
    {
      id: "ent-007",
      name: "Dinas Koperasi dan UMKM Provinsi",
      type: "Instansi",
      segment: "B2G",
      region: "Bandung",
      createdAt: new Date(),
    },
    {
      id: "ent-008",
      name: "Apotek Sehat Sentosa",
      type: "Perusahaan",
      segment: "B2B",
      region: "Garut",
      createdAt: new Date(),
    },
  ];

  const activities: Activity[] = [
    {
      id: "act-001",
      entityId: "ent-003",
      entityName: "UPTD Puskesmas Sukajadi",
      entityType: "Instansi",
      entityRegion: "Bandung",
      segment: "B2G",
      visitDate: "2026-03-02",
      status: "VISITED",
      salesName: "Dimas Prakoso",
      createdAt: new Date("2026-03-02T08:15:00+07:00"),
      updatedAt: new Date("2026-03-02T08:15:00+07:00"),
    },
    {
      id: "act-002",
      entityId: "ent-004",
      entityName: "CV Karya Mandiri Abadi",
      entityType: "Perusahaan",
      entityRegion: "Bandung Barat",
      segment: "B2B",
      visitDate: "2026-03-04",
      status: "NOT_VISITED",
      salesName: "Nadia Kusuma",
      createdAt: new Date("2026-03-04T09:00:00+07:00"),
      updatedAt: new Date("2026-03-04T09:00:00+07:00"),
    },
    {
      id: "act-003",
      entityId: "ent-001",
      entityName: "Graha Medika",
      entityType: "Instansi",
      entityRegion: "Cimahi",
      segment: "B2G",
      visitDate: "2026-03-06",
      status: "VISITED",
      salesName: "Reza Mahendra",
      createdAt: new Date("2026-03-06T10:30:00+07:00"),
      updatedAt: new Date("2026-03-06T10:30:00+07:00"),
    },
    {
      id: "act-004",
      entityId: "ent-008",
      entityName: "Apotek Sehat Sentosa",
      entityType: "Perusahaan",
      entityRegion: "Garut",
      segment: "B2B",
      visitDate: "2026-03-09",
      status: "NOT_VISITED",
      salesName: "Tari Wulandari",
      createdAt: new Date("2026-03-09T13:00:00+07:00"),
      updatedAt: new Date("2026-03-09T13:00:00+07:00"),
    },
    {
      id: "act-005",
      entityId: "ent-002",
      entityName: "Graha Medika",
      entityType: "Perusahaan",
      entityRegion: "Bandung",
      segment: "B2B",
      visitDate: "2026-03-11",
      status: "VISITED",
      salesName: "Nadia Kusuma",
      createdAt: new Date("2026-03-11T08:45:00+07:00"),
      updatedAt: new Date("2026-03-11T08:45:00+07:00"),
    },
    {
      id: "act-006",
      entityId: "ent-hist-001",
      entityName: "Koperasi Produsen Susu Cikajang",
      entityType: "Koperasi",
      entityRegion: "Garut",
      segment: "B2B",
      visitDate: "2026-03-13",
      status: "VISITED",
      salesName: "Dimas Prakoso",
      createdAt: new Date("2026-03-13T09:20:00+07:00"),
      updatedAt: new Date("2026-03-13T09:20:00+07:00"),
    },
    {
      id: "act-007",
      entityId: "ent-005",
      entityName: "Balai Penyuluhan Pertanian Lembang",
      entityType: "Instansi",
      entityRegion: "Bandung Barat",
      segment: "B2G",
      visitDate: "2026-03-17",
      status: "NOT_VISITED",
      salesName: "Reza Mahendra",
      createdAt: new Date("2026-03-17T11:00:00+07:00"),
      updatedAt: new Date("2026-03-17T11:00:00+07:00"),
    },
    {
      id: "act-008",
      entityId: "ent-006",
      entityName: "PT Cakrawala Teknik Utama",
      entityType: "Perusahaan",
      entityRegion: "Bekasi",
      segment: "B2B",
      visitDate: "2026-03-20",
      status: "VISITED",
      salesName: "Tari Wulandari",
      createdAt: new Date("2026-03-20T14:10:00+07:00"),
      updatedAt: new Date("2026-03-20T14:10:00+07:00"),
    },
    {
      id: "act-009",
      entityId: "ent-007",
      entityName: "Dinas Koperasi dan UMKM Provinsi",
      entityType: "Instansi",
      entityRegion: "Bandung",
      segment: "B2G",
      visitDate: "2026-03-24",
      status: "NOT_VISITED",
      salesName: "Nadia Kusuma",
      createdAt: new Date("2026-03-24T08:30:00+07:00"),
      updatedAt: new Date("2026-03-24T08:30:00+07:00"),
    },
    {
      id: "act-010",
      entityId: "ent-hist-002",
      entityName: "Kantor Kecamatan Coblong",
      entityType: "Instansi",
      entityRegion: "Bandung",
      segment: "B2G",
      visitDate: "2026-03-27",
      status: "NOT_VISITED",
      salesName: "Dimas Prakoso",
      createdAt: new Date("2026-03-27T09:40:00+07:00"),
      updatedAt: new Date("2026-03-27T09:40:00+07:00"),
    },
  ];

  await Promise.all([
    db.collection("users").deleteMany({}),
    db.collection("entities").deleteMany({}),
    db.collection("activities").deleteMany({}),
  ]);

  await Promise.all([
    db.collection<User>("users").insertMany(users),
    db.collection<Entity>("entities").insertMany(entities),
    db.collection<Activity>("activities").insertMany(activities),
  ]);

  console.log(
    `Seed selesai: ${users.length} users, ${entities.length} entities, ${activities.length} activities.`,
  );
  console.log("Admin: Admin (admin@visitflow.id / Admin123!)");
  console.log("Sales: Dimas Prakoso (sales@visitflow.id / Sales123!)");

  await db.client.close();
}

seed().catch((error) => {
  console.error("Seed gagal:", error);
  process.exit(1);
});
