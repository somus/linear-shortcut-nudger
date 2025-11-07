import type { ShortcutLearningState } from "@/lib/types/learning";
import { Badge } from "../ui/badge";
import { Toggle } from "../ui/toggle";
import { KeyboardShortcut } from "./keyboard-shortcut";

type ShortcutItemProps = {
  shortcut: {
    id: string;
    shortcut: string;
    description: string;
    isSequential?: boolean;
  };
  learningState?: ShortcutLearningState;
  isDisabled: boolean;
  onToggle: (shortcutId: string) => void;
};

const STATE_LABELS: Record<string, string> = {
  unobserved: "Unobserved",
  observing: "Observing",
  ready: "Ready",
  learning: "Learning",
  mastered: "Mastered",
  forgotten: "Forgotten",
};

export function ShortcutItem({
  shortcut,
  learningState,
  isDisabled,
  onToggle,
}: ShortcutItemProps) {
  const lifecycleState = learningState?.lifecycleState || "unobserved";

  return (
    <div className="flex items-center justify-between rounded-md border border-border bg-surface p-md transition-all hover:border-border-hover hover:bg-surface-hover">
      <div className="flex-1">
        <div className="mb-sm flex flex-wrap items-center gap-md">
          <KeyboardShortcut
            isSequential={shortcut.isSequential}
            shortcut={shortcut.shortcut}
          />
          <span className="text-md text-text-primary">
            {shortcut.description}
          </span>
          <Badge variant={lifecycleState as never}>
            {STATE_LABELS[lifecycleState]}
          </Badge>
        </div>

        <div className="flex gap-md text-sm text-text-secondary">
          <span className="inline-flex items-center gap-1">
            <span className="text-sm">👁️</span>
            {learningState?.hintsShownCount || 0} hints
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="text-sm">⌨️</span>
            {learningState?.successfulKeyboardUses || 0}/
            {learningState?.masteryThreshold || 0} uses
          </span>
        </div>
      </div>

      <Toggle checked={!isDisabled} onChange={() => onToggle(shortcut.id)} />
    </div>
  );
}
