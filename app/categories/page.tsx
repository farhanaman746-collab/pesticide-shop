import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { getCollection } from "@/lib/mongodb";
import { CATEGORIES, categoryInfo, slugify } from "@/data/products";

interface Category {
  _id?: unknown;
  name: string;
  slug: string;
  description?: string;
}

const CROP_SLUGS = ["wheat", "maize", "rice", "cotton", "non-selective"];

async function loadCategories(): Promise<Category[]> {
  await io();
  try {
    const collection = await getCollection<Category>("categories");
    const docs = await collection.find({}).sort({ name: 1 }).toArray();
    if (docs.length > 0) {
      return docs.map((d) => ({
        _id: d._id,
        name: String(d.name),
        slug: String(d.slug || slugify(String(d.name))),
        description: d.description ? String(d.description) : undefined,
      }));
    }
  } catch {
    // fall through to the built-in catalogue
  }
  return CATEGORIES.slice(0, 4).map((c) => ({ name: c.name, slug: c.slug, description: c.description }));
}

async function CategoriesContent() {
  const categories = await loadCategories();

  return (
    <>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {categories.map((category) => {
          const info = categoryInfo(category.name);
          return (
            <Link
              key={String(category._id ?? category.slug)}
              href={`/products?category=${encodeURIComponent(category.slug)}`}
              className="group rounded-[18px] border border-sand bg-white p-6 shadow-[0_10px_30px_rgba(16,48,29,0.08)] transition duration-300 hover:-translate-y-1 hover:border-forest-500 hover:shadow-[0_18px_40px_rgba(16,48,29,0.14)]"
            >
              <span
                className="mb-4 grid h-14 w-14 place-items-center rounded-2xl text-[1.7rem]"
                style={{ background: `${info.color}1f` }}
                aria-hidden="true"
              >
                {info.emoji}
              </span>
              <h3 className="font-display text-lg text-forest-900 group-hover:text-forest-500">{category.name}</h3>
              {category.description && <p className="mt-1.5 text-sm leading-relaxed text-stone-500">{category.description}</p>}
              <span className="mt-4 inline-block text-sm font-semibold text-forest-700">Browse products →</span>
            </Link>
          );
        })}
      </div>

      <h2 className="mb-5 mt-14 font-display text-2xl text-forest-800">Shop by crop</h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {CATEGORIES.filter((c) => CROP_SLUGS.includes(c.slug)).map((c) => (
          <Link
            key={c.slug}
            href={`/products?category=${c.slug}`}
            className="group rounded-[18px] border border-sand bg-white p-5 text-center shadow-[0_10px_30px_rgba(16,48,29,0.08)] transition duration-300 hover:-translate-y-1 hover:border-forest-500"
          >
            <span className="text-3xl" aria-hidden="true">{c.emoji}</span>
            <span className="mt-2 block font-display text-[1.05rem] text-forest-900 group-hover:text-forest-500">{c.name}</span>
            <span className="mt-1 block text-xs leading-relaxed text-stone-500">{c.description}</span>
          </Link>
        ))}
      </div>
    </>
  );
}

export default function CategoriesPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-10 sm:px-6">
      <div className="mb-8 text-center">
        <span className="mb-3 inline-block rounded-full bg-[#e6f3d3] px-4 py-1 text-xs font-semibold tracking-wide text-forest-800">
          🗂️ Find it faster
        </span>
        <h1 className="font-display text-3xl text-forest-900 sm:text-4xl">Categories</h1>
        <p className="mx-auto mt-2 max-w-lg text-sm text-stone-500 sm:text-base">
          Browse by product type or by your crop.
        </p>
      </div>

      <Suspense
        fallback={
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4" role="status" aria-label="Loading categories">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-44 animate-pulse rounded-[18px] bg-white" />
            ))}
          </div>
        }
      >
        <CategoriesContent />
      </Suspense>
    </main>
  );
}
