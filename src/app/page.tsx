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
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center px-4 sm:px-6 lg:px-8">
          <div className="h-7 w-32 animate-pulse rounded-md bg-zinc-100" />
        </div>
      </div>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-3 w-20 animate-pulse rounded bg-zinc-100" />
        <div className="mt-3 h-7 w-56 animate-pulse rounded bg-zinc-100" />
        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div
              key={index}
              className="h-28 animate-pulse rounded-lg border border-zinc-200 bg-white"
            />
          ))}
        </div>
        <div className="mt-5 h-24 animate-pulse rounded-lg border border-zinc-200 bg-white" />
        <div className="mt-5 h-64 animate-pulse rounded-lg border border-zinc-200 bg-white" />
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
