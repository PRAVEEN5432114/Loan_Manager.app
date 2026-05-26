
"use client"
import { useState, useEffect } from "react"
import { loansApi, LoanCreate, PreviewResponse } from "@/services/api"
import { Card } from "@/components/ui/Card"
import { Input } from "@/components/ui/Input"
import { Button } from "@/components/ui/Button"
import { Table } from "@/components/ui/Table"
import { fmt, fmtPct } from "@/lib/utils"
import { Save, RefreshCw, Download, Upload, AlertCircle, CheckCircle2 } from "lucide-react"

const DEFAULT: LoanCreate = {
  loan_id: "", loan_name: "", principal: 100000, rate: 6.5,
  term_years: 30, balloon_years: 0, start_date: new Date().toISOString().slice(0, 10),
}

export default function DataEntryPage() {
  const [form, setForm]         = useState<LoanCreate>(DEFAULT)
  const [preview, setPreview]   = useState<PreviewResponse | null>(null)
  const [errors, setErrors]     = useState<Partial<Record<keyof LoanCreate, string>>>({})
  const [saving, setSaving]     = useState(false)
  const [previewing, setPreviewing] = useState(false)
  const [toast, setToast]       = useState<{ type: "success"|"error"; msg: string } | null>(null)
  const [existingIds, setExistingIds] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    loansApi.list().then(r => setExistingIds(r.data.map(l => l.loan_id)))
  }, [])

  function set(k: keyof LoanCreate, v: string | number) {
    setForm(f => ({ ...f, [k]: v }))
    setErrors(e => ({ ...e, [k]: undefined }))
  }

  function validate(): boolean {
    const e: Partial<Record<keyof LoanCreate, string>> = {}
    if (!form.loan_id.trim())         e.loan_id = "Required"
    if (existingIds.includes(form.loan_id.trim())) e.loan_id = "ID already exists"
    if (!form.loan_name.trim())       e.loan_name = "Required"
    if (form.principal <= 0)          e.principal = "Must be > 0"
    if (form.rate < 0 || form.rate > 100) e.rate = "0–100%"
    if (form.term_years <= 0)         e.term_years = "Must be > 0"
    if (form.balloon_years > form.term_years) e.balloon_years = "Cannot exceed term"
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handlePreview() {
    if (!form.loan_id || form.principal <= 0 || form.term_years <= 0) return
    setPreviewing(true)
    try {
      const r = await loansApi.preview(form)
      setPreview(r.data)
    } catch { /* ignore */ } finally { setPreviewing(false) }
  }

  useEffect(() => {
    const t = setTimeout(handlePreview, 500)
    return () => clearTimeout(t)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.principal, form.rate, form.term_years, form.balloon_years, form.start_date, form.loan_id])

  async function handleSave() {
    if (!validate()) return
    setSaving(true)
    try {
      await loansApi.create(form)
      showToast("success", `Loan ${form.loan_id} saved successfully!`)
      setForm(DEFAULT)
      setPreview(null)
      setExistingIds(ids => [...ids, form.loan_id])
    } catch (e: unknown) {
      const msg = (e as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Save failed"
      showToast("error", msg)
    } finally { setSaving(false) }
  }

  async function handleReset() {
    if (!confirm("Reset entire database? This cannot be undone.")) return
    await loansApi.reset()
    setExistingIds([])
    showToast("success", "Database reset complete.")
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return
    setUploading(true)
    try {
      const r = await loansApi.uploadExcel(file)
      showToast("success", `Imported ${r.data.imported} loans`)
      const ids = await loansApi.list()
      setExistingIds(ids.data.map(l => l.loan_id))
    } catch { showToast("error", "Upload failed") } finally { setUploading(false) }
  }

  function showToast(type: "success"|"error", msg: string) {
    setToast({ type, msg })
    setTimeout(() => setToast(null), 3500)
  }

  const isDup   = existingIds.includes(form.loan_id.trim()) && !!form.loan_id
  const isBadBal = form.balloon_years > form.term_years && form.balloon_years > 0

  const previewCols = [
    { key: "month_index", header: "Period", render: (r: {month_index:number}) => String(r.month_index).padStart(2,"0") },
    { key: "principal_paid", header: "Principal", render: (r: {principal_paid:number}) => fmt(r.principal_paid), align: "right" as const },
    { key: "interest_paid",  header: "Interest",  render: (r: {interest_paid:number})  => fmt(r.interest_paid),  align: "right" as const },
    { key: "closing_bal",    header: "Balance",   render: (r: {closing_bal:number})    => fmt(r.closing_bal),    align: "right" as const },
  ]

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Toast */}
      {toast && (
        <div className={["fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg text-sm font-medium border",
          toast.type === "success" ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-700 border-red-200"
        ].join(" ")}>
          {toast.type === "success" ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
          {toast.msg}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEFT: Form */}
        <div className="space-y-4">
          <Card title="Loan Details" subtitle="Configure facility parameters">
            <div className="grid grid-cols-2 gap-4">
              <Input label="Loan ID" placeholder="e.g. LA-2024-001"
                value={form.loan_id} onChange={e => set("loan_id", e.target.value)}
                error={errors.loan_id} />
              <Input label="Loan Name" placeholder="e.g. Harbor Ridge"
                value={form.loan_name} onChange={e => set("loan_name", e.target.value)}
                error={errors.loan_name} />
              <Input label="Principal ($)" type="number" min={0} step={10000}
                value={form.principal} onChange={e => set("principal", +e.target.value)}
                error={errors.principal} />
              <Input label="Annual Rate (%)" type="number" min={0} max={100} step={0.001}
                value={form.rate} onChange={e => set("rate", +e.target.value)}
                error={errors.rate} />
              <Input label="Term (Years)" type="number" min={0.1} step={1}
                value={form.term_years} onChange={e => set("term_years", +e.target.value)}
                error={errors.term_years} />
              <Input label="Balloon (Years)" type="number" min={0} step={1}
                value={form.balloon_years} onChange={e => set("balloon_years", +e.target.value)}
                error={errors.balloon_years} />
              <div className="col-span-2">
                <Input label="Start Date" type="date"
                  value={form.start_date} onChange={e => set("start_date", e.target.value)} />
              </div>
            </div>

            {/* Validation banners */}
            {isDup && (
              <div className="mt-3 flex items-center gap-2 text-amber-600 text-xs bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                <AlertCircle size={14} /> Loan ID already exists in portfolio
              </div>
            )}
            {isBadBal && (
              <div className="mt-3 flex items-center gap-2 text-red-600 text-xs bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                <AlertCircle size={14} /> Balloon period cannot exceed amortization term
              </div>
            )}

            <div className="mt-5 flex items-center gap-3">
              <Button onClick={handleSave} loading={saving} disabled={isDup || isBadBal}>
                <Save size={14} /> Save Loan
              </Button>
              <Button variant="danger" onClick={handleReset}>
                <RefreshCw size={14} /> Reset DB
              </Button>
            </div>
          </Card>

          {/* Batch import/export */}
          <Card title="Batch Operations" subtitle="Import or export portfolio data">
            <div className="grid grid-cols-2 gap-3">
              <a href={loansApi.exportExcel()} download>
                <Button variant="secondary" className="w-full">
                  <Download size={14} /> Export Excel
                </Button>
              </a>
              <label className="cursor-pointer">
                <Button variant="secondary" className="w-full" loading={uploading} as="span">
                  <Upload size={14} /> Import Excel
                </Button>
                <input type="file" accept=".xlsx" className="hidden" onChange={handleUpload} />
              </label>
            </div>
            <p className="mt-3 text-xs text-slate-400">
              Required columns: loan_id, loan_name, principal, rate, term_years, start_date
            </p>
          </Card>
        </div>

        {/* RIGHT: Preview */}
        <div className="space-y-4">
          <Card title="Schedule Preview" subtitle="Projection: first 8 months">
            <Table
              columns={previewCols}
              data={preview?.schedule ?? []}
              loading={previewing}
              emptyMessage="Enter loan parameters to generate preview"
            />
          </Card>

          {preview && (
            <Card title="Projection Summary">
              <div className="space-y-3">
                {[
                  { label: "Term",             value: preview.term_months + " months" },
                  { label: "Est. Total Paid",  value: fmt(preview.total_paid) },
                  { label: "Est. Total Interest", value: fmt(preview.total_interest), highlight: true },
                  { label: "Interest/Principal",  value: ((preview.total_interest / form.principal) * 100).toFixed(1) + "%" },
                ].map(({ label, value, highlight }) => (
                  <div key={label} className="flex justify-between items-center py-2.5 border-b border-slate-50 last:border-0">
                    <span className="text-sm text-slate-500">{label}</span>
                    <span className={["text-sm font-semibold font-mono", highlight ? "text-orange-500" : "text-slate-800"].join(" ")}>
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
