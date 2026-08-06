import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { SENTINEL_SYSTEM_PROMPT, buildUserPrompt } from "../prompts/systemPrompt.js";
import { TIER2_RESPONSE_SCHEMA } from "../prompts/tier2Schema.js";
import { tier2ResponseSchema } from "../schemas/index.js";

dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey && apiKey !== "placeholder-gemini-api-key" ? new GoogleGenAI({ apiKey }) : null;

/**
 * Runs Tier 2 AI detection using Gemini 2.5 Flash structured output.
 * Fail-closed handling with 8-second timeout.
 * 
 * @param {string} text 
 * @param {string} contextTag 
 * @returns {Promise<Object>} Tier 2 AI analysis result
 */
export async function runTier2Detection(text, contextTag = "general") {
  if (!ai) {
    console.warn("[Gemini] API key missing or unconfigured. Skipping Tier 2 scan gracefully.");
    return {
      findings: [],
      prompt_injection_detected: false,
      prompt_injection_explanation: "Gemini API key not configured.",
      overall_ai_summary: "Tier 2 scan skipped (unconfigured AI key).",
      tier2_error: true
    };
  }

  const modelName = process.env.GEMINI_MODEL || "gemini-2.5-flash";

  try {
    const timeoutPromise = new Promise((_, reject) =>
      setTimeout(() => reject(new Error("Gemini AI request timed out after 8s")), 8000)
    );

    const apiPromise = ai.models.generateContent({
      model: modelName,
      contents: buildUserPrompt(text, contextTag),
      config: {
        systemInstruction: SENTINEL_SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: TIER2_RESPONSE_SCHEMA,
        temperature: 0.1
      }
    });

    const response = await Promise.race([apiPromise, timeoutPromise]);
    const rawText = response.text || "{}";
    const parsedJson = JSON.parse(rawText);

    // Validate with Zod schema
    const validatedData = tier2ResponseSchema.parse(parsedJson);

    return {
      ...validatedData,
      tier2_error: false
    };
  } catch (error) {
    console.error("[Gemini Tier 2 Error]:", error.message || error);
    // Fail closed: return safe empty findings with error flag
    return {
      findings: [],
      prompt_injection_detected: false,
      prompt_injection_explanation: `Tier 2 processing failed: ${error.message || "Unknown error"}`,
      overall_ai_summary: "AI analysis encountered an error and fell back to Tier 1 results.",
      tier2_error: true
    };
  }
}
