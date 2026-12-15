import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import DashboardHome from "@/components/DashboardHome";

export const instant = false;

export default async function DashboardHomePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/dashboard");
  if (user.role !== "admin") redirect("/account");
  return <DashboardHome />;
}
