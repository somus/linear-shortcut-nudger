import { findShortcutByElement, type Shortcut } from "@/lib/shortcuts";
import { logger } from "./logger";

export type DetectionEvent = {
  shortcut: Shortcut;
  element: Element;
  timestamp: number;
};

export type DetectionCallback = (event: DetectionEvent) => void;

let detectionCallback: DetectionCallback | null = null;
let debounceTimer: number | null = null;
let lastDetectedShortcut: string | null = null;
let lastDetectedTime = 0;

function checkIfLinearPage(): boolean {
  return window.location.hostname.includes("linear.app");
}

function handleClick(event: MouseEvent) {
  const target = event.target as Element;
  if (!(target && detectionCallback)) {
    return;
  }

  let element: Element | null = target;
  let shortcut: Shortcut | null = null;

  for (let i = 0; i < 5 && element; i++) {
    shortcut = findShortcutByElement(element);
    if (shortcut) {
      break;
    }
    element = element.parentElement;
  }

  if (shortcut && element) {
    triggerDetection(shortcut, element);
  }
}

function triggerDetection(shortcut: Shortcut, element: Element) {
  if (!detectionCallback) {
    return;
  }

  const now = Date.now();

  if (lastDetectedShortcut === shortcut.id && now - lastDetectedTime < 1000) {
    return;
  }

  lastDetectedShortcut = shortcut.id;
  lastDetectedTime = now;

  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }

  debounceTimer = window.setTimeout(() => {
    if (detectionCallback) {
      detectionCallback({
        shortcut,
        element,
        timestamp: now,
      });
    }
  }, 100);
}

export function startActionDetection(callback: DetectionCallback) {
  if (!checkIfLinearPage()) {
    logger.log("[Linear Nudger] Not a Linear page, detector inactive");
    return;
  }

  logger.log("[Linear Nudger] Starting action detection on Linear page");

  detectionCallback = callback;

  document.addEventListener("click", handleClick, true);
}

export function stopActionDetection() {
  document.removeEventListener("click", handleClick, true);
  detectionCallback = null;
}
