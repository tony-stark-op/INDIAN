"use client";

import { useEffect, useState } from "react";
import { settingsAPI } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatINR } from "@/lib/format";
import { Settings as SettingsIcon, Save, IndianRupee } from "lucide-react";
import type { Settings } from "@/types";
import { toast } from "sonner";

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [capital, setCapital] = useState<string>("");

  useEffect(() => {
    async function load() {
      try {
        const s = await settingsAPI.get();
        setSettings(s);
        setCapital(s.initial_capital.toString());
      } catch (err) {
        console.error("Failed to load settings:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleSave = async () => {
    const value = parseFloat(capital);
    if (isNaN(value) || value <= 0) {
      toast.error("Please enter a valid capital amount");
      return;
    }

    setSaving(true);
    try {
      const updated = await settingsAPI.update({ initial_capital: value });
      setSettings(updated);
      toast.success("Settings saved successfully");
    } catch {
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[#1151FD] border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[#131415]">Settings</h1>
        <p className="text-sm text-[#767A8C]">
          Configure your trading journal
        </p>
      </div>

      {/* Settings Card */}
      <div className="glass-card rounded-2xl p-6 max-w-lg">
        <div className="flex items-center gap-3 mb-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DFE9FF]">
            <IndianRupee className="h-5 w-5 text-[#1151FD]" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-[#131415]">Initial Capital</h2>
            <p className="text-xs text-[#767A8C]">
              The starting capital used for ROI and return calculations
            </p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="initial-capital">Amount (₹)</Label>
            <Input
              id="initial-capital"
              type="number"
              step="1000"
              min="1"
              value={capital}
              onChange={(e) => setCapital(e.target.value)}
              className="rounded-xl text-lg font-semibold"
              placeholder="e.g., 100000"
            />
            {settings && (
              <p className="text-xs text-[#767A8C]">
                Current value: {formatINR(settings.initial_capital)}
              </p>
            )}
          </div>

          <Button
            onClick={handleSave}
            disabled={saving}
            className="gap-2 rounded-xl bg-[#1151FD] text-white hover:bg-[#0D43D4]"
            id="save-settings-button"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </div>

      {/* Info Card */}
      <div className="glass-card rounded-2xl p-6 max-w-lg">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#DFE9FF]">
            <SettingsIcon className="h-5 w-5 text-[#1151FD]" />
          </div>
          <h2 className="text-base font-semibold text-[#131415]">About</h2>
        </div>
        <div className="space-y-2 text-sm text-[#767A8C]">
          <p>
            <strong className="text-[#131415]">Trading Journal</strong> — Your
            personal trading performance tracker for Indian indices.
          </p>
          <ul className="list-disc list-inside space-y-1 ml-2">
            <li>Track trades on NIFTY50, BANKNIFTY, SENSEX</li>
            <li>Monitor daily and monthly P&L</li>
            <li>Equity curve with drawdown analysis</li>
            <li>Win rate, risk-reward, and ROI metrics</li>
          </ul>
          <p className="text-xs mt-3 opacity-60">
            Built with FastAPI + Next.js + shadcn/ui
          </p>
        </div>
      </div>
    </div>
  );
}
