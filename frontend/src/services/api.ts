/**
 * API Client: Maschine Agent Instrument
 * Wrapper around fetch for backend communication
 * Backend runs at 127.0.0.1:8765 (local sidecar, never exposed)
 */

import type {
  GenerateRequest,
  Pattern,
  StatusResponse,
  LibraryPresetsResponse,
  GuideStep,
  GenerateGuideRequest,
} from '../types/index';

// Backend URL (local sidecar process)
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://127.0.0.1:8765';

// Request timeout (10 seconds for sidecar startup + network)
const REQUEST_TIMEOUT = 10000;

/**
 * Wrapper around fetch with timeout and error handling
 */
async function fetchWithTimeout<T>(
  url: string,
  options: RequestInit = {}
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(
        `HTTP ${response.status}: ${errorBody.detail || response.statusText}`
      );
    }

    return await response.json();
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * API: Health Check (with retry logic for startup)
 */
export async function checkStatus(retries = 3): Promise<StatusResponse> {
  for (let i = 0; i < retries; i++) {
    try {
      return await fetchWithTimeout<StatusResponse>(`${BACKEND_URL}/api/v1/status`);
    } catch (err) {
      if (i === retries - 1) throw err;
      // Wait before retry (exponential backoff)
      await new Promise((r) => setTimeout(r, Math.pow(2, i) * 500));
    }
  }
  throw new Error('Failed to connect to backend');
}

/**
 * API: Generate Pattern
 */
export async function generatePattern(request: GenerateRequest): Promise<Pattern> {
  return fetchWithTimeout<Pattern>(`${BACKEND_URL}/api/v1/patterns/generate`, {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

/**
 * API: Get Expansions Library
 * Query params: genre, mood, search, limit, offset
 */
export async function getExpansions(params?: {
  genre?: string;
  mood?: string;
  search?: string;
  limit?: number;
  offset?: number;
}): Promise<LibraryPresetsResponse> {
  const queryString = params
    ? new URLSearchParams(
        Object.entries(params).reduce<Record<string, string>>((acc, [key, value]) => {
          if (value !== undefined && value !== null) {
            acc[key] = String(value);
          }
          return acc;
        }, {})
      ).toString()
    : '';

  const url = `${BACKEND_URL}/api/v1/library/presets${queryString ? `?${queryString}` : ''}`;
  return fetchWithTimeout<LibraryPresetsResponse>(url);
}

/**
 * API: Generate Project Guide
 * Returns 6-step guide for a given pattern + expansion
 */
export async function generateGuide(request: GenerateGuideRequest): Promise<GuideStep[]> {
  const response = await fetchWithTimeout<{ steps: GuideStep[] }>(
    `${BACKEND_URL}/api/v1/guide/generate`,
    {
      method: 'POST',
      body: JSON.stringify(request),
    }
  );
  return response.steps;
}

/**
 * API: Send Pattern to Maschine (Phase 2)
 * Not yet implemented
 */
// export async function sendPattern(pattern: Pattern, deviceType: string): Promise<{ status: string }> {
//   return fetchWithTimeout<{ status: string }>(`${BACKEND_URL}/api/v1/patterns/send`, {
//     method: 'POST',
//     body: JSON.stringify({ pattern, device: deviceType }),
//   });
// }

/**
 * Error handler for API calls
 */
export function handleApiError(error: unknown): string {
  if (error instanceof Error) {
    if (error.name === 'AbortError') {
      return 'Request timed out. Backend may be unresponsive.';
    }
    return error.message;
  }
  return 'Unknown error occurred';
}
