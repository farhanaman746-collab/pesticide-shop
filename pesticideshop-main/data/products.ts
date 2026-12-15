// Change this number (country code + number, no "+") or set NEXT_PUBLIC_WHATSAPP in .env.local
export const WHATSAPP = process.env.NEXT_PUBLIC_WHATSAPP || "923000000000";
export const SHOP_PHONE = "0300-0000000";
export const SHOP_EMAIL = "info@kisanagro.pk";
export const SHOP_ADDRESS = "Your shop address here";
export const SHOP_HOURS = "Open 8 AM – 8 PM";

export interface ShopProduct {
  _id: string;
  name: string;
  category: string;
  price: number;
  stock?: number;
  description: string;
  image: string;
  ai?: string;
  crop?: string;
  pack?: string;
  color?: string;
  isStatic?: boolean;
}

export interface CategoryInfo {
  name: string;
  slug: string;
  emoji: string;
  color: string;
  description: string;
}

const CATEGORY_META: CategoryInfo[] = [
  { name: "Herbicides", slug: "herbicides", emoji: "🌿", color: "#2f8f4e", description: "Effective weed management for all crops" },
  { name: "Insecticides", slug: "insecticides", emoji: "🐛", color: "#d0524a", description: "Pest control sprays & granules" },
  { name: "Fungicides", slug: "fungicides", emoji: "🛡️", color: "#3b78b5", description: "Protection against fungal diseases" },
  { name: "Fertilizers & Seeds", slug: "fertilizers-seeds", emoji: "🌾", color: "#c2812b", description: "Nutrients & certified crop seeds" },
  { name: "Wheat", slug: "wheat", emoji: "🌾", color: "#e0a823", description: "Weed control for wheat fields" },
  { name: "Maize", slug: "maize", emoji: "🌽", color: "#3b78b5", description: "Weed control for maize fields" },
  { name: "Rice", slug: "rice", emoji: "🍚", color: "#d0524a", description: "Weed control for paddy fields" },
  { name: "Cotton", slug: "cotton", emoji: "☁️", color: "#8a54b3", description: "Weed control for cotton fields" },
  { name: "Non-Selective", slug: "non-selective", emoji: "🧪", color: "#2f8f4e", description: "Total weed control for non-crop land" },
];

export const CATEGORIES: CategoryInfo[] = CATEGORY_META;

export function slugify(value: string): string {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function categoryInfo(category: string): CategoryInfo {
  const found = CATEGORY_META.find(
    (c) => c.name.toLowerCase() === category.toLowerCase() || c.slug === slugify(category)
  );
  return (
    found ?? {
      name: category,
      slug: slugify(category),
      emoji: "📦",
      color: "#3f9a58",
      description: "",
    }
  );
}

export function categoryEmoji(category: string): string {
  return categoryInfo(category).emoji;
}

export function categoryColor(category: string): string {
  return categoryInfo(category).color;
}

export function formatRs(value: number): string {
  return "Rs. " + Number(value || 0).toLocaleString("en-PK");
}

export function waLink(message?: string): string {
  const base = `https://wa.me/${WHATSAPP}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

// Edit this list with your real products.
// image: e.g. "/images/glyphosate.jpg" (file inside /public/images), or "" to show the bottle drawing.
const staticProducts = [
  { id: 1, name: "Glyphosate 41% SL", ai: "Glyphosate", crop: "Non-crop land, orchards", cat: "Non-Selective", pack: "1 Litre", price: 1850, color: "#2f8f4e", image: "" },
  { id: 2, name: "2,4-D Amine 72% SL", ai: "2,4-D Dimethylamine", crop: "Wheat, Rice, Sugarcane", cat: "Wheat", pack: "1 Litre", price: 1400, color: "#c2812b", image: "" },
  { id: 3, name: "Atrazine 50% WP", ai: "Atrazine", crop: "Maize, Sugarcane", cat: "Maize", pack: "1 Kg", price: 1600, color: "#3b78b5", image: "" },
  { id: 4, name: "Pendimethalin 33% EC", ai: "Pendimethalin", crop: "Cotton, Vegetables, Wheat", cat: "Cotton", pack: "1 Litre", price: 2100, color: "#8a54b3", image: "" },
  { id: 5, name: "Butachlor 50% EC", ai: "Butachlor", crop: "Rice (Paddy)", cat: "Rice", pack: "1 Litre", price: 1750, color: "#d0524a", image: "" },
  { id: 6, name: "Clodinafop 15% WP", ai: "Clodinafop-propargyl", crop: "Wheat (Wild oat, Canary grass)", cat: "Wheat", pack: "160 g", price: 1250, color: "#e0a823", image: "" },
  { id: 7, name: "Metsulfuron 20% WG", ai: "Metsulfuron-methyl", crop: "Wheat (Broadleaf weeds)", cat: "Wheat", pack: "40 g", price: 900, color: "#2a9d8f", image: "" },
  { id: 8, name: "S-Metolachlor 960 EC", ai: "S-Metolachlor", crop: "Maize, Cotton, Groundnut", cat: "Maize", pack: "1 Litre", price: 2300, color: "#5b6c8f", image: "" },
];

export const fallbackProducts: ShopProduct[] = staticProducts.map((p) => ({
  _id: `static-${p.id}`,
  name: p.name,
  category: p.cat,
  price: p.price,
  description: `${p.ai} herbicide for ${p.crop}. Pack: ${p.pack}. Always read the label before use.`,
  image: p.image,
  ai: p.ai,
  crop: p.crop,
  pack: p.pack,
  color: p.color,
  isStatic: true,
}));

type RawProduct = {
  _id?: unknown;
  id?: unknown;
  name?: unknown;
  category?: unknown;
  cat?: unknown;
  price?: unknown;
  stock?: unknown;
  description?: unknown;
  image?: unknown;
  ai?: unknown;
  crop?: unknown;
  pack?: unknown;
  color?: unknown;
};

export function normalizeProduct(raw: RawProduct): ShopProduct {
  const id = raw._id ?? raw.id;
  const stock =
    typeof raw.stock === "number" ? raw.stock : raw.stock != null ? Number(raw.stock) || 0 : undefined;
  return {
    _id: id != null ? String(id) : "",
    name: typeof raw.name === "string" ? raw.name : "Product",
    category:
      (typeof raw.category === "string" && raw.category) ||
      (typeof raw.cat === "string" && raw.cat) ||
      "Herbicides",
    price: Number(raw.price) || 0,
    stock,
    description: typeof raw.description === "string" ? raw.description : "",
    image: typeof raw.image === "string" ? raw.image : "",
    ai: typeof raw.ai === "string" && raw.ai ? raw.ai : undefined,
    crop: typeof raw.crop === "string" && raw.crop ? raw.crop : undefined,
    pack: typeof raw.pack === "string" && raw.pack ? raw.pack : undefined,
    color: typeof raw.color === "string" && raw.color ? raw.color : undefined,
    isStatic: String(id ?? "").startsWith("static-"),
  };
}

export function normalizeProducts(list: unknown): ShopProduct[] {
  if (!Array.isArray(list)) return [];
  const products = list.map((item) => normalizeProduct(item as RawProduct)).filter((p) => p._id);
  return products.length > 0 ? products : fallbackProducts;
}
