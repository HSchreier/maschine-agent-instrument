#!/bin/bash
set -e

# Load nvm and pyenv
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh"
eval "$(pyenv init --path)" 2>/dev/null || true

# Set versions
nvm use 22.23.5 2>/dev/null || true
pyenv local 3.11 2>/dev/null || true

echo "🏗️  Building universal macOS binary (x86_64 + ARM64)..."
echo "  Node: $(node --version)"
echo "  Python: $(python --version)"
echo ""

cd src-tauri

# Build for x86_64
echo "📦 Building for x86_64..."
cargo tauri build --target x86_64-apple-darwin --verbose

# Build for aarch64
echo "📦 Building for aarch64..."
cargo tauri build --target aarch64-apple-darwin --verbose

echo ""
echo "✅ Building complete. Creating universal bundle..."

# Paths
X64_APP="target/x86_64-apple-darwin/release/bundle/macos/Maschine Agent Instrument.app"
ARM64_APP="target/aarch64-apple-darwin/release/bundle/macos/Maschine Agent Instrument.app"
UNIVERSAL_APP="target/release/bundle/macos/Maschine Agent Instrument.app"

# Create universal app bundle
mkdir -p "$UNIVERSAL_APP/Contents/MacOS"

# Combine binaries with lipo
echo "🔗 Combining executables with lipo..."
lipo -create \
  "$X64_APP/Contents/MacOS/Maschine Agent Instrument" \
  "$ARM64_APP/Contents/MacOS/Maschine Agent Instrument" \
  -output "$UNIVERSAL_APP/Contents/MacOS/Maschine Agent Instrument"

# Copy other resources from x86_64 build
echo "📋 Copying resources..."
cp -r "$X64_APP/Contents/Resources" "$UNIVERSAL_APP/Contents/" || true
cp -r "$X64_APP/Contents/Frameworks" "$UNIVERSAL_APP/Contents/" || true
cp "$X64_APP/Contents/Info.plist" "$UNIVERSAL_APP/Contents/" || true
cp "$X64_APP/Contents/PkgInfo" "$UNIVERSAL_APP/Contents/" || true

# Create DMG from universal bundle
echo "📀 Creating universal DMG..."
bash target/release/bundle/dmg/bundle_dmg.sh || true

echo ""
echo "✅ Universal build complete!"
echo "📍 App: $UNIVERSAL_APP"
ls -lh target/release/bundle/dmg/*.dmg 2>/dev/null | tail -1
