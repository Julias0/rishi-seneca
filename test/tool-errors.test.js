import test from "node:test";
import assert from "node:assert/strict";
import { runCli } from "../fixtures/run-cli.js";
import { executeCommand } from "../skills/file_system.js";

test("tool failures are actionable and do not terminate the turn", async () => {
    assert.equal(executeCommand("missing", {}).error.code, "UNKNOWN_TOOL");
    assert.equal(executeCommand("read_file").error.code, "INVALID_ARGUMENT");
    const call = { name: "list_files", args: { path: "missing" } };
    const requests = await runCli([{ functionCalls: [call] }, { text: "done" }]);
    assert.match(requests[1].contents[0], /"error":{"code":"ENOENT"/);
});
