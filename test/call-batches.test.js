import test from "node:test";
import assert from "node:assert/strict";
import { toolReply } from "../fixtures/tool-reply.js";
import { runCli } from "../fixtures/run-cli.js";

test("send all results in order before requesting the next batch", async () => {
    const read = { name: "read_file", args: { path: "SOUL.md" } };
    const requests = await runCli([
        toolReply(read, { name: "present_directory", args: {} }),
        toolReply(read),
        { functionCalls: [], text: "done" },
    ]);
    assert.equal(requests.length, 3);
    const results = requests[1].contents[2].parts;
    assert.equal(results[0].functionResponse.response.output, "test");
    assert.match(results[1].functionResponse.response.output, /Current directory/);
    assert.equal(requests[2].contents[4].parts[0].functionResponse.response.output, "test");
});
