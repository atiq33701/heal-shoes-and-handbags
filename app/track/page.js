"use client";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { money, site } from "@/lib/site-data";
import { DelayedLoading } from "@/components/Loading";

const STATUS_TEXT = {
  pending: "Pending — we received your order and will confirm it soon.",
  confirmed: "Confirmed — your order is being prepared.",
  shipped: "Shipped — your order is on its way.",
  delivered: "Delivered — thank you for shopping with us.",
  cancelled: "Cancelled — please contact us if this is a mistake.",
};

function TrackInner() {
  const params = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(params.get("order") || "");
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function lookup(number) {
    const value = String(number || "").trim().toUpperCase();
    if (!value) {
      setError("Enter your order number.");
      return;
    }
    setLoading(true);
    setError("");
    setOrder(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(value)}`);
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Order not found.");
      setOrder(data.order);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const initial = params.get("order");
    if (initial) lookup(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="max-w-2xl mx-auto px-4 py-16">
      <h1 className="text-3xl font-black tracking-widest">{site.name}</h1>
      <h2 className="text-2xl font-bold mt-6">Track your order</h2>
      <p className="text-neutral-600 mt-2">
        Enter the order number you received after checkout, for example FH-20270102-ABC123.
      </p>
      <form
        className="flex gap-2 mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          lookup(orderNumber);
        }}
      >
        <input
          value={orderNumber}
          onChange={(e) => setOrderNumber(e.target.value)}
          placeholder="Order number"
          className="border p-3 flex-1 uppercase"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-black text-white px-6 py-3 uppercase font-bold disabled:opacity-50"
        >
          {loading ? "Checking..." : "Track"}
        </button>
      </form>

      <div className="mt-4"><DelayedLoading active={loading} label="Loading your order, please wait..." /></div>
      {error && (
        <p role="alert" className="border border-red-600 bg-red-50 text-red-700 px-4 py-3 font-semibold mt-6">
          {error}
        </p>
      )}

      {order && (
        <div className="border mt-8 p-6 space-y-4">
          <div className="flex flex-wrap justify-between gap-2">
            <div>
              <p className="text-sm text-neutral-500">Order number</p>
              <p className="text-xl font-black">{order.orderNumber}</p>
            </div>
            <span className="bg-black text-white px-3 py-1 uppercase text-sm font-bold h-fit">
              {order.status}
            </span>
          </div>
          <p className="text-neutral-700">{STATUS_TEXT[order.status] || order.status}</p>
          <div className="text-sm space-y-1 border-t pt-4">
            <p>
              <b>Customer:</b> {order.customer.firstName} {order.customer.lastName}
            </p>
            <p>
              <b>Delivery:</b> {order.customer.address}
              {order.customer.apartment ? `, ${order.customer.apartment}` : ""},{" "}
              {order.customer.emirate}, UAE
            </p>
            <p>
              <b>Phone:</b> {order.customer.phone}
            </p>
            <p>
              <b>Payment:</b> {order.paymentLabel}
            </p>
            <p>
              <b>Placed:</b> {new Date(order.createdAt).toLocaleString()}
            </p>
          </div>
          <div className="border-t pt-4">
            {order.items.map((item, index) => (
              <div key={index} className="flex gap-3 py-2">
                {item.image && (
                  <img src={item.image} alt={item.name} className="w-14 h-14 object-cover shrink-0" />
                )}
                <div className="flex-1 text-sm">
                  <b>{item.name}</b>
                  <p className="text-neutral-500">
                    {item.color ? item.color + " · " : ""}
                    {item.size ? item.size + " · " : ""}Qty {item.qty}
                  </p>
                </div>
                <b>{money(item.lineTotal)}</b>
              </div>
            ))}
            <div className="text-sm space-y-1 border-t pt-3 mt-2">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{money(order.subtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>{order.shipping === 0 ? "FREE" : money(order.shipping)}</span>
              </div>
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>{money(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <p className="text-sm text-neutral-500 mt-8">
        Need help? Message us on{" "}
        <a className="underline font-semibold" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer">
          WhatsApp {site.whatsappDisplay}
        </a>{" "}
        or <Link href="/shop" className="underline font-semibold">continue shopping</Link>.
      </p>
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<div className="max-w-2xl mx-auto px-4 py-16">Loading...</div>}>
      <TrackInner />
    </Suspense>
  );
}
