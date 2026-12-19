import { useState, useCallback, useRef, useEffect } from "react";
import type { Pattern } from "../types";

export interface PatternEditorState {
  pattern: Pattern;
  isDirty: boolean;
}

export interface PatternEditorActions {
  setCellVelocity: (row: number, col: number, velocity: number) => void;
  clearCell: (row: number, col: number) => void;
  randomizeVelocity: (row: number, col: number) => void;
  clearRow: (row: number) => void;
  clearColumn: (col: number) => void;
  randomizePattern: () => void;
  clearPattern: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  reset: () => void;
}

const MAX_HISTORY = 50;

export function usePatternEditor(
  initialPattern: Pattern | null,
): [PatternEditorState, PatternEditorActions] {
  const [pattern, setPattern] = useState<Pattern | null>(initialPattern);
  const [history, setHistory] = useState<Pattern[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const isDirtyRef = useRef(false);

  const addToHistory = useCallback(
    (newPattern: Pattern) => {
      setHistory((prev) => {
        const newHistory = prev.slice(0, historyIndex + 1);
        newHistory.push(JSON.parse(JSON.stringify(newPattern)));
        return newHistory.slice(-MAX_HISTORY);
      });
      setHistoryIndex((prev) => Math.min(prev + 1, MAX_HISTORY - 1));
      isDirtyRef.current = true;
    },
    [historyIndex],
  );

  const setCellVelocity = useCallback(
    (row: number, col: number, velocity: number) => {
      setPattern((prev) => {
        if (!prev) return null;
        const newPattern = JSON.parse(JSON.stringify(prev)) as Pattern;
        if (!newPattern.grid[row]) newPattern.grid[row] = [];
        newPattern.grid[row][col] = Math.max(0, Math.min(127, velocity));
        addToHistory(newPattern);
        return newPattern;
      });
    },
    [addToHistory],
  );

  const clearCell = useCallback(
    (row: number, col: number) => {
      setCellVelocity(row, col, 0);
    },
    [setCellVelocity],
  );

  const randomizeVelocity = useCallback(
    (row: number, col: number) => {
      setCellVelocity(row, col, Math.floor(Math.random() * 128));
    },
    [setCellVelocity],
  );

  const clearRow = useCallback(
    (row: number) => {
      setPattern((prev) => {
        if (!prev) return null;
        const newPattern = JSON.parse(JSON.stringify(prev)) as Pattern;
        if (newPattern.grid[row]) {
          newPattern.grid[row] = newPattern.grid[row].map(() => 0);
        }
        addToHistory(newPattern);
        return newPattern;
      });
    },
    [addToHistory],
  );

  const clearColumn = useCallback(
    (col: number) => {
      setPattern((prev) => {
        if (!prev) return null;
        const newPattern = JSON.parse(JSON.stringify(prev)) as Pattern;
        newPattern.grid.forEach((row) => {
          if (row[col] !== undefined) row[col] = 0;
        });
        addToHistory(newPattern);
        return newPattern;
      });
    },
    [addToHistory],
  );

  const randomizePattern = useCallback(() => {
    setPattern((prev) => {
      if (!prev) return null;
      const newPattern = JSON.parse(JSON.stringify(prev)) as Pattern;
      newPattern.grid.forEach((row) => {
        row.forEach((_, i) => {
          row[i] = Math.random() > 0.6 ? Math.floor(Math.random() * 128) : 0;
        });
      });
      addToHistory(newPattern);
      return newPattern;
    });
  }, [addToHistory]);

  const clearPattern = useCallback(() => {
    setPattern((prev) => {
      if (!prev) return null;
      const newPattern = JSON.parse(JSON.stringify(prev)) as Pattern;
      newPattern.grid.forEach((row) => row.fill(0));
      addToHistory(newPattern);
      return newPattern;
    });
  }, [addToHistory]);

  const undo = useCallback(() => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      setPattern(JSON.parse(JSON.stringify(history[newIndex])));
    }
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      setPattern(JSON.parse(JSON.stringify(history[newIndex])));
    }
  }, [history, historyIndex]);

  const reset = useCallback(() => {
    setPattern(initialPattern);
    setHistory([]);
    setHistoryIndex(-1);
    isDirtyRef.current = false;
  }, [initialPattern]);

  useEffect(() => {
    reset();
  }, [initialPattern, reset]);

  return [
    {
      pattern: pattern ||
        initialPattern || {
          style: "techno",
          tempo: 120,
          seed: 0,
          instruments: [],
          grid: [],
        },
      isDirty: isDirtyRef.current,
    },
    {
      setCellVelocity,
      clearCell,
      randomizeVelocity,
      clearRow,
      clearColumn,
      randomizePattern,
      clearPattern,
      undo,
      redo,
      canUndo: historyIndex > 0,
      canRedo: historyIndex < history.length - 1,
      reset,
    },
  ];
}
