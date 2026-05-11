import type Keycloak from "keycloak-js";

type AuthFailureHandler = () => Promise<void> | void;

let keycloakClient: Keycloak | null = null;
let onAuthFailureHandler: AuthFailureHandler | null = null;
let refreshPromise: Promise<string | null> | null = null;
let handlingAuthFailure = false;

const runAuthFailureHandler = async (): Promise<void> => {
  if (handlingAuthFailure) {
    return;
  }
  handlingAuthFailure = true;
  try {
    await onAuthFailureHandler?.();
  } finally {
    handlingAuthFailure = false;
  }
};

const refreshToken = async (minValidity: number): Promise<string | null> => {
  if (!keycloakClient || !keycloakClient.authenticated) {
    return null;
  }

  if (!refreshPromise) {
    refreshPromise = keycloakClient
      .updateToken(minValidity)
      .then(() => keycloakClient?.token ?? null)
      .catch(async () => {
        await runAuthFailureHandler();
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }

  return refreshPromise;
};

export const registerTokenManager = (client: Keycloak, onAuthFailure: AuthFailureHandler): void => {
  keycloakClient = client;
  onAuthFailureHandler = onAuthFailure;
};

export const clearTokenManager = (): void => {
  keycloakClient = null;
  onAuthFailureHandler = null;
  refreshPromise = null;
  handlingAuthFailure = false;
};

export const getValidAccessToken = async (minValidity = 30): Promise<string | null> => {
  if (!keycloakClient || !keycloakClient.authenticated) {
    return null;
  }

  if (!keycloakClient.token) {
    return refreshToken(0);
  }

  return refreshToken(minValidity);
};

export const forceRefreshAccessToken = async (): Promise<string | null> => refreshToken(-1);

export const notifyUnauthorized = async (): Promise<void> => {
  await runAuthFailureHandler();
};

