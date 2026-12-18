"""PyInstaller entry point for the Tauri sidecar. Not used by tests or `uvicorn app.main:app --reload`."""

import sys

print("1: starting imports", flush=True)
import uvicorn

print("2: uvicorn imported", flush=True)
from app.main import app

print("3: app imported", flush=True)

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8765
    print(f"4: calling uvicorn.run on port {port}", flush=True)
    uvicorn.run(app, host="127.0.0.1", port=port, log_level="info")
    print("5: uvicorn.run returned (should not happen while serving)", flush=True)
