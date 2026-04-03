import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { comparePassword, signToken } from "@/lib/auth";

export async function POST(request: Request) {
  const { email, password } = await request.json();

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required" },
      { status: 400 }
    );
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json(
      { error: "Invalid credentials" },
      { status: 401 }
    );
  }

  if (!user.password) {
    return NextResponse.json(
      { error: "This account uses Google sign-in. Please use the Google button to log in.", code: "OAUTH_ONLY" },
      { status: 400 }
    );
  }

  if (!(await comparePassword(password, user.password))) {
    return NextResponse.json(
      { error: "Invalid credentials" },
      { status: 401 }
    );
  }

  if (user.status === "pending") {
    return NextResponse.json(
      { error: "Your account is pending admin approval.", code: "PENDING" },
      { status: 403 }
    );
  }

  if (user.status === "rejected") {
    return NextResponse.json(
      { error: "Your account registration has been rejected.", code: "REJECTED" },
      { status: 403 }
    );
  }

  const token = await signToken({
    id: user.id,
    email: user.email,
    role: "customer",
  });

  const response = NextResponse.json({ success: true });
  response.cookies.set("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });

  return response;
}
