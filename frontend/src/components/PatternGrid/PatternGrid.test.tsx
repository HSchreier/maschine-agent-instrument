import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { PatternGrid } from "./PatternGrid";
import type { Pattern } from "../../types";

describe("PatternGrid", () => {
  it("shows placeholder when pattern is null", () => {
    render(<PatternGrid pattern={null} />);
    expect(screen.getByText(/No pattern yet/i)).toBeInTheDocument();
  });

  it("shows loading state", () => {
    render(<PatternGrid pattern={null} isLoading={true} />);
    expect(screen.getByText(/Generating pattern/i)).toBeInTheDocument();
  });

  it("renders grid with correct dimensions", () => {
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
      grid: Array(8).fill(Array(16).fill(64)),
    };

    const { container } = render(<PatternGrid pattern={mockPattern} />);

    // Should render 8 rows × 16 columns = 128 cells
    const cells = container.querySelectorAll('[class*="gridCell"]');
    expect(cells.length).toBeGreaterThanOrEqual(128);
  });

  it("renders with varied velocities", () => {
    const grid = Array(8)
      .fill(null)
      .map((_, row) =>
        Array(16)
          .fill(null)
          .map((_, col) => (row + col) * 8),
      );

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
      grid,
    };

    render(<PatternGrid pattern={mockPattern} />);

    // Pattern should be rendered without errors
    expect(screen.queryByText(/Empty pattern/i)).not.toBeInTheDocument();
  });

  it("shows empty pattern message for empty grid", () => {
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
      grid: [],
    };

    render(<PatternGrid pattern={mockPattern} />);
    expect(screen.getByText(/Empty pattern/i)).toBeInTheDocument();
  });
});
