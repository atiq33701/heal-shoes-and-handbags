"use client";
import { useCallback, useEffect, useState } from "react";
import { money, site } from "@/lib/site-data";
import { DelayedLoading } from "@/components/Loading";

const STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
const PAGE_SIZE = 20;

export default function AdminPage() {
  const [auth, setAuth] = useState(null); // null=checking, false=login, true=in
  const [password, setPassword] = useState("");
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState("");

  const loadOrders = useCallback(
    async (nextPage = 1, status = statusFilter, term = search) => {
      setLoading(true);
      setError("");
      try {
        const query = new URLSearchParams({
          page: String(nextPage),
          limit: String(PAGE_SIZE),
        });
        if (status) query.set("status", status);
        if (term.trim()) query.set("search", term.trim());
        const res = await fetch(`/api/admin/orders?${query.toString()}`);
        const data = await res.json().catch(() => ({}));
        if (res.status === 401) {
          setAuth(false);
          return;
        }
        if (!res.ok) throw new Error(data.error || "Could not load orders.");
        setOrders(data.orders || []);
        setPage(data.page || nextPage);
        setTotalPages(data.totalPages || 1);
        setTotal(data.total || 0);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [statusFilter, search]
  );

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/login");
        const data = await res.json().catch(() => ({}));
        if (data.authenticated) {
          setAuth(true);
          loadOrders(1, "", "");
        } else {
          setAuth(false);
          if (!data.configured) {
            setError(
              "Admin is not configured yet. Add ADMIN_PASSWORD to your .env.local (see .env.example), then restart."
            );
          }
        }
      } catch {
        setAuth(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function login(e) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Login failed.");
      setPassword("");
      setAuth(true);
      await loadOrders(1, "", "");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" }).catch(() => {});
    setAuth(false);
    setOrders([]);
  }

  async function updateStatus(orderNumber, status) {
    setUpdating(orderNumber);
    setError("");
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Could not update order.");
      setOrders((list) =>
        list.map((order) => (order.orderNumber === orderNumber ? data.order : order))
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating("");
    }
  }

  if (auth === null) {
    return (
      <div className="max-w-md mx-auto px-4 py-24">
        <DelayedLoading active label="Loading, please wait..." />
      </div>
    );
  }

  if (!auth) {
    return (
      <div className="max-w-md mx-auto px-4 py-24">
        <h1 className="text-3xl font-black tracking-widest">{site.name}</h1>
        <h2 className="text-2xl font-bold mt-6">Admin login</h2>
        <p className="text-neutral-600 mt-2">Enter the admin password to see orders.</p>
        <form onSubmit={login} className="mt-6 space-y-3">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            autoComplete="current-password"
            className="border p-3 w-full"
            required
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-black text-white w-full py-3 uppercase font-bold disabled:opacity-50"
          >
            {loading ? "Checking..." : "Login"}
          </button>
        </form>
        <div className="mt-4">
          <DelayedLoading active={loading} />
        </div>
        {error && (
          <p role="alert" className="border border-red-600 bg-red-50 text-red-700 px-4 py-3 font-semibold mt-4">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black tracking-widest">{site.name} Admin</h1>
          <p className="text-neutral-600 mt-1">
            {total} order{total === 1 ? "" : "s"} · Page {page} of {totalPages}
          </p>
        </div>
        <button onClick={logout} className="border border-black px-5 py-2 uppercase font-bold">
          Logout
        </button>
      </div>

      <form
        className="flex flex-wrap gap-2 mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          loadOrders(1);
        }}
      >
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search order number, name, phone or email"
          className="border p-3 flex-1 min-w-[220px]"
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            loadOrders(1, e.target.value, search);
          }}
          className="border p-3 bg-white capitalize"
        >
          <option value="">All statuses</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <button type="submit" className="bg-black text-white px-6 py-3 uppercase font-bold">
          Search
        </button>
      </form>

      <div className="mt-4">
        <DelayedLoading active={loading} label="Loading orders, please wait..." />
      </div>
      {error && (
        <p role="alert" className="border border-red-600 bg-red-50 text-red-700 px-4 py-3 font-semibold mt-4">
          {error}
        </p>
      )}

      {!loading && orders.length === 0 && !error && (
        <p className="border bg-neutral-50 px-4 py-8 text-center text-neutral-600 mt-6">
          No orders found.
        </p>
      )}

      <div className="space-y-4 mt-6">
        {orders.map((order) => (
          <div key={order.orderNumber} className="border p-5">
            <div className="flex flex-wrap justify-between gap-3">
              <div>
                <p className="text-lg font-black">{order.orderNumber}</p>
                <p className="text-sm text-neutral-500">
                  {new Date(order.createdAt).toLocaleString()} · {order.paymentLabel}
                </p>
              </div>
              <label className="text-sm font-semibold">
                Status{" "}
                <select
                  value={order.status}
                  disabled={updating === order.orderNumber}
                  onChange={(e) => updateStatus(order.orderNumber, e.target.value)}
                  className="border p-2 bg-white capitalize ml-1"
                >
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="grid md:grid-cols-2 gap-4 mt-4 text-sm">
              <div className="space-y-1">
                <p>
                  <b>Customer:</b> {order.customer.firstName} {order.customer.lastName}
                </p>
                <p>
                  <b>Phone:</b> {order.customer.phone}
                </p>
                <p>
                  <b>Email:</b> {order.customer.email}
                </p>
                <p>
                  <b>Address:</b> {order.customer.address}
                  {order.customer.apartment ? `, ${order.customer.apartment}` : ""},{" "}
                  {order.customer.emirate}, UAE
                </p>
              </div>
              <div>
                {order.items.map((item, index) => (
                  <div key={index} className="flex justify-between gap-2 py-1">
                    <span>
                      {item.name}
                      {item.size ? ` (${item.size})` : ""} × {item.qty}
                    </span>
                    <b>{money(item.lineTotal)}</b>
                  </div>
                ))}
                <div className="flex justify-between border-t pt-2 mt-1 font-bold">
                  <span>Total</span>
                  <span>{money(order.total)}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between mt-8">
        <button
          disabled={page <= 1 || loading}
          onClick={() => loadOrders(page - 1)}
          className="border border-black px-5 py-2 uppercase font-bold disabled:opacity-40"
        >
          Previous
        </button>
        <span className="text-sm text-neutral-600">
          Page {page} of {totalPages}
        </span>
        <button
          disabled={page >= totalPages || loading}
          onClick={() => loadOrders(page + 1)}
          className="border border-black px-5 py-2 uppercase font-bold disabled:opacity-40"
        >
          Next
        </button>
      </div>
    </div>
  );
}
