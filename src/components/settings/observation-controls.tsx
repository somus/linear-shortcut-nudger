import { RangeSlider } from "../ui/range-slider";
import { Toggle } from "../ui/toggle";

type ObservationControlsProps = {
  observationEnabled: boolean;
  observationActionThreshold: number;
  onToggleObservation: (enabled: boolean) => void;
  onThresholdChange: (value: number) => void;
};

export function ObservationControls({
  observationEnabled,
  observationActionThreshold,
  onToggleObservation,
  onThresholdChange,
}: ObservationControlsProps) {
  return (
    <div className="mb-2xl">
      <div className="mb-md flex items-center justify-between gap-lg">
        <div>
          <div className="mb-xs font-semibold text-md text-text-primary">
            Observation Phase
          </div>
          <div className="text-base text-text-secondary leading-snug">
            Track usage patterns before showing hints
          </div>
        </div>
        <Toggle
          checked={observationEnabled}
          onChange={() => onToggleObservation(!observationEnabled)}
        />
      </div>

      {observationEnabled && (
        <div className="mt-md">
          <RangeSlider
            formatValue={(value) => `${value} actions`}
            label="Action Threshold"
            max={100}
            min={10}
            onChange={onThresholdChange}
            step={5}
            value={observationActionThreshold}
          />
          <div className="mt-xs text-text-secondary text-xs leading-snug">
            Number of actions to observe before showing hints
          </div>
        </div>
      )}
    </div>
  );
}
