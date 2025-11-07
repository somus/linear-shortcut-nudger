import { RangeSlider } from "../ui/range-slider";
import { Toggle } from "../ui/toggle";

type ToastBehaviorSettingsProps = {
  autoDismiss: boolean;
  notificationDuration: number;
  onToggleAutoDismiss: () => void;
  onDurationChange: (duration: number) => void;
};

export function ToastBehaviorSettings({
  autoDismiss,
  notificationDuration,
  onToggleAutoDismiss,
  onDurationChange,
}: ToastBehaviorSettingsProps) {
  return (
    <div className="mb-2xl">
      <div className="mb-xs font-semibold text-md text-text-primary">
        Toast Behavior
      </div>
      <div className="mt-md flex items-center justify-between gap-lg">
        <div>
          <div className="mb-xs font-semibold text-md text-text-primary">
            Auto-dismiss
          </div>
          <div className="text-base text-text-secondary leading-snug">
            Automatically close hints after a delay
          </div>
        </div>
        <Toggle checked={autoDismiss} onChange={onToggleAutoDismiss} />
      </div>
      {autoDismiss && (
        <div className="mt-lg">
          <div className="mb-xs font-semibold text-md text-text-primary">
            Dismiss after
          </div>
          <div className="mt-sm flex items-center gap-md">
            <RangeSlider
              formatValue={(value) => `${(value / 1000).toFixed(1)}s`}
              max={10_000}
              min={2000}
              onChange={onDurationChange}
              step={500}
              value={notificationDuration}
            />
          </div>
        </div>
      )}
    </div>
  );
}
