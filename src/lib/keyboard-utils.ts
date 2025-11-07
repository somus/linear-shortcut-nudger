import {
  CONTENTEDITABLE_ATTRIBUTE,
  CONTENTEDITABLE_TRUE_VALUE,
  INPUT_TAG_NAMES,
  MODIFIER_KEYS,
} from "./constants";

/**
 * Type guard to check if a value is an HTMLElement
 */
export function isHTMLElement(target: unknown): target is HTMLElement {
  return target instanceof HTMLElement;
}

/**
 * Type guard to check if an element is an input-like element (input, textarea, select, or contenteditable)
 */
export function isInputElement(element: HTMLElement): boolean {
  const tagName = element.tagName;
  return (
    INPUT_TAG_NAMES.includes(tagName as (typeof INPUT_TAG_NAMES)[number]) ||
    element.getAttribute(CONTENTEDITABLE_ATTRIBUTE) ===
      CONTENTEDITABLE_TRUE_VALUE
  );
}

/**
 * Determines if a keyboard event should be ignored (e.g., when user is typing in an input field)
 */
export function shouldIgnoreKeyboardEvent(event: KeyboardEvent): boolean {
  if (!isHTMLElement(event.target)) {
    return true;
  }

  return isInputElement(event.target);
}

/**
 * Normalizes special keys to consistent lowercase format
 */
export function normalizeKey(key: string): string {
  const normalized = key.toLowerCase();

  // Normalize special keys
  if (normalized === " ") {
    return "space";
  }

  return normalized;
}

/**
 * Builds a key combination string from a keyboard event
 * Format: "modifier+modifier+key" (e.g., "meta+shift+k")
 */
export function buildKeyCombo(event: KeyboardEvent): string {
  const parts: string[] = [];

  // Add modifiers in consistent order
  if (event.metaKey) {
    parts.push("meta");
  }
  if (event.ctrlKey) {
    parts.push("control");
  }
  if (event.altKey) {
    parts.push("alt");
  }
  if (event.shiftKey) {
    parts.push("shift");
  }

  // Add the actual key (if it's not a modifier)
  const key = normalizeKey(event.key);
  if (!MODIFIER_KEYS.includes(key as (typeof MODIFIER_KEYS)[number])) {
    parts.push(key);
  }

  return parts.join("+");
}

/**
 * Parses a shortcut string (with macOS symbols) into normalized format
 * Converts: ⌘, ⌥, ⇧, ⌃ → meta, alt, shift, control
 */
export function parseShortcutString(shortcut: string): string {
  return shortcut
    .replace(/⌘/g, "Meta")
    .replace(/⌥/g, "Alt")
    .replace(/⇧/g, "Shift")
    .replace(/⌃/g, "Control")
    .trim()
    .toLowerCase();
}
