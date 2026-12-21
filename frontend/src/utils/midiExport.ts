import type { Pattern } from "../types";

const getBackendUrl = () => {
  // In development, Tauri backend runs on localhost HTTP
  if (import.meta.env.DEV) {
    return "http://127.0.0.1:8765";
  }
  // In production, use secure HTTPS connection
  return window.location.protocol === "https:"
    ? "https://api.maschine-ai.local"
    : "http://localhost:8765";
};

export async function exportPatternToMIDI(
  pattern: Pattern,
  filename: string = "pattern.mid",
) {
  try {
    const response = await fetch(`${getBackendUrl()}/api/v1/patterns/save`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pattern),
    });

    if (!response.ok) {
      throw new Error(`Export failed: ${response.statusText}`);
    }

    const midiBuffer = await response.arrayBuffer();
    const blob = new Blob([midiBuffer], { type: "audio/midi" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename || `pattern_${pattern.style}_${pattern.tempo}.mid`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Failed to export MIDI:", error);
    throw error;
  }
}
