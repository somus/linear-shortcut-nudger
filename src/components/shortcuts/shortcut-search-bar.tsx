import { Input } from "../ui/input";
import { Select } from "../ui/select";

type ShortcutSearchBarProps = {
  searchTerm: string;
  categoryFilter: string;
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onEnableAll?: () => void;
  onDisableAll?: () => void;
};

export function ShortcutSearchBar({
  searchTerm,
  categoryFilter,
  onSearchChange,
  onCategoryChange,
  onEnableAll,
  onDisableAll,
}: ShortcutSearchBarProps) {
  return (
    <div className="sticky top-0 z-10 bg-background pb-md">
      <div className="flex gap-sm">
        <Input
          className="flex-1"
          onChange={onSearchChange}
          placeholder="Search shortcuts..."
          value={searchTerm}
        />
        <Select
          onChange={onCategoryChange}
          options={[
            { value: "all", label: "All Categories" },
            { value: "general", label: "General" },
            { value: "navigation", label: "Navigation" },
            { value: "issues", label: "Issues" },
            { value: "editor", label: "Editor" },
            { value: "comments", label: "Comments" },
          ]}
          value={categoryFilter}
        />
      </div>
      {(onEnableAll || onDisableAll) && (
        <div className="mt-sm flex justify-end gap-md">
          {onEnableAll && (
            <button
              className="text-accent text-xs transition-colors hover:text-accent-text"
              onClick={onEnableAll}
              type="button"
            >
              Enable all
            </button>
          )}
          {onDisableAll && (
            <button
              className="text-accent text-xs transition-colors hover:text-accent-text"
              onClick={onDisableAll}
              type="button"
            >
              Disable all
            </button>
          )}
        </div>
      )}
    </div>
  );
}
