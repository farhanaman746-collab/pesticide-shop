import { getCollection } from "@/lib/mongodb";
import { requireRole } from "@/lib/auth";
import { ObjectId } from "mongodb";

export async function GET(request, context) {
  const guard = await requireRole("admin");
  if ("response" in guard) return guard.response;
  try {
    const { id } = await context.params;
    const collection = await getCollection("suppliers");
    const doc = await collection.findOne({ _id: new ObjectId(id) });
    if (!doc) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json(doc);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function PUT(request, context) {
  const guard = await requireRole("admin");
  if ("response" in guard) return guard.response;
  try {
    const { id } = await context.params;
    const body = await request.json();
    const collection = await getCollection("suppliers");
    const update = {
      name: body.name,
      company: body.company || "",
      phone: body.phone || "",
      email: body.email || "",
      address: body.address || "",
      notes: body.notes || "",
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
    const collection = await getCollection("suppliers");
    const result = await collection.deleteOne({ _id: new ObjectId(id) });
    if (result.deletedCount === 0) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}