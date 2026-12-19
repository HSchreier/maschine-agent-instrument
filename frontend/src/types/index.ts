/**
 * Type definitions for Maschine Agent Instrument
 * Source of truth for all TypeScript interfaces
 */

/* ========== API & Backend ========== */

export type StyleEnum = "techno" | "house" | "tech_house" | "minimal" | "dnb";
export type TemplateEnum =
  "standard" | "minimal" | "hip-hop" | "ambient" | "experimental";
export type BassSynthEnum = "electric" | "acoustic" | "synth" | "wavetable";

export interface Pattern {
  style: StyleEnum;
  tempo: number;
  seed: number;
  template?: TemplateEnum;
  bass_synth?: BassSynthEnum;
  instruments: string[];
  grid: number[][]; // 8 rows × 16 columns (8 instruments × 16 steps)
}

export interface GenerateRequest {
  style: StyleEnum;
  tempo: number;
  seed?: number;
  template?: TemplateEnum;
  bass_synth?: BassSynthEnum;
}

export interface StatusResponse {
  status: "ok";
}

/* ========== Expansions Library ========== */

export type ExpansionStatus = "installed" | "owned" | "available";

export interface Expansion {
  id: string;
  name: string;
  genres: string[];
  moods: string[];
  sound_count: number;
  size_gb: number;
  demo_count: number;
  description: string;
  status: ExpansionStatus;
  image_url?: string;
  preview_url?: string;
}

export interface LibraryPresetsResponse {
  total: number;
  results: Expansion[];
  facets: {
    genres: string[];
    moods: string[];
  };
}

/* ========== Project Guide ========== */

export interface GuideStep {
  step_number: number;
  title: string;
  content: string; // HTML
  action: string;
  details: Record<string, string>;
}

export interface Guide {
  steps: GuideStep[];
  total_steps: number;
}

export interface GenerateGuideRequest {
  style: StyleEnum;
  tempo: number;
  expansion_id: string;
  expansion_name: string;
}

/* ========== UI State ========== */

export interface AppState {
  selectedStyle: StyleEnum;
  selectedTempo: number;
  selectedExpansion: Expansion | null;
  currentPattern: Pattern | null;
  currentGuideStep: number;
  loading: boolean;
  error: string | null;
}

export interface GenerationState {
  pattern: Pattern | null;
  loading: boolean;
  error: string | null;
  seed: number | null;
}

export interface LibraryState {
  expansions: Expansion[];
  filteredExpansions: Expansion[];
  selectedGenres: string[];
  selectedMoods: string[];
  searchTerm: string;
  currentPage: number;
  totalPages: number;
  loading: boolean;
  error: string | null;
}

/* ========== Constants ========== */

export const INSTRUMENTS = [
  "kick",
  "snare",
  "clap",
  "tom",
  "perc",
  "closed_hat",
  "open_hat",
  "bass",
] as const;

export const STYLES: StyleEnum[] = [
  "techno",
  "house",
  "tech_house",
  "minimal",
  "dnb",
];

export const TEMPO_MIN = 20;
export const TEMPO_MAX = 300;
export const GRID_ROWS = 8;
export const GRID_COLS = 16;
export const PLAY_PROBABILITY = 0.7;
export const VELOCITY_CHOICES = [70, 90, 110, 120] as const;

/* ========== Component Props ========== */

export interface ButtonProps {
  variant?: "primary" | "secondary" | "danger";
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  loading?: boolean;
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
  title?: string;
  ariaLabel?: string;
}

export interface InputProps {
  type?: "text" | "number" | "email" | "password";
  value?: string | number;
  onChange?: (value: string | number) => void;
  label?: string;
  placeholder?: string;
  min?: number;
  max?: number;
  disabled?: boolean;
  error?: string;
  className?: string;
  ariaLabel?: string;
}

export interface DropdownProps {
  options: { label: string; value: string }[];
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  disabled?: boolean;
  error?: string;
  className?: string;
  ariaLabel?: string;
}

export interface BadgeProps {
  status: ExpansionStatus;
  className?: string;
}

export interface GridProps {
  cols: number;
  gap?: number;
  children: React.ReactNode;
  className?: string;
}

export interface ModalProps {
  open: boolean;
  onClose?: () => void;
  title?: string;
  size?: "sm" | "md" | "lg";
  children: React.ReactNode;
  className?: string;
  closeButton?: boolean;
}

/* ========== Hook Return Types ========== */

export interface UsePatternGenerationReturn {
  pattern: Pattern | null;
  loading: boolean;
  error: string | null;
  generate: (request: GenerateRequest) => Promise<void>;
  reset: () => void;
}

export interface UseWindowSizeReturn {
  width: number;
  height: number;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
}

export interface UseLocalStorageReturn<T> {
  value: T;
  setValue: (value: T) => void;
  remove: () => void;
}

/* ========== Error Types ========== */

export interface ApiError {
  status: number;
  message: string;
  detail?: unknown;
}

export class NetworkError extends Error {
  constructor(message = "Network request failed") {
    super(message);
    this.name = "NetworkError";
  }
}

export class ValidationError extends Error {
  constructor(message = "Validation failed") {
    super(message);
    this.name = "ValidationError";
  }
}

export class ServerError extends Error {
  public statusCode: number;

  constructor(statusCode: number, message = "Server error") {
    super(message);
    this.name = "ServerError";
    this.statusCode = statusCode;
  }
}
