import { useState } from "react";
import { usePatternExport } from "../../hooks/usePatternExport";
import type { Pattern } from "../../types";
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

  const { exportJSON, exportMIDI, exportText, copyToClipboard, downloadFile } =
    usePatternExport();

  if (!pattern) {
    return null;
  }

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
