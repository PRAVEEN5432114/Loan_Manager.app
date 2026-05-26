"""
Database connection and table initialization using asyncpg + PostgreSQL.
"""

import asyncpg
import os
from typing import Optional

_pool: Optional[asyncpg.Pool] = None

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://postgres:password@localhost:5432/loandb"
)


async def get_pool() -> asyncpg.Pool:
    global _pool
    if _pool is None:
        _pool = await asyncpg.create_pool(DATABASE_URL, min_size=2, max_size=10)
    return _pool


async def init_db():
    pool = await get_pool()
    async with pool.acquire() as conn:
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS loan_details (
                loan_id        TEXT PRIMARY KEY,
                loan_name      TEXT NOT NULL,
                principal      DOUBLE PRECISION NOT NULL,
                rate           DOUBLE PRECISION NOT NULL,
                term_months    INTEGER NOT NULL,
                balloon_years  DOUBLE PRECISION DEFAULT 0,
                start_date     TEXT NOT NULL,
                total_interest DOUBLE PRECISION NOT NULL,
                total_paid     DOUBLE PRECISION NOT NULL,
                created_at     TIMESTAMPTZ DEFAULT NOW()
            )
        """)
        await conn.execute("""
            CREATE TABLE IF NOT EXISTS loan_schedule (
                id                   SERIAL PRIMARY KEY,
                loan_id              TEXT REFERENCES loan_details(loan_id) ON DELETE CASCADE,
                month_index          INTEGER NOT NULL,
                date                 TEXT NOT NULL,
                opening_bal          DOUBLE PRECISION NOT NULL,
                payment              DOUBLE PRECISION NOT NULL,
                principal_paid       DOUBLE PRECISION NOT NULL,
                interest_paid        DOUBLE PRECISION NOT NULL,
                closing_bal          DOUBLE PRECISION NOT NULL,
                override_closing_bal DOUBLE PRECISION DEFAULT 0
            )
        """)
        await conn.execute("""
            CREATE INDEX IF NOT EXISTS idx_schedule_loan_id ON loan_schedule(loan_id)
        """)
