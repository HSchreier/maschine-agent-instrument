import { useState, useCallback } from "react";
import type { Pattern } from "../types";

export interface SavedPattern {
  id: string;
  name: string;
  pattern: Pattern;
  timestamp: number;
  tags: string[];
  expansionId?: string;
}

const STORAGE_KEY = "mai-saved-patterns";
const AUTO_SAVE_KEY = "mai-current-pattern";

export function useSaveLoad() {
  const [savedPatterns, setSavedPatterns] = useState<SavedPattern[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const savePattern = useCallback(
    (
      name: string,
      pattern: Pattern,
      tags: string[] = [],
      expansionId?: string,
    ) => {
      const id = `pattern-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      const saved: SavedPattern = {
        id,
        name,
        pattern: JSON.parse(JSON.stringify(pattern)),
        timestamp: Date.now(),
        tags,
        expansionId,
      };

      setSavedPatterns((prev) => {
        const updated = [saved, ...prev];
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });

      return id;
    },
    [],
  );

  const updatePattern = useCallback(
    (id: string, updates: Partial<SavedPattern>) => {
      setSavedPatterns((prev) => {
        const updated = prev.map((p) =>
          p.id === id ? { ...p, ...updates } : p,
        );
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        return updated;
      });
    },
    [],
  );

  const deletePattern = useCallback((id: string) => {
    setSavedPatterns((prev) => {
      const updated = prev.filter((p) => p.id !== id);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const getPattern = useCallback(
    (id: string) => {
      return savedPatterns.find((p) => p.id === id);
    },
    [savedPatterns],
  );

  const autoSave = useCallback((pattern: Pattern, name?: string) => {
    try {
      localStorage.setItem(
        AUTO_SAVE_KEY,
        JSON.stringify({
          pattern,
          name: name || "Auto-saved Pattern",
          timestamp: Date.now(),
        }),
      );
    } catch {
      // Silently fail if storage is full
    }
  }, []);

  const getAutoSaved = useCallback(() => {
    try {
      const stored = localStorage.getItem(AUTO_SAVE_KEY);
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  }, []);

  const exportAsJSON = useCallback(
    (id: string) => {
      const saved = getPattern(id);
      if (!saved) return null;

      const json = JSON.stringify(saved, null, 2);
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${saved.name.replace(/\s+/g, "-")}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    },
    [getPattern],
  );

  const importFromJSON = useCallback(
    (file: File): Promise<SavedPattern | null> => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const content = e.target?.result as string;
            const data = JSON.parse(content) as SavedPattern;
            savePattern(data.name, data.pattern, data.tags, data.expansionId);
            resolve(data);
          } catch {
            resolve(null);
          }
        };
        reader.readAsText(file);
      });
    },
    [savePattern],
  );

  const getRecent = useCallback(
    (count: number = 5) => {
      return savedPatterns.slice(0, count);
    },
    [savedPatterns],
  );

  return {
    savedPatterns,
    savePattern,
    updatePattern,
    deletePattern,
    getPattern,
    autoSave,
    getAutoSaved,
    exportAsJSON,
    importFromJSON,
    getRecent,
  };
}
