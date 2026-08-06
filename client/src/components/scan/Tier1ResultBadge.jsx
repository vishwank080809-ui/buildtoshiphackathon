import React from "react";
import { CheckCircle, AlertCircle, Zap } from "lucide-react";

export function Tier1ResultBadge({ findings = [], textLength = 0 }) {
  if (textLength === 0) {
    return (
      <span className="px-2.5 py-1 rounded-md text-xs font-mono bg-slate-800 text-slate-400 border border-slate-700">
        Ready for input
      </span>
    );
  }

  if (findings.length === 0) {
    return (
      <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-mono bg-emerald-950/60 text-emerald-300 border border-emerald-800/60">
        <Zap className="w-3.5 h-3.5 text-emerald-400" />
        <span>No regex structural PII detected (Sub-100ms)</span>
      </span>
    );
  }

  const categoryCounts = findings.reduce((acc, f) => {
    acc[f.category] = (acc[f.category] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="inline-flex items-center space-x-1 px-2 py-0.5 rounded-md text-xs font-mono bg-amber-950/80 text-amber-300 border border-amber-800/80 animate-pulse">
        <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
        <span>Instant Regex Flagged: {findings.length} item(s)</span>
      </span>
      
      {Object.entries(categoryCounts).map(([cat, count]) => (
        <span key={cat} className="px-2 py-0.5 rounded text-[11px] font-mono bg-slate-800 text-slate-300 border border-slate-700">
          {cat}: {count}
        </span>
      ))}
    </div>
  );
}
