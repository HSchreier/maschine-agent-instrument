import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import App from "./App";

describe("App (sidecar bridge check)", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("shows backend status after clicking the check button", async () => {
    vi.mocked(fetch).mockResolvedValueOnce({
      json: async () => ({ status: "ok" }),
    } as Response);

    render(<App />);
    await userEvent.click(screen.getByText("Check backend status"));

    await waitFor(() => {
      expect(screen.getByText('{"status":"ok"}')).toBeInTheDocument();
    });
    expect(fetch).toHaveBeenCalledWith("http://127.0.0.1:8765/api/v1/status");
  });

  it("shows an error message when the backend is unreachable", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError("Load failed"));

    render(<App />);
    await userEvent.click(screen.getByText("Check backend status"));

    await waitFor(() => {
      expect(
        screen.getByText(/error: TypeError: Load failed/),
      ).toBeInTheDocument();
    });
  });

  it("generates a pattern and displays the resulting grid", async () => {
    const pattern = {
      style: "techno",
      tempo: 128,
      seed: 42,
      instruments: ["kick"],
      grid: [[70, 0]],
    };
    vi.mocked(fetch).mockResolvedValueOnce({
      json: async () => pattern,
    } as Response);

    render(<App />);
    await userEvent.click(
      screen.getByText("Generate pattern (techno, seed 42)"),
    );

    await waitFor(() => {
      expect(screen.getByText(/"seed": 42/)).toBeInTheDocument();
    });
    expect(fetch).toHaveBeenCalledWith(
      "http://127.0.0.1:8765/api/v1/patterns/generate",
      expect.objectContaining({ method: "POST" }),
    );
  });
});
