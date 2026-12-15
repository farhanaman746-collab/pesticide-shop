import { getCollection } from "@/lib/mongodb";
import { requireRole } from "@/lib/auth";
import { ObjectId } from "mongodb";

const ALLOWED_STATUSES = ["Pending", "Confirmed", "Delivered", "Cancelled"];

export async function PATCH(request, context) {
  const guard = await requireRole("admin");
  if ("response" in guard) return guard.response;
  try {
    const { id } = await context.params;
    if (!ObjectId.isValid(id)) {
      return Response.json({ error: "Not found" }, { status: 404 });
    }
    const body = await request.json().catch(() => ({}));
    const status = String(body.status || "");
    if (!ALLOWED_STATUSES.includes(status)) {
      return Response.json(
        { error: `Status must be one of: ${ALLOWED_STATUSES.join(", ")}` },
        { status: 400 }
      );
    }
    const collection = await getCollection("orders");
    const result = await collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: { status, updatedAt: new Date() } },
      { returnDocument: "after" }
    );
    if (!result) return Response.json({ error: "Not found" }, { status: 404 });
    return Response.json(result);
  } catch (e) {
    return Response.json({ error: "Could not update order." }, { status: 500 });
  }
}
