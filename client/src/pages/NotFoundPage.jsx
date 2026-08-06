import React from "react";
import { Link } from "react-router-dom";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { Button } from "../components/common/Button";

export function NotFoundPage() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-4 space-y-4">
      <div className="p-4 rounded-full bg-rose-950/60 border border-rose-800 text-rose-400">
        <ShieldAlert className="w-12 h-12 animate-pulse" />
      </div>

      <h1 className="text-4xl font-extrabold text-white tracking-tight">404 — Page Not Found</h1>
      <p className="text-sm text-slate-400 max-w-sm">
        The route you are attempting to access does not exist or has been restricted.
      </p>

      <Link to="/scan">
        <Button variant="primary">
          <ArrowLeft className="w-4 h-4 mr-2" />
          <span>Return to Scanner</span>
        </Button>
      </Link>
    </div>
  );
}
