
import { ReactNode } from "react"

interface Props {
  label: string
  value: string
  sub?: string
  icon?: ReactNode
  color?: "blue" | "green" | "amber" | "rose"
}

const COLOR_MAP = {
  blue:  "bg-blue-50 text-blue-600",
  green: "bg-green-50 text-green-600",
  amber: "bg-amber-50 text-amber-600",
  rose:  "bg-rose-50 text-rose-600",
}

export function KPICard({ label, value, sub, icon, color = "blue" }: Props) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-card p-5 flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{label}</span>
        {icon && (
          <div className={"w-8 h-8 rounded-lg flex items-center justify-center " + COLOR_MAP[color]}>
            {icon}
          </div>
        )}
      </div>
      <div>
        <p className="text-2xl font-bold text-slate-800 font-mono tracking-tight">{value}</p>
        {sub && <p className="text-xs text-slate-400 mt-1">{sub}</p>}
      </div>
    </div>
  )
}
