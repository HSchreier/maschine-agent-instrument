# Phase 4 Refactoring & Implementation Checklist

**Scope:** Clean up wrong assumptions, implement realistic Maschine integration  
**Timeline:** 4 weeks  
**Status:** Ready to execute

---

## 🗑️ PHASE 1: CLEANUP (Day 1-2)

Delete/disable code based on impossible MIDI features.

### Backend Files to Delete

- [ ] **`backend/app/services/midi_library_controller.py`**
  - **Reason:** Bank select for expansion loading not supported by Maschine
  - **Status:** DELETE (not refactorable)
  - **Dependents:** None (never integrated)

- [ ] **`backend/app/services/expansion_manager.py`** (or heavily simplify)
  - **Reason:** File discovery is OK, but expansion loading impossible
  - **Status:** DELETE or SIMPLIFY to file listing only (UI reference)
  - **Decision:** Delete for now, can readd for UI reference later if needed

### Backend Files to Rename/Reorganize

- [ ] **Rename `midi_manager.py` → `midi_device_manager.py`**
  - **File:** `backend/app/services/midi_manager.py`
  - **Why:** Clarify it only manages device enumeration, not library control
  - **Changes:**
    - Remove any comments about bank select
    - Keep: Device detection, MIDI device list
    - Keep: Basic pattern sending
  - **Status:** RENAME

- [ ] **Extract pattern sending to new file: `midi_pattern_sender.py`**
  - **Source:** Extract `send_pattern()` method from midi_device_manager
  - **New File:** `backend/app/services/midi_pattern_sender.py`
  - **Responsibility:** Handle multi-channel MIDI note routing
  - **Status:** CREATE

### API Routes to Update

- [ ] **`backend/app/api/v1/hardware.py`**
  - **Remove endpoints:**
    ```python
    DELETE: POST /api/v1/hardware/expansions/scan
    DELETE: POST /api/v1/hardware/expansions/{id}/select
    DELETE: GET  /api/v1/hardware/expansions/{id}
    ```
  - **Keep endpoints:**
    ```python
    KEEP: GET  /api/v1/hardware/devices
    KEEP: POST /api/v1/hardware/send
    KEEP: GET  /api/v1/hardware/status
    ```
  - **Status:** UPDATE

### Frontend Components to Update

- [ ] **Remove Expansion Selector UI**
  - **File:** `frontend/src/components/MaschineGenerator.tsx`
  - **Remove:** Expansion dropdown/selector component
  - **Add:** Help text: "⚠️ Select expansion in Maschine first"
  - **Status:** MODIFY

- [ ] **Update SendPatternButton**
  - **File:** `frontend/src/components/SendPatternButton.tsx`
  - **Change:** Rename button from "Send with Expansion" → "Send to Maschine"
  - **Add:** Tooltip explaining expansion must be manually selected
  - **Status:** MODIFY

### Documentation to Update Immediately

- [ ] **Update `docs/ARCHITECTURE.md`**
  - **Add section:** "Known Limitations"
  - **Add:** Explanation that expansion loading is not automated
  - **Link:** To PHASE_4_REVISED_APPROACH.md
  - **Status:** UPDATE

- [ ] **Update `README.md`**
  - **Add:** "Important: Expansion Selection"
  - **Add:** "What This App Can/Cannot Do"
  - **Status:** UPDATE

---

## 🔧 PHASE 2: FOUNDATION (Days 3-5)

Build core backend services for detection and pattern sending.

### Backend Service: Hardware Monitor

- [ ] **Create `backend/app/services/hardware_monitor.py`**
  ```python
  class HardwareMonitor:
      def __init__(self):
          self.devices = {}
          self.polling_interval = 5.0  # seconds
          self.last_poll = 0
      
      def poll_devices(self) -> List[MIDIDevice]:
          """Poll for Maschine MIDI devices"""
          # Uses midi_device_manager under the hood
      
      def is_maschine_connected(self) -> bool:
          """Quick check for Maschine presence"""
      
      def get_connection_status(self) -> Dict:
          """Return {connected: bool, device_name: str, last_seen: timestamp}"""
  ```
  - **Dependencies:** midi_device_manager
  - **Status:** CREATE

### Backend Service: Pattern Export

- [ ] **Create `backend/app/services/pattern_exporter.py`**
  ```python
  class PatternExporter:
      @staticmethod
      def to_json(pattern: Pattern) -> str:
          """Export pattern as JSON"""
      
      @staticmethod
      def to_midi_file(pattern: Pattern) -> bytes:
          """Export pattern as .mid file"""
      
      @staticmethod
      def to_text(pattern: Pattern) -> str:
          """Export pattern as human-readable text"""
  ```
  - **Dependencies:** mido (MIDI library)
  - **Status:** CREATE
  - **Note:** May need to add `mido` to `requirements.txt`

### Backend Refactoring: MIDI Pattern Sender

- [ ] **Create `backend/app/services/midi_pattern_sender.py`**
  ```python
  class MIDIPatternSender:
      def __init__(self, midi_device_manager):
          self.device_manager = midi_device_manager
      
      def send_pattern_multichannel(self, device_id: int, pattern: Pattern) -> Dict:
          """
          Send pattern to Maschine using multi-channel routing:
          - Instrument 0 → MIDI Channel 1 (kick)
          - Instrument 1 → MIDI Channel 2 (snare)
          - Instrument 2 → MIDI Channel 3 (hihat)
          - ... up to 8 channels
          """
      
      def calculate_note_timing(self, pattern: Pattern, tempo: int) -> List[MIDIMessage]:
          """Generate properly timed MIDI note events"""
  ```
  - **Dependencies:** midi_device_manager, MidiSequencer timing logic
  - **Status:** CREATE

### API Routes: New Pattern Export Endpoints

- [ ] **Add to `backend/app/api/v1/patterns.py`** (or create new file)
  ```python
  @router.post("/patterns/export")
  def export_pattern(request: ExportPatternRequest) -> FileResponse:
      """
      Export pattern in requested format
      Request: {pattern: {...}, format: "json" | "midi" | "text"}
      Response: File data or JSON download link
      """
  
  @router.post("/patterns/export/json")
  def export_json(request: PatternRequest) -> Dict:
      """Export pattern as JSON"""
  
  @router.post("/patterns/export/midi")
  def export_midi(request: PatternRequest) -> FileResponse:
      """Export pattern as .mid file"""
  ```
  - **Status:** CREATE

### API Route: Hardware Status Endpoint

- [ ] **Add to `backend/app/api/v1/hardware.py`**
  ```python
  @router.get("/hardware/status")
  def get_hardware_status() -> HardwareStatusResponse:
      """
      Get Maschine connection status
      Response: {
          connected: bool,
          device_name: str,
          last_seen: timestamp,
          message: "Connected" | "Disconnected" | "Searching"
      }
      """
  ```
  - **Status:** CREATE

---

## 🧵 PHASE 3: INTEGRATION (Days 6-10)

Wire up frontend to new backend services.

### Frontend Hook: useHardwareStatus

- [ ] **Create `frontend/src/hooks/useHardwareStatus.ts`**
  ```typescript
  export function useHardwareStatus() {
      const [status, setStatus] = useState<HardwareStatus>({
          connected: false,
          deviceName: '',
          lastSeen: null,
          searching: false
      });
      
      useEffect(() => {
          // Poll status every 5 seconds
          const interval = setInterval(() => {
              fetchStatus();
          }, 5000);
          return () => clearInterval(interval);
      }, []);
      
      return { status, isConnected: status.connected };
  }
  ```
  - **Status:** CREATE

### Frontend Hook: usePatternExport

- [ ] **Create `frontend/src/hooks/usePatternExport.ts`**
  ```typescript
  export function usePatternExport(pattern: Pattern) {
      const exportJSON = async () => {
          // Call POST /api/v1/patterns/export/json
      };
      
      const exportMIDI = async () => {
          // Call POST /api/v1/patterns/export/midi
      };
      
      const copyToClipboard = async () => {
          // Call POST /api/v1/patterns/export/text
      };
      
      return { exportJSON, exportMIDI, copyToClipboard };
  }
  ```
  - **Status:** CREATE

### Frontend Component: HardwareStatus Bar

- [ ] **Update `frontend/src/components/StatusBar.tsx`**
  - **Show connection status** at top of app
  - **Display:** "✅ Maschine Connected" or "⭕ Searching..." or "❌ Disconnected"
  - **Action:** Click for troubleshooting help
  - **Status:** MODIFY

### Frontend Component: Pattern Export Menu

- [ ] **Create `frontend/src/components/PatternExportMenu.tsx`**
  ```
  [Export Pattern ▼]
    ├─ Export as JSON  [⬇]
    ├─ Export as MIDI  [⬇]
    ├─ Copy to Clipboard [📋]
    └─ Save to Disk... [💾]
  ```
  - **Status:** CREATE

### Frontend Component: Send Pattern Button

- [ ] **Update `frontend/src/components/SendPatternButton.tsx`**
  - **Show:** Only when hardware is connected
  - **Text:** "Send to Maschine" (clear and simple)
  - **Tooltip:** "Make sure to select your expansion in Maschine first"
  - **Behavior:** Click → Send pattern as MIDI notes
  - **Status:** MODIFY

### Frontend Help Modal

- [ ] **Create `frontend/src/components/ExpansionHelpModal.tsx`**
  ```
  Title: "How to Use Patterns"
  
  Content:
  1. Generate a pattern
  2. Select expansion in Maschine
  3. Click "Send to Maschine"
  
  TroubleShooting:
  - Device not found? Check USB cable
  - Pattern not playing? Verify expansion selected
  - Wrong sounds? Check MIDI channels
  ```
  - **Status:** CREATE

---

## ✅ PHASE 4: TESTING (Days 11-14)

Comprehensive testing without hardware.

### Unit Tests

- [ ] **`backend/tests/test_hardware_monitor.py`**
  - Test device enumeration
  - Test polling interval
  - Test connection status reporting
  - **Status:** CREATE

- [ ] **`backend/tests/test_pattern_exporter.py`**
  - Test JSON export format
  - Test MIDI file generation
  - Test text export
  - **Status:** CREATE

- [ ] **`backend/tests/test_midi_pattern_sender.py`**
  - Test multi-channel note routing
  - Test MIDI message generation
  - Test velocity mapping
  - Mock MIDI device
  - **Status:** CREATE

### Integration Tests

- [ ] **`backend/tests/test_hardware_integration.py`**
  - Test full workflow: Detect → Send Pattern → Verify MIDI messages
  - Use mock MIDI device
  - Verify note sequences
  - **Status:** CREATE

### Frontend Tests

- [ ] **`frontend/src/hooks/__tests__/useHardwareStatus.test.ts`**
  - Test polling behavior
  - Test status updates
  - Test error handling
  - **Status:** CREATE

- [ ] **`frontend/src/hooks/__tests__/usePatternExport.test.ts`**
  - Test export methods
  - Test file generation
  - Test error handling
  - **Status:** CREATE

### Manual Acceptance Tests (Without Hardware)

- [ ] **Mock Maschine MIDI Device**
  - Create mock MIDI output for testing
  - Verify pattern messages received
  - **Script:** `backend/tests/mock_maschine.py`

- [ ] **End-to-End Workflow**
  1. Launch app
  2. Generate pattern
  3. Click "Send to Maschine" (should work with mock)
  4. Verify MIDI messages logged
  5. Export pattern to JSON (verify format)
  6. Export pattern to MIDI (verify file)
  7. Copy to clipboard (verify text)

---

## 📚 PHASE 5: DOCUMENTATION (Days 15-20)

Update all documentation to reflect realistic approach.

### Code Documentation

- [ ] **Update docstrings in all services**
  - Explain multi-channel routing
  - Document MIDI note mapping
  - Explain latency compensation
  - **Files:**
    - `midi_device_manager.py`
    - `midi_pattern_sender.py`
    - `hardware_monitor.py`
    - `pattern_exporter.py`

- [ ] **Add inline comments for MIDI note mapping**
  ```python
  # Maschine Pad Mapping (Standard)
  MIDI_NOTE_MAP = {
      0: 36,  # Pad 1 (bottom-left) → MIDI note C1
      1: 38,  # Pad 2 → MIDI note D1
      2: 42,  # Pad 3 → MIDI note F#1
      ...
      15: 51  # Pad 16 (top-right) → MIDI note D#2
  }
  ```

### User-Facing Documentation

- [ ] **`docs/GETTING_STARTED.md`** (New)
  ```markdown
  # Getting Started with Maschine Agent Instrument

  ## Quick Start
  1. Plug in Maschine via USB
  2. Open the app
  3. Generate a pattern
  4. Select expansion in Maschine GUI
  5. Click "Send to Maschine"
  
  ## Known Limitations
  - Expansion selection is manual
  - Requires VST2 or AU version
  - ~26-30ms MIDI latency
  ```

- [ ] **`docs/TROUBLESHOOTING.md`** (New)
  ```markdown
  # Troubleshooting

  ## Device Not Detected
  - Check USB cable
  - Restart Maschine
  - Restart app

  ## Pattern Not Playing
  - Verify expansion selected in Maschine
  - Check MIDI channel routing
  - Try "Send to Maschine" again

  ## Wrong Sounds Playing
  - Verify 8 Maschine sounds mapped to MIDI channels 1-8
  - Check velocity ranges in pattern
  ```

- [ ] **Update `README.md`**
  - Add "Quick Start" section
  - Add "Known Limitations" section
  - Add "Troubleshooting" link
  - Add "Export Options" section
  - **Status:** MODIFY

- [ ] **Update `ARCHITECTURE.md`**
  - Replace MIDI expansion section with accurate info
  - Add "Realistic Maschine Integration" section
  - Document multi-channel routing
  - Add limitations and workarounds
  - **Status:** MODIFY

### API Documentation

- [ ] **Update OpenAPI/Swagger docs**
  - Remove expansion endpoints
  - Document export endpoints
  - Document hardware status endpoint
  - Add example MIDI messages
  - **Status:** UPDATE

---

## 🎯 DELIVERABLES BY PHASE

### Phase 1 Deliverables (Day 2)
- ✅ Deleted: `midi_library_controller.py`, `expansion_manager.py`
- ✅ Renamed: `midi_manager.py` → `midi_device_manager.py`
- ✅ Removed: Expansion loading UI components
- ✅ Updated: Documentation with known limitations

### Phase 2 Deliverables (Day 5)
- ✅ New services: HardwareMonitor, PatternExporter, MIDIPatternSender
- ✅ New API endpoints: /export, /hardware/status
- ✅ Pattern export formats: JSON, MIDI, text

### Phase 3 Deliverables (Day 10)
- ✅ New React hooks: useHardwareStatus, usePatternExport
- ✅ Updated components: SendPatternButton, StatusBar
- ✅ New components: PatternExportMenu, ExpansionHelpModal

### Phase 4 Deliverables (Day 14)
- ✅ Unit tests: 100% coverage of new services
- ✅ Integration tests: End-to-end workflows
- ✅ Mock Maschine device for testing
- ✅ All manual acceptance tests passing

### Phase 5 Deliverables (Day 20)
- ✅ Getting Started guide
- ✅ Troubleshooting guide
- ✅ Updated README with limitations
- ✅ Updated ARCHITECTURE.md
- ✅ API documentation

---

## ⚠️ RISK MITIGATION

| Risk | Mitigation | Owner |
|------|-----------|-------|
| User confusion about manual expansion | Clear help text, prominent docs link | Frontend |
| MIDI latency issues | Document 26-30ms, show in UI | Backend + Frontend |
| Hardware disconnection during send | Auto-retry, graceful error handling | Backend |
| Export format bugs | Comprehensive unit tests | Backend |
| Mock device doesn't match real hardware | Test with real device if available | QA |

---

## ✋ BLOCKERS & DEPENDENCIES

**No external blockers.** All work can proceed in parallel after Phase 1 cleanup.

**Internal Dependencies:**
1. Phase 1 must complete before Phase 2 (cleanup first)
2. Phase 2 services needed before Phase 3 integration
3. Phase 4 tests need Phase 2 & 3 complete
4. Phase 5 docs can start in Phase 3

---

## 📊 EFFORT ESTIMATE

| Phase | Days | Effort | Status |
|-------|------|--------|--------|
| 1. Cleanup | 2 | 4 hours | Ready |
| 2. Foundation | 3 | 12 hours | Ready |
| 3. Integration | 5 | 16 hours | Ready |
| 4. Testing | 4 | 12 hours | Ready |
| 5. Documentation | 6 | 10 hours | Ready |
| **TOTAL** | **20** | **54 hours** | **Ready** |

---

## 🚀 NEXT STEPS

1. ✅ Read this checklist
2. ✅ Confirm approach with team
3. ⬜ Start Phase 1: Delete files, update docs
4. ⬜ Execute Phase 2-5 in sequence

**Ready to execute?**
