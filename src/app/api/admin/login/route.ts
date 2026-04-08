import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Password login is disabled. Please use Google sign-in." },
    { status: 403 }
  );
}
