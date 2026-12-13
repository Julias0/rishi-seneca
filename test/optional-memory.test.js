import test from "node:test";
import assert from "node:assert/strict";
import { runCli } from "../fixtures/run-cli.js";

test("skip missing and blank notes, keep a useful preference", async () => {
    const requests = await runCli([
        { text: '{"response":"Hi"}' },
        { text: '{"response":"OK","memory":"   "}' },
        { text: '{"response":"Got it","memory":"  Prefers concise replies  "}' },
        { text: "Done" },
    ], ["Hello", "Thanks", "Please be brief", "Continue"]);
    const prompt = JSON.stringify(requests[3].contents);
    assert.match(prompt, /Omit memory/);
    assert.deepEqual(prompt.match(/role: assistantMemory/g), ["role: assistantMemory"]);
    assert.match(prompt, /assistantMemory, message: Prefers concise replies/);
});
