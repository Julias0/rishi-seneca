import test from "node:test";
import assert from "node:assert/strict";

test("invalid settings fall back to the default limits", async () => {
    process.env.MAX_MEMORY_ENTRIES = "7";
    process.env.MAX_SUMMARY_CHARS = "1.5";
    const config = await import("../services/memory-config.js");
    assert.equal(config.MAX_MEMORY_ENTRIES, 20);
    assert.equal(config.MAX_SUMMARY_CHARS, 2000);
});
