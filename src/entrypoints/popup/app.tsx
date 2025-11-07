import { useEffect, useMemo, useState } from "react";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { SettingsTab } from "@/components/tabs/settings-tab";
import { ShortcutsTab } from "@/components/tabs/shortcuts-tab";
import { StatsTab } from "@/components/tabs/stats-tab";
import { useConfirmation } from "@/hooks/use-confirmation";
import {
  checkObservationCompletion,
  completeObservationPhase,
  initializeObservationPhase,
} from "@/lib/adaptive-learning";
import { logger } from "@/lib/logger";
import { LINEAR_SHORTCUTS } from "@/lib/shortcuts";
import {
  type ExtensionSettings,
  getAllLearningStates,
  getGlobalLearningConfig,
  getSettings,
  saveSettings,
  updateGlobalLearningConfig,
} from "@/lib/storage";
import type {
  GlobalLearningConfig,
  ShortcutLearningState,
} from "@/lib/types/learning";
import { LEARNING_PRESETS } from "@/lib/types/learning";

type Tab = "settings" | "stats" | "shortcuts";

function Popup() {
  const [settings, setSettings] = useState<ExtensionSettings | null>(null);
  const [learningConfig, setLearningConfig] =
    useState<GlobalLearningConfig | null>(null);
  const [learningStates, setLearningStates] = useState<
    Record<string, ShortcutLearningState>
  >({});
  const [activeTab, setActiveTab] = useState<Tab>("stats");
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [observationProgress, setObservationProgress] = useState(0);
  const [customModeEnabled, setCustomModeEnabled] = useState(false);

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional
  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    const loaded = await getSettings();
    setSettings(loaded);

    const config = await getGlobalLearningConfig();
    setLearningConfig(config);

    const states = await getAllLearningStates();
    setLearningStates(states);

    // Calculate observation progress
    if (
      config.observationPhaseActive &&
      config.observationActionThreshold > 0
    ) {
      const progress = Math.min(
        Math.round(
          (config.totalObservedActions / config.observationActionThreshold) *
            100
        ),
        100
      );
      setObservationProgress(progress);
    } else {
      setObservationProgress(0);
    }
  };

  const updateSetting = async (updates: Partial<ExtensionSettings>) => {
    if (!settings) {
      return;
    }

    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    await saveSettings(updates);
  };

  const toggleEnabled = () => {
    updateSetting({ enabled: !settings?.enabled });
  };

  const updateLearningConfig = async (
    updates: Partial<GlobalLearningConfig>
  ) => {
    if (!learningConfig) {
      return;
    }

    // Enable custom mode when manually changing settings
    setCustomModeEnabled(true);

    const newConfig = { ...learningConfig, ...updates };
    setLearningConfig(newConfig);
    await updateGlobalLearningConfig(updates);
  };

  const applyPreset = async (presetName: string) => {
    const preset = LEARNING_PRESETS[presetName];
    if (!preset) {
      return;
    }

    // Disable custom mode when applying a preset
    setCustomModeEnabled(false);

    // Update config without triggering custom mode
    if (!learningConfig) {
      return;
    }

    const updates = {
      priorityMode: preset.priorityMode,
      maxHintsPerSession: preset.maxHintsPerSession,
      maxHintsPerDay: preset.maxHintsPerDay,
      minHoursBetweenHints: preset.minHoursBetweenHints,
    };

    const newConfig = { ...learningConfig, ...updates };
    setLearningConfig(newConfig);
    await updateGlobalLearningConfig(updates);
  };

  const enableCustomMode = () => {
    setCustomModeEnabled(true);
  };

  const restartObservationAction = async () => {
    logger.log("Restarting observation...");

    // Clear all learning states
    await saveSettings({ learningStates: {} });

    // Restart observation
    await initializeObservationPhase();

    // Reload settings
    await loadSettings();
    logger.log("Restart complete");
  };

  const resetProgressAction = async () => {
    logger.log("Resetting progress...");

    // Clear settings
    await updateSetting({
      disabledShortcuts: [],
    });

    // Clear all learning states
    await saveSettings({ learningStates: {} });

    // Restart observation
    await initializeObservationPhase();

    // Reload settings to update UI
    await loadSettings();
    logger.log("Reset complete");
  };

  // Confirmation hooks for destructive actions
  const restartObservationConfirm = useConfirmation(
    restartObservationAction,
    3000
  );
  const resetProgressConfirm = useConfirmation(resetProgressAction, 3000);

  const completeObservationManually = async () => {
    const isComplete = await checkObservationCompletion();
    if (isComplete || observationProgress >= 100) {
      await completeObservationPhase();
      await loadSettings();
    }
  };

  const toggleShortcut = async (shortcutId: string) => {
    if (!settings) {
      return;
    }
    const isCurrentlyDisabled = settings.disabledShortcuts.includes(shortcutId);

    if (isCurrentlyDisabled) {
      await updateSetting({
        disabledShortcuts: settings.disabledShortcuts.filter(
          (id) => id !== shortcutId
        ),
      });
    } else {
      await updateSetting({
        disabledShortcuts: [...settings.disabledShortcuts, shortcutId],
      });
    }
  };

  const enableAllShortcuts = async () => {
    await updateSetting({ disabledShortcuts: [] });
  };

  const disableAllShortcuts = async () => {
    const allIds = LINEAR_SHORTCUTS.map((s) => s.id);
    await updateSetting({ disabledShortcuts: allIds });
  };

  const toggleCategory = async (shortcutIds: string[], enable: boolean) => {
    if (!settings) {
      return;
    }

    let newDisabledShortcuts: string[];

    if (enable) {
      // Remove all shortcutIds from disabled list
      newDisabledShortcuts = settings.disabledShortcuts.filter(
        (id) => !shortcutIds.includes(id)
      );
    } else {
      // Add all shortcutIds to disabled list (avoiding duplicates)
      const toAdd = shortcutIds.filter(
        (id) => !settings.disabledShortcuts.includes(id)
      );
      newDisabledShortcuts = [...settings.disabledShortcuts, ...toAdd];
    }

    await updateSetting({ disabledShortcuts: newDisabledShortcuts });
  };

  const filteredShortcuts = useMemo(
    () =>
      LINEAR_SHORTCUTS.filter((shortcut) => {
        const matchesSearch =
          shortcut.description
            .toLowerCase()
            .includes(searchTerm.toLowerCase()) ||
          shortcut.shortcut.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory =
          categoryFilter === "all" || shortcut.category === categoryFilter;
        return matchesSearch && matchesCategory;
      }),
    [searchTerm, categoryFilter]
  );

  const groupedShortcuts = useMemo(
    () =>
      filteredShortcuts.reduce(
        (acc, shortcut) => {
          if (!acc[shortcut.category]) {
            acc[shortcut.category] = [];
          }
          acc[shortcut.category].push(shortcut);
          return acc;
        },
        {} as Record<string, typeof LINEAR_SHORTCUTS>
      ),
    [filteredShortcuts]
  );

  // Adaptive learning stats
  const statesByLifecycle = useMemo(() => {
    const result = {
      unobserved: 0,
      observing: 0,
      ready: 0,
      learning: 0,
      mastered: 0,
      forgotten: 0,
    };
    for (const state of Object.values(learningStates)) {
      result[state.lifecycleState] += 1;
    }
    return result;
  }, [learningStates]);

  const currentPreset = useMemo(() => {
    if (!learningConfig) {
      return null;
    }

    for (const [name, preset] of Object.entries(LEARNING_PRESETS)) {
      if (
        preset.priorityMode === learningConfig.priorityMode &&
        preset.maxHintsPerSession === learningConfig.maxHintsPerSession &&
        preset.maxHintsPerDay === learningConfig.maxHintsPerDay &&
        preset.minHoursBetweenHints === learningConfig.minHoursBetweenHints
      ) {
        return name;
      }
    }
    return "custom";
  }, [learningConfig]);

  const nextHintAvailableIn = useMemo(() => {
    if (
      !(learningConfig?.lastHintShownAt && learningConfig.minHoursBetweenHints)
    ) {
      return null;
    }

    const now = Date.now();
    const minGapMs = learningConfig.minHoursBetweenHints * 60 * 60 * 1000;
    const nextAvailable = learningConfig.lastHintShownAt + minGapMs;
    const remaining = nextAvailable - now;

    if (remaining <= 0) {
      return null;
    }

    const minutes = Math.ceil(remaining / (60 * 1000));
    if (minutes < 60) {
      return `${minutes}m`;
    }
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
  }, [learningConfig]);

  if (!(settings && learningConfig)) {
    return (
      <div className="min-h-[500px] w-[400px] bg-background">
        <div className="p-12 text-center text-text-secondary">Loading...</div>
      </div>
    );
  }

  const totalShortcuts = LINEAR_SHORTCUTS.length;
  const learnedShortcuts = Object.values(learningStates).filter(
    (state) => state.lifecycleState === "mastered"
  ).length;
  const progress = Math.round((learnedShortcuts / totalShortcuts) * 100);

  return (
    <div className="flex h-[600px] w-[400px] flex-col bg-background">
      <Header />
      {/* Tabs */}
      <div className="flex gap-sm border-border border-b bg-background px-2xl">
        <button
          className={`-mb-px relative cursor-pointer border-b-2 border-none bg-transparent px-lg py-md font-medium text-md transition-colors duration-200 ${
            activeTab === "stats" ? "tab-active" : "tab-inactive"
          }`}
          onClick={() => setActiveTab("stats")}
          type="button"
        >
          Progress
        </button>
        <button
          className={`-mb-px relative cursor-pointer border-b-2 border-none bg-transparent px-lg py-md font-medium text-md transition-colors duration-200 ${
            activeTab === "shortcuts" ? "tab-active" : "tab-inactive"
          }`}
          onClick={() => setActiveTab("shortcuts")}
          type="button"
        >
          Shortcuts
        </button>
        <button
          className={`-mb-px relative cursor-pointer border-b-2 border-none bg-transparent px-lg py-md font-medium text-md transition-colors duration-200 ${
            activeTab === "settings" ? "tab-active" : "tab-inactive"
          }`}
          onClick={() => setActiveTab("settings")}
          type="button"
        >
          Settings
        </button>
      </div>

      {/* Content */}
      <div className="scrollbar-track-transparent scrollbar-thumb-scrollbar scrollbar-thin scrollbar-thumb-rounded flex-1 overflow-y-auto">
        {activeTab === "settings" && (
          <SettingsTab
            confirmResetProgress={resetProgressConfirm.confirming}
            confirmRestartObservation={restartObservationConfirm.confirming}
            currentPreset={currentPreset}
            customModeEnabled={customModeEnabled}
            learningConfig={learningConfig}
            observationProgress={observationProgress}
            onApplyPreset={applyPreset}
            onCompleteObservation={completeObservationManually}
            onEnableCustomMode={enableCustomMode}
            onNotificationDurationChange={(duration) =>
              updateSetting({ notificationDuration: duration })
            }
            onResetProgress={resetProgressConfirm.handleClick}
            onRestartObservation={restartObservationConfirm.handleClick}
            onToggleAutoDismiss={() =>
              updateSetting({ autoDismiss: !settings.autoDismiss })
            }
            onToggleEnabled={toggleEnabled}
            onUpdateLearningConfig={updateLearningConfig}
            settings={settings}
          />
        )}

        {activeTab === "stats" && (
          <StatsTab
            learningConfig={learningConfig}
            nextHintAvailableIn={nextHintAvailableIn}
            progress={progress}
            statesByLifecycle={statesByLifecycle}
          />
        )}

        {activeTab === "shortcuts" && (
          <ShortcutsTab
            categoryFilter={categoryFilter}
            disabledShortcuts={settings.disabledShortcuts}
            groupedShortcuts={groupedShortcuts}
            learningStates={learningStates}
            onCategoryChange={setCategoryFilter}
            onDisableAll={disableAllShortcuts}
            onEnableAll={enableAllShortcuts}
            onSearchChange={setSearchTerm}
            onToggleCategory={toggleCategory}
            onToggleShortcut={toggleShortcut}
            searchTerm={searchTerm}
          />
        )}
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}

export default Popup;
