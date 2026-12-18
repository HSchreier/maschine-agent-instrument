import React, { useState } from 'react';
import { useHardwarePolling, type HardwareStatus } from '../hooks/useHardwarePolling';
import type { MIDIDevice } from '../services/api';
import styles from './HardwareBridge.module.css';

interface HardwareBridgeProps {
  compact?: boolean;
}

export function HardwareBridge({ compact = false }: HardwareBridgeProps) {
  const { status, devices, selectedDevice, setSelectedDevice, error } = useHardwarePolling();
  const [showDeviceList, setShowDeviceList] = useState(false);

  const getStatusIcon = (s: HardwareStatus) => {
    switch (s) {
      case 'disconnected':
        return '⭕';
      case 'searching':
        return '⟳';
      case 'connected':
        return '✅';
      case 'error':
        return '❌';
    }
  };

  const getStatusText = (s: HardwareStatus) => {
    switch (s) {
      case 'disconnected':
        return 'No Maschine Found';
      case 'searching':
        return 'Searching for Maschine...';
      case 'connected':
        return selectedDevice ? selectedDevice.name : 'Connected';
      case 'error':
        return 'Connection Failed';
    }
  };

  const getActionLabel = (s: HardwareStatus) => {
    switch (s) {
      case 'disconnected':
        return devices.length > 0 ? 'Devices ▼' : 'Waiting...';
      case 'searching':
        return 'Cancel';
      case 'connected':
        return 'Eject';
      case 'error':
        return 'Troubleshoot';
    }
  };

  const handleDeviceSelect = (device: MIDIDevice) => {
    setSelectedDevice(device);
    setShowDeviceList(false);
  };

  const handleEject = () => {
    setSelectedDevice(null);
    setShowDeviceList(false);
  };

  if (compact) {
    return (
      <div className={`${styles.bridge} ${styles.compact}`}>
        <div className={`${styles.statusBar} ${styles[status]}`}>
          <div className={styles.content}>
            <span className={`${styles.icon} ${status === 'searching' ? styles.spinner : ''}`}>
              {getStatusIcon(status)}
            </span>
            <span className={styles.text}>{getStatusText(status)}</span>
          </div>
          {error && <span className={styles.error}>{error}</span>}
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.bridge}`}>
      <div className={`${styles.statusBar} ${styles[status]}`}>
        <div className={styles.content}>
          <span className={`${styles.icon} ${status === 'searching' ? styles.spinner : ''}`}>
            {getStatusIcon(status)}
          </span>
          <div className={styles.textContent}>
            <div className={styles.label}>{getStatusText(status)}</div>
            {selectedDevice && status === 'connected' && (
              <div className={styles.detail}>Auto-detected</div>
            )}
            {error && <div className={styles.errorText}>{error}</div>}
          </div>
        </div>

        <div className={styles.actions}>
          {status === 'connected' ? (
            <button
              className={styles.action}
              onClick={handleEject}
              title="Disconnect device"
            >
              Eject
            </button>
          ) : status === 'disconnected' && devices.length > 0 ? (
            <div className={styles.deviceDropdown}>
              <button
                className={styles.action}
                onClick={() => setShowDeviceList(!showDeviceList)}
              >
                Devices ▼
              </button>
              {showDeviceList && (
                <div className={styles.deviceList}>
                  {devices.map(device => (
                    <button
                      key={device.id}
                      className={styles.deviceOption}
                      onClick={() => handleDeviceSelect(device)}
                    >
                      {device.name}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : status === 'error' ? (
            <button
              className={styles.action}
              onClick={() => {
                /* Trigger troubleshoot modal */
              }}
              title="Troubleshoot connection"
            >
              Troubleshoot
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
