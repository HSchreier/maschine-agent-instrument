#!/bin/bash
set -e

# M1/ARM64 Support: Build universal macOS binary (x86_64 + aarch64)
# Local testing only - requires nvm, pyenv, rustup installed

echo "🏗️  Building universal macOS binary..."
echo ""

# Load version managers (Homebrew or standard install)
if [ -f "/opt/homebrew/opt/nvm/nvm.sh" ]; then
  . "/opt/homebrew/opt/nvm/nvm.sh"
elif [ -f "$HOME/.nvm/nvm.sh" ]; then
  . "$HOME/.nvm/nvm.sh"
else
  echo "❌ nvm not found"; exit 1
fi

eval "$(pyenv init --path)" 2>/dev/null || { echo "❌ pyenv not found"; exit 1; }
[ -f "$HOME/.cargo/env" ] && . "$HOME/.cargo/env" || { echo "❌ rustup not found"; exit 1; }

# Verify managed versions only
nvm use 22.23.5 || { echo "❌ Node 22.23.5 not installed"; exit 1; }
pyenv local 3.11 || { echo "❌ Python 3.11 not installed"; exit 1; }

echo "✅ Tool Versions:"
echo "  Node: $(node --version) ($(which node))"
echo "  Python: $(python --version) ($(which python))"
echo "  Rust: $(rustc --version) ($(which rustc))"
echo ""

cd src-tauri

# Build frontend first
echo "📦 Building frontend..."
cd ../frontend
npm ci --prefer-offline
npm run build
cd ../src-tauri

# Build for x86_64
echo ""
echo "📦 Building for x86_64-apple-darwin..."
npm run tauri build -- --target x86_64-apple-darwin 2>&1 | tail -30

# Build for aarch64
echo ""
echo "📦 Building for aarch64-apple-darwin..."
npm run tauri build -- --target aarch64-apple-darwin 2>&1 | tail -30

echo ""
echo "✅ Build complete!"
echo "📍 App bundles:"
ls -lh target/*/release/bundle/macos/Maschine*.app 2>/dev/null || echo "  (binaries in target/*/release/bundle/)"
