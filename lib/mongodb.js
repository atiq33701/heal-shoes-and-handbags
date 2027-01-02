import { MongoClient } from "mongodb";

// Cached client so serverless invocations reuse one connection.
let cached = global._mongoClientPromise;

export function isDbConfigured() {
  return Boolean(process.env.MONGODB_URI);
}

export async function getOrdersCollection() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    const err = new Error(
      "Database is not configured yet. Add MONGODB_URI to your .env.local (see .env.example) and restart the server."
    );
    err.code = "DB_NOT_CONFIGURED";
    throw err;
  }
  if (!cached) {
    const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
    cached = client.connect();
    global._mongoClientPromise = cached;
  }
  const client = await cached;
  const dbName = process.env.MONGODB_DB || "handbags-and-shoes";
  // MongoDB creates this database and the orders collection automatically
  // when the first order is inserted; no manual collection setup is needed.
  return client.db(dbName).collection("orders");
}

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];

export function publicOrder(order) {
  if (!order) return null;
  const { _id, ...rest } = order;
  return { ...rest, id: _id ? String(_id) : undefined };
}
