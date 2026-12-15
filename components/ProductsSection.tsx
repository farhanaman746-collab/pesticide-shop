"use client";

import { useMemo, useState } from "react";
import ProductCard from "./ProductCard";
import { categoryEmoji, type ShopProduct } from "@/data/products";

interface ProductsSectionProps {
  products: ShopProduct[];
  title?: string;
  subtitle?: string;
  initialCategory?: string;
  showNotice?: boolean;
}

export default function ProductsSection({
  products,
  title = "Our Herbicide Products",
  subtitle = "Pick by crop or weed type. Contact us on WhatsApp to place your order.",
  initialCategory = "All",
  showNotice = true,
}: ProductsSectionProps) {
  const [cat, setCat] = useState(initialCategory);
  const [q, setQ] = useState("");

  const cats = useMemo(
    () => ["All", ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );

  const activeCat = cats.includes(cat) ? cat : "All";

  const list = products.filter((p) => {
    const matchesCat = activeCat === "All" || p.category === activeCat;
    const needle = q.trim().toLowerCase();
    const haystack = `${p.name} ${p.ai ?? ""} ${p.crop ?? ""} ${p.category} ${p.description} ${p.pack ?? ""}`.toLowerCase();
    return matchesCat && (!needle || haystack.includes(needle));
  });

  return (
    <section id="products" className="scroll-mt-24 py-14" aria-label="Products">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <h2 className="mb-2 font-display text-3xl text-forest-800 sm:text-4xl">{title}</h2>
          <p className="text-stone-500">{subtitle}</p>
        </div>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
            {cats.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCat(c)}
                aria-pressed={c === activeCat}
                className={`rounded-full border-[1.5px] px-4 py-2 text-sm font-medium transition ${
                  c === activeCat
                    ? "border-forest-700 bg-forest-700 text-white"
                    : "border-[#d9d3bb] bg-white text-stone-700 hover:border-forest-500"
                }`}
              >
                {c === "All" ? "All" : `${categoryEmoji(c)} ${c}`}
              </button>
            ))}
          </div>

          <div className="w-full sm:w-auto">
            <label htmlFor="product-search" className="sr-only">
              Search products or crops
            </label>
            <input
              id="product-search"
              className="w-full min-w-60 rounded-full border-[1.5px] border-[#d9d3bb] bg-white px-4 py-2.5 text-sm outline-none transition focus:border-transparent focus:ring-2 focus:ring-forest-500 sm:w-64"
              type="search"
              placeholder="🔍 Search product or crop..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
        </div>

        {list.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {list.map((p, i) => (
              <ProductCard key={p._id} p={p} index={i} />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#d9d3bb] bg-white/60 px-6 py-14 text-center">
            <p className="text-4xl">🔍</p>
            <p className="mt-3 font-medium text-stone-600">No products found.</p>
            <p className="mt-1 text-sm text-stone-500">Try a different search or category.</p>
            <button
              type="button"
              onClick={() => {
                setCat("All");
                setQ("");
              }}
              className="mt-5 rounded-full bg-forest-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-800"
            >
              Clear filters
            </button>
          </div>
        )}

        {showNotice && (
          <div className="mt-8 rounded-2xl border border-[#efdc9b] bg-[#fff7e0] px-5 py-4 text-sm text-[#6a5a1e]">
            ⚠️ Always read the label before use, wear protective clothing and follow the advice of an agriculture
            expert.
          </div>
        )}
      </div>
    </section>
  );
}
