import { NextResponse, type NextRequest } from "next/server";
import { getDb } from "@/lib/mongodb";
import { getSession, toPublicUser } from "@/lib/auth";
import type { User } from "@/types";

export async function GET(request: NextRequest) {
  const session = await getSession(request);

  if (!session) {
    return NextResponse.json(
      { error: "Sesi tidak valid atau tidak ditemukan." },
      { status: 401 },
    );
  }

  const db = await getDb();
  const user = await db
    .collection<User>("users")
    .findOne({ id: session.sub });

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({ user: toPublicUser(user) });
}
