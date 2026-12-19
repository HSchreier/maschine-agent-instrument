/**
 * Hook: usePatternGeneration
 * Manages pattern generation state and API calls
 */

import { useState } from "react";
import { generatePattern } from "../services/api";
import { handleApiError } from "../services/api";
import type { GenerateRequest, Pattern } from "../types/index";

export function usePatternGeneration() {
  const [pattern, setPattern] = useState<Pattern | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = async (request: GenerateRequest) => {
    setLoading(true);
    setError(null);
    try {
      const result = await generatePattern(request);
      setPattern(result);
    } catch (err) {
      const errorMessage = handleApiError(err);
      setError(errorMessage);
      console.error("Pattern generation failed:", errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setPattern(null);
    setError(null);
  };

  return { pattern, loading, error, generate, reset };
}
