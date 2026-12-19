import { useState } from "react";
import styles from "./GridCell.module.css";

export interface GridCellProps {
  velocity: number;
  rowIdx: number;
  colIdx: number;
  onVelocityChange?: (rowIdx: number, colIdx: number, velocity: number) => void;
}

export function GridCell({
  velocity,
  rowIdx,
  colIdx,
  onVelocityChange,
}: GridCellProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [hoverVelocity, setHoverVelocity] = useState<number | null>(null);

  const displayVelocity =
    isDragging || hoverVelocity !== null
      ? (hoverVelocity ?? velocity)
      : velocity;
  const opacity = displayVelocity / 127;
  const isActive = displayVelocity > 0;

  // Velocity coloring: high (red), medium (orange), low (dark), off (gray)
  const getColor = () => {
    if (!isActive) return "#3a3a3a";
    if (displayVelocity >= 100) return "#EC3013"; // bright red
    if (displayVelocity >= 60) return "#ba2010"; // medium red
    return "#8b1707"; // dark red
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    updateVelocityFromMouse(e);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      updateVelocityFromMouse(e);
    } else {
      updateHoverVelocity(e);
    }
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
    setHoverVelocity(null);
  };

  const updateVelocityFromMouse = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const y = e.clientY - rect.top;
    const height = rect.height;
    const newVelocity = Math.round((1 - y / height) * 127);
    const clamped = Math.max(0, Math.min(127, newVelocity));
    onVelocityChange?.(rowIdx, colIdx, clamped);
  };

  const updateHoverVelocity = (e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const y = e.clientY - rect.top;
    const height = rect.height;
    const newVelocity = Math.round((1 - y / height) * 127);
    const clamped = Math.max(0, Math.min(127, newVelocity));
    setHoverVelocity(clamped);
  };

  const handleClick = () => {
    // Toggle on/off with single click
    if (velocity > 0) {
      onVelocityChange?.(rowIdx, colIdx, 0);
    } else {
      onVelocityChange?.(rowIdx, colIdx, 64);
    }
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    // Randomize on double-click
    const random = Math.floor(Math.random() * 128);
    onVelocityChange?.(rowIdx, colIdx, random > 50 ? random : 0);
  };

  return (
    <div
      className={`${styles.gridCell} ${isActive ? styles.active : styles.inactive} ${isDragging ? styles.dragging : ""}`}
      style={{
        backgroundColor: getColor(),
        opacity: isActive ? Math.max(0.4, opacity) : 0.15,
        cursor: isDragging ? "ns-resize" : "pointer",
      }}
      data-row={rowIdx}
      data-col={colIdx}
      title={`[${rowIdx},${colIdx}] velocity: ${displayVelocity}`}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onMouseUp={() => setIsDragging(false)}
      onClick={handleClick}
      onDoubleClick={handleDoubleClick}
    />
  );
}
