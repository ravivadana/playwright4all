// tempCleanup.js
const fs = require("fs/promises");
const path = require("path");
const os = require("os");

const TEMP_ROOT = path.join(os.tmpdir(), "node-test-temp");

async function cleanTemp() {
  try {
    await fs.rm(TEMP_ROOT, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 100
    });
    await fs.mkdir(TEMP_ROOT, { recursive: true });
    console.log("[TEMP] cleaned");
  } catch (err) {
    console.error("[TEMP] cleanup failed", err.message);
  }
}
async function cleanPlaywrightTemp() {
  const tempDir = os.tmpdir();

  try {
    const entries = await fs.readdir(tempDir);

    for (const entry of entries) {
      if (entry.toLowerCase().startsWith("playwright")) {
        const entryPath = path.join(tempDir, entry);
        try {
          await fs.rm(entryPath, { recursive: true, force: true });
          console.log(`[TEMP] Deleted: ${entryPath}`);
        } catch (err) {
          console.warn(`[TEMP] Could not delete ${entryPath}: ${err.message}`);
        }
      }
    }

    console.log("[TEMP] Playwright temp cleanup complete.");
  } catch (err) {
    console.error("[TEMP] Failed to read temp directory:", err.message);
  }
}

module.exports = {
  TEMP_ROOT,
  cleanTemp,
  cleanPlaywrightTemp
};
