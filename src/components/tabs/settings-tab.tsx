import type { ExtensionSettings } from "@/lib/storage";
import type { GlobalLearningConfig } from "@/lib/types/learning";
import { EnableNudgesToggle } from "../settings/enable-nudges-toggle";
import { HintFrequencyControls } from "../settings/hint-frequency-controls";
import { LearningPresetSelector } from "../settings/learning-preset-selector";
import { ObservationControls } from "../settings/observation-controls";
import { ObservationPhaseStatus } from "../settings/observation-phase-status";
import { PriorityModeSelector } from "../settings/priority-mode-selector";
import { ResetButtons } from "../settings/reset-buttons";
import { ToastBehaviorSettings } from "../settings/toast-behavior-settings";

type SettingsTabProps = {
  settings: ExtensionSettings;
  learningConfig: GlobalLearningConfig;
  observationProgress: number;
  currentPreset: string | null;
  customModeEnabled: boolean;
  confirmRestartObservation: boolean;
  confirmResetProgress: boolean;
  onToggleEnabled: () => void;
  onToggleAutoDismiss: () => void;
  onNotificationDurationChange: (duration: number) => void;
  onCompleteObservation: () => void;
  onApplyPreset: (preset: string) => void;
  onEnableCustomMode: () => void;
  onUpdateLearningConfig: (updates: Partial<GlobalLearningConfig>) => void;
  onRestartObservation: () => void;
  onResetProgress: () => void;
};

export function SettingsTab({
  settings,
  learningConfig,
  observationProgress,
  currentPreset,
  customModeEnabled,
  confirmRestartObservation,
  confirmResetProgress,
  onToggleEnabled,
  onToggleAutoDismiss,
  onNotificationDurationChange,
  onCompleteObservation,
  onApplyPreset,
  onEnableCustomMode,
  onUpdateLearningConfig,
  onRestartObservation,
  onResetProgress,
}: SettingsTabProps) {
  return (
    <div className="space-y-2xl p-2xl">
      <EnableNudgesToggle
        enabled={settings.enabled}
        onToggle={onToggleEnabled}
      />

      <ObservationPhaseStatus
        observationActionThreshold={learningConfig.observationActionThreshold}
        observationPhaseActive={learningConfig.observationPhaseActive}
        observationProgress={observationProgress}
        onCompleteObservation={onCompleteObservation}
        totalObservedActions={learningConfig.totalObservedActions}
      />

      <ObservationControls
        observationActionThreshold={learningConfig.observationActionThreshold}
        observationEnabled={learningConfig.observationActionThreshold > 0}
        onThresholdChange={(value) =>
          onUpdateLearningConfig({ observationActionThreshold: value })
        }
        onToggleObservation={(enabled) =>
          onUpdateLearningConfig({
            observationActionThreshold: enabled ? 30 : 0,
          })
        }
      />

      <LearningPresetSelector
        currentPreset={currentPreset}
        customModeEnabled={customModeEnabled}
        onEnableCustomMode={onEnableCustomMode}
        onSelectPreset={onApplyPreset}
      />

      {customModeEnabled && (
        <>
          <PriorityModeSelector
            onChange={(mode) => onUpdateLearningConfig({ priorityMode: mode })}
            priorityMode={learningConfig.priorityMode}
          />

          <HintFrequencyControls
            maxHintsPerDay={learningConfig.maxHintsPerDay}
            maxHintsPerSession={learningConfig.maxHintsPerSession}
            minHoursBetweenHints={learningConfig.minHoursBetweenHints}
            onMaxHintsPerDayChange={(value) =>
              onUpdateLearningConfig({ maxHintsPerDay: value })
            }
            onMaxHintsPerSessionChange={(value) =>
              onUpdateLearningConfig({ maxHintsPerSession: value })
            }
            onMinHoursBetweenHintsChange={(value) =>
              onUpdateLearningConfig({ minHoursBetweenHints: value })
            }
          />
        </>
      )}

      <ToastBehaviorSettings
        autoDismiss={settings.autoDismiss}
        notificationDuration={settings.notificationDuration}
        onDurationChange={onNotificationDurationChange}
        onToggleAutoDismiss={onToggleAutoDismiss}
      />

      <ResetButtons
        confirmResetProgress={confirmResetProgress}
        confirmRestartObservation={confirmRestartObservation}
        onResetProgress={onResetProgress}
        onRestartObservation={onRestartObservation}
      />
    </div>
  );
}
