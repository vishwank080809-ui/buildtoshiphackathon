export const TIER2_RESPONSE_SCHEMA = {
  type: "object",
  properties: {
    findings: {
      type: "array",
      items: {
        type: "object",
        properties: {
          category: {
            type: "string",
            enum: [
              "ssn_or_gov_id", "physical_address", "personal_name_context",
              "financial_context", "prompt_injection", "other_sensitive"
            ]
          },
          confidence: { type: "number" },
          explanation: { type: "string" },
          span_preview: { type: "string" }
        },
        required: ["category", "confidence", "explanation"]
      }
    },
    prompt_injection_detected: { type: "boolean" },
    prompt_injection_explanation: { type: "string" },
    trust_score_delta_ai: { type: "number" },
    overall_ai_summary: { type: "string" }
  },
  required: ["findings", "prompt_injection_detected", "overall_ai_summary"]
};
