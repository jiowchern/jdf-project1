import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  try {
    const session = await requireAdmin();
    return NextResponse.json({
      id: session.id,
      email: session.email,
      adminRole: session.adminRole,
      permissions: session.permissions ?? [],
    });
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
}
