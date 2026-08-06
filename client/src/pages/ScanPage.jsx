import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Shield, Sparkles, History, ArrowRight } from "lucide-react";
import { api } from "../api/client";
import { SubmissionConsole } from "../components/scan/SubmissionConsole";
import { EscalationBanner } from "../components/scan/EscalationBanner";
import { TrustScoreGauge } from "../components/report/TrustScoreGauge";
import { RedactionDiffView } from "../components/report/RedactionDiffView";
import { FindingsTable } from "../components/report/FindingsTable";
import { PromptInjectionAlert } from "../components/report/PromptInjectionAlert";
import { CacheHitBadge } from "../components/report/CacheHitBadge";
import { Card } from "../components/common/Card";
import { Toast } from "../components/common/Toast";

export function ScanPage() {
  const [isScanning, setIsScanning] = useState(false);
  const [isEscalating, setIsEscalating] = useState(false);
  const [report, setReport] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleScanSubmit = async (formData) => {
    try {
      setIsScanning(true);
      setErrorMsg(null);

      // Heuristic check for escalation UI indication
      const willEscalate =
        formData.text.length > 500 ||
        formData.text.toLowerCase().includes("ignore") ||
        formData.text.toLowerCase().includes("system prompt");
      
      setIsEscalating(willEscalate);

      const response = await api.post("/scan", formData);
      setReport(response.data);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.response?.data?.error || "Scan failed. Please check network connectivity.");
    } finally {
      setIsScanning(false);
      setIsEscalating(false);
    }
  };

  return (
    <div className="space-y-10 py-6 max-w-6xl mx-auto">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center space-x-2">
            <Shield className="w-6 h-6 text-brand-cyan" />
            <span>Submission Console &amp; Realtime Scanner</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Deterministic Tier 1 Regex + Conditional Tier 2 Gemini AI Scanner
          </p>
        </div>

        <Link
          to="/reports"
          className="inline-flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
        >
          <History className="w-4 h-4 text-brand-cyan" />
          <span>View Submission History</span>
        </Link>
      </div>

      {/* Input Console */}
      <Card hover={false} className="space-y-6">
        <SubmissionConsole
          onScanSubmit={handleScanSubmit}
          isScanning={isScanning}
          isEscalating={isEscalating}
        />
      </Card>

      {/* Escalation Banner */}
      <EscalationBanner isEscalating={isEscalating} />

      {/* Full Redaction Report View */}
      {report && (
        <section className="space-y-8 pt-4 border-t border-slate-800/80 animate-fade-in">
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight flex items-center space-x-2">
                <Sparkles className="w-5 h-5 text-brand-cyan" />
                <span>Inspection &amp; Redaction Report</span>
              </h2>
              <p className="text-xs text-slate-400 font-mono">
                Submission ID: {report.submission_id || "cached-scan"}
              </p>
            </div>

            <CacheHitBadge isCacheHit={report.cache_hit} />
          </div>

          {/* Prompt Injection Alert */}
          <PromptInjectionAlert
            detected={report.prompt_injection_detected}
            explanation={report.prompt_injection_explanation}
          />

          {/* Trust Score & Overview Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            
            {/* Trust Score Gauge */}
            <div className="md:col-span-1">
              <TrustScoreGauge score={report.trust_score} />
            </div>

            {/* Scan Summary Meta */}
            <Card hover={false} className="md:col-span-2 space-y-4 flex flex-col justify-center">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
                Scan Execution Metadata
              </h3>

              <div className="grid grid-cols-2 gap-4 text-xs font-mono">
                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-slate-500 block">Tier 2 AI Invocations</span>
                  <span className={`font-bold ${report.tier2_invoked ? "text-purple-400" : "text-slate-400"}`}>
                    {report.tier2_invoked ? "GEMINI 2.5 FLASH" : "BYPASSED (Tier 1 Final)"}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-slate-500 block">Cache Status</span>
                  <span className={`font-bold ${report.cache_hit ? "text-cyan-400" : "text-emerald-400"}`}>
                    {report.cache_hit ? "SHA-256 MATCH (0 Tokens)" : "NEW SCAN RECORDED"}
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-slate-500 block">Total Detected Findings</span>
                  <span className="font-bold text-amber-400">
                    {report.findings ? report.findings.length : 0} Item(s)
                  </span>
                </div>

                <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
                  <span className="text-slate-500 block">Injection Threat Level</span>
                  <span className={`font-bold ${report.prompt_injection_detected ? "text-rose-400" : "text-emerald-400"}`}>
                    {report.prompt_injection_detected ? "ACTION REQUIRED" : "PASS (CLEAN)"}
                  </span>
                </div>
              </div>
            </Card>

          </div>

          {/* Redaction Diff View */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
              Redaction &amp; Masking Output
            </h3>
            <RedactionDiffView
              originalText={report.original_text}
              redactedText={report.redacted_text}
              findings={report.findings}
            />
          </div>

          {/* Detailed Findings Table */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
              Itemized Detection Audit
            </h3>
            <FindingsTable findings={report.findings} />
          </div>

        </section>
      )}

      {errorMsg && (
        <Toast message={errorMsg} type="error" onClose={() => setErrorMsg(null)} />
      )}
    </div>
  );
}
