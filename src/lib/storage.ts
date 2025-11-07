import { storage } from "#imports";
import { DEFAULT_NOTIFICATION_DURATION_MS, STORAGE_KEY } from "./constants";
import { generateSessionId, getNextMidnight } from "./date-utils";
import type {
  GlobalLearningConfig,
  ShortcutLearningState,
} from "./types/learning";
import { LEARNING_PRESETS } from "./types/learning";

export type ExtensionSettings = {
  enabled: boolean;
  notificationDuration: number;
  autoDismiss: boolean;
  disabledShortcuts: string[];
  learningStates: Record<string, ShortcutLearningState>;
  globalLearningConfig: GlobalLearningConfig;
};

/**
 * Default global learning configuration (balanced preset)
 */
function getDefaultGlobalConfig(): GlobalLearningConfig {
  const balanced = LEARNING_PRESETS.balanced;
  return {
    observationActionThreshold: 30,
    observationPhaseActive: false,
    totalObservedActions: 0,
    priorityMode: balanced.priorityMode,
    maxHintsPerSession: balanced.maxHintsPerSession,
    maxHintsPerDay: balanced.maxHintsPerDay,
    minHoursBetweenHints: balanced.minHoursBetweenHints,
    currentSessionId: generateSessionId(),
    hintsShownThisSession: 0,
    hintsShownToday: 0,
    lastHintShownAt: null,
    dailyHintResetAt: getNextMidnight(),
  };
}

export const settingsItem = storage.defineItem<ExtensionSettings>(STORAGE_KEY, {
  fallback: {
    enabled: true,
    notificationDuration: DEFAULT_NOTIFICATION_DURATION_MS,
    autoDismiss: true,
    disabledShortcuts: [],
    learningStates: {},
    globalLearningConfig: getDefaultGlobalConfig(),
  },
  version: 1,
});

export async function getSettings(): Promise<ExtensionSettings> {
  return await settingsItem.getValue();
}

export async function saveSettings(
  updates: Partial<ExtensionSettings>
): Promise<void> {
  const current = await getSettings();
  const newSettings = { ...current, ...updates };
  await settingsItem.setValue(newSettings);
}

export function watchSettings(callback: (settings: ExtensionSettings) => void) {
  return settingsItem.watch(callback);
}

/**
 * Check if a notification should be shown for a shortcut
 */
export async function shouldShowNotification(
  shortcutId: string
): Promise<boolean> {
  const settings = await getSettings();

  if (!settings.enabled || settings.disabledShortcuts.includes(shortcutId)) {
    return false;
  }

  // Check adaptive learning state
  const learningState = await getLearningState(shortcutId);
  if (!learningState) {
    return false;
  }

  const lifecycleState = learningState.lifecycleState;

  // Don't show hints during observation phase
  if (lifecycleState === "unobserved" || lifecycleState === "observing") {
    return false;
  }

  // Don't show hints for ready shortcuts (not yet scheduled)
  if (lifecycleState === "ready") {
    return false;
  }

  // Don't show hints for mastered shortcuts
  if (lifecycleState === "mastered") {
    return false;
  }

  // Only show hints for learning and forgotten states
  return lifecycleState === "learning" || lifecycleState === "forgotten";
}

// ============================================================================
// Adaptive Learning System Storage
// ============================================================================

/**
 * Get learning state for a specific shortcut
 */
export async function getLearningState(
  shortcutId: string
): Promise<ShortcutLearningState | null> {
  const settings = await getSettings();
  return settings.learningStates[shortcutId] || null;
}

/**
 * Update learning state for a specific shortcut
 */
export async function updateLearningState(
  shortcutId: string,
  updates: Partial<ShortcutLearningState>
): Promise<void> {
  const settings = await getSettings();
  const currentState = settings.learningStates[shortcutId];

  if (!currentState) {
    throw new Error(
      `Cannot update learning state for ${shortcutId}: state does not exist`
    );
  }

  const updatedStates = {
    ...settings.learningStates,
    [shortcutId]: { ...currentState, ...updates },
  };

  await saveSettings({ learningStates: updatedStates });
}

/**
 * Get all learning states
 */
export async function getAllLearningStates(): Promise<
  Record<string, ShortcutLearningState>
> {
  const settings = await getSettings();
  return settings.learningStates || {};
}

/**
 * Get global learning configuration
 */
export async function getGlobalLearningConfig(): Promise<GlobalLearningConfig> {
  const settings = await getSettings();
  return settings.globalLearningConfig;
}

/**
 * Update global learning configuration
 */
export async function updateGlobalLearningConfig(
  updates: Partial<GlobalLearningConfig>
): Promise<void> {
  const settings = await getSettings();
  const newConfig = { ...settings.globalLearningConfig, ...updates };
  await saveSettings({ globalLearningConfig: newConfig });
}

/**
 * Watch for changes to global learning configuration
 */
export function watchGlobalLearningConfig(
  callback: (config: GlobalLearningConfig) => void
) {
  return settingsItem.watch((settings) => {
    callback(settings.globalLearningConfig);
  });
}

/**
 * Batch update multiple learning states in a single write operation
 */
export async function batchUpdateLearningStates(
  updates: Record<string, Partial<ShortcutLearningState>>
): Promise<void> {
  const settings = await getSettings();
  const updatedStates = { ...settings.learningStates };

  for (const [shortcutId, update] of Object.entries(updates)) {
    const currentState = updatedStates[shortcutId];
    if (!currentState) {
      continue;
    }
    updatedStates[shortcutId] = { ...currentState, ...update };
  }

  await saveSettings({ learningStates: updatedStates });
}
