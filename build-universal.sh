#!/bin/bash
set -e

# macOS universal binary build (Intel + ARM64)
# Creates single DMG that works on both x86_64 and Apple Silicon

echo "🏗️  Building universal macOS binary (x86_64 + aarch64)..."
echo ""

# Load version managers
if [ -f "/opt/homebrew/opt/nvm/nvm.sh" ]; then
  . "/opt/homebrew/opt/nvm/nvm.sh"
elif [ -f "$HOME/.nvm/nvm.sh" ]; then
  . "$HOME/.nvm/nvm.sh"
else
  echo "❌ nvm not found"; exit 1
fi

eval "$(pyenv init --path)" 2>/dev/null || { echo "❌ pyenv not found"; exit 1; }
[ -f "$HOME/.cargo/env" ] && . "$HOME/.cargo/env" || { echo "❌ rustup not found"; exit 1; }

nvm use 22.23.5 || { echo "❌ Node 22.23.5 not installed"; exit 1; }
pyenv local 3.11 || { echo "❌ Python 3.11 not installed"; exit 1; }

echo "✅ Tool Versions:"
echo "  Node: $(node --version) ($(which node))"
echo "  Python: $(python --version) ($(which python))"
echo "  Rust: $(rustc --version) ($(which rustc))"
echo ""

# CRITICAL: Rebuild Python backend FIRST with latest code
echo "📦 Building Python backend..."
cd backend
python -m pip install -q pyinstaller
pyinstaller backend/main.py \
  --name mai-backend \
  --onefile \
  --distpath ../src-tauri/resources \
  2>&1 | grep -E "INFO|ERROR|completed|wrote" | tail -5
cd ../src-tauri

# Build frontend
echo ""
echo "📦 Building frontend..."
cd ../frontend
npm ci --prefer-offline
npm run build
cd ../src-tauri

# Build x86_64
echo ""
echo "📦 Building for x86_64-apple-darwin..."
npm run tauri build -- --target x86_64-apple-darwin 2>&1 | tail -20

# Build aarch64
echo ""
echo "📦 Building for aarch64-apple-darwin..."
npm run tauri build -- --target aarch64-apple-darwin 2>&1 | tail -20

# Create universal binary
echo ""
echo "🔗 Creating universal binaries with lipo..."

X64_APP="target/x86_64-apple-darwin/release/bundle/macos/Maschine Agent Instrument.app"
ARM64_APP="target/aarch64-apple-darwin/release/bundle/macos/Maschine Agent Instrument.app"
UNIVERSAL_APP="target/release/bundle/macos/Maschine Agent Instrument.app"

X64_BIN="$X64_APP/Contents/MacOS/app"
ARM64_BIN="$ARM64_APP/Contents/MacOS/app"
UNIVERSAL_BIN="$UNIVERSAL_APP/Contents/MacOS/app"

X64_BACKEND="$X64_APP/Contents/Resources/mai-backend/mai-backend"
ARM64_BACKEND="$ARM64_APP/Contents/Resources/mai-backend/mai-backend"
UNIVERSAL_BACKEND="$UNIVERSAL_APP/Contents/Resources/mai-backend/mai-backend"

# Copy x86_64 build as base
mkdir -p "$UNIVERSAL_APP/Contents/MacOS"
mkdir -p "$UNIVERSAL_APP/Contents/Resources/mai-backend"

# Combine app binaries
lipo -create "$X64_BIN" "$ARM64_BIN" -output "$UNIVERSAL_BIN"

# Backend is x86_64 only (PyInstaller limitation - builds only on native arch)
# Just copy the x86_64 backend - runs on ARM64 via Rosetta
cp "$X64_BACKEND" "$UNIVERSAL_BACKEND"

# Copy resources from x86_64
cp -r "$X64_APP/Contents/Resources"/* "$UNIVERSAL_APP/Contents/Resources/" 2>/dev/null || true
cp -r "$X64_APP/Contents/Frameworks" "$UNIVERSAL_APP/Contents/" 2>/dev/null || true
cp "$X64_APP/Contents/Info.plist" "$UNIVERSAL_APP/Contents/" 2>/dev/null || true
cp "$X64_APP/Contents/PkgInfo" "$UNIVERSAL_APP/Contents/" 2>/dev/null || true

# Verify universal binary
echo ""
echo "✅ Universal binary created:"
lipo -info "$UNIVERSAL_BIN"

# Create DMG from universal binary
echo ""
echo "📀 Creating universal DMG..."
bash target/release/bundle/dmg/bundle_dmg.sh 2>&1 | tail -10 || true

echo ""
echo "✅ Build complete!"
echo "📍 Output:"
ls -lh target/release/bundle/dmg/*.dmg 2>/dev/null | tail -1 || echo "  (Check target/release/bundle/ for binaries)"
