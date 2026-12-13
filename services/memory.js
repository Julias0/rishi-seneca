import { MAX_MEMORY_ENTRIES, MAX_SUMMARY_CHARS, RECENT_ENTRIES } from "./memory-config.js";
import fs from "fs";
import { randomUUID } from "node:crypto";
import path from "path";

const memoryFilePath = path.join(process.cwd(), "memory.txt");

export const memoryService = {
  data: [],
  add(role, message) {
    if (message && message.length > 0) {
      const line = `role: ${role}, message: ${message}`;

      if (this.data.includes(line)) {
        return;
      }

      this.data.push(
        line
      );
      fs.appendFileSync(memoryFilePath, line.split('\n').join('\t') + "\n");
    }
  },
  async compact(summarize) {
    const entries = this.data.filter(Boolean);
    if (entries.length < MAX_MEMORY_ENTRIES) return;

    const recent = entries.slice(-RECENT_ENTRIES);
    const summary = await summarize(entries.slice(0, -RECENT_ENTRIES));
    if (typeof summary !== "string" || summary.length > MAX_SUMMARY_CHARS) {
      throw new Error("Invalid memory summary");
    }

    const note = summary.trim().replace(/[\r\n]+/g, " ");
    const next = note ? [`role: summary, message: ${note}`, ...recent] : recent;
    const temp = `${memoryFilePath}.${randomUUID()}.tmp`;
    try {
      const lines = next.map(entry => entry.replace(/\n/g, "\t"));
      fs.writeFileSync(temp, lines.join("\n") + "\n", { flag: "wx", mode: 0o600 });
      fs.renameSync(temp, memoryFilePath);
      this.data = next;
    } finally {
      fs.rmSync(temp, { force: true });
    }
  },
  clear() {
    this.data = [];
  },
  getHistory() {
    return this.data;
  },
  load() {
    if (fs.existsSync(memoryFilePath)) {
      this.data = fs.readFileSync(memoryFilePath, "utf8").split("\n");
    }
  },
};

memoryService.load();