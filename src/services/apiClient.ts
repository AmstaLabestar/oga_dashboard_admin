import axios, { AxiosError, AxiosRequestConfig, InternalAxiosRequestConfig } from 'axios';
import { AppError } from '../utils/errors';

type ApiEnvelope<T> = {
  data?: T;
  message?: string;
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
};

type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean };

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://api.example.com';
const TIMEOUT_MS = 10000;

const client = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT_MS,
});

const refreshClient = axios.create({
  baseURL: BASE_URL,
  timeout: TIMEOUT_MS,
});

const offlineCache = new Map<string, unknown>();

let refreshPromise: Promise<string | null> | null = null;
let getAccessToken: () => string | null = () => null;
let doRefresh: () => Promise<string | null> = async () => null;
let onUnauthorized: () => Promise<void> = async () => {};

export const configureApiAuth = (handlers: {
  getAccessToken: () => string | null;
  refreshToken: () => Promise<string | null>;
  onUnauthorized: () => Promise<void>;
}) => {
  getAccessToken = handlers.getAccessToken;
  doRefresh = handlers.refreshToken;
  onUnauthorized = handlers.onUnauthorized;
};

client.interceptors.request.use((config) => {
  const token = getAccessToken();
  const headers = (config.headers ?? {}) as Record<string, string>;
  headers.Accept = 'application/json';
  headers['Content-Type'] = 'application/json';
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  config.headers = headers as InternalAxiosRequestConfig['headers'];
  return config;
});

client.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined;
    const status = error.response?.status;
    const is401 = status === 401;
    const isAuthEndpoint = (original?.url ?? '').includes('/admin/login') || (original?.url ?? '').includes('/admin/refresh');

    if (is401 && original && !original._retry && !isAuthEndpoint) {
      original._retry = true;

      if (!refreshPromise) {
        refreshPromise = doRefresh().finally(() => {
          refreshPromise = null;
        });
      }

      const newToken = await refreshPromise;
      if (newToken) {
        const headers = (original.headers ?? {}) as Record<string, string>;
        headers.Authorization = `Bearer ${newToken}`;
        original.headers = headers as InternalAxiosRequestConfig['headers'];
        return client.request(original);
      }

      await onUnauthorized();
    }

    throw normalizeApiError(error);
  }
);

export const apiRequest = async <T>(
  config: AxiosRequestConfig,
  options?: { offlineCacheKey?: string }
): Promise<T> => {
  try {
    const response = await client.request<ApiEnvelope<T> | T>(config);
    const payload = unwrap(response.data);

    if (config.method?.toLowerCase() === 'get' && options?.offlineCacheKey) {
      offlineCache.set(options.offlineCacheKey, payload);
    }

    return payload;
  } catch (error) {
    if (error instanceof AppError && error.type === 'NETWORK' && options?.offlineCacheKey) {
      const cached = offlineCache.get(options.offlineCacheKey);
      if (cached) return cached as T;
    }
    throw error;
  }
};

export const refreshRequest = async <T>(config: AxiosRequestConfig): Promise<T> => {
  const response = await refreshClient.request<ApiEnvelope<T> | T>(config);
  return unwrap(response.data);
};

const unwrap = <T>(payload: ApiEnvelope<T> | T): T => {
  if (payload && typeof payload === 'object' && 'data' in (payload as Record<string, unknown>)) {
    const envelope = payload as ApiEnvelope<T>;
    if (envelope.error?.message) {
      throw new AppError('UNKNOWN', envelope.error.message, undefined, envelope.error.details);
    }
    if (envelope.data !== undefined) return envelope.data;
  }
  return payload as T;
};

const normalizeApiError = (error: AxiosError): AppError => {
  if (error.code === 'ECONNABORTED') {
    return new AppError('TIMEOUT', 'Le serveur met trop de temps a repondre.');
  }

  if (!error.response) {
    return new AppError('NETWORK', 'Connexion indisponible.');
  }

  const status = error.response.status;
  const messageFromApi =
    (error.response.data as { error?: { message?: string }; message?: string } | undefined)?.error?.message ??
    (error.response.data as { message?: string } | undefined)?.message;

  if (status === 401) return new AppError('UNAUTHORIZED', 'Session expiree.', status);
  if (status === 403) return new AppError('FORBIDDEN', 'Acces refuse.', status);
  if (status === 422) return new AppError('VALIDATION', messageFromApi ?? 'Donnees invalides.', status, error.response.data);
  if (status >= 500) return new AppError('SERVER', 'Service temporairement indisponible.', status);

  return new AppError('UNKNOWN', messageFromApi ?? "Une erreur inattendue s'est produite.", status, error.response.data);
};
