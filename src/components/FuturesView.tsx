import React from 'react';
import { MarketAsset } from '../types';
import { Sparkline } from './Sparkline';
import { Star, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface FuturesViewProps {
  assets: MarketAsset[];
  isDarkMode: boolean;
  onSelectAsset: (asset: MarketAsset) => void;
  watchlist: string[];
  onToggleWatchlist: (id: string) => void;
  tickUpdates?: Record<string, 'up' | 'down'>;
}

export const FuturesView: React.FC<FuturesViewProps> = ({
  assets,
  isDarkMode,
  onSelectAsset,
  watchlist,
  onToggleWatchlist,
  tickUpdates = {},
}) => {
  return (
    <div className="flex flex-col gap-6">
      <div
        className={`rounded-2xl border p-4 sm:p-6 transition-colors ${
          isDarkMode ? 'bg-[#1e222d] border-[#2a2e39]' : 'bg-white border-[#E0E3EB]'
        }`}
      >
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800">
          <div>
            <h3 className="font-bold text-lg">Commodities, Energy & Index Futures</h3>
            <p className="text-xs text-[#6A6D78]">Front-month active settlement contracts with continuous pricing</p>
          </div>
        </div>

        <div className="overflow-x-auto custom-scrollbar pt-2">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#6A6D78] border-b border-gray-100 dark:border-gray-800">
                <th className="py-3 px-3 w-10"></th>
                <th className="py-3 px-3">Contract</th>
                <th className="py-3 px-3">Sector</th>
                <th className="py-3 px-3 text-right">Settlement Price</th>
                <th className="py-3 px-3 text-right">Daily Change</th>
                <th className="py-3 px-3 text-right">24h Range</th>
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
                      <div className="font-bold group-hover:text-[#0049db] dark:group-hover:text-[#2962FF] transition-colors">
                        {asset.name}
                      </div>
                      <div className="text-xs text-[#6A6D78] font-mono">{asset.symbol}</div>
                    </td>

                    <td className="py-3.5 px-3">
                      <span className="text-xs px-2 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300">
                        {asset.sector || 'Commodity'}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-right font-bold tnum">
                      ${asset.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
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
                      ${asset.low24h.toFixed(2)} — ${asset.high24h.toFixed(2)}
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
                            : asset.rating === 'Sell'
                            ? 'bg-rose-100 dark:bg-rose-900/40 text-[#F23645]'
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
