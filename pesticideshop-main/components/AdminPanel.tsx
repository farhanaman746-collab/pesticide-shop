"use client";

import { useCallback, useEffect, useState } from "react";
import { CATEGORIES, formatRs, normalizeProducts, type ShopProduct } from "@/data/products";

interface OrderItem {
  name?: string;
  quantity?: number;
  price?: number;
}

interface Order {
  _id: string;
  customerName?: string;
  phone?: string;
  address?: string;
  email?: string;
  items?: OrderItem[];
  total?: number;
  status?: string;
  createdAt?: string;
}

const CATEGORY_OPTIONS = Array.from(new Set(CATEGORIES.map((c) => c.name)));
const STATUSES = ["Pending", "Confirmed", "Delivered", "Cancelled"];

const EMPTY_FORM = {
  name: "",
  category: "Herbicides",
  price: "",
  stock: "",
  description: "",
  image: "",
  ai: "",
  crop: "",
  pack: "",
  color: "#2f8f4e",
};

function formatDate(value?: string): string {
  if (!value) return "";
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-PK", { day: "numeric", month: "short", year: "numeric" });
}

export default function AdminPanel() {
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    const pRes = await fetch("/api/products");
    const pData = await pRes.json().catch(() => []);
    const oRes = await fetch("/api/orders");
    let ordersData: unknown = [];
    let ordersError = "";
    if (oRes.ok) {
      ordersData = await oRes.json().catch(() => []);
    } else {
      const e = await oRes.json().catch(() => ({}));
      ordersError = e.error || "Could not load orders.";
    }
    return {
      products: pRes.ok ? normalizeProducts(pData).filter((p) => !p.isStatic) : [],
      orders: Array.isArray(ordersData) ? (ordersData as Order[]) : [],
      ordersError,
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const d = await fetchAll();
        if (cancelled) return;
        setProducts(d.products);
        setOrders(d.orders);
        if (d.ordersError) setError(d.ordersError);
        setLoading(false);
      } catch {
        if (cancelled) return;
        setError("Could not load dashboard data. Please try again.");
        setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [fetchAll]);

  async function reload() {
    try {
      const d = await fetchAll();
      setProducts(d.products);
      setOrders(d.orders);
      if (d.ordersError) setError(d.ordersError);
    } catch {
      setError("Could not load dashboard data. Please try again.");
    }
  }

  function setField(field: keyof typeof EMPTY_FORM, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  function startEdit(p: ShopProduct) {
    setEditingId(p._id);
    setForm({
      name: p.name,
      category: p.category,
      price: String(p.price ?? ""),
      stock: p.stock !== undefined ? String(p.stock) : "",
      description: p.description || "",
      image: p.image || "",
      ai: p.ai || "",
      crop: p.crop || "",
      pack: p.pack || "",
      color: p.color || "#2f8f4e",
    });
    setNotice("");
    setError("");
    document.getElementById("admin-product-form-title")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setNotice("");
    const payload = {
      name: form.name.trim(),
      category: form.category,
      price: Number(form.price),
      stock: Number(form.stock) || 0,
      description: form.description,
      image: form.image.trim(),
      ai: form.ai.trim(),
      crop: form.crop.trim(),
      pack: form.pack.trim(),
      color: form.color,
    };
    try {
      const res = await fetch(editingId ? `/api/products/${editingId}` : "/api/products", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not save product.");
      setNotice(editingId ? "Product updated successfully." : "Product added successfully.");
      cancelEdit();
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save product.");
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete(id: string, name: string) {
    if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not delete product.");
      setNotice("Product deleted.");
      if (editingId === id) cancelEdit();
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete product.");
    } finally {
      setBusy(false);
    }
  }

  async function handleStatusChange(orderId: string, status: string) {
    setError("");
    setNotice("");
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not update order status.");
      setOrders((prev) => prev.map((o) => (o._id === orderId ? { ...o, status } : o)));
      setNotice("Order status updated.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update order status.");
    }
  }

  const inputCls =
    "h-11 w-full rounded-xl border border-stone-300 px-3 text-sm outline-none transition focus:border-forest-500 focus:ring-2 focus:ring-forest-500/30";

  if (loading) {
    return (
      <div className="space-y-4" role="status" aria-label="Loading admin panel">
        <div className="h-64 animate-pulse rounded-[20px] bg-white" />
        <div className="h-48 animate-pulse rounded-[20px] bg-white" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {error && (
        <p role="alert" className="rounded-2xl bg-red-50 px-5 py-3.5 text-sm font-medium text-red-700">
          ⚠️ {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-2xl bg-[#e6f3d3] px-5 py-3.5 text-sm font-medium text-forest-800">
          ✅ {notice}
        </p>
      )}

      <section className="rounded-[20px] bg-white p-6 shadow-[0_10px_30px_rgba(16,48,29,0.08)] sm:p-7" aria-label="Add or edit product">
        <h2 id="admin-product-form-title" className="font-display text-xl text-forest-900">
          {editingId ? "Edit Product" : "Add Product"}
        </h2>
        <form onSubmit={handleSubmit} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="ap-name" className="mb-1.5 block text-sm font-medium text-stone-700">Product name *</label>
            <input id="ap-name" required value={form.name} onChange={(e) => setField("name", e.target.value)} placeholder="Glyphosate 41% SL" className={inputCls} />
          </div>
          <div>
            <label htmlFor="ap-category" className="mb-1.5 block text-sm font-medium text-stone-700">Category *</label>
            <select id="ap-category" value={form.category} onChange={(e) => setField("category", e.target.value)} className={inputCls}>
              {CATEGORY_OPTIONS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ap-price" className="mb-1.5 block text-sm font-medium text-stone-700">Price (Rs.) *</label>
            <input id="ap-price" required type="number" min="0" step="1" value={form.price} onChange={(e) => setField("price", e.target.value)} placeholder="1850" className={inputCls} />
          </div>
          <div>
            <label htmlFor="ap-stock" className="mb-1.5 block text-sm font-medium text-stone-700">Stock</label>
            <input id="ap-stock" type="number" min="0" step="1" value={form.stock} onChange={(e) => setField("stock", e.target.value)} placeholder="20" className={inputCls} />
          </div>
          <div>
            <label htmlFor="ap-ai" className="mb-1.5 block text-sm font-medium text-stone-700">Active ingredient</label>
            <input id="ap-ai" value={form.ai} onChange={(e) => setField("ai", e.target.value)} placeholder="Glyphosate" className={inputCls} />
          </div>
          <div>
            <label htmlFor="ap-crop" className="mb-1.5 block text-sm font-medium text-stone-700">Crops / use</label>
            <input id="ap-crop" value={form.crop} onChange={(e) => setField("crop", e.target.value)} placeholder="Wheat, Rice" className={inputCls} />
          </div>
          <div>
            <label htmlFor="ap-pack" className="mb-1.5 block text-sm font-medium text-stone-700">Pack size</label>
            <input id="ap-pack" value={form.pack} onChange={(e) => setField("pack", e.target.value)} placeholder="1 Litre" className={inputCls} />
          </div>
          <div>
            <label htmlFor="ap-image" className="mb-1.5 block text-sm font-medium text-stone-700">Image URL</label>
            <input id="ap-image" value={form.image} onChange={(e) => setField("image", e.target.value)} placeholder="https://... (leave empty for bottle art)" className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="ap-desc" className="mb-1.5 block text-sm font-medium text-stone-700">Description</label>
            <textarea id="ap-desc" rows={3} value={form.description} onChange={(e) => setField("description", e.target.value)} placeholder="Short product description" className="w-full rounded-xl border border-stone-300 px-3 py-2.5 text-sm outline-none transition focus:border-forest-500 focus:ring-2 focus:ring-forest-500/30" />
          </div>
          <div className="flex items-end gap-3">
            <div>
              <label htmlFor="ap-color" className="mb-1.5 block text-sm font-medium text-stone-700">Label color</label>
              <input id="ap-color" type="color" value={form.color} onChange={(e) => setField("color", e.target.value)} className="h-11 w-20 cursor-pointer rounded-xl border border-stone-300 bg-white p-1" />
            </div>
          </div>
          <div className="flex items-end gap-3">
            <button
              type="submit"
              disabled={busy}
              className="h-11 rounded-full bg-forest-700 px-6 text-sm font-semibold text-white transition hover:bg-forest-800 disabled:opacity-60"
            >
              {busy ? "Saving..." : editingId ? "Update Product" : "Add Product"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="h-11 rounded-full border-[1.5px] border-stone-300 px-6 text-sm font-semibold text-stone-700 transition hover:border-stone-400"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="rounded-[20px] bg-white p-6 shadow-[0_10px_30px_rgba(16,48,29,0.08)] sm:p-7" aria-label="Products list">
        <h2 className="font-display text-xl text-forest-900">Products ({products.length})</h2>
        {products.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">No products in the database yet. Add your first product above.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-stone-100 text-left text-stone-500">
                  <th className="py-2.5 pr-4 font-medium">Name</th>
                  <th className="py-2.5 pr-4 font-medium">Category</th>
                  <th className="py-2.5 pr-4 font-medium">Price</th>
                  <th className="py-2.5 pr-4 font-medium">Stock</th>
                  <th className="py-2.5 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id} className="border-b border-stone-50">
                    <td className="py-3 pr-4 font-medium text-forest-900">{p.name}</td>
                    <td className="py-3 pr-4 text-stone-600">{p.category}</td>
                    <td className="py-3 pr-4 text-stone-600">{formatRs(p.price)}</td>
                    <td className="py-3 pr-4 text-stone-600">{p.stock ?? "—"}</td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => startEdit(p)}
                        className="mr-2 rounded-full border border-stone-300 px-3.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:border-forest-500 hover:text-forest-700"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => void handleDelete(p._id, p.name)}
                        className="rounded-full border border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-60"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="rounded-[20px] bg-white p-6 shadow-[0_10px_30px_rgba(16,48,29,0.08)] sm:p-7" aria-label="Orders">
        <h2 className="font-display text-xl text-forest-900">Recent Orders ({orders.length})</h2>
        {orders.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">No orders yet.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {orders.map((order) => (
              <li key={order._id} className="rounded-2xl border border-stone-100 bg-cream/50 p-4 sm:p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="text-sm">
                    <span className="font-semibold text-forest-900">{order.customerName || "Customer"}</span>
                    <span className="ml-2 text-stone-500">{formatDate(order.createdAt)}</span>
                    <span className="ml-2 text-xs text-stone-400">#{order._id.slice(-6).toUpperCase()}</span>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-medium text-stone-600">
                    Status
                    <select
                      value={order.status || "Pending"}
                      onChange={(e) => void handleStatusChange(order._id, e.target.value)}
                      className="h-9 rounded-full border border-stone-300 bg-white px-3 text-xs font-semibold outline-none focus:border-forest-500"
                      aria-label={`Status for order ${order._id}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <p className="mt-1.5 text-sm text-stone-500">
                  📞 {order.phone || "-"}
                  {order.email ? ` · ✉️ ${order.email}` : ""}
                  {order.address ? ` · 📍 ${order.address}` : ""}
                </p>
                <ul className="mt-2 space-y-1 text-sm text-stone-600">
                  {(order.items || []).map((item, i) => (
                    <li key={i} className="flex justify-between gap-3">
                      <span>{item.name || "Item"} × {item.quantity ?? 1}</span>
                      <span>{formatRs((item.price ?? 0) * (item.quantity ?? 1))}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-right font-display text-lg font-bold text-forest-700">
                  Total: {formatRs(order.total ?? 0)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
