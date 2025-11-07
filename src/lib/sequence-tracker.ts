import { SEQUENCE_TIMEOUT_MS } from "./constants";

/**
 * Tracks sequential keyboard shortcuts (e.g., "g i" for "go to inbox")
 * Maintains a buffer of keys and automatically clears after a timeout
 */
export class SequenceTracker {
  private buffer: string[] = [];
  private timer: number | null = null;
  private readonly timeout: number;

  constructor(timeout = SEQUENCE_TIMEOUT_MS) {
    this.timeout = timeout;
  }

  /**
   * Adds a key to the sequence buffer and resets the timeout
   */
  push(key: string): void {
    this.buffer.push(key);
    this.resetTimer();
  }

  /**
   * Returns the current sequence as a space-separated string
   */
  getSequence(): string {
    return this.buffer.join(" ");
  }

  /**
   * Clears the sequence buffer and any pending timeout
   */
  clear(): void {
    this.buffer = [];
    this.clearTimer();
  }

  /**
   * Returns whether the buffer is empty
   */
  isEmpty(): boolean {
    return this.buffer.length === 0;
  }

  /**
   * Resets the timeout timer
   */
  private resetTimer(): void {
    this.clearTimer();
    this.timer = window.setTimeout(() => {
      this.buffer = [];
    }, this.timeout);
  }

  /**
   * Clears the timeout timer
   */
  private clearTimer(): void {
    if (this.timer !== null) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }

  /**
   * Cleanup method to clear any pending timers
   */
  destroy(): void {
    this.clear();
  }
}
