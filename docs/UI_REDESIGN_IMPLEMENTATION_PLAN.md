# UI Redesign Implementation Plan

**Version:** 1.0  
**Status:** Ready for Implementation  
**Scope:** Major UI refactor to integrate Maschine+ MCP features while maintaining Desktop MIDI support  
**Effort:** 3-4 weeks (Phase 4 continuation)  
**Timeline:** January 2027

---

## Overview

This plan restructures the MAI frontend from the current component hierarchy into a **three-pane layout** that surfaces:
- **Left:** Pattern generation controls
- **Center:** Live 8×16 grid visualization (real-time feedback)
- **Right:** Mixer control (Maschine+ MCP only)
- **Top:** Persistent device status bar

The redesign bridges Desktop MIDI users to Maschine+ 2.4 capabilities without leaving anyone behind.

---

## Phase 1: Architecture & File Structure

### New Directory Layout

```
frontend/src/
├── components/
│   ├── Layout/
│   │   ├── MainLayout.tsx          [NEW] - Three-pane container
│   │   ├── MainLayout.module.css   [NEW]
│   │   └── MainLayout.types.ts     [NEW] - Props interface
│   │
│   ├── StatusBar/
│   │   ├── StatusBar.tsx           [NEW] - Device status + send button
│   │   ├── StatusBar.module.css    [NEW]
│   │   └── DeviceIndicator.tsx     [NEW] - Status badge logic
│   │
│   ├── LeftPane/
│   │   ├── GeneratorPanel.tsx      [REFACTOR] - Extract from MaschineGenerator
│   │   ├── GeneratorPanel.module.css [NEW]
│   │   ├── StyleSelector.tsx       [NEW]
│   │   ├── TempoSelector.tsx       [NEW]
│   │   ├── SeedInput.tsx           [NEW]
│   │   └── GenerateButton.tsx      [NEW]
│   │
│   ├── CenterPane/
│   │   ├── PatternGrid.tsx         [NEW] - 8x16 visualization
│   │   ├── PatternGrid.module.css  [NEW]
│   │   ├── GridCell.tsx            [NEW] - Individual cell with velocity
│   │   ├── PatternInfo.tsx         [NEW] - Pattern metadata
│   │   └── PatternPlayhead.tsx     [NEW] - Optional animation
│   │
│   ├── RightPane/
│   │   ├── MixerPanel.tsx          [NEW] - MCP-only mixer
│   │   ├── MixerPanel.module.css   [NEW]
│   │   ├── Channel.tsx             [NEW] - Single mixer channel
│   │   ├── ChannelFader.tsx        [NEW] - Volume slider
│   │   ├── DeviceStatus.tsx        [NEW] - WiFi, OS version, etc
│   │   └── MixerEmptyState.tsx     [NEW] - Fallback when no Plus
│   │
│   ├── common/              [EXISTING]
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Select.tsx
│   │   └── Toast.tsx
│   │
│   ├── MaschineGenerator.tsx        [DEPRECATE] - Replace with MainLayout
│   └── ...existing components
│
├── hooks/
│   ├── useHardwarePolling.ts        [EXISTING]
│   ├── usePatternGeneration.ts      [EXISTING]
│   ├── useMixerControl.ts           [NEW] - MCP mixer state
│   ├── usePatternVisualization.ts   [NEW] - Grid animation/playhead
│   └── useResponsiveLayout.ts       [NEW] - Pane visibility logic
│
├── types/
│   ├── index.ts                    [UPDATE] - Add layout types
│   ├── layout.ts                   [NEW]
│   ├── mixer.ts                    [NEW]
│   └── visualization.ts            [NEW]
│
├── styles/
│   ├── design-tokens.css           [UPDATE] - New tokens for redesign
│   ├── layout.css                  [NEW] - Three-pane grid system
│   ├── typography.css              [NEW] - Courier Prime, Inter, JetBrains
│   └── theme.css                   [UPDATE] - Dark/light tokens
│
└── App.tsx                         [UPDATE] - Route to MainLayout
```

---

## Phase 2: Component Specification

### StatusBar Component

**Purpose:** Persistent top bar showing device connection + send button

**Props:**
```typescript
interface StatusBarProps {
  deviceStatus: HardwareStatus;        // 'connected' | 'searching' | 'disconnected' | 'error'
  deviceName: string;                  // "Maschine MIDI Out" | "Maschine+ (MCP)" | etc
  isMCP: boolean;                      // true if Maschine+ MCP available
  onSend: () => void;                  // Send button handler
  isSending: boolean;                  // Loading state
}
```

**Features:**
- Device icon (● connected, ⟳ searching, ○ disconnected, ❌ error)
- Device name + connection type (MIDI vs MCP)
- Send button (enabled only if device connected)
- Color-coded status (red/yellow/green per device state)

**Styling:**
- Fixed to top, sticky z-index
- Spans full width
- 48px height

---

### MainLayout Component

**Purpose:** Three-pane container managing responsive breakpoints

**Props:**
```typescript
interface MainLayoutProps {
  pattern: Pattern | null;
  onPatternGenerated: (pattern: Pattern) => void;
  onSendPattern: (pattern: Pattern) => void;
  deviceStatus: HardwareStatus;
  isMCP: boolean;
}
```

**Responsive Behavior:**
- **Desktop (1400px+):** 3 panes visible (280px + flex + 300px)
- **Tablet (1024px):** Right pane hidden, center expands
- **Mobile (768px):** Stacked, one pane at a time (tabs?)

**Styling:**
- CSS Grid: `grid-template-columns: 280px 1fr 300px`
- Gap between panes: 16px
- Each pane: `overflow-y: auto; overflow-x: hidden`

---

### PatternGrid Component

**Purpose:** Live 8×16 grid visualization with real velocity data

**Props:**
```typescript
interface PatternGridProps {
  pattern: Pattern | null;
  isPlaying: boolean;                  // Optional animation
  currentStep: number;                 // Optional playhead
  onCellClick?: (row: number, col: number) => void;  // Optional edit
}
```

**Features:**
- 8 rows (instruments) × 16 columns (steps)
- Display instrument names (Kick, Snare, HH Closed, etc.)
- Color-coded cells:
  - Gray: velocity 0 (empty)
  - Red gradient: velocity 1-127 (darker = louder)
- Hover shows exact velocity value
- Optional playhead animation during playback

**Grid Layout:**
```
Instrument Labels (left side)
[K] [S] [HC] [HO] [T1] [T2] [P1] [P2]
 ↓   ↓    ↓    ↓    ↓    ↓    ↓    ↓
[64] [0] [0] [0] [72] [0] [0] [0] ... (16 steps)
[0] [0] [75] [0] [0] [0] [73] [0] ...
...
```

---

### MixerPanel Component

**Purpose:** MCP-only 8-channel mixer with live faders

**Props:**
```typescript
interface MixerPanelProps {
  isMCP: boolean;
  channelLevels: number[];            // [0-127] for each channel
  onLevelChange: (channel: number, level: number) => void;
  isConnected: boolean;
}
```

**Features:**
- 8 vertical faders (one per channel)
- Channel names: 01 Kick, 02 Snare, etc.
- Current volume displayed below each fader
- Pan and mute controls (future, Phase 2b)
- "MCP" badge in header (blue, Maschine+ 2.4 indicator)
- Empty state if no Plus available

**Channel Component:**
```
[01 Kick]
[  |||||  ] ← Fader
[Volume: 100]
```

---

## Phase 3: Integration Points

### Existing Code to Refactor

1. **MaschineGenerator.tsx**
   - Extract generator controls → LeftPane/GeneratorPanel
   - Extract pattern display → CenterPane/PatternGrid
   - Keep pattern generation logic in hook

2. **HardwareBridge.tsx**
   - Move to StatusBar component
   - Keep device polling logic in hook
   - Integrate with new send button

3. **useHardwarePolling.ts**
   - No changes needed
   - Feed results to StatusBar

4. **useMIDISender.ts** (new)
   - Replace SendPatternButton logic
   - Auto-detect MIDI vs MCP
   - Return send status to StatusBar

---

### API Integration

**Existing endpoints (no changes):**
- `GET /api/v1/hardware/devices` — Device list
- `POST /api/v1/hardware/send` — MIDI send

**New endpoints (Phase 2, MCP):**
- `POST /api/v1/mcp/connect` — Connect to Plus
- `POST /api/v1/mcp/mixer/set` — Set channel volume
- `GET /api/v1/mcp/status` — Device info (OS version, WiFi)

---

## Phase 4: Implementation Order

### Week 1: Foundation

- [ ] Create MainLayout component structure
- [ ] Create StatusBar with device indicators
- [ ] Update design-tokens.css with new colors/fonts
- [ ] Create layout.css (three-pane grid)
- [ ] Create typography.css (Courier Prime, Inter, JetBrains Mono)

**Testing:**
- Verify layout renders correctly
- Test responsive breakpoints
- Check both light and dark themes

### Week 2: Left & Center Panes

- [ ] Extract GeneratorPanel from MaschineGenerator
- [ ] Create PatternGrid component
  - Render 8×16 cells
  - Apply velocity-based colors
  - Add hover tooltips
- [ ] Create PatternInfo section
- [ ] Wire up pattern generation to new layout

**Testing:**
- Generate patterns, see grid update
- Test all 5 styles
- Verify velocity range (0-127)
- Check grid responsiveness

### Week 3: Right Pane & Polish

- [ ] Create MixerPanel (mockup)
- [ ] Create Channel + ChannelFader components
- [ ] Create DeviceStatus info section
- [ ] Add MCP detection (shows/hides mixer)
- [ ] Wire useMixerControl hook (Phase 2 prep)
- [ ] Add responsive tab switcher for mobile

**Testing:**
- Mixer shows only when Plus detected
- Faders respond to changes (local state)
- Mobile tabs work correctly
- All three panes render without scrolling

### Week 4: Integration & Testing

- [ ] Remove old MaschineGenerator component
- [ ] Update App.tsx routing
- [ ] Update Toast integration
- [ ] E2E testing (all flows)
- [ ] Accessibility audit (WCAG AA)
- [ ] Performance profiling

**Testing:**
- Full user flow: generate → grid → send
- Error scenarios (device disconnect, timeout)
- All breakpoints (mobile/tablet/desktop)
- Both themes (light/dark)
- Keyboard navigation
- Screen reader support

---

## Phase 5: State Management

### Component State Tree

```
App
├── patternState
│   ├── current: Pattern | null
│   ├── isLoading: boolean
│   ├── error: string | null
│   └── seed: string
│
├── hardwareState (useHardwarePolling)
│   ├── status: HardwareStatus
│   ├── selectedDevice: MIDIDevice | null
│   ├── isMCP: boolean
│   └── devices: MIDIDevice[]
│
├── mixerState (useMixerControl) [Phase 2]
│   ├── levels: number[]
│   ├── isConnected: boolean
│   └── error: string | null
│
└── layoutState (useResponsiveLayout)
    ├── screenSize: 'mobile' | 'tablet' | 'desktop'
    └── activePaneMobile: 'left' | 'center' | 'right'
```

### Data Flow

```
StatusBar ← hardwareState + onSend
MixerPanel ← mixerState + onLevelChange
PatternGrid ← patternState + isPlaying
GeneratorPanel → onPatternGenerated → patternState
```

---

## Testing Strategy

### Unit Tests

- **GeneratorPanel:** Control selections, seed input validation
- **PatternGrid:** Cell rendering, velocity color mapping
- **MixerPanel:** Fader value updates, channel labeling
- **StatusBar:** Device status display, send button state

### Integration Tests

- **Pattern → Grid:** Generate pattern, verify grid displays correctly
- **Grid → Send:** Send button disabled until device connected
- **Device Polling:** Reconnect scenario, error recovery
- **Responsive:** Layout switches between breakpoints

### E2E Tests

- Generate pattern (all 5 styles)
- Send to Maschine Desktop (MIDI)
- Detect Maschine+ (when available)
- Control mixer (Phase 2)
- Mobile tab navigation

### Accessibility (WCAG AA)

- Color contrast (4.5:1 minimum)
- Keyboard navigation (Tab through all controls)
- Focus indicators (visible on all interactive elements)
- Screen reader labels (aria-label on all inputs)
- Semantic HTML (button, input, select, etc.)

---

## Dependencies & Fonts

### Google Fonts to Add

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Courier+Prime:ital@0;1&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;600&display=swap">
```

### New npm Packages

None required. Using existing:
- React 19 (already installed)
- TypeScript (already installed)
- CSS modules (already in use)

---

## Migration Path (No Breaking Changes)

1. **Week 1-2:** New MainLayout exists alongside MaschineGenerator
2. **Week 3:** Point App.tsx to MainLayout (MaschineGenerator unused)
3. **Week 4:** Remove MaschineGenerator.tsx after verification
4. **Fallback:** If issues found, switch back to old layout (single line change)

---

## Success Criteria

### Functional
- [ ] Pattern generates and displays in grid (all 5 styles)
- [ ] Send button works (MIDI to Desktop)
- [ ] Hardware polling detects device changes
- [ ] Mixer appears only when Maschine+ detected
- [ ] All responsive breakpoints work

### Quality
- [ ] 15+ new component unit tests (90%+ coverage)
- [ ] E2E tests pass on 3 breakpoints
- [ ] WCAG AA accessibility audit passes
- [ ] Performance: grid render < 50ms, pane switch < 100ms
- [ ] No console errors or warnings

### Design
- [ ] Matches Maschine design language (monospace labels, red accent)
- [ ] Dark and light themes both readable
- [ ] Three-pane layout feels natural for the workflow
- [ ] Mobile experience not compromised

---

## Risk Mitigation

| Risk | Likelihood | Mitigation |
|------|------------|-----------|
| Grid performance (256 cells) | Low | Use React.memo on GridCell, debounce velocity updates |
| Responsive breakpoint logic | Medium | Test on real devices, use CSS Grid not Flexbox |
| Theme token conflicts | Low | Audit all colors through CSS vars, test both themes |
| WCAG AA non-compliance | Low | Use semantic HTML, test with screen reader |
| Integration bugs with existing code | Medium | Keep MaschineGenerator alive during transition |

---

## Timeline Summary

| Phase | Duration | Deliverable |
|-------|----------|-------------|
| 1: Foundation | Week 1 | Layout structure, typography, colors |
| 2: Left & Center | Week 2 | Generator + Grid, pattern visualization |
| 3: Right Pane | Week 3 | Mixer (mockup), MCP detection |
| 4: Integration | Week 4 | Full wiring, tests, accessibility |
| **Total** | **4 weeks** | **Production-ready UI redesign** |

---

## Approval Checklist

Before starting implementation:

- [ ] Design plan reviewed and approved
- [ ] Component structure agreed
- [ ] Responsive breakpoints confirmed
- [ ] Test coverage expectations clear
- [ ] Timeline realistic given team capacity
- [ ] Git branch strategy defined
- [ ] Code review process established

**Next Step:** Begin Phase 1 (Foundation week)
