type LearningPresetSelectorProps = {
  currentPreset: string | null;
  customModeEnabled: boolean;
  onSelectPreset: (preset: string) => void;
  onEnableCustomMode: () => void;
};

type PresetButtonProps = {
  label: string;
  description: string;
  isSelected: boolean;
  onClick: () => void;
};

function PresetButton({
  label,
  description,
  isSelected,
  onClick,
}: PresetButtonProps) {
  return (
    <button
      className={`cursor-pointer rounded-md border p-md text-left transition-all ${
        isSelected
          ? "border-2 border-accent bg-accent-muted"
          : "border-border bg-surface hover:border-border-hover hover:bg-surface-hover"
      }`}
      onClick={onClick}
      type="button"
    >
      <div className="mb-0.5 flex items-center gap-1 font-medium text-md text-text-primary">
        {isSelected && <span>✓</span>}
        {label}
      </div>
      <div className="text-sm text-text-secondary leading-snug">
        {description}
      </div>
    </button>
  );
}

export function LearningPresetSelector({
  currentPreset,
  customModeEnabled,
  onSelectPreset,
  onEnableCustomMode,
}: LearningPresetSelectorProps) {
  return (
    <div className="mb-2xl">
      <div className="mb-xs font-semibold text-md text-text-primary">
        Learning Profile
      </div>
      <div className="mt-md grid grid-cols-2 gap-sm">
        <PresetButton
          description="Moderate hints, high-impact"
          isSelected={currentPreset === "balanced" && !customModeEnabled}
          label="Balanced"
          onClick={() => onSelectPreset("balanced")}
        />
        <PresetButton
          description="Frequent hints, fast pace"
          isSelected={currentPreset === "fastLearner" && !customModeEnabled}
          label="Fast Learner"
          onClick={() => onSelectPreset("fastLearner")}
        />
        <PresetButton
          description="Fewer hints, slow pace"
          isSelected={currentPreset === "gradualLearner" && !customModeEnabled}
          label="Gradual"
          onClick={() => onSelectPreset("gradualLearner")}
        />
        <PresetButton
          description="Maximum hints, all shortcuts"
          isSelected={currentPreset === "explorer" && !customModeEnabled}
          label="Explorer"
          onClick={() => onSelectPreset("explorer")}
        />
        <PresetButton
          description="Advanced settings"
          isSelected={customModeEnabled || currentPreset === "custom"}
          label="Custom"
          onClick={onEnableCustomMode}
        />
      </div>
      {customModeEnabled && (
        <div className="mt-md rounded-md border border-border bg-surface p-md">
          <div className="text-sm text-text-secondary">
            ⚙️ Using{" "}
            <span className="font-semibold text-text-primary">custom</span>{" "}
            settings - adjust advanced options below
          </div>
        </div>
      )}
      {currentPreset === "explorer" && !customModeEnabled && (
        <div className="mt-md rounded-md border border-accent-border bg-accent-muted p-md">
          <div className="text-sm text-text-secondary">
            💡 Explorer mode skips observation and shows hints immediately for
            all shortcuts
          </div>
        </div>
      )}
    </div>
  );
}
