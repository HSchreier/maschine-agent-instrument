# Quick Reference: Task #1 Implementation
**Generator UI Controls, Keyboard Shortcuts & Pattern History**

---

## 🎯 At a Glance

**What:** Add dropdowns, Undo/Re-Roll buttons, keyboard shortcuts to Generator  
**Time:** 4-5 hours  
**Files:** 7 new/modified  
**Complexity:** Medium

---

## 📁 Files to Create/Modify

### Create (NEW)
```
frontend/src/hooks/usePatternHistory.ts       - Pattern history state (5-level undo)
frontend/src/hooks/useKeyboardShortcuts.ts    - Global keyboard listener
frontend/src/hooks/__tests__/usePatternHistory.test.ts
frontend/src/hooks/__tests__/useKeyboardShortcuts.test.ts
frontend/src/components/__tests__/GeneratorPanel.test.tsx
```

### Modify (EXISTING)
```
frontend/src/components/GeneratorPanel.tsx    - Add dropdowns + buttons
frontend/src/App.tsx                          - Integrate keyboard shortcuts
frontend/src/types/index.ts                   - Add Template, BassSynth types
docs/API_SPEC.md                              - Document new params
```

---

## 🔄 Data Flow

```
User Input (dropdown/button/keyboard)
  ↓
GeneratorPanel event handler
  ↓
generatePattern(style, tempo, seed, template, bass_synth)  [API call]
  ↓
usePatternHistory.addPattern(result)
  ↓
Render grid + mixer
```

---

## 📦 New Hooks

### usePatternHistory

```typescript
const { history, current, addPattern, undo, canUndo, clear } = usePatternHistory(5);

// Add pattern after generation
addPattern({
  grid: [[0,1,0,1,...]],
  mixer: [50,50,...],
  template: "standard",
  bass_synth: "electric",
  seed: "my-beat",
  timestamp: Date.now()
});

// Undo to previous
if (canUndo) {
  const previous = undo();  // Returns PatternHistoryEntry | null
}

// Clear all history
clear();
```

**Persists to:** `localStorage['pattern-history']`

---

### useKeyboardShortcuts

```typescript
useKeyboardShortcuts(
  {
    'cmd+g': () => handleGenerate(),
    'cmd+z': () => handleUndo(),
    'cmd+r': () => handleReRoll(),
  },
  currentPage === 'generator'  // Only enable on Generator page
);
```

**Features:**
- Skips input fields (except Cmd+G in seed field)
- Cleans up listeners on unmount
- Only listens when `enabled: true`

---

## 🎛️ UI Components

### GeneratorPanel Updates

```typescript
<select value={template} onChange={(e) => setTemplate(e.target.value as Template)}>
  <option value="standard">Standard</option>
  <option value="minimal">Minimal</option>
  <option value="hip-hop">Hip-Hop</option>
  <option value="ambient">Ambient</option>
  <option value="experimental">Experimental</option>
</select>

<select value={bassSynth} onChange={(e) => setBassSynth(e.target.value as BassSynth)}>
  <option value="electric">Electric</option>
  <option value="acoustic">Acoustic</option>
  <option value="synth">Synth</option>
  <option value="wavetable">Wavetable</option>
</select>

<button onClick={handleGenerate} disabled={!seed.trim()}>
  Generate (Cmd+G)
</button>

<button onClick={handleUndo} disabled={!canUndo}>
  Undo (Cmd+Z)
</button>

<button onClick={handleReRoll} disabled={!seed.trim()}>
  Re-Roll (Cmd+R)
</button>
```

---

## ⌨️ Keyboard Shortcuts

| Shortcut | Action | Only On |
|----------|--------|---------|
| **Cmd+G** | Generate pattern | Generator page |
| **Cmd+Z** | Undo | Generator page |
| **Cmd+R** | Re-Roll | Generator page |

**Windows:** Use `Ctrl` instead of `Cmd`

---

## 🧪 Testing Checklist

### Unit Tests
- [ ] usePatternHistory: add, undo, limit to 5 items, localStorage persistence
- [ ] useKeyboardShortcuts: listener attached/removed, callbacks triggered, no memory leaks

### Integration Tests
- [ ] GeneratorPanel: dropdowns render and update
- [ ] Undo button: disabled/enabled based on history
- [ ] API calls: template & bass_synth params passed correctly

### Manual Tests
- [ ] Generate pattern → Undo → Grid/mixer restored
- [ ] Undo 5 times → history empties
- [ ] Re-Roll with same seed → identical pattern
- [ ] Cmd+G, Cmd+Z, Cmd+R → all work
- [ ] Shortcuts don't interfere with seed input
- [ ] Templates produce visibly different patterns
- [ ] Responsive at 375px, 768px, 1024px

---

## 📋 Code Review Checklist

Before merging:
- [ ] No prop drilling (use Context if needed)
- [ ] Hooks have no memory leaks (cleanup in return)
- [ ] Dropdowns follow existing UI patterns
- [ ] All new state localStorage-persisted
- [ ] No hardcoded values (use constants)
- [ ] TypeScript strict: 0 errors
- [ ] Tests passing (unit + integration)
- [ ] Manual testing complete
- [ ] Git commit message conventional format

---

## 🐛 Common Issues & Fixes

| Issue | Cause | Fix |
|-------|-------|-----|
| Undo always disabled | No history added | Generate pattern first |
| Shortcuts not working | Not on Generator page or not focused | Click app window, navigate to Generator |
| Pattern history lost on refresh | Not using useLocalStorage | Switch from useState to useLocalStorage |
| Memory leak warnings | Event listener not removed | Add cleanup return in useEffect |

---

## 📚 Documentation

**For Users:**
- [USER_GUIDE_GENERATOR.md](USER_GUIDE_GENERATOR.md) — How to use the new features

**For Developers:**
- [DEVELOPER_GUIDE_TASK1.md](DEVELOPER_GUIDE_TASK1.md) — Implementation details, code examples, troubleshooting

**For API:**
- [API_SPEC_TASK1_UPDATE.md](API_SPEC_TASK1_UPDATE.md) — New request/response parameters

---

## 🚀 Execution Order

1. **Subtask 1.1** (1h) → Template dropdown
2. **Subtask 1.2** (1h) → Bass Synth dropdown
3. **Subtask 1.3** (1.5h) → usePatternHistory hook + Undo button
4. **Subtask 1.4** (0.5h) → Re-Roll button
5. **Subtask 1.5** (0.5h) → Keyboard shortcuts

**Estimated total:** 4-5 hours

---

## ✅ Success Criteria

After Task #1:
- ✅ Template dropdown works (5 options)
- ✅ Bass Synth dropdown works (4 options)
- ✅ Undo button restores previous pattern (5 levels)
- ✅ Re-Roll button regenerates same pattern
- ✅ Keyboard shortcuts: Cmd+G, Cmd+Z, Cmd+R all work
- ✅ All state persists to localStorage
- ✅ No console errors
- ✅ Tests passing
- ✅ Responsive at all breakpoints

---

## 📞 Need Help?

See [DEVELOPER_GUIDE_TASK1.md](DEVELOPER_GUIDE_TASK1.md) for:
- Full code examples
- Testing strategy
- Troubleshooting
- Architecture diagrams

---

**Last Updated:** December 18, 2026  
**Status:** Ready to implement ✅
