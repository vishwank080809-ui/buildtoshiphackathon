import React from "react";
import { Sparkles, Brain, Loader2 } from "lucide-react";

export function EscalationBanner({ isEscalating }) {
  if (!isEscalating) return null;

  return (
    <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/80 via-purple-950/80 to-slate-950/80 border border-indigo-500/40 shadow-glow flex items-center justify-between animate-pulse">
      <div className="flex items-center space-x-3">
        <div className="p-2 rounded-lg bg-indigo-600/30 text-indigo-400">
          <Brain className="w-5 h-5 animate-bounce" />
        </div>
        <div>
          <h4 className="text-sm font-semibold text-indigo-200 flex items-center space-x-2">
            <span>Escalating to AI analysis...</span>
            <Sparkles className="w-4 h-4 text-cyan-400" />
          </h4>
          <p className="text-xs text-slate-400">
            Tier 1 found no structural PII or text exceeds length/keyword threshold. Querying Gemini 2.5 Flash.
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-indigo-900/40 border border-indigo-700/50 text-indigo-300 text-xs font-mono">
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
        <span>Gemini AI Engine</span>
      </div>
    </div>
  );
}
