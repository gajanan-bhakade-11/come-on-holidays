import { createHash, randomBytes } from "crypto";
import type { Context, MiddlewareHandler } from "hono";
import { getCookie, setCookie, deleteCookie } from "hono/cookie";
import { db } from "./db";

export const SESSION_COOKIE = "coh_session";
const SESSION_TTL_HOURS = 24 * 7; // 7 days

export function hashToken(rawToken: string): string {
  const secret = process.env.SESSION_SECRET || "coh-local-dev-secret-change-in-production";
  return createHash("sha256").update(`${secret}:${rawToken}`).digest("hex");
}

export function createSession(userId: number): { token: string; expiresAt: string } {
  const token = randomBytes(32).toString("hex");
  const tokenHash = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 3600 * 1000).toISOString();
  db.query("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(
    tokenHash,
    userId,
    expiresAt
  );
  // Cleanup expired sessions occasionally
  db.query("DELETE FROM sessions WHERE expires_at < ?").run(new Date().toISOString());
  return { token, expiresAt };
}

export function setSessionCookie(c: Context, token: string) {
  const isProd = process.env.NODE_ENV === "production";
  setCookie(c, SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "Lax",
    path: "/",
    secure: isProd && (process.env.SITE_URL || "").startsWith("https://"),
    maxAge: SESSION_TTL_HOURS * 3600,
  });
}

export function clearSession(c: Context) {
  const token = getCookie(c, SESSION_COOKIE);
  if (token) {
    db.query("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
  }
  deleteCookie(c, SESSION_COOKIE, { path: "/" });
}

export function getAuthUser(c: Context) {
  const token = getCookie(c, SESSION_COOKIE);
  if (!token) return null;
  const tokenHash = hashToken(token);
  const row = db
    .query(
      `SELECT u.id, u.name, u.email, u.role, u.created_at, s.expires_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ?`
    )
    .get(tokenHash) as any;

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.query("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
    return null;
  }
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role as "admin" | "staff",
    created_at: row.created_at,
  };
}

export const requireAdmin: MiddlewareHandler = async (c, next) => {
  const user = getAuthUser(c);
  if (!user) {
    return c.json({ error: "Authentication required. Please sign in." }, 401);
  }
  if (user.role !== "admin" && user.role !== "staff") {
    return c.json({ error: "Insufficient permissions." }, 403);
  }
  c.set("user" as any, user);
  await next();
};
