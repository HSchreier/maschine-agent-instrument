import styles from "./DeviceStatus.module.css";

export interface DeviceStatusProps {
  isMcpAvailable?: boolean;
}

export function DeviceStatus({ isMcpAvailable = false }: DeviceStatusProps) {
  return (
    <div className={styles.statusBox}>
      <div className={styles.statusRow}>
        <div className={styles.label}>Backend</div>
        <div className={styles.value}>
          <span className={styles.indicator}>●</span>
          Connected
        </div>
      </div>

      <div className={styles.statusRow}>
        <div className={styles.label}>MCP Support</div>
        <div
          className={`${styles.value} ${isMcpAvailable ? styles.available : styles.unavailable}`}
        >
          <span className={styles.indicator}>●</span>
          {isMcpAvailable ? "Maschine+" : "Desktop"}
        </div>
      </div>

      <div className={styles.statusRow}>
        <div className={styles.label}>Protocol</div>
        <div className={styles.value}>
          <span className={styles.indicator}>◆</span>
          MIDI v1.0
        </div>
      </div>
    </div>
  );
}
