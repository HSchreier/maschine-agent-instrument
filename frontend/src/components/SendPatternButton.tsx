import { useState } from "react";
import { sendPatternToMaschine } from "../services/api";
import { useHardwarePolling } from "../hooks/useHardwarePolling";
import type { Pattern, Expansion } from "../types/index";
import type { ToastMessage } from "./Toast";
import styles from "./SendPatternButton.module.css";

interface SendPatternButtonProps {
  pattern: Pattern | null;
  expansion?: Expansion | null;
  onSend?: (success: boolean, message: ToastMessage) => void;
}

export function SendPatternButton({
  pattern,
  expansion,
  onSend,
}: SendPatternButtonProps) {
  const { selectedDevice } = useHardwarePolling();
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const isDisabled = !pattern || selectedDevice === null || loading;

  const handleClick = () => {
    if (!pattern || selectedDevice === null) return;
    setShowConfirm(true);
  };

  const handleConfirm = async () => {
    if (!pattern || selectedDevice === null) return;

    setLoading(true);
    setShowConfirm(false);

    try {
      const response = await sendPatternToMaschine(
        selectedDevice.id,
        pattern,
        expansion?.id,
      );

      const message: ToastMessage = {
        id: `send-${Date.now()}`,
        type: "success",
        title: "✅ Pattern sent successfully!",
        message: `Sent ${response.message_count} notes to ${selectedDevice.name}`,
        duration: 4000,
      };

      onSend?.(true, message);
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : "Unknown error";
      const message: ToastMessage = {
        id: `send-error-${Date.now()}`,
        type: "error",
        title: "❌ Failed to send pattern",
        message: errorMsg,
        duration: 6000,
      };

      onSend?.(false, message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setShowConfirm(false);
  };

  if (showConfirm) {
    return (
      <div className={styles.confirmDialog}>
        <div className={styles.backdrop} onClick={handleCancel} />
        <div className={styles.modal}>
          <h3 className={styles.title}>
            Send Pattern to {selectedDevice?.name || "Maschine"}?
          </h3>
          <div className={styles.details}>
            <div className={styles.detail}>
              <span className={styles.label}>Style:</span>
              <span className={styles.value}>{pattern?.style}</span>
            </div>
            <div className={styles.detail}>
              <span className={styles.label}>Tempo:</span>
              <span className={styles.value}>{pattern?.tempo} BPM</span>
            </div>
            <div className={styles.detail}>
              <span className={styles.label}>Notes:</span>
              <span className={styles.value}>
                {pattern?.grid.flat().filter((v: number) => v > 0).length || 0}
              </span>
            </div>
            {expansion && (
              <div className={styles.detail}>
                <span className={styles.label}>Expansion:</span>
                <span className={styles.value}>{expansion.name}</span>
              </div>
            )}
          </div>
          <div className={styles.actions}>
            <button className={styles.cancel} onClick={handleCancel}>
              Cancel
            </button>
            <button className={styles.confirm} onClick={handleConfirm}>
              Send
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <button
      className={`${styles.sendButton} ${isDisabled ? styles.disabled : styles.enabled}`}
      onClick={handleClick}
      disabled={isDisabled}
      title={
        !pattern
          ? "Generate a pattern first"
          : selectedDevice === null
            ? "No device connected"
            : "Send pattern to Maschine"
      }
    >
      <span className={styles.icon}>{loading ? "⟳" : "🎛️"}</span>
      <span className={styles.text}>
        {loading ? "Sending..." : "Send to Maschine"}
      </span>
    </button>
  );
}
