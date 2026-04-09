"use client";

import { useMemo, useState } from "react";
import type { SerializedOrder } from "@/types";

// Strike prices use 8 decimals, price uses 8 decimals
const STRIKE_DECIMALS = 8;
const PRICE_DECIMALS = 8;

function formatStrike(raw: string): string {
  const val = Number(raw) / 10 ** STRIKE_DECIMALS;
  return `$${val.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

function formatPrice(raw: string): string {
  const val = Number(raw) / 10 ** PRICE_DECIMALS;
  if (val >= 1) return `$${val.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
  if (val >= 0.01) return `$${val.toFixed(4)}`;
  return `$${val.toFixed(6)}`;
}

function formatContracts(raw: string): string {
  const val = Number(raw) / 1e18;
  if (val >= 1) return val.toFixed(2);
  if (val >= 0.01) return val.toFixed(4);
  return val.toFixed(6);
}

function formatAmount(raw: string): string {
  const val = Number(raw) / 1e6; // USDC 6 decimals
  return `$${val.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
}

function formatExpiry(timestamp: string): string {
  const date = new Date(Number(timestamp) * 1000);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "2-digit",
  });
}

function timeUntilExpiry(timestamp: string): string {
  const now = Date.now();
  const expiry = Number(timestamp) * 1000;
  const diff = expiry - now;
  if (diff <= 0) return "Expired";
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  if (days > 0) return `${days}d ${hours}h`;
  const mins = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${mins}m`;
}

function getStructure(strikes: string[]): string {
  switch (strikes.length) {
    case 1: return "Vanilla";
    case 2: return "Spread";
    case 3: return "Butterfly";
    case 4: return "Condor";
    default: return "Unknown";
  }
}

function shortenAddress(addr: string): string {
  return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
}

type SortField = "price" | "contracts" | "expiry" | "amount";
type SortDir = "asc" | "desc";
type AssetFilter = "all" | "ETH" | "BTC";
type TypeFilter = "all" | "call" | "put";

interface OrderbookTableProps {
  orders: SerializedOrder[];
  loading: boolean;
  error: string | null;
}

export default function OrderbookTable({ orders, loading, error }: OrderbookTableProps) {
  const [assetFilter, setAssetFilter] = useState<AssetFilter>("all");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [sortField, setSortField] = useState<SortField>("price");
  const [sortDir, setSortDir] = useState<SortDir>("desc");

  const toggleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("desc");
    }
  };

  const sortIndicator = (field: SortField) => {
    if (sortField !== field) return "↕";
    return sortDir === "asc" ? "↑" : "↓";
  };

  // Filter out expired orders and apply filters
  const filteredOrders = useMemo(() => {
    const now = Math.floor(Date.now() / 1000);
    return orders.filter((o) => {
      if (Number(o.expiry) <= now) return false;
      if (typeFilter === "call" && !o.isCall) return false;
      if (typeFilter === "put" && o.isCall) return false;
      // Asset filter based on implementation (heuristic)
      if (assetFilter !== "all") {
        const implLower = o.implementation.toLowerCase();
        if (assetFilter === "ETH" && !implLower.includes("inverse") && !implLower.includes("eth")) {
          // PUT implementations are for both, INVERSE_CALL is ETH
          // If we can't determine, show it
        }
        if (assetFilter === "BTC" && implLower.includes("inverse")) return false;
      }
      return true;
    });
  }, [orders, assetFilter, typeFilter]);

  // Separate into bids (buyers) and asks (sellers)
  const { bids, asks } = useMemo(() => {
    const bidsList = filteredOrders.filter((o) => o.isBuyer);
    const asksList = filteredOrders.filter((o) => !o.isBuyer);

    const sorter = (a: SerializedOrder, b: SerializedOrder) => {
      let cmp = 0;
      switch (sortField) {
        case "price":
          cmp = Number(BigInt(a.price) - BigInt(b.price));
          break;
        case "contracts":
          cmp = Number(BigInt(a.numContracts) - BigInt(b.numContracts));
          break;
        case "expiry":
          cmp = Number(BigInt(a.expiry) - BigInt(b.expiry));
          break;
        case "amount":
          cmp = Number(BigInt(a.availableAmount) - BigInt(b.availableAmount));
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    };

    bidsList.sort(sorter);
    asksList.sort(sorter);

    return { bids: bidsList, asks: asksList };
  }, [filteredOrders, sortField, sortDir]);

  // Calculate max amounts for depth visualization
  const maxBidAmount = useMemo(
    () => Math.max(...bids.map((b) => Number(b.availableAmount)), 1),
    [bids]
  );
  const maxAskAmount = useMemo(
    () => Math.max(...asks.map((a) => Number(a.availableAmount)), 1),
    [asks]
  );

  if (loading && orders.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block w-8 h-8 border-2 border-gray-600 border-t-blue-500 rounded-full animate-spin mb-4" />
          <p className="text-gray-400 text-sm">Loading orderbook...</p>
        </div>
      </div>
    );
  }

  if (error && orders.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center p-8 bg-red-950/30 border border-red-900/50 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
          <p className="text-gray-500 text-xs mt-2">Orders will retry automatically</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Filters */}
      <div className="flex items-center gap-4 py-3 px-4 border-b border-gray-800">
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500 uppercase tracking-wide">Asset</span>
          {(["all", "ETH", "BTC"] as AssetFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => setAssetFilter(f)}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                assetFilter === f
                  ? "bg-blue-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700"
              }`}
            >
              {f === "all" ? "All" : f}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-500 uppercase tracking-wide">Type</span>
          {(["all", "call", "put"] as TypeFilter[]).map((f) => (
            <button
              key={f}
              onClick={() => setTypeFilter(f)}
              className={`px-2 py-1 text-xs rounded transition-colors ${
                typeFilter === f
                  ? f === "call"
                    ? "bg-emerald-600 text-white"
                    : f === "put"
                    ? "bg-red-600 text-white"
                    : "bg-blue-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700"
              }`}
            >
              {f === "all" ? "All" : f.toUpperCase()}
            </button>
          ))}
        </div>
        <div className="ml-auto text-xs text-gray-600">
          {filteredOrders.length} active orders
        </div>
      </div>

      {/* Orderbook */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Bids (Buy orders) */}
        <div className="flex-1 flex flex-col overflow-hidden border-r border-gray-800">
          <div className="px-4 py-2 border-b border-gray-800 bg-emerald-950/20">
            <h3 className="text-emerald-400 text-sm font-semibold">
              BIDS ({bids.length})
            </h3>
          </div>
          <div className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr_auto] gap-1 px-4 py-2 text-xs text-gray-500 border-b border-gray-800 bg-gray-950/50">
            <button onClick={() => toggleSort("price")} className="text-left hover:text-gray-300 transition-colors">
              Price {sortIndicator("price")}
            </button>
            <button onClick={() => toggleSort("contracts")} className="text-right hover:text-gray-300 transition-colors">
              Contracts {sortIndicator("contracts")}
            </button>
            <button onClick={() => toggleSort("amount")} className="text-right hover:text-gray-300 transition-colors">
              Amount {sortIndicator("amount")}
            </button>
            <span className="text-center">Strike</span>
            <span className="text-center">Type</span>
            <button onClick={() => toggleSort("expiry")} className="text-right hover:text-gray-300 transition-colors">
              Expiry {sortIndicator("expiry")}
            </button>
            <span className="text-right">Maker</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {bids.length === 0 ? (
              <div className="flex items-center justify-center h-32 text-gray-600 text-sm">
                No bids
              </div>
            ) : (
              bids.map((order, i) => (
                <OrderRow
                  key={`bid-${order.signature.slice(0, 16)}-${i}`}
                  order={order}
                  side="bid"
                  depthPercent={(Number(order.availableAmount) / maxBidAmount) * 100}
                />
              ))
            )}
          </div>
        </div>

        {/* Asks (Sell orders) */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="px-4 py-2 border-b border-gray-800 bg-red-950/20">
            <h3 className="text-red-400 text-sm font-semibold">
              ASKS ({asks.length})
            </h3>
          </div>
          <div className="grid grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr_auto] gap-1 px-4 py-2 text-xs text-gray-500 border-b border-gray-800 bg-gray-950/50">
            <button onClick={() => toggleSort("price")} className="text-left hover:text-gray-300 transition-colors">
              Price {sortIndicator("price")}
            </button>
            <button onClick={() => toggleSort("contracts")} className="text-right hover:text-gray-300 transition-colors">
              Contracts {sortIndicator("contracts")}
            </button>
            <button onClick={() => toggleSort("amount")} className="text-right hover:text-gray-300 transition-colors">
              Amount {sortIndicator("amount")}
            </button>
            <span className="text-center">Strike</span>
            <span className="text-center">Type</span>
            <button onClick={() => toggleSort("expiry")} className="text-right hover:text-gray-300 transition-colors">
              Expiry {sortIndicator("expiry")}
            </button>
            <span className="text-right">Maker</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {asks.length === 0 ? (
              <div className="flex items-center justify-center h-32 text-gray-600 text-sm">
                No asks
              </div>
            ) : (
              asks.map((order, i) => (
                <OrderRow
                  key={`ask-${order.signature.slice(0, 16)}-${i}`}
                  order={order}
                  side="ask"
                  depthPercent={(Number(order.availableAmount) / maxAskAmount) * 100}
                />
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function OrderRow({
  order,
  side,
  depthPercent,
}: {
  order: SerializedOrder;
  side: "bid" | "ask";
  depthPercent: number;
}) {
  const bgColor = side === "bid" ? "bg-emerald-500/5" : "bg-red-500/5";
  const depthColor = side === "bid" ? "bg-emerald-500/10" : "bg-red-500/10";
  const priceColor = side === "bid" ? "text-emerald-400" : "text-red-400";

  return (
    <div className={`relative grid grid-cols-[1fr_1fr_1fr_1fr_1fr_1fr_auto] gap-1 px-4 py-1.5 text-xs hover:bg-gray-800/50 transition-colors ${bgColor}`}>
      {/* Depth bar */}
      <div
        className={`absolute inset-y-0 ${side === "bid" ? "right-0" : "left-0"} ${depthColor}`}
        style={{ width: `${Math.min(depthPercent, 100)}%` }}
      />
      <span className={`relative ${priceColor} font-mono`}>
        {formatPrice(order.price)}
      </span>
      <span className="relative text-right text-gray-300 font-mono">
        {formatContracts(order.numContracts)}
      </span>
      <span className="relative text-right text-gray-400 font-mono">
        {formatAmount(order.availableAmount)}
      </span>
      <span className="relative text-center text-gray-300 font-mono">
        {order.strikes.length > 0 ? (
          <span className="flex flex-col items-center gap-0.5">
            {order.strikes.map((s, i) => (
              <span key={i} className="text-[10px] leading-tight">{formatStrike(s)}</span>
            ))}
          </span>
        ) : (
          "-"
        )}
      </span>
      <span className="relative text-center">
        <span className="flex items-center justify-center gap-1">
          <span
            className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold ${
              order.isCall
                ? "bg-emerald-900/50 text-emerald-400"
                : "bg-red-900/50 text-red-400"
            }`}
          >
            {order.isCall ? "CALL" : "PUT"}
          </span>
          {order.strikes.length > 1 && (
            <span className="text-[10px] text-gray-500">{getStructure(order.strikes)}</span>
          )}
        </span>
      </span>
      <span className="relative text-right text-gray-400">
        <span title={formatExpiry(order.expiry)}>{timeUntilExpiry(order.expiry)}</span>
      </span>
      <span className="relative text-right text-gray-600 font-mono pl-2">
        {shortenAddress(order.maker)}
      </span>
    </div>
  );
}
