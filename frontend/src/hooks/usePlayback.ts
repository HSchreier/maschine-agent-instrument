import { useState, useCallback, useRef, useEffect } from "react";
import type { Pattern } from "../types";
import { MidiSequencer, type SequencerState } from "../services/MidiSequencer";

export interface PlaybackState {
  isPlaying: boolean;
  isPaused: boolean;
  isLooping: boolean;
  currentTime: number;
  duration: number;
  progress: number;
  currentBpm: number;
  currentStep: number;
  mutedTracks: Set<number>;
}

export function usePlayback(pattern: Pattern | null) {
  const audioContextRef = useRef<AudioContext | null>(null);
  const sequencerRef = useRef<MidiSequencer | null>(null);
  const [playbackState, setPlaybackState] = useState<PlaybackState>({
    isPlaying: false,
    isPaused: false,
    isLooping: false,
    currentTime: 0,
    duration: 0,
    progress: 0,
    currentBpm: 120,
    currentStep: 0,
    mutedTracks: new Set(),
  });

  const initAudioContext = useCallback(() => {
    if (audioContextRef.current) return;
    const audioContext = new (
      window.AudioContext || (window as any).webkitAudioContext
    )();
    audioContextRef.current = audioContext;
    sequencerRef.current = new MidiSequencer(audioContext);

    // Wire up sequencer callbacks
    sequencerRef.current.onStateChange((state: SequencerState) => {
      setPlaybackState((prev) => ({
        ...prev,
        isPlaying: state.isPlaying,
        isPaused: state.isPaused,
        isLooping: state.isLooping,
        currentTime: state.currentTime,
        duration: state.duration,
        progress: state.progress,
        currentBpm: state.currentBpm,
        currentStep: state.currentStep,
      }));
    });
  }, []);

  // Load pattern when it changes
  useEffect(() => {
    if (!pattern) return;
    if (!audioContextRef.current) {
      initAudioContext();
    }
    sequencerRef.current?.loadPattern(pattern);
  }, [pattern, initAudioContext]);

  const play = useCallback(() => {
    initAudioContext();
    sequencerRef.current?.play();
  }, [initAudioContext]);

  const stop = useCallback(() => {
    sequencerRef.current?.stop();
  }, []);

  const pause = useCallback(() => {
    sequencerRef.current?.pause();
  }, []);

  const resume = useCallback(() => {
    sequencerRef.current?.resume();
  }, []);

  const toggleLoop = useCallback(() => {
    sequencerRef.current?.toggleLoop();
  }, []);

  const setBpm = useCallback((bpm: number) => {
    sequencerRef.current?.setBpm(bpm);
  }, []);

  const togglePlayback = useCallback(() => {
    if (playbackState.isPlaying) {
      stop();
    } else {
      play();
    }
  }, [playbackState.isPlaying, play, stop]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      sequencerRef.current?.stop();
    };
  }, []);

  return {
    playbackState,
    play,
    stop,
    pause,
    resume,
    togglePlayback,
    toggleLoop,
    setBpm,
    sequencer: sequencerRef.current,
  };
}
