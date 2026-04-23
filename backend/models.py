"""
SQLAlchemy models for the Trading Journal.
"""

from sqlalchemy import Column, Integer, String, Float, Date, Enum as SQLEnum
from database import Base
import enum


class IndexName(str, enum.Enum):
    NIFTY50 = "NIFTY50"
    BANKNIFTY = "BANKNIFTY"
    SENSEX = "SENSEX"


class Trade(Base):
    """
    Represents a single trade entry.
    Outcome and profit/loss label are computed server-side, not stored.
    Net P&L is entered directly by the user (already accounts for brokerage + taxes).
    """
    __tablename__ = "trades"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    date = Column(Date, nullable=False, index=True)
    index_name = Column(String, nullable=False)
    position = Column(String, nullable=False)  # e.g., "NIFTY 22000 CALL"
    quantity = Column(Integer, nullable=False)
    buy_price = Column(Float, nullable=False)
    sell_price = Column(Float, nullable=False)
    net_pnl = Column(Float, nullable=False)  # User-entered final P&L after all charges
    notes = Column(String, nullable=True, default="")


class EquityEntry(Base):
    """
    Tracks daily equity changes: money top-ups and withdrawals.
    Net equity and drawdown are computed server-side.
    """
    __tablename__ = "equity_entries"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    date = Column(Date, nullable=False, unique=True, index=True)
    money_top_up = Column(Float, nullable=False, default=0.0)
    withdrawn = Column(Float, nullable=False, default=0.0)


class Settings(Base):
    """
    Application settings. Only one row expected (id=1).
    """
    __tablename__ = "settings"

    id = Column(Integer, primary_key=True, default=1)
    initial_capital = Column(Float, nullable=False, default=100000.0)
