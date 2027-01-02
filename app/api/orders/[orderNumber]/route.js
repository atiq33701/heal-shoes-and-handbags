import { NextResponse } from "next/server";
import { getOrdersCollection, publicOrder } from "@/lib/mongodb";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Customer order lookup by order number, e.g. /api/orders/FH-20270102-ABC123
export async function GET(request, { params }) {
  const orderNumber = decodeURIComponent(params.orderNumber || "").trim().toUpperCase();
  if (!orderNumber) {
    return NextResponse.json({ error: "Enter your order number." }, { status: 400 });
  }
  try {
    const collection = await getOrdersCollection();
    const order = await collection.findOne({ orderNumber });
    if (!order) {
      return NextResponse.json(
        { error: "Order not found. Please check your order number." },
        { status: 404 }
      );
    }
    return NextResponse.json({ order: publicOrder(order) });
  } catch (err) {
    const notConfigured = err?.code === "DB_NOT_CONFIGURED";
    return NextResponse.json(
      {
        error: notConfigured
          ? "Order tracking is not available yet: the database is not configured."
          : "We could not load your order. Please try again.",
      },
      { status: notConfigured ? 503 : 500 }
    );
  }
}
