"use client";

import { useEffect, useState, useCallback } from "react";
import { TradeForm } from "@/components/trade-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Pencil, Filter, X, BarChart3 } from "lucide-react";
import { tradesAPI } from "@/lib/api";
import { formatINR, formatDate } from "@/lib/format";
import type { Trade, IndexName, TradeUpdate } from "@/types";
import { toast } from "sonner";

export default function TradesPage() {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterIndex, setFilterIndex] = useState<string>("ALL");
  const [editTrade, setEditTrade] = useState<Trade | null>(null);
  const [editForm, setEditForm] = useState<TradeUpdate>({});

  const loadTrades = useCallback(async () => {
    try {
      const params: { index_name?: string } = {};
      if (filterIndex !== "ALL") params.index_name = filterIndex;
      const data = await tradesAPI.list(params);
      setTrades(data);
    } catch (err) {
      console.error("Failed to load trades:", err);
    } finally {
      setLoading(false);
    }
  }, [filterIndex]);

  useEffect(() => {
    loadTrades();
  }, [loadTrades]);

  const handleDelete = async (id: number) => {
    try {
      await tradesAPI.delete(id);
      toast.success("Trade deleted");
      loadTrades();
    } catch {
      toast.error("Failed to delete trade");
    }
  };

  const handleEdit = (trade: Trade) => {
    setEditTrade(trade);
    setEditForm({
      date: trade.date,
      index_name: trade.index_name,
      position: trade.position,
      quantity: trade.quantity,
      buy_price: trade.buy_price,
      sell_price: trade.sell_price,
      net_pnl: trade.net_pnl,
      notes: trade.notes,
    });
  };

  const handleUpdate = async () => {
    if (!editTrade) return;
    try {
      await tradesAPI.update(editTrade.id, editForm);
      toast.success("Trade updated");
      setEditTrade(null);
      loadTrades();
    } catch {
      toast.error("Failed to update trade");
    }
  };

  // Summary stats
  const totalPnl = trades.reduce((sum, t) => sum + t.net_pnl, 0);
  const profitCount = trades.filter((t) => t.net_pnl > 0).length;
  const lossCount = trades.filter((t) => t.net_pnl <= 0).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#131415]">Trades</h1>
          <p className="text-sm text-[#767A8C]">
            All your trading entries in one place
          </p>
        </div>
        <TradeForm onTradeAdded={loadTrades} />
      </div>

      {/* Stats Bar */}
      <div className="flex flex-wrap gap-3">
        <div className="glass-card rounded-xl px-4 py-2 text-sm">
          <span className="text-[#767A8C]">Total: </span>
          <span className="font-bold text-[#131415]">{trades.length}</span>
        </div>
        <div className="glass-card rounded-xl px-4 py-2 text-sm">
          <span className="text-[#767A8C]">Net P&L: </span>
          <span
            className={`font-bold ${totalPnl >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}
          >
            {formatINR(totalPnl)}
          </span>
        </div>
        <div className="glass-card rounded-xl px-4 py-2 text-sm badge-profit">
          {profitCount} Wins
        </div>
        <div className="glass-card rounded-xl px-4 py-2 text-sm badge-loss">
          {lossCount} Losses
        </div>

        {/* Filter */}
        <div className="ml-auto flex items-center gap-2">
          <Filter className="h-4 w-4 text-[#767A8C]" />
          <Select value={filterIndex} onValueChange={(v) => setFilterIndex(v ?? "ALL")}>
            <SelectTrigger className="w-[140px] rounded-xl" id="filter-index">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">All Indices</SelectItem>
              <SelectItem value="NIFTY50">NIFTY50</SelectItem>
              <SelectItem value="BANKNIFTY">BANKNIFTY</SelectItem>
              <SelectItem value="SENSEX">SENSEX</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Trades Table */}
      <div className="glass-card rounded-2xl overflow-hidden">
        {loading ? (
          <div className="flex h-48 items-center justify-center">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#1151FD] border-t-transparent" />
          </div>
        ) : trades.length === 0 ? (
          <div className="flex h-48 flex-col items-center justify-center gap-2 text-[#767A8C]">
            <BarChart3 className="h-10 w-10 opacity-30" />
            <p className="text-sm">No trades found. Add your first trade!</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-[#F2F4F7]">
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-[#767A8C]">
                    Date
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-[#767A8C]">
                    Index
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-[#767A8C]">
                    Position
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right text-[#767A8C]">
                    Qty
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right text-[#767A8C]">
                    Buy
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right text-[#767A8C]">
                    Sell
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right text-[#767A8C]">
                    Outcome
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-right text-[#767A8C]">
                    Net P&L
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-center text-[#767A8C]">
                    Status
                  </TableHead>
                  <TableHead className="text-xs font-semibold uppercase tracking-wider text-center text-[#767A8C]">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {trades.map((trade) => (
                  <TableRow
                    key={trade.id}
                    className={`transition-colors ${trade.net_pnl >= 0 ? "hover:bg-[#ecfdf5]/50" : "hover:bg-[#fef2f2]/50"}`}
                  >
                    <TableCell className="text-sm whitespace-nowrap">
                      {formatDate(trade.date)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="secondary"
                        className="rounded-lg text-xs font-medium bg-[#DFE9FF] text-[#1151FD]"
                      >
                        {trade.index_name}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm font-medium max-w-[200px] truncate">
                      {trade.position}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {trade.quantity}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {formatINR(trade.buy_price)}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {formatINR(trade.sell_price)}
                    </TableCell>
                    <TableCell
                      className={`text-right text-sm font-medium ${trade.outcome >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}
                    >
                      {formatINR(trade.outcome)}
                    </TableCell>
                    <TableCell
                      className={`text-right text-sm font-bold ${trade.net_pnl >= 0 ? "text-[#10b981]" : "text-[#ef4444]"}`}
                    >
                      {formatINR(trade.net_pnl)}
                    </TableCell>
                    <TableCell className="text-center">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${trade.profit_loss === "Profit" ? "badge-profit" : "badge-loss"}`}
                      >
                        {trade.profit_loss}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex items-center justify-center gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 rounded-lg hover:bg-[#DFE9FF] hover:text-[#1151FD]"
                          onClick={() => handleEdit(trade)}
                          id={`edit-trade-${trade.id}`}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 rounded-lg text-destructive hover:text-destructive hover:bg-[#fef2f2]"
                          onClick={() => handleDelete(trade.id)}
                          id={`delete-trade-${trade.id}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editTrade} onOpenChange={() => setEditTrade(null)}>
        <DialogContent className="sm:max-w-[520px] rounded-2xl border border-[#DBE1E8] bg-white shadow-xl">
          <DialogHeader>
            <DialogTitle>Edit Trade</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input
                  type="date"
                  value={editForm.date || ""}
                  onChange={(e) =>
                    setEditForm({ ...editForm, date: e.target.value })
                  }
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label>Index</Label>
                <Select
                  value={editForm.index_name}
                  onValueChange={(v) =>
                    setEditForm({ ...editForm, index_name: v as IndexName })
                  }
                >
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="NIFTY50">NIFTY50</SelectItem>
                    <SelectItem value="BANKNIFTY">BANKNIFTY</SelectItem>
                    <SelectItem value="SENSEX">SENSEX</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Position</Label>
              <Input
                value={editForm.position || ""}
                onChange={(e) =>
                  setEditForm({ ...editForm, position: e.target.value })
                }
                className="rounded-xl"
              />
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Quantity</Label>
                <Input
                  type="number"
                  value={editForm.quantity || ""}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      quantity: parseInt(e.target.value) || 0,
                    })
                  }
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label>Buy Price</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={editForm.buy_price || ""}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      buy_price: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label>Sell Price</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={editForm.sell_price || ""}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      sell_price: parseFloat(e.target.value) || 0,
                    })
                  }
                  className="rounded-xl"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Net P&L</Label>
              <Input
                type="number"
                step="0.01"
                value={editForm.net_pnl || ""}
                onChange={(e) =>
                  setEditForm({
                    ...editForm,
                    net_pnl: parseFloat(e.target.value) || 0,
                  })
                }
                className="rounded-xl text-lg font-semibold"
              />
            </div>
            <div className="space-y-2">
              <Label>Notes</Label>
              <Input
                value={editForm.notes || ""}
                onChange={(e) =>
                  setEditForm({ ...editForm, notes: e.target.value })
                }
                className="rounded-xl"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <DialogClose
              render={
                <Button variant="outline" className="rounded-xl" />
              }
            >
              Cancel
            </DialogClose>
            <Button
              onClick={handleUpdate}
              className="rounded-xl bg-[#1151FD] text-white hover:bg-[#0D43D4]"
            >
              Update Trade
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
