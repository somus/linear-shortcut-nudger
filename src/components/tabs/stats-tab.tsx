import type { GlobalLearningConfig } from "@/lib/types/learning";
import { HintStatsGrid } from "../stats/hint-stats-grid";
import { LearningStatesGrid } from "../stats/learning-states-grid";
import { ProgressCircle } from "../ui/progress-circle";
import { TipCard } from "../ui/tip-card";

type StatsTabProps = {
  progress: number;
  statesByLifecycle: {
    mastered: number;
    learning: number;
    ready: number;
    forgotten: number;
  };
  learningConfig: GlobalLearningConfig;
  nextHintAvailableIn: string | null;
};

export function StatsTab({
  progress,
  statesByLifecycle,
  learningConfig,
  nextHintAvailableIn,
}: StatsTabProps) {
  return (
    <div className="space-y-2xl p-2xl">
      {/* Progress Card */}
      <div className="mb-2xl rounded-lg border border-border bg-surface p-2xl text-center">
        <ProgressCircle className="mb-lg" progress={progress} />
        <div className="font-medium text-md text-text-secondary">
          Shortcuts Mastered
        </div>
      </div>

      <LearningStatesGrid
        forgotten={statesByLifecycle.forgotten}
        learning={statesByLifecycle.learning}
        mastered={statesByLifecycle.mastered}
        ready={statesByLifecycle.ready}
      />

      <HintStatsGrid
        hintsShownThisSession={learningConfig.hintsShownThisSession}
        hintsShownToday={learningConfig.hintsShownToday}
        maxHintsPerDay={learningConfig.maxHintsPerDay}
        maxHintsPerSession={learningConfig.maxHintsPerSession}
        nextHintAvailableIn={nextHintAvailableIn}
      />

      <TipCard
        description="Use keyboard shortcuts instead of clicking to reach mastery faster."
        title="Keep practicing!"
      />
    </div>
  );
}
