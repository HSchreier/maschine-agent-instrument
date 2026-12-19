import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { beforeEach, afterEach, vi } from "vitest";

// Mock AudioContext
class MockAudioContext {
  createOscillator() {
    return {};
  }
  createGain() {
    return { gain: { value: 0 } };
  }
  destination = {};
  close() {
    return Promise.resolve();
  }
  resume() {
    return Promise.resolve();
  }
}

window.AudioContext = MockAudioContext as any;
(window as any).webkitAudioContext = MockAudioContext;

// Mock fetch with proper response object
(globalThis as any).fetch = vi.fn((url: string) => {
  // Reject for unreachable endpoints
  if (url.includes("9999")) {
    return Promise.reject(new Error("Failed to fetch"));
  }
  return Promise.resolve({
    ok: true,
    status: 200,
    json: () => Promise.resolve({}),
    text: () => Promise.resolve(""),
  } as Response);
});

// Mock service APIs with validation
vi.mock("./services/api", () => {
  const validStyles = ["techno", "house", "tech_house", "minimal", "dnb"];

  return {
    checkStatus: vi.fn(() => Promise.resolve({ status: "ok" })),

    generatePattern: vi.fn((req) => {
      // Validate style
      if (!validStyles.includes(req.style)) {
        return Promise.reject(new Error(`Invalid style: ${req.style}`));
      }
      // Validate tempo
      if (req.tempo < 20 || req.tempo > 300) {
        return Promise.reject(new Error(`Invalid tempo: ${req.tempo}`));
      }
      return Promise.resolve({
        style: req.style,
        tempo: req.tempo,
        seed: req.seed || 42,
        grid: Array(8).fill(Array(16).fill(0)),
      });
    }),

    getExpansions: vi.fn((params) => {
      const limit = params?.limit || 10;
      return Promise.resolve({
        total: 114,
        count: Math.min(limit, 10),
        limit: limit,
        offset: params?.offset || 0,
        results: Array(Math.min(limit, 10)).fill({
          id: "exp1",
          name: "Test Expansion",
          type: "drum_kit",
        }),
      });
    }),

    generateGuide: vi.fn(() =>
      Promise.resolve({
        steps: [
          {
            step: 1,
            action: "Select pattern",
            details: "Choose a pattern style",
          },
          {
            step: 2,
            action: "Adjust pattern",
            details: "Fine-tune the pattern",
          },
        ],
        total_steps: 2,
      }),
    ),

    getHardwareDevices: vi.fn(() =>
      Promise.resolve({
        devices: [{ id: "dev1", name: "Maschine+", connected: true }],
      }),
    ),

    sendPatternToMaschine: vi.fn(() =>
      Promise.resolve({
        success: true,
        message: "Pattern sent",
      }),
    ),

    refreshHardwareDevices: vi.fn(() =>
      Promise.resolve({
        devices: [{ id: "dev1", name: "Maschine+", connected: true }],
      }),
    ),

    handleApiError: vi.fn((err: any) =>
      typeof err === "string" ? err : "Unknown error",
    ),
  };
});

// Mock MidiSequencer
vi.mock("./services/MidiSequencer", () => ({
  MidiSequencer: class {
    noteOn() {}
    noteOff() {}
    stop() {}
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
