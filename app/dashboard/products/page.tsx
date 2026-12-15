"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

const CATEGORIES = ["Insecticides", "Herbicides", "Fungicides", "Fertilizers & Seeds"];
const CAT_EMOJI: Record<string, string> = {
  Insecticides: "🐛",
  Herbicides: "🌿",
  Fungicides: "🛡️",
  "Fertilizers & Seeds": "🌾",
};

interface Product {
  _id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  description: string;
  image: string;
}

const emptyForm = { name: "", category: CATEGORIES[0], price: "", stock: "", description: "", image: "" };

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("");

  async function fetchProducts() {
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchProducts(); }, []);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setOpen(true);
  }

  function openEdit(p: Product) {
    setEditing(p);
    setForm({
      name: p.name,
      category: p.category,
      price: String(p.price),
      stock: String(p.stock ?? 0),
      description: p.description || "",
      image: p.image || "",
    });
    setError("");
    setOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const payload = {
        name: form.name,
        category: form.category,
        price: form.price,
        stock: form.stock,
        description: form.description,
        image: form.image,
      };
      const url = editing ? `/api/products/${editing._id}` : "/api/products";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) {
        const d = await res.json().catch(() => ({}));
        throw new Error(d.error || "Failed to save");
      }
      setOpen(false);
      await fetchProducts();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this product?")) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      await fetchProducts();
    } catch {
      alert("Delete failed");
    }
  }

  const filtered = filter ? products.filter((p) => p.category === filter) : products;

  return (
    <div className="px-6 py-8">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Products</h1>
          <p className="text-stone-500 text-sm">Manage your pesticide inventory, prices and stock.</p>
        </div>
        <button onClick={openAdd} className="h-10 px-5 rounded-full bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition">
          + Add Product
        </button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="bg-white rounded-xl border border-stone-200 p-4">
          <p className="text-xs text-stone-500">Total Products</p>
          <p className="text-2xl font-bold text-stone-900">{products.length}</p>
        </div>
        {CATEGORIES.map((c) => (
          <div key={c} className="bg-white rounded-xl border border-stone-200 p-4">
            <p className="text-xs text-stone-500">{CAT_EMOJI[c]} {c}</p>
            <p className="text-2xl font-bold text-stone-900">{products.filter((p) => p.category === c).length}</p>
          </div>
        ))}
        <div className="bg-white rounded-xl border border-stone-200 p-4">
              <p className="text-xs text-stone-500">Low Stock (&lt; 10)</p>
          <p className="text-2xl font-bold text-stone-900">{products.filter((p) => (p.stock ?? 0) < 10).length}</p>
        </div>
      </div>

      <div className="flex gap-2 flex-wrap mb-4">
        <button onClick={() => setFilter("")} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${filter === "" ? "bg-emerald-700 text-white border-emerald-700" : "bg-white text-stone-700 border-stone-300 hover:bg-stone-50"}`}>All</button>
        {CATEGORIES.map((c) => (
          <button key={c} onClick={() => setFilter(c)} className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${filter === c ? "bg-emerald-700 text-white border-emerald-700" : "bg-white text-stone-700 border-stone-300 hover:bg-stone-50"}`}>
            {CAT_EMOJI[c]} {c}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-stone-500">Loading...</p>
        ) : filtered.length === 0 ? (
          <p className="p-6 text-sm text-stone-500">No products yet. Add your first product.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-stone-600">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Product</th>
                  <th className="text-left px-4 py-3 font-medium">Category</th>
                  <th className="text-left px-4 py-3 font-medium">Price (PKR)</th>
                  <th className="text-left px-4 py-3 font-medium">Stock</th>
                  <th className="text-right px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p._id} className="border-t border-stone-100">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {p.image ? (
                          <img src={p.image} alt={p.name} className="w-10 h-10 rounded-lg object-cover border border-stone-200" />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-stone-100 flex items-center justify-center text-lg">{CAT_EMOJI[p.category] || "📦"}</div>
                        )}
                        <Link href={`/products/${p._id}`} className="block">
                          <p className="font-semibold text-stone-900">{p.name}</p>
                          {p.description && <p className="text-xs text-stone-500 line-clamp-1">{p.description}</p>}
                        </Link>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-stone-700">{CAT_EMOJI[p.category]} {p.category}</td>
                    <td className="px-4 py-3 font-semibold text-stone-900">{Number(p.price).toLocaleString()}</td>
                    <td className={`px-4 py-3 text-stone-700 ${(p.stock ?? 0) < 10 ? "text-red-600 font-semibold" : ""}`}>{p.stock ?? 0}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button onClick={() => openEdit(p)} className="px-3 py-1.5 rounded-full border border-stone-300 text-xs font-medium hover:bg-stone-50 transition">Edit</button>
                        <button onClick={() => handleDelete(p._id)} className="px-3 py-1.5 rounded-full border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 transition">Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{editing ? "Edit Product" : "Add Product"}</h2>
              <button onClick={() => setOpen(false)} className="text-stone-500 hover:text-stone-900 text-xl leading-none">×</button>
            </div>
            <form onSubmit={handleSave} className="flex flex-col gap-3">
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Product name" className="h-10 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="h-10 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500">
                {CATEGORIES.map((c) => <option key={c} value={c}>{CAT_EMOJI[c]} {c}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-3">
                <input required type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Price (PKR)" className="h-10 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                <input type="number" min="0" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} placeholder="Stock qty" className="h-10 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description (optional)" rows={3} className="px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              <input value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} placeholder="Image URL (optional)" className="h-10 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              {error && <p className="text-sm text-red-600">{error}</p>}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setOpen(false)} className="flex-1 h-10 rounded-full border border-stone-300 text-sm font-semibold hover:bg-stone-50 transition">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 h-10 rounded-full bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition disabled:opacity-60">
                  {saving ? "Saving..." : editing ? "Update" : "Add"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
