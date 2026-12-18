import { useEffect } from 'react';

export interface KeyboardHandlers {
  'cmd+g'?: () => void;
  'cmd+z'?: () => void;
  'cmd+r'?: () => void;
  [key: string]: (() => void) | undefined;
}

export function useKeyboardShortcuts(
  handlers: KeyboardHandlers,
  enabled: boolean = true
) {
  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore if typing in input field, except for Cmd+G (special case for generation)
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        if (!(event.metaKey && event.key === 'g')) {
          return;
        }
      }

      // Check for Cmd on Mac
      const isMeta = event.metaKey;
      if (!isMeta) return;

      const key = event.key.toLowerCase();
      const shortcut = `cmd+${key}`;

      if (handlers[shortcut]) {
        event.preventDefault();
        handlers[shortcut]?.();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    // Cleanup: Remove listener on unmount
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handlers, enabled]);
}
