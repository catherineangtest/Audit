import React from 'react';
import {
  TrendingUp,
  TrendingDown,
  Clock,
  Activity,
  Flame,
  LayoutGrid,
  Table as TableIcon,
  Grid2X2,
  Download,
} from 'lucide-react';
import { ViewLayoutMode } from '../types';

interface MarketStatusBarProps {
  isDarkMode: boolean;
  advancers: number;
  decliners: number;
  totalAssets: number;
  layoutMode: ViewLayoutMode;
  onSelectLayoutMode: (mode: ViewLayoutMode) => void;
  onExportData?: () => void;
}

export const MarketStatusBar: React.FC<MarketStatusBarProps> = ({
  isDarkMode,
  advancers,
  decliners,
  totalAssets,
  layoutMode,
  onSelectLayoutMode,
  onExportData,
}) => {
  const unchanged = Math.max(0, totalAssets - advancers - decliners);
  const advancerPercent = Math.round((advancers / (totalAssets || 1)) * 100);
  const declinerPercent = Math.round((decliners / (totalAssets || 1)) * 100);
  const unchangedPercent = 100 - advancerPercent - declinerPercent;

  // Determine current market session
  const now = new Date();
  const utcHours = now.getUTCHours();
  // US Regular market hours: 13:30 UTC to 20:00 UTC (approx 9:30 AM - 4:00 PM EST)
  const isUSOpen = utcHours >= 13 && utcHours < 20;

  return (
    <div
      id="market-status-bar"
      className={`rounded-2xl border p-3.5 sm:p-4.5 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 transition-colors ${
        isDarkMode
          ? 'bg-[#181c27] border-[#2a2e39] text-[#d1d4dc]'
          : 'bg-white border-[#E0E3EB] text-[#191b24]'
      }`}
    >
      {/* Left: Market Breadth & Sentiment */}
      <div className="flex flex-wrap items-center gap-4 sm:gap-6 text-xs">
        {/* Market Sessions Badge */}
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 relative">
            <span
              className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                isUSOpen ? 'bg-[#089981]' : 'bg-amber-400'
              }`}
            />
            <span
              className={`relative inline-flex rounded-full h-2 w-2 ${
                isUSOpen ? 'bg-[#089981]' : 'bg-amber-500'
              }`}
            />
          </span>
          <span className="font-bold">US Session:</span>
          <span
            className={`font-semibold px-2 py-0.5 rounded text-[11px] ${
              isUSOpen
                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-[#089981]'
                : 'bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400'
            }`}
          >
            {isUSOpen ? 'Active Regular' : 'After-Hours / Pre-Market'}
          </span>
        </div>

        {/* Advancers vs Decliners mini bar */}
        <div className="flex items-center gap-2.5 min-w-[200px] flex-grow sm:flex-grow-0">
          <span className="text-[#6A6D78] font-medium hidden sm:inline">Breadth:</span>
          <div className="flex-grow sm:w-36 h-2 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-700 flex">
            <div
              style={{ width: `${advancerPercent}%` }}
              className="bg-[#089981] h-full transition-all"
              title={`Advancers: ${advancers} (${advancerPercent}%)`}
            />
            <div
              style={{ width: `${unchangedPercent}%` }}
              className="bg-gray-400 h-full transition-all"
              title={`Unchanged: ${unchanged}`}
            />
            <div
              style={{ width: `${declinerPercent}%` }}
              className="bg-[#F23645] h-full transition-all"
              title={`Decliners: ${decliners} (${declinerPercent}%)`}
            />
          </div>
          <div className="flex items-center gap-1.5 font-bold tnum text-[11px]">
            <span className="text-[#089981]">▲ {advancers}</span>
            <span className="text-[#6A6D78]">/</span>
            <span className="text-[#F23645]">▼ {decliners}</span>
          </div>
        </div>

        {/* Fear & Greed Index */}
        <div className="hidden lg:flex items-center gap-1.5">
          <Flame className="w-3.5 h-3.5 text-orange-500" />
          <span className="text-[#6A6D78]">Sentiment:</span>
          <span className="font-bold text-[#089981] bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded">
            Greed (71)
          </span>
        </div>
      </div>

      {/* Right: Layout Switcher & Tools */}
      <div className="flex items-center justify-between md:justify-end gap-2">
        {/* Layout Mode Segmented Button */}
        <div className="flex items-center bg-[#F0F3FA] dark:bg-[#131722] p-1 rounded-xl">
          <button
            onClick={() => onSelectLayoutMode('table')}
            className={`p-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              layoutMode === 'table'
                ? isDarkMode
                  ? 'bg-[#2962FF] text-white shadow-xs'
                  : 'bg-white text-[#191b24] shadow-xs'
                : 'text-[#6A6D78] hover:text-black dark:hover:text-white'
            }`}
            title="Table View"
          >
            <TableIcon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Table</span>
          </button>

          <button
            onClick={() => onSelectLayoutMode('grid')}
            className={`p-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              layoutMode === 'grid'
                ? isDarkMode
                  ? 'bg-[#2962FF] text-white shadow-xs'
                  : 'bg-white text-[#191b24] shadow-xs'
                : 'text-[#6A6D78] hover:text-black dark:hover:text-white'
            }`}
            title="Card Grid View"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Cards</span>
          </button>

          <button
            onClick={() => onSelectLayoutMode('heatmap')}
            className={`p-1.5 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              layoutMode === 'heatmap'
                ? isDarkMode
                  ? 'bg-[#2962FF] text-white shadow-xs'
                  : 'bg-white text-[#191b24] shadow-xs'
                : 'text-[#6A6D78] hover:text-black dark:hover:text-white'
            }`}
            title="Market Heatmap View"
          >
            <Grid2X2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Heatmap</span>
          </button>
        </div>

        {/* Export Data Button */}
        {onExportData && (
          <button
            onClick={onExportData}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
              isDarkMode
                ? 'bg-[#131722] border-[#2a2e39] text-[#9db2d4] hover:text-white hover:border-[#434651]'
                : 'bg-[#F0F3FA] border-[#E0E3EB] text-[#434656] hover:text-[#191b24] hover:border-[#b2b5be]'
            }`}
            title="Export Market Screener Data as CSV"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Export</span>
          </button>
        )}
      </div>
    </div>
  );
};
