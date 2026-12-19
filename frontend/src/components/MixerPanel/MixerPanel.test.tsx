import { describe, it, expect } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MixerPanel } from "./MixerPanel";

describe("MixerPanel", () => {
  it("renders with mixer title", () => {
    render(<MixerPanel />);
    expect(screen.getByText(/🎚️ Mixer/i)).toBeInTheDocument();
  });

  it("renders all 8 channels", () => {
    render(<MixerPanel />);
    expect(screen.getByText("Kick")).toBeInTheDocument();
    expect(screen.getByText("Snare")).toBeInTheDocument();
    expect(screen.getByText("Clap")).toBeInTheDocument();
    expect(screen.getByText("Tom")).toBeInTheDocument();
    expect(screen.getByText("Perc")).toBeInTheDocument();
    expect(screen.getByText("Hat C")).toBeInTheDocument();
    expect(screen.getByText("Hat O")).toBeInTheDocument();
    expect(screen.getByText("Bass")).toBeInTheDocument();
  });

  it("shows MCP+ badge when available", () => {
    render(<MixerPanel isMcpAvailable={true} />);
    expect(screen.getByText("MCP+")).toBeInTheDocument();
  });

  it("does not show MCP+ badge when unavailable", () => {
    render(<MixerPanel isMcpAvailable={false} />);
    expect(screen.queryByText("MCP+")).not.toBeInTheDocument();
  });

  it("renders device status", () => {
    render(<MixerPanel />);
    expect(screen.getByText(/Backend/i)).toBeInTheDocument();
    expect(screen.getByText(/MCP Support/i)).toBeInTheDocument();
    expect(screen.getByText(/Protocol/i)).toBeInTheDocument();
  });

  it("has reset button", () => {
    render(<MixerPanel />);
    const resetBtn = screen.getByRole("button", { name: /Reset/i });
    expect(resetBtn).toBeInTheDocument();
  });

  it("renders faders for each channel", () => {
    render(<MixerPanel />);
    const faders = screen.getAllByRole("slider");
    expect(faders.length).toBe(8);
  });

  it("allows adjusting channel levels", () => {
    render(<MixerPanel />);
    const faders = screen.getAllByRole("slider");

    fireEvent.change(faders[0], { target: { value: "100" } });
    expect((faders[0] as HTMLInputElement).value).toBe("100");
  });

  it("resets all channels on reset button click", () => {
    render(<MixerPanel />);
    const faders = screen.getAllByRole("slider");

    // Change first fader
    fireEvent.change(faders[0], { target: { value: "100" } });
    expect((faders[0] as HTMLInputElement).value).toBe("100");

    // Click reset
    const resetBtn = screen.getByRole("button", { name: /Reset/i });
    fireEvent.click(resetBtn);

    // All faders should be back to 64
    faders.forEach((fader) => {
      expect((fader as HTMLInputElement).value).toBe("64");
    });
  });
});
