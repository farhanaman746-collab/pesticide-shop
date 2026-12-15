"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Category {
  _id?: string;
  name: string;
  slug: string;
  description?: string;
}

const emptyForm = { name: "", slug: "", description: "" };

export default function CategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  async function fetchItems() {
    try {
      const res = await fetch("/api/categories");
      const data = await res.json();
      if (!res.ok) throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
      setLoadError("");
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setItems([]);
      setLoadError(err instanceof Error ? err.message : "Failed to load categories");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchItems(); }, []);

  function openAdd() {
    setEditing(null);
    setForm(emptyForm);
    setError("");
    setOpen(true);
  }

  function openEdit(c: Category) {
    setEditing(c);
    setForm({ name: c.name || "", slug: c.slug || "", description: c.description || "" });
    setError("");
    setOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      const url = editing ? `/api/categories` : "/api/categories";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, id: editing?._id }) });
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.error || "Failed"); }
      setOpen(false);
      await fetchItems();
    } catch (err) { setError(err instanceof Error ? err.message : "Failed"); }
    finally { setSaving(false); }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this category?")) return;
    try {
      const res = await fetch(`/api/categories?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      await fetchItems();
    } catch { alert("Delete failed"); }
  }

  return (
    <div className="px-6 py-8">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-stone-900">Categories</h1>
          <p className="text-stone-500 text-sm">Organize your products into categories.</p>
        </div>
        <button onClick={openAdd} className="h-10 px-5 rounded-full bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition">
          + Add Category
        </button>
      </div>

      {loadError && <p className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{loadError}</p>}

      <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-stone-500">Loading...</p>
        ) : items.length === 0 ? (
          <p className="p-6 text-sm text-stone-500">No categories yet. Add your first category.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-stone-50 text-stone-600">
                <tr>
                  <th className="text-left px-4 py-3 font-medium">Category</th>
                  <th className="text-left px-4 py-3 font-medium">Slug</th>
                  <th className="text-left px-4 py-3 font-medium">Description</th>
                  <th className="text-right px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((c) => (
                  <tr key={c._id ?? c.slug} className="border-t border-stone-100">
                    <td className="px-4 py-3 font-semibold text-stone-900">{c.name}</td>
                    <td className="px-4 py-3 text-stone-700 text-xs font-mono">{c.slug}</td>
                    <td className="px-4 py-3 text-stone-700">{c.description || "-"}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-2">
                        <button onClick={() => openEdit(c)} className="px-3 py-1.5 rounded-full border border-stone-300 text-xs font-medium hover:bg-stone-50 transition">Edit</button>
                        <button onClick={() => handleDelete(c._id ?? c.slug)} className="px-3 py-1.5 rounded-full border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 transition">Delete</button>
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
              <h2 className="text-lg font-bold">{editing ? "Edit Category" : "Add Category"}</h2>
              <button onClick={() => setOpen(false)} className="text-stone-500 hover:text-stone-900 text-xl leading-none">×</button>
            </div>
            <form onSubmit={handleSave} className="flex flex-col gap-3">
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Category name" className="h-10 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="Slug (e.g. insecticides)" className="h-10 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description (optional)" rows={3} className="px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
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
