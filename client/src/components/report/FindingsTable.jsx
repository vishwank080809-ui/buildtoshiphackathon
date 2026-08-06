import React from "react";
import { Zap, Brain, AlertTriangle } from "lucide-react";

export function FindingsTable({ findings = [] }) {
  if (findings.length === 0) {
    return (
      <div className="p-8 text-center glass-panel rounded-xl">
        <p className="text-emerald-400 font-semibold text-sm">
          No PII or prompt injection threats detected in this scan!
        </p>
      </div>
    );
  }

  const categoryLabels = {
    email: "Email Address",
    phone_number: "Phone Number",
    credit_card: "Credit Card (Luhn Validated)",
    api_key: "API Secret / Auth Key",
    ip_address: "IP Address",
    ssn_or_gov_id: "Government ID / SSN",
    physical_address: "Physical Address (Contextual)",
    personal_name_context: "Personal Name in Sensitive Context",
    financial_context: "Financial / Banking Context",
    prompt_injection: "Adversarial Prompt Injection",
    other_sensitive: "Other Sensitive Data"
  };

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800 glass-panel">
      <table className="w-full text-left border-collapse text-sm">
        <thead>
          <tr className="border-b border-slate-800 bg-slate-900/60 text-slate-400 font-mono text-xs uppercase">
            <th className="py-3 px-4">Category</th>
            <th className="py-3 px-4">Detection Engine</th>
            <th className="py-3 px-4">Confidence</th>
            <th className="py-3 px-4">Span Preview</th>
            <th className="py-3 px-4">Explanation</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60">
          {findings.map((f, idx) => {
            const isRegex = f.tier === "tier1_regex" || (f.span_start !== undefined && f.tier !== "tier2_ai");
            const confidencePct = Math.round((f.confidence || 1.0) * 100);

            return (
              <tr key={idx} className="hover:bg-slate-800/40 transition">
                
                {/* Category Badge */}
                <td className="py-3.5 px-4 font-medium text-slate-200">
                  <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-slate-800 border border-slate-700 text-slate-300">
                    <span>{categoryLabels[f.category] || f.category}</span>
                  </span>
                </td>

                {/* Tier Badge */}
                <td className="py-3.5 px-4 font-mono text-xs">
                  {isRegex ? (
                    <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-cyan-950/60 text-cyan-300 border border-cyan-800/60">
                      <Zap className="w-3 h-3 text-cyan-400" />
                      <span>Tier 1 Regex</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded bg-purple-950/60 text-purple-300 border border-purple-800/60">
                      <Brain className="w-3 h-3 text-purple-400" />
                      <span>Tier 2 Gemini AI</span>
                    </span>
                  )}
                </td>

                {/* Confidence */}
                <td className="py-3.5 px-4 font-mono text-xs text-slate-300">
                  <span className={`font-bold ${confidencePct >= 90 ? "text-emerald-400" : "text-amber-400"}`}>
                    {confidencePct}%
                  </span>
                </td>

                {/* Span Preview */}
                <td className="py-3.5 px-4 font-mono text-xs text-amber-300 max-w-[200px] truncate">
                  {f.matched_text_preview || f.span_preview || "***[REDACTED]***"}
                </td>

                {/* Explanation */}
                <td className="py-3.5 px-4 text-xs text-slate-300 leading-relaxed max-w-xs">
                  {f.explanation}
                </td>

              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
