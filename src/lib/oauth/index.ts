import type { OAuthProvider } from "./types";
import { googleProvider } from "./google";
import { mockProvider } from "./mock";

const providers: Record<string, OAuthProvider> = {
  google: googleProvider,
};

if (process.env.NODE_ENV !== "production") {
  providers["mock"] = mockProvider;
}

export function getProvider(name: string): OAuthProvider | undefined {
  return providers[name];
}
