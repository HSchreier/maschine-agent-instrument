import React from 'react';
import { useHardwareStatus } from '../../hooks/useHardwareStatus';
import styles from './HardwareStatus.module.css';

/**
 * Hardware Status Bar Component
 * Displays Maschine USB connection status at top of app
 * Updates every 5 seconds via polling
 */
export function HardwareStatus() {
  const { status, isConnected, isLoading } = useHardwareStatus();

  const getStatusIcon = () => {
    if (isLoading) return '⟳';
    if (isConnected) return '✅';
    if (status.status === 'not_found') return '⭕';
    return '❌';
  };

  const getStatusClass = () => {
    if (isLoading) return styles.searching;
    if (isConnected) return styles.connected;
    if (status.status === 'not_found') return styles.notFound;
    return styles.disconnected;
  };

  return (
    <div className={`${styles.container} ${getStatusClass()}`}>
      <div className={styles.content}>
        <span className={styles.icon}>{getStatusIcon()}</span>
        <span className={styles.message}>{status.message}</span>

        {status.deviceName && (
          <span className={styles.deviceName}>{status.deviceName}</span>
        )}

        {!isConnected && status.status === 'not_found' && (
          <span className={styles.hint}>
            • Plug in Maschine via USB
          </span>
        )}

        {isConnected && (
          <span className={styles.hint}>
            • Don't forget: select expansion in Maschine
          </span>
        )}
      </div>

      {/* Loading spinner for searching state */}
      {isLoading && <div className={styles.spinner} />}
    </div>
  );
}
