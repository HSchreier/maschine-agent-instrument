import type { Pattern } from "../../types";
import { GridCell } from "./GridCell";
import styles from "./PatternGrid.module.css";

export interface PatternGridProps {
  pattern: Pattern | null;
  isLoading?: boolean;
  onCellChange?: (row: number, col: number, velocity: number) => void;
  onClearRow?: (row: number) => void;
}

export function PatternGrid({
  pattern,
  isLoading,
  onCellChange,
  onClearRow,
}: PatternGridProps) {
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

  const handleRowContextMenu = (e: React.MouseEvent, rowIdx: number) => {
    e.preventDefault();
    onClearRow?.(rowIdx);
  };

  return (
    <div className={styles.patternGrid}>
      <div className={styles.gridContainer}>
        {grid.map((row, rowIdx) => (
          <div
            key={`row-${rowIdx}`}
            className={styles.gridRow}
            onContextMenu={(e) => handleRowContextMenu(e, rowIdx)}
          >
            {row.map((velocity, colIdx) => (
              <GridCell
                key={`cell-${rowIdx}-${colIdx}`}
                velocity={velocity}
                rowIdx={rowIdx}
                colIdx={colIdx}
                onVelocityChange={onCellChange}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
