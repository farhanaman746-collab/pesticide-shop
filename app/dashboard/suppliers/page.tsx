"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

interface Supplier {
  _id: string;
  name: string;
  company: string;
  phone: string;
  email: string;
  address: string;
  notes: string;
}

const emptyForm = { name: "", company: "", phone: "", email: "", address: "", notes: "" };

export default function SuppliersPage() {
  const [items, setItems] = useState<Supplier[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");

  async function fetchItems() {
    try {
      const res = await fetch("/api/suppliers");
      const data = await res.json();
      if (!res.ok) throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
      setLoadError("");
      setItems(Array.isArray(data) ? data : []);
    } catch (err) {
      setItems([]);
      setLoadError(err instanceof Error ? err.message : "Failed to load suppliers");
    }
  }

  useEffect(() => {
    (async () => {
      await fetchItems();
      setLoading(false);
    })();
  }, []);

  function openAdd() { setEditing(null); setForm(emptyForm); setError(""); setOpen(true); }
  function openEdit(s: Supplier) {
    setEditing(s);
    setForm({ name: s.name, company: s.company || "", phone: s.phone || "", email: s.email || "", address: s.address || "", notes: s.notes || "" });
    setError(""); setOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true); setError("");
    try {
      const url = editing ? `/api/suppliers/${editing._id}` : "/api/suppliers";
      const method = editing ? "PUT" : "POST";
      const res = await fetch(url, { method, headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      if (!res.ok) { const d = await res.json().catch(() => ({})); throw new Error(d.error || "Failed"); }
      setOpen(false); await fetchItems();
    } catch (err) { setError(err instanceof Error ? err.message : "Failed"); }
    finally { setSaving(false); }
  }

  async function handleDelete(id: string) {
    if (!confirm("Delete this supplier?")) return;
    try {
      const res = await fetch(`/api/suppliers/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      await fetchItems();
    } catch { alert("Delete failed"); }
  }

  return (
    <div className="px-6 py-8">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div><h1 className="text-2xl font-bold">Suppliers</h1><p className="text-sm text-stone-500">Manage pesticide suppliers.</p></div>
          <button onClick={openAdd} className="h-10 px-5 rounded-full bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition">+ Add Supplier</button>
        </div>
        {loadError && <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">Could not load suppliers: {loadError}. Check the MongoDB connection in .env.local.</p>}
        <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden">
          {loading ? <p className="p-6 text-sm text-stone-500">Loading...</p> : items.length === 0 ? <p className="p-6 text-sm text-stone-500">No suppliers yet.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-stone-50 text-stone-600">
                  <tr>
                    <th className="text-left px-4 py-3 font-medium">Name</th>
                    <th className="text-left px-4 py-3 font-medium">Company</th>
                    <th className="text-left px-4 py-3 font-medium">Phone</th>
                    <th className="text-left px-4 py-3 font-medium">Email</th>
                    <th className="text-right px-4 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((s) => (
                    <tr key={s._id} className="border-t border-stone-100">
                      <td className="px-4 py-3 font-semibold text-stone-900">{s.name}</td>
                      <td className="px-4 py-3 text-stone-700">{s.company || "-"}</td>
                      <td className="px-4 py-3 text-stone-700">{s.phone || "-"}</td>
                      <td className="px-4 py-3 text-stone-700">{s.email || "-"}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-2">
                          <button onClick={() => openEdit(s)} className="px-3 py-1.5 rounded-full border border-stone-300 text-xs font-medium hover:bg-stone-50 transition">Edit</button>
                          <button onClick={() => handleDelete(s._id)} className="px-3 py-1.5 rounded-full border border-red-200 text-red-600 text-xs font-medium hover:bg-red-50 transition">Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold">{editing ? "Edit Supplier" : "Add Supplier"}</h2>
              <button onClick={() => setOpen(false)} className="text-stone-500 hover:text-stone-900 text-xl leading-none">×</button>
            </div>
            <form onSubmit={handleSave} className="flex flex-col gap-3">
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Supplier name" className="h-10 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company" className="h-10 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              <div className="grid grid-cols-2 gap-3">
                <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone" className="h-10 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
                <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="Email" className="h-10 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              </div>
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} placeholder="Address" className="h-10 px-3 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Notes (optional)" rows={3} className="px-3 py-2 rounded-xl border border-stone-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500" />
              {error && <p className="text-sm text-red-600">{error}</p>}
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setOpen(false)} className="flex-1 h-10 rounded-full border border-stone-300 text-sm font-semibold hover:bg-stone-50 transition">Cancel</button>
                <button type="submit" disabled={saving} className="flex-1 h-10 rounded-full bg-emerald-700 text-white text-sm font-semibold hover:bg-emerald-800 transition disabled:opacity-60">{saving ? "Saving..." : editing ? "Update" : "Add"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}