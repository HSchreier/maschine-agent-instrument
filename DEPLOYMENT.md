# Production Deployment Guide

## Maschine Agent Instrument v0.1.0

### Prerequisites
- macOS 11.0+ (Big Sur or later)
- Apple Developer ID certificate
- notarytool (Xcode 13.1+)
- Homebrew (for dependencies)

### Build & Release Process

#### 1. Version Bump
```bash
# Update version in src-tauri/tauri.conf.json
# Update version in Cargo.toml (backend)
# Commit with tag: git tag v0.1.0
```

#### 2. Frontend Build
```bash
cd frontend
npm install
npm run build
```

#### 3. Backend Build
```bash
cd backend
cargo build --release
```

#### 4. Tauri App Build
```bash
cd src-tauri
cargo tauri build --release
```

This generates:
- `src-tauri/target/release/bundle/macos/Maschine Agent Instrument.dmg`
- `src-tauri/target/release/bundle/macos/Maschine Agent Instrument.app`

#### 5. Code Signing

```bash
# Set environment variables
export APPLE_ID="your-apple-id@example.com"
export APPLE_PASSWORD="xxxx-xxxx-xxxx-xxxx"  # App-specific password
export APPLE_TEAM_ID="XXXXXXXXXX"

# Run notarization
./src-tauri/scripts/notarize.sh \
  "src-tauri/target/release/bundle/macos/Maschine Agent Instrument.dmg"
```

#### 6. Release to GitHub

```bash
# Create release
gh release create v0.1.0 \
  "src-tauri/target/release/bundle/macos/Maschine Agent Instrument.dmg" \
  --title "Maschine Agent Instrument v0.1.0" \
  --notes "Release notes here"
```

### System Requirements

| Component | Requirement |
|-----------|-------------|
| macOS | 11.0 (Big Sur) or later |
| RAM | 2 GB minimum |
| Disk | 500 MB for app + expansions |
| Network | Local 127.0.0.1:8765 (backend sidecar) |

### Installation for End Users

1. Download `.dmg` from GitHub releases
2. Drag "Maschine Agent Instrument" to Applications folder
3. Launch from Applications
4. Grant permissions (Audio/MIDI access via system prompt)

### Post-Launch Verification

- [ ] App launches without crashes
- [ ] Backend sidecar starts (127.0.0.1:8765)
- [ ] Pattern generation works (<2s)
- [ ] Expansions library loads (114 entries)
- [ ] MIDI device detection works
- [ ] Settings panel saves preferences
- [ ] Keyboard shortcuts (Cmd+G, Cmd+Z, Cmd+R) work

### Monitoring & Support

**Error Logging:**
```bash
# View system logs
log stream --predicate 'process == "Maschine Agent Instrument"'
```

**Common Issues:**

1. **Backend not connecting**
   - Check firewall: `sudo pfctl -s nat | grep 8765`
   - Verify sidecar: `lsof -i :8765`

2. **MIDI device not detected**
   - Reconnect USB/MIDI device
   - Restart app
   - Check System Report > USB

3. **App won't launch**
   - Check notarization: `spctl -a -v -t install /Applications/Maschine\ Agent\ Instrument.app`
   - Clear cache: `rm -rf ~/Library/Caches/net.privatefunction*`

### Support Contact

- Email: helmut@privatefunction.net
- GitHub Issues: https://github.com/HSchreier/maschine-agent-instrument/issues
- Documentation: https://github.com/HSchreier/maschine-agent-instrument/wiki

---

**Last Updated:** 2026-12-18
