/**
 * MIDI Sequencer with Look-Ahead Scheduler
 * Hardware-accurate timing using Web Audio API clock
 * Supports any MIDI instrument and hardware integration
 */

import type { Pattern } from "../types";

export interface SequencerState {
  isPlaying: boolean;
  isPaused: boolean;
  isLooping: boolean;
  currentBpm: number;
  currentStep: number;
  currentTime: number;
  duration: number;
  progress: number;
}

export interface MidiNote {
  time: number;
  note: number;
  velocity: number;
  duration: number;
  channel: number;
}

// Standard MIDI drum note mapping (GM Level 1)
export const DRUM_NOTE_MAP: Record<number, string> = {
  36: "kick", // Bass Drum
  38: "snare", // Acoustic Snare
  42: "closedHat", // Closed Hi-Hat
  46: "openHat", // Open Hi-Hat
  43: "tom1", // High Tom
  45: "tom2", // Mid Tom
  41: "tom3", // Low Tom
  49: "perc", // Cymbal Crash
};

// Map row index to MIDI note
export function rowToMidiNote(rowIdx: number): number {
  const notes = [36, 38, 42, 46, 43, 45, 41, 49];
  return notes[rowIdx % 8];
}

export class MidiSequencer {
  private audioContext: AudioContext;
  private pattern: Pattern | null = null;
  private state: SequencerState;
  private schedulerTimer: number | null = null;
  private scheduledNotes = new Set<string>();
  private nextNoteTime = 0;
  private lookaheadTime = 0.1; // 100ms look-ahead window
  private scheduleAheadTime = 0.025; // 25ms scheduler interval
  private currentNoteIndex = 0;
  private midiNotes: MidiNote[] = [];
  private oscillators: Map<string, OscillatorNode> = new Map();
  private gains: Map<string, GainNode> = new Map();

  // Callbacks
  private notePlayCallback?: (note: MidiNote) => void;
  private stateChangeCallback?: (state: SequencerState) => void;
  private midiSendCallback?: (note: MidiNote) => void;

  constructor(audioContext: AudioContext) {
    this.audioContext = audioContext;
    this.state = {
      isPlaying: false,
      isPaused: false,
      isLooping: false,
      currentBpm: 120,
      currentStep: 0,
      currentTime: 0,
      duration: 0,
      progress: 0,
    };
  }

  /**
   * Load pattern and generate MIDI events
   */
  loadPattern(pattern: Pattern) {
    this.pattern = pattern;
    this.midiNotes = this.patternToMidiNotes(pattern);

    const beatDuration = 60 / this.state.currentBpm;
    const stepDuration = beatDuration / 4;
    this.state.duration = (pattern.grid[0]?.length || 16) * stepDuration;
    this.updateState();
  }

  /**
   * Convert pattern grid to MIDI note events
   */
  private patternToMidiNotes(pattern: Pattern): MidiNote[] {
    const beatDuration = 60 / this.state.currentBpm;
    const stepDuration = beatDuration / 4;
    const notes: MidiNote[] = [];

    pattern.grid.forEach((row, rowIdx) => {
      row.forEach((velocity, colIdx) => {
        if (velocity > 0) {
          notes.push({
            time: colIdx * stepDuration,
            note: rowToMidiNote(rowIdx),
            velocity,
            duration: stepDuration * 0.8,
            channel: 1,
          });
        }
      });
    });

    return notes.sort((a, b) => a.time - b.time);
  }

  /**
   * Play the pattern with look-ahead scheduler
   */
  play() {
    if (!this.pattern) return;

    this.state.isPlaying = true;
    this.state.isPaused = false;
    this.nextNoteTime = this.audioContext.currentTime;
    this.currentNoteIndex = 0;
    this.midiNotes = this.patternToMidiNotes(this.pattern);

    this.startScheduler();
    this.updateState();
  }

  /**
   * Stop playback
   */
  stop() {
    this.state.isPlaying = false;
    this.state.isPaused = false;
    this.state.currentStep = 0;
    this.state.currentTime = 0;
    this.state.progress = 0;

    this.stopScheduler();
    this.stopAllNotes();
    this.updateState();
  }

  /**
   * Pause playback
   */
  pause() {
    if (!this.state.isPlaying) return;

    this.state.isPlaying = false;
    this.state.isPaused = true;
    this.stopScheduler();
    this.updateState();
  }

  /**
   * Resume from pause
   */
  resume() {
    if (!this.state.isPaused) return;

    this.state.isPlaying = true;
    this.state.isPaused = false;
    this.nextNoteTime = this.audioContext.currentTime;
    this.startScheduler();
    this.updateState();
  }

  /**
   * Toggle loop mode
   */
  toggleLoop() {
    this.state.isLooping = !this.state.isLooping;
    this.updateState();
  }

  /**
   * Set BPM and recalculate timing
   */
  setBpm(bpm: number) {
    this.state.currentBpm = Math.max(20, Math.min(300, bpm));
    if (this.pattern) {
      this.midiNotes = this.patternToMidiNotes(this.pattern);
    }
    this.updateState();
  }

  /**
   * Start the look-ahead scheduler
   */
  private startScheduler() {
    this.stopScheduler();

    this.schedulerTimer = window.setInterval(() => {
      this.scheduleNotes();
    }, this.scheduleAheadTime * 1000);
  }

  /**
   * Stop the scheduler
   */
  private stopScheduler() {
    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
  }

  /**
   * Schedule notes that fall within look-ahead window
   * This is the core look-ahead scheduler pattern
   */
  private scheduleNotes() {
    if (!this.state.isPlaying) return;

    const now = this.audioContext.currentTime;
    const scheduleUntil = now + this.lookaheadTime;

    // Find notes to schedule
    for (let i = this.currentNoteIndex; i < this.midiNotes.length; i++) {
      const note = this.midiNotes[i];
      const noteTime = this.nextNoteTime + note.time;

      if (noteTime < scheduleUntil) {
        // Schedule the note
        this.scheduleNote(note, noteTime);
        this.currentNoteIndex = i + 1;

        // Update current step (approximately)
        const beatDuration = 60 / this.state.currentBpm;
        const stepDuration = beatDuration / 4;
        this.state.currentStep = Math.floor(note.time / stepDuration) % 16;
      } else {
        break;
      }
    }

    // Update progress
    const elapsed = now - this.nextNoteTime;
    this.state.currentTime = elapsed;
    this.state.progress = Math.min(1, elapsed / this.state.duration);

    // Check if pattern ended
    if (elapsed >= this.state.duration) {
      if (this.state.isLooping) {
        this.nextNoteTime = now;
        this.currentNoteIndex = 0;
      } else {
        this.stop();
      }
    }

    this.updateState();
  }

  /**
   * Schedule a single MIDI note
   */
  private scheduleNote(note: MidiNote, time: number) {
    const noteId = `${note.note}-${time}`;
    if (this.scheduledNotes.has(noteId)) return;

    this.scheduledNotes.add(noteId);

    // Send MIDI to hardware
    this.midiSendCallback?.(note);

    // Local Web Audio preview
    this.playNoteLocally(note, time);

    // Callback
    this.notePlayCallback?.(note);
  }

  /**
   * Play note using Web Audio for preview
   */
  private playNoteLocal(note: MidiNote, startTime: number) {
    const ctx = this.audioContext;
    const gain = ctx.createGain();
    gain.connect(ctx.destination);

    // Simple drum synthesis based on note number
    switch (note.note) {
      case 36: // Kick
        this.playSynth(gain, 150, 0.5, startTime, note.duration, true);
        break;
      case 38: // Snare
        this.playNoise(
          gain,
          "highpass",
          2000,
          0.3,
          startTime,
          note.duration * 0.4,
        );
        break;
      case 42: // Closed Hi-Hat
        this.playNoise(
          gain,
          "highpass",
          7000,
          0.15,
          startTime,
          note.duration * 0.15,
        );
        break;
      case 46: // Open Hi-Hat
        this.playNoise(
          gain,
          "highpass",
          6000,
          0.2,
          startTime,
          note.duration * 0.5,
        );
        break;
      default:
        this.playSynth(
          gain,
          300 + (note.note - 36) * 50,
          0.2,
          startTime,
          note.duration,
        );
    }
  }

  private playNoteLocally(note: MidiNote, startTime: number) {
    this.playNoteLocal(note, startTime);
  }

  /**
   * Play synth tone
   */
  private playSynth(
    gain: GainNode,
    freq: number,
    vol: number,
    startTime: number,
    duration: number,
    pitchDecay = false,
  ) {
    const osc = this.audioContext.createOscillator();
    osc.frequency.value = freq;

    if (pitchDecay) {
      osc.frequency.exponentialRampToValueAtTime(
        0.01,
        startTime + duration * 0.5,
      );
    }

    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

    osc.connect(gain);
    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  /**
   * Play noise
   */
  private playNoise(
    gain: GainNode,
    type: BiquadFilterType,
    freq: number,
    vol: number,
    startTime: number,
    duration: number,
  ) {
    const buffer = this.audioContext.createBuffer(
      1,
      this.audioContext.sampleRate * duration,
      this.audioContext.sampleRate,
    );
    const data = buffer.getChannelData(0);
    for (let i = 0; i < buffer.length; i++) data[i] = Math.random() * 2 - 1;

    const noise = this.audioContext.createBufferSource();
    noise.buffer = buffer;

    const filter = this.audioContext.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = freq;

    gain.gain.setValueAtTime(vol, startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    noise.start(startTime);
  }

  /**
   * Stop all playing notes
   */
  private stopAllNotes() {
    this.oscillators.forEach((osc) => {
      try {
        osc.stop();
      } catch {}
    });
    this.oscillators.clear();
    this.gains.clear();
    this.scheduledNotes.clear();
  }

  /**
   * Update internal state and notify listeners
   */
  private updateState() {
    this.stateChangeCallback?.(this.state);
  }

  /**
   * Register callbacks
   */
  onPlay(callback: (note: MidiNote) => void) {
    this.notePlayCallback = callback;
  }

  onStateChange(callback: (state: SequencerState) => void) {
    this.stateChangeCallback = callback;
  }

  onMidiSend(callback: (note: MidiNote) => void) {
    this.midiSendCallback = callback;
  }

  /**
   * Get current state
   */
  getState(): SequencerState {
    return { ...this.state };
  }
}
