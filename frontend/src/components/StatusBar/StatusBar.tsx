import { useHardwarePolling } from "../../hooks/useHardwarePolling";
import { SendPatternButton } from "../SendPatternButton";
import styles from "./StatusBar.module.css";

export function StatusBar() {
  const { status, selectedDevice, error } = useHardwarePolling();

  const statusConfig = {
    connected: { icon: "🔌", label: "Connected", color: "--color-success" },
    searching: { icon: "🔄", label: "Searching...", color: "--color-warning" },
    disconnected: { icon: "⚠️", label: "Disconnected", color: "--color-error" },
    error: { icon: "❌", label: "Error", color: "--color-error" },
  };

  const config =
    statusConfig[status as keyof typeof statusConfig] ||
    statusConfig.disconnected;

  return (
    <div className={styles.statusBar}>
      <div className={styles.left}>
        <div className={styles.deviceStatus}>
          <span className={styles.icon}>{config.icon}</span>
          <div className={styles.info}>
            <div className={styles.statusLabel}>{config.label}</div>
            {selectedDevice && (
              <div className={styles.deviceName}>{selectedDevice.name}</div>
            )}
          </div>
        </div>
      </div>

      <div className={styles.right}>
        {error && (
          <div className={styles.debugError} title={error}>
            🐛 {error}
          </div>
        )}
        <SendPatternButton pattern={null} />
      </div>
    </div>
  );
}
