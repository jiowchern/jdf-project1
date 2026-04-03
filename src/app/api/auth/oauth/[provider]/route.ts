import { NextRequest, NextResponse } from "next/server";
import { getProvider } from "@/lib/oauth";
import { cookies } from "next/headers";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider: providerName } = await params;
  const role = request.nextUrl.searchParams.get("role") || "customer";

  if (role !== "customer" && role !== "admin") {
    return NextResponse.json({ error: "Invalid role" }, { status: 400 });
  }

  const provider = getProvider(providerName);
  if (!provider) {
    return NextResponse.json({ error: "Unknown provider" }, { status: 400 });
  }

  // Generate CSRF state
  const stateData = JSON.stringify({
    csrf: crypto.randomUUID(),
    role,
  });
  const state = Buffer.from(stateData).toString("base64url");

  // Store state in cookie for validation on callback
  const cookieStore = await cookies();
  cookieStore.set("oauth_state", state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 10, // 10 minutes
    path: "/",
  });

  const baseUrl =
    process.env.OAUTH_REDIRECT_BASE_URL || request.nextUrl.origin;
  const redirectUri = `${baseUrl}/api/auth/oauth/${providerName}/callback`;
  const authUrl = provider.getAuthorizationUrl(state, redirectUri);

  return NextResponse.redirect(authUrl);
}
