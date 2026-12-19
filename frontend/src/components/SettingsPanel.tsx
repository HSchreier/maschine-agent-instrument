import { useState, useEffect } from "react";
import { useTheme } from "../hooks/useTheme";
import { usePatternHistory } from "../hooks/usePatternHistory";
import { Toggle } from "./common/Toggle";
import { StatusIndicator } from "./common/StatusIndicator";
import type { Status } from "./common/StatusIndicator";
import { Button, Stack } from "./common";
import "./SettingsPanel.css";

export function SettingsPanel() {
  const { theme, setTheme, actualTheme } = useTheme();
  const patternHistory = usePatternHistory();
  const [backendStatus, setBackendStatus] = useState<Status>("checking");
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    const checkBackend = async () => {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 2000);
        const response = await fetch("http://localhost:8765/api/v1/status", {
          signal: controller.signal,
        });
        clearTimeout(timeout);
        setBackendStatus(response.ok ? "connected" : "disconnected");
      } catch {
        setBackendStatus("disconnected");
      }
    };

    checkBackend();
    const interval = setInterval(checkBackend, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleClearHistory = () => {
    patternHistory.clear();
    setShowClearConfirm(false);
  };

  return (
    <div className="settings-panel">
      <div className="settings-header">
        <h2>⚙️ Settings</h2>
        <p>Customize your experience</p>
      </div>

      <Stack gap="lg">
        {/* Theme Section */}
        <section className="settings-section">
          <h3>🌓 Appearance</h3>
          <div className="settings-option">
            <Toggle
              label="Theme"
              checked={actualTheme === "dark"}
              onChange={(e) => setTheme(e.target.checked ? "dark" : "light")}
              onLabel="Dark"
              offLabel="Light"
            />
            <p className="settings-description">
              {theme === "system"
                ? "(Following system preference)"
                : `(${theme} mode)`}
            </p>
          </div>
        </section>

        {/* Backend Section */}
        <section className="settings-section">
          <h3>🔌 Backend</h3>
          <StatusIndicator status={backendStatus} label="Pattern Engine" />
        </section>

        {/* Pattern History Section */}
        <section className="settings-section">
          <h3>📜 Pattern History</h3>
          <div className="settings-option">
            <p className="settings-description">
              Stored patterns: <strong>{patternHistory.historyCount}</strong>{" "}
              (max 5)
            </p>
            {patternHistory.historyCount > 0 && (
              <>
                {showClearConfirm ? (
                  <Stack direction="row" gap="md">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleClearHistory}
                    >
                      Confirm Clear
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => setShowClearConfirm(false)}
                    >
                      Cancel
                    </Button>
                  </Stack>
                ) : (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setShowClearConfirm(true)}
                  >
                    🗑️ Clear History
                  </Button>
                )}
              </>
            )}
          </div>
        </section>

        {/* Help Section */}
        <section className="settings-section">
          <h3>⌨️ Keyboard Shortcuts</h3>
          <table className="shortcuts-table">
            <tbody>
              <tr>
                <td className="shortcut-key">Cmd+G</td>
                <td className="shortcut-desc">Generate pattern</td>
              </tr>
              <tr>
                <td className="shortcut-key">Cmd+Z</td>
                <td className="shortcut-desc">Undo to previous</td>
              </tr>
              <tr>
                <td className="shortcut-key">Cmd+R</td>
                <td className="shortcut-desc">Re-roll current</td>
              </tr>
              <tr>
                <td className="shortcut-key">Tab</td>
                <td className="shortcut-desc">Navigate controls</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* About Section */}
        <section className="settings-section">
          <h3>ℹ️ About</h3>
          <div className="about-content">
            <p>
              <strong>Maschine Agent Instrument</strong>
              <br />
              v0.2.0
            </p>
            <p className="settings-description">
              A native desktop app for creating drum patterns with AI
              assistance.
            </p>
            <p className="settings-description">
              Support:{" "}
              <a href="mailto:helmut@privatefunction.net">
                helmut@privatefunction.net
              </a>
            </p>
            <p className="settings-description">
              <a
                href="https://github.com/HSchreier/maschine-agent-instrument"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub Repository →
              </a>
            </p>
          </div>
        </section>
      </Stack>
    </div>
  );
}
