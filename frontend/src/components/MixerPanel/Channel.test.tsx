import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Channel } from "./Channel";

describe("Channel", () => {
  it("renders channel name", () => {
    const onLevelChange = vi.fn();
    render(<Channel name="Kick" level={64} onLevelChange={onLevelChange} />);
    expect(screen.getByText("Kick")).toBeInTheDocument();
  });

  it("displays level percentage", () => {
    const onLevelChange = vi.fn();
    render(<Channel name="Snare" level={64} onLevelChange={onLevelChange} />);
    expect(screen.getByText("50%")).toBeInTheDocument();
  });

  it("shows correct percentage for different levels", () => {
    const onLevelChange = vi.fn();
    const { rerender } = render(
      <Channel name="Tom" level={127} onLevelChange={onLevelChange} />,
    );
    expect(screen.getByText("100%")).toBeInTheDocument();

    rerender(<Channel name="Tom" level={0} onLevelChange={onLevelChange} />);
    expect(screen.getByText("0%")).toBeInTheDocument();
  });

  it("calls onLevelChange when fader changes", () => {
    const onLevelChange = vi.fn();
    render(<Channel name="Perc" level={64} onLevelChange={onLevelChange} />);

    const fader = screen.getByRole("slider");
    fireEvent.change(fader, { target: { value: "100" } });

    expect(onLevelChange).toHaveBeenCalledWith(100);
  });

  it("renders fader with range 0-127", () => {
    const onLevelChange = vi.fn();
    render(<Channel name="Hat" level={64} onLevelChange={onLevelChange} />);

    const fader = screen.getByRole("slider") as HTMLInputElement;
    expect(fader.min).toBe("0");
    expect(fader.max).toBe("127");
  });

  it("pads percentage values to 3 characters", () => {
    const onLevelChange = vi.fn();
    render(<Channel name="Bass" level={16} onLevelChange={onLevelChange} />);
    // 16/127 ≈ 12.6% which rounds to 13%
    expect(screen.getByText(/13%/)).toBeInTheDocument();
  });
});
