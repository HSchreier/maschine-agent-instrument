# Developer Guide: Task #1 - Generator UI Controls
**Maschine Agent Instrument v0.2.0**

---

## Overview

This guide documents the implementation of Generator UI controls: dropdowns, Undo/Re-Roll buttons, and keyboard shortcuts.

**New Components:**
- `usePatternHistory` hook — Manages pattern history (5-level undo)
- `useKeyboardShortcuts` hook — Registers global keyboard shortcuts
- Template & Bass Synth dropdowns — Enhanced Generator controls

---

## Architecture

### State Management

```
App.tsx
├── currentPage (page navigation)
├── useKeyboardShortcuts() [NEW]
│   └── Cmd+G, Cmd+Z, Cmd+R listeners
│       └── Calls handlers in GeneratorPanel
│
GeneratorPanel.tsx
├── usePatternHistory() [NEW]
│   ├── history: PatternHistoryEntry[]
│   ├── addPattern(entry)
│   ├── undo()
│   ├── canUndo boolean
│   └── clear()
│
├── template (localStorage persisted)
├── bass_synth (localStorage persisted)
└── [existing: style, tempo, seed, pattern, mixer]
```

### Data Flow

```
User Input (dropdown/button/keyboard)
  ↓
GeneratorPanel event handler
  ↓
API call with new params (template, bass_synth)
  ↓
Backend generates pattern
  ↓
Store in usePatternHistory
  ↓
Render grid + mixer
```

---

## Implementation Guide

### 1. Create usePatternHistory Hook

**File:** `frontend/src/hooks/usePatternHistory.ts`

```typescript
import { useState, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';

export interface PatternHistoryEntry {
  grid: number[][];
  mixer: number[];
  template: string;
  bass_synth: string;
  seed: string;
  timestamp: number;
}

export function usePatternHistory(maxSize: number = 5) {
  const [history, setHistory] = useLocalStorage<PatternHistoryEntry[]>(
    'pattern-history',
    []
  );
  const [currentIndex, setCurrentIndex] = useState(-1);

  const addPattern = useCallback((entry: PatternHistoryEntry) => {
    setHistory((prev) => {
      // Add new pattern
      const updated = [...prev.slice(0, currentIndex + 1), entry];
      // Keep only last maxSize
      if (updated.length > maxSize) {
        updated.shift();
      }
      setCurrentIndex(updated.length - 1);
      return updated;
    });
  }, [currentIndex, maxSize, setHistory]);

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
```

**Key Points:**
- Store in localStorage (persist across sessions)
- Limit to 5 entries (memory efficiency)
- Track current index (not just array)
- Support both undo and redo

---

### 2. Create useKeyboardShortcuts Hook

**File:** `frontend/src/hooks/useKeyboardShortcuts.ts`

```typescript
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
      // Ignore if typing in input field
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLTextAreaElement
      ) {
        // Allow Cmd+G even in input (special case for generation)
        if (!(event.metaKey && event.key === 'g')) {
          return;
        }
      }

      // Build shortcut key
      const isMeta = event.metaKey; // Cmd on Mac, Ctrl on Windows
      const shortcut = isMeta ? `cmd+${event.key.toLowerCase()}` : null;

      if (shortcut && handlers[shortcut]) {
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
```

**Key Points:**
- Only listen when enabled (don't respond on other pages)
- Skip if typing in input (except Cmd+G)
- Cleanup listeners on unmount (prevent memory leaks)
- Use cmd+ for keyboard shortcuts (Cmd on Mac, Ctrl on Windows)

---

### 3. Add Dropdowns to GeneratorPanel

**File:** `frontend/src/components/GeneratorPanel.tsx` [MODIFY]

```typescript
import { useState, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { generatePattern } from '../services/api';

type Template = 'standard' | 'minimal' | 'hip-hop' | 'ambient' | 'experimental';
type BassSynth = 'electric' | 'acoustic' | 'synth' | 'wavetable';

const TEMPLATES: { value: Template; label: string }[] = [
  { value: 'standard', label: 'Standard' },
  { value: 'minimal', label: 'Minimal' },
  { value: 'hip-hop', label: 'Hip-Hop' },
  { value: 'ambient', label: 'Ambient' },
  { value: 'experimental', label: 'Experimental' },
];

const BASS_SYNTHS: { value: BassSynth; label: string }[] = [
  { value: 'electric', label: 'Electric' },
  { value: 'acoustic', label: 'Acoustic' },
  { value: 'synth', label: 'Synth' },
  { value: 'wavetable', label: 'Wavetable' },
];

export function GeneratorPanel() {
  const [style, setStyle] = useState('techno');
  const [tempo, setTempo] = useState(128);
  const [seed, setSeed] = useState('');
  const [template, setTemplate] = useLocalStorage<Template>('generator-template', 'standard');
  const [bassSynth, setBassSynth] = useLocalStorage<BassSynth>('generator-bass-synth', 'electric');
  const [loading, setLoading] = useState(false);

  const handleGenerate = useCallback(async () => {
    if (!seed.trim()) return;
    
    setLoading(true);
    try {
      const pattern = await generatePattern({
        style,
        tempo,
        seed,
        template,
        bass_synth: bassSynth,
      });
      // Update grid, mixer (existing logic)
    } finally {
      setLoading(false);
    }
  }, [style, tempo, seed, template, bassSynth]);

  return (
    <div className="generator-panel">
      {/* Existing: Style & Tempo */}
      <div className="control-group">
        <label>Style</label>
        <select value={style} onChange={(e) => setStyle(e.target.value)}>
          {/* options */}
        </select>
      </div>

      <div className="control-group">
        <label>Tempo</label>
        <select value={tempo} onChange={(e) => setTempo(Number(e.target.value))}>
          {/* options */}
        </select>
      </div>

      {/* NEW: Template Dropdown */}
      <div className="control-group">
        <label>Template</label>
        <select value={template} onChange={(e) => setTemplate(e.target.value as Template)}>
          {TEMPLATES.map((t) => (
            <option key={t.value} value={t.value}>{t.label}</option>
          ))}
        </select>
      </div>

      {/* NEW: Bass Synth Dropdown */}
      <div className="control-group">
        <label>Bass Synth</label>
        <select value={bassSynth} onChange={(e) => setBassSynth(e.target.value as BassSynth)}>
          {BASS_SYNTHS.map((b) => (
            <option key={b.value} value={b.value}>{b.label}</option>
          ))}
        </select>
      </div>

      {/* Existing: Seed */}
      <div className="control-group">
        <label>Seed</label>
        <input
          type="text"
          value={seed}
          onChange={(e) => setSeed(e.target.value)}
          placeholder="e.g., my-beat"
        />
      </div>

      {/* NEW: Buttons */}
      <div className="button-group">
        <button onClick={handleGenerate} disabled={!seed.trim() || loading}>
          {loading ? 'Generating...' : 'Generate (Cmd+G)'}
        </button>
        <button onClick={handleUndo} disabled={!canUndo}>
          Undo (Cmd+Z)
        </button>
        <button onClick={handleReRoll} disabled={!seed.trim() || loading}>
          Re-Roll (Cmd+R)
        </button>
      </div>
    </div>
  );
}
```

**Key Points:**
- Use useLocalStorage for persistent template/synth selection
- Pass template & bass_synth to API
- Buttons show keyboard shortcut hints
- Disabled states for invalid inputs

---

### 4. Integrate Keyboard Shortcuts in App.tsx

**File:** `frontend/src/App.tsx` [MODIFY]

```typescript
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';

export function App() {
  const [currentPage, setCurrentPage] = useLocalStorage<PageType>('current-page', 'generator');
  const generatorRef = useRef<{ handleGenerate: () => void; handleUndo: () => void; handleReRoll: () => void }>(null);

  useKeyboardShortcuts(
    {
      'cmd+g': () => {
        if (currentPage === 'generator') {
          generatorRef.current?.handleGenerate();
        }
      },
      'cmd+z': () => {
        if (currentPage === 'generator') {
          generatorRef.current?.handleUndo();
        }
      },
      'cmd+r': () => {
        if (currentPage === 'generator') {
          generatorRef.current?.handleReRoll();
        }
      },
    },
    currentPage === 'generator' // Only enable on Generator page
  );

  return (
    <ErrorBoundary>
      <MainLayout
        statusBar={<StatusBar />}
        leftPane={<GeneratorPanel ref={generatorRef} />}
        centerPane={/* ... */}
        rightPane={/* ... */}
      />
    </ErrorBoundary>
  );
}
```

---

### 5. Update API Spec

**File:** `docs/API_SPEC.md` [MODIFY]

```markdown
### POST /api/v1/patterns/generate

Generate a beat pattern with optional template and synth settings.

**Request:**
```json
{
  "style": "techno|house|tech_house|minimal|dnb",
  "tempo": 20-300,
  "seed": "string (optional)",
  "template": "standard|minimal|hip-hop|ambient|experimental (optional)",
  "bass_synth": "electric|acoustic|synth|wavetable (optional)"
}
```

**Response:** 200 OK
```json
{
  "grid": [[0,1,0,1,...]],  // 8x16 pattern
  "mixer": [50,50,50,...],   // 8 channel volumes
  "style": "techno",
  "tempo": 128,
  "seed": "my-beat",
  "template": "standard",
  "bass_synth": "electric"
}
```

**Errors:**
- 400 — Invalid style/tempo/template/bass_synth
- 500 — Generation failed
```

---

## Testing Strategy

### Unit Tests

**File:** `frontend/src/hooks/__tests__/usePatternHistory.test.ts`

```typescript
import { renderHook, act } from '@testing-library/react';
import { usePatternHistory } from '../usePatternHistory';

describe('usePatternHistory', () => {
  it('adds pattern to history', () => {
    const { result } = renderHook(() => usePatternHistory());
    const entry = { grid: [[0, 1]], mixer: [50], template: 'standard', bass_synth: 'electric', seed: 'test', timestamp: Date.now() };
    
    act(() => {
      result.current.addPattern(entry);
    });
    
    expect(result.current.history).toHaveLength(1);
    expect(result.current.current).toEqual(entry);
  });

  it('limits history to maxSize', () => {
    const { result } = renderHook(() => usePatternHistory(2));
    
    act(() => {
      result.current.addPattern({ ...mockEntry, timestamp: 1 });
      result.current.addPattern({ ...mockEntry, timestamp: 2 });
      result.current.addPattern({ ...mockEntry, timestamp: 3 });
    });
    
    expect(result.current.history).toHaveLength(2);
    expect(result.current.history[0].timestamp).toBe(2); // Oldest removed
  });

  it('undoes to previous pattern', () => {
    const { result } = renderHook(() => usePatternHistory());
    
    act(() => {
      result.current.addPattern({ ...mockEntry, timestamp: 1 });
      result.current.addPattern({ ...mockEntry, timestamp: 2 });
    });
    
    act(() => {
      const previous = result.current.undo();
      expect(previous?.timestamp).toBe(1);
    });
  });
});
```

**File:** `frontend/src/hooks/__tests__/useKeyboardShortcuts.test.ts`

```typescript
import { renderHook, act } from '@testing-library/react';
import { useKeyboardShortcuts } from '../useKeyboardShortcuts';

describe('useKeyboardShortcuts', () => {
  it('calls handler on Cmd+G', () => {
    const handler = vi.fn();
    renderHook(() => useKeyboardShortcuts({ 'cmd+g': handler }));
    
    act(() => {
      const event = new KeyboardEvent('keydown', {
        key: 'g',
        metaKey: true,
      });
      window.dispatchEvent(event);
    });
    
    expect(handler).toHaveBeenCalled();
  });

  it('ignores shortcuts when disabled', () => {
    const handler = vi.fn();
    renderHook(() => useKeyboardShortcuts({ 'cmd+g': handler }, false));
    
    act(() => {
      const event = new KeyboardEvent('keydown', {
        key: 'g',
        metaKey: true,
      });
      window.dispatchEvent(event);
    });
    
    expect(handler).not.toHaveBeenCalled();
  });

  it('cleans up listeners on unmount', () => {
    const removeEventListenerSpy = vi.spyOn(window, 'removeEventListener');
    const { unmount } = renderHook(() => useKeyboardShortcuts({ 'cmd+g': () => {} }));
    
    unmount();
    
    expect(removeEventListenerSpy).toHaveBeenCalledWith('keydown', expect.any(Function));
  });
});
```

### Integration Tests

**File:** `frontend/src/components/__tests__/GeneratorPanel.test.tsx`

```typescript
import { render, screen, fireEvent } from '@testing-library/react';
import { GeneratorPanel } from '../GeneratorPanel';

describe('GeneratorPanel', () => {
  it('renders template dropdown', () => {
    render(<GeneratorPanel />);
    expect(screen.getByDisplayValue('Standard')).toBeInTheDocument();
  });

  it('renders bass synth dropdown', () => {
    render(<GeneratorPanel />);
    expect(screen.getByDisplayValue('Electric')).toBeInTheDocument();
  });

  it('enables Undo button with history', async () => {
    render(<GeneratorPanel />);
    const undoButton = screen.getByRole('button', { name: /undo/i });
    expect(undoButton).toBeDisabled();
    
    // Generate pattern...
    // Then undo button should be enabled
  });

  it('calls generatePattern with template and bass_synth', async () => {
    const { generatePattern } = require('../services/api');
    vi.mock('../services/api');
    
    render(<GeneratorPanel />);
    
    // Set seed and generate...
    expect(generatePattern).toHaveBeenCalledWith(
      expect.objectContaining({
        template: expect.any(String),
        bass_synth: expect.any(String),
      })
    );
  });
});
```

### Manual Testing Checklist

```
[ ] Generate pattern with default template/synth
[ ] Change template → Generate → Pattern looks different
[ ] Change bass_synth → Generate → Mixer bass channel different
[ ] Generate pattern → Click Undo → Previous pattern restored
[ ] Undo multiple times (up to 5) → Each restoration correct
[ ] Re-Roll with same seed → Identical pattern generated
[ ] Cmd+G (in seed field) → Generates
[ ] Cmd+Z → Undoes
[ ] Cmd+R → Re-rolls
[ ] Tab between controls → Focus outline visible
[ ] Responsive at 375px, 768px, 1024px
[ ] No console errors
```

---

## Common Pitfalls & Solutions

### Pitfall 1: Memory Leaks in useKeyboardShortcuts
❌ **Wrong:** Listener never removed
```typescript
useEffect(() => {
  window.addEventListener('keydown', handleKeyDown);
  // No cleanup!
}, []);
```

✅ **Right:** Cleanup in return
```typescript
useEffect(() => {
  window.addEventListener('keydown', handleKeyDown);
  return () => {
    window.removeEventListener('keydown', handleKeyDown);
  };
}, []);
```

---

### Pitfall 2: Pattern History Lost on Page Refresh
❌ **Wrong:** State only in React
```typescript
const [history, setHistory] = useState([]);
```

✅ **Right:** Persist to localStorage
```typescript
const [history, setHistory] = useLocalStorage('pattern-history', []);
```

---

### Pitfall 3: Keyboard Shortcuts Interfere with Input
❌ **Wrong:** Cmd+G triggered even while typing seed
```typescript
const handleKeyDown = (event: KeyboardEvent) => {
  if (event.metaKey && event.key === 'g') {
    event.preventDefault();
    handleGenerate();
  }
};
```

✅ **Right:** Skip input fields (except Cmd+G)
```typescript
const handleKeyDown = (event: KeyboardEvent) => {
  if (event.target instanceof HTMLInputElement) {
    if (!(event.metaKey && event.key === 'g')) return;
  }
  // ...
};
```

---

## Troubleshooting

**Q: Undo button always disabled**  
A: Check `usePatternHistory` initialization — ensure history array isn't always empty.

**Q: Keyboard shortcuts not working**  
A: Verify `enabled` prop is true and `currentPage === 'generator'`.

**Q: Template changes not persisting**  
A: Confirm `useLocalStorage` is being used, not `useState`.

**Q: Pattern history bloats memory**  
A: Ensure `maxSize: 5` limit is enforced in `usePatternHistory`.

---

## Next Steps

After completing this task:
- Backend can optionally consume `template` & `bass_synth` params (Phase 1C)
- Settings panel can show/clear pattern history (Task #2)
- Keyboard shortcuts can be customizable (Future enhancement)

---

**Last Updated:** December 18, 2026  
**Status:** Ready for implementation ✅
