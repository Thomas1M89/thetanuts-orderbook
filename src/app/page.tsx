"use client";

import { useOrders, useMarketData, useStats } from "@/hooks/useOrderbook";
import MarketHeader from "@/components/MarketHeader";
import StatsBar from "@/components/StatsBar";
import OrderbookTable from "@/components/OrderbookTable";

export default function Home() {
  const { orders, loading: ordersLoading, error } = useOrders();
  const { marketData, loading: marketLoading } = useMarketData();
  const { stats } = useStats();

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <header className="flex items-center justify-between px-4 py-3 border-b border-gray-800 bg-gray-950">
        <div className="flex items-center gap-3">
          <h1 className="text-lg font-bold text-white tracking-tight">
            <span className="text-blue-400">Thetanuts</span> Orderbook
          </h1>
          <span className="text-[10px] text-gray-600 bg-gray-800 px-2 py-0.5 rounded-full">
            Base Mainnet
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs text-gray-500">Live</span>
        </div>
      </header>

      {/* Market prices ticker */}
      <MarketHeader marketData={marketData} loading={marketLoading} />

      {/* Protocol stats */}
      <StatsBar stats={stats} />

      {/* Orderbook */}
      <OrderbookTable orders={orders} loading={ordersLoading} error={error} />
    </div>
  );
}
