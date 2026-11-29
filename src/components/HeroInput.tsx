import React, { useState } from 'react';
import { Clipboard, ArrowRight, Loader2, Sparkles, X, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { PlatformFilter, PlatformType, VideoData } from '../types.ts';
import { PWAInstallButton } from './PWAInstallButton.tsx';
import { PLATFORM_META, PlatformIcon } from './PlatformIcon.tsx';

interface HeroInputProps {
  url: string;
  selectedPlatform: PlatformFilter;
  onSelectPlatform: (platform: PlatformFilter) => void;
  onChangeUrl: (val: string) => void;
  onAnalyze: (urlToAnalyze?: string) => void;
  isLoading: boolean;
  loadingStep: string;
  error: string | null;
  onClearError: () => void;
  sampleVideos: VideoData[];
  onSelectSample: (sample: VideoData) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

const PLATFORM_OPTIONS: { id: PlatformFilter; label: string }[] = [
  { id: 'all', label: 'All Platforms' },
  { id: 'tiktok', label: 'TikTok' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'facebook', label: 'Facebook' },
];

export const HeroInput: React.FC<HeroInputProps> = ({
  url,
  selectedPlatform,
  onSelectPlatform,
  onChangeUrl,
  onAnalyze,
  isLoading,
  loadingStep,
  error,
  onClearError,
  sampleVideos,
  onSelectSample,
  onToast,
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const handlePaste = async () => {
    try {
      if (!navigator.clipboard?.readText) {
        onToast('Clipboard access not supported. Please paste manually.', 'info');
        return;
      }
      const text = await navigator.clipboard.readText();
      if (text) {
        onChangeUrl(text.trim());
        onClearError();
        onToast('Link pasted from clipboard!', 'success');
      } else {
        onToast('Clipboard is empty.', 'info');
      }
    } catch {
      onToast('Unable to read clipboard. Please paste manually.', 'info');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) {
      onToast('Please enter a TikTok, YouTube, Instagram, or Facebook link first.', 'error');
      return;
    }
    onAnalyze();
  };

  const placeholderText =
    selectedPlatform === 'all'
      ? 'Paste TikTok, YouTube, Instagram, or Facebook video link...'
      : PLATFORM_META[selectedPlatform].placeholder;

  const visibleSamples =
    selectedPlatform === 'all'
      ? sampleVideos
      : sampleVideos.filter((s) => s.platform === selectedPlatform);

  return (
    <div id="input" className="relative pt-6 sm:pt-10 pb-8 px-4 sm:px-6 max-w-4xl mx-auto text-center">
      {/* Background radial accent glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 sm:w-[540px] h-64 sm:h-80 bg-gradient-to-tr from-purple-600/20 via-indigo-600/15 to-blue-500/15 blur-3xl rounded-full pointer-events-none -z-10"
        aria-hidden="true"
      />

      {/* Main Headings */}
      <div className="space-y-4 mb-7">
        <div className="flex items-center justify-center">
          <PWAInstallButton variant="hero" />
        </div>
        <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Download{' '}
          <span className="bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500 dark:from-purple-400 dark:via-indigo-300 dark:to-blue-400 bg-clip-text text-transparent">
            All Social Videos
          </span>
        </h1>
        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto">
          Save public videos in HD from TikTok, YouTube, Instagram, and Facebook — fast, clean, and with creator rights respected.
        </p>
      </div>

      {/* Platform Selector Tabs */}
      <div className="flex flex-wrap items-center justify-center gap-2 mb-5">
        {PLATFORM_OPTIONS.map((opt) => {
          const isActive = selectedPlatform === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => onSelectPlatform(opt.id)}
              className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all flex items-center gap-2 border ${
                isActive
                  ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white border-transparent shadow-md shadow-purple-600/20'
                  : 'bg-white/90 hover:bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800/70 dark:hover:bg-slate-800 dark:text-slate-300 dark:border-slate-700/70'
              }`}
            >
              <PlatformIcon
                platform={opt.id}
                className={`w-4 h-4 ${
                  isActive
                    ? 'text-white'
                    : opt.id === 'all'
                    ? 'text-purple-500 dark:text-purple-400'
                    : PLATFORM_META[opt.id as PlatformType].accentText
                }`}
              />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>

      {/* URL Input Form */}
      <form onSubmit={handleSubmit} className="relative max-w-2xl mx-auto">
        <div
          className={`relative flex flex-col sm:flex-row items-center gap-2 p-2 rounded-2xl bg-white dark:bg-[#111827]/90 border transition-all duration-200 shadow-xl dark:shadow-2xl ${
            isFocused
              ? 'border-purple-500/80 ring-4 ring-purple-500/20 shadow-purple-500/10'
              : 'border-slate-200 hover:border-slate-300 dark:border-slate-700/80 dark:hover:border-slate-600'
          }`}
        >
          {/* Input field */}
          <div className="relative flex-1 w-full flex items-center">
            <input
              type="text"
              value={url}
              onChange={(e) => {
                onChangeUrl(e.target.value);
                if (error) onClearError();
              }}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder={placeholderText}
              disabled={isLoading}
              className="w-full bg-transparent pl-4 pr-24 py-3 text-sm sm:text-base text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none disabled:opacity-60"
            />

            {/* In-field clear button if text exists */}
            {url && !isLoading && (
              <button
                type="button"
                onClick={() => {
                  onChangeUrl('');
                  onClearError();
                }}
                className="absolute right-16 sm:right-20 p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-md transition-colors"
                title="Clear input"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            {/* In-field paste shortcut */}
            {!isLoading && (
              <button
                type="button"
                onClick={handlePaste}
                className="absolute right-2 px-2.5 py-1.5 text-xs font-semibold text-purple-700 hover:text-purple-800 bg-purple-100 hover:bg-purple-200 border border-purple-200 dark:text-purple-300 dark:hover:text-purple-200 dark:bg-purple-950/60 dark:hover:bg-purple-900/60 dark:border-purple-700/40 rounded-lg transition-colors flex items-center gap-1 shrink-0"
                title="Paste from clipboard"
              >
                <Clipboard className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Paste</span>
              </button>
            )}
          </div>

          {/* Analyze Video CTA button */}
          <button
            type="submit"
            disabled={isLoading || !url.trim()}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl font-semibold text-sm sm:text-base text-white bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 disabled:from-slate-300 disabled:to-slate-300 disabled:text-slate-500 dark:disabled:from-slate-700 dark:disabled:to-slate-800 dark:disabled:text-slate-400 disabled:cursor-not-allowed shadow-lg shadow-purple-600/25 hover:shadow-purple-600/40 active:scale-[0.98] transition-all flex items-center justify-center gap-2 shrink-0"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-white" />
                <span>Analyzing...</span>
              </>
            ) : (
              <>
                <span>Analyze Video</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </form>

      {/* Loading Progress State Indicator */}
      {isLoading && (
        <div className="mt-6 max-w-md mx-auto p-4 rounded-xl bg-purple-50 border border-purple-200 text-purple-800 dark:bg-purple-950/40 dark:border-purple-500/30 dark:text-purple-200 animate-in fade-in duration-300">
          <div className="flex items-center justify-center gap-3 text-sm font-medium">
            <Loader2 className="w-4 h-4 animate-spin text-purple-600 dark:text-purple-400" />
            <span>{loadingStep || 'Inspecting video link and available formats...'}</span>
          </div>
          <div className="w-full bg-purple-200 dark:bg-purple-950/80 rounded-full h-1.5 mt-3 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-400 h-1.5 rounded-full w-2/3 animate-pulse" />
          </div>
        </div>
      )}

      {/* Error Message with Help */}
      {error && !isLoading && (
        <div className="mt-5 max-w-2xl mx-auto p-4 rounded-xl bg-rose-50 border border-rose-200 dark:bg-rose-950/40 dark:border-rose-500/40 text-left flex items-start gap-3 animate-in fade-in">
          <ShieldAlert className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm">
            <p className="font-semibold text-rose-800 dark:text-rose-200">Unable to Process Video</p>
            <p className="text-rose-700 dark:text-rose-300/90">{error}</p>
            <div className="text-xs text-rose-600/90 dark:text-rose-400/80 pt-1">
              Tip: Ensure the link is from TikTok, YouTube, Instagram, or Facebook and set to public visibility.
            </div>
          </div>
          <button
            onClick={onClearError}
            className="text-rose-600 hover:text-rose-800 dark:text-rose-400 dark:hover:text-rose-200 p-1 ml-auto shrink-0"
            aria-label="Dismiss error"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Sample Quick-Test Links */}
      {visibleSamples.length > 0 && !isLoading && (
        <div className="mt-8 pt-6 border-t border-slate-200 dark:border-slate-800/80 max-w-3xl mx-auto">
          <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-purple-500 dark:text-purple-400" />
            <span>Quick Test Samples (Click to load)</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {visibleSamples.map((sample) => (
              <button
                key={sample.id}
                onClick={() => onSelectSample(sample)}
                className={`text-xs px-3 py-1.5 rounded-lg border transition-all text-left flex items-center gap-2 ${
                  sample.downloadPermitted
                    ? 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200 hover:border-purple-400 dark:bg-slate-800/70 dark:hover:bg-slate-700/80 dark:text-slate-200 dark:border-slate-700/70 dark:hover:border-purple-500/50'
                    : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-950/30 dark:hover:bg-amber-950/50 dark:text-amber-200/90 dark:border-amber-800/40'
                }`}
              >
                <PlatformIcon
                  platform={sample.platform}
                  className={`w-3.5 h-3.5 shrink-0 ${PLATFORM_META[sample.platform].accentText}`}
                />
                {sample.downloadPermitted ? (
                  <CheckCircle2 className="w-3 h-3 text-emerald-500 dark:text-emerald-400 shrink-0" />
                ) : (
                  <ShieldAlert className="w-3 h-3 text-amber-500 dark:text-amber-400 shrink-0" />
                )}
                <span className="font-medium truncate max-w-[140px] sm:max-w-[180px]">
                  {sample.author.name}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  {PLATFORM_META[sample.platform].label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
