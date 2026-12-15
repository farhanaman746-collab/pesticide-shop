import { getCollection } from "@/lib/mongodb";
import { requireRole } from "@/lib/auth";

export async function GET() {
  const guard = await requireRole("admin");
  if ("response" in guard) return guard.response;
  try {
    const collection = await getCollection("suppliers");
    const suppliers = await collection.find({}).sort({ createdAt: -1 }).toArray();
    return Response.json(suppliers);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(request) {
  const guard = await requireRole("admin");
  if ("response" in guard) return guard.response;
  try {
    const body = await request.json();
    const doc = {
      name: body.name,
      company: body.company || "",
      phone: body.phone || "",
      email: body.email || "",
      address: body.address || "",
      notes: body.notes || "",
      createdAt: new Date(),
    };
    const collection = await getCollection("suppliers");
    const result = await collection.insertOne(doc);
    return Response.json({ ...doc, _id: result.insertedId }, { status: 201 });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
