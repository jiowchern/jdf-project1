import { signTokenEdge, verifyTokenEdge } from "./jwt-edge";
import type { TokenPayload } from "./jwt-edge";
import bcrypt from "bcrypt";
import { cookies } from "next/headers";

export type { TokenPayload };
export const signToken = signTokenEdge;
export const verifyToken = verifyTokenEdge;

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

export async function requireCustomer(): Promise<TokenPayload> {
  const session = await getSession();
  if (!session || session.role !== "customer") {
    throw new Error("Unauthorized");
  }
  return session;
}
