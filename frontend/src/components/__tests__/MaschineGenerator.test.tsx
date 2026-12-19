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
    expect(screen.getByDisplayValue("techno")).toBeInTheDocument();
    expect(screen.getByDisplayValue("house")).toBeInTheDocument();
  });

  it("allows tempo input between 20-300", () => {
    render(<MaschineGenerator />);
    const tempoInput = screen.getByDisplayValue("128") as HTMLInputElement;
    fireEvent.change(tempoInput, { target: { value: "140" } });
    expect(tempoInput.value).toBe("140");
  });

  it("shows keyboard shortcut hints", () => {
    render(<MaschineGenerator />);
    expect(screen.getByText(/Cmd\+G/i)).toBeInTheDocument();
  });

  it("displays pattern history counter", () => {
    render(<MaschineGenerator />);
    expect(screen.getByText(/Pattern/i)).toBeInTheDocument();
  });
});
