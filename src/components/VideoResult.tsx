import React, { useEffect, useState } from 'react';
import { VideoData, FormatOption, ActiveDownloadTask, SavedDownloadItem } from '../types.ts';
import { PLATFORM_META, PlatformIcon } from './PlatformIcon.tsx';
import { formatBytes } from '../utils/downloadsDb.ts';
import {
  Download,
  Music,
  Heart,
  MessageCircle,
  Share2,
  Eye,
  CheckCircle2,
  AlertTriangle,
  Copy,
  ExternalLink,
  ShieldCheck,
  FileVideo,
  FileAudio,
  Image as ImageIcon,
  Loader2,
  FolderDown,
} from 'lucide-react';

interface VideoResultProps {
  video: VideoData;
  onDownload: (format: FormatOption) => void;
  onCopyLink: (link: string) => void;
  onShare: (video: VideoData) => void;
  activeTasks: ActiveDownloadTask[];
  savedItems: SavedDownloadItem[];
  onOpenDownloads: () => void;
}

export const VideoResult: React.FC<VideoResultProps> = ({
  video,
  onDownload,
  onCopyLink,
  onShare,
  activeTasks,
  savedItems,
  onOpenDownloads,
}) => {
  const [activeMediaTab, setActiveMediaTab] = useState<'preview' | 'cover'>('preview');
  const [previewFailed, setPreviewFailed] = useState(false);

  const previewUrl =
    video.previewStreamUrl !== undefined
      ? video.previewStreamUrl
      : video.formats.find((f) => f.type === 'video')?.directUrl || '';

  useEffect(() => {
    setPreviewFailed(false);
    setActiveMediaTab(previewUrl ? 'preview' : 'cover');
  }, [video.id, previewUrl]);

  const formatNumber = (num: number): string => {
    if (!num) return '—';
    if (num >= 1_000_000) return (num / 1_000_000).toFixed(1) + 'M';
    if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
    return num.toLocaleString();
  };

  const formatDuration = (sec: number): string => {
    if (!sec || sec <= 0) return '';
    const mins = Math.floor(sec / 60);
    const rem = sec % 60;
    return `${mins}:${rem < 10 ? `0${rem}` : rem}`;
  };

  const platformMeta = PLATFORM_META[video.platform || 'tiktok'];
  const isLandscape = video.aspectRatio === 'landscape';

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 my-8 animate-in fade-in duration-300">
      <div className="bg-white dark:bg-[#111827]/90 rounded-3xl border border-slate-200 dark:border-slate-700/80 shadow-xl dark:shadow-2xl overflow-hidden backdrop-blur-md">
        {/* Permission & Platform Header Banner */}
        <div
          className={`px-6 py-3.5 border-b flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm font-medium ${
            video.downloadPermitted
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-500/30 dark:text-emerald-300'
              : 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-950/40 dark:border-amber-500/30 dark:text-amber-300'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {video.downloadPermitted ? (
              <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
            )}
            <PlatformIcon platform={video.platform || 'tiktok'} className="w-4 h-4 shrink-0" />
            <span className="truncate">
              {platformMeta.label} ·{' '}
              {video.downloadPermitted
                ? 'Authorized Media · Downloads In-App'
                : 'Download Restricted by Creator / Platform'}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={() => onCopyLink(video.canonicalUrl || video.originalUrl)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700 dark:text-slate-200 dark:border-slate-700 transition-colors"
              title="Copy video link"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Link</span>
            </button>
            <button
              onClick={() => onShare(video)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700 dark:text-slate-200 dark:border-slate-700 transition-colors"
              title="Share video"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Left Column: Media Preview */}
          <div className="md:col-span-5 space-y-3">
            <div
              className={`relative ${
                isLandscape ? 'aspect-video' : 'aspect-[9/16] max-h-[480px]'
              } w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-center group shadow-xl`}
            >
              {activeMediaTab === 'preview' && previewUrl && !previewFailed ? (
                <video
                  key={`${video.id}-${previewUrl}`}
                  src={previewUrl}
                  poster={video.thumbnail}
                  controls
                  playsInline
                  preload="metadata"
                  onError={() => setPreviewFailed(true)}
                  className="w-full h-full object-contain bg-black"
                />
              ) : (
                <img
                  src={video.thumbnail || 'https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&auto=format&fit=crop&q=80'}
                  alt={video.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              )}

              {/* Duration badge */}
              {video.duration > 0 && (
                <div className="absolute top-3 left-3 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-md text-[11px] font-mono font-medium text-white pointer-events-none">
                  {formatDuration(video.duration)}
                </div>
              )}
            </div>

            {/* Media View Toggle Buttons */}
            <div className="flex items-center justify-center gap-2 p-1 bg-slate-100 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700/60">
              <button
                onClick={() => setActiveMediaTab('preview')}
                disabled={!previewUrl || previewFailed}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium transition-all disabled:opacity-50 ${
                  activeMediaTab === 'preview' && previewUrl && !previewFailed
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                Video Preview
              </button>
              <button
                onClick={() => setActiveMediaTab('cover')}
                className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-medium transition-all ${
                  activeMediaTab === 'cover' || !previewUrl || previewFailed
                    ? 'bg-purple-600 text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                }`}
              >
                Cover Poster
              </button>
            </div>
          </div>

          {/* Right Column: Video Details & In-App Download Options */}
          <div className="md:col-span-7 flex flex-col justify-between space-y-6">
            <div className="space-y-4">
              {/* Creator Profile Lockup */}
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={video.author.avatar}
                    alt={video.author.name}
                    referrerPolicy="no-referrer"
                    className="w-12 h-12 rounded-full object-cover border-2 border-purple-500/40 bg-slate-100 dark:bg-slate-800 shrink-0"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-bold text-base text-slate-900 dark:text-white truncate">
                        {video.author.name}
                      </h3>
                      {video.author.verified && (
                        <CheckCircle2 className="w-4 h-4 text-blue-500 dark:text-blue-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      @{video.author.username} · {platformMeta.label}
                    </p>
                  </div>
                </div>

                <a
                  href={video.author.profileUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 flex items-center gap-1 shrink-0 p-1.5 rounded-lg hover:bg-purple-50 dark:hover:bg-purple-950/40 transition-colors"
                >
                  <span>Source</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>

              {/* Title / Description */}
              <div>
                <p className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed break-words font-medium">
                  {video.title}
                </p>
              </div>

              {/* Music Soundtrack Tag */}
              {video.music && (
                <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 text-xs text-slate-700 dark:text-slate-300">
                  <Music className="w-4 h-4 text-purple-500 dark:text-purple-400 shrink-0" />
                  <span className="truncate">{video.music.title}</span>
                </div>
              )}

              {/* Stats Bar */}
              <div className="grid grid-cols-4 gap-2 pt-1 text-center">
                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800/80">
                  <div className="flex items-center justify-center gap-1 text-rose-500 dark:text-rose-400 text-xs mb-1">
                    <Heart className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Likes</span>
                  </div>
                  <span className="font-mono font-bold text-sm text-slate-900 dark:text-slate-100 tabular-nums">
                    {formatNumber(video.stats.likes)}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800/80">
                  <div className="flex items-center justify-center gap-1 text-blue-500 dark:text-blue-400 text-xs mb-1">
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Comments</span>
                  </div>
                  <span className="font-mono font-bold text-sm text-slate-900 dark:text-slate-100 tabular-nums">
                    {formatNumber(video.stats.comments)}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800/80">
                  <div className="flex items-center justify-center gap-1 text-emerald-500 dark:text-emerald-400 text-xs mb-1">
                    <Share2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Shares</span>
                  </div>
                  <span className="font-mono font-bold text-sm text-slate-900 dark:text-slate-100 tabular-nums">
                    {formatNumber(video.stats.shares)}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800/80">
                  <div className="flex items-center justify-center gap-1 text-purple-500 dark:text-purple-400 text-xs mb-1">
                    <Eye className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Views</span>
                  </div>
                  <span className="font-mono font-bold text-sm text-slate-900 dark:text-slate-100 tabular-nums">
                    {formatNumber(video.stats.views)}
                  </span>
                </div>
              </div>
            </div>

            {/* Download Options Section */}
            <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Download Inside App
                </h4>
                <button
                  onClick={onOpenDownloads}
                  className="text-xs font-semibold text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300 flex items-center gap-1"
                >
                  <FolderDown className="w-3.5 h-3.5" />
                  <span>Open My Downloads</span>
                </button>
              </div>

              {video.downloadPermitted ? (
                <div className="space-y-2.5">
                  {video.formats.map((fmt, idx) => {
                    const fmtKey = fmt.id || `${fmt.type}_${idx}`;
                    const activeTask = activeTasks.find(
                      (t) => t.videoId === video.id && t.formatLabel === fmt.quality && t.status !== 'error'
                    );
                    const savedMatch = savedItems.find(
                      (s) => s.videoId === video.id && s.formatLabel === fmt.quality
                    );
                    const isDownloading = Boolean(activeTask);
                    const isPrimary = idx === 0 && fmt.type === 'video';

                    const iconMap = {
                      video: (
                        <FileVideo
                          className={`w-4 h-4 shrink-0 ${
                            isPrimary ? 'text-white' : 'text-purple-500 dark:text-purple-400'
                          }`}
                        />
                      ),
                      audio: <FileAudio className="w-4 h-4 text-blue-500 dark:text-blue-400 shrink-0" />,
                      cover: <ImageIcon className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />,
                    };

                    return (
                      <div key={fmtKey} className="space-y-1.5">
                        <button
                          onClick={() => (savedMatch ? onOpenDownloads() : onDownload(fmt))}
                          disabled={isDownloading}
                          className={`w-full p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-all duration-200 text-left group ${
                            isPrimary
                              ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white border-purple-400/30 shadow-lg shadow-purple-600/20'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200 hover:border-slate-300 dark:bg-slate-800/80 dark:hover:bg-slate-700/80 dark:text-slate-200 dark:border-slate-700/70 dark:hover:border-slate-600'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className={`p-2 rounded-lg ${
                                isPrimary
                                  ? 'bg-white/20'
                                  : 'bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-transparent'
                              }`}
                            >
                              {iconMap[fmt.type]}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-sm truncate">{fmt.quality}</p>
                              <p
                                className={`text-xs ${
                                  isPrimary ? 'text-purple-100' : 'text-slate-500 dark:text-slate-400'
                                }`}
                              >
                                {activeTask
                                  ? activeTask.status === 'preparing'
                                    ? activeTask.progress >= 0
                                      ? `Preparing video stream (${activeTask.progress}%)...`
                                      : 'Preparing video stream inside app...'
                                    : `${
                                        activeTask.totalBytes > 0
                                          ? `Downloading ${formatBytes(activeTask.loadedBytes)} / ${formatBytes(activeTask.totalBytes)} (${activeTask.progress}%)`
                                          : `Downloading ${formatBytes(activeTask.loadedBytes)}...`
                                      }${activeTask.speedBps && activeTask.speedBps > 0 ? ` · ${formatBytes(activeTask.speedBps)}/s` : ''}`
                                  : savedMatch
                                  ? `Saved in App (${formatBytes(savedMatch.fileSize)}) · Tap to Play`
                                  : `Format: ${fmt.format.toUpperCase()} · ${fmt.sizeApprox}`}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {isDownloading ? (
                              <Loader2
                                className={`w-4 h-4 animate-spin ${
                                  isPrimary ? 'text-white' : 'text-purple-600 dark:text-purple-400'
                                }`}
                              />
                            ) : savedMatch ? (
                              <div
                                className={`p-2 rounded-lg ${
                                  isPrimary
                                    ? 'bg-white/20 text-white'
                                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-600/20 dark:text-emerald-300'
                                }`}
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </div>
                            ) : (
                              <div
                                className={`p-2 rounded-lg transition-transform group-hover:scale-110 ${
                                  isPrimary
                                    ? 'bg-white/20 text-white'
                                    : 'bg-purple-100 text-purple-700 dark:bg-purple-600/20 dark:text-purple-300'
                                }`}
                              >
                                <Download className="w-4 h-4" />
                              </div>
                            )}
                          </div>
                        </button>

                        {activeTask && (
                          <div className="w-full h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                            {activeTask.progress >= 0 ? (
                              <div
                                className="h-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all duration-200"
                                style={{ width: `${Math.max(6, activeTask.progress)}%` }}
                              />
                            ) : (
                              <div className="h-full w-2/3 bg-gradient-to-r from-purple-500 to-blue-500 animate-pulse" />
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 dark:bg-amber-950/30 dark:border-amber-600/40 dark:text-amber-200 space-y-2">
                  <div className="flex items-center gap-2 font-semibold text-sm">
                    <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span>Download Disabled by Creator</span>
                  </div>
                  <p className="text-xs text-amber-800 dark:text-amber-300/80 leading-relaxed">
                    {video.restrictionReason ||
                      'The creator has disabled public downloads for this video. Waqas All Video Downloader respects creator choices and copyright protections.'}
                  </p>
                  <p className="text-[11px] text-amber-700 dark:text-amber-400/70 pt-1">
                    You can still copy or share the official source link above.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
