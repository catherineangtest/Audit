import React from 'react';
import { MarketAsset } from '../types';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface MarketHeatmapProps {
  assets: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
  isDarkMode: boolean;
}

export const MarketHeatmap: React.FC<MarketHeatmapProps> = ({
  assets,
  onSelectAsset,
  isDarkMode,
}) => {
  // Sort assets by prominence
  const sorted = [...assets].sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent));

  // Determine heatmap background color based on change percent
  const getHeatmapColor = (changePercent: number) => {
    if (changePercent >= 3) return 'bg-[#089981] text-white';
    if (changePercent >= 1.5) return 'bg-[#0eac92] text-white';
    if (changePercent > 0) return 'bg-[#18c2a7]/90 text-white';
    if (changePercent === 0) return 'bg-gray-500 text-white';
    if (changePercent <= -3) return 'bg-[#f23645] text-white';
    if (changePercent <= -1.5) return 'bg-[#f45360] text-white';
    return 'bg-[#f7757f]/90 text-white';
  };

  return (
    <div
      className={`rounded-2xl border p-4 sm:p-6 transition-colors ${
        isDarkMode ? 'bg-[#1e222d] border-[#2a2e39]' : 'bg-white border-[#E0E3EB]'
      }`}
    >
      <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800 mb-4">
        <div>
          <h3 className="font-bold text-base sm:text-lg">Performance Heatmap</h3>
          <p className="text-xs text-[#6A6D78]">
            Visual density map weighted by relative price momentum & volatility
          </p>
        </div>
        <div className="flex items-center gap-2 text-[10px] font-bold">
          <span className="px-2 py-0.5 rounded bg-[#f23645] text-white">-3%</span>
          <span className="px-2 py-0.5 rounded bg-gray-500 text-white">0%</span>
          <span className="px-2 py-0.5 rounded bg-[#089981] text-white">+3%</span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3 auto-rows-[100px] sm:auto-rows-[120px]">
        {sorted.map((asset, index) => {
          const isPositive = asset.changePercent >= 0;
          const isLarge = index === 0 || index === 1; // Highlight top movers with span 2

          return (
            <div
              key={asset.id}
              onClick={() => onSelectAsset(asset)}
              className={`${
                isLarge ? 'col-span-2 row-span-1 sm:row-span-2' : 'col-span-1 row-span-1'
              } ${getHeatmapColor(
                asset.changePercent
              )} rounded-xl p-3 sm:p-4 flex flex-col justify-between cursor-pointer transition-transform hover:scale-[1.02] shadow-sm hover:shadow-md select-none group`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="font-black text-sm sm:text-base tracking-tight drop-shadow-xs">
                    {asset.symbol}
                  </div>
                  <div className="text-[10px] opacity-90 truncate max-w-[100px] sm:max-w-[140px]">
                    {asset.name}
                  </div>
                </div>
                {asset.badge && (
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/20 backdrop-blur-xs">
                    {asset.badge.text}
                  </span>
                )}
              </div>

              <div className="flex items-end justify-between">
                <div className="font-extrabold text-xs sm:text-sm tnum">
                  {asset.currencySymbol}
                  {asset.price.toLocaleString('en-US', {
                    minimumFractionDigits: asset.price < 2 ? 4 : 2,
                    maximumFractionDigits: asset.price < 2 ? 4 : 2,
                  })}
                </div>
                <div className="flex items-center gap-0.5 text-xs sm:text-sm font-black tnum bg-black/20 px-2 py-0.5 rounded-lg">
                  {isPositive ? (
                    <ArrowUpRight className="w-3.5 h-3.5 stroke-[3]" />
                  ) : (
                    <ArrowDownRight className="w-3.5 h-3.5 stroke-[3]" />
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
    </div>
  );
};
