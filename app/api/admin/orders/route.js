import { NextResponse } from "next/server";
import { getOrdersCollection, publicOrder, ORDER_STATUSES } from "@/lib/mongodb";
import { isAdminRequest } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function unauthorized() {
  return NextResponse.json({ error: "Please log in as admin first." }, { status: 401 });
}

function dbError(err) {
  const notConfigured = err?.code === "DB_NOT_CONFIGURED";
  return NextResponse.json(
    {
      error: notConfigured
        ? "Database is not configured yet. Add MONGODB_URI to your .env.local (see .env.example)."
        : "Database error. Please check MONGODB_URI and try again.",
    },
    { status: notConfigured ? 503 : 500 }
  );
}

export async function GET(request) {
  if (!isAdminRequest(request)) return unauthorized();
  try {
    const collection = await getOrdersCollection();
    const url = new URL(request.url);
    const page = Math.max(1, Math.floor(Number(url.searchParams.get("page")) || 1));
    const limit = Math.min(50, Math.max(5, Math.floor(Number(url.searchParams.get("limit")) || 20)));
    const status = String(url.searchParams.get("status") || "").toLowerCase();
    const search = String(url.searchParams.get("search") || "").trim();
    const filter = {};
    if (ORDER_STATUSES.includes(status)) filter.status = status;
    if (search) {
      const rx = { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
      filter.$or = [
        { orderNumber: rx },
        { "customer.firstName": rx },
        { "customer.lastName": rx },
        { "customer.phone": rx },
        { "customer.email": rx },
      ];
    }
    const total = await collection.countDocuments(filter);
    const orders = await collection
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .toArray();
    return NextResponse.json({
      orders: orders.map(publicOrder),
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (err) {
    return dbError(err);
  }
}

export async function PATCH(request) {
  if (!isAdminRequest(request)) return unauthorized();
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const orderNumber = String(body?.orderNumber || "").trim().toUpperCase();
  const status = String(body?.status || "").trim().toLowerCase();
  if (!orderNumber || !ORDER_STATUSES.includes(status)) {
    return NextResponse.json(
      { error: `Status must be one of: ${ORDER_STATUSES.join(", ")}.` },
      { status: 400 }
    );
  }
  try {
    const collection = await getOrdersCollection();
    const result = await collection.findOneAndUpdate(
      { orderNumber },
      { $set: { status, updatedAt: new Date() } },
      { returnDocument: "after" }
    );
    const order = result?.value || result;
    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    return NextResponse.json({ order: publicOrder(order) });
  } catch (err) {
    return dbError(err);
  }
}
