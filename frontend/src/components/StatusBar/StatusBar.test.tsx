import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { StatusBar } from "./StatusBar";

// Mock the hooks
vi.mock("../../hooks/useHardwarePolling", () => ({
  useHardwarePolling: vi.fn(() => ({
    status: "connected",
    selectedDevice: { id: "device-1", name: "Maschine Mk3" },
  })),
}));

vi.mock("../SendPatternButton", () => ({
  SendPatternButton: () => <div data-testid="send-button">Send Button</div>,
}));

describe("StatusBar", () => {
  it("renders status bar", () => {
    const { container } = render(<StatusBar />);
    expect(container.querySelector('[class*="statusBar"]')).toBeInTheDocument();
  });

  it("displays connected status", () => {
    render(<StatusBar />);
    expect(screen.getByText("Connected")).toBeInTheDocument();
  });

  it("displays device name", () => {
    render(<StatusBar />);
    expect(screen.getByText("Maschine Mk3")).toBeInTheDocument();
  });

  it("renders send button", () => {
    render(<StatusBar />);
    expect(screen.getByTestId("send-button")).toBeInTheDocument();
  });

  it("shows connected icon", () => {
    render(<StatusBar />);
    expect(screen.getByText("🔌")).toBeInTheDocument();
  });
});
