import { useState } from "react";

/**
 * Hook for handling two-click confirmation pattern
 * First click shows confirmation state, second click executes action
 */
export function useConfirmation(
  action: () => void | Promise<void>,
  timeoutMs = 3000
) {
  const [confirming, setConfirming] = useState(false);

  const handleClick = async () => {
    if (!confirming) {
      // First click: ask for confirmation
      setConfirming(true);
      // Auto-reset after timeout
      setTimeout(() => setConfirming(false), timeoutMs);
      return;
    }

    // Second click: perform action
    setConfirming(false);
    await action();
  };

  return { confirming, handleClick };
}
