/**
 * Global Constants: Maschine Agent Instrument
 */

export const STYLES = {
  techno: 'Techno',
  house: 'House',
  tech_house: 'Tech House',
  minimal: 'Minimal',
  dnb: 'D&B',
} as const;

export const INSTRUMENTS = {
  kick: 'Kick',
  snare: 'Snare',
  clap: 'Clap',
  tom: 'Tom',
  perc: 'Perc',
  closed_hat: 'Closed Hat',
  open_hat: 'Open Hat',
  bass: 'Bass',
} as const;

export const TEMPO_RANGES = {
  techno: { min: 120, max: 140, label: '120–140 BPM' },
  house: { min: 118, max: 128, label: '118–128 BPM' },
  tech_house: { min: 122, max: 128, label: '122–128 BPM' },
  minimal: { min: 120, max: 130, label: '120–130 BPM' },
  dnb: { min: 160, max: 180, label: '160–180 BPM' },
} as const;

export const TEMPO_GLOBAL = {
  min: 20,
  max: 300,
  default: 128,
  step: 1,
} as const;

export const GRID = {
  rows: 8,
  cols: 16,
  velocity_choices: [70, 90, 110, 120],
  play_probability: 0.7,
} as const;

export const BREAKPOINTS = {
  mobile: 480,
  tablet: 768,
  desktop: 1024,
  wide: 1280,
  ultra: 1536,
} as const;

export const PAGINATION = {
  default_page_size: 12,
  expansions_per_page: 12,
} as const;

export const APP_NAME = 'Maschine Agent Instrument';
export const APP_VERSION = '1.0.0';
export const BACKEND_VERSION = '1.0.0';

export const COLORS = {
  primary: '#EC3013',      // Maschine Red
  bg: '#1A1A1A',           // Dark
  text: '#FFFFFF',         // White
  success: '#00FF00',      // Green
  warning: '#FFD700',      // Yellow
  info: '#00BFFF',         // Cyan
  error: '#FF4444',        // Red
} as const;

export const GUIDE_STEPS = {
  total: 6,
  titles: [
    'Load Expansion',
    'Select Kit/Instrument',
    'Configure Pattern',
    'Generate Pattern',
    'Fine-tune Velocities',
    'Send to Device',
  ],
} as const;

export const API_PATHS = {
  status: '/api/v1/status',
  patterns: {
    generate: '/api/v1/patterns/generate',
    send: '/api/v1/patterns/send',
  },
  library: {
    presets: '/api/v1/library/presets',
  },
  guide: {
    generate: '/api/v1/guide/generate',
  },
} as const;
