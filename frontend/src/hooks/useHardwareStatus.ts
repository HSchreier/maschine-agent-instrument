import { useState, useEffect, useCallback } from "react";

export interface HardwareStatusData {
  status: "connected" | "disconnected" | "not_found" | "searching";
  connected: boolean;
  deviceName: string;
  lastSeen: string | null;
  deviceCount: number;
  message: string;
}

const DEFAULT_STATUS: HardwareStatusData = {
  status: "searching",
  connected: false,
  deviceName: "",
  lastSeen: null,
  deviceCount: 0,
  message: "Searching for Maschine...",
};

/**
 * Hook to monitor Maschine hardware connection status
 * Polls backend every 5 seconds for device status
 */
export function useHardwareStatus() {
  const [status, setStatus] = useState<HardwareStatusData>(DEFAULT_STATUS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStatus = useCallback(async () => {
    try {
      const isLocalhost = window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1" ||
        window.location.hostname === "[::1]";
      const protocol = isLocalhost ? "http" : "https";
      const response = await fetch(
        `${protocol}://127.0.0.1:8765/api/v1/hardware/status`,
      );
      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const data = await response.json();

      setStatus({
        status: data.status || "not_found",
        connected: data.connected || false,
        deviceName: data.devices?.[0]?.name || "",
        lastSeen: data.devices?.[0]?.last_seen || null,
        deviceCount: data.device_count || 0,
        message: data.message || "Unknown status",
      });

      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Connection error");
      setStatus((prev) => ({ ...prev, status: "not_found" }));
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Poll status on mount and every 5 seconds
  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 5000);
    return () => clearInterval(interval);
  }, [fetchStatus]);

  return {
    status,
    isLoading,
    error,
    isConnected: status.connected,
    refetch: fetchStatus,
  };
}
