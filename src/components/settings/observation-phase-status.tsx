import { Button } from "../ui/button";

type ObservationPhaseStatusProps = {
  observationPhaseActive: boolean;
  observationActionThreshold: number;
  totalObservedActions: number;
  observationProgress: number;
  onCompleteObservation: () => void;
};

export function ObservationPhaseStatus({
  observationPhaseActive,
  observationActionThreshold,
  totalObservedActions,
  observationProgress,
  onCompleteObservation,
}: ObservationPhaseStatusProps) {
  if (!observationPhaseActive || observationActionThreshold === 0) {
    return null;
  }

  return (
    <div className="mb-2xl rounded-lg border border-accent-border bg-accent-muted p-lg">
      <div className="mb-md flex items-center justify-between">
        <div className="font-semibold text-md text-text-primary">
          Observation Phase Active
        </div>
        <div className="font-semibold text-accent text-md">
          {observationProgress}%
        </div>
      </div>
      <div className="mb-md h-2 w-full overflow-hidden rounded-full bg-surface">
        <div
          className="h-full bg-accent transition-all duration-300"
          style={{ width: `${observationProgress}%` }}
        />
      </div>
      <div className="text-sm text-text-secondary leading-snug">
        Learning your usage patterns: {totalObservedActions} of{" "}
        {observationActionThreshold} actions tracked
      </div>
      {observationProgress >= 100 && (
        <Button
          className="mt-md w-full"
          onClick={onCompleteObservation}
          variant="primary"
        >
          Complete Observation Now
        </Button>
      )}
    </div>
  );
}
