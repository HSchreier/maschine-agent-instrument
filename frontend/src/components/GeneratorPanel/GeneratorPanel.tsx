import { useState } from "react";
import { generatePattern } from "../../services/api";
import { Button, Input, Select, Stack } from "../common";
import { TEMPO_RANGES, STYLES } from "../../constants";
import type { StyleEnum, Pattern } from "../../types";
import styles from "./GeneratorPanel.module.css";

export interface GeneratorPanelProps {
  onPatternGenerated?: (pattern: Pattern) => void;
  onError?: (error: string) => void;
  onLoading?: (loading: boolean) => void;
}

interface GeneratorState {
  styleInput: string;
  tempoInput: string;
  seedInput: string;
  error: string | null;
  isLoading: boolean;
}

export function GeneratorPanel({
  onPatternGenerated,
  onError,
  onLoading,
}: GeneratorPanelProps) {
  const [state, setState] = useState<GeneratorState>({
    styleInput: "techno",
    tempoInput: "120",
    seedInput: "",
    error: null,
    isLoading: false,
  });

  const handleGenerate = async () => {
    if (!state.seedInput.trim()) {
      const err = "Seed is required";
      setState((s) => ({ ...s, error: err }));
      onError?.(err);
      return;
    }

    setState((s) => ({ ...s, isLoading: true, error: null }));
    onLoading?.(true);

    try {
      const seedNum = parseInt(state.seedInput.replace(/\D/g, ""), 10) || 1;
      const result = await generatePattern({
        style: state.styleInput as StyleEnum,
        tempo: Number(state.tempoInput),
        seed: seedNum,
      });
      setState((s) => ({ ...s, isLoading: false }));
      onLoading?.(false);
      onPatternGenerated?.(result);
    } catch (err) {
      const errorMsg = `Failed to generate: ${err instanceof Error ? err.message : "Unknown error"}`;
      setState((s) => ({
        ...s,
        error: errorMsg,
        isLoading: false,
      }));
      onLoading?.(false);
      onError?.(errorMsg);
    }
  };

  return (
    <div className={styles.generatorPanel}>
      <div className={styles.panelHeader}>
        <h2 className={styles.title}>🎛️ Generator</h2>
      </div>

      <Stack gap="lg" className={styles.form}>
        <div className={styles.fieldGroup}>
          <Select
            label="Style"
            value={state.styleInput}
            options={Object.entries(STYLES).map(([key, label]) => ({
              value: key,
              label,
            }))}
            onChange={(e) =>
              setState((s) => ({
                ...s,
                styleInput: e.target.value,
                error: null,
              }))
            }
          />
        </div>

        <div className={styles.fieldGroup}>
          <Select
            label="Tempo (BPM)"
            value={state.tempoInput}
            options={Object.entries(TEMPO_RANGES).map(([key, range]) => ({
              value: `${key}-${range.min}`,
              label: range.label,
            }))}
            onChange={(e) => {
              const selectedKey = e.target.value.split("-")[0];
              const selectedRange =
                TEMPO_RANGES[selectedKey as keyof typeof TEMPO_RANGES];
              setState((s) => ({
                ...s,
                tempoInput: String(selectedRange.min),
              }));
            }}
          />
        </div>

        <div className={styles.fieldGroup}>
          <Input
            label="Seed (pattern name)"
            placeholder="e.g., 'dawn-breaks'"
            value={state.seedInput}
            onChange={(e) =>
              setState((s) => ({ ...s, seedInput: e.target.value }))
            }
            error={state.error || undefined}
            helperText="Deterministic pattern name"
          />
        </div>

        <Stack direction="row" gap="sm" justify="between">
          <Button
            variant="primary"
            size="sm"
            onClick={handleGenerate}
            isLoading={state.isLoading}
            disabled={!state.seedInput.trim()}
          >
            🎵 Generate
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() =>
              setState((s) => ({ ...s, seedInput: "", error: null }))
            }
          >
            Clear
          </Button>
        </Stack>
      </Stack>
    </div>
  );
}
