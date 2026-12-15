"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Bottle from "@/components/Bottle";
import ProductCard from "@/components/ProductCard";
import { useCart } from "@/context/CartContext";
import {
  categoryColor,
  categoryEmoji,
  fallbackProducts,
  formatRs,
  normalizeProduct,
  normalizeProducts,
  waLink,
  type ShopProduct,
} from "@/data/products";

function ProductDetailInner() {
  const params = useParams();
  const id = typeof params?.id === "string" ? params.id : Array.isArray(params?.id) ? params.id[0] : "";
  const [product, setProduct] = useState<ShopProduct | null>(null);
  const [related, setRelated] = useState<ShopProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState("");
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    if (!id) return;
    let mounted = true;

    async function loadStaticFallback() {
      const found = fallbackProducts.find((p) => p._id === id);
      if (!found) return false;
      if (mounted) {
        setProduct(found);
        setRelated(fallbackProducts.filter((p) => p.category === found.category && p._id !== found._id).slice(0, 4));
      }
      return true;
    }

    (async () => {
      try {
        const res = await fetch(`/api/products/${id}`);
        if (!res.ok) {
          const usedFallback = await loadStaticFallback();
          if (!usedFallback && mounted) setNotFound(true);
          return;
        }
        const data = await res.json();
        if (!data || typeof data !== "object" || !("name" in data)) {
          const usedFallback = await loadStaticFallback();
          if (!usedFallback && mounted) setNotFound(true);
          return;
        }
        const normalized = normalizeProduct(data);
        if (mounted) setProduct(normalized);

        try {
          const listRes = await fetch("/api/products");
          const listData = await listRes.json().catch(() => []);
          if (mounted) {
            const all = normalizeProducts(listData);
            setRelated(all.filter((p) => p._id !== normalized._id && p.category === normalized.category).slice(0, 4));
          }
        } catch {
          // related products are optional
        }
      } catch {
        const usedFallback = await loadStaticFallback();
        if (!usedFallback && mounted) setError("Failed to load product. Please try again.");
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [id]);

  const stock = product?.stock;
  const outOfStock = stock !== undefined && stock <= 0;
  const canAdd = !!product && !product.isStatic && !outOfStock;
  const maxQty = stock !== undefined && stock > 0 ? stock : 99;

  const orderMsg = useMemo(
    () =>
      product
        ? `Hello, I would like to order ${product.name}${product.pack ? ` (${product.pack})` : ""} x ${qty}. Please share price and availability.`
        : "",
    [product, qty]
  );

  function clampQty(n: number) {
    return Math.max(1, Math.min(maxQty, n));
  }

  function handleAddToCart() {
    if (!product || !canAdd) return;
    addItem(product._id, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6" role="status" aria-label="Loading product">
        <div className="h-4 w-40 animate-pulse rounded bg-sand" />
        <div className="mt-6 grid gap-8 overflow-hidden rounded-[24px] bg-white p-6 shadow-[0_10px_30px_rgba(16,48,29,0.10)] md:grid-cols-2">
          <div className="h-72 animate-pulse rounded-2xl bg-sand/70" />
          <div className="space-y-4">
            <div className="h-6 w-1/3 animate-pulse rounded bg-sand" />
            <div className="h-9 w-3/4 animate-pulse rounded bg-sand" />
            <div className="h-20 w-full animate-pulse rounded bg-sand" />
            <div className="h-12 w-2/3 animate-pulse rounded-full bg-sand" />
          </div>
        </div>
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-16 text-center sm:px-6">
        <p className="text-5xl">🔍</p>
        <h1 className="mt-4 font-display text-2xl text-forest-900">Product not found</h1>
        <p className="mt-2 text-sm text-stone-500">This product may have been removed from the shop.</p>
        <Link href="/products" className="mt-6 inline-block rounded-full bg-forest-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest-800">
          Browse Products
        </Link>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="mx-auto w-full max-w-6xl px-4 py-16 text-center sm:px-6">
        <p className="text-5xl">⚠️</p>
        <h1 className="mt-4 font-display text-2xl text-forest-900">{error || "Something went wrong"}</h1>
        <Link href="/products" className="mt-6 inline-block rounded-full bg-forest-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest-800">
          Back to Products
        </Link>
      </main>
    );
  }

  const color = product.color || categoryColor(product.category);

  const specs: { label: string; value: string }[] = [
    { label: "Category", value: `${categoryEmoji(product.category)} ${product.category}` },
    ...(product.ai ? [{ label: "Active ingredient", value: product.ai }] : []),
    ...(product.crop ? [{ label: "Crops / use", value: product.crop }] : []),
    ...(product.pack ? [{ label: "Pack size", value: product.pack }] : []),
    ...(stock !== undefined
      ? [{ label: "Stock", value: outOfStock ? "Out of stock" : stock < 10 ? `Only ${stock} left` : "In stock" }]
      : []),
  ];

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <nav aria-label="Breadcrumb" className="mb-5 text-sm text-stone-500">
        <Link href="/" className="hover:text-forest-700">Home</Link>
        <span className="mx-1.5">/</span>
        <Link href="/products" className="hover:text-forest-700">Products</Link>
        <span className="mx-1.5">/</span>
        <span className="font-medium text-forest-800">{product.name}</span>
      </nav>

      <div className="grid overflow-hidden rounded-[24px] bg-white shadow-[0_10px_30px_rgba(16,48,29,0.10)] md:grid-cols-2">
        <div
          className="relative grid min-h-[280px] place-items-center p-8"
          style={{ background: `linear-gradient(160deg,${color}26,${color}0d)` }}
        >
          <span className="absolute left-4 top-4 rounded-full bg-white px-3.5 py-1.5 text-xs font-semibold text-forest-800 shadow-sm">
            {categoryEmoji(product.category)} {product.category}
          </span>
          {product.image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.image} alt={product.name} className="max-h-[340px] w-full object-contain" />
          ) : (
            <Bottle color={color} height={240} className="h-auto w-[170px] drop-shadow-[0_16px_20px_rgba(0,0,0,0.22)]" />
          )}
        </div>

        <div className="flex flex-col gap-4 p-6 sm:p-8">
          <div>
            <h1 className="font-display text-2xl leading-tight text-forest-900 sm:text-3xl">{product.name}</h1>
            <p className="mt-2 font-display text-2xl font-bold text-forest-700">
              {formatRs(product.price)}
              {product.pack && (
                <span className="ml-2 align-middle font-sans text-sm font-medium text-stone-500">per {product.pack}</span>
              )}
            </p>
          </div>

          {product.description && <p className="text-sm leading-relaxed text-stone-600">{product.description}</p>}

          <dl className="divide-y divide-stone-100 rounded-2xl border border-stone-100 bg-cream/60">
            {specs.map((s) => (
              <div key={s.label} className="flex items-center justify-between gap-4 px-4 py-2.5 text-sm">
                <dt className="text-stone-500">{s.label}</dt>
                <dd className="text-right font-medium text-stone-800">{s.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-auto">
            {!product.isStatic && (
              <div className="mb-4 flex flex-wrap items-center gap-3">
                <span className="text-sm font-medium text-stone-700">Quantity</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQty((q) => clampQty(q - 1))}
                    disabled={qty <= 1 || !canAdd}
                    className="grid h-10 w-10 place-items-center rounded-full border border-stone-300 text-lg transition hover:border-forest-500 disabled:opacity-40"
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <span className="min-w-8 text-center font-semibold" aria-live="polite">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => clampQty(q + 1))}
                    disabled={!canAdd || qty >= maxQty}
                    className="grid h-10 w-10 place-items-center rounded-full border border-stone-300 text-lg transition hover:border-forest-500 disabled:opacity-40"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
                {stock !== undefined && stock > 0 && stock < 10 && (
                  <span className="text-xs font-semibold text-amber-600">Only {stock} left in stock</span>
                )}
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              {canAdd && (
                <button
                  type="button"
                  onClick={handleAddToCart}
                  className={`inline-flex h-12 items-center rounded-full px-6 text-sm font-semibold text-white transition ${
                    added ? "bg-emerald-600" : "bg-forest-700 hover:bg-forest-800"
                  }`}
                >
                  {added ? "Added to Cart ✓" : "Add to Cart"}
                </button>
              )}
              <a
                href={waLink(orderMsg)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center rounded-full bg-[#25d366] px-6 text-sm font-semibold text-white transition hover:brightness-95"
              >
                Order on WhatsApp
              </a>
              {added && (
                <Link href="/cart" className="inline-flex h-12 items-center rounded-full border-[1.5px] border-forest-700 px-6 text-sm font-semibold text-forest-700 transition hover:bg-forest-50">
                  View Cart →
                </Link>
              )}
            </div>

            {outOfStock && <p className="mt-3 text-xs font-medium text-red-600">This product is currently out of stock. Message us on WhatsApp to ask about availability.</p>}
            {product.isStatic && <p className="mt-3 text-xs text-stone-500">Order on WhatsApp to confirm price and availability.</p>}

            <p className="mt-5 rounded-xl border border-[#efdc9b] bg-[#fff7e0] px-4 py-3 text-xs leading-relaxed text-[#6a5a1e]">
              ⚠️ Always read the label before use, wear protective clothing and follow the advice of an agriculture expert.
            </p>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-12" aria-label="Related products">
          <h2 className="mb-5 font-display text-2xl text-forest-800">Related products</h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p, i) => (
              <ProductCard key={p._id} p={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6" role="status" aria-label="Loading product">
          <div className="h-4 w-40 animate-pulse rounded bg-sand" />
          <div className="mt-6 grid gap-8 overflow-hidden rounded-[24px] bg-white p-6 shadow-[0_10px_30px_rgba(16,48,29,0.10)] md:grid-cols-2">
            <div className="h-72 animate-pulse rounded-2xl bg-sand/70" />
            <div className="space-y-4">
              <div className="h-6 w-1/3 animate-pulse rounded bg-sand" />
              <div className="h-9 w-3/4 animate-pulse rounded bg-sand" />
              <div className="h-20 w-full animate-pulse rounded bg-sand" />
              <div className="h-12 w-2/3 animate-pulse rounded-full bg-sand" />
            </div>
          </div>
        </main>
      }
    >
      <ProductDetailInner />
    </Suspense>
  );
}
