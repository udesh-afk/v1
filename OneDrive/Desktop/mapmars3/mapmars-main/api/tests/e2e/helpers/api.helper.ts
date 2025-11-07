/**
 * API Helper for Playwright Tests
 * Provides common API interaction utilities
 */

import { APIRequestContext, expect } from '@playwright/test';

export interface ApiResponse<T = any> {
  data: T;
  meta?: {
    current_page: number;
    total: number;
    per_page: number;
  };
}

/**
 * Make authenticated GET request
 */
export async function apiGet<T = any>(
  request: APIRequestContext,
  url: string,
  token: string,
  params?: Record<string, string>
): Promise<ApiResponse<T>> {
  const urlWithParams = params 
    ? `${url}?${new URLSearchParams(params).toString()}`
    : url;
    
  const response = await request.get(urlWithParams, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  expect(response.ok()).toBeTruthy();
  return await response.json();
}

/**
 * Make authenticated POST request
 */
export async function apiPost<T = any>(
  request: APIRequestContext,
  url: string,
  token: string,
  data: any,
  headers?: Record<string, string>
): Promise<ApiResponse<T>> {
  const response = await request.post(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...headers,
    },
    data,
  });

  expect(response.ok()).toBeTruthy();
  return await response.json();
}

/**
 * Make authenticated PATCH request
 */
export async function apiPatch<T = any>(
  request: APIRequestContext,
  url: string,
  token: string,
  data: any
): Promise<ApiResponse<T>> {
  const response = await request.patch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    data,
  });

  expect(response.ok()).toBeTruthy();
  return await response.json();
}

/**
 * Make authenticated DELETE request
 */
export async function apiDelete(
  request: APIRequestContext,
  url: string,
  token: string
): Promise<void> {
  const response = await request.delete(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
  });

  expect(response.ok()).toBeTruthy();
}

/**
 * Wait for async job to complete
 */
export async function waitForJob(
  request: APIRequestContext,
  baseURL: string,
  token: string,
  jobId: string,
  maxAttempts: number = 10
): Promise<void> {
  for (let i = 0; i < maxAttempts; i++) {
    const response = await apiGet(request, `${baseURL}/api/v1/jobs/${jobId}`, token);
    if (response.data.status === 'completed') {
      return;
    }
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  throw new Error('Job did not complete in time');
}


