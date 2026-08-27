export type MarketCategory =
  | 'indices'
  | 'us-stocks'
  | 'world-stocks'
  | 'crypto'
  | 'futures'
  | 'forex'
  | 'gov-bonds'
  | 'corp-bonds'
  | 'etfs'
  | 'economy';

export interface SparklinePoint {
  time: string;
  value: number;
}

export interface CandlePoint {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export type TechnicalRating = 'Strong Buy' | 'Buy' | 'Neutral' | 'Sell' | 'Strong Sell';

export type ViewLayoutMode = 'table' | 'grid' | 'heatmap';

export interface TimeAndSalesTrade {
  id: string;
  time: string;
  price: number;
  size: number;
  side: 'buy' | 'sell';
}

export interface PaperPosition {
  assetId: string;
  symbol: string;
  name: string;
  shares: number;
  avgBuyPrice: number;
  currencySymbol: string;
}

export interface PaperTradeHistory {
  id: string;
  assetId: string;
  symbol: string;
  type: 'BUY' | 'SELL';
  shares: number;
  price: number;
  total: number;
  timestamp: string;
}

export interface MarketAsset {
  id: string;
  symbol: string;
  name: string;
  category: MarketCategory;
  badge?: {
    text: string;
    bgColor: string;
    textColor?: string;
  };
  price: number;
  change: number;
  changePercent: number;
  currency: string;
  currencySymbol: string;
  high24h: number;
  low24h: number;
  volume?: string;
  marketCap?: string;
  peRatio?: number;
  dividendYield?: number;
  sparkline: number[];
  candles?: CandlePoint[];
  region?: string;
  sector?: string;
  rating?: TechnicalRating;
  openPrice: number;
  prevClose: number;
  high52w?: number;
  low52w?: number;
  beta?: number;
  description?: string;
  // Specific for Forex
  bid?: number;
  ask?: number;
  spread?: number;
  // Specific for Bonds
  yieldRate?: number;
  maturity?: string;
  coupon?: number;
  // Specific for ETFs
  expenseRatio?: number;
  aum?: string;
}

export interface EconomicIndicator {
  id: string;
  name: string;
  country: string;
  flag: string;
  actual: string;
  previous: string;
  forecast: string;
  impact: 'High' | 'Medium' | 'Low';
  period: string;
  unit: string;
  trend: 'up' | 'down' | 'neutral';
  historical: { date: string; value: number }[];
  date: string;
}

export interface MarketOverviewStats {
  advancers: number;
  decliners: number;
  unchanged: number;
  totalVolume: string;
  marketSentiment: 'Bullish' | 'Neutral' | 'Bearish';
  fearGreedIndex: number;
  vixValue: number;
  vixChange: number;
}
