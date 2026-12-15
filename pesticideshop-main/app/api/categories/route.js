import { getCollection } from "@/lib/mongodb";
import { requireRole } from "@/lib/auth";
import { ObjectId } from "mongodb";

export async function GET() {
  try {
    const collection = await getCollection("categories");
    const categories = await collection.find({}).sort({ name: 1 }).toArray();
    return Response.json(categories);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(request) {
  const guard = await requireRole("admin");
  if ("response" in guard) return guard.response;
  try {
    const body = await request.json();
    const category = {
      name: body.name,
      slug: body.slug || String(body.name).toLowerCase().replace(/\s+/g, "-"),
      description: body.description || "",
      createdAt: new Date(),
    };
    const collection = await getCollection("categories");
    const result = await collection.insertOne(category);
    return Response.json({ ...category, _id: result.insertedId }, { status: 201 });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(request) {
  const guard = await requireRole("admin");
  if ("response" in guard) return guard.response;
  try {
    const body = await request.json();
    const { id, ...updates } = body;
    if (!id) return Response.json({ error: "Missing id" }, { status: 400 });
    const collection = await getCollection("categories");
    await collection.updateOne({ _id: new ObjectId(id) }, { $set: updates });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  const guard = await requireRole("admin");
  if ("response" in guard) return guard.response;
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) return Response.json({ error: "Missing id" }, { status: 400 });
    const collection = await getCollection("categories");
    await collection.deleteOne({ _id: new ObjectId(id) });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
