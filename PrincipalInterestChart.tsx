
"use client"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { LoanDetail } from "@/services/api"

interface Props { loans: LoanDetail[] }

function fmtY(v: number) {
  if (v >= 1_000_000) return "$" + (v / 1_000_000).toFixed(1) + "M"
  if (v >= 1_000) return "$" + (v / 1_000).toFixed(0) + "K"
  return "$" + v
}

export function PrincipalInterestChart({ loans }: Props) {
  if (!loans.length) return <div className="h-64 flex items-center justify-center text-slate-400 text-sm">No data</div>
  const data = loans.map(l => ({
    name: l.loan_id.length > 10 ? l.loan_id.slice(0, 10) + "…" : l.loan_id,
    Principal: l.principal,
    Interest: l.total_interest,
  }))
  return (
    <ResponsiveContainer width="100%" height={280}>
      <BarChart data={data} margin={{ top: 4, right: 16, left: 0, bottom: 0 }} barSize={20}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
        <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
        <YAxis tickFormatter={fmtY} tick={{ fontSize: 10, fill: "#94a3b8" }} tickLine={false} axisLine={false} width={56} />
        <Tooltip formatter={(v: number) => "$" + v.toLocaleString()} labelStyle={{ color: "#1e293b", fontSize: 11 }} />
        <Legend iconType="square" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
        <Bar dataKey="Principal" fill="#1D4ED8" radius={[3, 3, 0, 0]} />
        <Bar dataKey="Interest"  fill="#F97316" radius={[3, 3, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  )
}
