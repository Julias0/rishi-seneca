# Rishi Seneca

An experimental Gemini-powered terminal agent, with a Stoic persona, persistent conversation memory, structured output, and bounded file-system tool calls. This project explores the mechanics of an agent harness: context construction, model/tool interaction, memory compaction, and offline testing.

**Status:** Personal research prototype, not a production assistant. Use it only in a workspace whose files you are comfortable sharing with the configured model.

## Features

- **Stoic persona** — Replies are guided by a system prompt in `soul.md`: concise, opinionated, and developer-savvy.
- **Conversation memory** — Recent messages and “what to remember” are persisted to `memory.txt` and reused in context.
- **Tool use** — The model can call:
  - `read_file` — read a file by path
  - `list_files` — list entries in a directory
  - `present_directory` — show current working directory
- **Repl loop** — Type messages at the “Type here...” prompt; the bot replies (and may run tools in a loop until it responds in text).

## Requirements

- **Node.js** (ESM; `"type": "module"` in `package.json`)
- **Google Gemini API key** — set as `GEMINI_API_KEY` in `.env`

## Setup

1. Clone the repo and install dependencies:

   ```bash
   npm install
   ```

2. Create a `.env` file in the project root:

   ```env
   GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. (Optional) Edit `soul.md` to change the bot’s personality and instructions.

## Usage

```bash
npm start
```

Then type at the **Type here...** prompt. The assistant will reply and may invoke file-system tools; tool results are fed back until it returns a final text response.

## How it works

```mermaid
flowchart LR
    U[Terminal input] --> H[Agent harness]
    H --> C[Conversation context]
    C --> G[Gemini]
    G -->|Tool calls| F[File-system tools]
    F -->|Tool results| H
    G -->|Structured response| P[Response parser]
    P --> U
    P --> M[Local conversation memory]
    M --> C
```

Try asking Seneca to list the files in a small sample workspace or explain a short public source file. Tool rounds are bounded to ten per turn. Memory is stored locally and model context may be sent to Gemini.

## Conversation summaries

Before each question, Seneca checks the number of entries in `memory.txt`. At the threshold it keeps the latest six entries verbatim and asks Gemini to summarize the rest. A valid summary replaces the older entries on disk. An empty summary removes them. If summarization fails or the result is too long, the existing history stays intact.

Set these optional values in the environment or `.env` before starting the CLI. Missing or invalid values use the defaults.

| Setting | Default | Meaning |
| --- | ---: | --- |
| `MAX_MEMORY_ENTRIES` | 20 | Summarize at this many entries. Minimum 8, so six recent entries and one summary fit below the threshold. |
| `MAX_SUMMARY_CHARS` | 2000 | Maximum characters in the summary. Minimum 1. |

## Project structure

| Path | Purpose |
|------|--------|
| `index.js` | Entry point: REPL, Gemini client, tool-call loop, response/memory parsing |
| `soul.md` | System instruction / persona (Stoic Seneca + developer) |
| `services/memory.js` | In-memory history + append/load from `memory.txt` |
| `services/response_format.js` | Zod schema and JSON schema for `{ response, memory }` |
| `skills/file_system.js` | Tool definitions and `executeCommand` for read_file, list_files, present_directory |
| `memory.txt` | Persisted conversation lines (created at runtime; ignored by Git) |
| `.env` | `GEMINI_API_KEY` (not committed) |

## Dependencies

- `@google/genai` — Gemini API client
- `@inquirer/prompts` — CLI input prompt
- `dotenv` — load `.env`
- `zod` — response validation
- `zod-to-json-schema` — (optional) schema conversion

## Tests

Run `npm ci` and `npm test` with Node 24. Tests run offline without a Gemini key.

## License

ISC
