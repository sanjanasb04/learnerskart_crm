import bcrypt from "bcryptjs";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { Role } from "@prisma/client";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "learnerskart_enterprise_crm_jwt_secret_key_2026_super_secure"
);

export const COOKIE_NAME = "lk_crm_session";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  employeeCode?: string;
  department?: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(JWT_SECRET);
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as SessionUser;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export function isManagerOrAbove(role: Role): boolean {
  return (
    role === Role.SUPER_ADMIN ||
    role === Role.ADMIN ||
    role === Role.SALES_MANAGER
  );
}

export function isAdmin(role: Role): boolean {
  return role === Role.SUPER_ADMIN || role === Role.ADMIN;
}
