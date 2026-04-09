export interface SerializedOrder {
  maker: string;
  isBuyer: boolean;
  price: string;
  numContracts: string;
  expiry: string;
  availableAmount: string;
  strikes: string[];
  isCall: boolean;
  isLong: boolean;
  collateral: string;
  implementation: string;
  greeks: {
    delta: number;
    iv: number;
    gamma: number;
    theta: number;
    vega: number;
  } | null;
  signature: string;
}

export interface MarketPrices {
  ETH: number;
  BTC: number;
  SOL: number;
  XRP: number;
  BNB: number;
  AVAX: number;
  [key: string]: number;
}

export interface MarketData {
  prices: MarketPrices;
  metadata: {
    lastUpdated: number;
    currentTime: number;
  };
}

export interface ProtocolStats {
  totalOptionsTracked: number;
  openPositions: number;
  settledPositions: number;
  closedPositions: number;
  uniqueUsers: number;
}
