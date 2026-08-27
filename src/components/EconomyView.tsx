import React, { useState } from 'react';
import { MarketAsset, EconomicIndicator } from '../types';
import { Sparkline } from './Sparkline';
import { Calendar, TrendingUp, TrendingDown, Clock, Globe2, AlertCircle } from 'lucide-react';

interface EconomyViewProps {
  assets: MarketAsset[];
  indicators: EconomicIndicator[];
  isDarkMode: boolean;
  onSelectAsset: (asset: MarketAsset) => void;
}

export const EconomyView: React.FC<EconomyViewProps> = ({
  assets,
  indicators,
  isDarkMode,
  onSelectAsset,
}) => {
  return (
    <div className="flex flex-col gap-6">
      {/* Key Central Bank Rates & Macro Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {assets.map((asset) => {
          const isPositive = asset.changePercent >= 0;
          return (
            <div
              key={asset.id}
              onClick={() => onSelectAsset(asset)}
              className={`p-5 rounded-2xl border transition-all cursor-pointer group shadow-xs hover:shadow-md ${
                isDarkMode
                  ? 'bg-[#1e222d] border-[#2a2e39] hover:border-[#434651]'
                  : 'bg-white border-[#E0E3EB] hover:border-[#b2b5be]'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  {asset.badge && (
                    <span
                      className="px-2 py-0.5 rounded text-[11px] font-bold text-white"
                      style={{ backgroundColor: asset.badge.bgColor }}
                    >
                      {asset.badge.text}
                    </span>
                  )}
                  <span className="font-extrabold text-base group-hover:text-[#0049db] dark:group-hover:text-[#2962FF] transition-colors">
                    {asset.symbol}
                  </span>
                </div>
                <div className="text-xs text-[#6A6D78]">Macro</div>
              </div>

              <div className="flex items-end justify-between">
                <div>
                  <div className="text-2xl sm:text-3xl font-black tnum">
                    {asset.price.toFixed(2)}%
                  </div>
                  <div className="text-xs text-[#6A6D78] mt-1">{asset.name}</div>
                </div>
                <Sparkline data={asset.sparkline} isPositive={isPositive} width={80} height={32} />
              </div>
            </div>
          );
        })}
      </div>

      {/* High-Impact Economic Calendar */}
      <div
        className={`rounded-2xl border p-4 sm:p-6 transition-colors ${
          isDarkMode ? 'bg-[#1e222d] border-[#2a2e39]' : 'bg-white border-[#E0E3EB]'
        }`}
      >
        <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800">
          <div>
            <h3 className="font-bold text-lg flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#2962FF]" />
              Economic Calendar & Central Bank Schedule
            </h3>
            <p className="text-xs text-[#6A6D78]">Major data releases, interest rate decisions, inflation, and employment</p>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-50 dark:bg-blue-950/40 text-[#2962FF]">
            <Clock className="w-3.5 h-3.5" /> High Impact Events
          </span>
        </div>

        <div className="overflow-x-auto custom-scrollbar pt-2">
          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#6A6D78] border-b border-gray-100 dark:border-gray-800">
                <th className="py-3 px-3">Date & Time</th>
                <th className="py-3 px-3">Region</th>
                <th className="py-3 px-3">Event / Metric</th>
                <th className="py-3 px-3 text-center">Impact</th>
                <th className="py-3 px-3 text-right">Actual</th>
                <th className="py-3 px-3 text-right">Forecast</th>
                <th className="py-3 px-3 text-right">Previous</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800/60 text-sm">
              {indicators.map((event) => (
                <tr
                  key={event.id}
                  className="hover:bg-[#F0F3FA]/70 dark:hover:bg-[#2a2e39]/50 transition-colors"
                >
                  <td className="py-3.5 px-3 text-xs font-medium text-[#6A6D78] whitespace-nowrap">
                    {event.date}
                  </td>
                  <td className="py-3.5 px-3 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className="text-base">{event.flag}</span>
                      <span className="font-semibold text-xs">{event.country}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-3 font-bold">
                    <div>{event.name}</div>
                    <div className="text-xs text-[#6A6D78] font-normal">Period: {event.period}</div>
                  </td>
                  <td className="py-3.5 px-3 text-center">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase ${
                        event.impact === 'High'
                          ? 'bg-rose-100 dark:bg-rose-950/50 text-[#F23645]'
                          : 'bg-amber-100 dark:bg-amber-950/50 text-amber-600'
                      }`}
                    >
                      {event.impact}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right font-black tnum text-[#089981]">
                    {event.actual}
                  </td>
                  <td className="py-3.5 px-3 text-right font-semibold tnum text-[#6A6D78]">
                    {event.forecast}
                  </td>
                  <td className="py-3.5 px-3 text-right font-medium tnum text-[#6A6D78]">
                    {event.previous}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
