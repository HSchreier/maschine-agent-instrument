#!/usr/bin/env bash
# Builds the backend as a PyInstaller --onedir sidecar and copies it into
# src-tauri/resources/mai-backend for Tauri to bundle. See memory entry
# "pyinstaller-macos-gatekeeper" for why --onedir (not --onefile) and why
# ad-hoc codesigning here - real signing/notarization still needed before
# distribution, this script is for local dev/CI builds only.
set -euo pipefail

cd "$(dirname "$0")"

if [ ! -d venv ]; then
  echo "No venv found - run: python -m venv venv && source venv/bin/activate && pip install -r requirements-build.txt" >&2
  exit 1
fi

source venv/bin/activate
pip install -q -r requirements-build.txt

rm -rf build dist mai-backend.spec
pyinstaller --onedir --name mai-backend --distpath dist --workpath build --specpath . sidecar_entry.py

if [[ "$(uname)" == "Darwin" ]]; then
  echo "Ad-hoc codesigning (dev only - real distribution needs Developer ID + notarization)"
  codesign --force --deep -s - dist/mai-backend/mai-backend
fi

RESOURCES_DIR="../src-tauri/resources"
mkdir -p "$RESOURCES_DIR"
rm -rf "$RESOURCES_DIR/mai-backend"
cp -R dist/mai-backend "$RESOURCES_DIR/mai-backend"

echo "Built and copied to src-tauri/resources/mai-backend"
