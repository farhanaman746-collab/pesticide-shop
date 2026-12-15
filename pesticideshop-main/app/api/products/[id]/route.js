import { getCollection } from "@/lib/mongodb";
import { requireRole } from "@/lib/auth";
import { ObjectId } from "mongodb";

function isValidId(id) {
  return typeof id === "string" && ObjectId.isValid(id);
}

export async function GET(request, context) {
  try {
    const { id } = await context.params;
    if (!isValidId(id)) return Response.json({ error: "Not found" }, { status: 404 });
    const collection = await getCollection("products");
    const product = await collection.findOne({ _id: new ObjectId(id) });
    if (!product) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json(product);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(request, context) {
  const guard = await requireRole("admin");
  if ("response" in guard) return guard.response;
  try {
    const { id } = await context.params;
    if (!isValidId(id)) return Response.json({ error: "Not found" }, { status: 404 });
    const body = await request.json();
    const collection = await getCollection("products");
    const update = {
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
    };
    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: update },
      { returnDocument: "after" }
    );
    if (!result) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json(result);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(request, context) {
  const guard = await requireRole("admin");
  if ("response" in guard) return guard.response;
  try {
    const { id } = await context.params;
    if (!isValidId(id)) return Response.json({ error: "Not found" }, { status: 404 });
    const collection = await getCollection("products");
    const result = await collection.deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount === 0) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
