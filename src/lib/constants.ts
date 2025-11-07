/**
 * Application-wide constants
 */

// Storage keys
export const STORAGE_KEY = "local:linear-nudger-settings";

// Keyboard detection
export const SEQUENCE_TIMEOUT_MS = 1000;
export const MODIFIER_KEYS = ["meta", "control", "alt", "shift"] as const;

// Toast animations and timing
export const TOAST_ANIMATION_DELAY_MS = 10;
export const TOAST_DISMISS_ANIMATION_MS = 300;
export const DEFAULT_NOTIFICATION_DURATION_MS = 4000;

// Z-index layers
export const Z_INDEX_CONTAINER = 999_999;
export const Z_INDEX_TOAST = 9_999_999;

// Input element types to ignore for keyboard detection
export const INPUT_TAG_NAMES = ["INPUT", "TEXTAREA", "SELECT"] as const;
export const CONTENTEDITABLE_ATTRIBUTE = "contenteditable";
export const CONTENTEDITABLE_TRUE_VALUE = "true";
