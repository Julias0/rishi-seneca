import test from "node:test";
import assert from "node:assert/strict";
import { runCli } from "../fixtures/run-cli.js";

test("send the question once and retain it for the next turn", async () => {
    const requests = await runCli([{ text: "ok" }, { text: "done" }], ["first", "second"]);
    assert.equal(requests[0].contents[0].parts[0].text.split("first").length, 2);
    assert.match(requests[1].contents[0].parts[0].text, /first/);
    assert.equal(requests[1].contents[0].parts[0].text.split("second").length, 2);
});
