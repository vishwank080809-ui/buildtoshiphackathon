import React from "react";
import { ShieldCheck, Lock, Zap } from "lucide-react";

export function Footer() {
  return (
    <footer className="w-full border-t border-slate-800/60 bg-slate-950/90 py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center space-x-2 text-slate-400 text-sm">
            <ShieldCheck className="w-5 h-5 text-brand-emerald" />
            <span>SentinelPII Guardrail System &copy; {new Date().getFullYear()}</span>
          </div>

          <div className="flex items-center space-x-6 text-xs text-slate-500 font-medium">
            <span className="flex items-center space-x-1">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Sub-100ms Tier 1 Scan</span>
            </span>
            <span className="flex items-center space-x-1">
              <Lock className="w-3.5 h-3.5 text-indigo-400" />
              <span>OWASP Aligned Security</span>
            </span>
          </div>

        </div>
      </div>
    </footer>
  );
}
