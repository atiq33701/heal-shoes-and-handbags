import { NextResponse } from "next/server";
import crypto from "crypto";
import { getOrdersCollection, publicOrder } from "@/lib/mongodb";
import { products, site } from "@/lib/site-data";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMIRATES = [
  "Dubai",
  "Sharjah",
  "Abu Dhabi",
  "Al Ain",
  "Fujairah",
  "Ras Al Khaimah",
  "Ajman",
  "Umm Al Quwain",
];
const PAYMENTS = { cod: "Cash on Delivery", advance: "Advance Payment", online: "Online Payment" };

function makeOrderNumber() {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `FH-${date}-${suffix}`;
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const customer = body?.customer || {};
  const required = ["email", "firstName", "lastName", "address", "emirate", "phone"];
  for (const field of required) {
    if (!String(customer[field] || "").trim()) {
      return NextResponse.json(
        { error: "Please fill this information." },
        { status: 400 }
      );
    }
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
    return NextResponse.json({ error: "Please enter a valid email." }, { status: 400 });
  }
  if (String(customer.phone).replace(/\D/g, "").length < 7) {
    return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 });
  }
  if (!EMIRATES.includes(customer.emirate)) {
    return NextResponse.json(
      { error: "Delivery is only within the UAE. Please select your emirate." },
      { status: 400 }
    );
  }

  const paymentMethod = body?.paymentMethod;
  if (!PAYMENTS[paymentMethod]) {
    return NextResponse.json({ error: "Please select a payment method." }, { status: 400 });
  }
  if (paymentMethod === "online") {
    return NextResponse.json(
      { error: "Online payment is coming soon. Please choose Cash on Delivery or Advance Payment." },
      { status: 400 }
    );
  }

  // Price everything on the server from the real catalogue, never trust client prices.
  const cartItems = Array.isArray(body?.items) ? body.items : [];
  if (!cartItems.length) {
    return NextResponse.json({ error: "Your bag is empty." }, { status: 400 });
  }
  const items = [];
  for (const entry of cartItems) {
    const product = products.find((p) => p.id === Number(entry?.id));
    const qty = Math.min(10, Math.max(1, Math.floor(Number(entry?.qty) || 0)));
    if (!product || !qty) {
      return NextResponse.json(
        { error: "One item in your bag is no longer available. Please review your bag." },
        { status: 400 }
      );
    }
    const size = String(entry?.size || "");
    if (product.sizes?.length && size && !product.sizes.includes(size)) {
      return NextResponse.json(
        { error: `Selected size is not available for ${product.name}.` },
        { status: 400 }
      );
    }
    items.push({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      color: product.color || "",
      size,
      qty,
      price: product.price,
      lineTotal: product.price * qty,
    });
  }

  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0);
  const shipping = subtotal >= site.freeShipping || subtotal === 0 ? 0 : site.shippingFee;
  const now = new Date();
  const order = {
    orderNumber: makeOrderNumber(),
    customer: {
      email: customer.email.trim(),
      firstName: customer.firstName.trim(),
      lastName: customer.lastName.trim(),
      address: customer.address.trim(),
      apartment: String(customer.apartment || "").trim(),
      emirate: customer.emirate,
      phone: customer.phone.trim(),
    },
    items,
    subtotal,
    shipping,
    total: subtotal + shipping,
    currency: site.currency || "AED",
    paymentMethod,
    paymentLabel: PAYMENTS[paymentMethod],
    status: "pending",
    createdAt: now,
    updatedAt: now,
  };

  try {
    const collection = await getOrdersCollection();
    await collection.insertOne(order);
  } catch (err) {
    const notConfigured = err?.code === "DB_NOT_CONFIGURED";
    return NextResponse.json(
      {
        error: notConfigured
          ? "Orders cannot be placed yet: the database is not configured. Please contact us on WhatsApp to place your order."
          : "We could not save your order. Please try again or contact us on WhatsApp.",
      },
      { status: notConfigured ? 503 : 500 }
    );
  }

  return NextResponse.json({ order: publicOrder(order) }, { status: 201 });
}
