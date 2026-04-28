import { signTokenEdge, verifyTokenEdge } from "./jwt-edge";
import type { TokenPayload } from "./jwt-edge";
import bcrypt from "bcrypt";
import { cookies } from "next/headers";

export type { TokenPayload };
export const signToken = signTokenEdge;
export const verifyToken = verifyTokenEdge;

export const ALL_PERMISSIONS = [
  "manage_products",
  "manage_orders",
  "approve_customers",
  "manage_languages",
  "manage_translations",
  "manage_admins",
  "view_reports",
] as const;

export type Permission = (typeof ALL_PERMISSIONS)[number];

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function getSession(): Promise<TokenPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;
  return verifyToken(token);
}

export async function requireAdmin(): Promise<TokenPayload> {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    throw new Error("Unauthorized");
  }
  return session;
}

export async function requirePermission(
  ...requiredPermissions: Permission[]
): Promise<TokenPayload> {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    throw new Error("Unauthorized");
  }
  // super_admin bypasses permission checks
  if (session.adminRole === "super_admin") {
    return session;
  }
  // Backwards compat: tokens without adminRole are treated as super_admin
  // (only the seed admin exists before migration)
  if (!session.adminRole) {
    return session;
  }
  const userPerms = session.permissions ?? [];
  for (const perm of requiredPermissions) {
    if (!userPerms.includes(perm)) {
      throw new Error("Forbidden");
    }
  }
  return session;
}

export async function requireSuperAdmin(): Promise<TokenPayload> {
  const session = await getSession();
  if (!session || session.role !== "admin") {
    throw new Error("Unauthorized");
  }
  // Backwards compat: tokens without adminRole are treated as super_admin
  if (session.adminRole && session.adminRole !== "super_admin") {
    throw new Error("Forbidden");
  }
  return session;
}

export async function requireCustomer(): Promise<TokenPayload> {
  const session = await getSession();
  if (!session || session.role !== "customer") {
    throw new Error("Unauthorized");
  }
  return session;
}
