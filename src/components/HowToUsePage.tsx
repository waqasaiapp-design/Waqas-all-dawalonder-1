import React, { useState } from 'react';
import { Sparkles, CheckCircle2, Smartphone, Monitor, ShieldCheck, ArrowRight } from 'lucide-react';

interface HowToUsePageProps {
  onGoHome: () => void;
}

export const HowToUsePage: React.FC<HowToUsePageProps> = ({ onGoHome }) => {
  const [deviceTab, setDeviceTab] = useState<'mobile' | 'desktop'>('mobile');

  const steps = [
    {
      num: '01',
      title: 'Choose Any Public Video',
      desc: 'Open TikTok, YouTube, Instagram, or Facebook on your phone or browser and find the public video, Short, or Reel you want to save.',
      tip: 'Make sure the post visibility is Public and not set to Private or Friends-only.',
    },
    {
      num: '02',
      title: 'Copy the Share Link',
      desc: 'Tap the "Share" button on TikTok, YouTube, Instagram, or Facebook, then choose "Copy Link". On desktop, you can copy the link straight from the address bar.',
      tip: 'Works with tiktok.com, vt.tiktok.com, youtube.com, youtu.be, instagram.com/reel, facebook.com, and fb.watch links.',
    },
    {
      num: '03',
      title: 'Paste into Waqas All Video Downloader',
      desc: 'Select a platform tab or keep "All Platforms" active, tap "Paste" to insert the link, and press "Analyze Video". The app automatically detects the platform.',
      tip: 'We verify public availability and load video previews, thumbnails, and formats.',
    },
    {
      num: '04',
      title: 'Download HD Video or MP3 Audio',
      desc: 'Pick your preferred quality (HD 1080p/720p MP4, SD MP4, MP3 Audio, or Cover JPG) and tap Download to save directly to your device.',
      tip: 'On YouTube HD options, wait a few seconds after clicking while the stream finalizes.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-12 animate-in fade-in">
      {/* Hero Header */}
      <div className="text-center space-y-4 max-w-2xl mx-auto">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
          How to Use{' '}
          <span className="bg-gradient-to-r from-purple-500 to-blue-500 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
            Waqas All Video Downloader
          </span>
        </h1>
        <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base">
          Save public videos from TikTok, YouTube, Instagram, and Facebook in 4 simple steps on mobile or desktop.
        </p>

        {/* Device Switcher */}
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/60 mt-2">
          <button
            onClick={() => setDeviceTab('mobile')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              deviceTab === 'mobile'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <Smartphone className="w-4 h-4" />
            <span>Mobile (iPhone / Android)</span>
          </button>
          <button
            onClick={() => setDeviceTab('desktop')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              deviceTab === 'desktop'
                ? 'bg-purple-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
            }`}
          >
            <Monitor className="w-4 h-4" />
            <span>Desktop (Mac / Windows)</span>
          </button>
        </div>
      </div>

      {/* Steps Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {steps.map((step) => (
          <div
            key={step.num}
            className="p-6 rounded-2xl bg-white dark:bg-[#111827]/80 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors space-y-3 relative overflow-hidden shadow-sm dark:shadow-none"
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-2xl font-bold bg-gradient-to-r from-purple-500 to-blue-500 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
                {step.num}
              </span>
              <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800/80 flex items-center justify-center text-purple-600 dark:text-purple-400">
                <CheckCircle2 className="w-4 h-4" />
              </div>
            </div>

            <h3 className="text-lg font-bold text-slate-900 dark:text-white">{step.title}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{step.desc}</p>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-800/80 text-xs text-slate-500 dark:text-slate-400 flex items-start gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-purple-500 dark:text-purple-400 shrink-0 mt-0.5" />
              <span>{step.tip}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Device-Specific Tips */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-950/40 dark:to-blue-950/40 border border-purple-200 dark:border-purple-500/20 space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
          {deviceTab === 'mobile' ? 'Mobile Best Practices' : 'Desktop Best Practices'}
        </h3>
        <ul className="text-sm text-slate-700 dark:text-slate-300 space-y-2 list-disc list-inside">
          {deviceTab === 'mobile' ? (
            <>
              <li>
                <strong>iPhone (iOS):</strong> Videos save inside Safari Downloads. Tap the download arrow and choose &quot;Save Video&quot; to place it in Photos.
              </li>
              <li>
                <strong>Android:</strong> Saved MP4 and MP3 files appear immediately inside your Chrome Downloads &amp; Gallery apps.
              </li>
              <li>
                <strong>Auto-Detect Links:</strong> Simply copy a link from TikTok, YouTube, Instagram, or Facebook and tap &quot;Paste&quot;.
              </li>
            </>
          ) : (
            <>
              <li>
                <strong>Mac &amp; PC:</strong> Videos download directly into your default browser Downloads folder in MP4 or MP3 format.
              </li>
              <li>
                <strong>Multiple Resolutions:</strong> Choose between HD (720p/1080p) and lightweight SD (360p) options when available.
              </li>
              <li>
                <strong>Cross-Browser Ready:</strong> Runs cleanly on Chrome, Edge, Safari, Brave, and Firefox.
              </li>
            </>
          )}
        </ul>
      </div>

      {/* Call to action */}
      <div className="text-center pt-4">
        <button
          onClick={onGoHome}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 shadow-lg shadow-purple-600/20 transition-all"
        >
          <span>Try Downloading a Video Now</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
