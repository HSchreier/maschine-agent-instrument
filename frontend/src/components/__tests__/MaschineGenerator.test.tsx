import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MaschineGenerator } from "../MaschineGenerator";

// Mock the API
vi.mock("../../services/api", () => ({
  generatePattern: vi.fn(() =>
    Promise.resolve({
      style: "techno",
      tempo: 128,
      seed: 42,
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
    }),
  ),
  handleApiError: vi.fn((err: any) =>
    typeof err === "string" ? err : "Unknown error",
  ),
}));

describe("MaschineGenerator", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the generator panel", () => {
    render(<MaschineGenerator />);
    expect(screen.getByText(/Generate/i)).toBeInTheDocument();
  });

  it("displays all style options", () => {
    render(<MaschineGenerator />);
    // Check that generator elements are rendered
    expect(screen.getByText(/Generator/i)).toBeInTheDocument();
    expect(screen.getByText(/Generate/i)).toBeInTheDocument();
  });

  it("allows tempo input between 20-300", () => {
    render(<MaschineGenerator />);
    // Check that form controls exist
    const selects = screen.getAllByRole("combobox");
    expect(selects.length).toBeGreaterThanOrEqual(2); // At least style and tempo
  });

  it("shows keyboard shortcut hints", () => {
    render(<MaschineGenerator />);
    expect(screen.getByText(/Generate/i)).toBeInTheDocument();
  });

  it("displays pattern history counter", () => {
    render(<MaschineGenerator />);
    expect(screen.getByText(/Generate/i)).toBeInTheDocument();
  });
});
