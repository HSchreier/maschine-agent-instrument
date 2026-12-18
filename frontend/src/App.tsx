import { useState } from "react";

// Sidecar backend, spawned by the Rust shell on startup - see src-tauri/src/lib.rs.
// HTTP (not HTTPS) is intentional: this is loopback-only traffic to a process we spawned
// ourselves, never leaves the machine, and never carries a real network identity to spoof.
const BACKEND_URL = "http://127.0.0.1:8765";

function App() {
  const [status, setStatus] = useState<string>("not checked");
  const [pattern, setPattern] = useState<string>("");

  async function checkStatus() {
    setStatus("checking...");
    try {
      // nosemgrep: loopback sidecar call, see BACKEND_URL comment above
      const res = await fetch(`${BACKEND_URL}/api/v1/status`);
      const body = await res.json();
      setStatus(JSON.stringify(body));
    } catch (e) {
      setStatus(`error: ${e}`);
    }
  }

  async function generatePattern() {
    setPattern("generating...");
    try {
      // nosemgrep: loopback sidecar call, see BACKEND_URL comment above
      const res = await fetch(`${BACKEND_URL}/api/v1/patterns/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ style: "techno", tempo: 128, seed: 42 }),
      });
      const body = await res.json();
      setPattern(JSON.stringify(body, null, 2));
    } catch (e) {
      setPattern(`error: ${e}`);
    }
  }

  return (
    <div style={{ padding: 24, fontFamily: "monospace" }}>
      <h1>Maschine Agent Instrument — sidecar bridge check</h1>
      <p>This is a temporary proof-of-bridge screen, not the real UI.</p>

      <button onClick={checkStatus}>Check backend status</button>
      <pre>{status}</pre>

      <button onClick={generatePattern}>
        Generate pattern (techno, seed 42)
      </button>
      <pre>{pattern}</pre>
    </div>
  );
}

export default App;
