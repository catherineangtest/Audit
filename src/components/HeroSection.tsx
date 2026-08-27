import React, { useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { MarketCategory } from '../types';

interface HeroSectionProps {
  activeCategory: MarketCategory;
  onSelectCategory: (category: MarketCategory) => void;
  selectedRegion: string;
  onSelectRegion: (region: string) => void;
  isDarkMode: boolean;
}

const CATEGORIES: { id: MarketCategory; label: string }[] = [
  { id: 'indices', label: 'Indices' },
  { id: 'us-stocks', label: 'US stocks' },
  { id: 'world-stocks', label: 'World stocks' },
  { id: 'crypto', label: 'Crypto' },
  { id: 'futures', label: 'Futures' },
  { id: 'forex', label: 'Forex' },
  { id: 'gov-bonds', label: 'Government bonds' },
  { id: 'corp-bonds', label: 'Corporate bonds' },
  { id: 'etfs', label: 'ETFs' },
  { id: 'economy', label: 'Economy' },
];

const REGIONS = [
  { id: 'everywhere', label: 'Markets, everywhere' },
  { id: 'americas', label: 'Markets in Americas' },
  { id: 'europe', label: 'Markets in Europe' },
  { id: 'asia', label: 'Markets in Asia-Pacific' },
  { id: 'emerging', label: 'Emerging Markets' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  activeCategory,
  onSelectCategory,
  selectedRegion,
  onSelectRegion,
  isDarkMode,
}) => {
  const [isRegionDropdownOpen, setIsRegionDropdownOpen] = useState(false);

  const currentRegionLabel =
    REGIONS.find((r) => r.id === selectedRegion)?.label || 'Markets, everywhere';

  return (
    <section id="hero-section" className="flex flex-col items-center justify-center pt-8 sm:pt-12 pb-6 sm:pb-8">
      {/* Interactive Title with Region Dropdown */}
      <div className="relative mb-6 sm:mb-8">
        <button
          id="hero-title-dropdown-trigger"
          onClick={() => setIsRegionDropdownOpen(!isRegionDropdownOpen)}
          className={`group flex items-center justify-center gap-2 sm:gap-3 text-3xl sm:text-4xl md:text-5xl font-black tracking-tight transition-colors cursor-pointer ${
            isDarkMode ? 'text-white hover:text-[#2962FF]' : 'text-[#191b24] hover:text-[#0049db]'
          }`}
          aria-expanded={isRegionDropdownOpen}
        >
          <span className="text-center">{currentRegionLabel}</span>
          <ChevronDown
            className={`w-7 h-7 sm:w-10 sm:h-10 transition-transform duration-200 stroke-[2.5] ${
              isRegionDropdownOpen ? 'rotate-180 text-[#2962FF]' : 'text-inherit opacity-80'
            }`}
          />
        </button>

        {/* Region Dropdown Menu */}
        {isRegionDropdownOpen && (
          <>
            <div
              className="fixed inset-0 z-40"
              onClick={() => setIsRegionDropdownOpen(false)}
            />
            <div
              className={`absolute top-full left-1/2 transform -translate-x-1/2 mt-3 w-72 sm:w-80 py-2 rounded-2xl shadow-2xl border z-50 backdrop-blur-lg ${
                isDarkMode
                  ? 'bg-[#1e222d]/95 border-[#2a2e39] text-[#d1d4dc]'
                  : 'bg-white/95 border-[#E0E3EB] text-[#191b24]'
              }`}
            >
              <div className="px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#6A6D78]">
                Select Market Scope
              </div>
              <div className="p-1 space-y-1">
                {REGIONS.map((region) => (
                  <button
                    key={region.id}
                    onClick={() => {
                      onSelectRegion(region.id);
                      setIsRegionDropdownOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold text-left transition-colors ${
                      selectedRegion === region.id
                        ? isDarkMode
                          ? 'bg-[#2962FF]/20 text-[#2962FF]'
                          : 'bg-blue-50 text-[#0049db]'
                        : isDarkMode
                        ? 'hover:bg-[#2a2e39] text-[#b2b5be] hover:text-white'
                        : 'hover:bg-[#F0F3FA] text-[#434656] hover:text-[#191b24]'
                    }`}
                  >
                    <span>{region.label}</span>
                    {selectedRegion === region.id && (
                      <Check className="w-4 h-4 text-[#2962FF]" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      {/* Category Tabs (Pills matching screenshot) */}
      <div className="w-full flex items-center justify-start md:justify-center overflow-x-auto pb-3 pt-1 scrollbar-hide no-scrollbar px-2 sm:px-4">
        <div className="flex items-center gap-1.5 sm:gap-2 flex-nowrap md:flex-wrap justify-start md:justify-center min-w-max">
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                id={`category-tab-${cat.id}`}
                onClick={() => onSelectCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all duration-150 cursor-pointer ${
                  isActive
                    ? isDarkMode
                      ? 'bg-white text-[#131722] font-semibold shadow-sm'
                      : 'bg-[#191b24] text-white font-semibold shadow-sm'
                    : isDarkMode
                    ? 'text-[#9db2d4] hover:bg-[#1e222d] hover:text-white'
                    : 'text-[#434656] hover:bg-[#F0F3FA] hover:text-[#191b24]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
