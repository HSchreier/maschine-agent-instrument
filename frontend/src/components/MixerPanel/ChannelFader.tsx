import styles from './ChannelFader.module.css';

export interface ChannelFaderProps {
  level: number;
  onChange: (level: number) => void;
}

export function ChannelFader({ level, onChange }: ChannelFaderProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(Number(e.target.value));
  };

  return (
    <input
      type="range"
      className={styles.fader}
      min="0"
      max="127"
      value={level}
      onChange={handleChange}
      aria-label="Channel level fader"
    />
  );
}
