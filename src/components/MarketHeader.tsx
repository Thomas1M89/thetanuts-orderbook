"use client";

import type { MarketData } from "@/types";

const ASSETS = ["BTC", "ETH", "SOL", "XRP", "BNB", "AVAX"] as const;

function formatPrice(price: number): string {
  if (price >= 1000) return price.toLocaleString("en-US", { maximumFractionDigits: 0 });
  if (price >= 1) return price.toLocaleString("en-US", { maximumFractionDigits: 2 });
  return price.toLocaleString("en-US", { maximumFractionDigits: 4 });
}

interface MarketHeaderProps {
  marketData: MarketData | null;
  loading: boolean;
}

export default function MarketHeader({ marketData, loading }: MarketHeaderProps) {
  if (loading) {
    return (
      <div className="flex gap-6 overflow-x-auto py-3 px-4 border-b border-gray-800 bg-gray-950">
        {ASSETS.map((a) => (
          <div key={a} className="flex items-center gap-2 shrink-0">
            <span className="text-gray-500 text-sm font-medium">{a}</span>
            <div className="h-4 w-20 bg-gray-800 rounded animate-pulse" />
          </div>
        ))}
      </div>
    );
  }

  if (!marketData) return null;

  return (
    <div className="flex gap-6 overflow-x-auto py-3 px-4 border-b border-gray-800 bg-gray-950">
      {ASSETS.map((asset) => {
        const price = marketData.prices[asset];
        if (!price) return null;
        return (
          <div key={asset} className="flex items-center gap-2 shrink-0">
            <span className="text-gray-400 text-sm font-medium">{asset}</span>
            <span className="text-white text-sm font-mono">
              ${formatPrice(price)}
            </span>
          </div>
        );
      })}
      <div className="ml-auto text-xs text-gray-600 self-center shrink-0">
        Updated: {new Date(marketData.metadata.lastUpdated * 1000).toLocaleTimeString()}
      </div>
    </div>
  );
}
