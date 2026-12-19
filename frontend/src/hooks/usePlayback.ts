import { useState, useCallback, useRef, useEffect } from 'react';
import type { Pattern } from '../types';

export interface PlaybackState {
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  progress: number;
  mutedTracks: Set<number>;
}

export function usePlayback(pattern: Pattern | null) {
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorsRef = useRef<Map<string, OscillatorNode>>(new Map());
  const gainsRef = useRef<Map<string, GainNode>>(new Map());
  const [playbackState, setPlaybackState] = useState<PlaybackState>({
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    progress: 0,
    mutedTracks: new Set(),
  });

  const initAudioContext = useCallback(() => {
    if (audioContextRef.current) return;
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    audioContextRef.current = audioContext;
  }, []);

  const getFrequency = (rowIdx: number): number => {
    const baseFreq = 110;
    const semitones = [0, 2, 4, 5, 7, 9, 11, 12];
    return baseFreq * Math.pow(2, (semitones[rowIdx % 8] + (rowIdx >> 3) * 12) / 12);
  };

  const playNote = useCallback((rowIdx: number, velocity: number, startTime: number, duration: number) => {
    if (!audioContextRef.current || playbackState.mutedTracks.has(rowIdx)) return;

    const ctx = audioContextRef.current;
    const freq = getFrequency(rowIdx);
    const volumeScale = velocity / 127;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.frequency.value = freq;
    osc.type = rowIdx % 2 === 0 ? 'sine' : 'triangle';

    gain.gain.setValueAtTime(volumeScale * 0.3, startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);

    const key = `${rowIdx}-${startTime}`;
    oscillatorsRef.current.set(key, osc);
    gainsRef.current.set(key, gain);
  }, [playbackState.mutedTracks]);

  const play = useCallback(() => {
    if (!pattern) return;

    initAudioContext();
    const ctx = audioContextRef.current!;

    const bpm = pattern.tempo;
    const beatDuration = 60 / bpm;
    const stepDuration = beatDuration / 4;
    const totalSteps = pattern.grid[0]?.length || 16;
    const duration = totalSteps * stepDuration;

    setPlaybackState(prev => ({
      ...prev,
      isPlaying: true,
      duration,
    }));

    let startTime = ctx.currentTime;

    const scheduleSteps = () => {
      pattern.grid.forEach((row, rowIdx) => {
        row.forEach((velocity, colIdx) => {
          if (velocity > 0) {
            const noteStartTime = startTime + colIdx * stepDuration;
            playNote(rowIdx, velocity, noteStartTime, stepDuration * 0.9);
          }
        });
      });
    };

    scheduleSteps();

    const updateProgress = setInterval(() => {
      setPlaybackState(prev => {
        const elapsed = ctx.currentTime - startTime;
        if (elapsed >= duration) {
          stop();
          return { ...prev, isPlaying: false, currentTime: 0, progress: 0 };
        }
        return {
          ...prev,
          currentTime: elapsed,
          progress: elapsed / duration,
        };
      });
    }, 50);

    return () => clearInterval(updateProgress);
  }, [pattern, playNote, initAudioContext]);

  const stop = useCallback(() => {
    oscillatorsRef.current.forEach(osc => {
      try {
        osc.stop();
      } catch {
        // Already stopped
      }
    });
    oscillatorsRef.current.clear();
    gainsRef.current.clear();

    setPlaybackState(prev => ({
      ...prev,
      isPlaying: false,
      currentTime: 0,
      progress: 0,
    }));
  }, []);

  const toggleMute = useCallback((trackIdx: number) => {
    setPlaybackState(prev => {
      const newMuted = new Set(prev.mutedTracks);
      if (newMuted.has(trackIdx)) {
        newMuted.delete(trackIdx);
      } else {
        newMuted.add(trackIdx);
      }
      return { ...prev, mutedTracks: newMuted };
    });
  }, []);

  const reset = useCallback(() => {
    stop();
  }, [stop]);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  return {
    playbackState,
    play,
    stop,
    toggleMute,
    reset,
  };
}
