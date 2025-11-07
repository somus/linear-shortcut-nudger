import { umami } from "@wxt-dev/analytics/providers/umami";
import type { AnalyticsStorageItem } from "@wxt-dev/analytics/types";
import { storage } from "#imports";

if (
  !(import.meta.env.WXT_UMAMI_WEBSITE_ID && import.meta.env.WXT_UMAMI_DOMAIN)
) {
  throw new Error("UMAMI_WEBSITE_ID and UMAMI_DOMAIN must be set");
}

// Check if we're building for Firefox
const isFirefox = import.meta.env.BROWSER === "firefox";

// biome-ignore lint/correctness/noUndeclaredVariables: Intentional
export default defineAppConfig(
  isFirefox
    ? {
        // Empty config for Firefox - analytics disabled
        analytics: {
          userId:
            "firefox-user-no-analytics" as unknown as AnalyticsStorageItem<string>,
          providers: [],
        },
      }
    : {
        // Full analytics for Chrome
        analytics: {
          userId: storage.defineItem<string>("local:custom-user-id-key", {
            init: () => crypto.randomUUID(),
            fallback: "no-user-id",
          }),
          providers: [
            umami({
              apiUrl: "https://cloud.umami.is/api",
              websiteId: import.meta.env.WXT_UMAMI_WEBSITE_ID,
              domain: import.meta.env.WXT_UMAMI_DOMAIN,
            }),
          ],
        },
      }
);
