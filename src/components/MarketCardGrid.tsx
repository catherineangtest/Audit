import React from 'react';
import { MarketAsset } from '../types';
import { Sparkline } from './Sparkline';
import { ArrowUpRight, ArrowDownRight, Star, ExternalLink } from 'lucide-react';

interface MarketCardGridProps {
  assets: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
  isDarkMode: boolean;
  watchlist: string[];
  onToggleWatchlist: (id: string) => void;
  tickUpdates?: Record<string, 'up' | 'down'>;
}

export const MarketCardGrid: React.FC<MarketCardGridProps> = ({
  assets,
  onSelectAsset,
  isDarkMode,
  watchlist,
  onToggleWatchlist,
  tickUpdates = {},
}) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {assets.map((asset) => {
        const isPositive = asset.changePercent >= 0;
        const isTicking = tickUpdates[asset.id];
        const isWatchlisted = watchlist.includes(asset.id);

        return (
          <div
            key={asset.id}
            onClick={() => onSelectAsset(asset)}
            className={`rounded-2xl p-4 sm:p-5 border transition-all duration-200 cursor-pointer group shadow-xs hover:shadow-md flex flex-col justify-between gap-3 select-none ${
              isDarkMode
                ? 'bg-[#1e222d] border-[#2a2e39] hover:border-[#434651]'
                : 'bg-white border-[#E0E3EB] hover:border-[#b2b5be]'
            } ${
              isTicking === 'up'
                ? 'flash-up ring-1 ring-[#089981]'
                : isTicking === 'down'
                ? 'flash-down ring-1 ring-[#F23645]'
                : ''
            }`}
          >
            {/* Top row: Badge, Symbol, Star */}
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                {asset.badge ? (
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs text-white flex-shrink-0 shadow-xs group-hover:scale-105 transition-transform"
                    style={{ backgroundColor: asset.badge.bgColor }}
                  >
                    {asset.badge.text}
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-[#2962FF] text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                    {asset.symbol.substring(0, 3)}
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-black text-base group-hover:text-[#0049db] dark:group-hover:text-[#2962FF] transition-colors ${
                        isDarkMode ? 'text-white' : 'text-[#191b24]'
                      }`}
                    >
                      {asset.symbol}
                    </span>
                    <span className="text-[10px] uppercase font-bold text-[#6A6D78]">
                      {asset.currency}
                    </span>
                  </div>
                  <div className="text-xs text-[#6A6D78] truncate max-w-[160px]">
                    {asset.name}
                  </div>
                </div>
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleWatchlist(asset.id);
                }}
                className="p-1 text-gray-400 hover:text-amber-400 transition-colors"
                title={isWatchlisted ? 'Remove from Watchlist' : 'Add to Watchlist'}
              >
                <Star
                  className={`w-4 h-4 ${
                    isWatchlisted ? 'fill-amber-400 text-amber-400' : 'opacity-40'
                  }`}
                />
              </button>
            </div>

            {/* Middle row: Price & Sparkline */}
            <div className="flex items-end justify-between pt-1">
              <div>
                <div className="text-xl font-black tnum">
                  {asset.currencySymbol}
                  {asset.price.toLocaleString('en-US', {
                    minimumFractionDigits: asset.price < 2 ? 4 : 2,
                    maximumFractionDigits: asset.price < 2 ? 4 : 2,
                  })}
                </div>
                <div
                  className={`flex items-center gap-1 text-xs font-bold tnum mt-0.5 ${
                    isPositive ? 'text-[#089981]' : 'text-[#F23645]'
                  }`}
                >
                  {isPositive ? (
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isPositive ? '+' : ''}
                    {asset.changePercent.toFixed(2)}% ({isPositive ? '+' : ''}
                    {asset.change.toFixed(2)})
                  </span>
                </div>
              </div>

              <div className="w-28 h-10">
                <Sparkline
                  data={asset.sparkline}
                  isPositive={isPositive}
                  width={110}
                  height={38}
                />
              </div>
            </div>

            {/* Bottom Row: 24h range & technical rating */}
            <div className="pt-2.5 border-t border-gray-100 dark:border-gray-800/80 flex items-center justify-between text-[11px] text-[#6A6D78]">
              <span>
                24h: {asset.low24h.toFixed(2)} - {asset.high24h.toFixed(2)}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full font-bold ${
                  asset.rating === 'Strong Buy'
                    ? 'bg-emerald-100 dark:bg-emerald-950 text-[#089981]'
                    : asset.rating === 'Buy'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-[#089981]'
                    : asset.rating === 'Sell' || asset.rating === 'Strong Sell'
                    ? 'bg-rose-100 dark:bg-rose-950 text-[#F23645]'
                    : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
                }`}
              >
                {asset.rating || 'Neutral'}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
};
