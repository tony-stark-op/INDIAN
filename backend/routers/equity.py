"""
Equity Tracker endpoints.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date

from database import get_db
from models import Trade, EquityEntry, Settings
from schemas import EquityEntryCreate, EquityTrackerResponse

from services.calculations import compute_equity_tracker

router = APIRouter(prefix="/api/equity", tags=["equity"])


def _get_initial_capital(db: Session) -> float:
    settings = db.query(Settings).first()
    return settings.initial_capital if settings else 100000.0


@router.get("", response_model=list[EquityTrackerResponse])
def get_equity_tracker(db: Session = Depends(get_db)):
    """Get full equity tracker with computed net equity, all-time equity, and drawdown."""
    trades = db.query(Trade).order_by(Trade.date).all()
    equity_entries = db.query(EquityEntry).order_by(EquityEntry.date).all()
    initial_capital = _get_initial_capital(db)

    results, _ = compute_equity_tracker(trades, equity_entries, initial_capital)
    return results


@router.post("", response_model=dict, status_code=201)
def add_equity_entry(entry_data: EquityEntryCreate, db: Session = Depends(get_db)):
    """Add or update an equity entry (top-up/withdrawal) for a date."""
    # Check if entry already exists for this date
    existing = db.query(EquityEntry).filter(EquityEntry.date == entry_data.date).first()

    if existing:
        existing.money_top_up = entry_data.money_top_up
        existing.withdrawn = entry_data.withdrawn
        db.commit()
        return {"message": "Equity entry updated", "id": existing.id}
    else:
        entry = EquityEntry(**entry_data.model_dump())
        db.add(entry)
        db.commit()
        db.refresh(entry)
        return {"message": "Equity entry created", "id": entry.id}
