import { useState, useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";
import type { Pattern } from "../types";

export interface PatternHistoryEntry {
  grid: number[][];
  instruments: string[];
  style: string;
  tempo: number;
  seed: number;
  template?: string;
  bass_synth?: string;
  timestamp: number;
}

export function usePatternHistory(maxSize: number = 5) {
  const [history, setHistory] = useLocalStorage<PatternHistoryEntry[]>(
    "pattern-history",
    [],
  );
  const [currentIndex, setCurrentIndex] = useState(-1);

  const addPattern = useCallback(
    (pattern: Pattern) => {
      setHistory((prev) => {
        const entry: PatternHistoryEntry = {
          grid: pattern.grid,
          instruments: pattern.instruments,
          style: pattern.style,
          tempo: pattern.tempo,
          seed: pattern.seed,
          template: pattern.template,
          bass_synth: pattern.bass_synth,
          timestamp: Date.now(),
        };

        // Remove any redo history if we're adding new pattern after undo
        const updated = [...prev.slice(0, currentIndex + 1), entry];

        // Keep only last maxSize
        if (updated.length > maxSize) {
          updated.shift();
        }

        setCurrentIndex(updated.length - 1);
        return updated;
      });
    },
    [currentIndex, maxSize, setHistory],
  );

  const undo = useCallback((): PatternHistoryEntry | null => {
    if (currentIndex <= 0) return null;
    const newIndex = currentIndex - 1;
    setCurrentIndex(newIndex);
    return history[newIndex] || null;
  }, [currentIndex, history]);

  const redo = useCallback((): PatternHistoryEntry | null => {
    if (currentIndex >= history.length - 1) return null;
    const newIndex = currentIndex + 1;
    setCurrentIndex(newIndex);
    return history[newIndex] || null;
  }, [currentIndex, history]);

  const clear = useCallback(() => {
    setHistory([]);
    setCurrentIndex(-1);
  }, [setHistory]);

  return {
    history,
    current: currentIndex >= 0 ? history[currentIndex] || null : null,
    addPattern,
    undo,
    redo,
    canUndo: currentIndex > 0,
    canRedo: currentIndex < history.length - 1,
    clear,
    historyCount: history.length,
    currentPosition: currentIndex + 1,
  };
}
