/**
 * Adaptive Learning System Type Definitions
 *
 * This module defines the TypeScript interfaces for the adaptive learning system
 * that intelligently manages shortcut hint display through observation, learning
 * state tracking, spaced repetition, and mastery detection.
 */

/**
 * Lifecycle state of a shortcut in the learning system
 */
export type LifecycleState =
  | "unobserved" // Shortcut never seen during observation
  | "observing" // Currently in observation period
  | "ready" // Observation complete, waiting to be scheduled
  | "learning" // Hints active, user is learning
  | "mastered" // User has reached mastery threshold
  | "forgotten"; // User regressed to mouse-only after mastery

/**
 * Priority mode for hint scheduling
 */
export type PriorityMode =
  | "high-impact" // Prioritize frequently-used shortcuts
  | "comprehensive"; // Equal priority for all shortcuts (round-robin)

/**
 * Learning state for a single shortcut
 *
 * Tracks the complete lifecycle of a shortcut from observation through mastery
 * and potential forgetting, including spaced repetition scheduling.
 */
export type ShortcutLearningState = {
  /** Shortcut identifier (matches LINEAR_SHORTCUTS id) */
  id: string;

  // ===== Observation Phase =====
  /** Count of mouse clicks during observation */
  mouseActionCount: number;
  /** Count of keyboard uses during observation */
  keyboardActionCount: number;

  // ===== Learning Phase =====
  /** Current lifecycle state */
  lifecycleState: LifecycleState;
  /** Timestamp when first hint was shown (null if never shown) */
  firstHintShownAt: number | null;
  /** Timestamp when last hint was shown (null if never shown) */
  lastHintShownAt: number | null;
  /** Total number of hints displayed for this shortcut */
  hintsShownCount: number;

  // ===== Mastery Tracking =====
  /** Required number of successful keyboard uses to reach mastery (3, 5, or 7 based on complexity) */
  masteryThreshold: number;
  /** Count of successful keyboard uses after first hint shown */
  successfulKeyboardUses: number;
  /** Timestamp of last successful keyboard use (null if never used) */
  lastKeyboardUseAt: number | null;

  // ===== Spaced Repetition =====
  /** Current spaced repetition level (0-5) */
  repetitionLevel: number;
  /** Timestamp for next scheduled review/forgetting check (null if not in mastered state) */
  nextReviewAt: number | null;

  // ===== Priority Calculation =====
  /** Usage frequency score: (mouseActionCount + keyboardActionCount) / totalObservedActions */
  usageFrequencyScore: number;
  /** Complexity score: 1=simple (single key), 2=moderate (modifier+key), 3=complex (sequence) */
  complexityScore: number;
  /** Relative priority rank among all shortcuts (1=highest priority) */
  priorityRank: number;
};

/**
 * Global configuration for the adaptive learning system
 *
 * Manages observation period settings, throttling limits, and session tracking
 * across all shortcuts.
 */
export type GlobalLearningConfig = {
  // ===== Observation Period =====
  /** Number of actions to observe before showing hints (default: 30) */
  observationActionThreshold: number;
  /** Whether observation phase is currently active */
  observationPhaseActive: boolean;
  /** Total number of actions observed across all shortcuts */
  totalObservedActions: number;

  // ===== Priority Mode =====
  /** Hint scheduling priority mode */
  priorityMode: PriorityMode;

  // ===== Throttling Configuration =====
  /** Maximum hints allowed per browser session (default: 3) */
  maxHintsPerSession: number;
  /** Maximum hints allowed per calendar day (default: 5) */
  maxHintsPerDay: number;
  /** Minimum hours required between any hints (default: 1) */
  minHoursBetweenHints: number;

  // ===== Session Tracking =====
  /** Unique identifier for current browser session */
  currentSessionId: string;
  /** Number of hints shown in current session */
  hintsShownThisSession: number;
  /** Number of hints shown today */
  hintsShownToday: number;
  /** Timestamp when last hint was shown globally (null if never shown) */
  lastHintShownAt: number | null;
  /** Midnight timestamp for next daily reset */
  dailyHintResetAt: number;
};

/**
 * Learning preset profile configurations
 */
export type LearningPreset = {
  priorityMode: PriorityMode;
  maxHintsPerSession: number;
  maxHintsPerDay: number;
  minHoursBetweenHints: number;
};

/**
 * Preset profiles for common learning styles
 */
export const LEARNING_PRESETS: Record<string, LearningPreset> = {
  balanced: {
    priorityMode: "high-impact",
    maxHintsPerSession: 3,
    maxHintsPerDay: 5,
    minHoursBetweenHints: 1,
  },
  fastLearner: {
    priorityMode: "high-impact",
    maxHintsPerSession: 5,
    maxHintsPerDay: 10,
    minHoursBetweenHints: 0.5,
  },
  gradualLearner: {
    priorityMode: "high-impact",
    maxHintsPerSession: 2,
    maxHintsPerDay: 3,
    minHoursBetweenHints: 2,
  },
  explorer: {
    priorityMode: "comprehensive",
    maxHintsPerSession: 10,
    maxHintsPerDay: 20,
    minHoursBetweenHints: 0,
  },
};

/**
 * Spaced repetition intervals in days for each level
 */
export const REPETITION_INTERVALS = [1, 3, 7, 14, 30, 60] as const;

/**
 * Progressive hint intervals in hours based on hints shown count
 * Index represents hintsShownCount - 1 (0-indexed)
 */
export const PROGRESSIVE_HINT_INTERVALS = [0, 1, 3, 6, 12, 24] as const;
