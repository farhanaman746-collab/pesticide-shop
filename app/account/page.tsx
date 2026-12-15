import Link from "next/link";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { getCurrentUser } from "@/lib/auth";
import { getCollection } from "@/lib/mongodb";
import { formatRs } from "@/data/products";
import LogoutButton from "@/components/LogoutButton";

export const instant = false;

interface OrderItem {
  name?: string;
  productId?: string;
  quantity?: number;
  price?: number;
}

interface OrderDoc {
  _id?: unknown;
  customerName?: string;
  phone?: string;
  address?: string;
  email?: string;
  items?: OrderItem[];
  total?: number;
  status?: string;
  paymentMethod?: string;
  createdAt?: Date | string;
}

function formatDate(value: OrderDoc["createdAt"]): string {
  if (!value) return "";
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" });
}

const STATUS_STYLES: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-800",
  Confirmed: "bg-blue-100 text-blue-800",
  Delivered: "bg-emerald-100 text-emerald-800",
  Cancelled: "bg-red-100 text-red-800",
};

export default async function AccountPage() {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) redirect("/login?next=/account");

  let displayName = sessionUser.name;
  let memberSince = "";
  let orders: OrderDoc[] = [];

  try {
    const users = await getCollection<{ name?: string; createdAt?: Date | string }>("users");
    if (ObjectId.isValid(sessionUser.id)) {
      const doc = await users.findOne({ _id: new ObjectId(sessionUser.id) });
      if (doc) {
        displayName = String(doc.name || displayName);
        memberSince = formatDate(doc.createdAt);
      }
    }
    const ordersCol = await getCollection<OrderDoc>("orders");
    orders = await ordersCol.find({ email: sessionUser.email }).sort({ createdAt: -1 }).limit(50).toArray();
  } catch {
    orders = [];
  }

  const initials = (displayName || sessionUser.email)
    .split(/\s+/)
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <main>
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <div className="rounded-[24px] bg-white p-6 shadow-[0_10px_30px_rgba(16,48,29,0.10)] sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-gradient-to-br from-forest-700 to-forest-500 font-display text-xl font-bold text-white" aria-hidden="true">
              {initials || "👤"}
            </span>
            <div>
              <h1 className="font-display text-2xl text-forest-900">{displayName || "My Account"}</h1>
              <p className="text-sm text-stone-500">{sessionUser.email}</p>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-[#e6f3d3] px-2.5 py-1 font-semibold capitalize text-forest-800">
                  {sessionUser.role}
                </span>
                {memberSince && <span className="text-stone-400">Member since {memberSince}</span>}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {sessionUser.role === "admin" && (
              <Link
                href="/admin"
                className="inline-flex items-center rounded-full bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-800"
              >
                Admin Panel
              </Link>
            )}
            <LogoutButton />
          </div>
        </div>
      </div>

      <section className="mt-8" aria-label="My orders">
        <h2 className="mb-4 font-display text-xl text-forest-900">My Orders</h2>
        {orders.length === 0 ? (
          <div className="rounded-[24px] bg-white p-10 text-center shadow-[0_10px_30px_rgba(16,48,29,0.10)]">
            <p className="text-4xl">📦</p>
            <p className="mt-3 font-medium text-stone-700">You have no orders yet.</p>
            <p className="mx-auto mt-1 max-w-sm text-sm text-stone-500">
              Orders placed while logged in with this email will appear here.
            </p>
            <Link
              href="/products"
              className="mt-5 inline-block rounded-full bg-forest-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest-800"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <ul className="space-y-4">
            {orders.map((order) => (
              <li key={String(order._id)} className="rounded-[20px] bg-white p-5 shadow-[0_10px_30px_rgba(16,48,29,0.08)] sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm">
                    <span className="font-semibold text-forest-900">
                      {order.createdAt ? `Order · ${formatDate(order.createdAt)}` : "Order"}
                    </span>
                    <span className="ml-2 text-xs text-stone-400">#{String(order._id).slice(-6).toUpperCase()}</span>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLES[order.status || "Pending"] || STATUS_STYLES.Pending}`}>
                    {order.status || "Pending"}
                  </span>
                </div>
                <ul className="mt-3 space-y-1 text-sm text-stone-600">
                  {(order.items || []).map((item, i) => (
                    <li key={i} className="flex justify-between gap-3">
                      <span>{item.name || item.productId} × {item.quantity ?? 1}</span>
                      <span>{formatRs((item.price ?? 0) * (item.quantity ?? 1))}</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3 text-sm">
                  <span className="text-stone-500">{order.paymentMethod || "Cash on Delivery"}</span>
                  <span className="font-display text-lg font-bold text-forest-700">
                    Total: {formatRs(order.total ?? 0)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
    </main>
  );
}
