type HintStatsGridProps = {
  hintsShownThisSession: number;
  maxHintsPerSession: number;
  hintsShownToday: number;
  maxHintsPerDay: number;
  nextHintAvailableIn: string | null;
};

export function HintStatsGrid({
  hintsShownThisSession,
  maxHintsPerSession,
  hintsShownToday,
  maxHintsPerDay,
  nextHintAvailableIn,
}: HintStatsGridProps) {
  return (
    <div className="mb-2xl">
      <div className="mb-md font-semibold text-md text-text-primary">
        Today's Hints
      </div>
      <div className="grid grid-cols-2 gap-sm">
        <div className="rounded-md border border-border bg-surface px-md py-lg">
          <div className="mb-xs font-bold text-[24px] text-accent leading-none">
            {hintsShownThisSession}/{maxHintsPerSession}
          </div>
          <div className="text-sm text-text-secondary">This Session</div>
        </div>
        <div className="rounded-md border border-border bg-surface px-md py-lg">
          <div className="mb-xs font-bold text-[24px] text-accent leading-none">
            {hintsShownToday}/{maxHintsPerDay}
          </div>
          <div className="text-sm text-text-secondary">Today</div>
        </div>
      </div>
      {nextHintAvailableIn && (
        <div className="mt-md rounded-md border border-border bg-surface p-md text-center">
          <div className="text-sm text-text-secondary">
            Next hint available in{" "}
            <span className="font-semibold text-accent">
              {nextHintAvailableIn}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
