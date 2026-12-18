# Build Guide - Maschine Agent Instrument

Complete guide to building the app from source.

---

## Prerequisites

### macOS Environment

```bash
# Check Rust version (should match rust-toolchain.toml)
rustc --version

# Check Node version (should be 18+)
node --version

# Check npm version
npm --version
```

### Install Requirements

If any are missing:

```bash
# Install Rust (if needed)
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh

# Install Node (if needed)
# Option 1: Using nvm
curl https://raw.githubusercontent.com/creationix/nvm/master/install.sh | bash
nvm use 18

# Option 2: Using Homebrew
brew install node
```

---

## Build Steps

### 1. Clone Repository

```bash
git clone https://github.com/HSchreier/maschine-agent-instrument.git
cd maschine-agent-instrument
```

### 2. Install Dependencies

```bash
# Install root dependencies
npm install

# Install backend dependencies (optional for build)
# cd backend && pip install -r requirements.txt
```

### 3. Build Native App

```bash
# Build for current platform (macOS)
npm run tauri build

# Build with specific profile
npm run tauri build -- --debug  # Debug build (slower)
npm run tauri build -- --release  # Release build (default)
```

Build takes **2–3 minutes** (Rust compilation).

### 4. Locate Output

Built artifacts are in `src-tauri/target/release/bundle/macos/`:

```
src-tauri/target/release/bundle/macos/
├── Maschine Agent Instrument.app/     # App bundle (46.78 MB)
├── Maschine Agent Instrument.dmg      # DMG installer (20.67 MB)
└── Maschine Agent Instrument.app.tar.gz  # Compressed app
```

### 5. Run the App

```bash
# Option 1: Open app bundle directly
open src-tauri/target/release/bundle/macos/Maschine\ Agent\ Instrument.app

# Option 2: Double-click in Finder
# Navigate to src-tauri/target/release/bundle/macos/
# Double-click Maschine Agent Instrument.app

# Option 3: Right-click → Open (first time only, for security)
```

---

## Development Mode

For faster iteration during development:

### Terminal 1: Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python -m uvicorn app.main:app --host 127.0.0.1 --port 8765 --reload
```

### Terminal 2: Frontend Dev Server

```bash
cd frontend
npm install
npm run dev
# App available at http://localhost:1420
```

### Terminal 3: Tauri Development

```bash
npm run tauri dev
# Opens native window and spawns backend automatically
```

---

## Build Profiles

### Release Build (Default)

```bash
npm run tauri build
```

Output:
- Optimized binary (46.78 MB)
- DMG installer (20.67 MB)
- Production-ready

### Debug Build

```bash
npm run tauri build -- --debug
```

Output:
- Unoptimized binary (larger, slower)
- For development & debugging
- Console output enabled

---

## Customization

### App Icon

Replace `src-tauri/icons/*` with custom icons (must be 512×512 PNG).

### App Name

Edit `src-tauri/tauri.conf.json`:

```json
{
  "app": {
    "windows": [
      {
        "title": "Your App Name"
      }
    ]
  }
}
```

### App Version

Edit `package.json`:

```json
{
  "version": "0.2.0"
}
```

Then update `src-tauri/tauri.conf.json`:

```json
{
  "build": {
    "frontendDist": "../frontend/dist",
    "devUrl": "http://localhost:1420",
    "beforeBuildCommand": "npm run build",
    "beforeDevCommand": "npm run dev",
    "devPath": "../frontend"
  }
}
```

---

## Troubleshooting

### "Could not find Cargo.toml"

Ensure you're in the project root directory:

```bash
pwd  # Should end with maschine-agent-instrument
ls src-tauri  # Should list directories
```

### "Rust version mismatch"

Use the pinned Rust version from `rust-toolchain.toml`:

```bash
rustup update
rustc --version  # Verify it matches rust-toolchain.toml
```

### "npm ERR! code ERESOLVE"

Clear npm cache and reinstall:

```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Build succeeds but app won't launch

Check macOS security warning:

```bash
# Try right-click → Open
# Or bypass security check:
xattr -d com.apple.quarantine src-tauri/target/release/bundle/macos/Maschine\ Agent\ Instrument.app
```

### "dyld: Library not loaded"

Missing dynamic libraries. Rebuild to link correctly:

```bash
cargo clean
npm run tauri build
```

---

## Optimization

### Faster Builds

```bash
# Skip code signing (for dev only)
# Already configured in tauri.conf.json with signingIdentity: null

# Use mold linker (faster linking)
# Requires: brew install llvm
# Edit src-tauri/.cargo/config.toml:
# [build]
# rustflags = ["-C", "link-arg=-fuse-ld=lld"]
```

### Smaller App Size

Current sizes:
- App bundle: 46.78 MB
- DMG installer: 20.67 MB

To reduce:

1. **Remove debug symbols** (saves ~10 MB):

```toml
# src-tauri/Cargo.toml
[profile.release]
strip = true
```

2. **Enable LTO** (slower build, smaller binary):

```toml
[profile.release]
lto = true
opt-level = 3
```

---

## Distribution

### Create DMG Manually

```bash
# Already created by build process
# Located at: src-tauri/target/release/bundle/macos/Maschine Agent Instrument.dmg

# Or create custom DMG:
hdiutil create -volname "Maschine Agent Instrument" \
  -srcfolder src-tauri/target/release/bundle/macos/Maschine\ Agent\ Instrument.app \
  -ov -format UDZO maschine-instrument.dmg
```

### Sign & Notarize

For production distribution (requires Apple Developer Account):

```bash
# Edit src-tauri/tauri.conf.json:
{
  "tauri": {
    "bundle": {
      "macOS": {
        "signingIdentity": "Developer ID Application: Your Name (ID)",
        "entitlements": "./entitlements.plist",
        "notarization": {
          "askPassword": true
        }
      }
    }
  }
}

# Then build:
npm run tauri build
```

---

## GitHub Actions CI/CD

Automated builds triggered on tag push:

```bash
# Push a tag to trigger release workflow
git tag v0.2.0
git push origin v0.2.0
```

This will:
1. ✅ Build native macOS app
2. ✅ Create DMG installer
3. ✅ Upload to GitHub Releases
4. ✅ Post Slack notification

See `.github/workflows/tauri-release.yml` for details.

---

## Support

**Build failed?** Check the error log:

```bash
npm run tauri build 2>&1 | tee build.log
# Share build.log in GitHub issue
```

**[Open an issue →](https://github.com/HSchreier/maschine-agent-instrument/issues)**
