
"use client"
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { ScheduleRow } from "@/services/api"

interface Props { data: ScheduleRow[] }

function fmtY(v: number) {
  if (v >= 1_000_000) return "$" + (v / 1_000_000).toFixed(1) + "M"
  if (v >= 1_000) return "$" + (v / 1_000).toFixed(0) + "K"
  return "$" + v
}

export function CashflowChart({ data }: Props) {
  if (!data.length) return <div className="h-64 flex items-center justify-center text-slate-400 text-sm">No data</div>

  // Aggregate by month across all loans
  const byDate: Record<string, { principal: number; interest: number }> = {}
  data.forEach(r => {
    const m = r.date.slice(0, 7)
    if (!byDate[m]) byDate[m] = { principal: 0, interest: 0 }
    byDate[m].principal += r.principal_paid
    byDate[m].interest  += r.interest_paid
  })

  const chartData = Object.entries(byDate)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, v]) => ({ date, Principal: Math.round(v.principal), Interest: Math.round(v.interest) }))

  return (
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={chartData} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="gPrincipal" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#1D4ED8" stopOpacity={0.15} />
            <stop offset="95%" stopColor="#1D4ED8" stopOpacity={0.01} />
          </linearGradient>
          <linearGradient id="gInterest" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="#F97316" stopOpacity={0.15} />
            <stop offset="95%" stopColor="#F97316" stopOpacity={0.01} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
        <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false}
          interval={Math.floor(chartData.length / 8)} />
        <YAxis tickFormatter={fmtY} tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} width={56} />
        <Tooltip formatter={(v: number) => "$" + v.toLocaleString()} labelStyle={{ color: "#1e293b", fontSize: 11 }} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
        <Area type="monotone" dataKey="Principal" stroke="#1D4ED8" strokeWidth={2} fill="url(#gPrincipal)" />
        <Area type="monotone" dataKey="Interest"  stroke="#F97316" strokeWidth={2} fill="url(#gInterest)"  />
      </AreaChart>
    </ResponsiveContainer>
  )
}
