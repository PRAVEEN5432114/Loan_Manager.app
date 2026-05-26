"""
FastAPI router — /api/loans
"""

from fastapi import APIRouter, HTTPException, UploadFile, File
from fastapi.responses import StreamingResponse
from models.schemas import LoanCreate
from services import loan_service
import pandas as pd
import io

router = APIRouter(prefix="/api/loans", tags=["loans"])


@router.post("/preview")
async def preview_loan(data: LoanCreate):
    """Calculate schedule without saving. Returns first 8 rows + summary."""
    rows, total_paid, total_interest = await loan_service.preview_loan(data)
    return {
        "schedule": rows[:8],
        "total_paid": total_paid,
        "total_interest": total_interest,
        "term_months": int(data.term_years * 12),
    }


@router.post("/")
async def create_loan(data: LoanCreate):
    """Validate and persist a new loan + full schedule."""
    existing = await loan_service.get_loan_by_id(data.loan_id)
    if existing:
        raise HTTPException(status_code=409, detail=f"Loan ID '{data.loan_id}' already exists.")
    if data.balloon_years > data.term_years:
        raise HTTPException(status_code=422, detail="Balloon period cannot exceed term.")
    result = await loan_service.save_loan(data)
    return result


@router.get("/")
async def list_loans():
    return await loan_service.get_all_loans()


@router.get("/stats")
async def portfolio_stats():
    return await loan_service.get_portfolio_stats()


@router.get("/schedules/all")
async def all_schedules():
    return await loan_service.get_all_schedules()


@router.get("/{loan_id}")
async def get_loan(loan_id: str):
    loan = await loan_service.get_loan_by_id(loan_id)
    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found.")
    return loan


@router.get("/{loan_id}/schedule")
async def get_schedule(loan_id: str):
    rows = await loan_service.get_schedule_by_loan(loan_id)
    if not rows:
        raise HTTPException(status_code=404, detail="Schedule not found.")
    return rows


@router.get("/{loan_id}/schedule/download")
async def download_schedule(loan_id: str):
    rows = await loan_service.get_schedule_by_loan(loan_id)
    if not rows:
        raise HTTPException(status_code=404, detail="Schedule not found.")
    df = pd.DataFrame(rows)
    buf = io.BytesIO()
    df.to_csv(buf, index=False)
    buf.seek(0)
    return StreamingResponse(
        buf,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={loan_id}_schedule.csv"}
    )


@router.delete("/{loan_id}")
async def delete_loan(loan_id: str):
    loan = await loan_service.get_loan_by_id(loan_id)
    if not loan:
        raise HTTPException(status_code=404, detail="Loan not found.")
    return await loan_service.delete_loan(loan_id)


@router.delete("/")
async def reset_db():
    return await loan_service.reset_all()


@router.post("/upload/excel")
async def upload_excel(file: UploadFile = File(...)):
    """Batch import loans from Excel file."""
    contents = await file.read()
    buf = io.BytesIO(contents)
    try:
        df = pd.read_excel(buf)
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Invalid file: {e}")

    required = ["loan_id", "loan_name", "principal", "rate", "term_years", "start_date"]
    missing = set(required) - set(df.columns)
    if missing:
        raise HTTPException(status_code=422, detail=f"Missing columns: {missing}")

    await loan_service.reset_all()
    results = []
    for _, row in df.iterrows():
        data = LoanCreate(
            loan_id=str(row["loan_id"]),
            loan_name=str(row["loan_name"]),
            principal=float(row["principal"]),
            rate=float(row["rate"]),
            term_years=float(row["term_years"]),
            balloon_years=float(row.get("balloon_years", 0.0)),
            start_date=pd.to_datetime(row["start_date"]).strftime("%Y-%m-%d"),
        )
        r = await loan_service.save_loan(data)
        results.append(r)
    return {"imported": len(results), "loans": results}


@router.get("/export/excel")
async def export_excel():
    loans = await loan_service.get_all_loans()
    if not loans:
        raise HTTPException(status_code=404, detail="No loans to export.")
    df = pd.DataFrame(loans)
    buf = io.BytesIO()
    with pd.ExcelWriter(buf, engine="xlsxwriter") as writer:
        df.to_excel(writer, index=False, sheet_name="Loans")
    buf.seek(0)
    return StreamingResponse(
        buf,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": "attachment; filename=portfolio.xlsx"}
    )
