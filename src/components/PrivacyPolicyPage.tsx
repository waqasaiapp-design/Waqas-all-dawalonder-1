import React from 'react';
import { ShieldCheck, Lock, ServerOff, Database } from 'lucide-react';

export const PrivacyPolicyPage: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-10 animate-in fade-in">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
          <ShieldCheck className="w-4 h-4" />
          <span>Privacy &amp; Security Standard</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
          Last revised: November 2026 · Effective immediately
        </p>
      </div>

      {/* Highlights Bento */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-white dark:bg-[#111827]/80 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm dark:shadow-none">
          <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-600/20 dark:text-purple-400 flex items-center justify-center">
            <ServerOff className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">No Server Logs</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            We do not store your IP address, device fingerprints, or download history on our servers.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#111827]/80 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm dark:shadow-none">
          <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-600/20 dark:text-blue-400 flex items-center justify-center">
            <Database className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">Local Storage Only</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Your recent downloads list is saved exclusively inside your browser&apos;s private localStorage.
          </p>
        </div>

        <div className="p-5 rounded-2xl bg-white dark:bg-[#111827]/80 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm dark:shadow-none">
          <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-600/20 dark:text-emerald-400 flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 dark:text-white text-sm">Zero Account Needed</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            No signup or social login credentials are required to use Waqas All Video Downloader.
          </p>
        </div>
      </div>

      {/* Detailed Sections */}
      <div className="space-y-6 text-sm text-slate-600 dark:text-slate-300 leading-relaxed bg-white dark:bg-[#111827]/50 p-6 sm:p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm dark:shadow-none">
        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            1. Information We Do NOT Collect
          </h2>
          <p>
            Waqas All Video Downloader is designed as a privacy-first utility. When you analyze a TikTok, YouTube, Instagram, or Facebook URL, the link is processed in memory solely to resolve public metadata and available streams. We do not maintain user databases or profiling telemetry.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            2. Browser Local Storage
          </h2>
          <p>
            To let you easily re-download recent clips, the application stores your recent download metadata strictly within your browser&apos;s <code>localStorage</code>. You can clear this data at any moment using the &quot;Clear History&quot; button.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            3. Third-Party Platforms and Attribution
          </h2>
          <p>
            Waqas All Video Downloader is an independent web application and is not affiliated with, endorsed by, or sponsored by TikTok (ByteDance Ltd.), YouTube (Google LLC), Instagram, or Facebook (Meta Platforms, Inc.). All trademarks, audio, and video copyrights remain the property of their respective creators and platforms.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            4. Permitted Content &amp; Fair Use
          </h2>
          <p>
            Users are solely responsible for ensuring they have the right or permission to save and view downloaded media. Commercial redistribution or copyright infringement is strictly prohibited.
          </p>
        </section>
      </div>
    </div>
  );
};
