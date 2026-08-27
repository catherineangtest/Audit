import React, { useState } from 'react';
import {
  Search,
  Globe,
  User,
  Moon,
  Sun,
  Activity,
  Bookmark,
  Briefcase,
  Menu,
  X,
  ChevronDown,
} from 'lucide-react';
import { MarketCategory } from '../types';

interface HeaderProps {
  activeCategory: MarketCategory;
  onSelectCategory: (category: MarketCategory) => void;
  onOpenSearch: () => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  isLiveSimulating: boolean;
  onToggleLiveSimulation: () => void;
  watchlistCount: number;
  onOpenWatchlist: () => void;
  portfolioBalance?: number;
  onOpenPortfolio?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeCategory,
  onSelectCategory,
  onOpenSearch,
  isDarkMode,
  onToggleDarkMode,
  isLiveSimulating,
  onToggleLiveSimulation,
  watchlistCount,
  onOpenWatchlist,
  portfolioBalance = 100000,
  onOpenPortfolio,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const navItems = [
    {
      id: 'products',
      name: 'Products',
      sub: ['Supercharts', 'Screeners', 'Economic Calendar', 'Heatmaps', 'Pine Script'],
    },
    {
      id: 'community',
      name: 'Community',
      sub: ['Trade Ideas', 'Educational Scripts', 'House Rules', 'Live Streams'],
    },
    {
      id: 'markets',
      name: 'Markets',
      isActive: true,
      sub: [
        { name: 'Indices', cat: 'indices' },
        { name: 'US Stocks', cat: 'us-stocks' },
        { name: 'Crypto', cat: 'crypto' },
        { name: 'Futures', cat: 'futures' },
        { name: 'Forex', cat: 'forex' },
        { name: 'Bonds', cat: 'gov-bonds' },
        { name: 'ETFs', cat: 'etfs' },
        { name: 'Economy', cat: 'economy' },
      ],
    },
    {
      id: 'brokers',
      name: 'Brokers',
      sub: ['TradeStation', 'Interactive Brokers', 'OANDA', 'Pepperstone'],
    },
    {
      id: 'more',
      name: 'More',
      sub: ['About Us', 'Pricing & Plans', 'Desktop App', 'Mobile App', 'Help Center'],
    },
  ];

  return (
    <nav
      id="top-nav-bar"
      className={`fixed top-0 left-0 right-0 z-50 h-16 border-b transition-colors duration-200 ${
        isDarkMode
          ? 'bg-[#131722] border-[#2a2e39] text-[#d1d4dc]'
          : 'bg-[#faf8ff] border-[#E0E3EB] text-[#191b24]'
      }`}
    >
      <div className="max-w-[1440px] mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Left Side: Brand & Search & Nav Links */}
        <div className="flex items-center gap-6 lg:gap-8">
          {/* Logo */}
          <button
            id="brand-logo"
            onClick={() => onSelectCategory('indices')}
            className="flex items-center gap-2.5 text-left focus:outline-none group cursor-pointer"
            aria-label="TradingView Home"
          >
            <div className="w-8 h-8 flex items-center justify-center text-primary-500 group-hover:scale-105 transition-transform">
              {/* Geometric TV icon matching authentic TradingView shape */}
              <svg
                fill="none"
                height="28"
                viewBox="0 0 32 32"
                width="28"
                xmlns="http://www.w3.org/2000/svg"
                className="text-current"
              >
                <path d="M12 8H8V24H12V8Z" fill="currentColor" />
                <path d="M24 16L18 8V24L24 16Z" fill="currentColor" />
              </svg>
            </div>
            <span
              className={`font-black text-xl tracking-tight hidden sm:inline-block ${
                isDarkMode ? 'text-white' : 'text-[#191b24]'
              }`}
            >
              TradingView
            </span>
          </button>

          {/* Search Bar Input */}
          <div className="relative hidden md:flex items-center">
            <button
              id="header-search-trigger"
              onClick={onOpenSearch}
              type="button"
              className={`flex items-center gap-2 w-64 lg:w-72 px-3.5 py-1.5 rounded-full text-sm border transition-all text-left group ${
                isDarkMode
                  ? 'bg-[#1e222d] border-[#2a2e39] text-[#787b86] hover:border-[#434651] hover:text-[#d1d4dc]'
                  : 'bg-[#F0F3FA] border-[#E0E3EB] text-[#6A6D78] hover:border-[#b2b5be] hover:text-[#191b24]'
              }`}
            >
              <Search className="w-4 h-4 text-inherit flex-shrink-0" />
              <span className="flex-grow truncate text-xs sm:text-sm">Search (Ctrl+K)</span>
              <kbd
                className={`hidden lg:inline-block text-[10px] uppercase font-mono px-1.5 py-0.5 rounded border ${
                  isDarkMode
                    ? 'bg-[#2a2e39] border-[#363a45] text-[#9db2d4]'
                    : 'bg-white border-gray-200 text-gray-500'
                }`}
              >
                ⌘K
              </kbd>
            </button>
          </div>

          {/* Nav Items (Desktop) */}
          <div className="hidden lg:flex items-center gap-6 text-sm font-medium">
            {navItems.map((item) => (
              <div
                key={item.id}
                className="relative group py-4"
                onMouseEnter={() => setActiveDropdown(item.id)}
                onMouseLeave={() => setActiveDropdown(null)}
              >
                <button
                  id={`nav-item-${item.id}`}
                  className={`flex items-center gap-1 transition-colors cursor-pointer ${
                    item.id === 'markets'
                      ? isDarkMode
                        ? 'text-[#2962FF] font-bold'
                        : 'text-[#0049db] font-bold'
                      : isDarkMode
                      ? 'text-[#9db2d4] hover:text-white'
                      : 'text-[#434656] hover:text-[#0049db]'
                  }`}
                >
                  <span>{item.name}</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-60 group-hover:rotate-180 transition-transform duration-150" />
                </button>

                {/* Dropdown Menu */}
                {activeDropdown === item.id && (
                  <div
                    className={`absolute top-full left-0 w-52 py-2 rounded-xl shadow-xl border backdrop-blur-md z-50 ${
                      isDarkMode
                        ? 'bg-[#1e222d]/95 border-[#2a2e39] text-[#d1d4dc]'
                        : 'bg-white/95 border-[#E0E3EB] text-[#191b24]'
                    }`}
                  >
                    {item.id === 'markets' ? (
                      <div className="p-1 space-y-0.5">
                        {(item.sub as { name: string; cat: string }[]).map((subItem) => (
                          <button
                            key={subItem.name}
                            onClick={() => {
                              onSelectCategory(subItem.cat as MarketCategory);
                              setActiveDropdown(null);
                            }}
                            className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between ${
                              activeCategory === subItem.cat
                                ? isDarkMode
                                  ? 'bg-[#2962FF]/20 text-[#2962FF]'
                                  : 'bg-blue-50 text-[#0049db] font-semibold'
                                : isDarkMode
                                ? 'hover:bg-[#2a2e39] text-[#b2b5be]'
                                : 'hover:bg-[#F0F3FA] text-[#434656]'
                            }`}
                          >
                            <span>{subItem.name}</span>
                            {activeCategory === subItem.cat && (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#2962FF]" />
                            )}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <div className="p-1 space-y-0.5">
                        {(item.sub as string[]).map((subName) => (
                          <button
                            key={subName}
                            onClick={() => {
                              onOpenSearch();
                              setActiveDropdown(null);
                            }}
                            className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors ${
                              isDarkMode
                                ? 'hover:bg-[#2a2e39] text-[#b2b5be] hover:text-white'
                                : 'hover:bg-[#F0F3FA] text-[#434656] hover:text-[#191b24]'
                            }`}
                          >
                            {subName}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right Side: Tools & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Mobile Search Button */}
          <button
            id="mobile-search-btn"
            onClick={onOpenSearch}
            className={`p-2 rounded-full md:hidden transition-colors ${
              isDarkMode
                ? 'hover:bg-[#2a2e39] text-[#9db2d4]'
                : 'hover:bg-[#F0F3FA] text-[#434656]'
            }`}
            aria-label="Search"
          >
            <Search className="w-5 h-5" />
          </button>

          {/* Live Tick Sim Pulse Indicator */}
          <button
            id="live-simulation-toggle"
            onClick={onToggleLiveSimulation}
            title={isLiveSimulating ? 'Live Market Ticks Active' : 'Live Ticks Paused'}
            className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
              isLiveSimulating
                ? isDarkMode
                  ? 'bg-emerald-950/60 border-emerald-800 text-emerald-400'
                  : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                : isDarkMode
                ? 'bg-gray-800/60 border-gray-700 text-gray-400'
                : 'bg-gray-100 border-gray-200 text-gray-500'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isLiveSimulating
                  ? 'bg-[#089981] animate-pulse shadow-[0_0_8px_#089981]'
                  : 'bg-gray-400'
              }`}
            />
            <span className="hidden md:inline">{isLiveSimulating ? 'LIVE TICKS' : 'PAUSED'}</span>
            <Activity className="w-3 h-3 opacity-80" />
          </button>

          {/* Watchlist Quick Button */}
          <button
            id="watchlist-drawer-btn"
            onClick={onOpenWatchlist}
            title="My Watchlist"
            className={`relative p-2 rounded-full transition-colors flex items-center justify-center ${
              isDarkMode
                ? 'hover:bg-[#2a2e39] text-[#9db2d4] hover:text-white'
                : 'hover:bg-[#F0F3FA] text-[#434656] hover:text-[#191b24]'
            }`}
            aria-label="Watchlist"
          >
            <Bookmark className="w-4.5 h-4.5" />
            {watchlistCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-4 h-4 bg-[#2962FF] text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white dark:ring-[#131722]">
                {watchlistCount}
              </span>
            )}
          </button>

          {/* Paper Portfolio Button */}
          {onOpenPortfolio && (
            <button
              id="portfolio-drawer-btn"
              onClick={onOpenPortfolio}
              title="Paper Trading Portfolio"
              className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
                isDarkMode
                  ? 'bg-[#1e222d] border-[#2a2e39] text-[#2962FF] hover:border-[#434651]'
                  : 'bg-[#F0F3FA] border-[#E0E3EB] text-[#0049db] hover:border-[#b2b5be]'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span className="font-mono font-bold text-[11px]">
                ${(portfolioBalance / 1000).toFixed(1)}k
              </span>
            </button>
          )}

          {/* Dark / Light Mode Toggle */}
          <button
            id="theme-toggle-btn"
            onClick={onToggleDarkMode}
            title={isDarkMode ? 'Switch to Light mode' : 'Switch to Dark mode'}
            className={`p-2 rounded-full transition-colors ${
              isDarkMode
                ? 'hover:bg-[#2a2e39] text-[#9db2d4] hover:text-yellow-400'
                : 'hover:bg-[#F0F3FA] text-[#434656] hover:text-[#191b24]'
            }`}
            aria-label="Toggle Theme"
          >
            {isDarkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
          </button>

          {/* Language Selector */}
          <button
            id="language-selector-btn"
            className={`hidden sm:flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold transition-colors ${
              isDarkMode
                ? 'hover:bg-[#2a2e39] text-[#9db2d4]'
                : 'hover:bg-[#F0F3FA] text-[#434656]'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>EN</span>
          </button>

          {/* User Profile */}
          <button
            id="user-profile-btn"
            onClick={onOpenSearch}
            className={`p-2 rounded-full transition-colors ${
              isDarkMode
                ? 'hover:bg-[#2a2e39] text-[#9db2d4] hover:text-white'
                : 'hover:bg-[#F0F3FA] text-[#434656] hover:text-[#191b24]'
            }`}
            aria-label="User Profile"
          >
            <User className="w-4.5 h-4.5" />
          </button>

          {/* Get Started Pill Button (Exact gradient matching screenshot) */}
          <a
            id="get-started-btn"
            href="#get-started"
            onClick={(e) => {
              e.preventDefault();
              onOpenSearch();
            }}
            className="bg-gradient-to-r from-blue-500 to-purple-500 text-white px-4 py-2 rounded-full font-bold text-xs sm:text-sm hover:opacity-95 active:scale-95 transition-all shadow-sm hover:shadow whitespace-nowrap cursor-pointer"
          >
            Get started
          </a>

          {/* Mobile Menu Hamburger */}
          <button
            id="mobile-menu-toggle"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={`p-2 rounded-lg lg:hidden transition-colors ${
              isDarkMode ? 'hover:bg-[#2a2e39] text-white' : 'hover:bg-[#F0F3FA] text-gray-700'
            }`}
            aria-label="Menu"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {isMobileMenuOpen && (
        <div
          className={`lg:hidden border-b px-4 py-4 space-y-3 ${
            isDarkMode ? 'bg-[#131722] border-[#2a2e39]' : 'bg-[#faf8ff] border-[#E0E3EB]'
          }`}
        >
          <div className="grid grid-cols-2 gap-2 pb-3 border-b border-gray-200 dark:border-gray-800">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  if (item.id === 'markets') onSelectCategory('indices');
                  setIsMobileMenuOpen(false);
                }}
                className={`text-left px-3 py-2 rounded-lg text-sm font-medium ${
                  item.id === 'markets'
                    ? isDarkMode
                      ? 'bg-[#2962FF]/20 text-[#2962FF]'
                      : 'bg-blue-50 text-[#0049db]'
                    : isDarkMode
                    ? 'text-gray-300 hover:bg-[#1e222d]'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between pt-1">
            <button
              onClick={() => {
                onToggleLiveSimulation();
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full border border-gray-300 dark:border-gray-700"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isLiveSimulating ? 'bg-[#089981] animate-ping' : 'bg-gray-400'
                }`}
              />
              <span>{isLiveSimulating ? 'Live Ticking Active' : 'Live Ticking Paused'}</span>
            </button>

            <button
              onClick={() => {
                onToggleDarkMode();
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border border-gray-300 dark:border-gray-700"
            >
              {isDarkMode ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
              <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};
