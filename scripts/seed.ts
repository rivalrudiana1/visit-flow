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
      name: "Admin Visit Flow",
      email: "admin@visitflow.id",
      passwordHash: await hash("Admin123!", 10),
      role: "ADMIN",
      createdAt: new Date(),
    },
    {
      id: "usr-sales",
      name: "Sales Visit Flow",
      email: "sales@visitflow.id",
      passwordHash: await hash("Sales123!", 10),
      role: "SALES",
      createdAt: new Date(),
    },
  ];

  const entities: Entity[] = [
    {
      id: "ent-001",
      name: "Kantor Layanan Melati",
      type: "Instansi",
      segment: "B2G",
      region: "Bandung",
      createdAt: new Date(),
    },
    {
      id: "ent-002",
      name: "Toko Sinar Jaya",
      type: "Perusahaan",
      segment: "B2B",
      region: "Jakarta",
      createdAt: new Date(),
    },
    {
      id: "ent-003",
      name: "Mitra Sejahtera",
      type: "Instansi",
      segment: "B2G",
      region: "Bandung",
      createdAt: new Date(),
    },
    {
      id: "ent-004",
      name: "Mitra Sejahtera",
      type: "Perusahaan",
      segment: "B2B",
      region: "Cimahi",
      createdAt: new Date(),
    },
    {
      id: "ent-005",
      name: "Rumah Sakit Bhakti Mulia",
      type: "Instansi",
      segment: "B2G",
      region: "Surabaya",
      createdAt: new Date(),
    },
    {
      id: "ent-006",
      name: "PT Cahaya Nusantara",
      type: "Perusahaan",
      segment: "B2B",
      region: "Semarang",
      createdAt: new Date(),
    },
  ];

  const activities: Activity[] = [
    {
      id: "act-001",
      entityId: "ent-001",
      entityName: "Kantor Layanan Melati",
      entityType: "Instansi",
      entityRegion: "Bandung",
      segment: "B2G",
      visitDate: "2026-03-02",
      status: "VISITED",
      salesName: "Budi Santoso",
      createdAt: new Date("2026-03-02T08:00:00+07:00"),
      updatedAt: new Date("2026-03-02T08:00:00+07:00"),
    },
    {
      id: "act-002",
      entityId: "ent-002",
      entityName: "Toko Sinar Jaya",
      entityType: "Perusahaan",
      entityRegion: "Jakarta",
      segment: "B2B",
      visitDate: "2026-03-03",
      status: "NOT_VISITED",
      salesName: "Siti Rahma",
      createdAt: new Date("2026-03-03T09:30:00+07:00"),
      updatedAt: new Date("2026-03-03T09:30:00+07:00"),
    },
    {
      id: "act-003",
      entityId: "ent-003",
      entityName: "Mitra Sejahtera",
      entityType: "Instansi",
      entityRegion: "Bandung",
      segment: "B2G",
      visitDate: "2026-03-05",
      status: "VISITED",
      salesName: "Andi Pratama",
      createdAt: new Date("2026-03-05T10:00:00+07:00"),
      updatedAt: new Date("2026-03-05T10:00:00+07:00"),
    },
    {
      id: "act-004",
      entityId: "ent-004",
      entityName: "Mitra Sejahtera",
      entityType: "Perusahaan",
      entityRegion: "Cimahi",
      segment: "B2B",
      visitDate: "2026-03-06",
      status: "VISITED",
      salesName: "Budi Santoso",
      createdAt: new Date("2026-03-06T13:00:00+07:00"),
      updatedAt: new Date("2026-03-06T13:00:00+07:00"),
    },
    {
      id: "act-005",
      entityId: "ent-hist-001",
      entityName: "Klinik Pratama Harapan",
      entityType: "Klinik",
      entityRegion: "Bandung",
      segment: "B2B",
      visitDate: "2026-03-10",
      status: "VISITED",
      salesName: "Siti Rahma",
      createdAt: new Date("2026-03-10T08:15:00+07:00"),
      updatedAt: new Date("2026-03-10T08:15:00+07:00"),
    },
    {
      id: "act-006",
      entityId: "ent-005",
      entityName: "Rumah Sakit Bhakti Mulia",
      entityType: "Instansi",
      entityRegion: "Surabaya",
      segment: "B2G",
      visitDate: "2026-03-12",
      status: "NOT_VISITED",
      salesName: "Andi Pratama",
      createdAt: new Date("2026-03-12T14:20:00+07:00"),
      updatedAt: new Date("2026-03-12T14:20:00+07:00"),
    },
    {
      id: "act-007",
      entityId: "ent-006",
      entityName: "PT Cahaya Nusantara",
      entityType: "Perusahaan",
      entityRegion: "Semarang",
      segment: "B2B",
      visitDate: "2026-03-18",
      status: "VISITED",
      salesName: "Siti Rahma",
      createdAt: new Date("2026-03-18T11:45:00+07:00"),
      updatedAt: new Date("2026-03-18T11:45:00+07:00"),
    },
    {
      id: "act-008",
      entityId: "ent-001",
      entityName: "Kantor Layanan Melati",
      entityType: "Instansi",
      entityRegion: "Bandung",
      segment: "B2G",
      visitDate: "2026-03-25",
      status: "NOT_VISITED",
      salesName: "Budi Santoso",
      createdAt: new Date("2026-03-25T09:00:00+07:00"),
      updatedAt: new Date("2026-03-25T09:00:00+07:00"),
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
  console.log("Admin: admin@visitflow.id / Admin123!");
  console.log("Sales: sales@visitflow.id / Sales123!");

  await db.client.close();
}

seed().catch((error) => {
  console.error("Seed gagal:", error);
  process.exit(1);
});
