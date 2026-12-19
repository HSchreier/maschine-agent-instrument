import { useCallback, useState } from "react";
import type { Pattern } from "../types";

export type ExportFormat = "json" | "midi" | "text";

// Use secure protocol; localhost HTTP is acceptable for development
const getApiUrl = (endpoint: string) => {
  const isLocalhost = window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname === "[::1]";
  const protocol = isLocalhost ? "http" : "https";
  return `${protocol}://127.0.0.1:8765/api/v1/patterns/export/${endpoint}`;
};

const getPatternsApiUrl = (endpoint: string) => {
  const isLocalhost = window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1" ||
    window.location.hostname === "[::1]";
  const protocol = isLocalhost ? "http" : "https";
  return `${protocol}://127.0.0.1:8765/api/v1/patterns/${endpoint}`;
};

export interface ExportResult {
  success: boolean;
  format: ExportFormat;
  data?: string | ArrayBuffer;
  error?: string;
  timestamp: number;
}

/**
 * Hook to export patterns in multiple formats
 * Supports: JSON, MIDI (.mid), and text formats
 */
export function usePatternExport() {
  const [isExporting, setIsExporting] = useState(false);
  const [lastExport, setLastExport] = useState<ExportResult | null>(null);

  const exportJSON = useCallback(
    async (pattern: Pattern): Promise<ExportResult> => {
      setIsExporting(true);
      try {
        const response = await fetch(
          getApiUrl("json"),
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(pattern),
          },
        );

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.text();
        const result: ExportResult = {
          success: true,
          format: "json",
          data,
          timestamp: Date.now(),
        };

        setLastExport(result);
        return result;
      } catch (error) {
        const result: ExportResult = {
          success: false,
          format: "json",
          error: error instanceof Error ? error.message : "Export failed",
          timestamp: Date.now(),
        };
        setLastExport(result);
        return result;
      } finally {
        setIsExporting(false);
      }
    },
    [],
  );

  const exportMIDI = useCallback(
    async (pattern: Pattern): Promise<ExportResult> => {
      setIsExporting(true);
      try {
        const response = await fetch(
          getApiUrl("midi"),
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(pattern),
          },
        );

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.arrayBuffer();
        const result: ExportResult = {
          success: true,
          format: "midi",
          data,
          timestamp: Date.now(),
        };

        setLastExport(result);
        return result;
      } catch (error) {
        const result: ExportResult = {
          success: false,
          format: "midi",
          error: error instanceof Error ? error.message : "Export failed",
          timestamp: Date.now(),
        };
        setLastExport(result);
        return result;
      } finally {
        setIsExporting(false);
      }
    },
    [],
  );

  const exportText = useCallback(
    async (pattern: Pattern): Promise<ExportResult> => {
      setIsExporting(true);
      try {
        const response = await fetch(
          getApiUrl("text"),
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(pattern),
          },
        );

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.text();
        const result: ExportResult = {
          success: true,
          format: "text",
          data,
          timestamp: Date.now(),
        };

        setLastExport(result);
        return result;
      } catch (error) {
        const result: ExportResult = {
          success: false,
          format: "text",
          error: error instanceof Error ? error.message : "Export failed",
          timestamp: Date.now(),
        };
        setLastExport(result);
        return result;
      } finally {
        setIsExporting(false);
      }
    },
    [],
  );

  const copyToClipboard = useCallback(
    async (text: string): Promise<boolean> => {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) {
        console.error("Clipboard error:", error);
        return false;
      }
    },
    [],
  );

  const downloadFile = useCallback(
    (data: ArrayBuffer | string, filename: string, mimeType: string) => {
      let blob: Blob;

      if (typeof data === "string") {
        blob = new Blob([data], { type: mimeType });
      } else {
        blob = new Blob([data], { type: mimeType });
      }

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },
    [],
  );

  const saveMIDIToFile = useCallback(
    async (pattern: Pattern): Promise<ExportResult> => {
      setIsExporting(true);
      try {
        const response = await fetch(
          getPatternsApiUrl("save"),
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(pattern),
          },
        );

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.arrayBuffer();
        const filename = `pattern_${pattern.style}_${pattern.tempo}.mid`;
        downloadFile(data, filename, "audio/midi");

        const result: ExportResult = {
          success: true,
          format: "midi",
          data,
          timestamp: Date.now(),
        };

        setLastExport(result);
        return result;
      } catch (error) {
        const result: ExportResult = {
          success: false,
          format: "midi",
          error: error instanceof Error ? error.message : "Save failed",
          timestamp: Date.now(),
        };
        setLastExport(result);
        return result;
      } finally {
        setIsExporting(false);
      }
    },
    [downloadFile],
  );

  const loadMIDIFromFile = useCallback(
    async (file: File): Promise<ExportResult> => {
      setIsExporting(true);
      try {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch(
          getPatternsApiUrl("load"),
          {
            method: "POST",
            body: formData,
          },
        );

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json();
        const result: ExportResult = {
          success: true,
          format: "midi",
          data: JSON.stringify(data),
          timestamp: Date.now(),
        };

        setLastExport(result);
        return result;
      } catch (error) {
        const result: ExportResult = {
          success: false,
          format: "midi",
          error: error instanceof Error ? error.message : "Load failed",
          timestamp: Date.now(),
        };
        setLastExport(result);
        return result;
      } finally {
        setIsExporting(false);
      }
    },
    [],
  );

  return {
    exportJSON,
    exportMIDI,
    exportText,
    copyToClipboard,
    downloadFile,
    saveMIDIToFile,
    loadMIDIFromFile,
    isExporting,
    lastExport,
  };
}
