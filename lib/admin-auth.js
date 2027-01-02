import crypto from "crypto";

export const ADMIN_COOKIE = "fh_admin";

function expectedToken() {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  // Cookie holds a hash, never the password itself.
  return crypto
    .createHmac("sha256", password)
    .update("fashion-house-admin-v1")
    .digest("hex");
}

export function checkAdminPassword(password) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected || typeof password !== "string") return false;
  const a = Buffer.from(password);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function adminCookieValue() {
  return expectedToken();
}

export function isAdminRequest(request) {
  const token = expectedToken();
  if (!token) return false;
  const cookie = request.headers.get("cookie") || "";
  const match = cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(ADMIN_COOKIE + "="));
  if (!match) return false;
  const value = decodeURIComponent(match.slice(ADMIN_COOKIE.length + 1));
  const a = Buffer.from(value);
  const b = Buffer.from(token);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
