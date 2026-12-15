import { getCollection } from "@/lib/mongodb";
import { requireRole } from "@/lib/auth";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const collection = await getCollection("products");
    const filter = category ? { category } : {};
    const products = await collection.find(filter).sort({ createdAt: -1 }).toArray();
    return Response.json(products);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(request) {
  const guard = await requireRole("admin");
  if ("response" in guard) return guard.response;
  try {
    const body = await request.json();
    const product = {
      name: body.name,
      category: body.category,
      price: Number(body.price),
      stock: Number(body.stock) || 0,
      description: body.description || "",
      image: body.image || "",
      ai: body.ai || "",
      crop: body.crop || "",
      pack: body.pack || "",
      color: body.color || "",
      createdAt: new Date(),
    };
    const collection = await getCollection("products");
    const result = await collection.insertOne(product);
    return Response.json({ ...product, _id: result.insertedId }, { status: 201 });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}