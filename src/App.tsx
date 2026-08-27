import React, { useState, useEffect, useCallback } from 'react';
import {
  MarketCategory,
  MarketAsset,
  ViewLayoutMode,
  PaperPosition,
  PaperTradeHistory,
} from './types';
import {
  INITIAL_MARKET_ASSETS,
  ECONOMIC_INDICATORS,
  CATEGORY_METADATA,
} from './data/marketData';
import { Header } from './components/Header';
import { TickerTape } from './components/TickerTape';
import { HeroSection } from './components/HeroSection';
import { MarketStatusBar } from './components/MarketStatusBar';
import { MarketHeatmap } from './components/MarketHeatmap';
import { MarketCardGrid } from './components/MarketCardGrid';
import { IndicesView } from './components/IndicesView';
import { StocksView } from './components/StocksView';
import { CryptoView } from './components/CryptoView';
import { FuturesView } from './components/FuturesView';
import { ForexView } from './components/ForexView';
import { BondsView } from './components/BondsView';
import { ETFsView } from './components/ETFsView';
import { EconomyView } from './components/EconomyView';
import { AssetDetailModal } from './components/AssetDetailModal';
import { SearchCommandModal } from './components/SearchCommandModal';
import { WatchlistDrawer } from './components/WatchlistDrawer';
import { PaperPortfolioDrawer } from './components/PaperPortfolioDrawer';
import { Footer } from './components/Footer';

export default function App() {
  const [activeCategory, setActiveCategory] = useState<MarketCategory>('indices');
  const [selectedRegion, setSelectedRegion] = useState<string>('everywhere');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);
  const [isLiveSimulating, setIsLiveSimulating] = useState<boolean>(true);
  const [assets, setAssets] = useState<MarketAsset[]>(INITIAL_MARKET_ASSETS);
  const [selectedAsset, setSelectedAsset] = useState<MarketAsset | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isWatchlistOpen, setIsWatchlistOpen] = useState<boolean>(false);
  const [isPortfolioOpen, setIsPortfolioOpen] = useState<boolean>(false);
  const [layoutMode, setLayoutMode] = useState<ViewLayoutMode>('table');
  const [tickUpdates, setTickUpdates] = useState<Record<string, 'up' | 'down'>>({});

  // Local storage for watchlist
  const [watchlist, setWatchlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('tv_watchlist');
      return saved ? JSON.parse(saved) : ['spx', 'ndx', 'nvda', 'btc'];
    } catch {
      return ['spx', 'ndx', 'nvda', 'btc'];
    }
  });

  // Local storage for Paper Trading Account
  const [paperPortfolio, setPaperPortfolio] = useState<{
    balance: number;
    positions: PaperPosition[];
    trades: PaperTradeHistory[];
  }>(() => {
    try {
      const saved = localStorage.getItem('tv_paper_portfolio');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return {
      balance: 100000,
      positions: [
        {
          assetId: 'nvda',
          symbol: 'NVDA',
          name: 'NVIDIA Corporation',
          shares: 25,
          avgBuyPrice: 132.5,
          currencySymbol: '$',
        },
        {
          assetId: 'btc',
          symbol: 'BTC/USD',
          name: 'Bitcoin',
          shares: 0.5,
          avgBuyPrice: 65400.0,
          currencySymbol: '$',
        },
      ],
      trades: [
        {
          id: 'trade-init-1',
          assetId: 'nvda',
          symbol: 'NVDA',
          type: 'BUY',
          shares: 25,
          price: 132.5,
          total: 3312.5,
          timestamp: 'Initial Portfolio',
        },
      ],
    };
  });

  useEffect(() => {
    try {
      localStorage.setItem('tv_watchlist', JSON.stringify(watchlist));
    } catch {
      // Ignore
    }
  }, [watchlist]);

  useEffect(() => {
    try {
      localStorage.setItem('tv_paper_portfolio', JSON.stringify(paperPortfolio));
    } catch {
      // Ignore
    }
  }, [paperPortfolio]);

  const toggleWatchlist = useCallback((id: string) => {
    setWatchlist((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  // Paper Trading Order Execution
  const handleExecuteTrade = useCallback(
    (asset: MarketAsset, type: 'BUY' | 'SELL', shares: number, price: number) => {
      const orderTotal = shares * price;

      setPaperPortfolio((prev) => {
        let newBalance = prev.balance;
        let newPositions = [...prev.positions];

        const existingPosIdx = newPositions.findIndex((p) => p.assetId === asset.id);

        if (type === 'BUY') {
          if (newBalance < orderTotal) return prev; // insufficient funds
          newBalance -= orderTotal;

          if (existingPosIdx >= 0) {
            const existing = newPositions[existingPosIdx];
            const totalShares = existing.shares + shares;
            const totalCost = existing.shares * existing.avgBuyPrice + orderTotal;
            const newAvg = totalCost / totalShares;
            newPositions[existingPosIdx] = {
              ...existing,
              shares: totalShares,
              avgBuyPrice: newAvg,
            };
          } else {
            newPositions.push({
              assetId: asset.id,
              symbol: asset.symbol,
              name: asset.name,
              shares,
              avgBuyPrice: price,
              currencySymbol: asset.currencySymbol,
            });
          }
        } else {
          // SELL
          if (existingPosIdx < 0 || newPositions[existingPosIdx].shares < shares) return prev;
          newBalance += orderTotal;
          const existing = newPositions[existingPosIdx];
          const remainingShares = existing.shares - shares;

          if (remainingShares <= 0) {
            newPositions = newPositions.filter((p) => p.assetId !== asset.id);
          } else {
            newPositions[existingPosIdx] = {
              ...existing,
              shares: remainingShares,
            };
          }
        }

        const newTrade: PaperTradeHistory = {
          id: `trade-${Date.now()}`,
          assetId: asset.id,
          symbol: asset.symbol,
          type,
          shares,
          price,
          total: orderTotal,
          timestamp: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
        };

        return {
          balance: Number(newBalance.toFixed(2)),
          positions: newPositions,
          trades: [newTrade, ...prev.trades],
        };
      });
    },
    []
  );

  const handleResetPortfolio = useCallback(() => {
    setPaperPortfolio({
      balance: 100000,
      positions: [],
      trades: [],
    });
  }, []);

  // Sync dark mode class with root html element
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
  }, [isDarkMode]);

  // Live Market Simulation Loop
  useEffect(() => {
    if (!isLiveSimulating) return;

    const interval = setInterval(() => {
      const indicesToTick: number[] = [];
      const numTicks = Math.floor(Math.random() * 4) + 1;
      for (let i = 0; i < numTicks; i++) {
        indicesToTick.push(Math.floor(Math.random() * assets.length));
      }

      const updates: Record<string, 'up' | 'down'> = {};

      setAssets((prevAssets) =>
        prevAssets.map((asset, idx) => {
          if (!indicesToTick.includes(idx)) return asset;

          const tickPercent =
            (Math.random() - 0.48) * (asset.category === 'crypto' ? 0.35 : 0.12);
          const priceChange = asset.price * (tickPercent / 100);
          const newPrice = Number(
            Math.max(0.001, asset.price + priceChange).toFixed(asset.price < 1 ? 4 : 2)
          );
          const newChange = Number((asset.change + priceChange).toFixed(asset.price < 1 ? 4 : 2));
          const newChangePercent = Number(
            (((newPrice - asset.openPrice) / asset.openPrice) * 100).toFixed(2)
          );

          const direction = priceChange >= 0 ? 'up' : 'down';
          updates[asset.id] = direction;

          const newSparkline = [...asset.sparkline.slice(1), newPrice];

          return {
            ...asset,
            price: newPrice,
            change: newChange,
            changePercent: newChangePercent,
            high24h: Math.max(asset.high24h, newPrice),
            low24h: Math.min(asset.low24h, newPrice),
            sparkline: newSparkline,
          };
        })
      );

      setTickUpdates(updates);

      setTimeout(() => {
        setTickUpdates({});
      }, 1200);
    }, 2400);

    return () => clearInterval(interval);
  }, [isLiveSimulating, assets.length]);

  // Category assets filtering
  const categoryAssets = assets.filter((asset) => {
    if (activeCategory === 'indices') return asset.category === 'indices';
    if (activeCategory === 'us-stocks') return asset.category === 'us-stocks';
    if (activeCategory === 'world-stocks') return asset.category === 'world-stocks';
    if (activeCategory === 'crypto') return asset.category === 'crypto';
    if (activeCategory === 'futures') return asset.category === 'futures';
    if (activeCategory === 'forex') return asset.category === 'forex';
    if (activeCategory === 'gov-bonds') return asset.category === 'gov-bonds';
    if (activeCategory === 'corp-bonds') return asset.category === 'corp-bonds';
    if (activeCategory === 'etfs') return asset.category === 'etfs';
    if (activeCategory === 'economy') return asset.category === 'economy';
    return true;
  });

  // Calculate breadth
  const advancers = categoryAssets.filter((a) => a.changePercent > 0).length;
  const decliners = categoryAssets.filter((a) => a.changePercent < 0).length;

  // Export Screener Data as CSV
  const handleExportCSV = useCallback(() => {
    const headers = ['Symbol', 'Name', 'Category', 'Price', 'Change', 'Change %', '24h High', '24h Low', 'Rating'];
    const rows = categoryAssets.map((a) => [
      `"${a.symbol}"`,
      `"${a.name}"`,
      `"${a.category}"`,
      a.price,
      a.change,
      `${a.changePercent}%`,
      a.high24h,
      a.low24h,
      `"${a.rating || 'Neutral'}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `tradingview_${activeCategory}_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [categoryAssets, activeCategory]);

  return (
    <div
      id="app-root-container"
      className={`min-h-screen flex flex-col transition-colors duration-200 ${
        isDarkMode ? 'bg-[#131722] text-[#d1d4dc]' : 'bg-[#f8f9fd] text-[#191b24]'
      }`}
    >
      {/* Top Navbar */}
      <Header
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        onOpenSearch={() => setIsSearchOpen(true)}
        isDarkMode={isDarkMode}
        onToggleDarkMode={() => setIsDarkMode(!isDarkMode)}
        isLiveSimulating={isLiveSimulating}
        onToggleLiveSimulation={() => setIsLiveSimulating(!isLiveSimulating)}
        watchlistCount={watchlist.length}
        onOpenWatchlist={() => setIsWatchlistOpen(true)}
        portfolioBalance={paperPortfolio.balance}
        onOpenPortfolio={() => setIsPortfolioOpen(true)}
      />

      {/* Real-time Ticker Tape Bar */}
      <div className="pt-16">
        <TickerTape
          assets={assets}
          onSelectAsset={setSelectedAsset}
          isDarkMode={isDarkMode}
          tickUpdates={tickUpdates}
        />
      </div>

      {/* Main Content Area */}
      <main className="flex-grow pb-16 px-4 sm:px-6 w-full max-w-[1280px] mx-auto flex flex-col gap-6 sm:gap-8 mt-4">
        {/* Hero Section with Title & Category Tab Pills */}
        <HeroSection
          activeCategory={activeCategory}
          onSelectCategory={setActiveCategory}
          selectedRegion={selectedRegion}
          onSelectRegion={setSelectedRegion}
          isDarkMode={isDarkMode}
        />

        {/* Pro Market Status Bar & Layout Switcher */}
        <MarketStatusBar
          isDarkMode={isDarkMode}
          advancers={advancers}
          decliners={decliners}
          totalAssets={categoryAssets.length}
          layoutMode={layoutMode}
          onSelectLayoutMode={setLayoutMode}
          onExportData={handleExportCSV}
        />

        {/* Heatmap Layout Mode */}
        {layoutMode === 'heatmap' ? (
          <MarketHeatmap
            assets={categoryAssets}
            onSelectAsset={setSelectedAsset}
            isDarkMode={isDarkMode}
          />
        ) : layoutMode === 'grid' ? (
          <MarketCardGrid
            assets={categoryAssets}
            onSelectAsset={setSelectedAsset}
            isDarkMode={isDarkMode}
            watchlist={watchlist}
            onToggleWatchlist={toggleWatchlist}
            tickUpdates={tickUpdates}
          />
        ) : (
          /* Table Layout Mode per Category */
          <>
            {activeCategory === 'indices' && (
              <IndicesView
                assets={categoryAssets}
                onSelectAsset={setSelectedAsset}
                isDarkMode={isDarkMode}
                watchlist={watchlist}
                onToggleWatchlist={toggleWatchlist}
                tickUpdates={tickUpdates}
              />
            )}

            {(activeCategory === 'us-stocks' || activeCategory === 'world-stocks') && (
              <StocksView
                assets={categoryAssets}
                categoryTitle={activeCategory === 'us-stocks' ? 'US Stocks' : 'World Stocks'}
                isDarkMode={isDarkMode}
                onSelectAsset={setSelectedAsset}
                watchlist={watchlist}
                onToggleWatchlist={toggleWatchlist}
                tickUpdates={tickUpdates}
              />
            )}

            {activeCategory === 'crypto' && (
              <CryptoView
                assets={categoryAssets}
                isDarkMode={isDarkMode}
                onSelectAsset={setSelectedAsset}
                watchlist={watchlist}
                onToggleWatchlist={toggleWatchlist}
                tickUpdates={tickUpdates}
              />
            )}

            {activeCategory === 'futures' && (
              <FuturesView
                assets={categoryAssets}
                isDarkMode={isDarkMode}
                onSelectAsset={setSelectedAsset}
                watchlist={watchlist}
                onToggleWatchlist={toggleWatchlist}
                tickUpdates={tickUpdates}
              />
            )}

            {activeCategory === 'forex' && (
              <ForexView
                assets={categoryAssets}
                isDarkMode={isDarkMode}
                onSelectAsset={setSelectedAsset}
                watchlist={watchlist}
                onToggleWatchlist={toggleWatchlist}
                tickUpdates={tickUpdates}
              />
            )}

            {(activeCategory === 'gov-bonds' || activeCategory === 'corp-bonds') && (
              <BondsView
                assets={categoryAssets}
                isCorporate={activeCategory === 'corp-bonds'}
                isDarkMode={isDarkMode}
                onSelectAsset={setSelectedAsset}
                watchlist={watchlist}
                onToggleWatchlist={toggleWatchlist}
                tickUpdates={tickUpdates}
              />
            )}

            {activeCategory === 'etfs' && (
              <ETFsView
                assets={categoryAssets}
                isDarkMode={isDarkMode}
                onSelectAsset={setSelectedAsset}
                watchlist={watchlist}
                onToggleWatchlist={toggleWatchlist}
                tickUpdates={tickUpdates}
              />
            )}

            {activeCategory === 'economy' && (
              <EconomyView
                assets={categoryAssets}
                indicators={ECONOMIC_INDICATORS}
                isDarkMode={isDarkMode}
                onSelectAsset={setSelectedAsset}
              />
            )}
          </>
        )}
      </main>

      {/* Interactive Instrument Detail Chart Modal */}
      <AssetDetailModal
        asset={selectedAsset}
        onClose={() => setSelectedAsset(null)}
        isDarkMode={isDarkMode}
        isWatchlisted={selectedAsset ? watchlist.includes(selectedAsset.id) : false}
        onToggleWatchlist={toggleWatchlist}
        paperPortfolio={paperPortfolio}
        onExecuteTrade={handleExecuteTrade}
      />

      {/* Command Search Palette (Ctrl+K) */}
      <SearchCommandModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        assets={assets}
        onSelectAsset={setSelectedAsset}
        isDarkMode={isDarkMode}
      />

      {/* Watchlist Quick Drawer */}
      <WatchlistDrawer
        isOpen={isWatchlistOpen}
        onClose={() => setIsWatchlistOpen(false)}
        watchlistIds={watchlist}
        assets={assets}
        onSelectAsset={setSelectedAsset}
        onRemoveFromWatchlist={toggleWatchlist}
        isDarkMode={isDarkMode}
      />

      {/* Paper Trading Portfolio Drawer */}
      <PaperPortfolioDrawer
        isOpen={isPortfolioOpen}
        onClose={() => setIsPortfolioOpen(false)}
        isDarkMode={isDarkMode}
        balance={paperPortfolio.balance}
        positions={paperPortfolio.positions}
        trades={paperPortfolio.trades}
        assets={assets}
        onSelectAsset={setSelectedAsset}
        onResetAccount={handleResetPortfolio}
      />

      {/* Global Footer */}
      <Footer isDarkMode={isDarkMode} onOpenSearch={() => setIsSearchOpen(true)} />
    </div>
  );
}
