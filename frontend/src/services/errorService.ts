/**
 * Error Logging & Tracking Service
 * Centralized error handling with categorization and user messaging
 */

export const ErrorCode = {
  // Backend Connection
  BACKEND_UNREACHABLE: "BACKEND_UNREACHABLE",
  BACKEND_STARTUP_FAILED: "BACKEND_STARTUP_FAILED",

  // Network / Timeout
  REQUEST_TIMEOUT: "REQUEST_TIMEOUT",
  NETWORK_ERROR: "NETWORK_ERROR",

  // API Errors
  INVALID_REQUEST: "INVALID_REQUEST",
  SERVER_ERROR: "SERVER_ERROR",
  NOT_FOUND: "NOT_FOUND",

  // Validation
  VALIDATION_ERROR: "VALIDATION_ERROR",
  REQUIRED_FIELD: "REQUIRED_FIELD",

  // Hardware
  HARDWARE_NOT_FOUND: "HARDWARE_NOT_FOUND",
  HARDWARE_DISCONNECTED: "HARDWARE_DISCONNECTED",
  HARDWARE_PERMISSION_DENIED: "HARDWARE_PERMISSION_DENIED",

  // Features
  PATTERN_GENERATION_FAILED: "PATTERN_GENERATION_FAILED",
  EXPANSION_LOAD_FAILED: "EXPANSION_LOAD_FAILED",
  GUIDE_GENERATION_FAILED: "GUIDE_GENERATION_FAILED",
  PATTERN_SEND_FAILED: "PATTERN_SEND_FAILED",

  // Unknown
  UNKNOWN: "UNKNOWN",
} as const;

export type ErrorCode = (typeof ErrorCode)[keyof typeof ErrorCode];

export interface ErrorLog {
  id: string;
  timestamp: number;
  level: "info" | "warning" | "error" | "critical";
  code: ErrorCode;
  message: string;
  context?: Record<string, any>;
  userMessage: string;
  stack?: string;
}

const USER_MESSAGES: Record<
  (typeof ErrorCode)[keyof typeof ErrorCode],
  string
> = {
  [ErrorCode.BACKEND_UNREACHABLE]:
    "Cannot connect to pattern engine. Is the app running?",
  [ErrorCode.BACKEND_STARTUP_FAILED]:
    "Failed to start pattern engine. Try restarting the app.",
  [ErrorCode.REQUEST_TIMEOUT]:
    "Request took too long. Backend may be unresponsive.",
  [ErrorCode.NETWORK_ERROR]: "Network connection lost. Check your connection.",
  [ErrorCode.INVALID_REQUEST]:
    "Invalid request. Check your input and try again.",
  [ErrorCode.SERVER_ERROR]:
    "Backend error occurred. Try again or restart the app.",
  [ErrorCode.NOT_FOUND]: "Resource not found.",
  [ErrorCode.VALIDATION_ERROR]:
    "Invalid input. Check the fields and try again.",
  [ErrorCode.REQUIRED_FIELD]: "This field is required.",
  [ErrorCode.HARDWARE_NOT_FOUND]:
    "No MIDI devices found. Connect a device and try again.",
  [ErrorCode.HARDWARE_DISCONNECTED]:
    "MIDI device was disconnected. Reconnect and try again.",
  [ErrorCode.HARDWARE_PERMISSION_DENIED]:
    "Permission denied. Check MIDI device access.",
  [ErrorCode.PATTERN_GENERATION_FAILED]:
    "Failed to generate pattern. Try again.",
  [ErrorCode.EXPANSION_LOAD_FAILED]: "Failed to load expansions. Try again.",
  [ErrorCode.GUIDE_GENERATION_FAILED]: "Failed to generate guide. Try again.",
  [ErrorCode.PATTERN_SEND_FAILED]:
    "Failed to send pattern to device. Try again.",
  [ErrorCode.UNKNOWN]: "Something went wrong. Please try again.",
};

class ErrorService {
  private logs: ErrorLog[] = [];
  private maxLogs = 100;

  log(params: {
    level: "info" | "warning" | "error" | "critical";
    code: ErrorCode;
    message: string;
    context?: Record<string, any>;
    stack?: string;
  }): void {
    const errorLog: ErrorLog = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      level: params.level,
      code: params.code,
      message: params.message,
      context: params.context,
      userMessage:
        USER_MESSAGES[params.code] || USER_MESSAGES[ErrorCode.UNKNOWN],
      stack: params.stack,
    };

    this.logs.push(errorLog);

    // Keep only recent logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // Log to console in development
    if (import.meta.env.DEV) {
      const style =
        params.level === "critical"
          ? "color: red; font-weight: bold;"
          : "color: orange;";
      console.log(
        `%c[${params.code}] ${params.message}`,
        style,
        params.context,
      );
    }
  }

  error(params: {
    code: ErrorCode;
    message: string;
    context?: Record<string, any>;
    stack?: string;
  }): void {
    this.log({
      level: "error",
      ...params,
    });
  }

  critical(params: {
    code: ErrorCode;
    message: string;
    context?: Record<string, any>;
    stack?: string;
  }): void {
    this.log({
      level: "critical",
      ...params,
    });
  }

  warning(params: {
    code: ErrorCode;
    message: string;
    context?: Record<string, any>;
  }): void {
    this.log({
      level: "warning",
      ...params,
    });
  }

  info(params: {
    code: ErrorCode;
    message: string;
    context?: Record<string, any>;
  }): void {
    this.log({
      level: "info",
      ...params,
    });
  }

  getLogs(level?: string): ErrorLog[] {
    if (!level) return [...this.logs];
    return this.logs.filter((l) => l.level === level);
  }

  getLastError(): ErrorLog | null {
    return this.logs.length > 0 ? this.logs[this.logs.length - 1] : null;
  }

  getErrors(): ErrorLog[] {
    return this.logs.filter(
      (l) => l.level === "error" || l.level === "critical",
    );
  }

  clearLogs(): void {
    this.logs = [];
  }

  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  downloadLogs(): void {
    const data = this.exportLogs();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `mai-errors-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
}

export const errorService = new ErrorService();
