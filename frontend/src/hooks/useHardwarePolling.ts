import { useEffect, useState, useCallback, useRef } from "react";
import type { MIDIDevice, ListDevicesResponse } from "../services/api";
import { getHardwareDevices } from "../services/api";
import { handleApiError } from "../services/api";

export type HardwareStatus =
  "disconnected" | "searching" | "connected" | "error";

interface UseHardwarePollingReturn {
  status: HardwareStatus;
  devices: MIDIDevice[];
  selectedDevice: MIDIDevice | null;
  setSelectedDevice: (device: MIDIDevice | null) => void;
  error: string | null;
  lastRefresh: number;
}

const POLL_INTERVAL = 5000; // 5 seconds
const STORAGE_KEY = "mai-hardware-device";

export function useHardwarePolling(): UseHardwarePollingReturn {
  const [status, setStatus] = useState<HardwareStatus>("searching");
  const [devices, setDevices] = useState<MIDIDevice[]>([]);
  const [selectedDevice, setSelectedDeviceState] = useState<MIDIDevice | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Load saved device preference
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const device = JSON.parse(saved);
        // Initial state load - safe to setState without dependencies
        // eslint-disable-next-line react/no-effect-after-render
        setSelectedDeviceState(device);
      } catch {
        // Ignore parse errors
      }
    }
    // Only run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Poll for devices
  const pollDevices = useCallback(async () => {
    try {
      const response: ListDevicesResponse = await getHardwareDevices();
      setDevices(response.devices);
      setLastRefresh(response.last_refresh);

      if (response.devices.length === 0) {
        setStatus("disconnected");
        setError(null);
      } else {
        // Auto-select single device
        if (response.devices.length === 1 && !selectedDevice) {
          setSelectedDeviceState(response.devices[0]);
          localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(response.devices[0]),
          );
          setStatus("connected");
          setError(null);
        } else if (selectedDevice) {
          // Verify selected device still exists
          const stillExists = response.devices.find(
            (d) => d.id === selectedDevice.id,
          );
          if (!stillExists) {
            setSelectedDeviceState(null);
            localStorage.removeItem(STORAGE_KEY);
            setStatus("disconnected");
            setError("Selected device disconnected");
          } else {
            setStatus("connected");
            setError(null);
          }
        } else {
          setStatus("disconnected");
          setError(null);
        }
      }
    } catch (err) {
      const errorMsg = handleApiError(err);
      setError(errorMsg);
      setStatus("error");
      setDevices([]);
    }
  }, [selectedDevice]);

  // Start polling on mount
  useEffect(() => {
    // Initial poll
    pollDevices();

    // Setup interval
    intervalRef.current = setInterval(pollDevices, POLL_INTERVAL);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [pollDevices]);

  const setSelectedDevice = useCallback((device: MIDIDevice | null) => {
    setSelectedDeviceState(device);
    if (device) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(device));
      setStatus("connected");
    } else {
      localStorage.removeItem(STORAGE_KEY);
      setStatus("disconnected");
    }
  }, []);

  return {
    status,
    devices,
    selectedDevice,
    setSelectedDevice,
    error,
    lastRefresh,
  };
}
