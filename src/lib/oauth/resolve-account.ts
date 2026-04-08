import { prisma } from "@/lib/prisma";
import type { TokenPayload } from "@/lib/jwt-edge";
import type { OAuthProfile, OAuthTokens } from "./types";

export type ResolveResult =
  | { action: "login"; payload: TokenPayload }
  | { action: "pending" }
  | { action: "rejected" }
  | { action: "denied"; reason: string };

export async function resolveOAuthAccount(
  provider: string,
  profile: OAuthProfile,
  tokens: OAuthTokens,
  role: "customer" | "admin"
): Promise<ResolveResult> {
  // 1. Look up existing account link
  const existingAccount = await prisma.account.findUnique({
    where: {
      provider_providerAccountId: {
        provider,
        providerAccountId: profile.providerAccountId,
      },
    },
    include: { user: true, admin: true },
  });

  if (existingAccount) {
    if (role === "customer" && existingAccount.user) {
      if (existingAccount.user.status === "pending") return { action: "pending" };
      if (existingAccount.user.status === "rejected") return { action: "rejected" };
      return {
        action: "login",
        payload: {
          id: existingAccount.user.id,
          email: existingAccount.user.email,
          role: "customer",
        },
      };
    }
    if (role === "admin" && existingAccount.admin) {
      if (!existingAccount.admin.isActive) {
        return { action: "denied", reason: "Account is disabled." };
      }
      return {
        action: "login",
        payload: {
          id: existingAccount.admin.id,
          email: existingAccount.admin.email,
          role: "admin",
          adminRole: existingAccount.admin.role,
          permissions: existingAccount.admin.permissions as string[],
        },
      };
    }
    return { action: "denied", reason: "Account linked to a different role." };
  }

  // 2. No existing account link — resolve by email
  if (role === "customer") {
    return resolveCustomer(provider, profile, tokens);
  } else {
    return resolveAdmin(provider, profile, tokens);
  }
}

async function resolveCustomer(
  provider: string,
  profile: OAuthProfile,
  tokens: OAuthTokens
): Promise<ResolveResult> {
  const existingUser = await prisma.user.findUnique({
    where: { email: profile.email },
  });

  if (existingUser) {
    // Link OAuth account to existing user
    await prisma.account.create({
      data: {
        provider,
        providerAccountId: profile.providerAccountId,
        userId: existingUser.id,
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
      },
    });

    if (existingUser.status === "pending") return { action: "pending" };
    if (existingUser.status === "rejected") return { action: "rejected" };
    return {
      action: "login",
      payload: { id: existingUser.id, email: existingUser.email, role: "customer" },
    };
  }

  // Create new user (pending) + account
  const newUser = await prisma.user.create({
    data: {
      email: profile.email,
      name: profile.name,
      password: null,
      status: "pending",
      accounts: {
        create: {
          provider,
          providerAccountId: profile.providerAccountId,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        },
      },
    },
  });

  return { action: "pending" };
}

async function resolveAdmin(
  provider: string,
  profile: OAuthProfile,
  tokens: OAuthTokens
): Promise<ResolveResult> {
  const existingAdmin = await prisma.admin.findUnique({
    where: { email: profile.email },
  });

  if (!existingAdmin) {
    return { action: "denied", reason: "No admin account found for this email. Admins cannot self-register via OAuth." };
  }

  if (!existingAdmin.isActive) {
    return { action: "denied", reason: "Account is disabled." };
  }

  // Link OAuth account to existing admin
  await prisma.account.create({
    data: {
      provider,
      providerAccountId: profile.providerAccountId,
      adminId: existingAdmin.id,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    },
  });

  return {
    action: "login",
    payload: {
      id: existingAdmin.id,
      email: existingAdmin.email,
      role: "admin",
      adminRole: existingAdmin.role,
      permissions: existingAdmin.permissions as string[],
    },
  };
}
