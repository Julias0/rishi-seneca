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

test("compact older history only after a valid summary and preserve recent entries", async t => {
    await inWorkspace(t);
    delete process.env.MAX_MEMORY_ENTRIES;
    delete process.env.MAX_SUMMARY_CHARS;
    const { memoryService: memory } = await import("../services/memory.js");
    for (let i = 0; i < 19; i++) memory.add("userMessage", String(i));
    await memory.compact(() => assert.fail("too early"));
    memory.add("userMessage", "19");
    const original = fs.readFileSync("memory.txt", "utf8");
    const recent = memory.getHistory().slice(-6);
    for (const invalid of [undefined, "x".repeat(2001)]) {
        await assert.rejects(memory.compact(() => invalid));
        assert.equal(fs.readFileSync("memory.txt", "utf8"), original);
        assert.equal(memory.getHistory().length, 20);
    }

    await memory.compact(older => {
        assert.equal(older.length, 14);
        return "Prefers short replies";
    });
    memory.load();
    assert.deepEqual(memory.getHistory().filter(Boolean), [
        "role: summary, message: Prefers short replies", ...recent,
    ]);

    for (let i = 0; i < 13; i++) memory.add("assistantResponse", String(i));
    await memory.compact(older => {
        assert.match(older[0], /Prefers short replies/);
        return "";
    });
    assert.equal(memory.getHistory().length, 6);
    assert.doesNotMatch(fs.readFileSync("memory.txt", "utf8"), /summary/);
});
