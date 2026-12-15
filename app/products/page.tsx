"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import ProductsSection from "@/components/ProductsSection";
import { CATEGORIES, normalizeProducts, slugify, type ShopProduct } from "@/data/products";

function resolveInitialCategory(param: string | null, products: ShopProduct[]): string {
  if (!param) return "All";
  const bySlug = CATEGORIES.find((c) => c.slug === slugify(param));
  if (bySlug) return bySlug.name;
  const match = products.find((p) => slugify(p.category) === slugify(param));
  return match ? match.category : "All";
}

function ProductsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" role="status" aria-label="Loading products">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="overflow-hidden rounded-[18px] bg-white shadow-[0_10px_30px_rgba(16,48,29,0.10)]">
          <div className="h-[190px] animate-pulse bg-sand/70" />
          <div className="space-y-3 p-5">
            <div className="h-5 w-3/4 animate-pulse rounded bg-sand" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-sand" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-sand" />
            <div className="h-9 w-1/2 animate-pulse rounded-full bg-sand" />
          </div>
        </div>
      ))}
    </div>
  );
}

function ProductsPageInner() {
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get("category");
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const res = await fetch("/api/products");
        const data = await res.json().catch(() => []);
        if (mounted) setProducts(normalizeProducts(data));
      } catch {
        if (mounted) setProducts(normalizeProducts([]));
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const initialCategory = useMemo(
    () => resolveInitialCategory(categoryParam, products),
    [categoryParam, products]
  );

  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
      <div className="pb-2 pt-10 text-center">
        <span className="mb-3 inline-block rounded-full bg-[#e6f3d3] px-4 py-1 text-xs font-semibold tracking-wide text-forest-800">
          🌿 Genuine stock · Fair prices
        </span>
        <h1 className="font-display text-3xl text-forest-900 sm:text-4xl">Our Products</h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-stone-500 sm:text-base">
          Quality insecticides, herbicides, fungicides, and fertilizers at fair prices. Search by product,
          active ingredient or crop.
        </p>
      </div>

      {loading ? (
        <div className="py-10">
          <ProductsSkeleton />
        </div>
      ) : (
        <ProductsSection
          key={initialCategory}
          products={products}
          title="All Products"
          subtitle="Pick by category or search your crop. Order on WhatsApp or add to cart."
          initialCategory={initialCategory}
        />
      )}
    </main>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-10 sm:px-6">
          <ProductsSkeleton />
        </main>
      }
    >
      <ProductsPageInner />
    </Suspense>
  );
}
