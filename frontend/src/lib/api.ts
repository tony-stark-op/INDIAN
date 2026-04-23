// API client for the Trading Journal backend

const API_BASE = "http://localhost:8000/api";

async function fetchAPI<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    ...options,
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(`API Error: ${res.status} - ${error}`);
  }

  if (res.status === 204) return null as T;
  return res.json();
}

// ─── Trades ───

import type {
  Trade,
  TradeCreate,
  TradeUpdate,
  DailySummary,
  MonthlySummary,
  EquityEntry,
  EquityEntryCreate,
  Metrics,
  Settings,
} from "@/types";

export const tradesAPI = {
  list: (params?: {
    start_date?: string;
    end_date?: string;
    index_name?: string;
  }) => {
    const searchParams = new URLSearchParams();
    if (params?.start_date) searchParams.set("start_date", params.start_date);
    if (params?.end_date) searchParams.set("end_date", params.end_date);
    if (params?.index_name) searchParams.set("index_name", params.index_name);
    const qs = searchParams.toString();
    return fetchAPI<Trade[]>(`/trades${qs ? `?${qs}` : ""}`);
  },

  create: (data: TradeCreate) =>
    fetchAPI<Trade>("/trades", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: number, data: TradeUpdate) =>
    fetchAPI<Trade>(`/trades/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),

  delete: (id: number) =>
    fetchAPI<null>(`/trades/${id}`, { method: "DELETE" }),
};

// ─── Summaries ───

export const summaryAPI = {
  daily: () => fetchAPI<DailySummary[]>("/daily-summary"),
  monthly: () => fetchAPI<MonthlySummary[]>("/monthly-summary"),
  metrics: () => fetchAPI<Metrics>("/metrics"),
};

// ─── Equity ───

export const equityAPI = {
  list: () => fetchAPI<EquityEntry[]>("/equity"),
  create: (data: EquityEntryCreate) =>
    fetchAPI<{ message: string; id: number }>("/equity", {
      method: "POST",
      body: JSON.stringify(data),
    }),
};

// ─── Settings ───

export const settingsAPI = {
  get: () => fetchAPI<Settings>("/settings"),
  update: (data: Settings) =>
    fetchAPI<Settings>("/settings", {
      method: "PUT",
      body: JSON.stringify(data),
    }),
};
