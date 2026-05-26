
import { ReactNode } from "react"

interface Column<T> { key: keyof T | string; header: string; render?: (row: T) => ReactNode; align?: "left"|"right"|"center" }
interface Props<T> { columns: Column<T>[]; data: T[]; loading?: boolean; emptyMessage?: string }

export function Table<T extends object>({ columns, data, loading, emptyMessage = "No data" }: Props<T>) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100 bg-slate-50">
            {columns.map(col => (
              <th key={String(col.key)}
                className={"px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider " + (col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left")}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-50">
          {loading ? (
            <tr><td colSpan={columns.length} className="px-4 py-8 text-center text-slate-400">Loading...</td></tr>
          ) : data.length === 0 ? (
            <tr><td colSpan={columns.length} className="px-4 py-8 text-center text-slate-400">{emptyMessage}</td></tr>
          ) : data.map((row, i) => (
            <tr key={i} className="hover:bg-slate-50 transition-colors">
              {columns.map(col => (
                <td key={String(col.key)}
                  className={"px-4 py-3 font-mono text-slate-700 " + (col.align === "right" ? "text-right" : col.align === "center" ? "text-center" : "text-left")}>
                  {col.render ? col.render(row) : String((row as Record<string,unknown>)[col.key as string] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
