import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import Bottle from "@/components/Bottle";
import ProductsSection from "@/components/ProductsSection";
import { getCollection } from "@/lib/mongodb";
import {
  CATEGORIES,
  fallbackProducts,
  formatRs,
  normalizeProducts,
  waLink,
  type ShopProduct,
} from "@/data/products";

async function loadFeaturedProducts(): Promise<ShopProduct[]> {
  await io();
  try {
    const collection = await getCollection("products");
    const docs = await collection.find({}).sort({ createdAt: -1 }).toArray();
    const products = normalizeProducts(docs);
    if (products[0]?._id.startsWith("static-")) return products;
    const herbicides = products.filter((p) => p.category.toLowerCase().includes("herbicid"));
    const rest = products.filter((p) => !p.category.toLowerCase().includes("herbicid"));
    return [...herbicides, ...rest].slice(0, 8);
  } catch {
    return fallbackProducts;
  }
}

async function FeaturedProducts() {
  const products = await loadFeaturedProducts();
  return <ProductsSection products={products} />;
}

function ProductsSkeleton() {
  return (
    <section id="products" className="scroll-mt-24 py-14" aria-label="Products">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
        <div className="mx-auto mb-8 h-10 w-72 animate-pulse rounded-full bg-sand" role="status" aria-label="Loading products" />
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="overflow-hidden rounded-[18px] bg-white shadow-[0_10px_30px_rgba(16,48,29,0.10)]">
              <div className="h-[190px] animate-pulse bg-sand/70" />
              <div className="space-y-3 p-5">
                <div className="h-5 w-3/4 animate-pulse rounded bg-sand" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-sand" />
                <div className="h-9 w-2/3 animate-pulse rounded-full bg-sand" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const FEATURES = [
  { icon: "✅", title: "Genuine Products", text: "Only original stock from registered companies." },
  { icon: "🧑‍🌾", title: "Free Advice", text: "Choose the right herbicide for your crop and weeds." },
  { icon: "💰", title: "Fair Prices", text: "Farmer-friendly rates and bulk discounts." },
  { icon: "🚚", title: "Fast Delivery", text: "Quick delivery to nearby areas." },
];

const STATS = [
  { value: "500+", label: "Happy Farmers" },
  { value: "40+", label: "Products" },
  { value: "10 Yrs", label: "Experience" },
];

const ABOUT_POINTS = [
  "Expert staff and correct dosage guidance",
  "Company seal and batch number on every product",
  "Spray advice based on weather and crop stage",
];

export default function Home() {
  const adviceWa = waLink("Hello, I need advice about herbicides.");

  return (
    <main id="top">
      <section className="relative overflow-hidden bg-gradient-to-br from-forest-900 via-[#17452a] to-forest-700 text-white">
        <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-brand-lime/20 blur-3xl" aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-40 -left-24 h-80 w-80 rounded-full bg-brand-lime/10 blur-3xl" aria-hidden="true" />

        <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-4 pb-24 pt-16 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:pb-28 lg:pt-20">
          <div className="animate-hero-rise">
            <span className="mb-5 inline-block rounded-full bg-brand-lime/15 px-4 py-1.5 text-[0.8rem] font-semibold tracking-wide text-brand-lime">
              🌾 The farmer&apos;s trusted partner
            </span>
            <h1 className="mb-5 font-display text-[clamp(2.4rem,5vw,3.9rem)] leading-[1.12]">
              Keep your crops <span className="text-brand-lime">free from weeds</span>
            </h1>
            <p className="mb-8 max-w-xl text-[1.05rem] leading-relaxed text-[#d6e8db]">
              Genuine, high-quality herbicides with expert advice at fair prices — for wheat, rice, cotton,
              sugarcane and vegetables.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full bg-brand-lime px-6 py-3.5 font-semibold text-forest-900 transition hover:-translate-y-0.5 hover:brightness-105"
              >
                View Products →
              </Link>
              <a
                href={adviceWa}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-white/40 px-6 py-3.5 font-semibold text-white transition hover:bg-white/10"
              >
                Get Advice
              </a>
            </div>
            <dl className="mt-10 flex flex-wrap gap-8">
              {STATS.map((s) => (
                <div key={s.label}>
                  <dt className="sr-only">{s.label}</dt>
                  <dd className="font-display text-[1.8rem] font-bold leading-none text-brand-lime">{s.value}</dd>
                  <dd className="mt-1 text-[0.85rem] text-[#c3dac9]">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative hidden place-items-center lg:grid" aria-hidden="true">
            <div className="relative w-full max-w-sm rounded-[28px] border border-white/20 bg-white/10 p-8 text-center backdrop-blur-md">
              <div className="animate-float">
                <Bottle color="#3f9a58" height={200} className="mx-auto h-auto w-[150px] drop-shadow-[0_14px_18px_rgba(0,0,0,0.35)]" />
              </div>
              <p className="mt-4 text-[0.95rem] leading-relaxed text-[#d6e8db]">
                <b className="text-white">Right product, right time</b>
                <br />
                For a healthier harvest
              </p>
            </div>
            <div className="absolute -left-2 top-10 animate-float rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-forest-800 shadow-lg [animation-delay:0.8s]">
              🌿 40+ Products
            </div>
            <div className="absolute -right-2 bottom-14 animate-float rounded-2xl bg-white px-4 py-2.5 text-sm font-semibold text-forest-800 shadow-lg [animation-delay:1.6s]">
              💬 Free Advice
            </div>
          </div>
        </div>

        <svg className="absolute bottom-0 left-0 block h-[70px] w-full text-cream" viewBox="0 0 1440 70" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0,70 C360,0 1080,0 1440,70 Z" fill="currentColor" />
        </svg>
      </section>

      <section className="pb-4 pt-12" aria-label="Why shop with Kisan Agro">
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-5 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-[18px] bg-white p-6 shadow-[0_10px_30px_rgba(16,48,29,0.10)] transition duration-300 hover:-translate-y-1"
            >
              <div className="mb-4 grid h-12 w-12 place-items-center rounded-[14px] bg-[#e6f3d3] text-2xl">{f.icon}</div>
              <h3 className="mb-1.5 font-display text-[1.1rem] text-forest-900">{f.title}</h3>
              <p className="text-[0.92rem] text-stone-500">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <Suspense fallback={<ProductsSkeleton />}>
        <FeaturedProducts />
      </Suspense>

      <div className="mx-auto w-full max-w-6xl px-4 pb-4 text-center sm:px-6">
        <Link
          href="/products"
          className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-forest-700 px-6 py-3 font-semibold text-forest-700 transition hover:bg-forest-700 hover:text-white"
        >
          View all products →
        </Link>
      </div>

      <section className="py-10" aria-label="Shop by category">
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-forest-800 sm:text-3xl">Shop by category</h2>
              <p className="mt-1 text-sm text-stone-500">Find the right solution for your crop and problem.</p>
            </div>
            <Link href="/categories" className="text-sm font-semibold text-forest-700 hover:underline">
              All categories →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.slice(0, 4).map((c) => (
              <Link
                key={c.slug}
                href={`/products?category=${c.slug}`}
                className="group rounded-[18px] border border-sand bg-white p-6 shadow-[0_10px_30px_rgba(16,48,29,0.08)] transition duration-300 hover:-translate-y-1 hover:border-forest-500"
              >
                <span className="mb-4 grid h-12 w-12 place-items-center rounded-[14px] text-2xl" style={{ background: `${c.color}1f` }}>
                  {c.emoji}
                </span>
                <h3 className="font-display text-lg text-forest-900 group-hover:text-forest-500">{c.name}</h3>
                <p className="mt-1 text-sm text-stone-500">{c.description}</p>
                <span className="mt-3 inline-block text-sm font-semibold text-forest-700">Browse →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section id="about" className="scroll-mt-24 py-14" aria-label="About Kisan Agro">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <h2 className="mb-4 font-display text-[2.2rem] leading-tight text-forest-800">
              Kisan Agro — your land&apos;s partner
            </h2>
            <p className="mb-4 text-stone-500">
              We supply safe and effective herbicides so you can get more yield at lower cost.
            </p>
            <ul className="mt-5 grid gap-3">
              {ABOUT_POINTS.map((point) => (
                <li key={point} className="flex items-start gap-2.5 text-stone-700">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#e6f3d3] text-xs font-bold text-forest-700">✓</span>
                  {point}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-stone-500">
              Popular right now:{" "}
              <span className="font-semibold text-forest-800">
                Glyphosate 41% SL · {formatRs(1850)}
              </span>
            </p>
          </div>

          <div className="rounded-[28px] bg-gradient-to-br from-forest-800 to-forest-700 p-8 text-center text-white sm:p-10">
            <p className="text-4xl" aria-hidden="true">🧑‍🌾</p>
            <h3 className="mb-2 mt-3 font-display text-[1.6rem]">Get advice today</h3>
            <p className="mb-6 text-[#d6e8db]">
              Tell us your crop and weed problem and we will suggest the right herbicide.
            </p>
            <a
              href={adviceWa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-brand-lime px-6 py-3.5 font-semibold text-forest-900 transition hover:-translate-y-0.5 hover:brightness-105"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
