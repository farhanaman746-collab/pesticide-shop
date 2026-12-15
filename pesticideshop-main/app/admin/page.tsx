import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import AdminPanel from "@/components/AdminPanel";
import LogoutButton from "@/components/LogoutButton";

export const instant = false;

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "admin") redirect("/account");

  return (
    <main>
      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="mb-2 inline-block rounded-full bg-[#e6f3d3] px-3.5 py-1 text-xs font-semibold text-forest-800">
              🔒 Admin only
            </span>
            <h1 className="font-display text-3xl text-forest-900">Admin Dashboard</h1>
            <p className="mt-1 text-sm text-stone-500">
              Logged in as {user.email}. Manage products and orders here.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/dashboard"
              className="inline-flex items-center rounded-full border-[1.5px] border-forest-700 px-5 py-2.5 text-sm font-semibold text-forest-700 transition hover:bg-forest-700 hover:text-white"
            >
              Customers & Suppliers →
            </Link>
            <LogoutButton />
          </div>
        </div>

        <AdminPanel />
      </div>
    </main>
  );
}
