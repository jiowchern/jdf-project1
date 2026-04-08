import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  requirePermission,
  requireSuperAdmin,
  hashPassword,
  ALL_PERMISSIONS,
} from "@/lib/auth";
import type { Permission } from "@/lib/auth";

export async function GET() {
  try {
    await requirePermission("manage_admins");
  } catch (e) {
    const status = (e as Error).message === "Forbidden" ? 403 : 401;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }

  const admins = await prisma.admin.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      permissions: true,
      isActive: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json(admins);
}

export async function POST(request: Request) {
  try {
    await requireSuperAdmin();
  } catch (e) {
    const status = (e as Error).message === "Forbidden" ? 403 : 401;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }

  const { email, password, name, permissions } = await request.json();

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required" },
      { status: 400 }
    );
  }

  if (password.length < 8) {
    return NextResponse.json(
      { error: "Password must be at least 8 characters" },
      { status: 400 }
    );
  }

  // Validate permissions
  const perms: Permission[] = Array.isArray(permissions) ? permissions : [];
  for (const p of perms) {
    if (!ALL_PERMISSIONS.includes(p)) {
      return NextResponse.json(
        { error: `Invalid permission: ${p}` },
        { status: 400 }
      );
    }
  }

  const existing = await prisma.admin.findUnique({ where: { email } });
  if (existing) {
    return NextResponse.json(
      { error: "An admin with this email already exists" },
      { status: 409 }
    );
  }

  const hashedPassword = await hashPassword(password);

  const admin = await prisma.admin.create({
    data: {
      email,
      password: hashedPassword,
      name: name || null,
      role: "admin",
      permissions: perms,
      isActive: true,
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      permissions: true,
      isActive: true,
      createdAt: true,
    },
  });

  return NextResponse.json(admin, { status: 201 });
}
