import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { GeneratorPanel } from "./GeneratorPanel";

// Mock the API
vi.mock("../../services/api", () => ({
  generatePattern: vi.fn(),
  handleApiError: vi.fn((err: any) =>
    typeof err === "string" ? err : "Unknown error",
  ),
}));

import { generatePattern } from "../../services/api";

describe("GeneratorPanel", () => {
  it("renders with default state", () => {
    render(<GeneratorPanel />);
    expect(screen.getByText("🎛️ Generator")).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: /Style/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("combobox", { name: /Tempo/i }),
    ).toBeInTheDocument();
  });

  it("disables generate button when seed is empty", () => {
    render(<GeneratorPanel />);
    const generateBtn = screen.getByRole("button", { name: /Generate/i });
    expect(generateBtn).toBeDisabled();
  });

  it("enables generate button when seed is filled", async () => {
    render(<GeneratorPanel />);
    const seedInput = screen.getByPlaceholderText(/dawn-breaks/i);
    fireEvent.change(seedInput, { target: { value: "test-seed" } });

    const generateBtn = screen.getByRole("button", { name: /Generate/i });
    expect(generateBtn).not.toBeDisabled();
  });

  it("calls onPatternGenerated when pattern is generated", async () => {
    const mockPattern = {
      style: "techno" as const,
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

    vi.mocked(generatePattern).mockResolvedValue(mockPattern);
    const onPatternGenerated = vi.fn();

    render(<GeneratorPanel onPatternGenerated={onPatternGenerated} />);

    const seedInput = screen.getByPlaceholderText(/dawn-breaks/i);
    fireEvent.change(seedInput, { target: { value: "test-seed" } });

    const generateBtn = screen.getByRole("button", { name: /Generate/i });
    fireEvent.click(generateBtn);

    await waitFor(() => {
      expect(onPatternGenerated).toHaveBeenCalledWith(mockPattern);
    });
  });

  it("calls onError when generation fails", async () => {
    vi.mocked(generatePattern).mockRejectedValue(new Error("API Error"));
    const onError = vi.fn();

    render(<GeneratorPanel onError={onError} />);

    const seedInput = screen.getByPlaceholderText(/dawn-breaks/i);
    fireEvent.change(seedInput, { target: { value: "test-seed" } });

    const generateBtn = screen.getByRole("button", { name: /Generate/i });
    fireEvent.click(generateBtn);

    await waitFor(() => {
      expect(onError).toHaveBeenCalled();
    });
  });

  it("allows clearing the seed input", () => {
    render(<GeneratorPanel />);
    const seedInput = screen.getByPlaceholderText(
      /dawn-breaks/i,
    ) as HTMLInputElement;

    fireEvent.change(seedInput, { target: { value: "test-seed" } });
    expect(seedInput.value).toBe("test-seed");

    const clearBtn = screen.getByRole("button", { name: /Clear/i });
    fireEvent.click(clearBtn);

    expect(seedInput.value).toBe("");
  });
});
