import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { env } from "../config/env";
import { forceRefreshAccessToken, getValidAccessToken, notifyUnauthorized } from "./token";

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const attachAuthorizationHeader = (
  requestConfig: InternalAxiosRequestConfig,
  accessToken: string
): InternalAxiosRequestConfig => {
  requestConfig.headers = requestConfig.headers ?? {};
  requestConfig.headers.Authorization = `Bearer ${accessToken}`;
  return requestConfig;
};

const api = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 15000
});

api.interceptors.request.use(
  async (config) => {
    const token = await getValidAccessToken();
    if (token) {
      return attachAuthorizationHeader(config, token);
    }
    return config;
  },
  async (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined;
    const statusCode = error.response?.status;

    if (statusCode === 401 && originalRequest && !originalRequest._retry) {
      originalRequest._retry = true;

      const refreshedToken = await forceRefreshAccessToken();
      if (refreshedToken) {
        const retryConfig = attachAuthorizationHeader(originalRequest, refreshedToken);
        return api(retryConfig);
      }

      await notifyUnauthorized();
    }

    return Promise.reject(error);
  }
);

export default api;

