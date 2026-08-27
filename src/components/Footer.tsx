import React from 'react';

interface FooterProps {
  isDarkMode: boolean;
  onOpenSearch: () => void;
}

export const Footer: React.FC<FooterProps> = ({ isDarkMode, onOpenSearch }) => {
  return (
    <footer
      id="main-footer"
      className={`border-t transition-colors mt-auto ${
        isDarkMode
          ? 'bg-[#131722] border-[#2a2e39] text-[#787b86]'
          : 'bg-[#faf8ff] border-[#E0E3EB] text-[#6A6D78]'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 sm:py-12 flex flex-col md:flex-row justify-between items-center gap-6 sm:gap-8">
        {/* Brand */}
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 flex items-center justify-center text-primary-500">
            <svg
              fill="none"
              height="24"
              viewBox="0 0 32 32"
              width="24"
              xmlns="http://www.w3.org/2000/svg"
              className="text-current"
            >
              <path d="M12 8H8V24H12V8Z" fill="currentColor" />
              <path d="M24 16L18 8V24L24 16Z" fill="currentColor" />
            </svg>
          </div>
          <span
            className={`font-black text-xl tracking-tight ${
              isDarkMode ? 'text-white' : 'text-[#191b24]'
            }`}
          >
            TradingView
          </span>
        </div>

        {/* Navigation Links matching exact screenshot */}
        <div className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm font-medium">
          <a
            href="#features"
            onClick={(e) => {
              e.preventDefault();
              onOpenSearch();
            }}
            className="hover:underline hover:text-[#0049db] dark:hover:text-[#2962FF] transition-colors"
          >
            Features
          </a>
          <a
            href="#pricing"
            onClick={(e) => {
              e.preventDefault();
              onOpenSearch();
            }}
            className="hover:underline hover:text-[#0049db] dark:hover:text-[#2962FF] transition-colors"
          >
            Pricing
          </a>
          <a
            href="#help"
            onClick={(e) => {
              e.preventDefault();
              onOpenSearch();
            }}
            className="hover:underline hover:text-[#0049db] dark:hover:text-[#2962FF] transition-colors"
          >
            Help Center
          </a>
          <a
            href="#terms"
            onClick={(e) => {
              e.preventDefault();
            }}
            className="hover:underline hover:text-[#0049db] dark:hover:text-[#2962FF] transition-colors"
          >
            Terms of Use
          </a>
          <a
            href="#privacy"
            onClick={(e) => {
              e.preventDefault();
            }}
            className="hover:underline hover:text-[#0049db] dark:hover:text-[#2962FF] transition-colors"
          >
            Privacy Policy
          </a>
          <a
            href="#cookies"
            onClick={(e) => {
              e.preventDefault();
            }}
            className="hover:underline hover:text-[#0049db] dark:hover:text-[#2962FF] transition-colors"
          >
            Cookies
          </a>
        </div>

        {/* Copyright */}
        <div className="text-xs text-center md:text-right">
          © 2024 TradingView, Inc.
        </div>
      </div>
    </footer>
  );
};
