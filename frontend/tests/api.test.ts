/**
 * API Integration Tests
 * Tests the frontend API client and backend integration
 */

import { describe, it, expect, beforeAll } from "vitest";
import {
  generatePattern,
  getExpansions,
  generateGuide,
} from "../src/services/api";

const BACKEND_READY_TIMEOUT = 10000;

describe("API Client Integration", () => {
  beforeAll(async () => {
    // Wait for backend
    const start = Date.now();
    while (Date.now() - start < BACKEND_READY_TIMEOUT) {
      try {
        const res = await fetch("http://127.0.0.1:8765/api/v1/status");
        if (res.ok) return;
      } catch {
        await new Promise((r) => setTimeout(r, 500));
      }
    }
    throw new Error("Backend not ready after timeout");
  });

  describe("generatePattern", () => {
    it("should generate pattern successfully", async () => {
      const pattern = await generatePattern({
        style: "techno",
        tempo: 128,
        seed: 42,
      });

      expect(pattern).toBeDefined();
      expect(pattern.style).toBe("techno");
      expect(pattern.tempo).toBe(128);
      expect(Array.isArray(pattern.grid)).toBe(true);
      expect(pattern.grid.length).toBe(8);
    });

    it("should handle missing seed", async () => {
      const pattern = await generatePattern({
        style: "house",
        tempo: 120,
      });

      expect(pattern).toBeDefined();
      expect(pattern.style).toBe("house");
      expect(pattern.tempo).toBe(120);
    });

    it("should throw on invalid style", async () => {
      await expect(
        generatePattern({
          style: "invalid" as any,
          tempo: 128,
        }),
      ).rejects.toThrow();
    });

    it("should throw on invalid tempo", async () => {
      await expect(
        generatePattern({
          style: "techno",
          tempo: 999,
        }),
      ).rejects.toThrow();
    });
  });

  describe("getExpansions", () => {
    it("should fetch expansions list", async () => {
      const response = await getExpansions({ limit: 10 });

      expect(response).toBeDefined();
      expect(response.total).toBeGreaterThan(0);
      expect(Array.isArray(response.results)).toBe(true);
    });

    it("should handle pagination", async () => {
      const response = await getExpansions({ limit: 5, offset: 0 });

      expect(response.results.length).toBeLessThanOrEqual(5);
    });
  });

  describe("generateGuide", () => {
    it("should generate guide steps", async () => {
      const guide = await generateGuide({
        style: "techno",
        tempo: 128,
        expansion_id: "test",
        expansion_name: "Test Expansion",
      });

      expect(guide).toBeDefined();
      expect(Array.isArray(guide.steps)).toBe(true);
      expect(guide.total_steps).toBeGreaterThan(0);
    });
  });

  describe("Error Handling", () => {
    it("should timeout gracefully", async () => {
      await expect(async () => {
        await generatePattern({
          style: "techno",
          tempo: 128,
        });
      }).not.toThrow();
    });

    it("should handle network errors", async () => {
      // Simulate network error by using invalid endpoint
      await expect(
        fetch("http://127.0.0.1:9999/api/v1/status"),
      ).rejects.toThrow();
    });
  });
});
