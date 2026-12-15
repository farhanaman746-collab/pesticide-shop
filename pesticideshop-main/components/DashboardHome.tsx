"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const CAT_EMOJI: Record<string, string> = {
  Insecticides: "🐛",
  Herbicides: "🌿",
  Fungicides: "🛡️",
  "Fertilizers & Seeds": "🌾",
};

interface Stat { label: string; value: string | number; href: string; icon: string; color: string; }

export default function DashboardHome() {
  const [stats, setStats] = useState<Stat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const [pRes, cRes, sRes, catRes] = await Promise.all([
          fetch("/api/products"),
          fetch("/api/customers"),
          fetch("/api/suppliers"),
          fetch("/api/categories"),
        ]);
        const products = await pRes.json();
        const customers = await cRes.json();
        const suppliers = await sRes.json();
        const categories = await catRes.json();
        if (!mounted) return;
        setStats([
          { label: "Total Products", value: Array.isArray(products) ? products.length : 0, href: "/dashboard/products", icon: "📦", color: "bg-emerald-50 text-emerald-700" },
          { label: "Total Customers", value: Array.isArray(customers) ? customers.length : 0, href: "/dashboard/customers", icon: "👥", color: "bg-blue-50 text-blue-700" },
          { label: "Total Suppliers", value: Array.isArray(suppliers) ? suppliers.length : 0, href: "/dashboard/suppliers", icon: "🏭", color: "bg-indigo-50 text-indigo-700" },
          { label: "Total Categories", value: Array.isArray(categories) ? categories.length : 0, href: "/dashboard/categories", icon: "🗂️", color: "bg-purple-50 text-purple-700" },
        ]);
      } catch {
        if (!mounted) return;
        setStats([
          { label: "Total Products", value: 0, href: "/dashboard/products", icon: "📦", color: "bg-emerald-50 text-emerald-700" },
          { label: "Total Customers", value: 0, href: "/dashboard/customers", icon: "👥", color: "bg-blue-50 text-blue-700" },
          { label: "Total Suppliers", value: 0, href: "/dashboard/suppliers", icon: "🏭", color: "bg-indigo-50 text-indigo-700" },
          { label: "Total Categories", value: 0, href: "/dashboard/categories", icon: "🗂️", color: "bg-purple-50 text-purple-700" },
        ]);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const quickLinks = [
    { label: "Add Product", href: "/dashboard/products", icon: "📦" },
    { label: "Add Customer", href: "/dashboard/customers", icon: "👥" },
    { label: "Add Category", href: "/dashboard/categories", icon: "🗂️" },
    { label: "Add Supplier", href: "/dashboard/suppliers", icon: "🏭" },
  ];

  return (
    <div className="px-6 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-stone-900">Dashboard</h1>
        <p className="text-stone-500 text-sm">Manage your agro business from one place.</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {stats.map((s) => (
          <a key={s.label} href={s.href} className={`bg-white rounded-xl border border-stone-200 p-5 flex flex-col gap-3 hover:border-emerald-300 hover:shadow-md transition block ${s.color}`}>
            <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${s.color.replace("text-", "bg-").replace("-50", "-100")}`}>{s.icon}</div>
            <p className="text-xs text-stone-500">{s.label}</p>
            <p className="text-2xl font-bold text-stone-900">{s.value}</p>
          </a>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-stone-200 p-6">
        <h2 className="text-lg font-bold text-stone-900 mb-6">Quick Actions</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {quickLinks.map((q) => (
            <a key={q.label} href={q.href} className="flex flex-col items-center gap-2 px-4 py-4 rounded-xl border border-stone-200 bg-white text-stone-600 text-sm font-medium hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 transition">
              <span className="text-2xl">{q.icon}</span>
              {q.label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
