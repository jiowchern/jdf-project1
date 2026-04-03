import type { OAuthProvider, OAuthTokens, OAuthProfile } from "./types";

export const mockProvider: OAuthProvider = {
  name: "mock",

  getAuthorizationUrl(state: string, redirectUri: string): string {
    const params = new URLSearchParams({
      code: "mock-auth-code",
      state,
    });
    return `${redirectUri}?${params.toString()}`;
  },

  async exchangeCode(): Promise<OAuthTokens> {
    return {
      accessToken: "mock-access-token",
      refreshToken: "mock-refresh-token",
      idToken: "mock-id-token",
    };
  },

  async getProfile(): Promise<OAuthProfile> {
    return {
      providerAccountId: process.env.MOCK_OAUTH_SUB || "mock-user-001",
      email: process.env.MOCK_OAUTH_EMAIL || "mock@example.com",
      name: process.env.MOCK_OAUTH_NAME || "Mock User",
    };
  },
};
