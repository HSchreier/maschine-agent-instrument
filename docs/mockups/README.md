# UI Mockups & Prototypes

This folder contains interactive HTML mockups and design prototypes for Maschine Agent Instrument UI features.

## Files

### `hardware-integration-ux.html`
**Hardware/MIDI Connection Feature UI**

Interactive prototype showing:
- Status bar states (disconnected, searching, connected, error)
- Send pattern button states (disabled, enabled, loading, success)
- Device selector dropdown
- Toast notification states (success, error, warning)
- User flow diagrams (5 flows)
- Color palette & status indicators
- Implementation checklist

**How to view:**
```bash
# Open in your default browser
open docs/mockups/hardware-integration-ux.html

# Or serve via local HTTP server
python3 -m http.server 8000
# Then navigate to http://localhost:8000/docs/mockups/hardware-integration-ux.html
```

**Dark theme** · Responsive design · WCAG AA color contrast · Accessibility-first

---

## Design System Reference

All mockups use the MAI design system:
- **Primary Color:** Maschine Red (#EC3013)
- **Status Colors:**
  - Connected: #22C55E (green)
  - Searching: #FBBF24 (yellow)
  - Error: #EF4444 (red)
  - Disconnected: #9CA3AF (gray)
- **Background:** Dark theme (#0a0a0a)
- **Font:** System fonts (-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif)

See [../HARDWARE_UX_DESIGN.md](../HARDWARE_UX_DESIGN.md) for the complete design specification.

---

## Implementation Status

- [x] Design specification complete (HARDWARE_UX_DESIGN.md)
- [x] Interactive mockups created
- [ ] React components implementation (Phase 4b)
- [ ] Backend MIDI integration (Phase 4a)
- [ ] Testing & polish (Phase 4c)
