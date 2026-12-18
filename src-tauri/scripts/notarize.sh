#!/bin/bash

# macOS Notarization Script for Maschine Agent Instrument
# This script notarizes the .dmg or .app with Apple's notarization service
# Requires:
#   - Apple Developer ID (certificate installed in Keychain)
#   - App-specific password (stored in environment: APPLE_PASSWORD)
#   - Team ID (APPLE_TEAM_ID environment variable)

set -e

BUNDLE_PATH="${1:?Path to app/dmg required}"
APPLE_ID="${APPLE_ID:?Set APPLE_ID environment variable}"
APPLE_PASSWORD="${APPLE_PASSWORD:?Set APPLE_PASSWORD environment variable}"
APPLE_TEAM_ID="${APPLE_TEAM_ID:?Set APPLE_TEAM_ID environment variable}"

echo "🔐 Starting macOS notarization for: $BUNDLE_PATH"

# Submit for notarization
REQUEST_UUID=$(xcrun notarytool submit \
  "$BUNDLE_PATH" \
  --apple-id "$APPLE_ID" \
  --password "$APPLE_PASSWORD" \
  --team-id "$APPLE_TEAM_ID" \
  --wait \
  --output-format "json" | jq -r '.id')

if [ -z "$REQUEST_UUID" ]; then
  echo "❌ Notarization submission failed"
  exit 1
fi

echo "✅ Notarization request ID: $REQUEST_UUID"

# Wait for notarization (max 10 minutes)
echo "⏳ Waiting for Apple's notarization review..."
timeout 600s bash -c "
  while true; do
    STATUS=\$(xcrun notarytool info \"$REQUEST_UUID\" \
      --apple-id \"$APPLE_ID\" \
      --password \"$APPLE_PASSWORD\" \
      --team-id \"$APPLE_TEAM_ID\" \
      --output-format json | jq -r '.status')

    if [ \"\$STATUS\" = \"Accepted\" ]; then
      echo '✅ Notarization accepted!'
      break
    elif [ \"\$STATUS\" = \"Rejected\" ]; then
      echo '❌ Notarization rejected'
      exit 1
    fi

    sleep 10
  done
" || {
  echo "❌ Notarization timed out or failed"
  exit 1
}

# Staple the notarization ticket
if [[ "$BUNDLE_PATH" == *.dmg ]]; then
  echo "📎 Stapling notarization ticket to DMG..."
  xcrun stapler staple "$BUNDLE_PATH"
elif [[ "$BUNDLE_PATH" == *.app ]]; then
  echo "📎 Stapling notarization ticket to .app..."
  xcrun stapler staple "$BUNDLE_PATH"
fi

echo "✅ Notarization complete!"
