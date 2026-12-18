# Installation Guide - Maschine Agent Instrument v0.1.0 (Beta)

Complete step-by-step guide to install and run the app on macOS.

---

## System Requirements

| Requirement | Minimum | Recommended |
|-------------|---------|-------------|
| **OS** | macOS 11.0 | macOS 12.0+ |
| **RAM** | 8 GB | 16 GB |
| **Disk** | 500 MB free | 1 GB free |
| **Processor** | Intel x86_64 | Intel Core i7+ |

**Note:** ARM/M1 support coming in Phase 2.

---

## Method 1: DMG Installer (Easiest)

This is the recommended way for most users.

### Step 1: Download

1. Go to [GitHub Releases](https://github.com/HSchreier/maschine-agent-instrument/releases)
2. Find the latest **v0.1.0** release
3. Download: `Maschine Agent Instrument_0.1.0_x64.dmg` (~21 MB)

### Step 2: Open DMG

1. Open your Downloads folder
2. Double-click `Maschine Agent Instrument_0.1.0_x64.dmg`
3. A window appears with the app icon and Applications folder

### Step 3: Install

1. Drag `Maschine Agent Instrument.app` to the **Applications** folder
2. Wait for copy to complete (~1 minute)
3. Close the DMG window

### Step 4: Launch

1. Open **Applications** folder (Cmd+Shift+A)
2. Find **Maschine Agent Instrument**
3. First run: **Right-click → Open**
   - (Why? macOS security warning for unsigned apps)
4. Click **Open** in the security dialog
5. App launches!

### Step 5: First Launch

1. EULA dialog appears
2. Read and scroll to bottom
3. Click **I Accept**
4. App UI loads
5. Ready to generate patterns!

---

## Method 2: Direct App Bundle (For Developers)

Skip the DMG and run the app bundle directly.

### Download

```bash
git clone https://github.com/HSchreier/maschine-agent-instrument.git
cd maschine-agent-instrument
```

### Open App

```bash
open src-tauri/target/release/bundle/macos/Maschine\ Agent\ Instrument.app
```

Or via Finder:
1. Navigate to: `src-tauri/target/release/bundle/macos/`
2. Double-click: `Maschine Agent Instrument.app`
3. Right-click → Open (first time)

---

## Method 3: Build from Source

For developers who want to build the app themselves.

### Prerequisites

```bash
# Check you have these:
rustc --version        # Should be 1.100.1+ (see rust-toolchain.toml)
node --version         # Should be 18+ (or bun)
npm --version          # Should be 9+
```

### Build Steps

```bash
# 1. Clone repo
git clone https://github.com/HSchreier/maschine-agent-instrument.git
cd maschine-agent-instrument

# 2. Install dependencies
npm install

# 3. Build the app
npm run tauri build

# 4. Run the app
open src-tauri/target/release/bundle/macos/Maschine\ Agent\ Instrument.app
```

Build takes ~2-3 minutes (Rust compilation).

Output: `src-tauri/target/release/bundle/`
- `.app` bundle: 46.78 MB
- `.dmg` installer: 20.67 MB

---

## Troubleshooting

### "Cannot open app because it is from an unidentified developer"

**Expected for beta software.**

**Solution:** Right-click the app → Select "Open" → Click "Open" in the dialog

**Why:** App is unsigned (no Apple Developer Account). This is normal for beta.

### App won't start / crashes immediately

**Check macOS version:**
```bash
# Show your macOS version
sw_vers
```

Minimum: **macOS 11.0**

If older, upgrade or file an issue.

### "Intel processor required"

App is currently **Intel x86_64 only**. M1/ARM support planned for Phase 2.

### App opens but UI is blank

**Try restarting:**
1. Force quit app (Cmd+Q or Activity Monitor)
2. Try again

**Still blank?** File an issue with:
- macOS version: `sw_vers`
- RAM available: Activity Monitor → Memory
- Steps to reproduce

### Backend connection error

**Expected on first launch - give it time.**

Backend sidecar starts automatically (~2 seconds).

If error persists:
1. Restart app
2. Check you have 8 GB+ RAM
3. File issue with error message

---

## First Run Checklist

After installing, verify everything works:

- [ ] App opens without crashing
- [ ] EULA dialog appears
- [ ] Can accept EULA
- [ ] Main UI loads
- [ ] Pattern generation button clickable
- [ ] Can view Expansions library
- [ ] Settings panel opens
- [ ] Theme toggle works

**All green?** You're ready to use the app! 🎉

---

## Uninstall

### Method 1: Drag to Trash (Easiest)

1. Open Applications folder
2. Right-click **Maschine Agent Instrument**
3. Select **Move to Trash**

That's it! All app data is local - nothing to clean up.

### Method 2: Complete Cleanup

If you want to remove all traces:

```bash
# Remove app
rm -rf ~/Applications/Maschine\ Agent\ Instrument.app

# Remove local settings (optional)
defaults delete net.privatefunction.maschine-agent-instrument
```

---

## Run Dev Server (Developers Only)

For development and testing:

```bash
# Terminal 1: Backend
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8765

# Terminal 2: Frontend dev server
cd frontend
npm install
npm run dev
# App available at http://localhost:1420

# Terminal 3: Tauri development
npm run tauri dev
# This opens native window and spawns backend
```

---

## Support

| Issue | Solution |
|-------|----------|
| App crashes | Restart, check macOS version, file issue |
| Backend error | Wait 2 seconds for sidecar to start, restart app |
| UI blank | Force quit, restart, check RAM |
| Performance slow | Close other apps, restart, check disk space |
| Security warning | Expected - right-click → Open |
| EULA won't accept | Scroll to bottom, button becomes enabled |
| Theme toggle broken | Restart app, check settings |
| Keyboard shortcuts don't work | Focus app window, try again |

---

## Getting Help

**Found a bug?**
- [Open an issue](https://github.com/HSchreier/maschine-agent-instrument/issues)
- Include: What happened, expected behavior, macOS version
- Tag with `[bug]`

**Have questions?**
- Check [FAQ](#faq) below
- Search [existing issues](https://github.com/HSchreier/maschine-agent-instrument/issues)
- Start a [discussion](https://github.com/HSchreier/maschine-agent-instrument/discussions)

---

## FAQ

### Q: Is my data safe?

**A:** Yes. 100% safe.
- No data collection
- No tracking
- No telemetry
- Everything runs on your machine
- GDPR compliant

### Q: Why do I see a security warning?

**A:** App is unsigned (no code signing). Normal for beta software.

**Solution:** Right-click → Open on first launch. Never bothers you again.

### Q: Can I use this with real Maschine hardware?

**A:** APIs are ready, but hardware testing is pending Phase 2.

Currently works as a pattern generator. Send to hardware coming later.

### Q: What if I find a bug?

**A:** Great! Please report it.

[Open an issue](https://github.com/HSchreier/maschine-agent-instrument/issues) with:
- What happened
- Expected behavior
- Steps to reproduce
- macOS version

### Q: Can I modify or redistribute the app?

**A:** Yes! It's MIT licensed (open source).

See [LICENSE](LICENSE) for details.

### Q: How do I uninstall?

**A:** Drag to Trash from Applications folder. That's it.

No registry entries, no background processes, clean uninstall.

### Q: When's the Windows/Linux version?

**A:** Phase 2 (Q1 2027). macOS only for MVP.

### Q: When's M1/ARM support?

**A:** Phase 2 (Q1 2027). Intel x86_64 only for MVP.

---

## Next Steps

After installation:

1. ✅ Accept EULA
2. ✅ Try generating patterns
3. ✅ Browse 114 Expansions
4. ✅ Read project guides
5. ✅ Share feedback (issues/discussions)

---

**Ready to generate beats? Download and install now!** 🎵

[Download v0.1.0 Beta](https://github.com/HSchreier/maschine-agent-instrument/releases)
