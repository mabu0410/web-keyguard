interface EnvConfig {
  apiBaseUrl: string;
  keycloakUrl: string;
  keycloakRealm: string;
  keycloakClientId: string;
}

const getEnvValue = (key: keyof ImportMetaEnv): string => {
  const value = import.meta.env[key];
  if (!value || value.trim().length === 0) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
};

export const env: EnvConfig = {
  apiBaseUrl: getEnvValue("VITE_API_BASE_URL"),
  keycloakUrl: getEnvValue("VITE_KEYCLOAK_URL"),
  keycloakRealm: getEnvValue("VITE_KEYCLOAK_REALM"),
  keycloakClientId: getEnvValue("VITE_KEYCLOAK_CLIENT_ID")
};

