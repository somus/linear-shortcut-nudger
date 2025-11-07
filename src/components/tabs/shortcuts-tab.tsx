import type { ShortcutLearningState } from "@/lib/types/learning";
import { ShortcutList } from "../shortcuts/shortcut-list";
import { ShortcutSearchBar } from "../shortcuts/shortcut-search-bar";

type ShortcutsTabProps = {
  searchTerm: string;
  categoryFilter: string;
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
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onToggleShortcut: (shortcutId: string) => void;
  onToggleCategory?: (shortcutIds: string[], enable: boolean) => void;
  onEnableAll: () => void;
  onDisableAll: () => void;
};

export function ShortcutsTab({
  searchTerm,
  categoryFilter,
  groupedShortcuts,
  learningStates,
  disabledShortcuts,
  onSearchChange,
  onCategoryChange,
  onToggleShortcut,
  onToggleCategory,
  onEnableAll,
  onDisableAll,
}: ShortcutsTabProps) {
  // Calculate if all shortcuts are enabled/disabled
  const allShortcuts = Object.values(groupedShortcuts).flat();
  const allDisabled = allShortcuts.every((s) =>
    disabledShortcuts.includes(s.id)
  );
  const allEnabled = allShortcuts.every(
    (s) => !disabledShortcuts.includes(s.id)
  );

  return (
    <div className="space-y-2xl p-2xl">
      <ShortcutSearchBar
        categoryFilter={categoryFilter}
        onCategoryChange={onCategoryChange}
        onDisableAll={allDisabled ? undefined : onDisableAll}
        onEnableAll={allEnabled ? undefined : onEnableAll}
        onSearchChange={onSearchChange}
        searchTerm={searchTerm}
      />

      <ShortcutList
        disabledShortcuts={disabledShortcuts}
        groupedShortcuts={groupedShortcuts}
        learningStates={learningStates}
        onToggleCategory={onToggleCategory}
        onToggleShortcut={onToggleShortcut}
      />
    </div>
  );
}
