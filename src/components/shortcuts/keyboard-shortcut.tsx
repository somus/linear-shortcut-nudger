type KeyboardShortcutProps = {
  shortcut: string;
  isSequential?: boolean;
  className?: string;
};

/**
 * Renders a keyboard shortcut with styled key boxes.
 * Handles both simultaneous combinations (⌘ Enter) and sequential shortcuts (G I).
 */
export function KeyboardShortcut({
  shortcut,
  isSequential = false,
  className = "",
}: KeyboardShortcutProps) {
  const keys = parseShortcutKeys(shortcut, isSequential);

  return (
    <span
      className={className}
      style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
    >
      {keys.map((item) => {
        if (item.type === "separator") {
          return (
            <span
              key={item.id}
              style={{
                padding: "0 4px",
                fontSize: "13px",
                color: "#6E7681",
              }}
            >
              then
            </span>
          );
        }

        return (
          <span
            key={item.id}
            style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}
          >
            {item.keys.map((key) => (
              <kbd
                key={`${item.id}-${key}`}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  minWidth: "20px",
                  height: "20px",
                  padding: "0 5px",
                  backgroundColor: "rgba(42, 42, 48, 1)",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                  borderRadius: "4px",
                  fontFamily:
                    'ui-monospace, "SF Mono", Menlo, Monaco, Consolas, monospace',
                  fontSize: "11px",
                  fontWeight: 500,
                  color: "#E6EDF3",
                  boxShadow: "0 1px 2px rgba(0, 0, 0, 0.3)",
                }}
              >
                {key}
              </kbd>
            ))}
          </span>
        );
      })}
    </span>
  );
}

type ParsedKey = {
  type: "keys";
  keys: string[];
  id: string;
};

type ParsedSeparator = {
  type: "separator";
  id: string;
};

type ParsedItem = ParsedKey | ParsedSeparator;

// Modifier keys that are always combined with the next key
const MODIFIERS = new Set(["⌘", "⌥", "⇧", "⌃", "Cmd", "Alt", "Shift", "Ctrl"]);

/**
 * Check if a key is a modifier
 */
function isModifier(key: string): boolean {
  return MODIFIERS.has(key);
}

/**
 * Create a parsed key item
 */
function createKeyItem(keys: string[]): ParsedKey {
  return { type: "keys", keys, id: keys.join("-") };
}

/**
 * Create a separator item
 */
function createSeparator(index: number): ParsedSeparator {
  return { type: "separator", id: `sep-${index}` };
}

/**
 * Split keys into groups based on modifier boundaries
 */
function splitIntoKeyGroups(parts: string[]): string[][] {
  const groups: string[][] = [];
  let currentGroup: string[] = [];

  for (const part of parts) {
    currentGroup.push(part);

    // If this is not a modifier, end the current group
    if (!isModifier(part)) {
      groups.push(currentGroup);
      currentGroup = [];
    }
  }

  // Handle any remaining modifiers (edge case)
  if (currentGroup.length > 0) {
    groups.push(currentGroup);
  }

  return groups;
}

/**
 * Parses a shortcut string into renderable key groups.
 * Examples:
 *   "⌘ Enter" -> [{type: "keys", keys: ["⌘", "Enter"], id: "⌘-Enter"}]
 *   "G I" (sequential) -> [{type: "keys", keys: ["G"], id: "G"}, {type: "separator", id: "sep-0"}, {type: "keys", keys: ["I"], id: "I"}]
 *   "⌥ ⇧ Q" (sequential) -> [{type: "keys", keys: ["⌥", "⇧", "Q"], id: "⌥-⇧-Q"}]
 */
function parseShortcutKeys(
  shortcut: string,
  isSequential: boolean
): ParsedItem[] {
  const parts = shortcut.split(" ").filter((part) => part.length > 0);

  // For non-sequential shortcuts, all keys are in one group
  if (!isSequential) {
    return [createKeyItem(parts)];
  }

  // For sequential shortcuts, split into groups at non-modifier boundaries
  const groups = splitIntoKeyGroups(parts);

  // Convert groups to ParsedItems with separators
  const result: ParsedItem[] = [];
  for (let i = 0; i < groups.length; i++) {
    if (i > 0) {
      result.push(createSeparator(i));
    }
    result.push(createKeyItem(groups[i]));
  }

  return result;
}
