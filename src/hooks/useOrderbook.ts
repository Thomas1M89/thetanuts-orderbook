import { useState, useEffect, useCallback, useRef } from "react";
import type { SerializedOrder, MarketData, ProtocolStats } from "@/types";

export function useOrders(pollInterval = 15000) {
  const [orders, setOrders] = useState<SerializedOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  const fetchOrders = useCallback(async () => {
    try {
      const res = await fetch("/api/orders");
      if (!res.ok) throw new Error("Failed to fetch orders");
      const data = await res.json();
      if (mountedRef.current) {
        setOrders(data.orders);
        setError(null);
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : "Unknown error");
      }
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    fetchOrders();
    const id = setInterval(fetchOrders, pollInterval);
    return () => {
      mountedRef.current = false;
      clearInterval(id);
    };
  }, [fetchOrders, pollInterval]);

  return { orders, loading, error, refetch: fetchOrders };
}

export function useMarketData(pollInterval = 10000) {
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  const fetchMarket = useCallback(async () => {
    try {
      const res = await fetch("/api/market");
      if (!res.ok) throw new Error("Failed to fetch market data");
      const data = await res.json();
      if (mountedRef.current) setMarketData(data);
    } catch {
      // silently retry on next interval
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    fetchMarket();
    const id = setInterval(fetchMarket, pollInterval);
    return () => {
      mountedRef.current = false;
      clearInterval(id);
    };
  }, [fetchMarket, pollInterval]);

  return { marketData, loading };
}

export function useStats(pollInterval = 30000) {
  const [stats, setStats] = useState<ProtocolStats | null>(null);
  const mountedRef = useRef(true);

  const fetchStats = useCallback(async () => {
    try {
      const res = await fetch("/api/stats");
      if (!res.ok) throw new Error("Failed to fetch stats");
      const data = await res.json();
      if (mountedRef.current) setStats(data.stats);
    } catch {
      // silently retry
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    fetchStats();
    const id = setInterval(fetchStats, pollInterval);
    return () => {
      mountedRef.current = false;
      clearInterval(id);
    };
  }, [fetchStats, pollInterval]);

  return { stats };
}
