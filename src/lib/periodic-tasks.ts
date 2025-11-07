/**
 * Periodic Tasks Manager
 *
 * Manages setInterval timers with proper cleanup support.
 * Prevents orphaned timers when the extension is disabled.
 */

type PeriodicTask = {
  id: number;
  name: string;
  intervalMs: number;
};

export class PeriodicTaskManager {
  private tasks: PeriodicTask[] = [];

  /**
   * Schedule a periodic task
   */
  schedule(name: string, callback: () => void, intervalMs: number): void {
    const id = window.setInterval(callback, intervalMs);
    this.tasks.push({ id, name, intervalMs });
  }

  /**
   * Clear all scheduled tasks
   */
  clearAll(): void {
    for (const task of this.tasks) {
      clearInterval(task.id);
    }
    this.tasks = [];
  }

  /**
   * Get count of active tasks
   */
  getActiveCount(): number {
    return this.tasks.length;
  }
}
