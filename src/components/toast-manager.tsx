import { useEffect, useState } from "react";
import { Toast } from "./ui/toast";

type ToastData = {
  id: string;
  shortcut: string;
  isSequential: boolean;
  isVisible: boolean;
};

type ToastManagerProps = {
  autoDismissMs?: number;
};

// Global event emitter for showing toasts from content script
export const toastEvents = {
  listeners: new Set<(data: Omit<ToastData, "isVisible">) => void>(),

  emit(data: Omit<ToastData, "isVisible">) {
    for (const listener of this.listeners) {
      listener(data);
    }
  },

  subscribe(listener: (data: Omit<ToastData, "isVisible">) => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  },
};

/**
 * Manages the lifecycle of toast notifications.
 * Handles showing, auto-dismissing, and manual dismissal of toasts.
 */
export function ToastManager({ autoDismissMs = 5000 }: ToastManagerProps) {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  // Subscribe to toast events
  useEffect(() => {
    const unsubscribe = toastEvents.subscribe((data) => {
      setToasts((prev) => {
        // Check if toast already exists
        const existing = prev.find((t) => t.id === data.id);
        if (existing) {
          return prev;
        }

        // Add new toast with visible set to false initially
        return [...prev, { ...data, isVisible: false }];
      });

      // Trigger animation on next frame
      requestAnimationFrame(() => {
        setToasts((prev) =>
          prev.map((t) => (t.id === data.id ? { ...t, isVisible: true } : t))
        );
      });
    });

    return () => {
      unsubscribe();
    };
  }, []);

  // Auto-dismiss toasts
  // biome-ignore lint/correctness/useExhaustiveDependencies: dismissToast is stable
  useEffect(() => {
    if (autoDismissMs <= 0) {
      return;
    }

    const timers: NodeJS.Timeout[] = [];

    for (const toast of toasts) {
      if (toast.isVisible) {
        const timer = setTimeout(() => {
          dismissToast(toast.id);
        }, autoDismissMs);
        timers.push(timer);
      }
    }

    return () => {
      for (const timer of timers) {
        clearTimeout(timer);
      }
    };
  }, [toasts, autoDismissMs]);

  const dismissToast = (id: string) => {
    // First hide the toast
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, isVisible: false } : t))
    );

    // Then remove it after animation completes
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 300); // Match transition duration
  };

  return (
    <>
      {toasts.map((toast) => (
        <Toast
          isSequential={toast.isSequential}
          isVisible={toast.isVisible}
          key={toast.id}
          onDismiss={() => dismissToast(toast.id)}
          shortcut={toast.shortcut}
        />
      ))}
    </>
  );
}
