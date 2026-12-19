import { useState } from "react";
import { Channel } from "./Channel";
import { DeviceStatus } from "./DeviceStatus";
import styles from "./MixerPanel.module.css";

export interface MixerPanelProps {
  isMcpAvailable?: boolean;
}

interface ChannelState {
  [key: number]: number;
}

export function MixerPanel({ isMcpAvailable = false }: MixerPanelProps) {
  const [levels, setLevels] = useState<ChannelState>({
    0: 64,
    1: 64,
    2: 64,
    3: 64,
    4: 64,
    5: 64,
    6: 64,
    7: 64,
  });

  const INSTRUMENTS = [
    "Kick",
    "Snare",
    "Clap",
    "Tom",
    "Perc",
    "Hat C",
    "Hat O",
    "Bass",
  ];

  const handleLevelChange = (channelIdx: number, level: number) => {
    setLevels((prev) => ({
      ...prev,
      [channelIdx]: level,
    }));
  };

  const handleReset = () => {
    setLevels({
      0: 64,
      1: 64,
      2: 64,
      3: 64,
      4: 64,
      5: 64,
      6: 64,
      7: 64,
    });
  };

  return (
    <div className={styles.mixerPanel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.title}>🎚️ Mixer</h2>
        {isMcpAvailable && <span className={styles.mcpBadge}>MCP+</span>}
      </div>

      <DeviceStatus isMcpAvailable={isMcpAvailable} />

      <div className={styles.channelStrip}>
        {INSTRUMENTS.map((name, idx) => (
          <Channel
            key={`channel-${idx}`}
            index={idx}
            name={name}
            level={levels[idx]}
            onLevelChange={(level) => handleLevelChange(idx, level)}
          />
        ))}
      </div>

      <div className={styles.footer}>
        <button
          className={styles.resetButton}
          onClick={handleReset}
          title="Reset all levels to default"
        >
          ⟲ Reset
        </button>
      </div>
    </div>
  );
}
