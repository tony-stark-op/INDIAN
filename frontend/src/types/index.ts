// TypeScript interfaces matching backend schemas

export interface Trade {
  id: number;
  date: string;
  index_name: "NIFTY50" | "BANKNIFTY" | "SENSEX";
  position: string;
  quantity: number;
  buy_price: number;
  sell_price: number;
  net_pnl: number;
  notes: string;
  // Computed
  outcome: number;
  profit_loss: "Profit" | "Loss";
}

export interface TradeCreate {
  date: string;
  index_name: "NIFTY50" | "BANKNIFTY" | "SENSEX";
  position: string;
  quantity: number;
  buy_price: number;
  sell_price: number;
  net_pnl: number;
  notes?: string;
}

export interface TradeUpdate {
  date?: string;
  index_name?: "NIFTY50" | "BANKNIFTY" | "SENSEX";
  position?: string;
  quantity?: number;
  buy_price?: number;
  sell_price?: number;
  net_pnl?: number;
  notes?: string;
}

export interface DailySummary {
  date: string;
  daily_net_pnl: number;
  starting_equity: number;
  daily_return_pct: number;
  cumulative_roi_pct: number;
}

export interface MonthlySummary {
  month: string;
  total_net_profit: number;
  amount_withdrawn: number;
  monthly_roi: number;
  net_roi: number;
}

export interface EquityEntry {
  date: string;
  money_top_up: number;
  withdrawn: number;
  net_equity: number;
  all_time_equity: number;
  drawdown_pct: number;
}

export interface EquityEntryCreate {
  date: string;
  money_top_up: number;
  withdrawn: number;
}

export interface Metrics {
  total_trades: number;
  total_pnl: number;
  win_rate: number;
  avg_profit: number;
  avg_loss: number;
  risk_reward_ratio: number;
  profitable_trades: number;
  losing_trades: number;
}

export interface Settings {
  initial_capital: number;
}

export type IndexName = "NIFTY50" | "BANKNIFTY" | "SENSEX";
