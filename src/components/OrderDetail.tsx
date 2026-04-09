"use client";

import type { SerializedOrder } from "@/types";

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

function formatExpiry(timestamp: string): string {
  const date = new Date(Number(timestamp) * 1000);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface OrderDetailProps {
  order: SerializedOrder;
  onClose: () => void;
}

export default function OrderDetail({ order, onClose }: OrderDetailProps) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
      <div
        className="bg-gray-900 border border-gray-700 rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold">Order Details</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
            ✕
          </button>
        </div>

        <div className="space-y-3">
          <Row label="Side" value={
            <span className={order.isBuyer ? "text-emerald-400" : "text-red-400"}>
              {order.isBuyer ? "BUY" : "SELL"}
            </span>
          } />
          <Row label="Type" value={
            <span className={order.isCall ? "text-emerald-400" : "text-red-400"}>
              {order.isCall ? "CALL" : "PUT"}
            </span>
          } />
          <Row label="Price" value={formatPrice(order.price)} />
          <Row label="Available" value={`$${(Number(order.availableAmount) / 1e6).toFixed(2)}`} />

          {order.strikes.length > 0 && (
            <Row
              label={order.strikes.length === 1 ? "Strike" : "Strikes"}
              value={order.strikes.map(formatStrike).join(" / ")}
            />
          )}

          <Row label="Expiry" value={formatExpiry(order.expiry)} />
          <Row label="Maker" value={
            <span className="font-mono text-xs break-all">{order.maker}</span>
          } />

          {order.greeks && (
            <>
              <div className="border-t border-gray-800 pt-3 mt-3">
                <span className="text-xs text-gray-500 uppercase tracking-wider">Greeks</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <GreekBox label="Delta" value={order.greeks.delta.toFixed(4)} />
                <GreekBox label="IV" value={`${(order.greeks.iv * 100).toFixed(1)}%`} />
                <GreekBox label="Gamma" value={order.greeks.gamma.toFixed(6)} />
                <GreekBox label="Theta" value={order.greeks.theta.toFixed(4)} />
                <GreekBox label="Vega" value={order.greeks.vega.toFixed(4)} />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex justify-between items-start">
      <span className="text-gray-500 text-sm">{label}</span>
      <span className="text-gray-200 text-sm text-right">{value}</span>
    </div>
  );
}

function GreekBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-gray-800/50 rounded px-2 py-1.5 text-center">
      <div className="text-[10px] text-gray-500 uppercase">{label}</div>
      <div className="text-xs text-gray-300 font-mono">{value}</div>
    </div>
  );
}
