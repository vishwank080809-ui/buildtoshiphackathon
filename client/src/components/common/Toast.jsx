import React, { useEffect } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

export function Toast({ message, type = "info", onClose, duration = 4000 }) {
  useEffect(() => {
    if (duration) {
      const timer = setTimeout(() => {
        if (onClose) onClose();
      }, duration);
      return () => clearTimeout(timer);
    }
  }, [duration, onClose]);

  const icons = {
    success: <CheckCircle2 className="w-5 h-5 text-emerald-400" />,
    error: <AlertCircle className="w-5 h-5 text-rose-400" />,
    info: <Info className="w-5 h-5 text-cyan-400" />
  };

  const borders = {
    success: "border-emerald-500/40 bg-emerald-950/80 text-emerald-100",
    error: "border-rose-500/40 bg-rose-950/80 text-rose-100",
    info: "border-cyan-500/40 bg-cyan-950/80 text-cyan-100"
  };

  return (
    <div className={`fixed bottom-5 right-5 z-50 flex items-center p-4 rounded-xl border shadow-2xl backdrop-blur-md transition-all duration-300 space-x-3 ${borders[type]}`}>
      {icons[type]}
      <p className="text-sm font-medium pr-2">{message}</p>
      <button
        onClick={onClose}
        className="p-1 hover:bg-white/10 rounded-lg transition"
      >
        <X className="w-4 h-4 text-slate-400 hover:text-white" />
      </button>
    </div>
  );
}
