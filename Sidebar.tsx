
"use client"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, PlusCircle, Search, BarChart3 } from "lucide-react"

const NAV = [
  { href: "/data-entry",     label: "Data Entry",      icon: PlusCircle },
  { href: "/loan-inspector", label: "Loan Inspector",  icon: Search },
  { href: "/dashboard",      label: "Global Overview", icon: BarChart3 },
]

export function Sidebar() {
  const path = usePathname()
  return (
    <aside className="w-60 bg-white border-r border-slate-200 flex flex-col shrink-0 shadow-sm">
      {/* Brand */}
      <div className="px-6 py-5 border-b border-slate-200">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-brand-700 flex items-center justify-center">
            <BarChart3 size={16} className="text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-800 leading-none">Amortization</p>
            <p className="text-xs text-slate-400 mt-0.5">Pro Suite</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        <p className="px-3 mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Navigation
        </p>
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = path.startsWith(href)
          return (
            <Link key={href} href={href}
              className={[
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                active
                  ? "bg-brand-50 text-brand-700 border border-brand-100"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-800"
              ].join(" ")}
            >
              <Icon size={16} className={active ? "text-brand-600" : "text-slate-400"} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-slate-200">
        <p className="text-xs text-slate-400">Enterprise Suite · v2.0</p>
      </div>
    </aside>
  )
}
