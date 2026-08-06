import React, { forwardRef } from "react";

export const Input = forwardRef(function Input(
  { label, error, helperText, className = "", id, type = "text", ...props },
  ref
) {
  const inputId = id || props.name;

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        type={type}
        className={`w-full px-3.5 py-2.5 bg-slate-900/80 border text-slate-100 placeholder-slate-500 text-sm rounded-lg transition duration-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 ${
          error ? "border-rose-500/80 focus:ring-rose-500" : "border-slate-800 hover:border-slate-700"
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-rose-400 font-medium">{error}</p>}
      {helperText && !error && <p className="text-xs text-slate-500">{helperText}</p>}
    </div>
  );
});
