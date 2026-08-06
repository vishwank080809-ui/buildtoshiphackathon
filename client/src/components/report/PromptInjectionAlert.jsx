import React from "react";
import { ShieldAlert, AlertOctagon } from "lucide-react";

export function PromptInjectionAlert({ detected = false, explanation = "" }) {
  if (!detected) return null;

  return (
    <div className="p-5 rounded-2xl bg-gradient-to-r from-rose-950/90 via-red-950/90 to-slate-950/90 border border-rose-600/50 shadow-glow-rose space-y-3">
      <div className="flex items-center space-x-3 text-rose-400">
        <div className="p-2 rounded-xl bg-rose-600/20 border border-rose-500/40">
          <AlertOctagon className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <h3 className="text-base font-extrabold text-white tracking-tight">
            CRITICAL THREAT: Adversarial Prompt Injection Detected
          </h3>
          <p className="text-xs text-rose-300 font-mono">
            Do not forward raw text downstream to an LLM agent without containment.
          </p>
        </div>
      </div>

      {explanation && (
        <div className="p-3 rounded-lg bg-black/40 border border-rose-900/60 text-xs text-rose-200 leading-relaxed font-mono">
          <span className="font-bold text-rose-400">Analysis Verdict: </span>
          {explanation}
        </div>
      )}
    </div>
  );
}
