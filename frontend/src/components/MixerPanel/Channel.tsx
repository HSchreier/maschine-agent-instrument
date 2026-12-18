import { ChannelFader } from './ChannelFader';
import styles from './Channel.module.css';

export interface ChannelProps {
  index?: number;
  name: string;
  level: number;
  onLevelChange: (level: number) => void;
}

export function Channel({ name, level, onLevelChange }: ChannelProps) {
  return (
    <div className={styles.channel}>
      <div className={styles.nameLabel}>{name}</div>

      <ChannelFader
        level={level}
        onChange={onLevelChange}
      />

      <div className={styles.valueLabel}>
        {String(Math.round((level / 127) * 100)).padStart(3, ' ')}%
      </div>
    </div>
  );
}
