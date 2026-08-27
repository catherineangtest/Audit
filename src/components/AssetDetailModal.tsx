import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  X,
  Star,
  ArrowUpRight,
  ArrowDownRight,
  CandlestickChart,
  LineChart as LineChartIcon,
  TrendingUp,
  Activity,
  Layers,
  Clock,
  ExternalLink,
  Sliders,
  DollarSign,
  TrendingDown,
  BarChart2,
  ShieldCheck,
  CheckCircle,
  HelpCircle,
  Eye,
  Plus,
  Minus,
  Maximize2,
  Volume2,
} from 'lucide-react';
import { MarketAsset, CandlePoint, TimeAndSalesTrade, PaperPosition, PaperTradeHistory } from '../types';
import { generateCandles } from '../data/marketData';

interface AssetDetailModalProps {
  asset: MarketAsset | null;
  onClose: () => void;
  isDarkMode: boolean;
  isWatchlisted: boolean;
  onToggleWatchlist: (id: string) => void;
  paperPortfolio?: {
    balance: number;
    positions: PaperPosition[];
    trades: PaperTradeHistory[];
  };
  onExecuteTrade?: (
    asset: MarketAsset,
    type: 'BUY' | 'SELL',
    shares: number,
    price: number
  ) => void;
}

export const AssetDetailModal: React.FC<AssetDetailModalProps> = ({
  asset,
  onClose,
  isDarkMode,
  isWatchlisted,
  onToggleWatchlist,
  paperPortfolio,
  onExecuteTrade,
}) => {
  const [timeframe, setTimeframe] = useState<'1D' | '5D' | '1M' | '6M' | '1Y'>('1D');
  const [chartType, setChartType] = useState<'candle' | 'line' | 'area'>('candle');
  const [activeTab, setActiveTab] = useState<'chart' | 'technicals' | 'orderbook' | 'trades' | 'paperTrade'>('chart');
  const [hoveredPoint, setHoveredPoint] = useState<CandlePoint | null>(null);
  
  // Indicator toggles
  const [showSMA20, setShowSMA20] = useState(true);
  const [showSMA50, setShowSMA50] = useState(false);
  const [showBollinger, setShowBollinger] = useState(false);
  const [showVolume, setShowVolume] = useState(true);
  const [showRSI, setShowRSI] = useState(true);

  // Paper trading quantity
  const [orderShares, setOrderShares] = useState<number>(10);
  const [orderSuccessMsg, setOrderSuccessMsg] = useState<string | null>(null);

  // Live Time & Sales trades stream state
  const [liveTrades, setLiveTrades] = useState<TimeAndSalesTrade[]>([]);

  // Close on escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Generate initial simulated live trades for Time & Sales
  useEffect(() => {
    if (!asset) return;
    const initialTrades: TimeAndSalesTrade[] = [];
    const now = Date.now();
    for (let i = 0; i < 8; i++) {
      const isBuy = Math.random() > 0.45;
      const delta = (Math.random() - 0.5) * (asset.price * 0.001);
      initialTrades.push({
        id: `trade-${i}`,
        time: new Date(now - i * 4000).toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
        price: Number((asset.price + delta).toFixed(asset.price < 2 ? 4 : 2)),
        size: Math.floor(Math.random() * 500) + 20,
        side: isBuy ? 'buy' : 'sell',
      });
    }
    setLiveTrades(initialTrades);

    // Stream new trades every 2-4 seconds
    const interval = setInterval(() => {
      const isBuy = Math.random() > 0.48;
      const delta = (Math.random() - 0.48) * (asset.price * 0.0008);
      const newTrade: TimeAndSalesTrade = {
        id: `trade-${Date.now()}`,
        time: new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        }),
        price: Number((asset.price + delta).toFixed(asset.price < 2 ? 4 : 2)),
        size: Math.floor(Math.random() * 600) + 15,
        side: isBuy ? 'buy' : 'sell',
      };
      setLiveTrades((prev) => [newTrade, ...prev.slice(0, 14)]);
    }, 2400);

    return () => clearInterval(interval);
  }, [asset?.id, asset?.price]);

  if (!asset) return null;

  const isPositive = asset.changePercent >= 0;

  // Generate candles based on selected timeframe
  const candles = useMemo(() => {
    return generateCandles(asset.price, timeframe);
  }, [asset.price, timeframe]);

  const activePoint = hoveredPoint || candles[candles.length - 1];

  // Calculate moving averages
  const sma20 = useMemo(() => {
    const period = 8;
    return candles.map((_, idx, arr) => {
      if (idx < period - 1) return null;
      const slice = arr.slice(idx - period + 1, idx + 1);
      const sum = slice.reduce((acc, c) => acc + c.close, 0);
      return sum / period;
    });
  }, [candles]);

  const sma50 = useMemo(() => {
    const period = 16;
    return candles.map((_, idx, arr) => {
      if (idx < period - 1) return null;
      const slice = arr.slice(idx - period + 1, idx + 1);
      const sum = slice.reduce((acc, c) => acc + c.close, 0);
      return sum / period;
    });
  }, [candles]);

  // Calculate RSI
  const rsiValues = useMemo(() => {
    const period = 10;
    const rsis: (number | null)[] = [];
    for (let i = 0; i < candles.length; i++) {
      if (i < period) {
        rsis.push(null);
        continue;
      }
      let gains = 0;
      let losses = 0;
      for (let j = i - period + 1; j <= i; j++) {
        const diff = candles[j].close - candles[j - 1].close;
        if (diff >= 0) gains += diff;
        else losses += Math.abs(diff);
      }
      const avgGain = gains / period;
      const avgLoss = losses / period || 0.0001;
      const rs = avgGain / avgLoss;
      const rsi = 100 - 100 / (1 + rs);
      rsis.push(Math.min(95, Math.max(5, rsi)));
    }
    return rsis;
  }, [candles]);

  // Calculate chart bounds
  const minPrice = Math.min(...candles.map((c) => c.low)) * 0.998;
  const maxPrice = Math.max(...candles.map((c) => c.high)) * 1.002;
  const maxVolume = Math.max(...candles.map((c) => c.volume));
  const priceRange = maxPrice - minPrice || 1;

  const chartHeight = 220;
  const chartWidth = 720;
  const paddingY = 15;
  const paddingX = 15;
  const candleSpacing = (chartWidth - paddingX * 2) / Math.max(1, candles.length);

  const getY = (val: number) => {
    return chartHeight - paddingY - ((val - minPrice) / priceRange) * (chartHeight - paddingY * 2);
  };

  // User current position in this asset
  const userPosition = paperPortfolio?.positions.find((p) => p.assetId === asset.id);
  const positionValue = userPosition ? userPosition.shares * asset.price : 0;
  const positionCost = userPosition ? userPosition.shares * userPosition.avgBuyPrice : 0;
  const positionPnL = positionValue - positionCost;
  const positionPnLPercent = positionCost > 0 ? (positionPnL / positionCost) * 100 : 0;

  const handleBuy = () => {
    if (!onExecuteTrade) return;
    onExecuteTrade(asset, 'BUY', orderShares, asset.price);
    setOrderSuccessMsg(`Successfully bought ${orderShares} shares of ${asset.symbol}`);
    setTimeout(() => setOrderSuccessMsg(null), 3500);
  };

  const handleSell = () => {
    if (!onExecuteTrade || !userPosition || userPosition.shares <= 0) return;
    const sellQty = Math.min(orderShares, userPosition.shares);
    onExecuteTrade(asset, 'SELL', sellQty, asset.price);
    setOrderSuccessMsg(`Successfully sold ${sellQty} shares of ${asset.symbol}`);
    setTimeout(() => setOrderSuccessMsg(null), 3500);
  };

  return (
    <div
      id="asset-detail-modal-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/65 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        id="asset-detail-modal-content"
        className={`w-full max-w-5xl max-h-[94vh] overflow-y-auto custom-scrollbar rounded-2xl sm:rounded-3xl border shadow-2xl transition-all ${
          isDarkMode
            ? 'bg-[#131722] border-[#2a2e39] text-[#d1d4dc]'
            : 'bg-white border-[#E0E3EB] text-[#191b24]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3 sm:gap-4">
            {asset.badge ? (
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm text-white shadow-xs flex-shrink-0"
                style={{ backgroundColor: asset.badge.bgColor }}
              >
                {asset.badge.text}
              </div>
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#2962FF] text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                {asset.symbol.substring(0, 3)}
              </div>
            )}

            <div>
              <div className="flex items-center gap-2">
                <h2
                  className={`text-xl sm:text-2xl font-black ${
                    isDarkMode ? 'text-white' : 'text-[#191b24]'
                  }`}
                >
                  {asset.symbol}
                </h2>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#F0F3FA] dark:bg-[#1e222d] text-[#6A6D78]">
                  {asset.category}
                </span>
                <button
                  onClick={() => onToggleWatchlist(asset.id)}
                  className="p-1 text-gray-400 hover:text-amber-400 transition-colors"
                  title={isWatchlisted ? 'Remove from Watchlist' : 'Add to Watchlist'}
                >
                  <Star
                    className={`w-5 h-5 ${
                      isWatchlisted ? 'fill-amber-400 text-amber-400' : 'opacity-60'
                    }`}
                  />
                </button>
              </div>
              <p className="text-xs text-[#6A6D78]">{asset.name}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              aria-label="Close"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Price Header & Navigation Tabs */}
        <div className="px-4 sm:px-6 pt-4 pb-2 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-baseline gap-3">
            <span className="text-3xl sm:text-4xl font-black tnum">
              {asset.currencySymbol}
              {activePoint
                ? activePoint.close.toLocaleString('en-US', {
                    minimumFractionDigits: asset.price < 2 ? 4 : 2,
                    maximumFractionDigits: asset.price < 2 ? 4 : 2,
                  })
                : asset.price.toLocaleString()}
            </span>
            <div
              className={`flex items-center gap-1 text-sm font-bold ${
                isPositive ? 'text-[#089981]' : 'text-[#F23645]'
              }`}
            >
              {isPositive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
              <span>
                {isPositive ? '+' : ''}
                {asset.change.toFixed(2)} ({isPositive ? '+' : ''}
                {asset.changePercent.toFixed(2)}%)
              </span>
            </div>
          </div>

          {/* Navigation Sub-Tabs */}
          <div className="flex items-center bg-[#F0F3FA] dark:bg-[#1e222d] p-1 rounded-xl overflow-x-auto no-scrollbar max-w-full">
            {[
              { id: 'chart', label: 'SuperChart' },
              { id: 'technicals', label: 'Technicals' },
              { id: 'orderbook', label: 'Order Depth' },
              { id: 'trades', label: 'Time & Sales' },
              { id: 'paperTrade', label: 'Paper Trading' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${
                  activeTab === tab.id
                    ? isDarkMode
                      ? 'bg-[#2962FF] text-white shadow-xs'
                      : 'bg-white text-[#191b24] shadow-xs'
                    : 'text-[#6A6D78] hover:text-black dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab 1: SuperChart Studio */}
        {activeTab === 'chart' && (
          <div className="px-4 sm:px-6 py-2 space-y-3">
            {/* Chart Toolbar Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
              {/* Timeframes */}
              <div className="flex items-center bg-[#F0F3FA] dark:bg-[#1e222d] p-1 rounded-xl">
                {(['1D', '5D', '1M', '6M', '1Y'] as const).map((tf) => (
                  <button
                    key={tf}
                    onClick={() => setTimeframe(tf)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all ${
                      timeframe === tf
                        ? isDarkMode
                          ? 'bg-[#2962FF] text-white'
                          : 'bg-white text-[#191b24] shadow-xs'
                        : 'text-[#6A6D78]'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>

              {/* Chart Style Toggle */}
              <div className="flex items-center bg-[#F0F3FA] dark:bg-[#1e222d] p-1 rounded-xl">
                <button
                  onClick={() => setChartType('candle')}
                  className={`p-1.5 px-2 rounded-lg text-xs font-semibold flex items-center gap-1 ${
                    chartType === 'candle'
                      ? isDarkMode
                        ? 'bg-[#2962FF] text-white'
                        : 'bg-white text-[#191b24] shadow-xs'
                      : 'text-[#6A6D78]'
                  }`}
                  title="Candlestick Chart"
                >
                  <CandlestickChart className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Candles</span>
                </button>
                <button
                  onClick={() => setChartType('line')}
                  className={`p-1.5 px-2 rounded-lg text-xs font-semibold flex items-center gap-1 ${
                    chartType === 'line'
                      ? isDarkMode
                        ? 'bg-[#2962FF] text-white'
                        : 'bg-white text-[#191b24] shadow-xs'
                      : 'text-[#6A6D78]'
                  }`}
                  title="Line Chart"
                >
                  <LineChartIcon className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Line</span>
                </button>
              </div>

              {/* Indicator Toggles */}
              <div className="flex items-center gap-1 text-[11px] font-bold">
                <button
                  onClick={() => setShowSMA20(!showSMA20)}
                  className={`px-2 py-1 rounded-lg border transition-all ${
                    showSMA20
                      ? 'bg-amber-400/20 border-amber-400 text-amber-500 font-bold'
                      : 'border-transparent text-[#6A6D78]'
                  }`}
                >
                  SMA 20
                </button>
                <button
                  onClick={() => setShowSMA50(!showSMA50)}
                  className={`px-2 py-1 rounded-lg border transition-all ${
                    showSMA50
                      ? 'bg-blue-400/20 border-blue-400 text-[#2962FF] font-bold'
                      : 'border-transparent text-[#6A6D78]'
                  }`}
                >
                  SMA 50
                </button>
                <button
                  onClick={() => setShowVolume(!showVolume)}
                  className={`px-2 py-1 rounded-lg border transition-all ${
                    showVolume
                      ? 'bg-emerald-400/20 border-emerald-400 text-[#089981] font-bold'
                      : 'border-transparent text-[#6A6D78]'
                  }`}
                >
                  Volume
                </button>
                <button
                  onClick={() => setShowRSI(!showRSI)}
                  className={`px-2 py-1 rounded-lg border transition-all ${
                    showRSI
                      ? 'bg-purple-400/20 border-purple-400 text-purple-500 font-bold'
                      : 'border-transparent text-[#6A6D78]'
                  }`}
                >
                  RSI 14
                </button>
              </div>
            </div>

            {/* Hover Inspection Ribbon */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-6 text-[11px] font-mono py-1 text-[#6A6D78] bg-[#F0F3FA]/50 dark:bg-[#181c27] px-3 py-1.5 rounded-lg">
              <span>Time: <strong className="text-current">{activePoint.time}</strong></span>
              <span>O: <strong className="text-current">{activePoint.open.toFixed(2)}</strong></span>
              <span>H: <strong className="text-[#089981]">{activePoint.high.toFixed(2)}</strong></span>
              <span>L: <strong className="text-[#F23645]">{activePoint.low.toFixed(2)}</strong></span>
              <span>C: <strong className="text-current">{activePoint.close.toFixed(2)}</strong></span>
              <span>Vol: <strong className="text-current">{activePoint.volume.toLocaleString()}</strong></span>
            </div>

            {/* Interactive SVG Chart Stage */}
            <div
              className="relative w-full h-[260px] sm:h-[300px] bg-[#f8f9fd] dark:bg-[#171b26] rounded-2xl border border-gray-100 dark:border-gray-800 p-2 overflow-hidden select-none"
              onMouseLeave={() => setHoveredPoint(null)}
            >
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                className="w-full h-full cursor-crosshair overflow-visible"
                preserveAspectRatio="none"
              >
                {/* Horizontal Price Grid Lines */}
                {[0.2, 0.4, 0.6, 0.8].map((ratio) => {
                  const y = chartHeight * ratio;
                  const price = maxPrice - (maxPrice - minPrice) * ratio;
                  return (
                    <g key={ratio}>
                      <line
                        x1="0"
                        y1={y}
                        x2={chartWidth}
                        y2={y}
                        stroke={isDarkMode ? '#242836' : '#e2e8f0'}
                        strokeDasharray="4 4"
                        strokeWidth="1"
                      />
                      <text
                        x={chartWidth - 8}
                        y={y - 4}
                        textAnchor="end"
                        fontSize="9"
                        fill="#787b86"
                        fontFamily="monospace"
                      >
                        {price.toFixed(2)}
                      </text>
                    </g>
                  );
                })}

                {/* Volume Histogram Bars (At base of chart) */}
                {showVolume &&
                  candles.map((candle, i) => {
                    const x = paddingX + i * candleSpacing;
                    const volHeight = (candle.volume / (maxVolume || 1)) * 45;
                    const isBull = candle.close >= candle.open;
                    return (
                      <rect
                        key={`vol-${i}`}
                        x={x - candleSpacing * 0.35}
                        y={chartHeight - volHeight - 2}
                        width={Math.max(2, candleSpacing * 0.7)}
                        height={volHeight}
                        fill={isBull ? '#089981' : '#F23645'}
                        opacity={0.3}
                        rx="0.5"
                      />
                    );
                  })}

                {/* Line Chart Area Mode */}
                {chartType === 'line' && (
                  <>
                    <defs>
                      <linearGradient id="modalAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2962FF" stopOpacity="0.25" />
                        <stop offset="100%" stopColor="#2962FF" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>
                    <path
                      d={`M ${candles
                        .map((c, i) => `${paddingX + i * candleSpacing},${getY(c.close)}`)
                        .join(' L ')} L ${paddingX + (candles.length - 1) * candleSpacing},${chartHeight} L ${paddingX},${chartHeight} Z`}
                      fill="url(#modalAreaGrad)"
                    />
                    <path
                      d={`M ${candles
                        .map((c, i) => `${paddingX + i * candleSpacing},${getY(c.close)}`)
                        .join(' L ')}`}
                      fill="none"
                      stroke="#2962FF"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </>
                )}

                {/* Candlestick Mode */}
                {chartType === 'candle' &&
                  candles.map((candle, i) => {
                    const x = paddingX + i * candleSpacing;
                    const isBull = candle.close >= candle.open;
                    const color = isBull ? '#089981' : '#F23645';
                    const highY = getY(candle.high);
                    const lowY = getY(candle.low);
                    const openY = getY(candle.open);
                    const closeY = getY(candle.close);
                    const bodyY = Math.min(openY, closeY);
                    const bodyHeight = Math.max(2, Math.abs(openY - closeY));
                    const candleWidth = Math.max(3, candleSpacing * 0.72);

                    return (
                      <g
                        key={i}
                        onMouseEnter={() => setHoveredPoint(candle)}
                        className="cursor-pointer transition-opacity hover:opacity-80"
                      >
                        {/* Upper/Lower Wick */}
                        <line
                          x1={x}
                          y1={highY}
                          x2={x}
                          y2={lowY}
                          stroke={color}
                          strokeWidth="1.2"
                        />
                        {/* Candle Body */}
                        <rect
                          x={x - candleWidth / 2}
                          y={bodyY}
                          width={candleWidth}
                          height={bodyHeight}
                          fill={color}
                          rx="1"
                        />
                      </g>
                    );
                  })}

                {/* SMA 20 Overlay (Yellow line) */}
                {showSMA20 && (
                  <path
                    d={`M ${sma20
                      .map((val, i) => (val !== null ? `${paddingX + i * candleSpacing},${getY(val)}` : ''))
                      .filter(Boolean)
                      .join(' L ')}`}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                )}

                {/* SMA 50 Overlay (Blue line) */}
                {showSMA50 && (
                  <path
                    d={`M ${sma50
                      .map((val, i) => (val !== null ? `${paddingX + i * candleSpacing},${getY(val)}` : ''))
                      .filter(Boolean)
                      .join(' L ')}`}
                    fill="none"
                    stroke="#2962FF"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                  />
                )}
              </svg>
            </div>

            {/* RSI Subplot (When enabled) */}
            {showRSI && (
              <div className="h-20 w-full bg-[#f8f9fd] dark:bg-[#171b26] rounded-xl border border-gray-100 dark:border-gray-800 p-2 relative select-none">
                <div className="absolute top-1.5 left-3 text-[10px] font-bold text-purple-500 flex items-center gap-2">
                  <span>RSI 14 (Relative Strength):</span>
                  <strong className="text-current">
                    {rsiValues[rsiValues.length - 1]?.toFixed(1) || '54.2'}
                  </strong>
                </div>
                <svg viewBox={`0 0 ${chartWidth} 60`} className="w-full h-full" preserveAspectRatio="none">
                  {/* Overbought 70 line */}
                  <line x1="0" y1="18" x2={chartWidth} y2="18" stroke="#f23645" strokeDasharray="3 3" strokeWidth="0.8" opacity="0.6" />
                  {/* Oversold 30 line */}
                  <line x1="0" y1="42" x2={chartWidth} y2="42" stroke="#089981" strokeDasharray="3 3" strokeWidth="0.8" opacity="0.6" />
                  {/* RSI Curve */}
                  <path
                    d={`M ${rsiValues
                      .map((val, i) => {
                        if (val === null) return '';
                        const y = 60 - (val / 100) * 55 - 2;
                        return `${paddingX + i * candleSpacing},${y}`;
                      })
                      .filter(Boolean)
                      .join(' L ')}`}
                    fill="none"
                    stroke="#a855f7"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Technical Rating & Gauges */}
        {activeTab === 'technicals' && (
          <div className="p-4 sm:p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Main Summary Gauge */}
              <div className="p-5 rounded-2xl border border-gray-100 dark:border-gray-800 bg-[#f8f9fd] dark:bg-[#171b26]">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-bold text-sm">Overall Summary</span>
                  <span
                    className={`px-3 py-0.5 rounded-full text-xs font-bold ${
                      asset.rating === 'Strong Buy'
                        ? 'bg-emerald-100 text-[#089981]'
                        : 'bg-blue-100 text-[#2962FF]'
                    }`}
                  >
                    {asset.rating || 'Buy'}
                  </span>
                </div>
                <div className="my-6">
                  <div className="h-3 rounded-full w-full bg-gradient-to-r from-[#F23645] via-amber-400 to-[#089981] relative">
                    <div
                      className="absolute top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 border-black shadow-lg transition-all"
                      style={{
                        left:
                          asset.rating === 'Strong Buy'
                            ? '85%'
                            : asset.rating === 'Buy'
                            ? '68%'
                            : asset.rating === 'Neutral'
                            ? '50%'
                            : '25%',
                      }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] font-bold text-[#6A6D78] uppercase mt-2">
                    <span>Strong Sell</span>
                    <span>Neutral</span>
                    <span>Strong Buy</span>
                  </div>
                </div>
                <p className="text-xs text-[#6A6D78] leading-relaxed">
                  Aggregated analysis of 26 technical indicators comprising 15 Moving Averages and 11 Oscillators.
                </p>
              </div>

              {/* Oscillators Breakdown */}
              <div className="p-5 rounded-2xl border border-gray-100 dark:border-gray-800 bg-[#f8f9fd] dark:bg-[#171b26]">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-bold text-sm">Oscillators</span>
                  <span className="text-xs font-bold text-[#089981]">Buy (7)</span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-gray-200 dark:border-gray-800">
                    <span className="text-[#6A6D78]">RSI (14)</span>
                    <span className="font-bold text-[#089981]">58.4 (Neutral)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-gray-200 dark:border-gray-800">
                    <span className="text-[#6A6D78]">MACD Level (12, 26)</span>
                    <span className="font-bold text-[#089981]">1.42 (Buy)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-gray-200 dark:border-gray-800">
                    <span className="text-[#6A6D78]">Stochastic %K (14, 3, 3)</span>
                    <span className="font-bold text-emerald-500">68.2 (Buy)</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#6A6D78]">Commodity Channel (CCI)</span>
                    <span className="font-bold text-[#089981]">112.5 (Buy)</span>
                  </div>
                </div>
              </div>

              {/* Moving Averages Breakdown */}
              <div className="p-5 rounded-2xl border border-gray-100 dark:border-gray-800 bg-[#f8f9fd] dark:bg-[#171b26]">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-bold text-sm">Moving Averages</span>
                  <span className="text-xs font-bold text-[#089981]">Strong Buy (13)</span>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between py-1 border-b border-gray-200 dark:border-gray-800">
                    <span className="text-[#6A6D78]">EMA 20</span>
                    <span className="font-bold text-[#089981]">Buy</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-gray-200 dark:border-gray-800">
                    <span className="text-[#6A6D78]">SMA 50</span>
                    <span className="font-bold text-[#089981]">Buy</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-gray-200 dark:border-gray-800">
                    <span className="text-[#6A6D78]">EMA 100</span>
                    <span className="font-bold text-[#089981]">Buy</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span className="text-[#6A6D78]">SMA 200</span>
                    <span className="font-bold text-[#089981]">Buy</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Order Depth Ladder */}
        {activeTab === 'orderbook' && (
          <div className="p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base">Level II Real-Time Order Depth</h3>
              <span className="text-xs text-[#6A6D78]">Live Bids vs Asks Order Ladder</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Bids Ladder */}
              <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-3">
                <div className="text-xs font-bold text-[#089981] mb-2 uppercase tracking-wider">
                  Bids (Buyers)
                </div>
                <div className="space-y-1 text-xs font-mono">
                  {[0.9995, 0.999, 0.9985, 0.998, 0.9975].map((factor, idx) => (
                    <div key={idx} className="flex justify-between items-center py-1 px-2 rounded bg-emerald-500/10">
                      <span className="text-[#089981] font-bold">
                        ${(asset.price * factor).toFixed(2)}
                      </span>
                      <span className="text-[#6A6D78]">{(1200 * (idx + 1)).toLocaleString()} lots</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Asks Ladder */}
              <div className="rounded-xl border border-gray-200 dark:border-gray-800 p-3">
                <div className="text-xs font-bold text-[#F23645] mb-2 uppercase tracking-wider">
                  Asks (Sellers)
                </div>
                <div className="space-y-1 text-xs font-mono">
                  {[1.0005, 1.001, 1.0015, 1.002, 1.0025].map((factor, idx) => (
                    <div key={idx} className="flex justify-between items-center py-1 px-2 rounded bg-rose-500/10">
                      <span className="text-[#F23645] font-bold">
                        ${(asset.price * factor).toFixed(2)}
                      </span>
                      <span className="text-[#6A6D78]">{(1100 * (idx + 1)).toLocaleString()} lots</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Time & Sales (Live Trades Stream) */}
        {activeTab === 'trades' && (
          <div className="p-4 sm:p-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#089981] animate-ping" />
                Live Time & Sales Execution Feed
              </h3>
              <span className="text-xs text-[#6A6D78]">Continuous trade ticks</span>
            </div>

            <div className="rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-[#F0F3FA] dark:bg-[#1e222d] text-[#6A6D78] uppercase text-[10px]">
                  <tr>
                    <th className="py-2.5 px-4">Time</th>
                    <th className="py-2.5 px-4 text-right">Price ({asset.currency})</th>
                    <th className="py-2.5 px-4 text-right">Size (Shares)</th>
                    <th className="py-2.5 px-4 text-center">Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {liveTrades.map((trade) => (
                    <tr
                      key={trade.id}
                      className={trade.side === 'buy' ? 'bg-emerald-500/5' : 'bg-rose-500/5'}
                    >
                      <td className="py-2 px-4 text-[#6A6D78]">{trade.time}</td>
                      <td
                        className={`py-2 px-4 text-right font-bold ${
                          trade.side === 'buy' ? 'text-[#089981]' : 'text-[#F23645]'
                        }`}
                      >
                        {trade.price.toFixed(asset.price < 2 ? 4 : 2)}
                      </td>
                      <td className="py-2 px-4 text-right">{trade.size.toLocaleString()}</td>
                      <td className="py-2 px-4 text-center">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                            trade.side === 'buy'
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-[#089981]'
                              : 'bg-rose-100 dark:bg-rose-950 text-[#F23645]'
                          }`}
                        >
                          {trade.side}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab 5: Paper Trading Simulator */}
        {activeTab === 'paperTrade' && (
          <div className="p-4 sm:p-6 space-y-6">
            {orderSuccessMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
                <CheckCircle className="w-4 h-4 text-emerald-500" />
                <span>{orderSuccessMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Order Entry Box */}
              <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-[#f8f9fd] dark:bg-[#171b26] space-y-4">
                <h4 className="font-bold text-sm uppercase tracking-wider text-[#6A6D78]">
                  Simulated Order Entry
                </h4>

                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-medium text-[#6A6D78] block mb-1">
                      Order Quantity (Shares/Contracts)
                    </label>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setOrderShares(Math.max(1, orderShares - 5))}
                        className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <input
                        type="number"
                        min="1"
                        value={orderShares}
                        onChange={(e) => setOrderShares(Math.max(1, parseInt(e.target.value) || 1))}
                        className="flex-grow text-center font-bold text-base py-2 rounded-xl border bg-white dark:bg-[#131722] border-gray-300 dark:border-gray-700"
                      />
                      <button
                        onClick={() => setOrderShares(orderShares + 5)}
                        className="p-2 rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#F0F3FA] dark:bg-[#1e222d] text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-[#6A6D78]">Execution Price:</span>
                      <span className="font-bold font-mono">${asset.price.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#6A6D78]">Estimated Total:</span>
                      <span className="font-bold font-mono text-sm text-[#2962FF]">
                        ${(orderShares * asset.price).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Buy / Sell Buttons */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <button
                      onClick={handleBuy}
                      className="py-3 rounded-xl bg-[#089981] hover:bg-[#07856e] text-white font-extrabold text-sm transition-all shadow-sm active:scale-98 cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <ArrowUpRight className="w-4 h-4" /> Buy Market
                    </button>
                    <button
                      onClick={handleSell}
                      disabled={!userPosition || userPosition.shares <= 0}
                      className={`py-3 rounded-xl font-extrabold text-sm transition-all shadow-sm flex items-center justify-center gap-1.5 ${
                        userPosition && userPosition.shares > 0
                          ? 'bg-[#F23645] hover:bg-[#d62837] text-white cursor-pointer active:scale-98'
                          : 'bg-gray-300 dark:bg-gray-800 text-gray-400 cursor-not-allowed'
                      }`}
                    >
                      <ArrowDownRight className="w-4 h-4" /> Sell Market
                    </button>
                  </div>
                </div>
              </div>

              {/* Current Position & Paper Account Stats */}
              <div className="p-5 rounded-2xl border border-gray-200 dark:border-gray-800 bg-[#f8f9fd] dark:bg-[#171b26] space-y-4">
                <h4 className="font-bold text-sm uppercase tracking-wider text-[#6A6D78]">
                  My Position in {asset.symbol}
                </h4>

                {userPosition && userPosition.shares > 0 ? (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-xl bg-[#F0F3FA] dark:bg-[#1e222d]">
                        <div className="text-[11px] text-[#6A6D78]">Shares Owned</div>
                        <div className="font-bold text-base tnum">{userPosition.shares}</div>
                      </div>
                      <div className="p-3 rounded-xl bg-[#F0F3FA] dark:bg-[#1e222d]">
                        <div className="text-[11px] text-[#6A6D78]">Avg Entry Price</div>
                        <div className="font-bold text-base tnum">${userPosition.avgBuyPrice.toFixed(2)}</div>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#F0F3FA] dark:bg-[#1e222d] space-y-1">
                      <div className="text-xs text-[#6A6D78]">Unrealized Profit & Loss</div>
                      <div
                        className={`text-xl font-black tnum ${
                          positionPnL >= 0 ? 'text-[#089981]' : 'text-[#F23645]'
                        }`}
                      >
                        {positionPnL >= 0 ? '+' : ''}${positionPnL.toFixed(2)} (
                        {positionPnLPercent >= 0 ? '+' : ''}
                        {positionPnLPercent.toFixed(2)}%)
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-[#6A6D78]">
                    <Activity className="w-8 h-8 mx-auto mb-2 opacity-30" />
                    <p className="text-sm font-semibold">No open positions in {asset.symbol}</p>
                    <p className="text-xs mt-1">Use the Buy button on the left to open a paper trade.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Fundamentals & Key Stats Footer Bar */}
        <div className="p-4 sm:p-6 border-t border-gray-100 dark:border-gray-800 bg-[#f8f9fd]/50 dark:bg-[#171b26]/50">
          <h4 className="font-bold text-xs text-[#6A6D78] uppercase tracking-wider mb-3">
            Key Financial Statistics
          </h4>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            <div className="p-2.5 rounded-xl bg-white dark:bg-[#131722] border border-gray-100 dark:border-gray-800">
              <div className="text-[10px] text-[#6A6D78]">Prev Close</div>
              <div className="font-bold text-xs sm:text-sm tnum">
                {asset.currencySymbol}{asset.prevClose.toFixed(2)}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-white dark:bg-[#131722] border border-gray-100 dark:border-gray-800">
              <div className="text-[10px] text-[#6A6D78]">Open</div>
              <div className="font-bold text-xs sm:text-sm tnum">
                {asset.currencySymbol}{asset.openPrice.toFixed(2)}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-white dark:bg-[#131722] border border-gray-100 dark:border-gray-800">
              <div className="text-[10px] text-[#6A6D78]">24h Range</div>
              <div className="font-bold text-[11px] tnum">
                {asset.low24h.toFixed(2)} - {asset.high24h.toFixed(2)}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-white dark:bg-[#131722] border border-gray-100 dark:border-gray-800">
              <div className="text-[10px] text-[#6A6D78]">52-Wk Range</div>
              <div className="font-bold text-[11px] tnum">
                {asset.low52w || 'N/A'} - {asset.high52w || 'N/A'}
              </div>
            </div>
            <div className="p-2.5 rounded-xl bg-white dark:bg-[#131722] border border-gray-100 dark:border-gray-800">
              <div className="text-[10px] text-[#6A6D78]">Market Cap</div>
              <div className="font-bold text-xs sm:text-sm tnum">{asset.marketCap || 'N/A'}</div>
            </div>
            <div className="p-2.5 rounded-xl bg-white dark:bg-[#131722] border border-gray-100 dark:border-gray-800">
              <div className="text-[10px] text-[#6A6D78]">P/E Ratio</div>
              <div className="font-bold text-xs sm:text-sm tnum">{asset.peRatio ? `${asset.peRatio}x` : '—'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
