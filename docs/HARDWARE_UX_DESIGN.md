# Hardware Integration UX Design

**Version:** 1.0  
**Status:** Design Phase (ready for implementation)  
**Component:** Hardware Bridge (top-level UI for MIDI connection)

---

## Design Principles

1. **Transparency** - User always knows connection status at a glance
2. **Non-intrusive** - Doesn't block pattern generation workflow
3. **Progressive Disclosure** - Basic status visible, details available on click
4. **Fail-Safe** - Graceful degradation if device disconnects mid-use
5. **Familiar** - Uses patterns users know from DAWs (Pro Tools, Ableton, Logic)

---

## Visual Design System

### Status Indicators

```
DISCONNECTED (Gray)
┌─────────────────────────────────┐
│ ⭕ No Maschine Found              │
│ Waiting for device...            │
└─────────────────────────────────┘

SEARCHING (Yellow + Spinner)
┌─────────────────────────────────┐
│ ⟳ Searching for Maschine...      │
│ Please plug in your device       │
└─────────────────────────────────┘

CONNECTED (Green)
┌─────────────────────────────────┐
│ ✅ Maschine MIDI Out              │
│ Ready to send patterns           │
└─────────────────────────────────┘

ERROR (Red + Icon)
┌─────────────────────────────────┐
│ ❌ Connection Failed              │
│ Check USB cable & power          │
│ [Troubleshoot]                   │
└─────────────────────────────────┘
```

### Color Palette

| State | Color | Hex | Use |
|-------|-------|-----|-----|
| Disconnected | Gray | #9CA3AF | Default, waiting |
| Searching | Yellow | #FBBF24 | Active polling |
| Connected | Green | #22C55E | Ready, online |
| Error | Red | #EF4444 | Failed, needs action |
| Alert | Orange | #F97316 | Warning, attention |

---

## User Flows

### Flow 1: First Launch (No Device)

```
START: App launches
   ↓
[1s] "Searching for Maschine..."
   ↓
[5s] "No Maschine found"
   ↓
User plugs in Maschine
   ↓
[5s] Device detected
   ↓
AUTO-CONNECT: Status → "Connected to Maschine MIDI Out"
   ↓
Show "Send to Maschine" button on Generator
   ↓
END: Ready for use
```

### Flow 2: Device Already Connected

```
START: App launches with Maschine plugged in
   ↓
[0.5s] "Connected to Maschine MIDI Out"
   ↓
Show "Send to Maschine" button immediately
   ↓
User generates pattern
   ↓
User clicks "Send to Maschine"
   ↓
[1-2s] Sending... (progress bar)
   ↓
END: "✅ Pattern sent!" (toast notification)
```

### Flow 3: Device Disconnected Mid-Use

```
Connected state:
"✅ Maschine MIDI Out"
   ↓
User unplugs USB cable
   ↓
[5s] Detection interval fires
   ↓
State → "⭕ No Maschine Found"
   ↓
"Send to Maschine" button → DISABLED
   ↓
Toast: "⚠️ Maschine disconnected"
   ↓
User plugs back in
   ↓
AUTO-RECONNECT within 5 seconds
   ↓
END: Back to connected state
```

### Flow 4: Send Pattern (Success)

```
User views generated pattern
   ↓
"Send to Maschine" button [ACTIVE/ENABLED]
   ↓
User clicks button
   ↓
Modal: Confirm send
   "Pattern: Techno (seed 42)
    Tempo: 128 BPM
    Destination: Maschine MIDI Out"
   ↓
User clicks "Send"
   ↓
[1-2s] "Sending..."
      (Progress bar: 1/128 notes → 128/128 notes)
   ↓
✅ Toast: "Pattern sent successfully!"
   ↓
Maschine receives and loads pattern
   ↓
END: User can play in Maschine
```

### Flow 5: Send Pattern (Error - Device Disconnected)

```
User clicks "Send to Maschine"
   ↓
Backend tries to send
   ↓
Device responds: CONNECTION_LOST
   ↓
Backend returns error: "Device disconnected"
   ↓
❌ Toast: "Failed to send: Device disconnected"
   ↓
Show troubleshooting modal:
   "• Check USB cable
    • Restart Maschine
    • Restart app"
   ↓
"Try Again" button [ENABLED]
   ↓
END: User can retry
```

---

## Component: Hardware Status Bar

### Location
**Top of App** (above nav), persistent, sticky

### States & Wireframes

#### State: Disconnected
```
┌──────────────────────────────────────────┐
│ ⭕ No Maschine Found        [Device List ▼] │
└──────────────────────────────────────────┘
```

#### State: Searching
```
┌──────────────────────────────────────────┐
│ ⟳ Searching for Maschine...  [Cancel]     │
└──────────────────────────────────────────┘
```

#### State: Connected
```
┌──────────────────────────────────────────┐
│ ✅ Maschine MIDI Out              [Eject] │
└──────────────────────────────────────────┘
```

#### State: Error
```
┌──────────────────────────────────────────┐
│ ❌ Connection Failed      [Troubleshoot]  │
└──────────────────────────────────────────┘
```

---

## Component: Device Selector (Dropdown)

### Open State
```
┌────────────────────────────────────┐
│ ✅ Maschine MIDI Out      [Eject ×] │
├────────────────────────────────────┤
│ ○ Maschine MIDI Out                │
│ ○ Maschine+ MIDI In                │
│ ○ Virtual MIDI (testing)           │
├────────────────────────────────────┤
│ 🔄 Refresh Devices                 │
└────────────────────────────────────┘
```

### Single Device (Auto-Selected)
```
┌────────────────────────────────────┐
│ ✅ Maschine MIDI Out      [Eject ×] │
│    (Auto-detected)                 │
└────────────────────────────────────┘
```

---

## Component: Send Pattern Button

### Location
**MaschineGenerator component**, bottom right

### States

#### Disabled (No Device)
```
┌─────────────────────────┐
│ 🎛️ Send to Maschine     │  [GRAYED OUT]
│ (No device found)       │
└─────────────────────────┘
```

#### Enabled (Ready)
```
┌─────────────────────────┐
│ 🎛️ Send to Maschine     │  [BRIGHT GREEN]
│ Ready to send           │
└─────────────────────────┘
```

#### Loading (Sending)
```
┌─────────────────────────┐
│ ⟳ Sending...            │  [YELLOW]
│ 42/128 notes sent       │  [Progress bar]
└─────────────────────────┘
```

#### Success (Just Sent)
```
┌─────────────────────────┐
│ ✅ Sent!                │  [GREEN]
│ Pattern loaded          │  [Brief flash]
└─────────────────────────┘
```

---

## Toast Notifications

### Success
```
✅ Pattern sent successfully!
   Pattern "Techno (42)" loaded on Maschine

[Can be dismissed or auto-closes in 4s]
```

### Warning
```
⚠️ Maschine disconnected
   Please check USB connection

[Action button: Try Again]
```

### Error
```
❌ Failed to send pattern
   Device not responding. Try:
   • Check USB cable
   • Restart Maschine
   • Restart this app

[Action button: Troubleshoot]
```

---

## Troubleshooting Modal

### Triggered When
- Connection fails
- Send fails with device error
- User clicks [Troubleshoot] button

### Content

```
┌─────────────────────────────────────────┐
│  🔧 Hardware Troubleshooting             │
├─────────────────────────────────────────┤
│                                         │
│  ✓ Maschine is powered on              │
│  ✓ USB cable is connected              │
│  ✓ Maschine appears in System           │
│    Preferences → Sound                  │
│  ✗ No other app is using MIDI          │
│    (Close Ableton, Logic, etc)          │
│                                         │
│  Still having issues?                   │
│  [Open System Preferences]              │
│  [Restart Maschine]                     │
│  [Restart This App]                     │
│                                         │
│  [Close]  [Try Again]                  │
└─────────────────────────────────────────┘
```

---

## Responsive Behavior

### Desktop (1024px+)
- Status bar: Full width at top
- Device selector: Dropdown
- Send button: Prominent, bottom-right

### Tablet (768px - 1024px)
- Status bar: Stacked, slightly smaller text
- Device selector: Full-width select
- Send button: Full-width button

### Mobile (480px - 768px)
- Status bar: Collapsible (tap to expand)
- Device selector: Modal popup
- Send button: Full-width, prominent

---

## Accessibility (WCAG AA)

### Color Contrast
- ✅ All status indicators: 4.5:1 contrast ratio
- ✅ Text on colored backgrounds: 4.5:1 minimum
- ✅ No information conveyed by color alone (always has icon/text)

### Focus Management
- Tab order: Status bar → Device selector → Send button
- Focus indicators: Clear 2px outline
- Keyboard shortcuts: Alt+M for "Send to Maschine"

### Screen Readers
- Status announcements: "Device connected" (live region)
- Button labels: "Send pattern to Maschine MIDI Out"
- Error messages: Announced immediately

### Motion
- Spinner animation: Respects `prefers-reduced-motion`
- Toast animations: Optional, don't block interaction

---

## Implementation Priority

### Phase 4a: MVP
- [x] Status indicator (connected/disconnected/error)
- [x] Device dropdown
- [x] Send button (enabled/disabled)
- [x] Basic toasts (success/error)

### Phase 4b: Polish
- [ ] Troubleshooting modal
- [ ] Advanced animations (spinner, progress bar)
- [ ] Keyboard shortcuts
- [ ] A11y refinements

### Phase 4c: Future
- [ ] Device management UI (rename, default)
- [ ] MIDI monitor (see notes being sent)
- [ ] Latency meter
- [ ] Hardware presets/profiles

---

## Design Tokens (CSS Variables)

```css
/* Status colors */
--status-disconnected: #9CA3AF;
--status-searching: #FBBF24;
--status-connected: #22C55E;
--status-error: #EF4444;

/* Interactions */
--feedback-duration: 4s;
--poll-interval: 5000ms;
--send-timeout: 5000ms;

/* Sizing */
--status-bar-height: 48px;
--device-selector-width: 300px;
--send-button-width: 200px;

/* Motion (accessibility-aware) */
--motion-duration: 200ms;
@media (prefers-reduced-motion: reduce) {
  --motion-duration: 0ms;
}
```

---

## Design Handoff Checklist

- [ ] Status bar component
- [ ] Device selector dropdown
- [ ] Send button with states
- [ ] Toast notifications
- [ ] Troubleshooting modal
- [ ] Error boundary component
- [ ] Loading spinner
- [ ] Accessibility audit (WCAG AA)
- [ ] Responsive testing (mobile/tablet/desktop)
- [ ] Dark mode support
- [ ] Keyboard navigation testing
