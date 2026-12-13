import test from "node:test";
import assert from "node:assert/strict";
import { runCli } from "../fixtures/run-cli.js";

test("send all results in order before requesting the next batch", async () => {
    const read = { name: "read_file", args: { path: "SOUL.md" } };
    const requests = await runCli([
        { functionCalls: [read, { name: "present_directory", args: {} }] },
        { functionCalls: [read] },
        { functionCalls: [], text: "done" },
    ]);
    assert.equal(requests.length, 3);
    assert.match(JSON.stringify(requests[1].contents), /test.*Current directory/);
    assert.match(JSON.stringify(requests[2].contents), /test/);
});
