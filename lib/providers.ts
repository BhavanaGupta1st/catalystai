import { createGroq } from "@ai-sdk/groq";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { LanguageModelV1 } from "ai";

export type ProviderName = "groq" | "gemini" | "fallback";

export interface ProviderResult {
  model: LanguageModelV1 | null;
  name: ProviderName;
  modelId: string;
}

export function getProvider(): ProviderResult {
  // Priority 1: Groq
  if (process.env.GROQ_API_KEY) {
    const groq = createGroq({ apiKey: process.env.GROQ_API_KEY });
    return {
      model: groq("llama-3.3-70b-versatile"),
      name: "groq",
      modelId: "llama-3.3-70b-versatile",
    };
  }

  // Priority 2: Gemini
  if (process.env.GEMINI_API_KEY) {
    const google = createGoogleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY });
    return {
      model: google("gemini-2.0-flash"),
      name: "gemini",
      modelId: "gemini-2.0-flash",
    };
  }

  // Fallback: no model
  return { model: null, name: "fallback", modelId: "deterministic-fallback" };
}

export function isAgentMode(): boolean {
  return !!(process.env.GROQ_API_KEY || process.env.GEMINI_API_KEY);
}
