"""
Loan business-logic service layer.
Wraps engine.py and handles DB persistence.
"""

import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import pandas as pd
from engine import calculate_amortization_schedule
from services.db import get_pool
from models.schemas import LoanCreate


async def preview_loan(data: LoanCreate):
    """Run calculation without persisting. Returns schedule + totals."""
    df, total_paid, total_interest = calculate_amortization_schedule(
        data.loan_id, data.principal, data.rate,
        data.term_years, data.start_date, data.balloon_years
    )
    return df.to_dict(orient="records"), total_paid, total_interest


async def save_loan(data: LoanCreate):
    """Calculate schedule and persist to PostgreSQL."""
    df, total_paid, total_interest = calculate_amortization_schedule(
        data.loan_id, data.principal, data.rate,
        data.term_years, data.start_date, data.balloon_years
    )

    pool = await get_pool()
    async with pool.acquire() as conn:
        async with conn.transaction():
            await conn.execute("""
                INSERT INTO loan_details
                    (loan_id, loan_name, principal, rate, term_months,
                     balloon_years, start_date, total_interest, total_paid)
                VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
            """,
                data.loan_id, data.loan_name, data.principal, data.rate,
                int(data.term_years * 12), data.balloon_years, data.start_date,
                total_interest, total_paid
            )

            rows = df.to_dict(orient="records")
            await conn.executemany("""
                INSERT INTO loan_schedule
                    (loan_id, month_index, date, opening_bal, payment,
                     principal_paid, interest_paid, closing_bal, override_closing_bal)
                VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
            """, [
                (
                    r["loan_id"], r["month_index"], r["date"],
                    r["opening_bal"], r["payment"], r["principal_paid"],
                    r["interest_paid"], r["closing_bal"], r["override_closing_bal"]
                ) for r in rows
            ])

    return {"loan_id": data.loan_id, "total_paid": total_paid, "total_interest": total_interest}


async def get_all_loans():
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch(
            "SELECT * FROM loan_details ORDER BY created_at DESC"
        )
    return [dict(r) for r in rows]


async def get_loan_by_id(loan_id: str):
    pool = await get_pool()
    async with pool.acquire() as conn:
        row = await conn.fetchrow(
            "SELECT * FROM loan_details WHERE loan_id = $1", loan_id
        )
    return dict(row) if row else None


async def get_schedule_by_loan(loan_id: str):
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch(
            "SELECT * FROM loan_schedule WHERE loan_id = $1 ORDER BY month_index",
            loan_id
        )
    return [dict(r) for r in rows]


async def get_all_schedules():
    pool = await get_pool()
    async with pool.acquire() as conn:
        rows = await conn.fetch(
            "SELECT * FROM loan_schedule ORDER BY loan_id, month_index"
        )
    return [dict(r) for r in rows]


async def delete_loan(loan_id: str):
    pool = await get_pool()
    async with pool.acquire() as conn:
        await conn.execute(
            "DELETE FROM loan_details WHERE loan_id = $1", loan_id
        )
    return {"deleted": loan_id}


async def reset_all():
    pool = await get_pool()
    async with pool.acquire() as conn:
        await conn.execute("DELETE FROM loan_schedule")
        await conn.execute("DELETE FROM loan_details")
    return {"reset": True}


async def get_portfolio_stats():
    pool = await get_pool()
    async with pool.acquire() as conn:
        row = await conn.fetchrow("""
            SELECT
                COUNT(*)::int         AS total_loans,
                COALESCE(SUM(principal), 0)      AS total_principal,
                COALESCE(SUM(total_interest), 0) AS total_interest,
                COALESCE(SUM(total_paid), 0)     AS total_paid,
                COALESCE(AVG(rate), 0)           AS avg_rate
            FROM loan_details
        """)
    return dict(row)
