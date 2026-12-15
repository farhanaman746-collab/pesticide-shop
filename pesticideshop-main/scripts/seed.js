const { MongoClient } = require("mongodb");

const uri = process.env.MONGODB_URI || "mongodb+srv://farhanaman746_db_user:farhanaman@cluster0.c5y6mdl.mongodb.net/pes";

const categories = [
  { name: "Insecticides", slug: "insecticides", description: "Pest control sprays & granules" },
  { name: "Herbicides", slug: "herbicides", description: "Effective weed management" },
  { name: "Fungicides", slug: "fungicides", description: "Protection against fungal diseases" },
  { name: "Fertilizers & Seeds", slug: "fertilizers-seeds", description: "Nutrients & certified crop seeds" },
];

const products = [
  {
    name: "Chlorpyrifos 20% EC",
    category: "Insecticides",
    price: 850,
    stock: 25,
    description: "Effective against sucking and chewing pests on cotton, rice, and vegetables.",
    image: "https://images.unsplash.com/photo-1625326439715-b2e3a9b8c9c3?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Glyphosate 41% SL",
    category: "Herbicides",
    price: 1850,
    stock: 18,
    description: "Broad-spectrum weed control for fields and non-crop areas.",
    image: "",
    ai: "Glyphosate",
    crop: "Non-crop land, orchards",
    pack: "1 Litre",
    color: "#2f8f4e",
  },
  {
    name: "Copper Oxychloride 50% WP",
    category: "Fungicides",
    price: 700,
    stock: 30,
    description: "Controls fungal diseases like blight and downy mildew.",
    image: "https://images.unsplash.com/photo-1556228578-0d85b6f5e966?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "NPK 20-20-0 Fertilizer",
    category: "Fertilizers & Seeds",
    price: 950,
    stock: 40,
    description: "Balanced nutrient boost for all crops at sowing stage.",
    image: "https://images.unsplash.com/photo-1594174778838-d29db60061f0?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Lambda Cyhalothrin 5% EC",
    category: "Insecticides",
    price: 620,
    stock: 22,
    description: "Fast-acting contact insecticide for bollworm and armyworm.",
    image: "https://images.unsplash.com/photo-1617146350078-45a98f9b1866?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "2,4-D Amine Salt",
    category: "Herbicides",
    price: 540,
    stock: 15,
    description: "Selective broadleaf weed control in wheat and maize.",
    image: "https://images.unsplash.com/photo-1592115826176-29c126cd328a?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Mancozeb 80% WP",
    category: "Fungicides",
    price: 580,
    stock: 28,
    description: "Protective fungicide for vegetable and fruit crops.",
    image: "https://images.unsplash.com/photo-1579457432853-8a2d58b9b5b2?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "Hybrid Cotton Seeds",
    category: "Fertilizers & Seeds",
    price: 1400,
    stock: 12,
    description: "High-yield certified hybrid cotton seeds.",
    image: "https://images.unsplash.com/photo-1582714351095-d7c6d2b09f9f?q=80&w=600&auto=format&fit=crop",
  },
  {
    name: "2,4-D Amine 72% SL",
    category: "Herbicides",
    price: 1400,
    stock: 20,
    description: "Selective broadleaf weed control in wheat, rice and sugarcane.",
    image: "",
    ai: "2,4-D Dimethylamine",
    crop: "Wheat, Rice, Sugarcane",
    pack: "1 Litre",
    color: "#c2812b",
  },
  {
    name: "Atrazine 50% WP",
    category: "Herbicides",
    price: 1600,
    stock: 20,
    description: "Pre- and post-emergence weed control in maize and sugarcane.",
    image: "",
    ai: "Atrazine",
    crop: "Maize, Sugarcane",
    pack: "1 Kg",
    color: "#3b78b5",
  },
  {
    name: "Pendimethalin 33% EC",
    category: "Herbicides",
    price: 2100,
    stock: 15,
    description: "Pre-emergence weed control for cotton, vegetables and wheat.",
    image: "",
    ai: "Pendimethalin",
    crop: "Cotton, Vegetables, Wheat",
    pack: "1 Litre",
    color: "#8a54b3",
  },
  {
    name: "Butachlor 50% EC",
    category: "Herbicides",
    price: 1750,
    stock: 18,
    description: "Effective weed control in transplanted rice (paddy).",
    image: "",
    ai: "Butachlor",
    crop: "Rice (Paddy)",
    pack: "1 Litre",
    color: "#d0524a",
  },
  {
    name: "Clodinafop 15% WP",
    category: "Herbicides",
    price: 1250,
    stock: 25,
    description: "Controls wild oat and canary grass in wheat.",
    image: "",
    ai: "Clodinafop-propargyl",
    crop: "Wheat (Wild oat, Canary grass)",
    pack: "160 g",
    color: "#e0a823",
  },
  {
    name: "Metsulfuron 20% WG",
    category: "Herbicides",
    price: 900,
    stock: 30,
    description: "Broadleaf weed control in wheat.",
    image: "",
    ai: "Metsulfuron-methyl",
    crop: "Wheat (Broadleaf weeds)",
    pack: "40 g",
    color: "#2a9d8f",
  },
  {
    name: "S-Metolachlor 960 EC",
    category: "Herbicides",
    price: 2300,
    stock: 12,
    description: "Pre-emergence weed control in maize, cotton and groundnut.",
    image: "",
    ai: "S-Metolachlor",
    crop: "Maize, Cotton, Groundnut",
    pack: "1 Litre",
    color: "#5b6c8f",
  },
];

(async () => {
  const client = new MongoClient(uri);
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || "pesticideshop");

  const now = new Date();
  await db.collection("categories").deleteMany({});
  await db.collection("categories").insertMany(
    categories.map((c) => ({ ...c, createdAt: now }))
  );

  await db.collection("products").deleteMany({});
  await db.collection(
    "products"
  ).insertMany(products.map((p) => ({ ...p, createdAt: now })));

  console.log(
    "Seeded:",
    categories.length,
    "categories,",
    products.length,
    "products"
  );
  await client.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
