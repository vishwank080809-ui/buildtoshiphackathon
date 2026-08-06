import React, { useState } from "react";
import { Eye, EyeOff, ShieldAlert, ShieldCheck, Copy, Check } from "lucide-react";

export function RedactionDiffView({ originalText = "", redactedText = "", findings = [] }) {
  const [activeTab, setActiveTab] = useState("diff"); // 'diff' | 'redacted' | 'original'
  const [copied, setCopied] = useState(false);

  const handleCopyRedacted = () => {
    navigator.clipboard.writeText(redactedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-4">
      
      {/* Header controls & tabs */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setActiveTab("diff")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === "diff"
                ? "bg-brand-600 text-white shadow-glow"
                : "bg-slate-800/80 text-slate-400 hover:text-slate-200"
            }`}
          >
            Side-by-Side Diff
          </button>
          <button
            onClick={() => setActiveTab("redacted")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === "redacted"
                ? "bg-brand-600 text-white shadow-glow"
                : "bg-slate-800/80 text-slate-400 hover:text-slate-200"
            }`}
          >
            Safe Redacted Output
          </button>
          <button
            onClick={() => setActiveTab("original")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
              activeTab === "original"
                ? "bg-brand-600 text-white shadow-glow"
                : "bg-slate-800/80 text-slate-400 hover:text-slate-200"
            }`}
          >
            Raw Original Input
          </button>
        </div>

        <button
          onClick={handleCopyRedacted}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
          <span>{copied ? "Copied Safe Text!" : "Copy Redacted Text"}</span>
        </button>
      </div>

      {/* Tab Contents */}
      {activeTab === "diff" && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          
          {/* Original View */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-rose-900/40 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-rose-400 font-mono">
              <span className="flex items-center space-x-1.5">
                <ShieldAlert className="w-4 h-4" />
                <span>Original Payload (Contains Leaks)</span>
              </span>
              <span>{findings.length} Sensitive Item(s)</span>
            </div>
            <pre className="p-3 rounded-lg bg-dark-900 text-slate-300 text-xs font-mono whitespace-pre-wrap break-words border border-slate-800 max-h-80 overflow-y-auto leading-relaxed">
              {originalText}
            </pre>
          </div>

          {/* Redacted View */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-emerald-900/40 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-emerald-400 font-mono">
              <span className="flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Sanitized Redacted Text (LLM-Safe)</span>
              </span>
              <span>Ready for Forwarding</span>
            </div>
            <pre className="p-3 rounded-lg bg-dark-900 text-emerald-300 text-xs font-mono whitespace-pre-wrap break-words border border-slate-800 max-h-80 overflow-y-auto leading-relaxed">
              {redactedText}
            </pre>
          </div>

        </div>
      )}

      {activeTab === "redacted" && (
        <div className="p-4 rounded-xl bg-slate-950/80 border border-emerald-900/40 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-emerald-400 font-mono">
            <span className="flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4" />
              <span>Full Sanitized Text</span>
            </span>
          </div>
          <pre className="p-4 rounded-lg bg-dark-900 text-emerald-300 text-sm font-mono whitespace-pre-wrap break-words border border-slate-800 leading-relaxed min-h-[160px]">
            {redactedText}
          </pre>
        </div>
      )}

      {activeTab === "original" && (
        <div className="p-4 rounded-xl bg-slate-950/80 border border-rose-900/40 space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-rose-400 font-mono">
            <span className="flex items-center space-x-1.5">
              <ShieldAlert className="w-4 h-4" />
              <span>Raw Unsanitized Submission</span>
            </span>
          </div>
          <pre className="p-4 rounded-lg bg-dark-900 text-slate-300 text-sm font-mono whitespace-pre-wrap break-words border border-slate-800 leading-relaxed min-h-[160px]">
            {originalText}
          </pre>
        </div>
      )}

    </div>
  );
}
