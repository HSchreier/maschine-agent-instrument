#!/bin/bash
set -e

# NEVER use system versions - load ALL version managers
# Check for Homebrew or standard nvm install
if [ -f "/opt/homebrew/opt/nvm/nvm.sh" ]; then
  . "/opt/homebrew/opt/nvm/nvm.sh" || { echo "❌ nvm not found"; exit 1; }
elif [ -f "$HOME/.nvm/nvm.sh" ]; then
  . "$HOME/.nvm/nvm.sh" || { echo "❌ nvm not found"; exit 1; }
else
  echo "❌ nvm not found in /opt/homebrew/opt/nvm/nvm.sh or $HOME/.nvm/nvm.sh"
  exit 1
fi

eval "$(pyenv init --path)" || { echo "❌ pyenv not found"; exit 1; }
[ -f "$HOME/.cargo/env" ] && . "$HOME/.cargo/env" || { echo "❌ rustup not found"; exit 1; }

# Set to specific versions
nvm use 22.23.5 || { echo "❌ Node 22.23.5 not installed"; exit 1; }
pyenv local 3.11 || { echo "❌ Python 3.11 not installed"; exit 1; }

# Verify correct versions (must be from managed paths, not system)
echo "🏗️  Building universal macOS binary (x86_64 + ARM64)..."
echo ""
echo "✅ Tool Versions:"
echo "  Node: $(node --version)"
echo "    Path: $(which node)"
echo "  npm: $(npm --version)"
echo "    Path: $(which npm)"
echo "  Python: $(python --version)"
echo "    Path: $(which python)"
echo "  Rust: $(rustc --version)"
echo "    Path: $(which rustc)"
echo "  Cargo: $(cargo --version)"
echo "    Path: $(which cargo)"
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
