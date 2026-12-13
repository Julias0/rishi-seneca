import test from "node:test";
import assert from "node:assert/strict";
import { runCli } from "../fixtures/run-cli.js";

test("summarize before the next question without exposing tools to the summary request", async () => {
    const questions = Array.from({ length: 11 }, (_, i) => "question-" + i);
    const replies = questions.slice(0, 10).map((_, i) => ({ text: "reply-" + i }));
    const requests = await runCli([...replies, { text: '{"summary":"Keep this decision"}' },
        { text: "done" }], questions);
    assert.equal(requests[10].config.tools, undefined);
    assert.equal(JSON.parse(requests[10].contents).length, 14);
    const prompt = JSON.stringify(requests[11].contents);
    assert.match(prompt, /Keep this decision/);
    assert.match(prompt, /question-7/);
    assert.doesNotMatch(prompt, /question-0/);
});
