import React, { useState, useMemo } from 'react';
import { MarketAsset } from '../types';
import { Sparkline } from './Sparkline';
import { Search, Star, ArrowUpRight, ArrowDownRight, SlidersHorizontal } from 'lucide-react';

interface StocksViewProps {
  assets: MarketAsset[];
  categoryTitle: string;
  isDarkMode: boolean;
  onSelectAsset: (asset: MarketAsset) => void;
  watchlist: string[];
  onToggleWatchlist: (id: string) => void;
  tickUpdates?: Record<string, 'up' | 'down'>;
}

export const StocksView: React.FC<StocksViewProps> = ({
  assets,
  categoryTitle,
  isDarkMode,
  onSelectAsset,
  watchlist,
  onToggleWatchlist,
  tickUpdates = {},
}) => {
  const [selectedSector, setSelectedSector] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<'marketCap' | 'changePercent' | 'price' | 'volume'>('marketCap');

  const sectors = useMemo(() => {
    const list = new Set<string>();
    assets.forEach((a) => {
      if (a.sector) list.add(a.sector);
    });
    return ['All', ...Array.from(list)];
  }, [assets]);

  const filtered = useMemo(() => {
    return assets.filter((a) => {
      const matchSector = selectedSector === 'All' || a.sector === selectedSector;
      const matchSearch =
        a.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchSector && matchSearch;
    });
  }, [assets, selectedSector, searchQuery]);

  return (
    <div className="flex flex-col gap-6">
      {/* Top Sector Highlights Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {assets.slice(0, 4).map((asset) => {
          const isPositive = asset.changePercent >= 0;
          return (
            <div
              key={asset.id}
              onClick={() => onSelectAsset(asset)}
              className={`p-4 rounded-2xl border transition-all cursor-pointer group shadow-xs hover:shadow-md ${
                isDarkMode
                  ? 'bg-[#1e222d] border-[#2a2e39] hover:border-[#434651]'
                  : 'bg-white border-[#E0E3EB] hover:border-[#b2b5be]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base sm:text-lg group-hover:text-[#0049db] dark:group-hover:text-[#2962FF] transition-colors">
                    {asset.symbol}
                  </span>
                  <span className="text-xs px-2 py-0.5 rounded-md bg-[#F0F3FA] dark:bg-[#131722] text-[#6A6D78]">
                    {asset.sector || 'Equities'}
                  </span>
                </div>
                <div
                  className={`flex items-center gap-0.5 text-xs font-bold ${
                    isPositive ? 'text-[#089981]' : 'text-[#F23645]'
                  }`}
                >
                  {isPositive ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
                  <span>{isPositive ? '+' : ''}{asset.changePercent.toFixed(2)}%</span>
                </div>
              </div>

              <div className="flex items-end justify-between">
                <div>
                  <div className="text-xl font-bold tnum">
                    {asset.currencySymbol}{asset.price.toFixed(2)}
                  </div>
                  <div className="text-xs text-[#6A6D78] mt-0.5">Cap: {asset.marketCap || 'N/A'}</div>
                </div>
                <Sparkline data={asset.sparkline} isPositive={isPositive} width={80} height={28} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Stock Screener Container */}
      <div
        className={`rounded-2xl border p-4 sm:p-6 transition-colors ${
          isDarkMode ? 'bg-[#1e222d] border-[#2a2e39]' : 'bg-white border-[#E0E3EB]'
        }`}
      >
        {/* Controls */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 pb-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-1 overflow-x-auto max-w-full pb-1 no-scrollbar">
            {sectors.map((sec) => (
              <button
                key={sec}
                onClick={() => setSelectedSector(sec)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  selectedSector === sec
                    ? isDarkMode
                      ? 'bg-[#2962FF] text-white'
                      : 'bg-[#191b24] text-white'
                    : isDarkMode
                    ? 'text-[#9db2d4] hover:bg-[#131722]'
                    : 'text-[#6A6D78] hover:bg-[#F0F3FA]'
                }`}
              >
                {sec}
              </button>
            ))}
          </div>

          <div className="relative w-full md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-[#6A6D78]" />
            <input
              type="text"
              placeholder={`Search ${categoryTitle}...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-9 pr-3 py-1.5 rounded-xl text-xs sm:text-sm border focus:outline-none focus:ring-1 focus:ring-[#2962FF] ${
                isDarkMode
                  ? 'bg-[#131722] border-[#2a2e39] text-white'
                  : 'bg-[#F0F3FA] border-[#E0E3EB] text-[#191b24]'
              }`}
            />
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto custom-scrollbar pt-2">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#6A6D78] border-b border-gray-100 dark:border-gray-800">
                <th className="py-3 px-3 w-10"></th>
                <th className="py-3 px-3">Ticker & Company</th>
                <th className="py-3 px-3 text-right">Price</th>
                <th className="py-3 px-3 text-right">Change %</th>
                <th className="py-3 px-3 text-right">Market Cap</th>
                <th className="py-3 px-3 text-right">P/E Ratio</th>
                <th className="py-3 px-3 text-center">Chart</th>
                <th className="py-3 px-3 text-center">Rating</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800/60 text-sm">
              {filtered.map((asset) => {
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
                      <div>
                        <div className="font-bold group-hover:text-[#0049db] dark:group-hover:text-[#2962FF] transition-colors flex items-center gap-2">
                          <span>{asset.symbol}</span>
                          {asset.sector && (
                            <span className="text-[10px] font-normal px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800 text-gray-500">
                              {asset.sector}
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-[#6A6D78] truncate max-w-[200px]">{asset.name}</div>
                      </div>
                    </td>

                    <td className="py-3.5 px-3 text-right font-bold tnum">
                      {asset.currencySymbol}{asset.price.toFixed(2)}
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

                    <td className="py-3.5 px-3 text-right text-xs tnum font-semibold text-[#6A6D78]">
                      {asset.marketCap || 'N/A'}
                    </td>

                    <td className="py-3.5 px-3 text-right text-xs tnum text-[#6A6D78]">
                      {asset.peRatio ? `${asset.peRatio}x` : '—'}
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
                            : asset.rating === 'Buy'
                            ? 'bg-emerald-50 dark:bg-emerald-950/30 text-[#089981]'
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
