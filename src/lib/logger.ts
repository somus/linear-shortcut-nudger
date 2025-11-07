/**
 * Logger utility that only logs in development mode
 */
const isDev = import.meta.env.MODE === "development";
const isProd = import.meta.env.MODE === "production";
const isFirefox = import.meta.env.BROWSER === "firefox";

// Lazy load analytics to avoid import errors in Firefox
function getAnalytics() {
  if (isFirefox) {
    return null;
  }
  try {
    // biome-ignore lint/correctness/noUndeclaredVariables: #analytics is provided by WXT
    return analytics;
  } catch {
    return null;
  }
}

export const logger = {
  log(...args: unknown[]): void {
    if (isDev) {
      console.log(...args);
    }
    if (isProd) {
      const analyticsInstance = getAnalytics();
      if (analyticsInstance) {
        analyticsInstance.track(...args);
      }
    }
  },

  error(...args: unknown[]): void {
    if (isDev) {
      console.error(...args);
    }
  },

  warn(...args: unknown[]): void {
    if (isDev) {
      console.warn(...args);
    }
  },

  info(...args: unknown[]): void {
    if (isDev) {
      console.info(...args);
    }
  },
};
