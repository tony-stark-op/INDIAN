"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";
import type { TradeCreate, IndexName } from "@/types";
import { tradesAPI } from "@/lib/api";

interface TradeFormProps {
  onTradeAdded: () => void;
}

export function TradeForm({ onTradeAdded }: TradeFormProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState<TradeCreate>({
    date: new Date().toISOString().split("T")[0],
    index_name: "NIFTY50",
    position: "",
    quantity: 1,
    buy_price: 0,
    sell_price: 0,
    net_pnl: 0,
    notes: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await tradesAPI.create(form);
      onTradeAdded();
      setOpen(false);
      setForm({
        date: new Date().toISOString().split("T")[0],
        index_name: "NIFTY50",
        position: "",
        quantity: 1,
        buy_price: 0,
        sell_price: 0,
        net_pnl: 0,
        notes: "",
      });
    } catch (err) {
      console.error("Failed to add trade:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            id="add-trade-button"
            className="gap-2 rounded-xl bg-[#1151FD] text-white hover:bg-[#0D43D4] shadow-md shadow-[#1151FD]/20"
          />
        }
      >
        <Plus className="h-4 w-4" />
        Add Trade
      </DialogTrigger>
      <DialogContent className="sm:max-w-[520px] rounded-2xl border border-[#DBE1E8] bg-white shadow-xl">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold">
            New Trade Entry
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="trade-date">Date</Label>
              <Input
                id="trade-date"
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="rounded-xl"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="trade-index">Index</Label>
              <Select
                value={form.index_name}
                onValueChange={(v) =>
                  setForm({ ...form, index_name: v as IndexName })
                }
              >
                <SelectTrigger id="trade-index" className="rounded-xl">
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
            <Label htmlFor="trade-position">Position</Label>
            <Input
              id="trade-position"
              placeholder="e.g., NIFTY 22000 CALL"
              value={form.position}
              onChange={(e) => setForm({ ...form, position: e.target.value })}
              className="rounded-xl"
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="trade-qty">Quantity</Label>
              <Input
                id="trade-qty"
                type="number"
                min={1}
                value={form.quantity}
                onChange={(e) =>
                  setForm({ ...form, quantity: parseInt(e.target.value) || 1 })
                }
                className="rounded-xl"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="trade-buy">Buy Price</Label>
              <Input
                id="trade-buy"
                type="number"
                step="0.01"
                value={form.buy_price || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    buy_price: parseFloat(e.target.value) || 0,
                  })
                }
                className="rounded-xl"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="trade-sell">Sell Price</Label>
              <Input
                id="trade-sell"
                type="number"
                step="0.01"
                value={form.sell_price || ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    sell_price: parseFloat(e.target.value) || 0,
                  })
                }
                className="rounded-xl"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="trade-pnl">
              Net P&L{" "}
              <span className="text-[#767A8C] text-xs">
                (after brokerage + taxes)
              </span>
            </Label>
            <Input
              id="trade-pnl"
              type="number"
              step="0.01"
              value={form.net_pnl || ""}
              onChange={(e) =>
                setForm({
                  ...form,
                  net_pnl: parseFloat(e.target.value) || 0,
                })
              }
              className="rounded-xl text-lg font-semibold"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="trade-notes">Notes (optional)</Label>
            <Input
              id="trade-notes"
              placeholder="Trade rationale, setup, etc."
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              className="rounded-xl"
            />
          </div>

          <DialogFooter className="gap-2">
            <DialogClose
              render={
                <Button type="button" variant="outline" className="rounded-xl" />
              }
            >
              Cancel
            </DialogClose>
            <Button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-[#1151FD] text-white hover:bg-[#0D43D4]"
            >
              {loading ? "Saving..." : "Save Trade"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
