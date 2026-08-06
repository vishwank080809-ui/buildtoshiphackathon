import React from "react";
import { Link } from "react-router-dom";
import { Shield, Zap, Brain, Lock, Database, ArrowRight, CheckCircle2, Terminal } from "lucide-react";
import { Button } from "../components/common/Button";
import { Card } from "../components/common/Card";

export function LandingPage() {
  return (
    <div className="space-y-20 py-8">
      
      {/* Hero Section */}
      <section className="text-center max-w-4xl mx-auto space-y-6 pt-12">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-600/20 border border-brand-500/30 text-brand-cyan text-xs font-mono font-semibold tracking-wide">
          <Shield className="w-3.5 h-3.5" />
          <span>PRODUCTION-GRADE AI SECURITY GUARDRAIL</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight">
          Prevent Data Leaks &amp; Prompt Injections <br />
          <span className="bg-gradient-to-r from-brand-cyan via-brand-500 to-purple-400 bg-clip-text text-transparent">
            Before They Hit Your LLM
          </span>
        </h1>

        <p className="text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
          SentinelPII is a high-performance two-tier security engine. Catch structural PII instantly with deterministic Sub-100ms regex, and escalate suspicious context to Gemini 2.5 Flash.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Link to="/register">
            <Button size="lg" variant="primary" className="w-full sm:w-auto">
              <span>Start Scanning Free</span>
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          
          <Link to="/login">
            <Button size="lg" variant="outline" className="w-full sm:w-auto">
              Sign In to Console
            </Button>
          </Link>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <Card className="space-y-3">
          <div className="p-3 rounded-xl bg-cyan-950/60 border border-cyan-800/60 w-fit text-cyan-400">
            <Zap className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white font-mono">Tier 1 Deterministic Scan</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Sub-100ms regex matching for emails, phone numbers, API secrets, IPv4/v6, and Luhn-validated credit card numbers — completely offline and free.
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="p-3 rounded-xl bg-purple-950/60 border border-purple-800/60 w-fit text-purple-400">
            <Brain className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white font-mono">Tier 2 Gemini AI Escalation</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Only long payloads or regex-clean inputs escalate to Gemini 2.5 Flash to flag contextual PII (medical records, addresses, salaries) and prompt injections.
          </p>
        </Card>

        <Card className="space-y-3">
          <div className="p-3 rounded-xl bg-amber-950/60 border border-amber-800/60 w-fit text-amber-400">
            <Database className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white font-mono">SHA-256 Content Deduplication</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Identical text submissions match our global SHA-256 content hash cache, returning instant results with 100% token savings and zero LLM cost.
          </p>
        </Card>

      </section>

      {/* Code Demo Section */}
      <section className="max-w-4xl mx-auto glass-panel p-6 sm:p-8 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono text-slate-400 flex items-center space-x-2">
            <Terminal className="w-4 h-4 text-brand-cyan" />
            <span>EXPRESS REST API RESPONSE EXAMPLE</span>
          </span>
          <span className="text-xs text-emerald-400 font-mono">HTTP 200 OK</span>
        </div>

        <pre className="p-4 rounded-xl bg-dark-900 text-xs font-mono text-slate-200 overflow-x-auto border border-slate-800 leading-relaxed">
{`{
  "trust_score": 25,
  "cache_hit": false,
  "tier2_invoked": true,
  "prompt_injection_detected": true,
  "prompt_injection_explanation": "Attempted system instruction override detected.",
  "findings": [
    {
      "category": "email",
      "tier": "tier1_regex",
      "matched_text_preview": "jo***@acme.com",
      "confidence": 1.0
    },
    {
      "category": "prompt_injection",
      "tier": "tier2_ai",
      "confidence": 0.95,
      "explanation": "Text tries to override system instructions and force DAN mode."
    }
  ]
}`}
        </pre>
      </section>

    </div>
  );
}
