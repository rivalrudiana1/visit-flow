import { NextResponse } from "next/server";
import { compare } from "bcryptjs";
import { getDb } from "@/lib/mongodb";
import {
  COOKIE_OPTIONS,
  TOKEN_COOKIE,
  signToken,
  toPublicUser,
} from "@/lib/auth";
import type { User } from "@/types";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email dan password wajib diisi." },
      { status: 400 },
    );
  }

  const db = await getDb();
  const user = await db.collection<User>("users").findOne({ email });

  if (!user || !(await compare(password, user.passwordHash))) {
    return NextResponse.json(
      { error: "Email atau password salah." },
      { status: 401 },
    );
  }

  const token = await signToken({
    sub: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });

  const response = NextResponse.json({ user: toPublicUser(user) });
  response.cookies.set(TOKEN_COOKIE, token, COOKIE_OPTIONS);
  return response;
}
