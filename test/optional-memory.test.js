import test from "node:test";
import assert from "node:assert/strict";
import { runCli } from "../fixtures/run-cli.js";

for (const enabled of [false, true]) {
    test("memory extraction enabled = " + enabled, async t => {
        const previous = process.env.SENECA_MEMORY;
        t.after(() => {
            if (previous === undefined) delete process.env.SENECA_MEMORY;
            else process.env.SENECA_MEMORY = previous;
        });
        if (enabled) process.env.SENECA_MEMORY = "true";
        else delete process.env.SENECA_MEMORY;
        const requests = await runCli([
            { text: '{"response":"ok","memory":"private note"}' },
            { text: "done" },
        ], ["one", "two"]);
        assert.equal(requests[0].contents[0].includes('"memory"'), enabled);
        assert.equal(requests[1].contents[0].includes("private note"), enabled);
    });
}
