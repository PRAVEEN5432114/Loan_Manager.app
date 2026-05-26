
"use client"
import { useState, useEffect } from "react"
import { loansApi, LoanDetail, ScheduleRow } from "@/services/api"
import { Card } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Table } from "@/components/ui/Table"
import { KPICard } from "@/components/ui/KPICard"
import { BalanceChart } from "@/components/charts/BalanceChart"
import { TrendChart } from "@/components/charts/TrendChart"
import { fmt, fmtPct } from "@/lib/utils"
import { Trash2, Download, DollarSign, Percent, TrendingUp, Calendar } from "lucide-react"

export default function LoanInspectorPage() {
  const [loans, setLoans]       = useState<LoanDetail[]>([])
  const [selected, setSelected] = useState<string>("")
  const [loan, setLoan]         = useState<LoanDetail | null>(null)
  const [schedule, setSchedule] = useState<ScheduleRow[]>([])
  const [loading, setLoading]   = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [confirm, setConfirm]   = useState(false)

  useEffect(() => {
    loansApi.list().then(r => {
      setLoans(r.data)
      if (r.data.length > 0) setSelected(r.data[0].loan_id)
    })
  }, [])

  useEffect(() => {
    if (!selected) return
    setLoading(true)
    Promise.all([loansApi.get(selected), loansApi.schedule(selected)])
      .then(([l, s]) => { setLoan(l.data); setSchedule(s.data) })
      .finally(() => setLoading(false))
  }, [selected])

  async function handleDelete() {
    if (!loan) return
    setDeleting(true)
    await loansApi.delete(loan.loan_id)
    const updated = loans.filter(l => l.loan_id !== loan.loan_id)
    setLoans(updated)
    setSelected(updated[0]?.loan_id || "")
    setLoan(null); setSchedule([]); setConfirm(false)
    setDeleting(false)
  }

  // Build yearly summary from schedule
  const yearlyData = (() => {
    const byYear: Record<number, { beg: number; payment: number; principal: number; interest: number; end: number }> = {}
    schedule.forEach(r => {
      const yr = +r.date.slice(0, 4)
      if (!byYear[yr]) byYear[yr] = { beg: r.opening_bal, payment: 0, principal: 0, interest: 0, end: 0 }
      byYear[yr].payment   += r.payment
      byYear[yr].principal += r.principal_paid
      byYear[yr].interest  += r.interest_paid
      byYear[yr].end        = r.closing_bal
    })
    return Object.entries(byYear).map(([yr, v]) => ({ year: +yr, ...v }))
  })()

  const yearlyCols = [
    { key: "year",      header: "Year",        render: (r: {year:number}) => String(r.year) },
    { key: "beg",       header: "Beg. Balance", render: (r: {beg:number}) => fmt(r.beg),       align: "right" as const },
    { key: "payment",   header: "Payment",      render: (r: {payment:number}) => fmt(r.payment), align: "right" as const },
    { key: "principal", header: "Principal",    render: (r: {principal:number}) => <span className="text-blue-600 font-semibold">{fmt(r.principal)}</span>, align: "right" as const },
    { key: "interest",  header: "Interest",     render: (r: {interest:number}) => <span className="text-orange-500 font-semibold">{fmt(r.interest)}</span>, align: "right" as const },
    { key: "end",       header: "End Balance",  render: (r: {end:number}) => fmt(r.end),         align: "right" as const },
  ]

  if (!loans.length) return (
    <div className="flex items-center justify-center h-96 text-slate-400">
      No loans in portfolio. Add loans via Data Entry.
    </div>
  )

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Selector row */}
      <div className="flex items-center gap-4">
        <select
          value={selected}
          onChange={e => setSelected(e.target.value)}
          className="flex-1 max-w-xs px-3 py-2.5 rounded-lg border border-slate-200 text-sm font-mono text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-brand-500"
        >
          {loans.map(l => (
            <option key={l.loan_id} value={l.loan_id}>#{l.loan_id} — {l.loan_name}</option>
          ))}
        </select>

        {loan && (
          <a href={loansApi.downloadSched(loan.loan_id)} download>
            <Button variant="secondary" size="sm"><Download size={14} /> Export CSV</Button>
          </a>
        )}

        {!confirm ? (
          <Button variant="danger" size="sm" onClick={() => setConfirm(true)}>
            <Trash2 size={14} /> Delete Loan
          </Button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-sm text-red-600">Confirm?</span>
            <Button variant="danger" size="sm" loading={deleting} onClick={handleDelete}>Yes</Button>
            <Button variant="ghost" size="sm" onClick={() => setConfirm(false)}>Cancel</Button>
          </div>
        )}
      </div>

      {loan && (
        <>
          {/* KPI row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard label="Principal"      value={fmt(loan.principal, 0)}
              sub={`${loan.term_months} month term`}
              icon={<DollarSign size={14} />} color="blue" />
            <KPICard label="Annual Rate"    value={fmtPct(loan.rate)}
              sub="Fixed rate"
              icon={<Percent size={14} />} color="green" />
            <KPICard label="Total Interest" value={fmt(loan.total_interest, 0)}
              sub={((loan.total_interest / loan.principal) * 100).toFixed(1) + "% of principal"}
              icon={<TrendingUp size={14} />} color="amber" />
            <KPICard label="Total Paid"     value={fmt(loan.total_paid, 0)}
              sub={`Start: ${loan.start_date}`}
              icon={<Calendar size={14} />} color="rose" />
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="Principal vs Interest Trend" subtitle="Monthly breakdown">
              <TrendChart data={schedule} />
            </Card>
            <Card title="Remaining Balance Curve">
              <BalanceChart data={schedule} />
              {/* Progress bar */}
              {(() => {
                const pct = Math.min(100, (loan.total_paid / (loan.total_paid + loan.principal)) * 100)
                return (
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-slate-400 mb-1">
                      <span>Loan Lifecycle</span>
                      <span>{pct.toFixed(0)}% complete</span>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-brand-600 rounded-full transition-all" style={{ width: pct + "%" }} />
                    </div>
                  </div>
                )
              })()}
            </Card>
          </div>

          {/* Yearly schedule table */}
          <Card title="Yearly Amortization Schedule"
            subtitle={`${loan.loan_id} — ${loan.loan_name}`}>
            <Table columns={yearlyCols} data={yearlyData} loading={loading}
              emptyMessage="No schedule data" />
          </Card>
        </>
      )}
    </div>
  )
}
