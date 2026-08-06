import { z } from "zod";

export const registerSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters").max(72, "Password too long"),
  confirmPassword: z.string()
}).refine(d => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"]
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email address"),
  password: z.string().min(1, "Password is required")
});

export const scanRequestSchema = z.object({
  text: z.string().min(1, "Submission text cannot be empty").max(20000, "Text exceeds 20,000 characters limit"),
  context_tag: z.enum([
    "general", "chatbot_input", "support_ticket", "form_field", "code_snippet"
  ]).default("general")
});

export const tier2FindingSchema = z.object({
  category: z.enum([
    "ssn_or_gov_id", "physical_address", "personal_name_context",
    "financial_context", "prompt_injection", "other_sensitive"
  ]),
  confidence: z.number().min(0).max(1),
  explanation: z.string().min(1),
  span_preview: z.string().optional()
});

export const tier2ResponseSchema = z.object({
  findings: z.array(tier2FindingSchema),
  prompt_injection_detected: z.boolean(),
  prompt_injection_explanation: z.string().optional(),
  trust_score_delta_ai: z.number().optional(),
  overall_ai_summary: z.string()
});

export const roleUpdateSchema = z.object({
  role: z.enum(["user", "admin"])
});

export const statusUpdateSchema = z.object({
  is_active: z.boolean()
});
