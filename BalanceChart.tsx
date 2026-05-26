
"use client"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { ScheduleRow } from "@/services/api"

interface Props { data: ScheduleRow[]; multiLoan?: boolean; loanColors?: Record<string, string> }

const COLORS = ["#1D4ED8","#22C55E","#F59E0B","#8B5CF6","#EF4444","#0EA5E9","#F97316"]

function fmtY(v: number) {
  if (v >= 1_000_000) return "$" + (v / 1_000_000).toFixed(1) + "M"
  if (v >= 1_000) return "$" + (v / 1_000).toFixed(0) + "K"
  return "$" + v
}

export function BalanceChart({ data, multiLoan, loanColors }: Props) {
  if (!data.length) return <div className="h-64 flex items-center justify-center text-slate-400 text-sm">No data</div>

  if (multiLoan) {
    // Group by loan_id for multi-line chart
    const loans = [...new Set(data.map(r => r.loan_id))]
    const byDate: Record<string, Record<string, number>> = {}
    data.forEach(r => {
      if (!byDate[r.date]) byDate[r.date] = { date: 0 }
      byDate[r.date][r.loan_id] = r.closing_bal
    })
    const chartData = Object.entries(byDate)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, vals]) => ({ date: date.slice(0, 7), ...vals }))

    return (
      <ResponsiveContainer width="100%" height={280}>
        <LineChart data={chartData} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
          <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false}
            interval={Math.floor(chartData.length / 6)} />
          <YAxis tickFormatter={fmtY} tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} width={56} />
          <Tooltip formatter={(v: number) => ["$" + v.toLocaleString(), ""]} labelStyle={{ color: "#1e293b", fontSize: 11 }} />
          <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
          {loans.map((lid, i) => (
            <Line key={lid} type="monotone" dataKey={lid} name={"#" + lid}
              stroke={loanColors?.[lid] || COLORS[i % COLORS.length]}
              dot={false} strokeWidth={2} />
          ))}
        </LineChart>
      </ResponsiveContainer>
    )
  }

  const chartData = data
    .filter(r => r.closing_bal > 0)
    .map(r => ({ date: r.date.slice(0, 7), balance: r.closing_bal }))

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={chartData} margin={{ top: 4, right: 16, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
        <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false}
          interval={Math.floor(chartData.length / 8)} />
        <YAxis tickFormatter={fmtY} tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} width={56} />
        <Tooltip formatter={(v: number) => ["$" + v.toLocaleString(), "Balance"]} labelStyle={{ color: "#1e293b", fontSize: 11 }} />
        <Line type="monotone" dataKey="balance" stroke="#1D4ED8" dot={false} strokeWidth={2.5} />
      </LineChart>
    </ResponsiveContainer>
  )
}
