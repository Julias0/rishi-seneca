import test from "node:test";
import assert from "node:assert/strict";
import { runCli } from "../fixtures/run-cli.js";

test("retain signatures and pair native results across rounds", async () => {
    const call = { name: "read_file", args: { path: "SOUL.md" }, id: "one" };
    const content = { role: "model", parts: [
        { text: "thinking", thought: true },
        { functionCall: call, thoughtSignature: "opaque" },
    ] };
    const reply = { candidates: [{ content }], functionCalls: [call] };
    const requests = await runCli([reply, reply, { text: "done" }]);
    const turns = requests[2].contents;
    assert.equal(turns.length, 5);
    assert.deepEqual(turns[1], content);
    assert.deepEqual(turns[2].parts, [{ functionResponse: {
        id: "one", name: call.name, response: { output: "test" },
    } }]);
    assert.deepEqual(turns[3], content);
});
