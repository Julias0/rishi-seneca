import test from "node:test";
import assert from "node:assert/strict";

import { responseSchema } from "../services/response_format.js";
import { fileSystemFunctions, executeCommand } from "../skills/file_system.js";

test("validate response and memory strings", () => {
    const valid = { response: "hello", memory: "" };
    assert.deepEqual(responseSchema.parse(valid), valid);
    assert.equal(responseSchema.safeParse({ ...valid, response: 42 }).success, false);
    assert.equal(responseSchema.safeParse({ ...valid, memory: [] }).success, false);
});

test("declared filesystem tools accept the documented arguments", () => {
    const declarations = Object.fromEntries(fileSystemFunctions.map(tool =>
        [tool.name, tool.parametersJsonSchema]));
    for (const name of ["read_file", "list_files"]) {
        assert.deepEqual(declarations[name].required, ["path"]);
        assert.equal(declarations[name].properties.path.type, "string");
    }
    assert.deepEqual(declarations.present_directory.required, []);
    assert.ok(executeCommand("list_files", { path: "." }).includes("package.json"));
    const manifest = executeCommand("read_file", { path: "package.json" });
    assert.equal(JSON.parse(manifest).name, "rishiseneca");
    assert.ok(executeCommand("present_directory", {}).includes(process.cwd()));
});
