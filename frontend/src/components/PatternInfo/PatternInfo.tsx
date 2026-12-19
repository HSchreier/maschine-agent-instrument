import type { Pattern, Expansion } from "../../types";
import styles from "./PatternInfo.module.css";

export interface PatternInfoProps {
  pattern: Pattern | null;
  expansion?: Expansion | null;
}

export function PatternInfo({ pattern, expansion }: PatternInfoProps) {
  if (!pattern) {
    return null;
  }

  const { style, tempo, seed } = pattern;
  const seedDisplay = typeof seed === "number" ? String(seed) : seed;

  return (
    <div className={styles.patternInfo}>
      <div className={styles.infoGrid}>
        <div className={styles.infoItem}>
          <div className={styles.label}>Style</div>
          <div className={styles.value}>{style}</div>
        </div>

        <div className={styles.infoItem}>
          <div className={styles.label}>Tempo</div>
          <div className={styles.value}>{tempo} BPM</div>
        </div>

        <div className={styles.infoItem}>
          <div className={styles.label}>Seed</div>
          <div className={styles.value} title={seedDisplay}>
            {seedDisplay}
          </div>
        </div>

        <div className={styles.infoItem}>
          <div className={styles.label}>Steps</div>
          <div className={styles.value}>{pattern.grid.length}×16</div>
        </div>

        {expansion && (
          <div className={styles.infoItem}>
            <div className={styles.label}>Expansion</div>
            <div className={styles.value}>{expansion.name}</div>
          </div>
        )}
      </div>
    </div>
  );
}
