import { Platform } from 'react-native';

const DEFAULT_TIMEOUT = 10000;

export type ApiError = {
  code: string;
  message: string;
  details?: Record<string, unknown>;
};

export class HttpError extends Error {
  public readonly status: number;
  public readonly body?: ApiError;

  constructor(status: number, message: string, body?: ApiError) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
  body?: unknown;
  timeoutMs?: number;
};

const buildBaseUrl = () => {
  const envBase = process.env.API_BASE ?? 'http://localhost:8000/v1';
  return envBase.replace(/\/$/, '');
};

const defaultHeaders = {
  Accept: 'application/json',
  'Content-Type': 'application/json',
};

export async function apiRequest<T>(
  path: string,
  { method = 'GET', headers = {}, body, timeoutMs = DEFAULT_TIMEOUT }: RequestOptions = {},
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  const url = `${buildBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`;

  try {
    const response = await fetch(url, {
      method,
      headers: { ...defaultHeaders, ...headers },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const contentType = response.headers.get('content-type');
    const isJson = contentType?.includes('application/json');
    const data = isJson ? await response.json() : undefined;

    if (!response.ok) {
      const errorBody = data as ApiError | undefined;
      throw new HttpError(response.status, errorBody?.message ?? response.statusText, errorBody);
    }

    return data as T;
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new HttpError(408, 'Request timed out');
    }

    if (error instanceof HttpError) {
      throw error;
    }

    throw new HttpError(500, error instanceof Error ? error.message : 'Unknown error');
  } finally {
    clearTimeout(timeout);
  }
}

export const isAndroid = Platform.OS === 'android';
