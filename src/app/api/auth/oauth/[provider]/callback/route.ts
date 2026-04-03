import { NextRequest, NextResponse } from "next/server";
import { getProvider } from "@/lib/oauth";
import { resolveOAuthAccount } from "@/lib/oauth/resolve-account";
import { signToken } from "@/lib/auth";
import { cookies } from "next/headers";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ provider: string }> }
) {
  const { provider: providerName } = await params;
  const code = request.nextUrl.searchParams.get("code");
  const state = request.nextUrl.searchParams.get("state");
  const baseUrl =
    process.env.OAUTH_REDIRECT_BASE_URL || request.nextUrl.origin;

  if (!code || !state) {
    return NextResponse.redirect(`${baseUrl}/login?error=oauth_missing_params`);
  }

  // Validate CSRF state
  const cookieStore = await cookies();
  const savedState = cookieStore.get("oauth_state")?.value;
  cookieStore.delete("oauth_state");

  if (!savedState || savedState !== state) {
    return NextResponse.redirect(`${baseUrl}/login?error=oauth_invalid_state`);
  }

  // Decode state to get role
  let role: "customer" | "admin";
  try {
    const stateData = JSON.parse(
      Buffer.from(state, "base64url").toString("utf-8")
    );
    role = stateData.role === "admin" ? "admin" : "customer";
  } catch {
    return NextResponse.redirect(`${baseUrl}/login?error=oauth_invalid_state`);
  }

  const provider = getProvider(providerName);
  if (!provider) {
    return NextResponse.redirect(`${baseUrl}/login?error=oauth_unknown_provider`);
  }

  try {
    const redirectUri = `${baseUrl}/api/auth/oauth/${providerName}/callback`;
    const tokens = await provider.exchangeCode(code, redirectUri);
    const profile = await provider.getProfile(tokens);

    const result = await resolveOAuthAccount(
      providerName,
      profile,
      tokens,
      role
    );

    switch (result.action) {
      case "login": {
        const token = await signToken(result.payload);
        const loginRedirect = role === "admin" ? "/admin" : "/products";
        const response = NextResponse.redirect(
          `${baseUrl}${loginRedirect}`
        );
        response.cookies.set("token", token, {
          httpOnly: true,
          secure: process.env.NODE_ENV === "production",
          sameSite: "lax",
          maxAge: 60 * 60 * 24 * 7,
          path: "/",
        });
        return response;
      }
      case "pending":
        return NextResponse.redirect(
          `${baseUrl}/login?error=oauth_pending`
        );
      case "rejected":
        return NextResponse.redirect(
          `${baseUrl}/login?error=oauth_rejected`
        );
      case "denied":
        const errorPage =
          role === "admin" ? "/admin/login" : "/login";
        return NextResponse.redirect(
          `${baseUrl}${errorPage}?error=oauth_denied`
        );
    }
  } catch {
    const errorPage = role === "admin" ? "/admin/login" : "/login";
    return NextResponse.redirect(
      `${baseUrl}${errorPage}?error=oauth_failed`
    );
  }
}
