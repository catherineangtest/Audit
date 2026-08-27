import React from 'react';
import { ArrowUpRight, ArrowDownRight, TrendingUp } from 'lucide-react';
import { MarketAsset } from '../types';

interface TickerTapeProps {
  assets: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
  isDarkMode: boolean;
  tickUpdates?: Record<string, 'up' | 'down'>;
}

export const TickerTape: React.FC<TickerTapeProps> = ({
  assets,
  onSelectAsset,
  isDarkMode,
  tickUpdates = {},
}) => {
  // Key benchmark instruments for marquee ticker tape
  const tapeSymbols = ['SPX', 'NDX', 'DJI', 'BTC/USD', 'ETH/USD', 'NVDA', 'AAPL', 'GC1!', 'CL1!', 'EUR/USD', 'US10Y'];
  
  const tapeAssets = assets
    .filter((a) => tapeSymbols.includes(a.symbol) || tapeSymbols.includes(a.id.toUpperCase()))
    .slice(0, 12);

  // Duplicate for seamless infinite marquee loop
  const marqueeItems = [...tapeAssets, ...tapeAssets];

  return (
    <div
      id="ticker-tape-container"
      className={`w-full overflow-hidden border-y text-xs select-none transition-colors ${
        isDarkMode
          ? 'bg-[#181c27] border-[#2a2e39] text-[#d1d4dc]'
          : 'bg-[#ffffff] border-[#E0E3EB] text-[#191b24]'
      }`}
    >
      <div className="flex items-center">
        {/* Left static label */}
        <div
          className={`flex items-center gap-1.5 px-3 py-1.5 font-bold uppercase tracking-wider text-[10px] z-10 flex-shrink-0 shadow-sm border-r ${
            isDarkMode
              ? 'bg-[#131722] border-[#2a2e39] text-[#2962FF]'
              : 'bg-[#F0F3FA] border-[#E0E3EB] text-[#0049db]'
          }`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-[#089981] animate-pulse" />
          <span>Markets Live</span>
        </div>

        {/* Scrolling marquee */}
        <div className="flex overflow-x-auto no-scrollbar py-1.5 px-2 gap-4 animate-ticker hover:[animation-play-state:paused] whitespace-nowrap">
          {marqueeItems.map((asset, index) => {
            const isPositive = asset.changePercent >= 0;
            const isTicking = tickUpdates[asset.id];

            return (
              <button
                key={`${asset.id}-${index}`}
                onClick={() => onSelectAsset(asset)}
                className={`inline-flex items-center gap-2 px-2.5 py-0.5 rounded-md text-xs transition-all cursor-pointer flex-shrink-0 ${
                  isDarkMode
                    ? 'hover:bg-[#2a2e39]/80'
                    : 'hover:bg-[#F0F3FA]'
                } ${
                  isTicking === 'up'
                    ? 'flash-up'
                    : isTicking === 'down'
                    ? 'flash-down'
                    : ''
                }`}
              >
                <span className="font-extrabold text-[11px] tracking-tight">{asset.symbol}</span>
                <span className="font-semibold tnum text-[11px]">
                  {asset.currencySymbol}
                  {asset.price.toLocaleString('en-US', {
                    minimumFractionDigits: asset.price < 2 ? 4 : 2,
                    maximumFractionDigits: asset.price < 2 ? 4 : 2,
                  })}
                </span>
                <span
                  className={`inline-flex items-center text-[10px] font-bold tnum ${
                    isPositive ? 'text-[#089981]' : 'text-[#F23645]'
                  }`}
                >
                  {isPositive ? (
                    <ArrowUpRight className="w-3 h-3 stroke-[2.5]" />
                  ) : (
                    <ArrowDownRight className="w-3 h-3 stroke-[2.5]" />
                  )}
                  {isPositive ? '+' : ''}
                  {asset.changePercent.toFixed(2)}%
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
