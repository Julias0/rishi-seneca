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

test("allow local paths and refuse sibling and symlink escapes", async t => {
    const root = await inWorkspace(t);
    fs.mkdirSync("project");
    fs.mkdirSync("project-other");
    process.chdir("project");
    fs.writeFileSync("local", "ok");
    fs.symlinkSync("../project-other", "link", "dir");
    const { executeCommand } = await import("../skills/file_system.js");
    assert.equal(executeCommand("read_file", { path: "local" }), "ok");
    assert.ok(executeCommand("list_files", { path: "." }).includes("local"));
    for (const name of ["read_file", "list_files"]) {
        for (const target of ["../project-other", path.join(root, "project-other"), "link"]) {
            assert.equal(executeCommand(name, { path: target }).error.code, "OUTSIDE_WORKSPACE");
        }
    }
});
