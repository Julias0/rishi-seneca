import { input } from "@inquirer/prompts";
import { memoryService } from "./services/memory.js";
import { GoogleGenAI } from "@google/genai";
import fs from "fs";
import { responseSchema } from "./services/response_format.js";
import { fileSystemFunctions, executeCommand } from "./skills/file_system.js";
import dotenv from "dotenv";

dotenv.config();

const SOUL = fs.readFileSync("SOUL.md", "utf8");

// The client gets the API key from the environment variable `GEMINI_API_KEY`.
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY || '',
});

// Gemini does not allow responseMimeType: "application/json" when tools are present.
// So we ask the model to put response/memory in a JSON line and parse it from text.
function parseResponseAndMemory(raw) {
    if (!raw || !raw.trim()) return { response: null, memory: null };
    const trimmed = raw.trim();
    // Try full text as JSON
    try {
        const data = JSON.parse(trimmed);
        const parsed = responseSchema.safeParse({ ...data, memory: data.memory ?? "" });
        return parsed.success ? { response: parsed.data.response, memory: parsed.data.memory } : { response: null, memory: null };
    } catch (_) {}
    // Try last line as JSON (prompt asks for single-line JSON)
    const lastLine = trimmed.split("\n").pop()?.trim();
    if (lastLine) {
        try {
            const data = JSON.parse(lastLine);
            const parsed = responseSchema.safeParse({ ...data, memory: data.memory ?? "" });
            return parsed.success ? { response: parsed.data.response, memory: parsed.data.memory } : { response: null, memory: null };
        } catch (_) {}
    }
    // Fallback: treat whole text as response
    return { response: trimmed, memory: "" };
}

const replyFormat = 'Reply with one JSON line containing "response". Include "memory" only for a new, lasting preference, decision, or fact useful in future conversations. Skip greetings, one-off requests, secrets, and facts already recorded. Omit memory when nothing qualifies.';

const generateResponse = async (contents) => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: contents,
        config: {
            systemInstruction: SOUL,
            tools: [{ functionDeclarations: [...fileSystemFunctions] }],
        },
    });

    const functionCalls = response.functionCalls;
    const raw = response.text;
    const { response: text, memory } = raw ? parseResponseAndMemory(raw) : { response: null, memory: null };

    if (memory?.trim()) memoryService.add("assistantMemory", memory.trim());
    if (text != null) memoryService.add("assistantResponse", text);

    // Gemini needs the original model reply, including signed parts, before the tool results.
    const modelTurn = response.candidates?.[0]?.content;
    return { text, memory, functionCalls, modelTurn };
};

const maxToolRounds = 10;

while (true) {
    const answer = await input({
        message: "Type here...",
    });

    const history = memoryService.getHistory().join("\n");
    memoryService.add("userMessage", answer);
    const prompt = `
            You are given the following conversation history:
            ${history}

            The user has asked: ${answer}

            ${replyFormat}
        `;
    const contents = [{ role: "user", parts: [{ text: prompt }] }];
    let current = await generateResponse(contents);
    let rounds = 0;
    while (current.functionCalls?.length) {
        if (rounds >= maxToolRounds) {
            current = { text: "Tool execution stopped after reaching the round limit." };
            break;
        }
        rounds++;
        const parts = current.functionCalls.map(({ name, args, id }) => {
            const result = executeCommand(name, args ?? {});
            return {
                functionResponse: {
                    name,
                    ...(id != null ? { id } : {}),
                    response: result?.error ? result : { output: result },
                },
            };
        });
        contents.push(current.modelTurn, { role: "user", parts });
        current = await generateResponse(contents);
    }
    const text = current.text;
    if (text != null) console.log(text);
}
