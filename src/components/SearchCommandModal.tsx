import React, { useState, useEffect, useRef } from 'react';
import { Search, X, TrendingUp, ArrowRight, Star } from 'lucide-react';
import { MarketAsset } from '../types';

interface SearchCommandModalProps {
  isOpen: boolean;
  onClose: () => void;
  assets: MarketAsset[];
  onSelectAsset: (asset: MarketAsset) => void;
  isDarkMode: boolean;
}

export const SearchCommandModal: React.FC<SearchCommandModalProps> = ({
  isOpen,
  onClose,
  assets,
  onSelectAsset,
  isDarkMode,
}) => {
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const filteredAssets = assets.filter((asset) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      (selectedCategory === 'Indices' && asset.category === 'indices') ||
      (selectedCategory === 'Stocks' && (asset.category === 'us-stocks' || asset.category === 'world-stocks')) ||
      (selectedCategory === 'Crypto' && asset.category === 'crypto') ||
      (selectedCategory === 'Futures' && asset.category === 'futures') ||
      (selectedCategory === 'Forex' && asset.category === 'forex') ||
      (selectedCategory === 'Bonds' && (asset.category === 'gov-bonds' || asset.category === 'corp-bonds')) ||
      (selectedCategory === 'ETFs' && asset.category === 'etfs');

    const matchesQuery =
      asset.symbol.toLowerCase().includes(query.toLowerCase()) ||
      asset.name.toLowerCase().includes(query.toLowerCase());

    return matchesCategory && matchesQuery;
  });

  return (
    <div
      id="search-command-modal-overlay"
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        id="search-command-modal-box"
        className={`w-full max-w-2xl rounded-2xl border shadow-2xl overflow-hidden transition-all ${
          isDarkMode
            ? 'bg-[#1e222d] border-[#2a2e39] text-[#d1d4dc]'
            : 'bg-white border-[#E0E3EB] text-[#191b24]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-gray-100 dark:border-gray-800">
          <Search className="w-5 h-5 text-[#6A6D78] flex-shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Search symbol, company, crypto, forex, index..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent border-none text-base sm:text-lg focus:outline-none placeholder-[#787b86]"
          />
          {query && (
            <button
              onClick={() => setQuery('')}
              className="p-1 rounded-full text-gray-400 hover:text-gray-600"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd
            className={`hidden sm:inline-block text-[10px] uppercase font-mono px-2 py-0.5 rounded border ${
              isDarkMode
                ? 'bg-[#2a2e39] border-[#363a45] text-[#9db2d4]'
                : 'bg-gray-100 border-gray-200 text-gray-500'
            }`}
          >
            ESC
          </kbd>
        </div>

        {/* Quick Filter Tabs */}
        <div className="flex items-center gap-1 px-4 py-2 bg-[#faf8ff] dark:bg-[#171b26] border-b border-gray-100 dark:border-gray-800 overflow-x-auto no-scrollbar">
          {['All', 'Indices', 'Stocks', 'Crypto', 'Futures', 'Forex', 'Bonds', 'ETFs'].map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? isDarkMode
                    ? 'bg-[#2962FF] text-white'
                    : 'bg-[#191b24] text-white'
                  : 'text-[#6A6D78] hover:text-black dark:hover:text-white'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Results List */}
        <div className="max-h-[360px] overflow-y-auto custom-scrollbar p-2">
          {filteredAssets.length === 0 ? (
            <div className="py-12 text-center text-[#6A6D78]">
              <Search className="w-8 h-8 mx-auto mb-2 opacity-40" />
              <p className="font-semibold text-sm">No instruments matching &quot;{query}&quot;</p>
              <p className="text-xs mt-1">Try searching &quot;S&amp;P 500&quot;, &quot;NVDA&quot;, &quot;BTC&quot;, &quot;Gold&quot;, or &quot;EUR/USD&quot;</p>
            </div>
          ) : (
            <div className="space-y-1">
              {filteredAssets.map((asset) => {
                const isPositive = asset.changePercent >= 0;
                return (
                  <div
                    key={asset.id}
                    onClick={() => {
                      onSelectAsset(asset);
                      onClose();
                    }}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl cursor-pointer transition-colors group ${
                      isDarkMode
                        ? 'hover:bg-[#2a2e39]'
                        : 'hover:bg-[#F0F3FA]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {asset.badge ? (
                        <span
                          className="w-7 h-7 rounded-full flex items-center justify-center font-bold text-[10px] text-white flex-shrink-0"
                          style={{ backgroundColor: asset.badge.bgColor }}
                        >
                          {asset.badge.text}
                        </span>
                      ) : (
                        <div className="w-7 h-7 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center font-bold text-[10px] flex-shrink-0">
                          {asset.symbol.substring(0, 2)}
                        </div>
                      )}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm group-hover:text-[#0049db] dark:group-hover:text-[#2962FF] transition-colors">
                            {asset.symbol}
                          </span>
                          <span className="text-[10px] uppercase font-bold text-[#6A6D78]">
                            {asset.category}
                          </span>
                        </div>
                        <div className="text-xs text-[#6A6D78] truncate max-w-[240px]">
                          {asset.name}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <div className="font-bold text-sm tnum">
                          {asset.currencySymbol}{asset.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </div>
                        <div
                          className={`text-xs font-semibold tnum ${
                            isPositive ? 'text-[#089981]' : 'text-[#F23645]'
                          }`}
                        >
                          {isPositive ? '+' : ''}{asset.changePercent.toFixed(2)}%
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-gray-400 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
