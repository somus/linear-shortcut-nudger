import { RangeSlider } from "../ui/range-slider";

type HintFrequencyControlsProps = {
  maxHintsPerSession: number;
  maxHintsPerDay: number;
  minHoursBetweenHints: number;
  onMaxHintsPerSessionChange: (value: number) => void;
  onMaxHintsPerDayChange: (value: number) => void;
  onMinHoursBetweenHintsChange: (value: number) => void;
};

export function HintFrequencyControls({
  maxHintsPerSession,
  maxHintsPerDay,
  minHoursBetweenHints,
  onMaxHintsPerSessionChange,
  onMaxHintsPerDayChange,
  onMinHoursBetweenHintsChange,
}: HintFrequencyControlsProps) {
  return (
    <div className="mb-2xl">
      <div className="mb-xs font-semibold text-md text-text-primary">
        Hint Frequency
      </div>
      <div className="space-y-md">
        <RangeSlider
          label="Per Session"
          max={10}
          min={1}
          onChange={onMaxHintsPerSessionChange}
          value={maxHintsPerSession}
        />
        <RangeSlider
          label="Per Day"
          max={20}
          min={1}
          onChange={onMaxHintsPerDayChange}
          value={maxHintsPerDay}
        />
        <RangeSlider
          formatValue={(value) => `${value}h`}
          label="Min Hours Between"
          max={6}
          min={0.5}
          onChange={onMinHoursBetweenHintsChange}
          step={0.5}
          value={minHoursBetweenHints}
        />
      </div>
    </div>
  );
}
