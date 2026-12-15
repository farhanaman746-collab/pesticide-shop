"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: "📊" },
  { href: "/dashboard/products", label: "Products", icon: "📦" },
  { href: "/dashboard/customers", label: "Customers", icon: "👥" },
  { href: "/dashboard/categories", label: "Categories", icon: "🗂️" },
  { href: "/dashboard/suppliers", label: "Suppliers", icon: "🏭" },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-stone-50 font-sans text-stone-900">
      <aside className={`fixed left-0 top-0 h-full border-r border-stone-200 bg-white z-20 transition-all duration-300 ${collapsed ? "w-16" : "w-64"}`}>
        <div className="flex items-center justify-between h-14 px-4 border-b border-stone-200">
          <Link href="/" className="flex items-center gap-2 font-bold text-emerald-700 text-lg">
            <span>🌱</span>
            <span className={collapsed ? "hidden" : "block"}>KisanAgro</span>
          </Link>
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="p-2 text-stone-500 hover:text-stone-700"
            title="Collapse"
          >
            {collapsed ? "▶" : "◀"}
          </button>
        </div>
        <nav className="p-3 space-y-1">
          {NAV.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition ${
                  active
                    ? "bg-emerald-700 text-white"
                    : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                <span>{item.icon}</span>
                <span className={collapsed ? "hidden" : "block"}>{item.label}</span>
              </Link>
            );
          })}
          <div className="mt-4 pt-4 border-t border-stone-100">
            <Link
              href="/products"
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-stone-600 hover:bg-stone-100 hover:text-stone-900 transition"
            >
              <span>🛒</span>
              <span className={collapsed ? "hidden" : "block"}>View Shop</span>
            </Link>
          </div>
        </nav>
      </aside>

      <div className={`md:pl-64 ${collapsed ? "md:pl-16" : ""}`}>
        {children}
      </div>
    </div>
  );
}
