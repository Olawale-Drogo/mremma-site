import "server-only";

import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_SESSION_COOKIE = "mremma_admin_session";
const SESSION_DURATION_SECONDS = 60 * 60 * 24 * 7;

function safeEqual(left: string, right: string): boolean {
  const leftHash = createHash("sha256").update(left).digest();
  const rightHash = createHash("sha256").update(right).digest();
  return timingSafeEqual(leftHash, rightHash);
}

function getSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET;
  return secret && secret.length >= 32 ? secret : null;
}

export function isAdminAuthConfigured(): boolean {
  return getAdminAuthConfigurationIssues().length === 0;
}

export function getAdminAuthConfigurationIssues(): string[] {
  const issues: string[] = [];

  if (!process.env.ADMIN_USERNAME?.trim()) {
    issues.push("ADMIN_USERNAME is missing");
  }
  if (!process.env.ADMIN_PASSWORD) {
    issues.push("ADMIN_PASSWORD is missing");
  } else if (process.env.ADMIN_PASSWORD.length < 12) {
    issues.push("ADMIN_PASSWORD must be at least 12 characters");
  }
  if (!process.env.ADMIN_SESSION_SECRET) {
    issues.push("ADMIN_SESSION_SECRET is missing");
  } else if (!getSessionSecret()) {
    issues.push("ADMIN_SESSION_SECRET must be at least 32 characters");
  }

  return issues;
}

export function verifyAdminCredentials(username: string, password: string): boolean {
  if (!isAdminAuthConfigured()) {
    return false;
  }

  return (
    safeEqual(username.trim(), process.env.ADMIN_USERNAME!.trim()) &&
    safeEqual(password, process.env.ADMIN_PASSWORD!)
  );
}

export function createAdminSession(): { token: string; expiresAt: Date } {
  const secret = getSessionSecret();
  if (!secret) {
    throw new Error("ADMIN_SESSION_SECRET must be at least 32 characters");
  }

  const expiresAt = new Date(Date.now() + SESSION_DURATION_SECONDS * 1000);
  const expires = Math.floor(expiresAt.getTime() / 1000).toString();
  const signature = createHmac("sha256", secret).update(expires).digest("base64url");

  return { token: `${expires}.${signature}`, expiresAt };
}

function isValidAdminSession(token: string | undefined): boolean {
  const secret = getSessionSecret();
  if (!secret || !token) {
    return false;
  }

  const [expires, signature, extra] = token.split(".");
  if (!expires || !signature || extra !== undefined || !/^\d+$/.test(expires)) {
    return false;
  }

  const expiresAt = Number(expires);
  const now = Math.floor(Date.now() / 1000);
  if (
    !Number.isSafeInteger(expiresAt) ||
    expiresAt <= now ||
    expiresAt > now + SESSION_DURATION_SECONDS
  ) {
    return false;
  }

  const expected = createHmac("sha256", secret).update(expires).digest();
  let actual: Buffer;
  try {
    actual = Buffer.from(signature, "base64url");
  } catch {
    return false;
  }

  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  if (!isAdminAuthConfigured()) {
    return false;
  }

  const token = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;
  return isValidAdminSession(token);
}

export function isSameOriginRequest(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host");

  if (!origin || !host) {
    return false;
  }

  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export async function requireAdminRequest(request: Request): Promise<Response | null> {
  if (!isSameOriginRequest(request)) {
    return Response.json({ error: "Invalid request origin" }, { status: 403 });
  }

  if (!(await isAdminAuthenticated())) {
    return Response.json({ error: "Authentication required" }, { status: 401 });
  }

  return null;
}

export function getAdminSessionCookieOptions() {
  return {
    httpOnly: true,
    maxAge: SESSION_DURATION_SECONDS,
    path: "/",
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
  };
}
