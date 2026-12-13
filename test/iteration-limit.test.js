import test from "node:test";
import assert from "node:assert/strict";
import { toolReply } from "../fixtures/tool-reply.js";
import { runCli } from "../fixtures/run-cli.js";

test("a looping model yields to the next question", async () => {
    const loop = toolReply({ name: "present_directory", args: {} });
    const requests = await runCli([...Array(11).fill(loop), { text: "ok" }], ["loop", "next"]);
    assert.equal(requests.length, 12);
    assert.match(requests.at(-1).contents[0].parts[0].text, /asked: next/);
});
