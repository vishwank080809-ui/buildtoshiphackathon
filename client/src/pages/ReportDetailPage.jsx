import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Shield, Sparkles } from "lucide-react";
import { api } from "../api/client";
import { TrustScoreGauge } from "../components/report/TrustScoreGauge";
import { RedactionDiffView } from "../components/report/RedactionDiffView";
import { FindingsTable } from "../components/report/FindingsTable";
import { PromptInjectionAlert } from "../components/report/PromptInjectionAlert";
import { CacheHitBadge } from "../components/report/CacheHitBadge";
import { Card } from "../components/common/Card";
import { Spinner } from "../components/common/Spinner";
import { Toast } from "../components/common/Toast";

export function ReportDetailPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    async function loadReport() {
      try {
        setLoading(true);
        setErrorMsg(null);
        const res = await api.get(`/submissions/${id}`);
        setReport(res.data);
      } catch (err) {
        console.error(err);
        setErrorMsg("Submission report not found or access denied.");
      } finally {
        setLoading(false);
      }
    }
    if (id) loadReport();
  }, [id]);

  if (loading) {
    return <Spinner size="lg" text="Retrieving detailed scan report..." className="min-h-[60vh]" />;
  }

  if (errorMsg || !report) {
    return (
      <div className="py-12 text-center space-y-4 max-w-md mx-auto">
        <p className="text-rose-400 font-semibold">{errorMsg || "Report unavailable."}</p>
        <Link
          to="/reports"
          className="inline-flex items-center space-x-2 px-4 py-2 rounded-lg bg-slate-800 text-slate-200 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Submissions</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-6 max-w-6xl mx-auto">
      
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <Link
          to="/reports"
          className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Reports</span>
        </Link>

        <CacheHitBadge isCacheHit={report.cache_hit} />
      </div>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-extrabold text-white tracking-tight flex items-center space-x-2">
          <Sparkles className="w-6 h-6 text-brand-cyan" />
          <span>Redaction Report — {report.id}</span>
        </h1>
        <p className="text-xs text-slate-400 font-mono mt-1">
          Scanned on {new Date(report.created_at).toLocaleString()} &bull; Context: {report.context_tag}
        </p>
      </div>

      {/* Prompt Injection Alert */}
      <PromptInjectionAlert
        detected={report.prompt_injection_detected}
        explanation={report.prompt_injection_explanation}
      />

      {/* Trust Score & Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        <div className="md:col-span-1">
          <TrustScoreGauge score={report.trust_score} />
        </div>

        <Card hover={false} className="md:col-span-2 space-y-4 flex flex-col justify-center">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
            Scan Audit Summary
          </h3>

          <div className="grid grid-cols-2 gap-4 text-xs font-mono">
            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <span className="text-slate-500 block">AI Tier Invocations</span>
              <span className={`font-bold ${report.tier2_invoked ? "text-purple-400" : "text-slate-400"}`}>
                {report.tier2_invoked ? "GEMINI 2.5 FLASH" : "BYPASSED (Tier 1 Final)"}
              </span>
            </div>

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <span className="text-slate-500 block">Cache Status</span>
              <span className={`font-bold ${report.cache_hit ? "text-cyan-400" : "text-emerald-400"}`}>
                {report.cache_hit ? "SHA-256 MATCH" : "FRESH SCAN"}
              </span>
            </div>

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <span className="text-slate-500 block">Identified Findings</span>
              <span className="font-bold text-amber-400">
                {report.findings ? report.findings.length : 0} Item(s)
              </span>
            </div>

            <div className="p-3 rounded-lg bg-slate-900 border border-slate-800">
              <span className="text-slate-500 block">Threat Status</span>
              <span className={`font-bold ${report.prompt_injection_detected ? "text-rose-400" : "text-emerald-400"}`}>
                {report.prompt_injection_detected ? "FLAGGED" : "CLEAN"}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Redaction Diff View */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
          Redacted vs Original Text
        </h3>
        <RedactionDiffView
          originalText={report.original_text}
          redactedText={report.redacted_text}
          findings={report.findings}
        />
      </div>

      {/* Findings Table */}
      <div className="space-y-3">
        <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
          Per-Finding Details
        </h3>
        <FindingsTable findings={report.findings} />
      </div>

    </div>
  );
}
