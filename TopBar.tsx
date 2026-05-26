
"use client"
import { usePathname } from "next/navigation"
import { Bell } from "lucide-react"

const TITLES: Record<string, { title: string; sub: string }> = {
  "/data-entry":     { title: "Data Entry",      sub: "Loan Configuration" },
  "/loan-inspector": { title: "Loan Inspector",   sub: "Facility Analytics" },
  "/dashboard":      { title: "Global Overview",  sub: "Master Portfolio" },
}

export function TopBar() {
  const path = usePathname()
  const entry = Object.entries(TITLES).find(([k]) => path.startsWith(k))
  const info = entry ? entry[1] : { title: "Dashboard", sub: "" }

  return (
    <header className="h-14 bg-white border-b border-slate-200 flex items-center px-6 gap-4 shrink-0">
      <div className="flex-1">
        <div className="flex items-baseline gap-2">
          <h1 className="text-base font-semibold text-slate-800">{info.title}</h1>
          {info.sub && (
            <span className="text-sm text-slate-400 font-normal">/ {info.sub}</span>
          )}
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 transition-colors">
          <Bell size={16} className="text-slate-500" />
        </button>
        <div className="w-8 h-8 rounded-full bg-brand-700 flex items-center justify-center">
          <span className="text-xs font-semibold text-white">AP</span>
        </div>
      </div>
    </header>
  )
}
