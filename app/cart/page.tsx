"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Bottle from "@/components/Bottle";
import { useCart } from "@/context/CartContext";
import {
  categoryColor,
  fallbackProducts,
  formatRs,
  normalizeProducts,
  waLink,
  type ShopProduct,
} from "@/data/products";

interface CheckoutForm {
  customerName: string;
  phone: string;
  address: string;
}

export default function CartPage() {
  const { items, removeItem, updateQuantity, clearCart } = useCart();
  const [products, setProducts] = useState<ShopProduct[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [form, setForm] = useState<CheckoutForm>({ customerName: "", phone: "", address: "" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/products");
        const data = await res.json().catch(() => []);
        const normalized = normalizeProducts(data);
        const merged = [
          ...normalized,
          ...fallbackProducts.filter((f) => !normalized.some((n) => n._id === f._id)),
        ];
        setProducts(merged);
      } catch {
        setProducts(fallbackProducts);
      } finally {
        setProductsLoading(false);
      }
    })();
  }, []);

  const productById = new Map(products.map((p) => [p._id, p]));
  const lines = items
    .map((i) => ({ ...i, product: productById.get(i.productId) }))
    .filter((i) => i.product);

  const subtotal = lines.reduce((sum, l) => sum + (l.product?.price ?? 0) * l.quantity, 0);
  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);

  function adjustQty(productId: string, quantity: number, delta: number) {
    const next = quantity + delta;
    if (next <= 0) removeItem(productId);
    else updateQuantity(productId, next);
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.customerName.trim() || !form.phone.trim() || !form.address.trim()) {
      setError("Please fill in customer name, phone and address.");
      return;
    }
    if (lines.length === 0) {
      setError("Your cart is empty.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.customerName.trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          items: lines.map((l) => ({
            productId: l.productId,
            name: l.product?.name ?? l.productId,
            quantity: l.quantity,
            price: l.product?.price ?? 0,
          })),
          total: subtotal,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Failed to place order");
      clearCart();
      setOrderId(data.orderId ?? data.id ?? data._id ?? null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  }

  function whatsAppOrderUrl() {
    const itemLines = lines
      .map((l, i) => `${i + 1}. ${l.product?.name} x ${l.quantity} — ${formatRs((l.product?.price ?? 0) * l.quantity)}`)
      .join("\n");
    const parts = [
      "Hello Kisan Agro, I would like to order:",
      itemLines,
      `Total: ${formatRs(subtotal)}`,
    ];
    if (form.customerName.trim()) parts.push(`Name: ${form.customerName.trim()}`);
    if (form.phone.trim()) parts.push(`Phone: ${form.phone.trim()}`);
    if (form.address.trim()) parts.push(`Address: ${form.address.trim()}`);
    return waLink(parts.join("\n"));
  }

  if (orderId) {
    return (
      <main className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-16 sm:px-6">
        <div className="flex w-full flex-col items-center gap-4 rounded-[24px] bg-white p-8 text-center shadow-[0_10px_30px_rgba(16,48,29,0.10)]">
          <span className="text-5xl">✅</span>
          <h1 className="font-display text-2xl text-forest-900">Order placed!</h1>
          <p className="text-sm text-stone-600">Your Cash on Delivery order has been submitted. We will call you to confirm.</p>
          {orderId && <p className="text-sm font-semibold text-forest-700">Order ID: {String(orderId)}</p>}
          <Link href="/products" className="mt-2 inline-block rounded-full bg-forest-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest-800">
            Continue Shopping
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <h1 className="font-display text-3xl text-forest-900">Your Cart</h1>
        <p className="mt-1 text-sm text-stone-500">
          Review your items and check out with Cash on Delivery or WhatsApp.
        </p>
      </div>

      {productsLoading ? (
        <div className="space-y-3" role="status" aria-label="Loading cart">
          {[0, 1].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-white shadow-sm" />
          ))}
        </div>
      ) : lines.length === 0 ? (
        <div className="rounded-[24px] bg-white p-10 text-center shadow-[0_10px_30px_rgba(16,48,29,0.10)]">
          <p className="text-5xl">🛒</p>
          <p className="mt-4 font-medium text-stone-700">Your cart is empty.</p>
          <p className="mt-1 text-sm text-stone-500">Browse our herbicides and add products to your cart.</p>
          <Link href="/products" className="mt-6 inline-block rounded-full bg-forest-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-forest-800">
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="overflow-hidden rounded-[24px] bg-white shadow-[0_10px_30px_rgba(16,48,29,0.10)]">
            <ul className="divide-y divide-stone-100">
              {lines.map((l) => {
                const p = l.product!;
                const color = p.color || categoryColor(p.category);
                return (
                  <li key={l.productId} className="flex gap-4 p-4 sm:p-5">
                    <div
                      className="grid h-[76px] w-[76px] shrink-0 place-items-center overflow-hidden rounded-2xl"
                      style={{ background: `linear-gradient(160deg,${color}26,${color}0d)` }}
                    >
                      {p.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.image} alt={p.name} className="h-full w-full object-contain p-1.5" />
                      ) : (
                        <Bottle color={color} height={62} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <Link href={p.isStatic ? "/products" : `/products/${p._id}`} className="font-semibold text-forest-900 hover:text-forest-500">
                          {p.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeItem(l.productId)}
                          className="shrink-0 rounded-full border border-red-200 px-3 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50"
                        >
                          Remove
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-stone-500">
                        {formatRs(p.price)}{p.pack ? ` · per ${p.pack}` : ""}
                      </p>
                      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => adjustQty(l.productId, l.quantity, -1)}
                            className="grid h-8 w-8 place-items-center rounded-full border border-stone-300 transition hover:border-forest-500"
                            aria-label={`Decrease quantity of ${p.name}`}
                          >
                            −
                          </button>
                          <span className="min-w-7 text-center text-sm font-semibold" aria-live="polite">{l.quantity}</span>
                          <button
                            type="button"
                            onClick={() => adjustQty(l.productId, l.quantity, 1)}
                            className="grid h-8 w-8 place-items-center rounded-full border border-stone-300 transition hover:border-forest-500"
                            aria-label={`Increase quantity of ${p.name}`}
                          >
                            +
                          </button>
                        </div>
                        <p className="font-display text-lg font-bold text-forest-700">
                          {formatRs(p.price * l.quantity)}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="flex items-center justify-between border-t border-stone-100 bg-cream/60 px-5 py-4 text-sm">
              <Link href="/products" className="font-medium text-forest-700 hover:underline">
                ← Continue shopping
              </Link>
              <button type="button" onClick={clearCart} className="font-medium text-stone-500 transition hover:text-red-600">
                Clear cart
              </button>
            </div>
          </div>

          <div className="space-y-5">
            <div className="rounded-[24px] bg-white p-6 shadow-[0_10px_30px_rgba(16,48,29,0.10)]">
              <h2 className="font-display text-lg text-forest-900">Order summary</h2>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-stone-500">Items</dt>
                  <dd className="font-medium">{itemCount}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500">Subtotal</dt>
                  <dd className="font-medium">{formatRs(subtotal)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone-500">Delivery</dt>
                  <dd className="font-medium text-forest-700">Confirm on call</dd>
                </div>
                <div className="flex justify-between border-t border-stone-100 pt-3 text-base">
                  <dt className="font-semibold">Total</dt>
                  <dd className="font-display text-xl font-bold text-forest-700">{formatRs(subtotal)}</dd>
                </div>
              </dl>
            </div>

            <form
              onSubmit={handleCheckout}
              className="flex flex-col gap-3 rounded-[24px] bg-white p-6 shadow-[0_10px_30px_rgba(16,48,29,0.10)]"
            >
              <h2 className="font-display text-lg text-forest-900">Cash on Delivery</h2>
              <div>
                <label htmlFor="co-name" className="mb-1 block text-xs font-medium text-stone-600">Full name</label>
                <input
                  id="co-name"
                  required
                  value={form.customerName}
                  onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                  placeholder="Your name"
                  className="h-11 w-full rounded-xl border border-stone-300 px-3 text-sm outline-none transition focus:border-forest-500 focus:ring-2 focus:ring-forest-500/30"
                />
              </div>
              <div>
                <label htmlFor="co-phone" className="mb-1 block text-xs font-medium text-stone-600">Phone</label>
                <input
                  id="co-phone"
                  required
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="03xx-xxxxxxx"
                  className="h-11 w-full rounded-xl border border-stone-300 px-3 text-sm outline-none transition focus:border-forest-500 focus:ring-2 focus:ring-forest-500/30"
                />
              </div>
              <div>
                <label htmlFor="co-address" className="mb-1 block text-xs font-medium text-stone-600">Delivery address</label>
                <input
                  id="co-address"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Village / town, district"
                  className="h-11 w-full rounded-xl border border-stone-300 px-3 text-sm outline-none transition focus:border-forest-500 focus:ring-2 focus:ring-forest-500/30"
                />
              </div>

              {error && <p className="rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600" role="alert">{error}</p>}

              <button
                type="submit"
                disabled={submitting}
                className="h-12 rounded-full bg-forest-700 text-sm font-semibold text-white transition hover:bg-forest-800 disabled:opacity-60"
              >
                {submitting ? "Placing order..." : "Place Order (COD)"}
              </button>

              <div className="flex items-center gap-3 text-xs text-stone-400" aria-hidden="true">
                <span className="h-px flex-1 bg-stone-200" /> or <span className="h-px flex-1 bg-stone-200" />
              </div>

              <a
                href={whatsAppOrderUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center justify-center rounded-full bg-[#25d366] text-sm font-semibold text-white transition hover:brightness-95"
              >
                Order via WhatsApp
              </a>
              <p className="text-center text-xs text-stone-400">Fill the form above and your details will be added to the WhatsApp message.</p>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
