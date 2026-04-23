"""
Centralized calculation/formula logic for the Trading Journal.
Mirrors the Google Sheets formulas but computed server-side.
"""

from datetime import date
from typing import List, Dict, Optional
from collections import defaultdict


def compute_trade_fields(trade) -> dict:
    """
    Compute display fields for a trade.
    - outcome: sell_price - buy_price (per unit)
    - profit_loss: "Profit" or "Loss" based on net_pnl
    """
    outcome = trade.sell_price - trade.buy_price
    profit_loss = "Profit" if trade.net_pnl > 0 else "Loss"
    return {
        "outcome": round(outcome, 2),
        "profit_loss": profit_loss,
    }


def compute_daily_summary(
    trades: list,
    equity_data: Dict[date, dict],
    initial_capital: float,
) -> List[dict]:
    """
    Compute daily summaries.
    
    For each unique trade date:
    - daily_net_pnl = SUM of net_pnl for that date
    - starting_equity = previous day's net equity (from equity tracker)
    - daily_return_pct = daily_net_pnl / starting_equity
    - cumulative_roi_pct = (current_net_equity / initial_capital) - 1
    """
    # Group trades by date
    daily_pnl = defaultdict(float)
    for trade in trades:
        daily_pnl[trade.date] += trade.net_pnl

    sorted_dates = sorted(daily_pnl.keys())
    results = []
    
    for d in sorted_dates:
        pnl = daily_pnl[d]
        
        # Starting equity: previous day's net equity or initial capital
        starting_eq = initial_capital
        if d in equity_data and "net_equity" in equity_data[d]:
            # Use the equity at start of day (before today's P&L)
            starting_eq = equity_data[d].get("starting_equity", initial_capital)

        daily_return = (pnl / starting_eq * 100) if starting_eq != 0 else 0.0

        # Cumulative ROI based on current net equity
        current_equity = equity_data.get(d, {}).get("net_equity", initial_capital + pnl)
        cumulative_roi = ((current_equity / initial_capital) - 1) * 100 if initial_capital != 0 else 0.0

        results.append({
            "date": d,
            "daily_net_pnl": round(pnl, 2),
            "starting_equity": round(starting_eq, 2),
            "daily_return_pct": round(daily_return, 2),
            "cumulative_roi_pct": round(cumulative_roi, 2),
        })

    return results


def compute_monthly_summary(
    trades: list,
    equity_entries: list,
    initial_capital: float,
) -> List[dict]:
    """
    Compute monthly summaries.
    
    For each month (YYYY-MM):
    - total_net_profit = SUM of net_pnl for that month
    - amount_withdrawn = SUM of withdrawals for that month
    - monthly_roi = monthly profit / starting equity of that month
    - net_roi = total profit / net equity
    """
    # Group trades by month
    monthly_pnl = defaultdict(float)
    for trade in trades:
        month_key = trade.date.strftime("%Y-%m")
        monthly_pnl[month_key] += trade.net_pnl

    # Group withdrawals by month
    monthly_withdrawn = defaultdict(float)
    for entry in equity_entries:
        month_key = entry.date.strftime("%Y-%m")
        monthly_withdrawn[month_key] += entry.withdrawn

    # Compute equity progression to get starting equity per month
    sorted_months = sorted(set(list(monthly_pnl.keys()) + list(monthly_withdrawn.keys())))
    
    results = []
    running_equity = initial_capital
    cumulative_profit = 0.0

    for month in sorted_months:
        profit = monthly_pnl.get(month, 0.0)
        withdrawn = monthly_withdrawn.get(month, 0.0)

        # Monthly ROI = profit / starting equity of that month
        monthly_roi = (profit / running_equity * 100) if running_equity != 0 else 0.0

        cumulative_profit += profit
        # Net ROI = cumulative profit / initial capital
        net_roi = (cumulative_profit / initial_capital * 100) if initial_capital != 0 else 0.0

        results.append({
            "month": month,
            "total_net_profit": round(profit, 2),
            "amount_withdrawn": round(withdrawn, 2),
            "monthly_roi": round(monthly_roi, 2),
            "net_roi": round(net_roi, 2),
        })

        # Update running equity for next month
        running_equity += profit - withdrawn

    return results


def compute_equity_tracker(
    trades: list,
    equity_entries: list,
    initial_capital: float,
) -> List[dict]:
    """
    Compute equity tracker data.
    
    For each date:
    - net_equity = previous_net_equity + daily_pnl + top_up - withdrawn
    - all_time_equity = previous_all_time_equity + daily_pnl + top_up
    - drawdown_pct = (net_equity - peak_equity) / peak_equity
    
    Also returns a dict mapping date -> equity info for use in daily summary.
    """
    # Gather daily P&L from trades
    daily_pnl = defaultdict(float)
    for trade in trades:
        daily_pnl[trade.date] += trade.net_pnl

    # Gather top-ups and withdrawals
    equity_map = {}
    for entry in equity_entries:
        equity_map[entry.date] = {
            "money_top_up": entry.money_top_up,
            "withdrawn": entry.withdrawn,
        }

    # Collect all unique dates
    all_dates = sorted(set(list(daily_pnl.keys()) + list(equity_map.keys())))

    results = []
    net_equity = initial_capital
    all_time_equity = initial_capital
    peak_equity = initial_capital
    equity_by_date = {}

    for d in all_dates:
        pnl = daily_pnl.get(d, 0.0)
        top_up = equity_map.get(d, {}).get("money_top_up", 0.0)
        withdrawn = equity_map.get(d, {}).get("withdrawn", 0.0)

        starting_equity = net_equity  # Equity at start of day

        net_equity = net_equity + pnl + top_up - withdrawn
        all_time_equity = all_time_equity + pnl + top_up

        if net_equity > peak_equity:
            peak_equity = net_equity

        drawdown_pct = ((net_equity - peak_equity) / peak_equity * 100) if peak_equity != 0 else 0.0

        results.append({
            "date": d,
            "money_top_up": round(top_up, 2),
            "withdrawn": round(withdrawn, 2),
            "net_equity": round(net_equity, 2),
            "all_time_equity": round(all_time_equity, 2),
            "drawdown_pct": round(drawdown_pct, 2),
        })

        equity_by_date[d] = {
            "starting_equity": round(starting_equity, 2),
            "net_equity": round(net_equity, 2),
        }

    return results, equity_by_date


def compute_metrics(trades: list) -> dict:
    """
    Compute overall trading metrics.
    
    - win_rate = profitable trades / total trades
    - avg_profit = average of positive net_pnl trades
    - avg_loss = average of negative net_pnl trades
    - risk_reward_ratio = |avg_profit / avg_loss|
    """
    if not trades:
        return {
            "total_trades": 0,
            "total_pnl": 0.0,
            "win_rate": 0.0,
            "avg_profit": 0.0,
            "avg_loss": 0.0,
            "risk_reward_ratio": 0.0,
            "profitable_trades": 0,
            "losing_trades": 0,
        }

    total_pnl = sum(t.net_pnl for t in trades)
    profits = [t.net_pnl for t in trades if t.net_pnl > 0]
    losses = [t.net_pnl for t in trades if t.net_pnl <= 0]

    total_trades = len(trades)
    profitable_trades = len(profits)
    losing_trades = len(losses)

    win_rate = (profitable_trades / total_trades * 100) if total_trades > 0 else 0.0
    avg_profit = (sum(profits) / len(profits)) if profits else 0.0
    avg_loss = (sum(losses) / len(losses)) if losses else 0.0
    risk_reward = abs(avg_profit / avg_loss) if avg_loss != 0 else 0.0

    return {
        "total_trades": total_trades,
        "total_pnl": round(total_pnl, 2),
        "win_rate": round(win_rate, 2),
        "avg_profit": round(avg_profit, 2),
        "avg_loss": round(avg_loss, 2),
        "risk_reward_ratio": round(risk_reward, 2),
        "profitable_trades": profitable_trades,
        "losing_trades": losing_trades,
    }
