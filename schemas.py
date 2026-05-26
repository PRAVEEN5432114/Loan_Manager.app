"""Pydantic schemas for request/response validation."""

from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import date


class LoanCreate(BaseModel):
    loan_id: str = Field(..., min_length=1)
    loan_name: str
    principal: float = Field(..., gt=0)
    rate: float = Field(..., ge=0, le=100)
    term_years: float = Field(..., gt=0)
    balloon_years: float = Field(0.0, ge=0)
    start_date: str  # "YYYY-MM-DD"


class ScheduleRow(BaseModel):
    loan_id: str
    month_index: int
    date: str
    opening_bal: float
    payment: float
    principal_paid: float
    interest_paid: float
    closing_bal: float
    override_closing_bal: float


class LoanDetail(BaseModel):
    loan_id: str
    loan_name: str
    principal: float
    rate: float
    term_months: int
    balloon_years: float
    start_date: str
    total_interest: float
    total_paid: float


class LoanPreviewResponse(BaseModel):
    schedule: List[ScheduleRow]
    total_paid: float
    total_interest: float


class PortfolioStats(BaseModel):
    total_loans: int
    total_principal: float
    total_interest: float
    total_paid: float
    avg_rate: float
