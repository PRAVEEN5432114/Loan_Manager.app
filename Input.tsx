
import { InputHTMLAttributes } from "react"

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

export function Input({ label, error, className = "", ...props }: Props) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</label>
      <input
        className={[
          "w-full px-3 py-2.5 rounded-lg border text-sm font-mono text-slate-800 bg-white",
          "focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent",
          "placeholder:text-slate-300 transition-all",
          error ? "border-red-300 ring-1 ring-red-200" : "border-slate-200 hover:border-slate-300",
          className,
        ].join(" ")}
        {...props}
      />
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  )
}
