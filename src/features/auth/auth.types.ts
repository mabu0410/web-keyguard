import type { KeycloakTokenParsed } from "keycloak-js";

export interface AuthUser {
  subject: string;
  username: string;
  email?: string;
  name?: string;
  roles: string[];
}

export interface AuthContextValue {
  isInitialized: boolean;
  isAuthenticated: boolean;
  user: AuthUser | null;
  accessToken: string | null;
  authError: string | null;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<boolean>;
  hasRole: (role: string) => boolean;
}

export type AuthTokenClaims = KeycloakTokenParsed & {
  preferred_username?: string;
  email?: string;
  name?: string;
  realm_access?: {
    roles: string[];
  };
  resource_access?: Record<
    string,
    {
      roles: string[];
    }
  >;
};
