import "./StatusIndicator.css";

export type Status = "connected" | "disconnected" | "checking";

interface StatusIndicatorProps {
  status: Status;
  label?: string;
}

export function StatusIndicator({
  status,
  label = "Backend",
}: StatusIndicatorProps) {
  const getStatusText = () => {
    switch (status) {
      case "connected":
        return "Connected";
      case "disconnected":
        return "Disconnected";
      case "checking":
        return "Checking...";
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case "connected":
        return "🟢";
      case "disconnected":
        return "🔴";
      case "checking":
        return "🟡";
    }
  };

  return (
    <div className={`status-indicator status-${status}`}>
      <span className="status-icon">{getStatusIcon()}</span>
      <div className="status-content">
        <span className="status-label">{label}</span>
        <span className="status-text">{getStatusText()}</span>
      </div>
    </div>
  );
}
