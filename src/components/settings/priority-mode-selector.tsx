type PriorityModeSelectorProps = {
  priorityMode: "high-impact" | "comprehensive";
  onChange: (mode: "high-impact" | "comprehensive") => void;
};

export function PriorityModeSelector({
  priorityMode,
  onChange,
}: PriorityModeSelectorProps) {
  return (
    <div className="mb-2xl">
      <div className="mb-xs font-semibold text-md text-text-primary">
        Priority Mode
      </div>
      <div className="mt-md flex flex-col gap-sm">
        <label className="flex cursor-pointer items-start gap-md rounded-md border border-border bg-surface p-md transition-all hover:border-border-hover hover:bg-surface-hover">
          <input
            checked={priorityMode === "high-impact"}
            className="mt-0.5 cursor-pointer"
            name="priorityMode"
            onChange={() => onChange("high-impact")}
            style={{ accentColor: "#5E6AD2" }}
            type="radio"
          />
          <div>
            <div className="mb-0.5 font-medium text-md text-text-primary">
              High Impact
            </div>
            <div className="text-sm text-text-secondary leading-snug">
              Focus on your most-used shortcuts
            </div>
          </div>
        </label>
        <label className="flex cursor-pointer items-start gap-md rounded-md border border-border bg-surface p-md transition-all hover:border-border-hover hover:bg-surface-hover">
          <input
            checked={priorityMode === "comprehensive"}
            className="mt-0.5 cursor-pointer"
            name="priorityMode"
            onChange={() => onChange("comprehensive")}
            style={{ accentColor: "#5E6AD2" }}
            type="radio"
          />
          <div>
            <div className="mb-0.5 font-medium text-md text-text-primary">
              Comprehensive
            </div>
            <div className="text-sm text-text-secondary leading-snug">
              Learn all shortcuts equally
            </div>
          </div>
        </label>
      </div>
    </div>
  );
}
