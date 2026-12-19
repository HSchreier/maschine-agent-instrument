import React from "react";
import { errorService, ErrorCode } from "../services/errorService";
import { ErrorAlert } from "./common/ErrorAlert";

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
  errorInfo: React.ErrorInfo | null;
}

export class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null,
    };
  }

  static getDerivedStateFromError(_error: Error): Partial<State> {
    return { hasError: true };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    this.setState({
      error,
      errorInfo,
    });

    errorService.critical({
      code: ErrorCode.UNKNOWN,
      message: `Unhandled render error: ${error.message}`,
      context: {
        component: errorInfo.componentStack,
        message: error.message,
      },
      stack: error.stack,
    });

    // Log to console for debugging
    console.error("ErrorBoundary caught error:", error, errorInfo);
  }

  handleReset = () => {
    this.setState({
      hasError: false,
      error: null,
      errorInfo: null,
    });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      return (
        <div style={{ padding: "20px", maxWidth: "600px", margin: "0 auto" }}>
          <ErrorAlert
            type="error"
            title="Unexpected Error"
            message={
              this.state.error.message ||
              "An unexpected error occurred. Try restarting the app."
            }
            actions={[
              {
                label: "Try Again",
                onClick: this.handleReset,
                variant: "primary",
              },
            ]}
          />

          {import.meta.env.DEV && this.state.errorInfo && (
            <details
              style={{
                marginTop: "20px",
                whiteSpace: "pre-wrap",
                fontSize: "12px",
              }}
            >
              <summary style={{ cursor: "pointer", fontWeight: "bold" }}>
                Technical Details (Development Only)
              </summary>
              <div
                style={{
                  marginTop: "10px",
                  background: "#f5f5f5",
                  padding: "10px",
                  borderRadius: "4px",
                }}
              >
                <div>Message: {this.state.error?.message}</div>
                <div style={{ marginTop: "10px" }}>Stack:</div>
                <div style={{ color: "#d32f2f" }}>
                  {this.state.error?.stack}
                </div>
                <div style={{ marginTop: "10px" }}>Component Stack:</div>
                <div style={{ color: "#1976d2" }}>
                  {this.state.errorInfo.componentStack}
                </div>
              </div>
            </details>
          )}
        </div>
      );
    }

    return this.props.children;
  }
}
