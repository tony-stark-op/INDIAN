"""
Pydantic schemas for request/response validation.
"""

from pydantic import BaseModel, Field
from datetime import date
from typing import Optional, List


# ─── Trade Schemas ───

class TradeCreate(BaseModel):
    date: date
    index_name: str = Field(..., pattern="^(NIFTY50|BANKNIFTY|SENSEX)$")
    position: str = Field(..., min_length=1, max_length=200)
    quantity: int = Field(..., gt=0)
    buy_price: float = Field(..., ge=0)
    sell_price: float = Field(..., ge=0)
    net_pnl: float
    notes: Optional[str] = ""


class TradeUpdate(BaseModel):
    date: Optional[date] = None
    index_name: Optional[str] = Field(None, pattern="^(NIFTY50|BANKNIFTY|SENSEX)$")
    position: Optional[str] = None
    quantity: Optional[int] = Field(None, gt=0)
    buy_price: Optional[float] = Field(None, ge=0)
    sell_price: Optional[float] = Field(None, ge=0)
    net_pnl: Optional[float] = None
    notes: Optional[str] = None


class TradeResponse(BaseModel):
    id: int
    date: date
    index_name: str
    position: str
    quantity: int
    buy_price: float
    sell_price: float
    net_pnl: float
    notes: Optional[str]
    # Computed fields for display
    outcome: float  # sell_price - buy_price
    profit_loss: str  # "Profit" or "Loss"

    model_config = {"from_attributes": True}


# ─── Daily Summary Schemas ───

class DailySummaryResponse(BaseModel):
    date: date
    daily_net_pnl: float
    starting_equity: float
    daily_return_pct: float
    cumulative_roi_pct: float


# ─── Monthly Summary Schemas ───

class MonthlySummaryResponse(BaseModel):
    month: str  # "YYYY-MM"
    total_net_profit: float
    amount_withdrawn: float
    monthly_roi: float
    net_roi: float


# ─── Equity Tracker Schemas ───

class EquityEntryCreate(BaseModel):
    date: date
    money_top_up: float = 0.0
    withdrawn: float = 0.0


class EquityTrackerResponse(BaseModel):
    date: date
    money_top_up: float
    withdrawn: float
    net_equity: float
    all_time_equity: float
    drawdown_pct: float


# ─── Metrics Schemas ───

class MetricsResponse(BaseModel):
    total_trades: int
    total_pnl: float
    win_rate: float
    avg_profit: float
    avg_loss: float
    risk_reward_ratio: float
    profitable_trades: int
    losing_trades: int


# ─── Settings Schemas ───

class SettingsSchema(BaseModel):
    initial_capital: float = Field(..., gt=0)

    model_config = {"from_attributes": True}
