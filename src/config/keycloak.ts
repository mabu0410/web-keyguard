import Keycloak, { type KeycloakConfig, type KeycloakInitOptions } from "keycloak-js";
import { env } from "./env";

const keycloakConfig: KeycloakConfig = {
  url: env.keycloakUrl,
  realm: env.keycloakRealm,
  clientId: env.keycloakClientId
};

export const keycloak = new Keycloak(keycloakConfig);

export const keycloakInitOptions: KeycloakInitOptions = {
  onLoad: "check-sso",
  pkceMethod: "S256",
  checkLoginIframe: false,
  silentCheckSsoRedirectUri: `${window.location.origin}/silent-check-sso.html`
};

