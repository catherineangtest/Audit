import React, { useState, useMemo } from 'react';
import { ChevronRight, ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown, Star, Search, SlidersHorizontal } from 'lucide-react';
import { MarketAsset } from '../types';
import { Sparkline } from './Sparkline';

interface IndicesViewProps {
  assets: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
  isDarkMode: boolean;
  watchlist: string[];
  onToggleWatchlist: (id: string) => void;
  tickUpdates?: Record<string, 'up' | 'down'>;
}

export const IndicesView: React.FC<IndicesViewProps> = ({
  assets,
  onSelectAsset,
  isDarkMode,
  watchlist,
  onToggleWatchlist,
  tickUpdates = {},
}) => {
  const [filterRegion, setFilterRegion] = useState<'All' | 'Americas' | 'Europe' | 'Asia'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<'symbol' | 'price' | 'changePercent'>('symbol');
  const [sortAsc, setSortAsc] = useState(true);

  // Top 3 featured indices matching the screenshot
  const sp500 = assets.find((a) => a.symbol === 'S&P 500') || assets[0];
  const nasdaq100 = assets.find((a) => a.symbol === 'Nasdaq 100') || assets[1];
  const dow30 = assets.find((a) => a.symbol === 'Dow 30') || assets[2];

  const featuredCards = [sp500, nasdaq100, dow30].filter(Boolean);

  const filteredAssets = useMemo(() => {
    return assets
      .filter((asset) => {
        const matchesRegion = filterRegion === 'All' || asset.region === filterRegion;
        const matchesSearch =
          asset.symbol.toLowerCase().includes(searchQuery.toLowerCase()) ||
          asset.name.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesRegion && matchesSearch;
      })
      .sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];
        if (typeof valA === 'string') {
          return sortAsc
            ? (valA as string).localeCompare(valB as string)
            : (valB as string).localeCompare(valA as string);
        }
        return sortAsc ? (valA as number) - (valB as number) : (valB as number) - (valA as number);
      });
  }, [assets, filterRegion, searchQuery, sortField, sortAsc]);

  const handleSort = (field: 'symbol' | 'price' | 'changePercent') => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  return (
    <section id="indices-section" className="flex flex-col gap-6 w-full">
      {/* Section Header with Chevron */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 group cursor-pointer">
          <h2
            className={`text-2xl sm:text-3xl font-bold tracking-tight ${
              isDarkMode ? 'text-white' : 'text-[#191b24]'
            }`}
          >
            Indices
          </h2>
          <ChevronRight
            className={`w-7 h-7 transition-transform group-hover:translate-x-1 ${
              isDarkMode ? 'text-[#9db2d4]' : 'text-[#191b24]'
            }`}
          />
        </div>

        <div className="text-xs text-[#6A6D78] font-medium hidden sm:block">
          Click any index to view live interactive chart
        </div>
      </div>

      {/* Top 3 Cards matching the exact screenshot layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {featuredCards.map((asset) => {
          const isPositive = asset.changePercent >= 0;
          const isTicking = tickUpdates[asset.id];
          const isWatchlisted = watchlist.includes(asset.id);

          return (
            <div
              key={asset.id}
              id={`featured-card-${asset.id}`}
              onClick={() => onSelectAsset(asset)}
              className={`rounded-2xl p-4 sm:p-5 flex items-center justify-between border transition-all duration-200 cursor-pointer group shadow-xs hover:shadow-md ${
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
              {/* Left Badge & Name */}
              <div className="flex items-center gap-3.5">
                <div
                  className="w-11 h-11 rounded-full flex items-center justify-center font-bold text-sm shadow-xs flex-shrink-0 transition-transform group-hover:scale-105"
                  style={{
                    backgroundColor: asset.badge?.bgColor || '#00a3e0',
                    color: asset.badge?.textColor || '#FFFFFF',
                  }}
                >
                  {asset.badge?.text || asset.symbol.substring(0, 3)}
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-base sm:text-lg font-bold tracking-tight group-hover:text-[#0049db] dark:group-hover:text-[#2962FF] transition-colors ${
                        isDarkMode ? 'text-white' : 'text-[#191b24]'
                      }`}
                    >
                      {asset.symbol}
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleWatchlist(asset.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity p-1 text-[#6A6D78] hover:text-amber-500"
                      title={isWatchlisted ? 'Remove from Watchlist' : 'Add to Watchlist'}
                    >
                      <Star
                        className={`w-3.5 h-3.5 ${
                          isWatchlisted ? 'fill-amber-400 text-amber-400 opacity-100' : ''
                        }`}
                      />
                    </button>
                  </div>
                  <div className="text-xs text-[#6A6D78] truncate max-w-[120px] sm:max-w-[150px]">
                    {asset.name}
                  </div>
                </div>
              </div>

              {/* Right: Live Price, % Change & Sparkline */}
              <div className="flex flex-col items-end">
                <div
                  className={`text-base sm:text-lg font-bold tnum ${
                    isDarkMode ? 'text-white' : 'text-[#191b24]'
                  }`}
                >
                  {asset.price.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>

                <div
                  className={`flex items-center gap-1 text-xs font-semibold tnum ${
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
                    {asset.changePercent.toFixed(2)}%
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Extended Global Indices Table & Filter Controls */}
      <div
        className={`rounded-2xl border p-4 sm:p-6 transition-colors ${
          isDarkMode ? 'bg-[#1e222d] border-[#2a2e39]' : 'bg-white border-[#E0E3EB]'
        }`}
      >
        {/* Table Filter Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-gray-100 dark:border-gray-800">
          {/* Region Tabs */}
          <div className="flex items-center gap-1 bg-[#F0F3FA] dark:bg-[#131722] p-1 rounded-xl">
            {(['All', 'Americas', 'Europe', 'Asia'] as const).map((region) => (
              <button
                key={region}
                onClick={() => setFilterRegion(region)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  filterRegion === region
                    ? isDarkMode
                      ? 'bg-[#2962FF] text-white shadow-xs'
                      : 'bg-white text-[#191b24] shadow-xs'
                    : isDarkMode
                    ? 'text-[#9db2d4] hover:text-white'
                    : 'text-[#6A6D78] hover:text-[#191b24]'
                }`}
              >
                {region === 'All' ? 'All World Indices' : region}
              </button>
            ))}
          </div>

          {/* Quick Search */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-[#6A6D78]" />
            <input
              type="text"
              placeholder="Filter index..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-9 pr-3 py-1.5 rounded-xl text-xs sm:text-sm border focus:outline-none focus:ring-1 focus:ring-[#2962FF] transition-all ${
                isDarkMode
                  ? 'bg-[#131722] border-[#2a2e39] text-white placeholder-[#787b86]'
                  : 'bg-[#F0F3FA] border-[#E0E3EB] text-[#191b24] placeholder-[#6A6D78]'
              }`}
            />
          </div>
        </div>

        {/* Indices Data Table */}
        <div className="overflow-x-auto custom-scrollbar pt-2">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#6A6D78] border-b border-gray-100 dark:border-gray-800">
                <th className="py-3 px-3 w-10"></th>
                <th
                  onClick={() => handleSort('symbol')}
                  className="py-3 px-3 cursor-pointer hover:text-[#0049db] dark:hover:text-[#2962FF]"
                >
                  <div className="flex items-center gap-1">
                    <span>Index</span>
                    <SlidersHorizontal className="w-3 h-3 opacity-60" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('price')}
                  className="py-3 px-3 text-right cursor-pointer hover:text-[#0049db] dark:hover:text-[#2962FF]"
                >
                  Last Price
                </th>
                <th
                  onClick={() => handleSort('changePercent')}
                  className="py-3 px-3 text-right cursor-pointer hover:text-[#0049db] dark:hover:text-[#2962FF]"
                >
                  Change %
                </th>
                <th className="py-3 px-3 text-right">24h High / Low</th>
                <th className="py-3 px-3 text-center">Trend (1D)</th>
                <th className="py-3 px-3 text-center">Rating</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800/60 text-sm">
              {filteredAssets.map((asset) => {
                const isPositive = asset.changePercent >= 0;
                const isTicking = tickUpdates[asset.id];
                const isWatchlisted = watchlist.includes(asset.id);

                return (
                  <tr
                    key={asset.id}
                    id={`index-row-${asset.id}`}
                    onClick={() => onSelectAsset(asset)}
                    className={`group hover:bg-[#F0F3FA]/70 dark:hover:bg-[#2a2e39]/50 transition-colors cursor-pointer ${
                      isTicking === 'up' ? 'flash-up' : isTicking === 'down' ? 'flash-down' : ''
                    }`}
                  >
                    {/* Star toggle */}
                    <td className="py-3.5 px-3">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWatchlist(asset.id);
                        }}
                        className="text-gray-400 hover:text-amber-400 transition-colors"
                        title={isWatchlisted ? 'Remove from Watchlist' : 'Add to Watchlist'}
                      >
                        <Star
                          className={`w-4 h-4 ${
                            isWatchlisted ? 'fill-amber-400 text-amber-400' : 'opacity-40 hover:opacity-100'
                          }`}
                        />
                      </button>
                    </td>

                    {/* Symbol & Name & Badge */}
                    <td className="py-3.5 px-3">
                      <div className="flex items-center gap-3">
                        {asset.badge ? (
                          <div
                            className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-[11px] flex-shrink-0"
                            style={{
                              backgroundColor: asset.badge.bgColor,
                              color: asset.badge.textColor || '#FFFFFF',
                            }}
                          >
                            {asset.badge.text}
                          </div>
                        ) : (
                          <div className="w-7 h-7 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center font-bold text-[11px] text-gray-700 dark:text-gray-200 flex-shrink-0">
                            {asset.symbol.substring(0, 2)}
                          </div>
                        )}
                        <div>
                          <div
                            className={`font-bold group-hover:text-[#0049db] dark:group-hover:text-[#2962FF] transition-colors ${
                              isDarkMode ? 'text-white' : 'text-[#191b24]'
                            }`}
                          >
                            {asset.symbol}
                          </div>
                          <div className="text-xs text-[#6A6D78] truncate max-w-[180px]">
                            {asset.name}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Last Price */}
                    <td className="py-3.5 px-3 text-right font-bold tnum">
                      <span className={isDarkMode ? 'text-white' : 'text-[#191b24]'}>
                        {asset.currencySymbol}
                        {asset.price.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </td>

                    {/* Change % */}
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

                    {/* 24h High / Low */}
                    <td className="py-3.5 px-3 text-right text-xs tnum text-[#6A6D78]">
                      <div>H: {asset.high24h.toLocaleString()}</div>
                      <div>L: {asset.low24h.toLocaleString()}</div>
                    </td>

                    {/* Mini Sparkline */}
                    <td className="py-3.5 px-3 text-center">
                      <div className="flex justify-center">
                        <Sparkline
                          data={asset.sparkline}
                          isPositive={isPositive}
                          width={90}
                          height={28}
                        />
                      </div>
                    </td>

                    {/* Technical Rating */}
                    <td className="py-3.5 px-3 text-center">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          asset.rating === 'Strong Buy'
                            ? 'bg-emerald-100 dark:bg-emerald-900/40 text-[#089981]'
                            : asset.rating === 'Buy'
                            ? 'bg-emerald-50 dark:bg-emerald-950/30 text-[#089981]'
                            : asset.rating === 'Sell' || asset.rating === 'Strong Sell'
                            ? 'bg-rose-100 dark:bg-rose-900/40 text-[#F23645]'
                            : 'bg-gray-100 dark:bg-gray-800 text-gray-500'
                        }`}
                      >
                        {asset.rating || 'Neutral'}
                      </span>
                    </td>

                    {/* Action Button */}
                    <td className="py-3.5 px-3 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectAsset(asset);
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                          isDarkMode
                            ? 'bg-[#2a2e39] text-[#2962FF] hover:bg-[#2962FF] hover:text-white'
                            : 'bg-[#F0F3FA] text-[#0049db] hover:bg-[#0049db] hover:text-white'
                        }`}
                      >
                        Chart
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
