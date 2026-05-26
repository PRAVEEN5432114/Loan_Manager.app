
import { ReactNode } from "react"
interface Props { title?: string; subtitle?: string; children: ReactNode; className?: string; actions?: ReactNode }
export function Card({ title, subtitle, children, className = "", actions }: Props) {
  return (
    <div className={"bg-white rounded-xl border border-slate-200 shadow-card " + className}>
      {(title || actions) && (
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
          <div>
            {title && <h3 className="text-sm font-semibold text-slate-800">{title}</h3>}
            {subtitle && <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  )
}
