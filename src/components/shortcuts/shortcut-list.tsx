import type { ShortcutLearningState } from "@/lib/types/learning";
import { ShortcutItem } from "./shortcut-item";

type ShortcutListProps = {
  groupedShortcuts: Record<
    string,
    Array<{
      id: string;
      shortcut: string;
      description: string;
      category: string;
    }>
  >;
  learningStates: Record<string, ShortcutLearningState>;
  disabledShortcuts: string[];
  onToggleShortcut: (shortcutId: string) => void;
  onToggleCategory?: (shortcutIds: string[], enable: boolean) => void;
};

function capitalize(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function ShortcutList({
  groupedShortcuts,
  learningStates,
  disabledShortcuts,
  onToggleShortcut,
  onToggleCategory,
}: ShortcutListProps) {
  const handleToggleCategory = (category: string, enable: boolean) => {
    const shortcuts = groupedShortcuts[category];
    if (!(shortcuts && onToggleCategory)) {
      return;
    }

    const shortcutIds = shortcuts.map((s) => s.id);
    onToggleCategory(shortcutIds, enable);
  };

  const isCategoryEnabled = (category: string) => {
    const shortcuts = groupedShortcuts[category];
    if (!shortcuts || shortcuts.length === 0) {
      return false;
    }
    return shortcuts.some((s) => !disabledShortcuts.includes(s.id));
  };

  return (
    <div>
      {/* Shortcuts List */}
      {Object.entries(groupedShortcuts).map(([category, shortcuts]) => {
        const categoryEnabled = isCategoryEnabled(category);

        return (
          <div className="mb-2xl" key={category}>
            <div className="mb-md flex items-center justify-between border-border-subtle border-b py-xs">
              <h3 className="font-semibold text-sm text-text-tertiary uppercase tracking-wide">
                {capitalize(category)}
              </h3>
              <button
                className="text-accent text-xs transition-colors hover:text-accent-text"
                onClick={() => handleToggleCategory(category, !categoryEnabled)}
                type="button"
              >
                {categoryEnabled ? "Disable all" : "Enable all"}
              </button>
            </div>

            <div className="space-y-sm">
              {shortcuts.map((shortcut) => (
                <ShortcutItem
                  isDisabled={disabledShortcuts.includes(shortcut.id)}
                  key={shortcut.id}
                  learningState={learningStates[shortcut.id]}
                  onToggle={onToggleShortcut}
                  shortcut={shortcut}
                />
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
