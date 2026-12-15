"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Bottle from "./Bottle";
import { useCart } from "@/context/CartContext";
import {
  categoryColor,
  categoryEmoji,
  formatRs,
  waLink,
  type ShopProduct,
} from "@/data/products";

interface ProductCardProps {
  p: ShopProduct;
  index?: number;
}

export default function ProductCard({ p, index = 0 }: ProductCardProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const color = p.color || categoryColor(p.category);
  const outOfStock = p.stock !== undefined && p.stock <= 0;
  const lowStock = p.stock !== undefined && p.stock > 0 && p.stock < 10;
  const detailHref = p.isStatic ? null : `/products/${p._id}`;
  const orderMsg = `Hello, I would like to order ${p.name}${p.pack ? ` (${p.pack})` : ""}. Please share price and availability.`;

  function handleAdd() {
    if (outOfStock || p.isStatic) return;
    addItem(p._id, 1);
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 1600);
  }

  const imageBlock = (
    <>
      <span className="absolute left-3 top-3 z-10 rounded-full bg-white px-3 py-1 text-[0.72rem] font-semibold text-forest-800 shadow-sm">
        {categoryEmoji(p.category)} {p.category}
      </span>
      {p.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={p.image} alt={p.name} className="h-[150px] w-full object-contain p-3" />
      ) : (
        <Bottle color={color} height={140} className="drop-shadow-[0_8px_10px_rgba(0,0,0,0.18)]" />
      )}
    </>
  );

  return (
    <article
      className="group flex animate-rise flex-col overflow-hidden rounded-[18px] bg-white opacity-0 shadow-[0_10px_30px_rgba(16,48,29,0.10)] transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_rgba(16,48,29,0.18)]"
      style={{ animationDelay: `${index * 70}ms` }}
    >
      {detailHref ? (
        <Link
          href={detailHref}
          className="relative grid h-[190px] place-items-center"
          style={{ background: `linear-gradient(160deg,${color}22,${color}0d)` }}
          aria-label={p.name}
        >
          {imageBlock}
        </Link>
      ) : (
        <div
          className="relative grid h-[190px] place-items-center"
          style={{ background: `linear-gradient(160deg,${color}22,${color}0d)` }}
        >
          {imageBlock}
        </div>
      )}

      <div className="flex flex-1 flex-col gap-1 px-5 pb-5 pt-4">
        <h3 className="font-display text-[1.15rem] leading-snug text-forest-900">
          {detailHref ? (
            <Link href={detailHref} className="hover:text-forest-500">
              {p.name}
            </Link>
          ) : (
            p.name
          )}
        </h3>

        {p.ai && <p className="text-[0.82rem] text-stone-500">Active: {p.ai}</p>}
        {p.crop && <p className="mt-1 text-sm text-stone-500">🌱 {p.crop}</p>}
        {p.pack && <p className="text-sm text-stone-500">📦 {p.pack}</p>}

        {(p.stock !== undefined || p.description) && (
          <p className="mt-1 flex items-center justify-between gap-2 text-xs">
            {p.stock !== undefined ? (
              outOfStock ? (
                <span className="font-semibold text-red-600">Out of stock</span>
              ) : lowStock ? (
                <span className="font-semibold text-amber-600">Only {p.stock} left</span>
              ) : (
                <span className="font-medium text-forest-700">In stock</span>
              )
            ) : (
              <span />
            )}
          </p>
        )}

        <div className="mt-auto flex items-end justify-between gap-3 pt-4">
          <p className="font-display text-[1.3rem] font-bold leading-tight text-forest-700">
            {formatRs(p.price)}
            {p.pack && <span className="block font-sans text-[0.72rem] font-medium text-stone-500">per {p.pack}</span>}
          </p>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          {!p.isStatic && (
            <button
              type="button"
              onClick={handleAdd}
              disabled={outOfStock}
              className={`rounded-full px-4 py-2 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50 ${
                added ? "bg-emerald-600" : "bg-forest-700 hover:bg-forest-800"
              }`}
            >
              {added ? "Added ✓" : outOfStock ? "Out of Stock" : "Add to Cart"}
            </button>
          )}
          <a
            className="rounded-full bg-[#25d366] px-4 py-2 text-sm font-semibold text-white transition hover:brightness-95"
            target="_blank"
            rel="noopener noreferrer"
            href={waLink(orderMsg)}
          >
            Order
          </a>
        </div>
      </div>
    </article>
  );
}
