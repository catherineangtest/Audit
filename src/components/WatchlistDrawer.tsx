import React from 'react';
import { X, Star, Trash2, ArrowUpRight, ArrowDownRight, ArrowRight } from 'lucide-react';
import { MarketAsset } from '../types';
import { Sparkline } from './Sparkline';

interface WatchlistDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  watchlistIds: string[];
  assets: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
  onRemoveFromWatchlist: (id: string) => void;
  isDarkMode: boolean;
}

export const WatchlistDrawer: React.FC<WatchlistDrawerProps> = ({
  isOpen,
  onClose,
  watchlistIds,
  assets,
  onSelectAsset,
  onRemoveFromWatchlist,
  isDarkMode,
}) => {
  if (!isOpen) return null;

  const watchlistAssets = assets.filter((a) => watchlistIds.includes(a.id));

  return (
    <div
      id="watchlist-drawer-overlay"
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        id="watchlist-drawer-panel"
        className={`w-full max-w-md h-full shadow-2xl p-6 flex flex-col justify-between transition-transform duration-200 ${
          isDarkMode
            ? 'bg-[#131722] border-l border-[#2a2e39] text-[#d1d4dc]'
            : 'bg-white border-l border-[#E0E3EB] text-[#191b24]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          {/* Drawer Header */}
          <div className="flex items-center justify-between pb-4 border-b border-gray-100 dark:border-gray-800">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
              <h2 className="text-xl font-bold">My Watchlist</h2>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-[#2962FF]">
                {watchlistAssets.length}
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Asset List */}
          <div className="mt-4 space-y-2 max-h-[calc(100vh-160px)] overflow-y-auto custom-scrollbar">
            {watchlistAssets.length === 0 ? (
              <div className="text-center py-16 text-[#6A6D78]">
                <Star className="w-10 h-10 mx-auto mb-2 opacity-30 text-amber-400" />
                <p className="font-semibold text-sm">Your watchlist is empty</p>
                <p className="text-xs mt-1 max-w-[240px] mx-auto">
                  Click the star icon next to any index, stock, crypto, or forex pair to pin it here.
                </p>
              </div>
            ) : (
              watchlistAssets.map((asset) => {
                const isPositive = asset.changePercent >= 0;
                return (
                  <div
                    key={asset.id}
                    onClick={() => {
                      onSelectAsset(asset);
                      onClose();
                    }}
                    className={`p-3.5 rounded-xl border transition-all flex items-center justify-between cursor-pointer group ${
                      isDarkMode
                        ? 'bg-[#1e222d] border-[#2a2e39] hover:border-[#434651]'
                        : 'bg-[#faf8ff] border-[#E0E3EB] hover:border-[#b2b5be]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm group-hover:text-[#0049db] dark:group-hover:text-[#2962FF] transition-colors">
                          {asset.symbol}
                        </span>
                        <span className="text-[10px] uppercase text-[#6A6D78]">
                          {asset.category}
                        </span>
                      </div>
                      <div className="text-xs text-[#6A6D78] truncate max-w-[140px]">
                        {asset.name}
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="font-bold text-sm tnum">
                          {asset.currencySymbol}{asset.price.toFixed(2)}
                        </div>
                        <div
                          className={`text-xs font-semibold tnum ${
                            isPositive ? 'text-[#089981]' : 'text-[#F23645]'
                          }`}
                        >
                          {isPositive ? '+' : ''}{asset.changePercent.toFixed(2)}%
                        </div>
                      </div>

                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onRemoveFromWatchlist(asset.id);
                        }}
                        className="p-1.5 text-gray-400 hover:text-rose-500 transition-colors"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-gray-100 dark:border-gray-800 text-center text-xs text-[#6A6D78]">
          Watchlist automatically synced to local session
        </div>
      </div>
    </div>
  );
};
