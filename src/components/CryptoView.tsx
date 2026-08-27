import React, { useState } from 'react';
import { MarketAsset } from '../types';
import { Sparkline } from './Sparkline';
import { Star, ArrowUpRight, ArrowDownRight, Flame, ShieldAlert, Cpu } from 'lucide-react';

interface CryptoViewProps {
  assets: MarketAsset[];
  isDarkMode: boolean;
  onSelectAsset: (asset: MarketAsset) => void;
  watchlist: string[];
  onToggleWatchlist: (id: string) => void;
  tickUpdates?: Record<string, 'up' | 'down'>;
}

export const CryptoView: React.FC<CryptoViewProps> = ({
  assets,
  isDarkMode,
  onSelectAsset,
  watchlist,
  onToggleWatchlist,
  tickUpdates = {},
}) => {
  return (
    <div className="flex flex-col gap-6">
      {/* Crypto Macro Metrics Ribbon */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
        <div
          className={`p-4 rounded-2xl border transition-colors ${
            isDarkMode ? 'bg-[#1e222d] border-[#2a2e39]' : 'bg-white border-[#E0E3EB]'
          }`}
        >
          <div className="text-xs font-semibold text-[#6A6D78]">Total Crypto Market Cap</div>
          <div className="text-xl sm:text-2xl font-black mt-1">$2.38 Trillion</div>
          <div className="text-xs font-bold text-[#089981] flex items-center gap-1 mt-0.5">
            <ArrowUpRight className="w-3 h-3" /> +2.4% today
          </div>
        </div>

        <div
          className={`p-4 rounded-2xl border transition-colors ${
            isDarkMode ? 'bg-[#1e222d] border-[#2a2e39]' : 'bg-white border-[#E0E3EB]'
          }`}
        >
          <div className="text-xs font-semibold text-[#6A6D78]">24h Total Volume</div>
          <div className="text-xl sm:text-2xl font-black mt-1">$84.6 Billion</div>
          <div className="text-xs text-[#6A6D78] mt-0.5">Spot & Perpetuals</div>
        </div>

        <div
          className={`p-4 rounded-2xl border transition-colors ${
            isDarkMode ? 'bg-[#1e222d] border-[#2a2e39]' : 'bg-white border-[#E0E3EB]'
          }`}
        >
          <div className="text-xs font-semibold text-[#6A6D78] flex items-center gap-1">
            <Cpu className="w-3.5 h-3.5 text-amber-500" /> BTC Dominance
          </div>
          <div className="text-xl sm:text-2xl font-black mt-1">58.4%</div>
          <div className="text-xs text-[#6A6D78] mt-0.5">ETH Dominance: 13.8%</div>
        </div>

        <div
          className={`p-4 rounded-2xl border transition-colors ${
            isDarkMode ? 'bg-[#1e222d] border-[#2a2e39]' : 'bg-white border-[#E0E3EB]'
          }`}
        >
          <div className="text-xs font-semibold text-[#6A6D78] flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 text-orange-500" /> Fear & Greed Index
          </div>
          <div className="text-xl sm:text-2xl font-black mt-1 text-emerald-500">71 / 100</div>
          <div className="text-xs font-bold text-emerald-500 mt-0.5">Greed Territory</div>
        </div>
      </div>

      {/* Crypto Asset Table */}
      <div
        className={`rounded-2xl border p-4 sm:p-6 transition-colors ${
          isDarkMode ? 'bg-[#1e222d] border-[#2a2e39]' : 'bg-white border-[#E0E3EB]'
        }`}
      >
        <div className="overflow-x-auto custom-scrollbar">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#6A6D78] border-b border-gray-100 dark:border-gray-800">
                <th className="py-3 px-3 w-10"></th>
                <th className="py-3 px-3">Asset</th>
                <th className="py-3 px-3 text-right">Price (USD)</th>
                <th className="py-3 px-3 text-right">24h Change</th>
                <th className="py-3 px-3 text-right">24h High / Low</th>
                <th className="py-3 px-3 text-right">Market Cap</th>
                <th className="py-3 px-3 text-center">7D Sparkline</th>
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
                        {asset.badge ? (
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs flex-shrink-0"
                            style={{
                              backgroundColor: asset.badge.bgColor,
                              color: asset.badge.textColor || '#FFFFFF',
                            }}
                          >
                            {asset.badge.text}
                          </div>
                        ) : (
                          <div className="w-8 h-8 rounded-full bg-orange-500 text-white font-bold text-xs flex items-center justify-center">
                            {asset.symbol.substring(0, 3)}
                          </div>
                        )}
                        <div>
                          <div className="font-bold group-hover:text-[#0049db] dark:group-hover:text-[#2962FF] transition-colors">
                            {asset.name}
                          </div>
                          <div className="text-xs text-[#6A6D78] font-mono">{asset.symbol}</div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-right font-bold tnum text-base">
                      ${asset.price.toLocaleString('en-US', {
                        minimumFractionDigits: asset.price < 1 ? 4 : 2,
                      })}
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
                      <div>H: ${asset.high24h.toLocaleString()}</div>
                      <div>L: ${asset.low24h.toLocaleString()}</div>
                    </td>

                    <td className="py-3.5 px-3 text-right text-xs tnum font-semibold text-[#6A6D78]">
                      {asset.marketCap || 'N/A'}
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <div className="flex justify-center">
                        <Sparkline data={asset.sparkline} isPositive={isPositive} width={80} height={26} />
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-center">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          asset.rating === 'Strong Buy'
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
