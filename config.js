import "dotenv/config";
import { z } from "zod";

export const API_KEY = process.env.GEMINI_API_KEY || "";
export const MODEL = "gemini-2.5-pro";
export const RECENT_ENTRIES = 6;

// Keep the threshold above the recent entries plus one summary.
export const limits = z.object({
    MAX_MEMORY_ENTRIES: z.coerce.number().int().min(RECENT_ENTRIES + 2).catch(20),
    MAX_SUMMARY_CHARS: z.coerce.number().int().positive().catch(2000),
}).parse(process.env);
