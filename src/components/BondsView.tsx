import React, { useState } from 'react';
import { MarketAsset } from '../types';
import { Sparkline } from './Sparkline';
import { Star, ArrowUpRight, ArrowDownRight, Activity } from 'lucide-react';

interface BondsViewProps {
  assets: MarketAsset[];
  isCorporate?: boolean;
  isDarkMode: boolean;
  onSelectAsset: (asset: MarketAsset) => void;
  watchlist: string[];
  onToggleWatchlist: (id: string) => void;
  tickUpdates?: Record<string, 'up' | 'down'>;
}

export const BondsView: React.FC<BondsViewProps> = ({
  assets,
  isCorporate = false,
  isDarkMode,
  onSelectAsset,
  watchlist,
  onToggleWatchlist,
  tickUpdates = {},
}) => {
  // Yield curve simulation points
  const yieldCurve = [
    { tenor: '1M', rate: 4.82 },
    { tenor: '3M', rate: 4.75 },
    { tenor: '6M', rate: 4.58 },
    { tenor: '1Y', rate: 4.35 },
    { tenor: '2Y', rate: 4.11 },
    { tenor: '5Y', rate: 4.02 },
    { tenor: '10Y', rate: 4.24 },
    { tenor: '20Y', rate: 4.56 },
    { tenor: '30Y', rate: 4.51 },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* Visual Yield Curve (For Sovereign Bonds) */}
      {!isCorporate && (
        <div
          className={`rounded-2xl border p-4 sm:p-6 transition-colors ${
            isDarkMode ? 'bg-[#1e222d] border-[#2a2e39]' : 'bg-white border-[#E0E3EB]'
          }`}
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-base sm:text-lg flex items-center gap-2">
                <Activity className="w-5 h-5 text-[#2962FF]" />
                US Treasury Benchmark Yield Curve
              </h3>
              <p className="text-xs text-[#6A6D78]">Current Term Structure of Interest Rates (1M to 30Y)</p>
            </div>
            <div className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 dark:bg-blue-950/40 text-[#2962FF]">
              10Y - 2Y Spread: +13 bps (Normalizing)
            </div>
          </div>

          {/* Simple Clean Yield Curve Chart */}
          <div className="h-44 sm:h-52 w-full flex flex-col justify-end pt-4">
            <div className="h-full flex items-end justify-between gap-2 sm:gap-4 px-2 sm:px-6 border-b border-gray-200 dark:border-gray-800">
              {yieldCurve.map((point) => {
                const min = 3.5;
                const max = 5.2;
                const heightPercent = ((point.rate - min) / (max - min)) * 80 + 15;
                return (
                  <div key={point.tenor} className="flex-1 flex flex-col items-center gap-2 group">
                    <span className="text-[11px] font-bold opacity-0 group-hover:opacity-100 transition-opacity text-[#2962FF] tnum">
                      {point.rate.toFixed(2)}%
                    </span>
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className="w-full max-w-[28px] rounded-t-lg bg-gradient-to-t from-[#0049db] to-[#2962FF] opacity-80 group-hover:opacity-100 group-hover:brightness-110 transition-all cursor-pointer shadow-xs"
                    />
                    <span className="text-xs font-bold text-[#6A6D78] mt-1">{point.tenor}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Bond Securities Table */}
      <div
        className={`rounded-2xl border p-4 sm:p-6 transition-colors ${
          isDarkMode ? 'bg-[#1e222d] border-[#2a2e39]' : 'bg-white border-[#E0E3EB]'
        }`}
      >
        <div className="pb-4 border-b border-gray-100 dark:border-gray-800">
          <h3 className="font-bold text-lg">
            {isCorporate ? 'Corporate Bond Funds & Spreads' : 'Global Sovereign Debt Benchmarks'}
          </h3>
          <p className="text-xs text-[#6A6D78]">
            {isCorporate
              ? 'Investment-grade, high-yield, and emerging market debt ETFs'
              : 'Benchmark 10-year and key tenor sovereign bond yields'}
          </p>
        </div>

        <div className="overflow-x-auto custom-scrollbar pt-2">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#6A6D78] border-b border-gray-100 dark:border-gray-800">
                <th className="py-3 px-3 w-10"></th>
                <th className="py-3 px-3">Security / Tenor</th>
                <th className="py-3 px-3 text-right">Yield / Price</th>
                <th className="py-3 px-3 text-right">Daily Change</th>
                <th className="py-3 px-3 text-right">Maturity / AUM</th>
                <th className="py-3 px-3 text-center">Trend</th>
                <th className="py-3 px-3 text-center">Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800/60 text-sm">
              {assets.map((asset) => {
                const isPositive = asset.changePercent >= 0;
                const isTicking = tickUpdates[asset.id];
                const isWatchlisted = watchlist.includes(asset.id);

                return (
                  <tr
                    key={asset.id}
                    onClick={() => onSelectAsset(asset)}
                    className={`group hover:bg-[#F0F3FA]/70 dark:hover:bg-[#2a2e39]/50 transition-colors cursor-pointer ${
                      isTicking === 'up' ? 'flash-up' : isTicking === 'down' ? 'flash-down' : ''
                    }`}
                  >
                    <td className="py-3.5 px-3">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWatchlist(asset.id);
                        }}
                        className="text-gray-400 hover:text-amber-400 transition-colors"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            isWatchlisted ? 'fill-amber-400 text-amber-400' : 'opacity-40 hover:opacity-100'
                          }`}
                        />
                      </button>
                    </td>

                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-3">
                        {asset.badge && (
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-[11px] flex-shrink-0"
                            style={{
                              backgroundColor: asset.badge.bgColor,
                              color: asset.badge.textColor || '#FFFFFF',
                            }}
                          >
                            {asset.badge.text}
                          </div>
                        )}
                        <div>
                          <div className="font-bold group-hover:text-[#0049db] dark:group-hover:text-[#2962FF] transition-colors">
                            {asset.symbol}
                          </div>
                          <div className="text-xs text-[#6A6D78]">{asset.name}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-right font-bold tnum text-base">
                      {asset.yieldRate
                        ? `${asset.yieldRate.toFixed(2)}%`
                        : `${asset.currencySymbol}${asset.price.toFixed(2)}`}
                    </td>

                    <td className="py-3.5 px-3 text-right font-semibold tnum">
                      <span
                        className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-md text-xs ${
                          isPositive
                            ? 'text-[#089981] bg-emerald-50 dark:bg-emerald-950/40'
                            : 'text-[#F23645] bg-rose-50 dark:bg-rose-950/40'
                        }`}
                      >
                        {isPositive ? '+' : ''}
                        {asset.changePercent.toFixed(2)}%
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-right text-xs tnum text-[#6A6D78]">
                      {asset.maturity || asset.aum || 'N/A'}
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <div className="flex justify-center">
                        <Sparkline data={asset.sparkline} isPositive={isPositive} width={80} height={26} />
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          asset.rating === 'Strong Buy' || asset.rating === 'Buy'
                            ? 'bg-emerald-100 dark:bg-emerald-900/40 text-[#089981]'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
                        }`}
                      >
                        {asset.rating || 'Neutral'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
