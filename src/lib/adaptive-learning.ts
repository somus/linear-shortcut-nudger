/**
 * Adaptive Learning System - Core Logic
 *
 * This module contains the core logic for the adaptive learning system including:
 * - Observation phase management
 * - Learning state machine
 * - Spaced repetition
 * - Throttling and scheduling
 * - Priority queue management
 */

import { generateSessionId } from "./date-utils";
import { logger } from "./logger";
import { LINEAR_SHORTCUTS } from "./shortcuts";
import {
  batchUpdateLearningStates,
  getAllLearningStates,
  getGlobalLearningConfig,
  getLearningState,
  saveSettings,
  updateGlobalLearningConfig,
  updateLearningState,
} from "./storage";
import type { LifecycleState, ShortcutLearningState } from "./types/learning";
import {
  PROGRESSIVE_HINT_INTERVALS,
  REPETITION_INTERVALS,
} from "./types/learning";

// ============================================================================
// Priority Calculation Constants
// ============================================================================

/** Base priority for forgotten shortcuts (highest priority) */
const PRIORITY_FORGOTTEN = 1_000_000;

/** Base priority for high-impact mode shortcuts */
const PRIORITY_HIGH_IMPACT_BASE = 100_000;

/** Multiplier for usage frequency in high-impact mode */
const PRIORITY_FREQUENCY_MULTIPLIER = 1000;

// ============================================================================
// Complexity Calculation
// ============================================================================

/**
 * Calculate complexity score for a keyboard shortcut
 * 1 = simple (single key)
 * 2 = moderate (2 keys - modifier + key, or 2-key sequence)
 * 3 = complex (3+ keys - multiple modifiers, or long sequences)
 */
export function calculateComplexityScore(
  keyboard: string | string[],
  _isSequential = false
): number {
  const keyCount = Array.isArray(keyboard)
    ? keyboard.length
    : keyboard.split(" ").filter((k) => k.trim().length > 0).length;

  if (keyCount <= 1) {
    return 1;
  }
  if (keyCount === 2) {
    return 2;
  }
  return 3;
}

/**
 * Get mastery threshold based on complexity score
 */
function getMasteryThreshold(complexityScore: number): number {
  if (complexityScore === 1) {
    return 3;
  }
  if (complexityScore === 2) {
    return 5;
  }
  return 7;
}

// ============================================================================
// Observation Phase
// ============================================================================

/**
 * Initialize observation phase for a new installation
 */
export async function initializeObservationPhase(): Promise<void> {
  const now = Date.now();
  const config = await getGlobalLearningConfig();

  // Set global config to start observation
  await updateGlobalLearningConfig({
    observationPhaseActive: true,
    totalObservedActions: 0,
  });

  // For Explorer mode (0 actions), start directly in learning state
  const isExplorerMode = config.observationActionThreshold === 0;
  const initialState: LifecycleState = isExplorerMode
    ? "learning"
    : "unobserved";

  // Initialize all shortcuts in a single batch
  const allStates: Record<string, ShortcutLearningState> = {};

  for (const shortcut of LINEAR_SHORTCUTS) {
    const complexityScore = calculateComplexityScore(
      shortcut.shortcut,
      shortcut.isSequential
    );
    const masteryThreshold = getMasteryThreshold(complexityScore);

    allStates[shortcut.id] = {
      id: shortcut.id,
      mouseActionCount: 0,
      keyboardActionCount: 0,
      lifecycleState: initialState,
      firstHintShownAt: isExplorerMode ? now : null,
      lastHintShownAt: null,
      hintsShownCount: 0,
      masteryThreshold,
      successfulKeyboardUses: 0,
      lastKeyboardUseAt: null,
      repetitionLevel: 0,
      nextReviewAt: null,
      usageFrequencyScore: 0,
      complexityScore,
      priorityRank: 0,
    };
  }

  // Write all states in a single operation
  await saveSettings({ learningStates: allStates });

  // If Explorer mode, mark observation as complete immediately
  if (isExplorerMode) {
    await updateGlobalLearningConfig({
      observationPhaseActive: false,
    });
  }

  logger.log("Observation phase initialized");
}

/**
 * Check if observation period has completed
 */
export async function checkObservationCompletion(): Promise<boolean> {
  const config = await getGlobalLearningConfig();

  if (!config.observationPhaseActive) {
    return false;
  }

  // If observation threshold is 0 actions (Explorer mode), complete immediately
  if (config.observationActionThreshold === 0) {
    return true;
  }

  // Check if we've reached the action threshold
  return config.totalObservedActions >= config.observationActionThreshold;
}

/**
 * Complete observation phase and transition shortcuts to 'ready' state
 */
export async function completeObservationPhase(): Promise<void> {
  logger.log("Completing observation phase");

  const config = await getGlobalLearningConfig();
  const states = await getAllLearningStates();
  const now = Date.now();

  // Build batch updates for observing shortcuts
  const updates: Record<string, Partial<ShortcutLearningState>> = {};

  for (const [shortcutId, state] of Object.entries(states)) {
    if (state.lifecycleState !== "observing") {
      continue;
    }

    // Calculate usage frequency score
    const totalActions = state.mouseActionCount + state.keyboardActionCount;
    const totalObservedActions = config.totalObservedActions;
    const usageFrequencyScore =
      totalObservedActions > 0 ? totalActions / totalObservedActions : 0;

    // For Explorer mode (0 actions), transition directly to learning state
    const targetState =
      config.observationActionThreshold === 0 ? "learning" : "ready";

    updates[shortcutId] = {
      lifecycleState: targetState,
      usageFrequencyScore,
      ...(targetState === "learning" && { firstHintShownAt: now }),
    };
  }

  // Apply all updates in a single batch
  await batchUpdateLearningStates(updates);

  // Rank shortcuts by priority
  await rankShortcutsByPriority();

  // Mark observation as complete
  await updateGlobalLearningConfig({
    observationPhaseActive: false,
  });

  logger.log("Observation phase complete");
}

/**
 * Rank shortcuts by priority based on usage frequency
 */
async function rankShortcutsByPriority(): Promise<void> {
  const states = await getAllLearningStates();

  // Sort by usage frequency (descending)
  const sorted = Object.entries(states).sort(
    ([, a], [, b]) => b.usageFrequencyScore - a.usageFrequencyScore
  );

  // Build batch updates for priority ranks
  const updates: Record<string, Partial<ShortcutLearningState>> = {};

  for (let i = 0; i < sorted.length; i++) {
    const [shortcutId] = sorted[i];
    updates[shortcutId] = { priorityRank: i + 1 };
  }

  // Apply all ranks in a single batch
  await batchUpdateLearningStates(updates);
}

// ============================================================================
// State Machine Transitions
// ============================================================================

/**
 * Transition a shortcut to a new lifecycle state
 */
export async function transitionTo(
  shortcutId: string,
  newState: LifecycleState,
  reason?: string
): Promise<void> {
  const state = await getLearningState(shortcutId);
  if (!state) {
    logger.warn(`Cannot transition ${shortcutId}: state not found`);
    return;
  }

  const oldState = state.lifecycleState;
  if (oldState === newState) {
    return; // No transition needed
  }

  logger.log(
    `State transition: ${shortcutId} ${oldState} → ${newState}${reason ? ` (${reason})` : ""}`
  );

  const now = Date.now();
  const updates: Partial<ShortcutLearningState> = {
    lifecycleState: newState,
  };

  // Handle state-specific logic
  switch (newState) {
    case "learning":
      if (!state.firstHintShownAt) {
        updates.firstHintShownAt = now;
      }
      updates.successfulKeyboardUses = 0; // Reset on re-learning
      break;

    case "mastered":
      // Start spaced repetition
      updates.repetitionLevel = 0;
      updates.nextReviewAt =
        now + REPETITION_INTERVALS[0] * 24 * 60 * 60 * 1000;
      break;

    case "forgotten":
      updates.successfulKeyboardUses = 0; // Reset for re-learning
      updates.repetitionLevel = 0;
      break;

    default:
      // Other states (unobserved, ready) don't require special handling
      break;
  }

  await updateLearningState(shortcutId, updates);
}

// ============================================================================
// Spaced Repetition
// ============================================================================

/**
 * Check for forgotten shortcuts and transition them
 */
export async function checkForForgottenShortcuts(): Promise<void> {
  const states = await getAllLearningStates();
  const now = Date.now();

  for (const [shortcutId, state] of Object.entries(states)) {
    if (state.lifecycleState !== "mastered") {
      continue;
    }

    // Check if review date has passed
    if (!state.nextReviewAt || now < state.nextReviewAt) {
      continue;
    }

    // Check if keyboard was used recently
    const lastUsed = state.lastKeyboardUseAt || 0;
    if (lastUsed >= state.nextReviewAt) {
      // User is still using the shortcut - advance repetition level
      const newLevel = Math.min(
        state.repetitionLevel + 1,
        REPETITION_INTERVALS.length - 1
      );
      await updateLearningState(shortcutId, {
        repetitionLevel: newLevel,
        nextReviewAt:
          now + REPETITION_INTERVALS[newLevel] * 24 * 60 * 60 * 1000,
      });
    } else {
      // User stopped using the shortcut - mark as forgotten
      await transitionTo(
        shortcutId,
        "forgotten",
        "spaced repetition detected forgetting"
      );
    }
  }
}

// ============================================================================
// Throttling
// ============================================================================

/**
 * Check if daily hint counter needs to be reset
 */
export async function checkDailyReset(): Promise<void> {
  const config = await getGlobalLearningConfig();
  const now = Date.now();

  if (now >= config.dailyHintResetAt) {
    // Reset daily counter
    const nextMidnight = new Date(now);
    nextMidnight.setHours(24, 0, 0, 0);

    await updateGlobalLearningConfig({
      hintsShownToday: 0,
      dailyHintResetAt: nextMidnight.getTime(),
    });
  }
}

/**
 * Initialize new session
 */
export async function initializeSession(): Promise<void> {
  const sessionId = generateSessionId();

  await updateGlobalLearningConfig({
    currentSessionId: sessionId,
    hintsShownThisSession: 0,
  });

  logger.log(`New session initialized: ${sessionId}`);
}

/**
 * Check if throttling allows showing a hint
 */
export async function isThrottlingAllowed(
  shortcutId: string
): Promise<boolean> {
  const config = await getGlobalLearningConfig();
  const state = await getLearningState(shortcutId);
  const now = Date.now();

  if (!state) {
    return false;
  }

  // Check session limit
  if (config.hintsShownThisSession >= config.maxHintsPerSession) {
    logger.log(
      `Throttled: session limit reached (${config.maxHintsPerSession})`
    );
    return false;
  }

  // Check daily limit
  if (config.hintsShownToday >= config.maxHintsPerDay) {
    logger.log(`Throttled: daily limit reached (${config.maxHintsPerDay})`);
    return false;
  }

  // Check minimum gap between ANY hints (skip if 0 for Explorer mode)
  if (config.lastHintShownAt && config.minHoursBetweenHints > 0) {
    const timeSinceLastHint = now - config.lastHintShownAt;
    const minGapMs = config.minHoursBetweenHints * 60 * 60 * 1000;
    if (timeSinceLastHint < minGapMs) {
      logger.log(
        `Throttled: minimum gap not met (${config.minHoursBetweenHints}h)`
      );
      return false;
    }
  }

  // Check progressive interval for this specific shortcut (skip if minHoursBetweenHints is 0 for Explorer mode)
  if (
    state.lastHintShownAt &&
    state.hintsShownCount > 0 &&
    config.minHoursBetweenHints > 0
  ) {
    const intervalIndex = Math.min(
      state.hintsShownCount - 1,
      PROGRESSIVE_HINT_INTERVALS.length - 1
    );
    const requiredIntervalHours = PROGRESSIVE_HINT_INTERVALS[intervalIndex];
    const requiredIntervalMs = requiredIntervalHours * 60 * 60 * 1000;
    const timeSinceLastHintForShortcut = now - state.lastHintShownAt;

    if (timeSinceLastHintForShortcut < requiredIntervalMs) {
      logger.log(
        `Throttled: progressive interval not met for ${shortcutId} (${requiredIntervalHours}h)`
      );
      return false;
    }
  }

  return true;
}

/**
 * Record that a hint was shown
 */
export async function recordHintShown(shortcutId: string): Promise<void> {
  const now = Date.now();
  const config = await getGlobalLearningConfig();
  const state = await getLearningState(shortcutId);

  if (!state) {
    return;
  }

  // Update global counters
  await updateGlobalLearningConfig({
    hintsShownThisSession: config.hintsShownThisSession + 1,
    hintsShownToday: config.hintsShownToday + 1,
    lastHintShownAt: now,
  });

  // Update shortcut state
  await updateLearningState(shortcutId, {
    lastHintShownAt: now,
    hintsShownCount: state.hintsShownCount + 1,
  });

  // Transition to learning if in ready state
  if (
    state.lifecycleState === "ready" ||
    state.lifecycleState === "forgotten"
  ) {
    await transitionTo(shortcutId, "learning", "first hint shown");
  }
}

// ============================================================================
// Priority Queue
// ============================================================================

/**
 * Calculate priority for a shortcut based on its state and config
 */
function calculateShortcutPriority(
  state: ShortcutLearningState,
  priorityMode: string
): number {
  // Forgotten shortcuts get highest priority
  if (state.lifecycleState === "forgotten") {
    return PRIORITY_FORGOTTEN - state.priorityRank;
  }

  // High-impact mode: prioritize by usage frequency
  if (priorityMode === "high-impact") {
    return (
      PRIORITY_HIGH_IMPACT_BASE +
      state.usageFrequencyScore * PRIORITY_FREQUENCY_MULTIPLIER -
      state.priorityRank
    );
  }

  // Comprehensive mode: prioritize by time since last hint (staleness)
  return state.lastHintShownAt
    ? Date.now() - state.lastHintShownAt
    : Number.POSITIVE_INFINITY;
}

/**
 * Check if shortcut is eligible for hint
 */
function isEligibleForHint(state: ShortcutLearningState): boolean {
  return (
    state.lifecycleState === "learning" || state.lifecycleState === "forgotten"
  );
}

/**
 * Get the next shortcut to show a hint for based on priority
 */
export async function getNextHintShortcut(): Promise<string | null> {
  const config = await getGlobalLearningConfig();
  const states = await getAllLearningStates();

  // Build list of eligible shortcuts
  const eligible: Array<{ id: string; priority: number }> = [];

  for (const [id, state] of Object.entries(states)) {
    if (!isEligibleForHint(state)) {
      continue;
    }

    const allowed = await isThrottlingAllowed(id);
    if (!allowed) {
      continue;
    }

    const priority = calculateShortcutPriority(state, config.priorityMode);
    eligible.push({ id, priority });
  }

  if (eligible.length === 0) {
    return null;
  }

  // Sort by priority (descending)
  eligible.sort((a, b) => b.priority - a.priority);

  return eligible[0].id;
}
