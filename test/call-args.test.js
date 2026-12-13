import test from "node:test";
import assert from "node:assert/strict";
import { runCli } from "../fixtures/run-cli.js";

test("follow-up includes the executed path", async () => {
    const call = { name: "read_file", args: { path: "SOUL.md" } };
    const requests = await runCli([{ functionCalls: [call] }, { text: "done" }]);
    assert.match(requests[1].contents[0], /arguments: {"path":"SOUL.md"}/);
});
