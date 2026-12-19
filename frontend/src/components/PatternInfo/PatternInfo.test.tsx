import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PatternInfo } from "./PatternInfo";
import type { Pattern } from "../../types";

describe("PatternInfo", () => {
  it("renders nothing when pattern is null", () => {
    const { container } = render(<PatternInfo pattern={null} />);
    expect(container.firstChild).toBeNull();
  });

  it("displays pattern metadata", () => {
    const mockPattern: Pattern = {
      style: "techno",
      tempo: 120,
      seed: 123,
      instruments: [
        "kick",
        "snare",
        "clap",
        "tom",
        "perc",
        "closed_hat",
        "open_hat",
        "bass",
      ],
      grid: Array(8).fill(Array(16).fill(0)),
    };

    render(<PatternInfo pattern={mockPattern} />);

    expect(screen.getByText(/techno/i)).toBeInTheDocument();
    expect(screen.getByText(/120 BPM/i)).toBeInTheDocument();
    expect(screen.getByText(/123/)).toBeInTheDocument();
    expect(screen.getByText(/8×16/)).toBeInTheDocument();
  });

  it("displays different styles correctly", () => {
    const mockPattern: Pattern = {
      style: "house",
      tempo: 128,
      seed: 456,
      instruments: [
        "kick",
        "snare",
        "clap",
        "tom",
        "perc",
        "closed_hat",
        "open_hat",
        "bass",
      ],
      grid: Array(8).fill(Array(16).fill(0)),
    };

    render(<PatternInfo pattern={mockPattern} />);

    expect(screen.getByText(/house/i)).toBeInTheDocument();
    expect(screen.getByText(/128 BPM/i)).toBeInTheDocument();
  });

  it("displays all required fields", () => {
    const mockPattern: Pattern = {
      style: "dnb",
      tempo: 170,
      seed: 789,
      instruments: [
        "kick",
        "snare",
        "clap",
        "tom",
        "perc",
        "closed_hat",
        "open_hat",
        "bass",
      ],
      grid: Array(8).fill(Array(16).fill(0)),
    };

    render(<PatternInfo pattern={mockPattern} />);

    // Check for all labels
    expect(screen.getByText(/Style/i)).toBeInTheDocument();
    expect(screen.getByText(/Tempo/i)).toBeInTheDocument();
    expect(screen.getByText(/Seed/i)).toBeInTheDocument();
    expect(screen.getByText(/Steps/i)).toBeInTheDocument();
  });
});
