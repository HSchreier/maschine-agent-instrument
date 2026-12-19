import { useState } from "react";
import { usePatternExport } from "../../hooks/usePatternExport";
import type { Pattern } from "../../types";
import { save, open } from "@tauri-apps/plugin-dialog";
import { readFile } from "@tauri-apps/plugin-fs";
import styles from "./PatternExportMenu.module.css";

interface PatternExportMenuProps {
  pattern: (Pattern & { name?: string }) | null;
  onExport?: (format: string) => void;
}

/**
 * Pattern Export Menu Component
 * Provides multiple export options: JSON, MIDI, clipboard
 */
export function PatternExportMenu({
  pattern,
  onExport,
}: PatternExportMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const { exportJSON, exportMIDI, exportText, copyToClipboard, downloadFile, saveMIDIToFile, loadMIDIFromFile } =
    usePatternExport();

  if (!pattern) {
    return null;
  }

  const handleSaveMIDI = async () => {
    setExporting("save");
    try {
      const filePath = await save({
        defaultPath: `pattern_${pattern.style}_${pattern.tempo}.mid`,
        filters: [
          { name: "MIDI Files", extensions: ["mid"] },
          { name: "All Files", extensions: ["*"] },
        ],
      });

      if (!filePath) {
        setExporting(null);
        return;
      }

      const result = await saveMIDIToFile(pattern);
      const filename = filePath.split("/").pop() || "pattern.mid";

      if (result.success) {
        setMessage({ type: "success", text: `✅ Saved: ${filename}` });
        onExport?.("midi");
      } else {
        setMessage({ type: "error", text: `❌ Save failed: ${result.error}` });
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: `❌ Error: ${error instanceof Error ? error.message : "Save failed"}`
      });
    } finally {
      setExporting(null);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  const handleLoadMIDI = async () => {
    setExporting("load");
    try {
      const filePath = await open({
        filters: [
          { name: "MIDI Files", extensions: ["mid"] },
          { name: "All Files", extensions: ["*"] },
        ],
        multiple: false,
        directory: false,
      });

      if (!filePath || typeof filePath !== "string") {
        setExporting(null);
        return;
      }

      const fileContent = await readFile(filePath);
      const filename = filePath.split("/").pop() || "pattern.mid";
      const file = new File([fileContent], filename, {
        type: "audio/midi",
      });

      const result = await loadMIDIFromFile(file);

      if (result.success) {
        setMessage({ type: "success", text: `✅ Loaded: ${filename}` });
        onExport?.("midi");
      } else {
        setMessage({ type: "error", text: `❌ Load failed: ${result.error}` });
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: `❌ Error: ${error instanceof Error ? error.message : "Load failed"}`
      });
    } finally {
      setExporting(null);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  const handleExportJSON = async () => {
    setExporting("json");
    const result = await exportJSON(pattern);

    if (result.success && typeof result.data === "string") {
      await copyToClipboard(result.data);
      setMessage({ type: "success", text: "✅ JSON copied to clipboard" });
      onExport?.("json");
    } else {
      setMessage({ type: "error", text: `❌ Export failed: ${result.error}` });
    }

    setExporting(null);
    setTimeout(() => setMessage(null), 3000);
  };

  const handleExportMIDI = async () => {
    setExporting("midi");
    const result = await exportMIDI(pattern);

    if (result.success && result.data instanceof ArrayBuffer) {
      const filename = `${pattern.name || "pattern"}.mid`;
      downloadFile(result.data, filename, "audio/midi");
      setMessage({ type: "success", text: "✅ MIDI file downloaded" });
      onExport?.("midi");
    } else {
      setMessage({ type: "error", text: `❌ Export failed: ${result.error}` });
    }

    setExporting(null);
    setTimeout(() => setMessage(null), 3000);
  };

  const handleExportText = async () => {
    setExporting("text");
    const result = await exportText(pattern);

    if (result.success && typeof result.data === "string") {
      await copyToClipboard(result.data);
      setMessage({ type: "success", text: "✅ Pattern text copied" });
      onExport?.("text");
    } else {
      setMessage({ type: "error", text: `❌ Export failed: ${result.error}` });
    }

    setExporting(null);
    setTimeout(() => setMessage(null), 3000);
  };

  return (
    <div className={styles.container}>
      <button
        className={styles.trigger}
        onClick={() => setIsOpen(!isOpen)}
        title="Export pattern"
      >
        {exporting ? "⟳" : "⬇"} Export
        <span className={styles.caret}>{isOpen ? "▴" : "▾"}</span>
      </button>

      {isOpen && (
        <div className={styles.menu}>
          <button
            className={styles.option}
            onClick={handleSaveMIDI}
            disabled={!!exporting}
          >
            {exporting === "save" ? "⟳" : "💾"} Save MIDI
            <span className={styles.hint}>Save to file</span>
          </button>

          <button
            className={styles.option}
            onClick={handleLoadMIDI}
            disabled={!!exporting}
          >
            {exporting === "load" ? "⟳" : "📂"} Load MIDI
            <span className={styles.hint}>Load from file</span>
          </button>

          <hr className={styles.divider} style={{ margin: "8px 0", opacity: 0.3 }} />

          <button
            className={styles.option}
            onClick={handleExportJSON}
            disabled={!!exporting}
          >
            {exporting === "json" ? "⟳" : "📄"} Export as JSON
            <span className={styles.hint}>Structured data format</span>
          </button>

          <button
            className={styles.option}
            onClick={handleExportMIDI}
            disabled={!!exporting}
          >
            {exporting === "midi" ? "⟳" : "🎵"} Export as MIDI
            <span className={styles.hint}>Import to DAW (.mid)</span>
          </button>

          <button
            className={styles.option}
            onClick={handleExportText}
            disabled={!!exporting}
          >
            {exporting === "text" ? "⟳" : "📋"} Copy as Text
            <span className={styles.hint}>Human-readable format</span>
          </button>
        </div>
      )}

      {message && (
        <div className={`${styles.message} ${styles[message.type]}`}>
          {message.text}
        </div>
      )}
    </div>
  );
}
