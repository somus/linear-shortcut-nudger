import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import svgr from "vite-plugin-svgr";
import { defineConfig } from "wxt";

// See https://wxt.dev/api/config.html
export default defineConfig({
  srcDir: "src",
  modules: [
    "@wxt-dev/module-react",
    "@wxt-dev/auto-icons",
    "@wxt-dev/analytics/module",
  ],
  vite: () => ({
    // biome-ignore lint/suspicious/noExplicitAny: fix later
    plugins: [tailwindcss() as any, svgr()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
    esbuild: {
      jsxDev: false,
    },
  }),
  manifest: {
    name: "Linear Shortcut Nudger",
    description:
      "Learn Linear keyboard shortcuts naturally with contextual nudges",
    version: "1.0.0",
    permissions: ["storage"],
    host_permissions: ["https://linear.app/*"],
    action: {
      default_title: "Linear Shortcut Nudger",
    },
    browser_specific_settings: {
      gecko: {
        id: "extension@xyz",
        // @ts-expect-error - WXT doesn't support this field yet
        data_collection_permissions: {
          required: ["none"],
        },
      },
    },
  },
  autoIcons: {
    baseIconPath: "assets/icon.svg",
    developmentIndicator: "overlay",
  },
  submit: {
    chrome: {
      extensionId: process.env.CHROME_EXTENSION_ID,
      clientId: process.env.CHROME_CLIENT_ID,
      clientSecret: process.env.CHROME_CLIENT_SECRET,
      refreshToken: process.env.CHROME_REFRESH_TOKEN,
    },
    firefox: {
      extensionId: process.env.FIREFOX_EXTENSION_ID,
      apiKey: process.env.FIREFOX_API_KEY,
      apiSecret: process.env.FIREFOX_API_SECRET,
    },
  },
});
