type LearningStatesGridProps = {
  mastered: number;
  learning: number;
  ready: number;
  forgotten: number;
};

export function LearningStatesGrid({
  mastered,
  learning,
  ready,
  forgotten,
}: LearningStatesGridProps) {
  return (
    <div className="mb-2xl">
      <div className="mb-md font-semibold text-md text-text-primary">
        Learning States
      </div>
      <div className="grid grid-cols-2 gap-sm">
        <div className="rounded-md border border-border bg-surface px-md py-lg">
          <div className="mb-xs font-bold text-[24px] text-accent leading-none">
            {mastered}
          </div>
          <div className="text-sm text-text-secondary">Mastered</div>
        </div>
        <div className="rounded-md border border-border bg-surface px-md py-lg">
          <div className="mb-xs font-bold text-[24px] text-text-primary leading-none">
            {learning}
          </div>
          <div className="text-sm text-text-secondary">Learning</div>
        </div>
        <div className="rounded-md border border-border bg-surface px-md py-lg">
          <div className="mb-xs font-bold text-[24px] text-text-primary leading-none">
            {ready}
          </div>
          <div className="text-sm text-text-secondary">Ready</div>
        </div>
        <div className="rounded-md border border-border bg-surface px-md py-lg">
          <div className="mb-xs font-bold text-[24px] text-text-primary leading-none">
            {forgotten}
          </div>
          <div className="text-sm text-text-secondary">Forgotten</div>
        </div>
      </div>
    </div>
  );
}
