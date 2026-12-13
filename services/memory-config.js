import "dotenv/config";

function integerSetting(name, fallback, minimum) {
  const value = Number(process.env[name]);
  return Number.isSafeInteger(value) && value >= minimum ? value : fallback;
}

export const RECENT_ENTRIES = 6;
// Leave room for the summary and at least one new entry before the next pass.
export const MAX_MEMORY_ENTRIES = integerSetting("MAX_MEMORY_ENTRIES", 20, RECENT_ENTRIES + 2);
export const MAX_SUMMARY_CHARS = integerSetting("MAX_SUMMARY_CHARS", 2000, 1);
