import React from 'react';
import { PageTab } from '../types.ts';
import { ShieldCheck } from 'lucide-react';

interface FooterProps {
  onSelectTab: (tab: PageTab) => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectTab }) => {
  return (
    <footer className="mt-20 border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#070b14] py-12 text-slate-500 dark:text-slate-400 text-xs transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand lockup */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-blue-500 flex items-center justify-center text-white font-bold text-xs shadow-md shadow-purple-500/20">
              WD
            </div>
            <div>
              <span className="font-bold text-sm text-slate-900 dark:text-white">
                Waqas All Video Downloader
              </span>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                TikTok, YouTube, Instagram &amp; Facebook Video Downloader
              </p>
            </div>
          </div>

          {/* Clean links */}
          <nav className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600 dark:text-slate-300 font-medium">
            <button onClick={() => onSelectTab('home')} className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Home
            </button>
            <button onClick={() => onSelectTab('downloads')} className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Downloads
            </button>
            <button onClick={() => onSelectTab('how-to-use')} className="hover:text-slate-950 dark:hover:text-white transition-colors">
              How to Use
            </button>
            <button onClick={() => onSelectTab('faq')} className="hover:text-slate-950 dark:hover:text-white transition-colors">
              FAQ
            </button>
            <button onClick={() => onSelectTab('privacy')} className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Privacy Policy
            </button>
            <button onClick={() => onSelectTab('contact')} className="hover:text-slate-950 dark:hover:text-white transition-colors">
              Contact Us
            </button>
            <a
              href="/api/export-zip"
              download="waqas-all-video-downloader-latest.zip"
              className="text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 font-semibold transition-colors"
            >
              Download Project ZIP
            </a>
          </nav>
        </div>

        {/* Legal Disclaimer */}
        <div className="pt-6 border-t border-slate-200 dark:border-slate-800/60 text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed space-y-2">
          <p>
            <strong>Disclaimer:</strong> Waqas All Video Downloader is an independent web utility and is not affiliated with, sponsored by, or endorsed by TikTok (ByteDance Ltd.), YouTube (Google LLC), Instagram, or Facebook (Meta Platforms, Inc.). Downloading is strictly intended for publicly accessible media where downloading is authorized for personal, non-commercial use.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
              <span>Respects creator permissions &amp; copyright standards</span>
            </div>
            <div>
              © {new Date().getFullYear()} Waqas All Video Downloader. All rights reserved.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
