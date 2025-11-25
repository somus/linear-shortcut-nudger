#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const ROOT_DIR = join(__dirname, "..");
const VERSION_REGEX = /version:\s*['"][\d.]+['"]/;

async function syncVersion(version) {
  if (!version) {
    console.error("❌ Error: Version argument required");
    process.exit(1);
  }

  console.log(`🔄 Syncing version ${version} across files...`);

  // Update wxt.config.ts
  const wxtConfigPath = join(ROOT_DIR, "wxt.config.ts");
  const wxtConfig = await readFile(wxtConfigPath, "utf-8");
  const updatedWxtConfig = wxtConfig.replace(
    VERSION_REGEX,
    `version: "${version}"`
  );
  await writeFile(wxtConfigPath, updatedWxtConfig, "utf-8");
  console.log("✅ Updated wxt.config.ts");

  console.log("🎯 Version sync complete");
}

const versionArg = process.argv[2];
syncVersion(versionArg).catch((error) => {
  console.error("❌ Error syncing version:", error);
  process.exit(1);
});
