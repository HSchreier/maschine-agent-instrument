import type { Pattern } from '../../types';
import { GridCell } from './GridCell';
import styles from './PatternGrid.module.css';

export interface PatternGridProps {
  pattern: Pattern | null;
  isLoading?: boolean;
}

export function PatternGrid({ pattern, isLoading }: PatternGridProps) {
  if (isLoading) {
    return (
      <div className={styles.patternGrid}>
        <div className={styles.placeholder}>
          <span className={styles.placeholderIcon}>⟳</span>
          <p>Generating pattern...</p>
        </div>
      </div>
    );
  }

  if (!pattern) {
    return (
      <div className={styles.patternGrid}>
        <div className={styles.placeholder}>
          <span className={styles.placeholderIcon}>🎵</span>
          <p>No pattern yet</p>
          <p className={styles.hint}>Generate from the left panel</p>
        </div>
      </div>
    );
  }

  const { grid } = pattern;
  if (!grid || grid.length === 0) {
    return (
      <div className={styles.patternGrid}>
        <div className={styles.placeholder}>
          <span className={styles.placeholderIcon}>❌</span>
          <p>Empty pattern</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.patternGrid}>
      <div className={styles.gridContainer}>
        {grid.map((row, rowIdx) => (
          <div key={`row-${rowIdx}`} className={styles.gridRow}>
            {row.map((velocity, colIdx) => (
              <GridCell
                key={`cell-${rowIdx}-${colIdx}`}
                velocity={velocity}
                rowIdx={rowIdx}
                colIdx={colIdx}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
