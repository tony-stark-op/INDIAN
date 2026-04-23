"""
Trade CRUD endpoints.
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import Optional
from datetime import date

from database import get_db
from models import Trade
from schemas import TradeCreate, TradeUpdate, TradeResponse
from services.calculations import compute_trade_fields

router = APIRouter(prefix="/api/trades", tags=["trades"])


@router.get("", response_model=list[TradeResponse])
def list_trades(
    start_date: Optional[date] = Query(None),
    end_date: Optional[date] = Query(None),
    index_name: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    """List all trades with optional filters."""
    query = db.query(Trade)

    if start_date:
        query = query.filter(Trade.date >= start_date)
    if end_date:
        query = query.filter(Trade.date <= end_date)
    if index_name:
        query = query.filter(Trade.index_name == index_name)

    trades = query.order_by(Trade.date.desc(), Trade.id.desc()).all()

    results = []
    for trade in trades:
        computed = compute_trade_fields(trade)
        results.append(TradeResponse(
            id=trade.id,
            date=trade.date,
            index_name=trade.index_name,
            position=trade.position,
            quantity=trade.quantity,
            buy_price=trade.buy_price,
            sell_price=trade.sell_price,
            net_pnl=trade.net_pnl,
            notes=trade.notes,
            outcome=computed["outcome"],
            profit_loss=computed["profit_loss"],
        ))

    return results


@router.post("", response_model=TradeResponse, status_code=201)
def create_trade(trade_data: TradeCreate, db: Session = Depends(get_db)):
    """Create a new trade entry."""
    trade = Trade(**trade_data.model_dump())
    db.add(trade)
    db.commit()
    db.refresh(trade)

    computed = compute_trade_fields(trade)
    return TradeResponse(
        id=trade.id,
        date=trade.date,
        index_name=trade.index_name,
        position=trade.position,
        quantity=trade.quantity,
        buy_price=trade.buy_price,
        sell_price=trade.sell_price,
        net_pnl=trade.net_pnl,
        notes=trade.notes,
        outcome=computed["outcome"],
        profit_loss=computed["profit_loss"],
    )


@router.put("/{trade_id}", response_model=TradeResponse)
def update_trade(trade_id: int, trade_data: TradeUpdate, db: Session = Depends(get_db)):
    """Update an existing trade."""
    trade = db.query(Trade).filter(Trade.id == trade_id).first()
    if not trade:
        raise HTTPException(status_code=404, detail="Trade not found")

    update_data = trade_data.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(trade, key, value)

    db.commit()
    db.refresh(trade)

    computed = compute_trade_fields(trade)
    return TradeResponse(
        id=trade.id,
        date=trade.date,
        index_name=trade.index_name,
        position=trade.position,
        quantity=trade.quantity,
        buy_price=trade.buy_price,
        sell_price=trade.sell_price,
        net_pnl=trade.net_pnl,
        notes=trade.notes,
        outcome=computed["outcome"],
        profit_loss=computed["profit_loss"],
    )


@router.delete("/{trade_id}", status_code=204)
def delete_trade(trade_id: int, db: Session = Depends(get_db)):
    """Delete a trade."""
    trade = db.query(Trade).filter(Trade.id == trade_id).first()
    if not trade:
        raise HTTPException(status_code=404, detail="Trade not found")

    db.delete(trade)
    db.commit()
    return None
