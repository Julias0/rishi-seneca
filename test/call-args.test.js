import test from "node:test";
import assert from "node:assert/strict";
import { toolReply } from "../fixtures/tool-reply.js";
import { runCli } from "../fixtures/run-cli.js";

test("follow-up includes the executed path", async () => {
    const call = { name: "read_file", args: { path: "SOUL.md" } };
    const requests = await runCli([toolReply(call), { text: "done" }]);
    assert.deepEqual(requests[1].contents[1].parts[0].functionCall.args, call.args);
});
