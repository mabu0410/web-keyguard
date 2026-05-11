import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren
} from "react";
import { env } from "../../config/env";
import { keycloak, keycloakInitOptions } from "../../config/keycloak";
import { clearTokenManager, registerTokenManager } from "../../lib/token";
import type { AuthContextValue, AuthTokenClaims, AuthUser } from "./auth.types";

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthState {
  isInitialized: boolean;
  isAuthenticated: boolean;
  user: AuthUser | null;
  accessToken: string | null;
  authError: string | null;
}

const buildRoleSet = (claims: AuthTokenClaims | undefined): string[] => {
  if (!claims) {
    return [];
  }

  const realmRoles = claims.realm_access?.roles ?? [];
  const clientRoles = claims.resource_access?.[env.keycloakClientId]?.roles ?? [];

  return Array.from(
    new Set(
      [...realmRoles, ...clientRoles].map((role) =>
        role.startsWith("ROLE_") ? role.toUpperCase() : `ROLE_${role.toUpperCase()}`
      )
    )
  );
};

const buildUserFromToken = (): AuthUser | null => {
  const claims = keycloak.tokenParsed as AuthTokenClaims | undefined;
  if (!claims?.sub) {
    return null;
  }

  return {
    subject: claims.sub,
    username: claims.preferred_username ?? "",
    email: claims.email,
    name: claims.name,
    roles: buildRoleSet(claims)
  };
};

const initialState: AuthState = {
  isInitialized: false,
  isAuthenticated: false,
  user: null,
  accessToken: null,
  authError: null
};

export const AuthProvider = ({ children }: PropsWithChildren): JSX.Element => {
  const [state, setState] = useState<AuthState>(initialState);

  const syncAuthState = useCallback((authError: string | null = null) => {
    setState({
      isInitialized: true,
      isAuthenticated: Boolean(keycloak.authenticated && keycloak.token),
      user: buildUserFromToken(),
      accessToken: keycloak.token ?? null,
      authError
    });
  }, []);

  const handleAuthFailure = useCallback(async () => {
    clearTokenManager();
    keycloak.clearToken();
    setState({
      isInitialized: true,
      isAuthenticated: false,
      user: null,
      accessToken: null,
      authError: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
    });
    window.location.replace("/login");
  }, []);

  const login = useCallback(async () => {
    await keycloak.login({
      redirectUri: `${window.location.origin}/dashboard`
    });
  }, []);

  const logout = useCallback(async () => {
    clearTokenManager();
    setState({
      isInitialized: true,
      isAuthenticated: false,
      user: null,
      accessToken: null,
      authError: null
    });
    await keycloak.logout({
      redirectUri: `${window.location.origin}/login`
    });
  }, []);

  const refreshToken = useCallback(async (): Promise<boolean> => {
    if (!keycloak.authenticated) {
      return false;
    }
    try {
      await keycloak.updateToken(30);
      syncAuthState();
      return true;
    } catch {
      await handleAuthFailure();
      return false;
    }
  }, [handleAuthFailure, syncAuthState]);

  const hasRole = useCallback(
    (role: string): boolean => {
      const normalizedRole = role.startsWith("ROLE_")
        ? role.toUpperCase()
        : `ROLE_${role.toUpperCase()}`;
      return state.user?.roles.includes(normalizedRole) ?? false;
    },
    [state.user]
  );

  useEffect(() => {
    let cancelled = false;

    const initializeAuth = async (): Promise<void> => {
      try {
        const authenticated = await keycloak.init(keycloakInitOptions);
        if (cancelled) {
          return;
        }

        registerTokenManager(keycloak, handleAuthFailure);

        if (!authenticated) {
          setState({
            isInitialized: true,
            isAuthenticated: false,
            user: null,
            accessToken: null,
            authError: null
          });
          return;
        }

        syncAuthState();
        keycloak.onAuthSuccess = () => syncAuthState();
        keycloak.onAuthRefreshSuccess = () => syncAuthState();
        keycloak.onAuthLogout = () => syncAuthState();
        keycloak.onTokenExpired = async () => {
          try {
            await keycloak.updateToken(30);
            syncAuthState();
          } catch {
            await handleAuthFailure();
          }
        };
      } catch {
        if (cancelled) {
          return;
        }
        setState({
          isInitialized: true,
          isAuthenticated: false,
          user: null,
          accessToken: null,
          authError: "Không thể khởi tạo kết nối Keycloak. Hãy kiểm tra cấu hình hoặc trạng thái server."
        });
      }
    };

    initializeAuth();

    return () => {
      cancelled = true;
      keycloak.onAuthSuccess = undefined;
      keycloak.onAuthRefreshSuccess = undefined;
      keycloak.onAuthLogout = undefined;
      keycloak.onTokenExpired = undefined;
      clearTokenManager();
    };
  }, [handleAuthFailure, syncAuthState]);

  const value = useMemo<AuthContextValue>(
    () => ({
      isInitialized: state.isInitialized,
      isAuthenticated: state.isAuthenticated,
      user: state.user,
      accessToken: state.accessToken,
      authError: state.authError,
      login,
      logout,
      refreshToken,
      hasRole
    }),
    [hasRole, login, logout, refreshToken, state]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

