import test from "node:test";
import assert from "node:assert/strict";
import { runCli } from "../fixtures/run-cli.js";

process.env.MAX_MEMORY_ENTRIES = "8";
process.env.MAX_SUMMARY_CHARS = "18";

test("summarize before the next question without exposing tools to the summary request", async () => {
    const questions = Array.from({ length: 5 }, (_, i) => "question-" + i);
    const replies = questions.slice(0, 4).map((_, i) => ({ text: "reply-" + i }));
    const requests = await runCli([...replies, { text: '{"summary":"Keep this decision"}' },
        { text: "done" }], questions);
    assert.equal(requests[4].config.tools, undefined);
    assert.match(requests[4].config.systemInstruction, /at most 18 characters/);
    assert.equal(JSON.parse(requests[4].contents).length, 2);
    const prompt = JSON.stringify(requests[5].contents);
    assert.match(prompt, /Keep this decision/);
    assert.match(prompt, /question-1/);
    assert.doesNotMatch(prompt, /question-0/);
});

test("keep the original history when a summary exceeds the configured limit", async () => {
    const questions = Array.from({ length: 5 }, (_, i) => "question-" + i);
    const replies = questions.slice(0, 4).map((_, i) => ({ text: "reply-" + i }));
    const requests = await runCli([...replies, { text: '{"summary":"This is too long for the limit"}' },
        { text: "done" }], questions);
    assert.match(JSON.stringify(requests[5].contents), /question-0/);
});
