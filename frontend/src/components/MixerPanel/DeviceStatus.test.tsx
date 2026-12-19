import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { DeviceStatus } from "./DeviceStatus";

describe("DeviceStatus", () => {
  it("renders status labels", () => {
    render(<DeviceStatus />);
    expect(screen.getByText(/Backend/i)).toBeInTheDocument();
    expect(screen.getByText(/MCP Support/i)).toBeInTheDocument();
    expect(screen.getByText(/Protocol/i)).toBeInTheDocument();
  });

  it("shows connected status", () => {
    render(<DeviceStatus />);
    expect(screen.getByText("Connected")).toBeInTheDocument();
  });

  it("shows Desktop when MCP not available", () => {
    render(<DeviceStatus isMcpAvailable={false} />);
    expect(screen.getByText("Desktop")).toBeInTheDocument();
  });

  it("shows Maschine+ when MCP available", () => {
    render(<DeviceStatus isMcpAvailable={true} />);
    expect(screen.getByText("Maschine+")).toBeInTheDocument();
  });

  it("shows protocol as MIDI v1.0", () => {
    render(<DeviceStatus />);
    expect(screen.getByText("MIDI v1.0")).toBeInTheDocument();
  });

  it("renders status indicators", () => {
    render(<DeviceStatus />);
    const indicators = screen.queryAllByText("●");
    const diamonds = screen.queryAllByText("◆");
    expect(indicators.length).toBeGreaterThan(0);
    expect(diamonds.length).toBeGreaterThan(0);
  });
});
