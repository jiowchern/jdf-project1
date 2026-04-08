import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  requireSuperAdmin,
  hashPassword,
  ALL_PERMISSIONS,
} from "@/lib/auth";
import type { Permission } from "@/lib/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireSuperAdmin();
  } catch (e) {
    const status = (e as Error).message === "Forbidden" ? 403 : 401;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }

  const { id } = await params;

  const admin = await prisma.admin.findUnique({
    where: { id },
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

  if (!admin) {
    return NextResponse.json({ error: "Admin not found" }, { status: 404 });
  }

  return NextResponse.json(admin);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  let session;
  try {
    session = await requireSuperAdmin();
  } catch (e) {
    const status = (e as Error).message === "Forbidden" ? 403 : 401;
    return NextResponse.json({ error: (e as Error).message }, { status });
  }

  const { id } = await params;

  const target = await prisma.admin.findUnique({ where: { id } });
  if (!target) {
    return NextResponse.json({ error: "Admin not found" }, { status: 404 });
  }

  // Cannot edit another super_admin
  if (target.role === "super_admin" && target.id !== session.id) {
    return NextResponse.json(
      { error: "Cannot modify another super admin" },
      { status: 403 }
    );
  }

  const { name, password, permissions, isActive } = await request.json();

  const data: Record<string, unknown> = {};

  if (name !== undefined) data.name = name;
  if (isActive !== undefined) {
    // Cannot disable yourself
    if (target.id === session.id && !isActive) {
      return NextResponse.json(
        { error: "Cannot disable your own account" },
        { status: 400 }
      );
    }
    data.isActive = isActive;
  }

  if (password) {
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      );
    }
    data.password = await hashPassword(password);
  }

  if (permissions !== undefined && target.role !== "super_admin") {
    const perms: Permission[] = Array.isArray(permissions) ? permissions : [];
    for (const p of perms) {
      if (!ALL_PERMISSIONS.includes(p)) {
        return NextResponse.json(
          { error: `Invalid permission: ${p}` },
          { status: 400 }
        );
      }
    }
    data.permissions = perms;
  }

  const admin = await prisma.admin.update({
    where: { id },
    data,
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

  return NextResponse.json(admin);
}
