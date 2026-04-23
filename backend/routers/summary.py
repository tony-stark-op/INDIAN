"""
Daily Summary, Monthly Summary, and Metrics endpoints.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from database import get_db
from models import Trade, EquityEntry, Settings
from schemas import DailySummaryResponse, MonthlySummaryResponse, MetricsResponse
from services.calculations import (
    compute_daily_summary,
    compute_monthly_summary,
    compute_equity_tracker,
    compute_metrics,
)

router = APIRouter(prefix="/api", tags=["summaries"])


def _get_initial_capital(db: Session) -> float:
    settings = db.query(Settings).first()
    return settings.initial_capital if settings else 100000.0


@router.get("/daily-summary", response_model=list[DailySummaryResponse])
def get_daily_summary(db: Session = Depends(get_db)):
    """Get computed daily summary with P&L, returns, and ROI."""
    trades = db.query(Trade).order_by(Trade.date).all()
    equity_entries = db.query(EquityEntry).order_by(EquityEntry.date).all()
    initial_capital = _get_initial_capital(db)

    # First compute equity tracker to get equity data per date
    _, equity_data = compute_equity_tracker(trades, equity_entries, initial_capital)

    return compute_daily_summary(trades, equity_data, initial_capital)


@router.get("/monthly-summary", response_model=list[MonthlySummaryResponse])
def get_monthly_summary(db: Session = Depends(get_db)):
    """Get computed monthly summary with ROI."""
    trades = db.query(Trade).order_by(Trade.date).all()
    equity_entries = db.query(EquityEntry).order_by(EquityEntry.date).all()
    initial_capital = _get_initial_capital(db)

    return compute_monthly_summary(trades, equity_entries, initial_capital)


@router.get("/metrics", response_model=MetricsResponse)
def get_metrics(db: Session = Depends(get_db)):
    """Get overall trading metrics: win rate, avg profit/loss, risk-reward."""
    trades = db.query(Trade).all()
    return compute_metrics(trades)
