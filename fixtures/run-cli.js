import { registerHooks } from "node:module";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import assert from "node:assert/strict";

// Each test file runs in its own Node test process.
export async function runCli(replies, questions = ["unique question"]) {
    const cwd = process.cwd();
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "seneca-"));
    const requests = [];
    const stop = new Error("end of input");
    globalThis.scenario = {
        input() {
            if (!questions.length) throw stop;
            return questions.shift();
        },
        generateContent(request) {
            requests.push(structuredClone(request));
            assert.ok(replies.length, "unexpected Gemini request");
            return replies.shift();
        },
    };
    const hooks = registerHooks({
        resolve(name, context, next) {
            if (name === "./services/memory.js") {
                return next(name + "?scenario=" + encodeURIComponent(dir), context);
            }
            const source = {
                "@inquirer/prompts": "export const input = globalThis.scenario.input",
                "@google/genai": "export class GoogleGenAI { models = globalThis.scenario }",
            }[name];
            return source ? { shortCircuit: true, url: "data:text/javascript," + encodeURIComponent(source) + "#" + encodeURIComponent(dir) }
                : next(name, context);
        },
    });
    try {
        process.chdir(dir);
        fs.writeFileSync("SOUL.md", "test");
        await assert.rejects(import("../index.js?scenario=" + encodeURIComponent(dir)), error => error === stop);
        return requests;
    } finally {
        hooks.deregister();
        delete globalThis.scenario;
        process.chdir(cwd);
        fs.rmSync(dir, { recursive: true, force: true });
    }
}
