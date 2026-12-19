# Troubleshooting Guide

**Solutions for common problems with Maschine Agent Instrument**

---

## Hardware Not Detected

### **Symptom**
App shows: `⭕ No Maschine Found`

### **Diagnosis**
Check in this order:

| Check | How | Expected |
|-------|-----|----------|
| **USB Cable** | Inspect physical connection | Firmly plugged into computer |
| **Maschine Power** | Maschine LED lights up | Maschine is powered on |
| **Port Detection** | macOS System Report → USB | Maschine listed as USB device |
| **MIDI Drivers** | MIDI Monitor app shows port | "Maschine MIDI Out" visible |

### **Solutions (In Order)**

1. **Restart Maschine**
   - Unplug USB cable, wait 3 seconds, plug back in
   - App will re-detect within 5 seconds

2. **Try Different USB Port**
   - Use USB 3.0 or 2.0 ports
   - Avoid USB-C adapters if possible

3. **Restart the App** (Cmd+Q then reopen)

4. **Reset Maschine MIDI** - See Maschine manual

5. **System Restart** (Last resort)

**If still not working:** [Report bug on GitHub](https://github.com/HSchreier/maschine-agent-instrument/issues)

---

## "Connected" but Pattern Doesn't Play

### **Symptom**
- Status shows: ✅ `Maschine Connected`
- Click "Send to Maschine" but pattern doesn't play

### **Most Common Cause**
**❌ No expansion selected in Maschine**

### **Fix**

1. **On Maschine hardware**, open **Browser**
2. Select any expansion (e.g., "Deep Techno")
3. Wait for it to load
4. Click "Send to Maschine" again
5. **Should now play!**

---

## App Player (Preview) Not Working

### **Symptom**
Click [▶ Play] but no sound

### **Solutions**

1. **Check computer volume** - Not muted?
2. **Restart app** - Cmd+Q and reopen
3. **Try headphones** - Rule out speaker issue
4. **Check permissions** - System Settings → Privacy → Microphone

---

## Pattern Export Issues

### **Symptom**
Can't export or file won't open

### **Solutions**

1. **For MIDI export** - Use in DAW: File → Import → Select .mid file
2. **For JSON export** - Use external tools or build your own importer
3. **Different location** - Try exporting to Desktop instead of Documents
4. **Restart app** - Try again

---

## MIDI Latency (Audio Sounds Late)

### **Explanation**
Maschine hardware has ~26-30ms inherent MIDI latency. This is **normal and expected**.

### **Workaround**
In Maschine settings: Settings → I/O → MIDI → Offset  
Adjust to -26 to -30 ms to compensate.

---

## Still Not Working?

### **Resources**

| Resource | Link |
|----------|------|
| **GitHub Issues** | [Report a bug](https://github.com/HSchreier/maschine-agent-instrument/issues) |
| **GitHub Discussions** | [Ask a question](https://github.com/HSchreier/maschine-agent-instrument/discussions) |
| **Full Getting Started** | [Getting Started Guide](docs/GETTING_STARTED_MASCHINE.md) |

**When reporting:** Include app version, macOS version, Maschine model, and exact steps to reproduce.

---

**Last updated:** 2026-12-19
