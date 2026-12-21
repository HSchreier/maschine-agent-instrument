#!/bin/bash
set -e

# Windows build script for Tauri app
# Local testing only - requires Windows build environment

echo "🏗️  Building for Windows..."
echo ""

# Load version managers (macOS)
if [ -f "/opt/homebrew/opt/nvm/nvm.sh" ]; then
  . "/opt/homebrew/opt/nvm/nvm.sh"
elif [ -f "$HOME/.nvm/nvm.sh" ]; then
  . "$HOME/.nvm/nvm.sh"
fi

eval "$(pyenv init --path)" 2>/dev/null || true
[ -f "$HOME/.cargo/env" ] && . "$HOME/.cargo/env"

echo "📦 Build target: x86_64-pc-windows-msvc"
echo ""
echo "⚠️  Cross-compilation note:"
echo "  For Windows builds on macOS, you need:"
echo "  - Visual Studio Build Tools (Windows)"
echo "  - Or MinGW toolchain"
echo ""
echo "Build command:"
echo "  npm run tauri build -- --target x86_64-pc-windows-msvc"
echo ""
echo "Full instructions:"
echo "  https://tauri.app/docs/getting-started/prerequisites#windows"
