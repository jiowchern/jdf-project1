export interface OAuthProvider {
  name: string;
  getAuthorizationUrl(state: string, redirectUri: string): string;
  exchangeCode(
    code: string,
    redirectUri: string
  ): Promise<OAuthTokens>;
  getProfile(tokens: OAuthTokens): Promise<OAuthProfile>;
}

export interface OAuthTokens {
  accessToken: string;
  refreshToken?: string;
  idToken?: string;
}

export interface OAuthProfile {
  providerAccountId: string;
  email: string;
  name?: string;
}
