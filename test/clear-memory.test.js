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

test("cleared records stay cleared on reload", async t => {
    await inWorkspace(t);
    const { memoryService: memory } = await import("../services/memory.js");
    memory.add("userMessage", "old");
    memory.clear();
    assert.deepEqual(memory.getHistory(), []);
    assert.equal(fs.readFileSync("memory.txt", "utf8"), "");
    memory.load();
    assert.deepEqual(memory.getHistory(), []);
    memory.add("userMessage", "new");
    memory.load();
    assert.deepEqual(memory.getHistory(), ["role: userMessage, message: new"]);
});
