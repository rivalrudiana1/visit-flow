import { NextRequest } from "next/server";
import { GET as getActivities } from "@/app/api/activities/route";
import { PATCH as patchActivity } from "@/app/api/activities/[id]/route";
import { GET as getEntities } from "@/app/api/entities/route";

const unauthorized = { error: "Sesi tidak valid atau tidak ditemukan." };

describe("activity and entity API auth", () => {
  it("rejects GET /api/activities without a session", async () => {
    const response = await getActivities(
      new NextRequest("http://localhost:3000/api/activities"),
    );
    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual(unauthorized);
  });

  it("rejects GET /api/entities without a session", async () => {
    const response = await getEntities(
      new NextRequest("http://localhost:3000/api/entities"),
    );
    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual(unauthorized);
  });

  it("rejects PATCH /api/activities/[id] without a session", async () => {
    const response = await patchActivity(
      new NextRequest("http://localhost:3000/api/activities/act-001", {
        method: "PATCH",
      }),
      { params: Promise.resolve({ id: "act-001" }) },
    );
    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual(unauthorized);
  });
});
