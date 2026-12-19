import { useState } from "react";
import { useLocalStorage } from "../../hooks/useLocalStorage";

export function EulaDialog() {
  const [eulaAccepted, setEulaAccepted] = useLocalStorage(
    "eula-accepted",
    false,
  );
  const [scrolledToBottom, setScrolledToBottom] = useState(false);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const element = e.currentTarget;
    const isAtBottom =
      element.scrollHeight - element.scrollTop <= element.clientHeight + 10;
    setScrolledToBottom(isAtBottom);
  };

  const handleAccept = () => {
    setEulaAccepted(true);
  };

  if (eulaAccepted) {
    return null;
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0, 0, 0, 0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
      }}
    >
      <div
        style={{
          backgroundColor: "var(--color-surface)",
          borderRadius: "8px",
          border: "1px solid var(--color-border)",
          display: "flex",
          flexDirection: "column",
          width: "90%",
          maxWidth: "600px",
          maxHeight: "90vh",
          boxShadow: "0 20px 60px rgba(0, 0, 0, 0.3)",
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: "24px",
            borderBottom: "1px solid var(--color-border)",
          }}
        >
          <h2
            style={{
              margin: "0 0 8px 0",
              fontSize: "20px",
              fontWeight: "600",
            }}
          >
            End User License Agreement
          </h2>
          <p
            style={{
              margin: 0,
              fontSize: "12px",
              color: "var(--color-text-secondary)",
            }}
          >
            Maschine Agent Instrument - Beta Software
          </p>
        </div>

        {/* Content */}
        <div
          onScroll={handleScroll}
          style={{
            flex: 1,
            overflow: "auto",
            padding: "24px",
            fontSize: "12px",
            lineHeight: "1.6",
            color: "var(--color-text)",
          }}
        >
          <h3 style={{ marginTop: 0 }}>1. BETA SOFTWARE NOTICE</h3>
          <p>
            This software is provided as BETA (pre-release) and is NOT
            PRODUCTION-READY. By using this software, you acknowledge that
            features may change, the software may contain bugs, and data loss
            may occur.{" "}
            <strong>You use this software entirely at your own risk.</strong>
          </p>

          <h3>2. LICENSE GRANT</h3>
          <p>
            You are granted a non-exclusive, non-transferable license to use
            this software for personal, non-commercial purposes. You may not
            distribute, sell, or modify the software.
          </p>

          <h3>3. DISCLAIMER OF WARRANTIES</h3>
          <p>
            This software is provided "AS IS" without warranties of any kind. We
            do not guarantee that the software will meet your needs, work with
            your hardware, or be bug-free.
          </p>

          <h3>4. LIMITATION OF LIABILITY</h3>
          <p>
            We shall not be liable for any damages arising from use of this
            software, including loss of data, loss of profits, or hardware
            damage.
          </p>

          <h3>5. CONSUMER PROTECTION RIGHTS</h3>
          <p>
            Nothing in this agreement limits your EU consumer protection rights,
            including your right to withdraw within 14 days and your GDPR data
            protection rights.
          </p>

          <h3>6. DATA PRIVACY & GDPR</h3>
          <p>
            This software:
            <br />
            ✓ Does NOT collect personal data
            <br />
            ✓ Does NOT track usage
            <br />
            ✓ Does NOT send data to servers
            <br />✓ Runs entirely on your computer
          </p>

          <h3>7. QUICK SUMMARY</h3>
          <p>
            You can use this free beta software. You own the patterns you
            create. We're not responsible if something breaks. This is beta
            software with no guarantees. All EU consumer rights apply.
          </p>

          <p
            style={{
              fontSize: "11px",
              color: "var(--color-text-secondary)",
              marginTop: "24px",
            }}
          >
            For the full EULA, see: EULA.md in the application directory
          </p>
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "16px 24px",
            borderTop: "1px solid var(--color-border)",
            display: "flex",
            gap: "12px",
            justifyContent: "flex-end",
          }}
        >
          {!scrolledToBottom && (
            <p
              style={{
                margin: 0,
                fontSize: "12px",
                color: "var(--color-text-secondary)",
                flex: 1,
              }}
            >
              ↓ Scroll to bottom to accept
            </p>
          )}

          <button
            onClick={handleAccept}
            disabled={!scrolledToBottom}
            style={{
              padding: "8px 20px",
              backgroundColor: scrolledToBottom
                ? "var(--color-accent)"
                : "var(--color-surface-secondary)",
              color: scrolledToBottom ? "#fff" : "var(--color-text-secondary)",
              border: "none",
              borderRadius: "6px",
              fontSize: "13px",
              fontWeight: "500",
              cursor: scrolledToBottom ? "pointer" : "not-allowed",
              transition: "all 0.2s",
            }}
          >
            I Accept
          </button>
        </div>
      </div>
    </div>
  );
}
