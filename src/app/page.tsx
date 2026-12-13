import { Suspense } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { VisitFlowApp } from "@/components/visit-flow-app";
import { TOKEN_COOKIE, verifyToken } from "@/lib/auth";
import { getDb } from "@/lib/mongodb";
import type { PublicUser, User } from "@/types";

async function Dashboard() {
  const cookieStore = await cookies();
  const token = cookieStore.get(TOKEN_COOKIE)?.value;
  const session = token ? await verifyToken(token) : null;

  if (!session) {
    redirect("/login");
  }

  const db = await getDb();
  const user = await db
    .collection<User>("users")
    .findOne({ id: session.sub });

  if (!user) {
    redirect("/login");
  }

  const publicUser: PublicUser = {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  };

  return <VisitFlowApp user={publicUser} />;
}

function DashboardFallback() {
  return (
    <div className="flex min-h-screen flex-col">
      <div className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="size-7 animate-pulse rounded-md bg-zinc-100" />
            <div className="h-3.5 w-20 animate-pulse rounded bg-zinc-100" />
          </div>
          <div className="flex items-center gap-2">
            <div className="h-8 w-24 animate-pulse rounded-md bg-zinc-100" />
            <div className="h-8 w-16 animate-pulse rounded-md bg-zinc-100" />
          </div>
        </div>
      </div>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div className="h-6 w-48 animate-pulse rounded bg-zinc-100" />
        <div className="mt-2 h-3 w-64 animate-pulse rounded bg-zinc-100" />

        <div className="mt-5 grid grid-cols-3 overflow-hidden rounded-lg border border-zinc-200 bg-white">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className={`px-3 py-3.5 sm:px-5 sm:py-4 ${
                index > 0 ? "border-l border-zinc-200" : ""
              }`}
            >
              <div className="h-3 w-16 animate-pulse rounded bg-zinc-100" />
              <div className="mt-3 h-7 w-12 animate-pulse rounded bg-zinc-100" />
              <div className="mt-2 h-2.5 w-20 animate-pulse rounded bg-zinc-100" />
            </div>
          ))}
        </div>

        <div className="mt-4 h-[74px] animate-pulse rounded-lg border border-zinc-200 bg-white" />

        <div className="mt-4 overflow-hidden rounded-lg border border-zinc-200 bg-white">
          <div className="border-b border-zinc-200 px-4 py-3">
            <div className="h-3.5 w-32 animate-pulse rounded bg-zinc-100" />
            <div className="mt-2 h-2.5 w-24 animate-pulse rounded bg-zinc-100" />
          </div>
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="grid grid-cols-6 gap-4 border-b border-zinc-100 px-4 py-4 last:border-0"
            >
              {[70, 30, 50, 40, 40, 30].map((width, cellIndex) => (
                <div
                  key={cellIndex}
                  className="h-3 animate-pulse rounded bg-zinc-100"
                  style={{ width: `${width}%` }}
                />
              ))}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <Dashboard />
    </Suspense>
  );
}
