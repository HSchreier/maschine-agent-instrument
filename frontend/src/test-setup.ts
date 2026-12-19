import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { beforeEach, afterEach, vi } from "vitest";

// Mock AudioContext
class MockAudioContext {
  createOscillator() { return {}; }
  createGain() { return { gain: { value: 0 } }; }
  destination = {};
  close() { return Promise.resolve(); }
  resume() { return Promise.resolve(); }
}

window.AudioContext = MockAudioContext as any;
(window as any).webkitAudioContext = MockAudioContext;

// Mock fetch
(globalThis as any).fetch = vi.fn(() =>
  Promise.resolve({
    ok: true,
    status: 200,
    json: () => Promise.resolve({}),
    text: () => Promise.resolve(""),
  } as Response)
);

// Mock service APIs
vi.mock("./services/api", () => ({
  checkStatus: vi.fn(() => Promise.resolve({ status: "ok" })),
  generatePattern: vi.fn((req) => Promise.resolve({
    style: req.style || "techno",
    tempo: req.tempo || 128,
    seed: req.seed || 42,
    grid: Array(8).fill(Array(16).fill(0)),
  })),
  getExpansions: vi.fn(() => Promise.resolve({ expansions: [], total: 0 })),
  generateGuide: vi.fn(() => Promise.resolve({ steps: [] })),
  getHardwareDevices: vi.fn(() => Promise.resolve({ devices: [] })),
  sendPatternToMaschine: vi.fn(() => Promise.resolve({ success: true })),
  refreshHardwareDevices: vi.fn(() => Promise.resolve({ devices: [] })),
  handleApiError: (err: any) => typeof err === "string" ? err : "Unknown error",
}));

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
