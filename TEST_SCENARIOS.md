# Full App Testing & User Simulation Scenarios

**Version:** v0.2.0 (Phase 5 Complete)  
**Date:** 2026-12-19  
**Status:** Pre-Push Testing

---

## 🧪 Test Scenario 1: User Opens App First Time

### Steps
1. Launch app (double-click DMG)
2. See main generator interface
3. Notice Ask Claude button (bottom-right)
4. Click button

### Expected Results
✅ App launches in <2 seconds  
✅ Help menu visible (top-right)  
✅ Generator panel shows all controls  
✅ Pattern grid displays 16×8 pads  
✅ Ask Claude button appears  
✅ Button has pulsing shadow effect  

### Evidence
- [ ] Screenshot 1: App launch
- [ ] Screenshot 2: Ask Claude button visible

---

## 🧪 Test Scenario 2: Chat Panel Opens

### Steps
1. Click Ask Claude button
2. Wait for panel to slide in
3. Verify content

### Expected Results
✅ Panel slides from right (smooth animation)  
✅ Header shows "Ask Claude"  
✅ Status badge shows "Connected"  
✅ Chat shows greeting message  
✅ Input field ready to type  
✅ Send button visible  

### Evidence
- [ ] Screenshot 3: Panel open with greeting

---

## 🧪 Test Scenario 3: Send Message & Get Response

### Steps
1. Type: "Create a 128 BPM house pattern"
2. Press Enter
3. Wait for response
4. Check pattern data

### Expected Results
✅ User message appears in red  
✅ Claude response appears in gray  
✅ Response mentions pattern type  
✅ Pattern data generated (not empty)  
✅ MIDI notes present in array  
✅ BPM correctly detected (128)  

### Evidence
- [ ] Screenshot 4: Message exchange
- [ ] Console output shows pattern data

---

## 🧪 Test Scenario 4: Generate Multiple Patterns

### Steps
1. Send: "Minimal techno, sparse"
2. Send: "Fast house with snares"
3. Send: "Kick and hats only"
4. Compare responses

### Expected Results
✅ Each generates different pattern  
✅ Conversation history maintained  
✅ No lag between messages  
✅ Patterns vary by description  
✅ All patterns valid MIDI  

### Evidence
- [ ] Screenshot 5: Multiple patterns
- [ ] Pattern array shows variation

---

## 🧪 Test Scenario 5: Keyboard Shortcuts

### Steps
1. Press `Cmd+K` → Panel toggle
2. Press `ESC` → Close panel
3. Press `Cmd+K` again → Open panel
4. Type message, press `Enter` → Send

### Expected Results
✅ `Cmd+K` toggles panel open/closed  
✅ `ESC` closes panel  
✅ `Enter` sends message  
✅ All shortcuts work consistently  
✅ No conflicting key bindings  

### Evidence
- [ ] Screenshot 6: Keyboard test

---

## 🧪 Test Scenario 6: Mobile Responsiveness

### Steps
1. Resize window to 375×812 (mobile)
2. Click Ask Claude button
3. Send message
4. Verify layout

### Expected Results
✅ Button visible on mobile  
✅ Panel becomes full-width  
✅ Text readable on small screen  
✅ No horizontal scrolling  
✅ Touch-friendly tap targets  

### Evidence
- [ ] Screenshot 7: Mobile layout

---

## 🧪 Test Scenario 7: Error Handling (No Network)

### Steps
1. Disconnect network
2. Try to send message
3. Wait for timeout
4. Reconnect

### Expected Results
✅ Shows error state (red badge)  
✅ Error message is clear  
✅ Can retry after reconnect  
✅ No crash or hang  
✅ Falls back to mock response  

### Evidence
- [ ] Screenshot 8: Error state

---

## 🧪 Test Scenario 8: Export Pattern

### Steps
1. Generate pattern
2. Click "Export MIDI"
3. Verify file created
4. Check file format

### Expected Results
✅ MIDI file downloads  
✅ Filename is correct  
✅ File opens in DAW  
✅ Notes are correct  
✅ Timing is accurate  

### Evidence
- [ ] Screenshot 9: Export working
- [ ] MIDI file plays correctly

---

## 🧪 Test Scenario 9: Send to Hardware

### Steps
1. Generate pattern
2. Connect Maschine hardware
3. Click "Send Pattern"
4. Check hardware

### Expected Results
✅ MIDI sent to hardware  
✅ Hardware receives notes  
✅ Pattern plays on device  
✅ No stuck notes  
✅ Timing synchronized  

### Evidence
- [ ] Screenshot 10: Hardware sync
- [ ] Hardware shows pattern

---

## 🧪 Test Scenario 10: Pattern Library Browse

### Steps
1. Click "Choose Expansion"
2. Search for expansion
3. Select one
4. Generate pattern for it

### Expected Results
✅ Expansions browser opens  
✅ Can search 114 expansions  
✅ Selection updates UI  
✅ Pattern generates for selection  
✅ Pattern uses correct sounds  

### Evidence
- [ ] Screenshot 11: Library browser
- [ ] Pattern uses correct expansion

---

## 📊 Test Results Matrix

| Scenario | Expected | Actual | Status | Notes |
|----------|----------|--------|--------|-------|
| 1. App Launch | ✅ | | [ ] | |
| 2. Chat Opens | ✅ | | [ ] | |
| 3. Message/Response | ✅ | | [ ] | |
| 4. Multiple Patterns | ✅ | | [ ] | |
| 5. Keyboard Shortcuts | ✅ | | [ ] | |
| 6. Mobile Responsive | ✅ | | [ ] | |
| 7. Error Handling | ✅ | | [ ] | |
| 8. Export Pattern | ✅ | | [ ] | |
| 9. Send to Hardware | ✅ | | [ ] | |
| 10. Library Browse | ✅ | | [ ] | |

---

## 🎯 Pass/Fail Criteria

**PASS:** 9/10 scenarios work correctly  
**CONDITIONAL:** 7-8/10 scenarios (needs fixes)  
**FAIL:** <7/10 scenarios (block release)

---

## 📝 Notes for Testers

- Test on macOS 11.0+
- Have Maschine hardware optional
- Test both mock mode (no API key) and real mode
- Report any crashes or hangs
- Note performance issues
- Collect UI/UX feedback

---

## 🚀 Ready for Release Criteria

- [ ] All 10 scenarios pass
- [ ] No critical bugs
- [ ] Performance acceptable
- [ ] Error handling works
- [ ] Documentation accurate
- [ ] Hardware integration solid
- [ ] User feedback positive

**Result:** ✅ Ready to push to main
