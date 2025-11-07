import { Toggle } from "../ui/toggle";

type EnableNudgesToggleProps = {
  enabled: boolean;
  onToggle: () => void;
};

export function EnableNudgesToggle({
  enabled,
  onToggle,
}: EnableNudgesToggleProps) {
  return (
    <div className="mb-2xl">
      <div className="flex items-center justify-between gap-lg">
        <div>
          <div className="mb-xs font-semibold text-md text-text-primary">
            Enable Nudges
          </div>
          <div className="text-base text-text-secondary leading-snug">
            Show keyboard shortcut hints when you use your mouse
          </div>
        </div>
        <Toggle checked={enabled} onChange={onToggle} />
      </div>
    </div>
  );
}
