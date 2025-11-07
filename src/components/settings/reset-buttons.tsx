type ResetButtonsProps = {
  confirmRestartObservation: boolean;
  confirmResetProgress: boolean;
  onRestartObservation: () => void;
  onResetProgress: () => void;
};

export function ResetButtons({
  confirmRestartObservation,
  confirmResetProgress,
  onRestartObservation,
  onResetProgress,
}: ResetButtonsProps) {
  return (
    <div className="mb-0 flex flex-col gap-sm">
      <button
        className={`w-full cursor-pointer rounded border px-lg py-2.5 font-medium text-md transition-all ${
          confirmRestartObservation
            ? "border-2 border-red-500 bg-red-50 text-red-700 hover:bg-red-100"
            : "border-border bg-surface text-text-primary hover:border-border-hover hover:bg-surface-hover"
        }`}
        onClick={onRestartObservation}
        type="button"
      >
        {confirmRestartObservation
          ? "⚠️ Click again to confirm restart"
          : "Restart Observation Phase"}
      </button>
      <button
        className={`w-full cursor-pointer rounded border px-lg py-2.5 font-medium text-md transition-all ${
          confirmResetProgress
            ? "border-2 border-red-500 bg-red-50 text-red-700 hover:bg-red-100"
            : "border-border bg-surface text-text-primary hover:border-border-hover hover:bg-surface-hover"
        }`}
        onClick={onResetProgress}
        type="button"
      >
        {confirmResetProgress
          ? "⚠️ Click again to confirm reset"
          : "Reset All Progress"}
      </button>
    </div>
  );
}
