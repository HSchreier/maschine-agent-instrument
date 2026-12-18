import { useState } from 'react';
import { generatePattern } from '../services/api';
import { Button, Input, Select, Stack } from './common';
import { HardwareBridge } from './HardwareBridge';
import { SendPatternButton } from './SendPatternButton';
import { Toast, useToast } from './Toast';
import { TEMPO_RANGES, STYLES } from '../constants';
import type { StyleEnum } from '../types';
import type { Pattern } from '../types/index';
import './MaschineGenerator.css';

interface GeneratorState {
  styleInput: string;
  tempoInput: string;
  seedInput: string;
  pattern: Pattern | null;
  patternJson: string | null;
  error: string | null;
  isLoading: boolean;
}

export function MaschineGenerator() {
  const [state, setState] = useState<GeneratorState>({
    styleInput: 'techno',
    tempoInput: '120',
    seedInput: '',
    pattern: null,
    patternJson: null,
    error: null,
    isLoading: false,
  });

  const toast = useToast();

  const handleGenerate = async () => {
    if (!state.seedInput.trim()) {
      setState((s) => ({ ...s, error: 'Seed is required' }));
      return;
    }

    setState((s) => ({ ...s, isLoading: true, error: null }));

    try {
      const seedNum = parseInt(state.seedInput.replace(/\D/g, ''), 10) || 1;
      const result = await generatePattern({
        style: state.styleInput as StyleEnum,
        tempo: Number(state.tempoInput),
        seed: seedNum,
      });
      setState((s) => ({
        ...s,
        pattern: result,
        patternJson: JSON.stringify(result, null, 2),
        isLoading: false,
      }));
    } catch (err) {
      setState((s) => ({
        ...s,
        error: `Failed to generate pattern: ${err instanceof Error ? err.message : 'Unknown error'}`,
        isLoading: false,
      }));
    }
  };

  const handleExport = () => {
    if (!state.patternJson) return;

    const element = document.createElement('a');
    element.setAttribute('href', `data:text/plain;charset=utf-8,${encodeURIComponent(state.patternJson)}`);
    element.setAttribute('download', `maschine-pattern-${state.seedInput}.json`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="generator">
      <HardwareBridge />

      <div className="generator-header">
        <h2>🎛️ Pattern Generator</h2>
        <p>Create 8×16 drum patterns with style and seed</p>
      </div>

      <Stack gap="lg" className="generator-form">
        <div className="generator-grid">
          <Select
            label="Style"
            value={state.styleInput}
            options={Object.entries(STYLES).map(([key, label]) => ({ value: key, label }))}
            onChange={(e) =>
              setState((s) => ({ ...s, styleInput: e.target.value, error: null }))
            }
          />

          <Select
            label="Tempo (BPM)"
            value={state.tempoInput}
            options={Object.entries(TEMPO_RANGES).map(([key, range]) => ({
              value: `${key}-${range.min}`,
              label: range.label,
            }))}
            onChange={(e) => {
              const selectedKey = e.target.value.split('-')[0];
              const selectedRange = TEMPO_RANGES[selectedKey as keyof typeof TEMPO_RANGES];
              setState((s) => ({ ...s, tempoInput: String(selectedRange.min) }))
            }
            }
          />
        </div>

        <Input
          label="Seed (pattern name)"
          placeholder="e.g., 'dawn-breaks', 'techno-loop-01'"
          value={state.seedInput}
          onChange={(e) => setState((s) => ({ ...s, seedInput: e.target.value }))}
          error={state.error || undefined}
          helperText="Name for deterministic pattern generation."
        />

        <Stack direction="row" gap="md" justify="center">
          <Button
            variant="primary"
            size="lg"
            onClick={handleGenerate}
            isLoading={state.isLoading}
            disabled={!state.seedInput.trim()}
          >
            🎵 Generate Pattern
          </Button>
          <Button
            variant="secondary"
            onClick={() => setState((s) => ({ ...s, pattern: null, patternJson: null, error: null }))}
          >
            Clear
          </Button>
        </Stack>
      </Stack>

      {state.pattern && (
        <div className="generator-output">
          <div className="output-header">
            <h3>Generated Pattern</h3>
            <Stack direction="row" gap="md">
              <Button variant="tertiary" size="sm" onClick={handleExport}>
                ⬇️ Export JSON
              </Button>
            </Stack>
          </div>
          <pre className="pattern-output">{state.patternJson}</pre>
          <SendPatternButton
            pattern={state.pattern}
            onSend={(success, msg) => {
              toast.show(msg);
            }}
          />
        </div>
      )}

      {state.error && (
        <div className="generator-error">
          <span className="error-icon">⚠️</span>
          <div>
            <p className="error-title">Generation Failed</p>
            <p className="error-message">{state.error}</p>
          </div>
        </div>
      )}

      <Toast messages={toast.messages} onDismiss={toast.dismiss} />
    </div>
  );
}
