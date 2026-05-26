import axios from "axios"

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
export const api = axios.create({ baseURL: BASE })

export interface LoanCreate {
  loan_id: string; loan_name: string; principal: number
  rate: number; term_years: number; balloon_years: number; start_date: string
}
export interface LoanDetail {
  loan_id: string; loan_name: string; principal: number; rate: number
  term_months: number; balloon_years: number; start_date: string
  total_interest: number; total_paid: number; created_at?: string
}
export interface ScheduleRow {
  loan_id: string; month_index: number; date: string
  opening_bal: number; payment: number; principal_paid: number
  interest_paid: number; closing_bal: number; override_closing_bal: number
}
export interface PreviewResponse {
  schedule: ScheduleRow[]; total_paid: number
  total_interest: number; term_months: number
}
export interface PortfolioStats {
  total_loans: number; total_principal: number
  total_interest: number; total_paid: number; avg_rate: number
}

export const loansApi = {
  preview:      (d: LoanCreate) => api.post<PreviewResponse>("/api/loans/preview", d),
  create:       (d: LoanCreate) => api.post<LoanDetail>("/api/loans/", d),
  list:         ()              => api.get<LoanDetail[]>("/api/loans/"),
  stats:        ()              => api.get<PortfolioStats>("/api/loans/stats"),
  get:          (id: string)    => api.get<LoanDetail>("/api/loans/" + id),
  schedule:     (id: string)    => api.get<ScheduleRow[]>("/api/loans/" + id + "/schedule"),
  allSchedules: ()              => api.get<ScheduleRow[]>("/api/loans/schedules/all"),
  delete:       (id: string)    => api.delete("/api/loans/" + id),
  reset:        ()              => api.delete("/api/loans/"),
  exportExcel:  ()              => BASE + "/api/loans/export/excel",
  downloadSched:(id: string)    => BASE + "/api/loans/" + id + "/schedule/download",
  uploadExcel:  (file: File) => {
    const fd = new FormData(); fd.append("file", file)
    return api.post("/api/loans/upload/excel", fd)
  },
}
