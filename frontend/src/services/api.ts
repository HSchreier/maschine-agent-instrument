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
} from "../types/index";

// Backend URL (local sidecar process)
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || "http://127.0.0.1:8765";

// Request timeout (10 seconds for sidecar startup + network)
const REQUEST_TIMEOUT = 10000;

/**
 * Wrapper around fetch with timeout and error handling
 */
async function fetchWithTimeout<T>(
  url: string,
  options: RequestInit = {},
): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({}));
      throw new Error(
        `HTTP ${response.status}: ${errorBody.detail || response.statusText}`,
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
      return await fetchWithTimeout<StatusResponse>(
        `${BACKEND_URL}/api/v1/status`,
      );
    } catch (err) {
      if (i === retries - 1) throw err;
      // Wait before retry (exponential backoff)
      await new Promise((r) => setTimeout(r, Math.pow(2, i) * 500));
    }
  }
  throw new Error("Failed to connect to backend");
}

/**
 * API: Generate Pattern
 */
export async function generatePattern(
  request: GenerateRequest,
): Promise<Pattern> {
  return fetchWithTimeout<Pattern>(`${BACKEND_URL}/api/v1/patterns/generate`, {
    method: "POST",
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
        Object.entries(params).reduce<Record<string, string>>(
          (acc, [key, value]) => {
            if (value !== undefined && value !== null) {
              acc[key] = String(value);
            }
            return acc;
          },
          {},
        ),
      ).toString()
    : "";

  const url = `${BACKEND_URL}/api/v1/library/presets${queryString ? `?${queryString}` : ""}`;
  return fetchWithTimeout<LibraryPresetsResponse>(url);
}

/**
 * API: Generate Project Guide
 * Returns 6-step guide for a given pattern + expansion
 */
export async function generateGuide(
  request: GenerateGuideRequest,
): Promise<GuideStep[]> {
  const response = await fetchWithTimeout<{ steps: GuideStep[] }>(
    `${BACKEND_URL}/api/v1/guide/generate`,
    {
      method: "POST",
      body: JSON.stringify(request),
    },
  );
  return response.steps;
}

/**
 * API: Get available MIDI devices (Phase 4)
 */
export interface MIDIDevice {
  id: number;
  name: string;
  vendor: string;
  connected: boolean;
  type: string;
}

export interface ListDevicesResponse {
  devices: MIDIDevice[];
  last_refresh: number;
}

export async function getHardwareDevices(): Promise<ListDevicesResponse> {
  return fetchWithTimeout<ListDevicesResponse>(
    `${BACKEND_URL}/api/v1/hardware/devices`,
  );
}

/**
 * API: Send pattern to Maschine device (Phase 4)
 */
export interface SendPatternResponse {
  status: string;
  device: number;
  timestamp: number;
  message_count: number;
  error?: string;
}

export async function sendPatternToMaschine(
  deviceId: number,
  pattern: Pattern,
  expansionId?: string,
): Promise<SendPatternResponse> {
  return fetchWithTimeout<SendPatternResponse>(
    `${BACKEND_URL}/api/v1/hardware/send`,
    {
      method: "POST",
      body: JSON.stringify({
        device_id: deviceId,
        pattern,
        expansion_id: expansionId,
      }),
    },
  );
}

/**
 * API: Refresh hardware device list
 */
export async function refreshHardwareDevices(): Promise<ListDevicesResponse> {
  return fetchWithTimeout<ListDevicesResponse>(
    `${BACKEND_URL}/api/v1/hardware/refresh`,
    {
      method: "POST",
    },
  );
}

/**
 * Error handler for API calls
 * Returns user-friendly error message
 */
export function handleApiError(error: unknown): string {
  if (error instanceof Error) {
    if (error.name === "AbortError") {
      return "Request took too long. Backend may be unresponsive. Try again.";
    }

    const message = error.message.toLowerCase();

    // Network errors
    if (message.includes("fetch") || message.includes("network")) {
      return "Network connection lost. Check your connection and try again.";
    }

    // Connection refused (backend not running)
    if (message.includes("econnrefused") || message.includes("refused")) {
      return "Cannot connect to pattern engine. Is the app running? Try restarting.";
    }

    // HTTP status errors
    if (message.includes("http")) {
      if (
        message.includes("500") ||
        message.includes("502") ||
        message.includes("503")
      ) {
        return "Backend error. Try again or restart the app.";
      }
      if (message.includes("404")) {
        return "Resource not found.";
      }
      if (message.includes("400")) {
        return "Invalid request. Check your input.";
      }
    }

    // Return original message if it's informative
    if (message.length > 10) {
      return error.message;
    }
  }

  return "Something went wrong. Please try again.";
}
