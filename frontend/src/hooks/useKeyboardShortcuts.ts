import { useEffect, useRef } from "react";

export interface KeyboardHandlers {
  // Editor
  "cmd+z"?: () => void;
  "cmd+shift+z"?: () => void;
  "ctrl+z"?: () => void;
  "ctrl+shift+z"?: () => void;
  delete?: () => void;
  r?: () => void;
  space?: () => void;
  // File operations
  "cmd+s"?: () => void;
  "cmd+o"?: () => void;
  "cmd+e"?: () => void;
  "ctrl+s"?: () => void;
  "ctrl+o"?: () => void;
  "ctrl+e"?: () => void;
  // Other
  "cmd+g"?: () => void;
  "cmd+r"?: () => void;
  escape?: () => void;
  [key: string]: (() => void) | undefined;
}

export const KEYBOARD_SHORTCUTS: Record<string, string> = {
  "cmd+z": "Undo",
  "cmd+shift+z": "Redo",
  space: "Play/Pause",
  delete: "Clear Pattern",
  r: "Randomize",
  "cmd+s": "Save Pattern",
  "cmd+o": "Load Pattern",
  "cmd+e": "Export",
  escape: "Cancel",
};

export function useKeyboardShortcuts(
  handlers: KeyboardHandlers,
  enabled: boolean = true,
) {
  const handlersRef = useRef(handlers);

  useEffect(() => {
    handlersRef.current = handlers;
  }, [handlers]);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const isInput =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement;

      // Undo: Cmd+Z or Ctrl+Z
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key === "z" &&
        !event.shiftKey
      ) {
        event.preventDefault();
        if (event.metaKey) handlersRef.current["cmd+z"]?.();
        else handlersRef.current["ctrl+z"]?.();
      }

      // Redo: Cmd+Shift+Z or Ctrl+Shift+Z
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key === "z" &&
        event.shiftKey
      ) {
        event.preventDefault();
        if (event.metaKey) handlersRef.current["cmd+shift+z"]?.();
        else handlersRef.current["ctrl+shift+z"]?.();
      }

      // Play/Pause: Space (not in input)
      if (event.code === "Space" && !isInput) {
        event.preventDefault();
        handlersRef.current["space"]?.();
      }

      // Clear: Delete
      if (event.key === "Delete" && !isInput) {
        event.preventDefault();
        handlersRef.current["delete"]?.();
      }

      // Randomize: R (not in input)
      if ((event.key === "r" || event.key === "R") && !isInput) {
        event.preventDefault();
        handlersRef.current["r"]?.();
      }

      // Save: Cmd+S or Ctrl+S
      if ((event.metaKey || event.ctrlKey) && event.key === "s") {
        event.preventDefault();
        if (event.metaKey) handlersRef.current["cmd+s"]?.();
        else handlersRef.current["ctrl+s"]?.();
      }

      // Load: Cmd+O or Ctrl+O
      if ((event.metaKey || event.ctrlKey) && event.key === "o") {
        event.preventDefault();
        if (event.metaKey) handlersRef.current["cmd+o"]?.();
        else handlersRef.current["ctrl+o"]?.();
      }

      // Export: Cmd+E or Ctrl+E
      if ((event.metaKey || event.ctrlKey) && event.key === "e") {
        event.preventDefault();
        if (event.metaKey) handlersRef.current["cmd+e"]?.();
        else handlersRef.current["ctrl+e"]?.();
      }

      // Escape
      if (event.key === "Escape") {
        handlersRef.current["escape"]?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [enabled]);
}
