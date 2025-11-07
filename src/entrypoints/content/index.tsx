import "@/assets/main.css";
import ReactDOM from "react-dom/client";
import type { ContentScriptContext } from "wxt/utils/content-script-context";
import { createShadowRootUi } from "wxt/utils/content-script-ui/shadow-root";
import { defineContentScript } from "wxt/utils/define-content-script";
import { toastEvents } from "@/components/toast-manager";
import {
  checkDailyReset,
  checkForForgottenShortcuts,
  checkObservationCompletion,
  completeObservationPhase,
  initializeObservationPhase,
  initializeSession,
  recordHintShown,
  transitionTo,
} from "@/lib/adaptive-learning";
import {
  type DetectionEvent,
  startActionDetection,
  stopActionDetection,
} from "@/lib/detector";
import {
  buildKeyCombo,
  normalizeKey,
  parseShortcutString,
  shouldIgnoreKeyboardEvent,
} from "@/lib/keyboard-utils";
import { logger } from "@/lib/logger";
import { PeriodicTaskManager } from "@/lib/periodic-tasks";
import { SequenceTracker } from "@/lib/sequence-tracker";
import { LINEAR_SHORTCUTS, type Shortcut } from "@/lib/shortcuts";
import type { ExtensionSettings } from "@/lib/storage";
import {
  getAllLearningStates,
  getGlobalLearningConfig,
  getLearningState,
  getSettings,
  shouldShowNotification,
  updateGlobalLearningConfig,
  updateLearningState,
  watchSettings,
} from "@/lib/storage";
import App from "./app";

export default defineContentScript({
  matches: ["https://linear.app/*"],
  cssInjectionMode: "ui",

  async main(ctx: ContentScriptContext) {
    logger.log("[Linear Nudger] Initializing...");

    // App state
    let settings: ExtensionSettings | null = null;
    let unwatchSettings: (() => void) | null = null;
    let keyboardHandler: ((event: KeyboardEvent) => void) | null = null;
    const periodicTasks = new PeriodicTaskManager();

    // Initialize adaptive learning system
    await initializeAdaptiveLearning();

    // Load initial settings
    settings = await getSettings();
    logger.log("[Linear Nudger] Settings loaded:", settings);

    if (!settings.enabled) {
      logger.log("[Linear Nudger] Extension is disabled");
      return;
    }

    // Set up reactive settings updates
    unwatchSettings = watchSettings((newSettings) => {
      logger.log("[Linear Nudger] Settings updated:", newSettings);
      settings = newSettings;

      // If extension is disabled, clean up
      if (!newSettings.enabled) {
        cleanup();
      }
    });

    // Create React UI with proper shadow root isolation
    const ui = await createShadowRootUi(ctx, {
      name: "linear-nudger-toasts",
      position: "inline",
      anchor: "body",
      append: "last",
      onMount: (container: HTMLElement) => {
        const wrapper = document.createElement("div");
        wrapper.style.cssText =
          "position: fixed; top: 0; left: 0; z-index: 9999;";
        container.append(wrapper);

        const root = ReactDOM.createRoot(wrapper);
        root.render(
          <App
            autoDismissMs={
              settings?.autoDismiss !== false
                ? settings?.notificationDuration || 5000
                : 0
            }
          />
        );

        return { root, wrapper };
      },
      onRemove: (elements?: { root: ReactDOM.Root; wrapper: HTMLElement }) => {
        elements?.root.unmount();
        elements?.wrapper.remove();
      },
    });

    ui.mount();

    // Initialize detectors
    startActionDetection(handleActionDetected);
    setupHotkeyDetection();

    // Start periodic tasks
    startPeriodicTasks();

    logger.log("[Linear Nudger] Initialized successfully!");

    async function initializeAdaptiveLearning() {
      logger.log("[Linear Nudger] Initializing adaptive learning system...");

      // Initialize session
      await initializeSession();

      // Check daily reset
      await checkDailyReset();

      // Check if this is a fresh install and initialize observation
      const states = await getAllLearningStates();
      if (Object.keys(states).length === 0) {
        logger.log("[Linear Nudger] Fresh install, starting observation phase");
        await initializeObservationPhase();
      }

      // Check if observation period is complete
      const observationComplete = await checkObservationCompletion();
      if (observationComplete) {
        logger.log(
          "[Linear Nudger] Observation period complete, finalizing..."
        );
        await completeObservationPhase();
      }

      logger.log("[Linear Nudger] Adaptive learning system initialized");
    }

    function startPeriodicTasks() {
      // Check for forgotten shortcuts every hour
      periodicTasks.schedule(
        "checkForgottenShortcuts",
        async () => {
          await checkForForgottenShortcuts();
        },
        60 * 60 * 1000
      );

      // Check daily reset every 10 minutes
      periodicTasks.schedule(
        "checkDailyReset",
        async () => {
          await checkDailyReset();
        },
        10 * 60 * 1000
      );
    }

    function cleanup() {
      logger.log("[Linear Nudger] Cleaning up...");

      // Clear periodic tasks
      periodicTasks.clearAll();

      // Unmount UI (handled by WXT)
      ui.remove();

      // Stop detectors
      stopActionDetection();

      // Clean up hotkey detection
      if (keyboardHandler) {
        window.removeEventListener("keydown", keyboardHandler, true);
        keyboardHandler = null;
      }

      // Stop watching settings
      if (unwatchSettings) {
        unwatchSettings();
        unwatchSettings = null;
      }
    }

    function setupHotkeyDetection() {
      const shortcutMap = buildShortcutMap();
      const sequenceTracker = new SequenceTracker();

      keyboardHandler = createKeyboardHandler(shortcutMap, sequenceTracker);

      window.addEventListener("keydown", keyboardHandler, true);
      logger.log("[Linear Nudger] Keyboard detection setup with capture mode");
    }

    function buildShortcutMap(): Map<string, Shortcut> {
      const map = new Map<string, Shortcut>();

      for (const shortcut of LINEAR_SHORTCUTS) {
        const normalized = parseShortcutString(shortcut.shortcut);
        map.set(normalized, shortcut);
      }

      return map;
    }

    function createKeyboardHandler(
      shortcutMap: Map<string, Shortcut>,
      sequenceTracker: SequenceTracker
    ): (event: KeyboardEvent) => void {
      return (event: KeyboardEvent) => {
        if (shouldIgnoreKeyboardEvent(event)) {
          return;
        }

        const combo = buildKeyCombo(event);
        const key = normalizeKey(event.key);
        const hasModifiers = combo !== key;

        // If this keypress has modifiers, it can't be part of a sequence
        // Clear any existing sequence and check for direct combo match
        if (hasModifiers) {
          sequenceTracker.clear();
          tryDirectMatch(shortcutMap, combo);
          return;
        }

        // If a sequence is already in progress, prioritize sequential matching
        // This ensures "N P" is detected as a sequence before "P" alone
        if (!sequenceTracker.isEmpty()) {
          trySequentialMatch(shortcutMap, sequenceTracker, key);
          return;
        }

        // No sequence in progress - check if this single key is a direct match
        if (tryDirectMatch(shortcutMap, combo)) {
          return;
        }

        // Not a direct match - might be the start of a sequence
        trySequentialMatch(shortcutMap, sequenceTracker, key);
      };
    }

    function tryDirectMatch(
      shortcutMap: Map<string, Shortcut>,
      combo: string
    ): boolean {
      const match = shortcutMap.get(combo);
      if (match) {
        logger.log("[Linear Nudger] Detected shortcut:", match.id, combo);
        handleKeyboardUsed(match.id);
        return true;
      }
      return false;
    }

    function trySequentialMatch(
      shortcutMap: Map<string, Shortcut>,
      sequenceTracker: SequenceTracker,
      key: string
    ): void {
      sequenceTracker.push(key);

      const sequence = sequenceTracker.getSequence();
      const match = shortcutMap.get(sequence);

      if (match) {
        logger.log(
          "[Linear Nudger] Detected sequential shortcut:",
          match.id,
          sequence
        );
        handleKeyboardUsed(match.id);
        sequenceTracker.clear();
      }
    }

    async function handleActionDetected(event: DetectionEvent) {
      logger.log("[Linear Nudger] Action detected:", event.shortcut.id);

      // Track mouse action in learning state
      await trackMouseAction(event.shortcut.id);

      const shouldShow = await shouldShowNotification(event.shortcut.id);
      logger.log("[Linear Nudger] Should show notification?", shouldShow);

      if (!shouldShow) {
        logger.log(
          "[Linear Nudger] Notification suppressed for:",
          event.shortcut.id
        );
        return;
      }

      const toastId = `${event.shortcut.id}-${Date.now()}`;
      logger.log("[Linear Nudger] Showing toast:", toastId);
      showToast(toastId, event.shortcut);

      // Record hint shown in adaptive learning system
      await recordHintShown(event.shortcut.id);
    }

    async function trackMouseAction(shortcutId: string) {
      const state = await getLearningState(shortcutId);
      if (!state) {
        return;
      }

      if (
        state.lifecycleState === "observing" ||
        state.lifecycleState === "unobserved"
      ) {
        await updateLearningState(shortcutId, {
          mouseActionCount: state.mouseActionCount + 1,
          lifecycleState: "observing",
        });

        await incrementObservationCounter();
      }
    }

    async function incrementObservationCounter() {
      const config = await getGlobalLearningConfig();
      if (!config.observationPhaseActive) {
        return;
      }

      await updateGlobalLearningConfig({
        totalObservedActions: config.totalObservedActions + 1,
      });

      const complete = await checkObservationCompletion();
      if (complete) {
        await completeObservationPhase();
      }
    }

    async function handleKeyboardUsed(shortcutId: string) {
      logger.log("[Linear Nudger] Keyboard shortcut used:", shortcutId);

      const state = await getLearningState(shortcutId);
      if (!state) {
        return;
      }

      const now = Date.now();
      const updates: Partial<typeof state> = { lastKeyboardUseAt: now };
      let shouldTransition = false;

      if (state.lifecycleState === "observing") {
        updates.keyboardActionCount = state.keyboardActionCount + 1;
        await incrementObservationCounter();
      } else if (
        state.lifecycleState === "learning" ||
        state.lifecycleState === "forgotten"
      ) {
        const newSuccessfulUses = state.successfulKeyboardUses + 1;
        updates.successfulKeyboardUses = newSuccessfulUses;

        if (newSuccessfulUses >= state.masteryThreshold) {
          shouldTransition = true;
        }
      }

      await updateLearningState(shortcutId, updates);

      if (shouldTransition) {
        await transitionTo(shortcutId, "mastered", "mastery threshold reached");
      }
    }

    function showToast(toastId: string, shortcut: Shortcut) {
      logger.log("[Linear Nudger] Showing toast:", toastId);

      // Emit toast event for React component
      toastEvents.emit({
        id: toastId,
        shortcut: shortcut.shortcut,
        isSequential: shortcut.isSequential ?? false,
      });
    }
  },
});
