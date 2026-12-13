import fs from "fs";
import path from "path";

const memoryFilePath = path.join(process.cwd(), "memory.txt");

const maxEntries = 40;
const maxCharacters = 2000;

export const memoryService = {
  data: [],
  add(role, message) {
    if (message && message.length > 0) {
      const line = `role: ${role}, message: ${message}`;
      const entry = line.slice(0, maxCharacters);

      if (this.data.includes(entry)) {
        return;
      }

      this.data.push(entry);
      if (this.data.length > maxEntries) this.data.shift();
      fs.appendFileSync(memoryFilePath, line.split('\n').join('\t') + "\n");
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
      this.data = fs.readFileSync(memoryFilePath, "utf8").split("\n")
        .filter(Boolean).slice(-maxEntries).map(line => line.slice(0, maxCharacters));
    }
  },
};

memoryService.load();
