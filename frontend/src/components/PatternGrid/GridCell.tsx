import styles from './GridCell.module.css';

export interface GridCellProps {
  velocity: number;
  rowIdx: number;
  colIdx: number;
}

export function GridCell({ velocity, rowIdx, colIdx }: GridCellProps) {
  const opacity = velocity / 127;
  const isActive = velocity > 0;

  return (
    <div
      className={`${styles.gridCell} ${isActive ? styles.active : styles.inactive}`}
      style={{
        opacity: isActive ? 1 : 0.2,
        backgroundColor: isActive
          ? `hsla(0, 100%, 92%, ${Math.max(0.3, opacity)})`
          : 'transparent',
      }}
      data-row={rowIdx}
      data-col={colIdx}
      title={`[${rowIdx},${colIdx}] velocity: ${velocity}`}
    />
  );
}
