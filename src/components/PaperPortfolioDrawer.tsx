import React from 'react';
import {
  X,
  Briefcase,
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  RotateCcw,
} from 'lucide-react';
import { PaperPosition, PaperTradeHistory, MarketAsset } from '../types';

interface PaperPortfolioDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  isDarkMode: boolean;
  balance: number;
  positions: PaperPosition[];
  trades: PaperTradeHistory[];
  assets: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
  onResetAccount?: () => void;
}

export const PaperPortfolioDrawer: React.FC<PaperPortfolioDrawerProps> = ({
  isOpen,
  onClose,
  isDarkMode,
  balance,
  positions,
  trades,
  assets,
  onSelectAsset,
  onResetAccount,
}) => {
  if (!isOpen) return null;

  // Calculate current market value of all held positions
  let totalInvestedValue = 0;
  let totalCostBasis = 0;

  const enrichedPositions = positions
    .filter((p) => p.shares > 0)
    .map((p) => {
      const currentAsset = assets.find((a) => a.id === p.assetId);
      const currentPrice = currentAsset ? currentAsset.price : p.avgBuyPrice;
      const currentValue = p.shares * currentPrice;
      const costBasis = p.shares * p.avgBuyPrice;
      const pnl = currentValue - costBasis;
      const pnlPercent = costBasis > 0 ? (pnl / costBasis) * 100 : 0;

      totalInvestedValue += currentValue;
      totalCostBasis += costBasis;

      return {
        ...p,
        currentPrice,
        currentValue,
        pnl,
        pnlPercent,
        assetRef: currentAsset,
      };
    });

  const totalPortfolioValue = balance + totalInvestedValue;
  const totalUnrealizedPnL = totalInvestedValue - totalCostBasis;
  const totalReturnPercent =
    totalCostBasis > 0 ? (totalUnrealizedPnL / (100000)) * 100 : 0;

  return (
    <div
      id="portfolio-drawer-overlay"
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        id="portfolio-drawer-panel"
        className={`w-full max-w-md h-full shadow-2xl p-6 flex flex-col justify-between transition-transform duration-200 ${
          isDarkMode
            ? 'bg-[#131722] border-l border-[#2a2e39] text-[#d1d4dc]'
            : 'bg-white border-l border-[#E0E3EB] text-[#191b24]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="overflow-y-auto custom-scrollbar flex-grow pr-1">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-blue-500/10 text-[#2962FF]">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-xl font-bold">Paper Trading Account</h2>
                <p className="text-xs text-[#6A6D78]">Real-time simulated execution</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Account Balance Summary Card */}
          <div className="my-5 p-4.5 rounded-2xl bg-gradient-to-br from-[#2962FF]/10 to-[#089981]/10 border border-[#2962FF]/20 space-y-3">
            <div className="text-xs font-semibold text-[#6A6D78] uppercase tracking-wider">
              Total Account Net Worth
            </div>
            <div className="text-3xl font-black tnum text-current">
              ${totalPortfolioValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-black/5 dark:border-white/5 text-xs">
              <div>
                <span className="text-[#6A6D78] block">Available Cash:</span>
                <span className="font-bold tnum text-sm font-mono">
                  ${balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
              <div>
                <span className="text-[#6A6D78] block">Holdings Value:</span>
                <span className="font-bold tnum text-sm font-mono">
                  ${totalInvestedValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <span className="text-[#6A6D78]">Total Unrealized P&L:</span>
              <span
                className={`font-bold tnum ${
                  totalUnrealizedPnL >= 0 ? 'text-[#089981]' : 'text-[#F23645]'
                }`}
              >
                {totalUnrealizedPnL >= 0 ? '+' : ''}${totalUnrealizedPnL.toFixed(2)} (
                {totalReturnPercent >= 0 ? '+' : ''}
                {totalReturnPercent.toFixed(2)}%)
              </span>
            </div>
          </div>

          {/* Active Holdings List */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-sm uppercase tracking-wider text-[#6A6D78]">
                Open Positions ({enrichedPositions.length})
              </h3>
            </div>

            {enrichedPositions.length === 0 ? (
              <div className="text-center py-10 text-[#6A6D78] rounded-xl border border-dashed border-gray-200 dark:border-gray-800">
                <Briefcase className="w-8 h-8 mx-auto mb-2 opacity-30 text-[#2962FF]" />
                <p className="font-semibold text-sm">No Active Positions</p>
                <p className="text-xs mt-1 max-w-[200px] mx-auto">
                  Click any stock or crypto and place a simulated Buy order.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                {enrichedPositions.map((pos) => (
                  <div
                    key={pos.assetId}
                    onClick={() => {
                      if (pos.assetRef) {
                        onSelectAsset(pos.assetRef);
                        onClose();
                      }
                    }}
                    className={`p-3 rounded-xl border transition-all cursor-pointer ${
                      isDarkMode
                        ? 'bg-[#1e222d] border-[#2a2e39] hover:border-[#434651]'
                        : 'bg-[#faf8ff] border-[#E0E3EB] hover:border-[#b2b5be]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-current">{pos.symbol}</span>
                        <span className="text-[10px] text-[#6A6D78] font-semibold">
                          {pos.shares} shares @ ${pos.avgBuyPrice.toFixed(2)}
                        </span>
                      </div>
                      <span className="font-bold text-sm tnum">
                        ${pos.currentValue.toFixed(2)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs mt-1.5 pt-1.5 border-t border-black/5 dark:border-white/5">
                      <span className="text-[#6A6D78]">Current: ${pos.currentPrice.toFixed(2)}</span>
                      <span
                        className={`font-bold tnum ${
                          pos.pnl >= 0 ? 'text-[#089981]' : 'text-[#F23645]'
                        }`}
                      >
                        {pos.pnl >= 0 ? '+' : ''}${pos.pnl.toFixed(2)} ({pos.pnlPercent >= 0 ? '+' : ''}
                        {pos.pnlPercent.toFixed(2)}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Trade Execution History */}
          {trades.length > 0 && (
            <div className="mt-6 space-y-3">
              <h3 className="font-bold text-sm uppercase tracking-wider text-[#6A6D78]">
                Recent Orders ({trades.length})
              </h3>
              <div className="space-y-1.5 max-h-48 overflow-y-auto custom-scrollbar">
                {trades.slice(0, 10).map((t) => (
                  <div
                    key={t.id}
                    className="p-2 rounded-lg bg-[#F0F3FA] dark:bg-[#181c27] text-xs flex items-center justify-between font-mono"
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`font-bold text-[10px] px-1.5 py-0.5 rounded ${
                          t.type === 'BUY'
                            ? 'bg-emerald-100 dark:bg-emerald-950 text-[#089981]'
                            : 'bg-rose-100 dark:bg-rose-950 text-[#F23645]'
                        }`}
                      >
                        {t.type}
                      </span>
                      <span>
                        {t.shares}x <strong>{t.symbol}</strong>
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="font-bold">${t.total.toFixed(2)}</div>
                      <div className="text-[10px] text-[#6A6D78]">{t.timestamp}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer actions */}
        <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
          <button
            onClick={onResetAccount}
            className="flex items-center gap-1.5 text-xs text-[#6A6D78] hover:text-rose-500 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo Portfolio</span>
          </button>
          <span className="text-[10px] text-[#6A6D78]">100% Risk-Free Simulation</span>
        </div>
      </div>
    </div>
  );
};
