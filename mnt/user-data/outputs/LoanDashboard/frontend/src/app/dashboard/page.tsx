
"use client"
import { useState, useEffect } from "react"
import { loansApi, LoanDetail, ScheduleRow, PortfolioStats } from "@/services/api"
import { Card } from "@/components/ui/Card"
import { KPICard } from "@/components/ui/KPICard"
import { Table } from "@/components/ui/Table"
import { Button } from "@/components/ui/Button"
import { BalanceChart } from "@/components/charts/BalanceChart"
import { PrincipalInterestChart } from "@/components/charts/PrincipalInterestChart"
import { CashflowChart } from "@/components/charts/CashflowChart"
import { fmt, fmtPct, fmtNum } from "@/lib/utils"
import { DollarSign, TrendingUp, BarChart2, Layers, Download, RefreshCw } from "lucide-react"

export default function DashboardPage() {
  const [stats, setStats]       = useState<PortfolioStats | null>(null)
  const [loans, setLoans]       = useState<LoanDetail[]>([])
  const [schedules, setSchedules] = useState<ScheduleRow[]>([])
  const [search, setSearch]     = useState("")
  const [loading, setLoading]   = useState(true)

  async function load() {
    setLoading(true)
    try {
      const [s, l, sc] = await Promise.all([
        loansApi.stats(),
        loansApi.list(),
        loansApi.allSchedules(),
      ])
      setStats(s.data)
      setLoans(l.data)
      setSchedules(sc.data)
    } finally { setLoading(false) }
  }

  useEffect(() => { load() }, [])

  const filtered = loans.filter(l =>
    !search || l.loan_id.toLowerCase().includes(search.toLowerCase()) ||
    l.loan_name.toLowerCase().includes(search.toLowerCase())
  )

  const tableCols = [
    { key: "loan_id",   header: "Loan ID",    render: (r: LoanDetail) => <span className="text-brand-600 font-semibold">#{r.loan_id}</span> },
    { key: "loan_name", header: "Loan Name" },
    { key: "principal", header: "Principal ($)", render: (r: LoanDetail) => fmt(r.principal, 0), align: "right" as const },
    { key: "rate",      header: "Rate (%)",      render: (r: LoanDetail) => fmtPct(r.rate),       align: "right" as const },
    { key: "term_months", header: "Term (M)",    render: (r: LoanDetail) => fmtNum(r.term_months), align: "right" as const },
    { key: "start_date",  header: "Start" },
    { key: "total_interest", header: "Accrued",  render: (r: LoanDetail) => <span className="text-orange-500">{fmt(r.total_interest, 0)}</span>, align: "right" as const },
    { key: "total_paid",     header: "Paid",     render: (r: LoanDetail) => <span className="text-green-600">{fmt(r.total_paid, 0)}</span>,     align: "right" as const },
  ]

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard label="Total Facilities" value={fmtNum(stats?.total_loans ?? 0)}
          sub="Active loans"
          icon={<Layers size={14} />} color="blue" />
        <KPICard label="Total Principal"  value={fmt(stats?.total_principal ?? 0, 0)}
          sub={stats?.total_loans ? "Avg " + fmt((stats.total_principal/stats.total_loans), 0) : "—"}
          icon={<DollarSign size={14} />} color="green" />
        <KPICard label="Total Interest"   value={fmt(stats?.total_interest ?? 0, 0)}
          sub={stats?.total_principal ? ((stats.total_interest/stats.total_principal)*100).toFixed(1) + "% of portfolio" : "—"}
          icon={<TrendingUp size={14} />} color="amber" />
        <KPICard label="Total Paid"       value={fmt(stats?.total_paid ?? 0, 0)}
          sub={stats ? "Avg rate " + fmtPct(stats.avg_rate) : "—"}
          icon={<BarChart2 size={14} />} color="rose" />
      </div>

      {/* Master ledger */}
      <Card
        title="Master Ledger"
        subtitle={`Viewing ${filtered.length} of ${loans.length} active loan records`}
        actions={
          <div className="flex items-center gap-2">
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Filter by ID or Name…"
              className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 w-52"
            />
            <a href={loansApi.exportExcel()} download>
              <Button variant="secondary" size="sm"><Download size={13} /> Excel</Button>
            </a>
            <Button variant="ghost" size="sm" onClick={load}>
              <RefreshCw size={13} />
            </Button>
          </div>
        }
      >
        <Table columns={tableCols} data={filtered} loading={loading} emptyMessage="No loans in portfolio" />
      </Card>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Balance Trend" subtitle="All facilities">
          <BalanceChart data={schedules} multiLoan />
        </Card>
        <Card title="Interest vs Principal" subtitle="By loan">
          <PrincipalInterestChart loans={loans} />
        </Card>
      </div>

      {/* Cashflow chart */}
      <Card title="Aggregated Monthly Cashflow" subtitle="Portfolio-wide principal + interest">
        <CashflowChart data={schedules} />
      </Card>
    </div>
  )
}
