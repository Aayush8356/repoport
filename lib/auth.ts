import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_COOKIE = "portfolio_session";
const SESSION_SECONDS = 60 * 60 * 24 * 7; // one week

function getPassword() {
  return process.env.ADMIN_PASSWORD ?? "";
}

function sign(payload: string) {
  return createHmac("sha256", getPassword()).update(payload).digest("base64url");
}

export function createSessionToken() {
  const payload = `admin.${Date.now() + SESSION_SECONDS * 1000}`;
  return `${payload}.${sign(payload)}`;
}

export function verifySessionToken(token: string | undefined) {
  if (!token || !getPassword()) return false;
  const [role, expires, signature] = token.split(".");
  if (role !== "admin" || !expires || !signature) return false;
  if (Number(expires) < Date.now()) return false;

  const expected = Buffer.from(sign(`${role}.${expires}`));
  const received = Buffer.from(signature);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

export function checkPassword(input: string) {
  const password = getPassword();
  if (!password) return false;
  // Hash both values so timingSafeEqual always compares equal-length buffers.
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(password).digest();
  return timingSafeEqual(a, b);
}

export async function isAuthenticated() {
  const store = await cookies();
  return verifySessionToken(store.get(ADMIN_COOKIE)?.value);
}

export async function startSession() {
  const store = await cookies();
  store.set(ADMIN_COOKIE, createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function endSession() {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}
