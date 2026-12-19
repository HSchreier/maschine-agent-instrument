/**
 * E2E Tests: Maschine Agent Instrument
 * Tests complete user flows across all features
 */

import { describe, it, expect, beforeAll } from "vitest";

const BASE_URL = "http://localhost:1420";
const BACKEND_URL = "http://127.0.0.1:8765";

describe.skip("E2E: Complete User Flows", () => {
  // Skipped: Requires backend server running on localhost:1420 and 127.0.0.1:8765
  // Run with: npm run dev (backend) in separate terminal, then npm test
  beforeAll(async () => {
    // Wait for backend to be ready
    let retries = 10;
    while (retries > 0) {
      try {
        const res = await fetch(`${BACKEND_URL}/api/v1/status`);
        if (res.ok) break;
      } catch {
        retries--;
        if (retries === 0) throw new Error("Backend not ready");
        await new Promise((r) => setTimeout(r, 500));
      }
    }
  });

  describe("Generator Page", () => {
    it("should load generator page", async () => {
      const res = await fetch(BASE_URL);
      expect(res.status).toBe(200);
      const html = await res.text();
      expect(html).toContain("root");
    });

    it("should detect backend connection", async () => {
      const res = await fetch(`${BACKEND_URL}/api/v1/status`);
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data.status).toBe("ok");
    });

    it("should generate pattern with valid seed", async () => {
      const res = await fetch(`${BACKEND_URL}/api/v1/patterns/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          style: "techno",
          tempo: 128,
          seed: 42,
        }),
      });
      expect(res.status).toBe(200);
      const data = await res.json();
      expect(data).toHaveProperty("grid");
      expect(data).toHaveProperty("style");
      expect(data).toHaveProperty("tempo");
      expect(Array.isArray(data.grid)).toBe(true);
      expect(data.grid.length).toBe(8); // 8 instruments
      expect(data.grid[0].length).toBe(16); // 16 steps
    });

    it("should validate style parameter", async () => {
      const res = await fetch(`${BACKEND_URL}/api/v1/patterns/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          style: "invalid_style",
          tempo: 128,
          seed: 42,
        }),
      });
      expect(res.status).toBe(400);
    });

    it("should validate tempo parameter", async () => {
      const res = await fetch(`${BACKEND_URL}/api/v1/patterns/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          style: "techno",
          tempo: 999, // out of range
          seed: 42,
        }),
      });
      expect(res.status).toBe(400);
    });

    it("should be deterministic with same seed", async () => {
      const res1 = await fetch(`${BACKEND_URL}/api/v1/patterns/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          style: "house",
          tempo: 120,
          seed: 123,
        }),
      });
      const data1 = await res1.json();

      const res2 = await fetch(`${BACKEND_URL}/api/v1/patterns/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          style: "house",
          tempo: 120,
          seed: 123,
        }),
      });
      const data2 = await res2.json();

      expect(JSON.stringify(data1.grid)).toBe(JSON.stringify(data2.grid));
    });

    it("should differ with different seeds", async () => {
      const res1 = await fetch(`${BACKEND_URL}/api/v1/patterns/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          style: "dnb",
          tempo: 160,
          seed: 1,
        }),
      });
      const data1 = await res1.json();

      const res2 = await fetch(`${BACKEND_URL}/api/v1/patterns/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          style: "dnb",
          tempo: 160,
          seed: 2,
        }),
      });
      const data2 = await res2.json();

      expect(JSON.stringify(data1.grid)).not.toBe(JSON.stringify(data2.grid));
    });
  });

  describe("API Contract", () => {
    it("should return valid pattern shape", async () => {
      const res = await fetch(`${BACKEND_URL}/api/v1/patterns/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          style: "minimal",
          tempo: 125,
          seed: 999,
        }),
      });
      const data = await res.json();

      expect(data).toHaveProperty("style");
      expect(data).toHaveProperty("tempo");
      expect(data).toHaveProperty("seed");
      expect(data).toHaveProperty("instruments");
      expect(data).toHaveProperty("grid");

      expect(typeof data.style).toBe("string");
      expect(typeof data.tempo).toBe("number");
      expect(typeof data.seed).toBe("number");
      expect(Array.isArray(data.instruments)).toBe(true);
      expect(Array.isArray(data.grid)).toBe(true);
    });

    it("should have velocities in valid MIDI range", async () => {
      const res = await fetch(`${BACKEND_URL}/api/v1/patterns/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          style: "techno",
          tempo: 128,
          seed: 42,
        }),
      });
      const data = await res.json();

      data.grid.forEach((row: { velocity: number }[]) => {
        row.forEach((cell: { velocity: number }) => {
          if (cell.velocity > 0) {
            expect(cell.velocity).toBeGreaterThanOrEqual(0);
            expect(cell.velocity).toBeLessThanOrEqual(127); // MIDI velocity range
          }
        });
      });
    });
  });

  describe("Multiple Styles", () => {
    const styles = ["techno", "house", "tech_house", "minimal", "dnb"];

    styles.forEach((style) => {
      it(`should generate ${style} pattern`, async () => {
        const res = await fetch(`${BACKEND_URL}/api/v1/patterns/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            style,
            tempo: 128,
            seed: 42,
          }),
        });
        expect(res.status).toBe(200);
        const data = await res.json();
        expect(data.style).toBe(style);
        expect(data.grid.length).toBe(8);
        expect(data.grid[0].length).toBe(16);
      });
    });
  });
});
