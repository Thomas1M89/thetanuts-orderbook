"use client";

import type { ProtocolStats } from "@/types";

interface StatsBarProps {
  stats: ProtocolStats | null;
}

export default function StatsBar({ stats }: StatsBarProps) {
  if (!stats) return null;

  const items = [
    { label: "Open Positions", value: stats.openPositions },
    { label: "Total Options", value: stats.totalOptionsTracked },
    { label: "Settled", value: stats.settledPositions },
    { label: "Unique Users", value: stats.uniqueUsers },
  ];

  return (
    <div className="flex gap-6 py-2 px-4 border-b border-gray-800 bg-gray-950/50">
      {items.map(({ label, value }) => (
        <div key={label} className="flex items-center gap-2">
          <span className="text-gray-500 text-xs">{label}</span>
          <span className="text-gray-300 text-xs font-mono">{value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}
