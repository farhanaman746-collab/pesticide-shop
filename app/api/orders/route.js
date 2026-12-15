import { getCollection } from "@/lib/mongodb";
import { getCurrentUser, normalizeEmail, requireRole } from "@/lib/auth";

export async function POST(request) {
  try {
    const body = await request.json();
    const customerName = String(body.customerName || "").trim();
    const phone = String(body.phone || "").trim();
    const address = String(body.address || "").trim();
    const items = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !phone || !address) {
      return Response.json({ error: "Customer name, phone and address are required." }, { status: 400 });
    }
    if (items.length === 0) {
      return Response.json({ error: "Order must contain at least one item." }, { status: 400 });
    }

    const cleanItems = items.map((item) => ({
      productId: String(item.productId || ""),
      name: String(item.name || item.productId || ""),
      quantity: Math.max(1, Number(item.quantity) || 1),
      price: Number(item.price) || 0,
    }));
    const total =
      Number(body.total) || cleanItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const sessionUser = await getCurrentUser().catch(() => null);
    const email = normalizeEmail(body.email) || sessionUser?.email || "";

    const order = {
      customerName,
      phone,
      address,
      email,
      items: cleanItems,
      total,
      paymentMethod: "Cash on Delivery",
      status: "Pending",
      createdAt: new Date(),
    };

    const collection = await getCollection("orders");
    const result = await collection.insertOne(order);
    return Response.json({ ...order, _id: result.insertedId, orderId: String(result.insertedId) }, { status: 201 });
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}

export async function GET() {
  const guard = await requireRole("admin");
  if ("response" in guard) return guard.response;
  try {
    const collection = await getCollection("orders");
    const orders = await collection.find({}).sort({ createdAt: -1 }).toArray();
    return Response.json(orders);
  } catch (e) {
    return Response.json({ error: e.message }, { status: 500 });
  }
}
