import React, { useState, useEffect } from 'react';
import {
  PageTab,
  PlatformFilter,
  PlatformType,
  ThemeMode,
  VideoData,
  FormatOption,
  DownloadHistoryItem,
} from './types.ts';
import { Navbar } from './components/Navbar.tsx';
import { HeroInput } from './components/HeroInput.tsx';
import { VideoResult } from './components/VideoResult.tsx';
import { DownloadHistory } from './components/DownloadHistory.tsx';
import { HowToUsePage } from './components/HowToUsePage.tsx';
import { FaqPage } from './components/FaqPage.tsx';
import { PrivacyPolicyPage } from './components/PrivacyPolicyPage.tsx';
import { ContactPage } from './components/ContactPage.tsx';
import { Footer } from './components/Footer.tsx';
import { Toast, ToastMessage } from './components/Toast.tsx';
import {
  Sparkles,
  Zap,
  ShieldCheck,
  Music,
  ArrowRight,
  Lock,
} from 'lucide-react';

const STORAGE_KEY_HISTORY = 'tt_pro_download_history_v1';
const STORAGE_KEY_THEME = 'tt_pro_theme_preference';

function detectClientPlatform(inputUrl: string): PlatformType | null {
  const lower = inputUrl.toLowerCase();
  if (lower.includes('tiktok.com') || lower.includes('douyin.com') || lower.includes('tiktokv.com'))
    return 'tiktok';
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube';
  if (lower.includes('instagram.com') || lower.includes('instagr.am') || lower.includes('ddinstagram.com'))
    return 'instagram';
  if (lower.includes('facebook.com') || lower.includes('fb.watch') || lower.includes('fb.com'))
    return 'facebook';
  return null;
}

export default function App() {
  const [activeTab, setActiveTab] = useState<PageTab>('home');
  const [theme, setTheme] = useState<ThemeMode>('dark');
  const [url, setUrl] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<PlatformFilter>('all');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [currentVideo, setCurrentVideo] = useState<VideoData | null>(null);
  const [sampleVideos, setSampleVideos] = useState<VideoData[]>([]);
  const [history, setHistory] = useState<DownloadHistoryItem[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Initialize theme and load history from localStorage
  useEffect(() => {
    const savedTheme = (localStorage.getItem(STORAGE_KEY_THEME) as ThemeMode) || 'dark';
    setTheme(savedTheme);
    if (savedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    try {
      const savedHistory = localStorage.getItem(STORAGE_KEY_HISTORY);
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.warn('Failed to parse history:', e);
    }

    fetch('/api/samples')
      .then((res) => res.json())
      .then((data) => {
        if (data?.samples) {
          setSampleVideos(data.samples);
        }
      })
      .catch((err) => {
        console.warn('Failed to load sample videos:', err);
      });
  }, []);

  const handleToggleTheme = () => {
    const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    localStorage.setItem(STORAGE_KEY_THEME, nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const addToast = (message: string, type: 'success' | 'error' | 'info' = 'info') => {
    const id = Date.now().toString() + Math.random().toString(36).substring(2, 5);
    setToasts((prev) => [...prev, { id, type, message }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleChangeUrl = (val: string) => {
    setUrl(val);
    const detected = detectClientPlatform(val);
    if (detected) {
      setSelectedPlatform(detected);
    }
  };

  const handleAnalyze = async (overrideUrl?: string) => {
    const targetUrl = (overrideUrl || url).trim();
    if (!targetUrl) {
      addToast('Please enter a TikTok, YouTube, Instagram, or Facebook URL.', 'error');
      return;
    }

    const detected = detectClientPlatform(targetUrl);
    if (detected) {
      setSelectedPlatform(detected);
    }

    setError(null);
    setIsLoading(true);
    setLoadingStep(
      detected
        ? `Connecting to ${detected.charAt(0).toUpperCase() + detected.slice(1)} and verifying media...`
        : 'Resolving link and extracting available formats...'
    );

    try {
      const stepTimer = setTimeout(() => {
        setLoadingStep('Checking creator permissions and fetching HD download streams...');
      }, 800);

      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: targetUrl }),
      });

      clearTimeout(stepTimer);
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to inspect video link.');
      }

      setCurrentVideo(data.data);
      addToast('Video analyzed successfully!', 'success');

      setTimeout(() => {
        const resultEl = document.getElementById('video-result-anchor');
        if (resultEl) {
          resultEl.scrollIntoView({ behavior: 'smooth' });
        }
      }, 150);
    } catch (err: any) {
      const errMsg = err?.message || 'Unable to inspect video. Please verify the URL.';
      setError(errMsg);
      addToast(errMsg, 'error');
    } finally {
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  const handleSelectSample = (sample: VideoData) => {
    setUrl(sample.originalUrl);
    setSelectedPlatform(sample.platform);
    setError(null);
    setCurrentVideo(sample);
    addToast(`Loaded ${sample.platform} sample by ${sample.author.name}`, 'info');

    setTimeout(() => {
      const resultEl = document.getElementById('video-result-anchor');
      if (resultEl) {
        resultEl.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  };

  const handleDownload = (fmt: FormatOption) => {
    if (!currentVideo) return;

    if (!currentVideo.downloadPermitted) {
      addToast('Download is disabled by the creator for this video.', 'error');
      return;
    }

    const historyItem: DownloadHistoryItem = {
      id: Date.now().toString(),
      videoId: currentVideo.id,
      platform: currentVideo.platform,
      title: currentVideo.title,
      authorName: currentVideo.author.name,
      authorUsername: currentVideo.author.username,
      thumbnail: currentVideo.thumbnail,
      formatType: fmt.type,
      formatLabel: fmt.quality,
      downloadUrl: fmt.url,
      filename: fmt.filename,
      originalUrl: currentVideo.canonicalUrl || currentVideo.originalUrl,
      timestamp: Date.now(),
    };

    const updatedHistory = [
      historyItem,
      ...history.filter((h) => !(h.videoId === currentVideo.id && h.formatLabel === fmt.quality)),
    ];
    setHistory(updatedHistory);
    try {
      localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updatedHistory));
    } catch (e) {
      console.warn('Storage error:', e);
    }

    const link = document.createElement('a');
    link.href = fmt.url;
    link.setAttribute('download', fmt.filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast(
      currentVideo.platform === 'youtube' && fmt.type !== 'cover'
        ? `Preparing & downloading: ${fmt.filename}`
        : `Download started: ${fmt.filename}`,
      'success'
    );
  };

  const handleReDownload = (item: DownloadHistoryItem) => {
    const link = document.createElement('a');
    link.href = item.downloadUrl;
    link.setAttribute('download', item.filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast(`Re-downloading: ${item.filename}`, 'success');
  };

  const handleRemoveHistoryItem = (id: string) => {
    const updated = history.filter((h) => h.id !== id);
    setHistory(updated);
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
    addToast('Item removed from history.', 'info');
  };

  const handleClearHistory = () => {
    setHistory([]);
    localStorage.removeItem(STORAGE_KEY_HISTORY);
    addToast('Download history cleared.', 'info');
  };

  const handleCopyLink = async (linkText: string) => {
    try {
      await navigator.clipboard.writeText(linkText);
      addToast('Video link copied to clipboard!', 'success');
    } catch {
      addToast('Failed to copy link.', 'error');
    }
  };

  const handleShareApp = async () => {
    const shareData = {
      title: 'Waqas All Video Downloader',
      text: 'Download public HD videos & MP3 audio from TikTok, YouTube, Instagram, and Facebook.',
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
        addToast('Application shared!', 'success');
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          copyAppUrl();
        }
      }
    } else {
      copyAppUrl();
    }
  };

  const copyAppUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      addToast('App link copied to clipboard! Share it with friends.', 'success');
    } catch {
      addToast('Unable to share.', 'info');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#0b0f19] dark:text-slate-100 selection:bg-purple-600/30 selection:text-purple-900 dark:selection:text-purple-200 transition-colors">
      {/* Toast Notifications */}
      <Toast toasts={toasts} onDismiss={removeToast} />

      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onShareApp={handleShareApp}
      />

      {/* Main Content Area */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <div>
            {/* Hero Input Section */}
            <HeroInput
              url={url}
              selectedPlatform={selectedPlatform}
              onSelectPlatform={setSelectedPlatform}
              onChangeUrl={handleChangeUrl}
              onAnalyze={() => handleAnalyze()}
              isLoading={isLoading}
              loadingStep={loadingStep}
              error={error}
              onClearError={() => setError(null)}
              sampleVideos={sampleVideos}
              onSelectSample={handleSelectSample}
              onToast={addToast}
            />

            {/* Video Result Anchor & Card */}
            <div id="video-result-anchor">
              {currentVideo && (
                <VideoResult
                  video={currentVideo}
                  onDownload={handleDownload}
                  onCopyLink={handleCopyLink}
                  onShare={(vid) => handleCopyLink(vid.canonicalUrl || vid.originalUrl)}
                />
              )}
            </div>

            {/* Download History Section */}
            <DownloadHistory
              history={history}
              onClearHistory={handleClearHistory}
              onRemoveItem={handleRemoveHistoryItem}
              onReDownload={handleReDownload}
            />

            {/* Feature Highlights Grid */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 my-16">
              <div className="text-center space-y-3 mb-10 max-w-2xl mx-auto">
                <div className="inline-flex items-center gap-1.5 text-purple-600 dark:text-purple-300 text-xs font-semibold uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-purple-500 dark:text-purple-400" />
                  <span>4-in-1 Social Downloader</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                  Why Users Choose{' '}
                  <span className="bg-gradient-to-r from-purple-500 to-blue-500 dark:from-purple-400 dark:to-blue-400 bg-clip-text text-transparent">
                    Waqas All Video Downloader
                  </span>
                </h2>
                <p className="text-slate-600 dark:text-slate-400 text-sm">
                  One clean tool for TikTok, YouTube, Instagram, and Facebook — built for fast HD downloads and creator respect.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="p-6 rounded-2xl bg-white dark:bg-[#111827]/80 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all space-y-3 group shadow-sm dark:shadow-none">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-600/20 dark:text-purple-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Zap className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Full HD Quality</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Download up to 1080p MP4 videos from TikTok, YouTube, Instagram Reels, and Facebook Watch.
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white dark:bg-[#111827]/80 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all space-y-3 group shadow-sm dark:shadow-none">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-600/20 dark:text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Music className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">MP3 Audio Extraction</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Save crisp MP3 audio tracks from YouTube videos and TikTok clips directly to your device.
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white dark:bg-[#111827]/80 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all space-y-3 group shadow-sm dark:shadow-none">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 dark:bg-emerald-600/20 dark:text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Creator Rights Respected</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Only publicly accessible videos are supported, respecting privacy and creator download settings.
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white dark:bg-[#111827]/80 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all space-y-3 group shadow-sm dark:shadow-none">
                  <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-600/20 dark:text-indigo-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Lock className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">100% Private & Local</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    No sign-up or social account login needed. Your download history stays locally on your device.
                  </p>
                </div>
              </div>
            </section>

            {/* How It Works Teaser Banner */}
            <section className="max-w-5xl mx-auto px-4 sm:px-6 my-14">
              <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-purple-50 via-white to-blue-50 dark:from-purple-950/40 dark:via-[#111827] dark:to-blue-950/40 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm dark:shadow-none">
                <div className="space-y-2 text-center md:text-left">
                  <span className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                    Simple 4-Step Process
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    Need help saving videos to iPhone or Android?
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md">
                    Check out our illustrated guide for copying links from TikTok, YouTube, Instagram, and Facebook and saving them to your gallery.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setActiveTab('how-to-use');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-5 py-3 rounded-xl font-semibold text-xs sm:text-sm text-white bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-700 flex items-center gap-2 shrink-0 transition-colors"
                >
                  <span>View How to Use Guide</span>
                  <ArrowRight className="w-4 h-4 text-purple-400" />
                </button>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'how-to-use' && <HowToUsePage onGoHome={() => setActiveTab('home')} />}
        {activeTab === 'faq' && <FaqPage />}
        {activeTab === 'privacy' && <PrivacyPolicyPage />}
        {activeTab === 'contact' && <ContactPage onToast={addToast} />}
      </main>

      {/* Footer */}
      <Footer onSelectTab={setActiveTab} />
    </div>
  );
}
