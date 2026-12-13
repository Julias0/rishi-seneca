import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

async function inWorkspace(t) {
    const cwd = process.cwd();
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "seneca-"));
    process.chdir(dir);
    t.after(() => {
        process.chdir(cwd);
        fs.rmSync(dir, { recursive: true, force: true });
    });
    return dir;
}

test("bound loaded and newly added history", async t => {
    await inWorkspace(t);
    fs.writeFileSync("memory.txt", Array.from({ length: 60 }, (_, i) => i + "\n").join(""));
    const { memoryService: memory } = await import("../services/memory.js");
    assert.equal(memory.getHistory()[0], "20");
    memory.add("userMessage", "x".repeat(9000));
    assert.equal(memory.getHistory().length, 40);
    assert.equal(memory.getHistory().at(-1).length, 2000);
});
