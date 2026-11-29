import React, { useState } from 'react';
import { PageTab, ThemeMode } from '../types.ts';
import { Sun, Moon, Share2, Menu, X, ShieldCheck, Download, FolderDown, Loader2 } from 'lucide-react';
import { PWAInstallButton } from './PWAInstallButton.tsx';

interface NavbarProps {
  activeTab: PageTab;
  onSelectTab: (tab: PageTab) => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onShareApp: () => void;
  downloadsCount: number;
  activeDownloadsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  onSelectTab,
  theme,
  onToggleTheme,
  onShareApp,
  downloadsCount,
  activeDownloadsCount,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: PageTab; label: string }[] = [
    { id: 'home', label: 'Home' },
    { id: 'downloads', label: 'Downloads' },
    { id: 'how-to-use', label: 'How to Use' },
    { id: 'faq', label: 'FAQ' },
    { id: 'privacy', label: 'Privacy Policy' },
    { id: 'contact', label: 'Contact Us' },
  ];

  const handleTabClick = (tab: PageTab) => {
    onSelectTab(tab);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalBadge = activeDownloadsCount > 0 ? activeDownloadsCount : downloadsCount;

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-xl bg-white/85 dark:bg-[#0b0f19]/85 border-b border-slate-200 dark:border-slate-800/80 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 md:gap-4">
        {/* Brand Zone */}
        <button
          onClick={() => handleTabClick('home')}
          className="flex items-center gap-2 text-left focus:outline-none group shrink-0 min-w-0"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 via-indigo-600 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/20 group-hover:shadow-purple-500/40 transition-shadow shrink-0">
            <Download className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <span className="font-extrabold text-sm sm:text-base tracking-tight text-slate-900 dark:text-white truncate block max-w-[140px] sm:max-w-none">
              Waqas <span className="bg-gradient-to-r from-purple-500 to-blue-500 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">All Video Downloader</span>
            </span>
          </div>
        </button>

        {/* Center Nav Links (Desktop) */}
        <nav className="hidden lg:flex items-center gap-1">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            const isDownloads = item.id === 'downloads';
            return (
              <button
                key={item.id}
                onClick={() => handleTabClick(item.id)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all whitespace-nowrap flex items-center gap-1.5 ${
                  isActive
                    ? 'text-slate-900 bg-slate-100 dark:text-white dark:bg-slate-800/90 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70 dark:text-slate-400 dark:hover:text-slate-200 dark:hover:bg-slate-800/40'
                }`}
              >
                {isDownloads && activeDownloadsCount > 0 && (
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-500" />
                )}
                <span>{item.label}</span>
                {isDownloads && totalBadge > 0 && (
                  <span
                    className={`text-[11px] font-mono px-1.5 py-0.2 rounded-md ${
                      activeDownloadsCount > 0
                        ? 'bg-purple-600 text-white'
                        : 'bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-200'
                    }`}
                  >
                    {totalBadge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Zone: Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Quick Mobile Downloads Button (Always 1 tap away) */}
          <button
            onClick={() => handleTabClick('downloads')}
            className={`lg:hidden flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
              activeTab === 'downloads'
                ? 'bg-purple-600 text-white border-transparent'
                : 'text-slate-700 bg-slate-100 hover:bg-slate-200 border-slate-200 dark:text-slate-200 dark:bg-slate-800/70 dark:border-slate-700/60'
            }`}
            title="Open My Downloads"
            aria-label="Open My Downloads"
          >
            {activeDownloadsCount > 0 ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <FolderDown className="w-3.5 h-3.5" />
            )}
            <span className="hidden xs:inline">Downloads</span>
            {totalBadge > 0 && (
              <span className="font-mono text-[11px]">{totalBadge}</span>
            )}
          </button>

          <PWAInstallButton variant="navbar" />

          <button
            onClick={onShareApp}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 dark:text-slate-300 dark:hover:text-white dark:bg-slate-800/60 dark:hover:bg-slate-800 dark:border-slate-700/60 transition-colors"
            title="Share Application"
            aria-label="Share Waqas All Video Downloader"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share</span>
          </button>

          <button
            onClick={onToggleTheme}
            className="p-2 rounded-lg text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200 dark:text-slate-300 dark:hover:text-white dark:bg-slate-800/60 dark:hover:bg-slate-800 dark:border-slate-700/60 transition-colors"
            title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} mode`}
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? (
              <Sun className="w-4 h-4 text-amber-300" />
            ) : (
              <Moon className="w-4 h-4 text-indigo-600" />
            )}
          </button>

          {/* Mobile Menu Trigger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-slate-700 hover:text-slate-900 bg-slate-100 border border-slate-200 dark:text-slate-300 dark:hover:text-white dark:bg-slate-800/60 dark:border-slate-700/60 transition-colors"
            aria-label="Toggle mobile menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b0f19] px-4 pt-2 pb-4 space-y-1 animate-in fade-in slide-in-from-top-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleTabClick(item.id)}
              className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors flex items-center justify-between ${
                activeTab === item.id
                  ? 'bg-purple-600/15 text-purple-700 dark:bg-purple-600/20 dark:text-purple-300 border border-purple-500/30'
                  : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/60'
              }`}
            >
              <span>{item.label}</span>
              {item.id === 'downloads' && totalBadge > 0 && (
                <span className="text-xs font-mono px-2 py-0.5 rounded-md bg-purple-600/20 text-purple-600 dark:text-purple-300">
                  {totalBadge}
                </span>
              )}
            </button>
          ))}
          <div className="pt-2">
            <PWAInstallButton variant="banner" />
          </div>
          <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 px-2">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
              TikTok · YouTube · Instagram · Facebook
            </span>
            <span>Waqas DL</span>
          </div>
        </div>
      )}
    </header>
  );
};
