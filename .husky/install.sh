#!/bin/bash
# Install Husky and configure git hooks

if ! command -v bun &> /dev/null; then
    echo "❌ bun not found. Install bun first."
    exit 1
fi

echo "📦 Installing Husky..."
bun add -d husky

echo "🪝 Initializing git hooks..."
bun exec husky install

echo "✅ Git hooks configured!"
echo "Pre-push checks will run automatically on 'git push'"
