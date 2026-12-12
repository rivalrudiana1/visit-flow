import { NextRequest } from "next/server";
import { middleware } from "@/middleware";
import { signToken, verifyToken } from "@/lib/auth";

const session = {
  sub: "usr-admin",
  name: "Admin Visit Flow",
  email: "admin@visitflow.id",
  role: "ADMIN" as const,
};

describe("auth", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = "test-secret";
  });

  it("signs and verifies a session", async () => {
    const token = await signToken(session);
    await expect(verifyToken(token)).resolves.toEqual(session);
  });

  it("rejects a tampered token", async () => {
    const token = await signToken(session);
    await expect(verifyToken(`${token}x`)).resolves.toBeNull();
  });
});

describe("middleware", () => {
  beforeEach(() => {
    process.env.JWT_SECRET = "test-secret";
  });

  it("redirects the dashboard to /login without a token", async () => {
    const response = await middleware(
      new NextRequest("http://localhost:3000/"),
    );
    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost:3000/login");
  });

  it("returns 401 JSON for a protected API without a token", async () => {
    const response = await middleware(
      new NextRequest("http://localhost:3000/api/entities"),
    );
    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({
      error: "Sesi tidak valid atau tidak ditemukan.",
    });
  });

  it("lets a valid session through", async () => {
    const token = await signToken(session);
    const response = await middleware(
      new NextRequest("http://localhost:3000/api/activities", {
        headers: { cookie: `visitflow_token=${token}` },
      }),
    );
    expect(response.status).toBe(200);
    expect(response.headers.get("x-middleware-next")).toBe("1");
  });
});
