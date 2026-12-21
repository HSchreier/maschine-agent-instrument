#!/bin/bash
set -e

# Multi-platform build script: macOS (Intel + ARM64), Windows, Linux
# Local testing only - requires platform-specific build tools

echo "🏗️  Building for multiple platforms..."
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
echo "  Node: $(node --version)"
echo "  Python: $(python --version)"
echo "  Rust: $(rustc --version)"
echo "  Platforms available: $(rustup target list | grep installed | wc -l) installed"
echo ""

# Build for each platform
echo "📦 Available build targets:"
echo "  macOS:  x86_64-apple-darwin (Intel) + aarch64-apple-darwin (ARM64/M1)"
echo "  Linux:  x86_64-unknown-linux-gnu"
echo "  Windows: x86_64-pc-windows-msvc"
echo ""
echo "Build with: npm run tauri build -- --target <target>"
echo ""
echo "Example:"
echo "  npm run tauri build -- --target x86_64-unknown-linux-gnu"
echo "  npm run tauri build -- --target x86_64-pc-windows-msvc"
