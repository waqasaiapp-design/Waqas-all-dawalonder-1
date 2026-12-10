import React, { useEffect, useRef, useState } from 'react';
import { ActiveDownloadTask, SavedDownloadItem } from '../types.ts';
import { PLATFORM_META, PlatformIcon } from './PlatformIcon.tsx';
import {
  exportBlobToDevice,
  formatBytes,
  getCachedBlob,
  getDownloadBlobFromDb,
  setCachedBlob,
  shareSavedFileToDevice,
} from '../utils/downloadsDb.ts';
import {
  Download,
  Play,
  Trash2,
  FolderDown,
  FileVideo,
  FileAudio,
  Image as ImageIcon,
  Loader2,
  X,
  HardDrive,
  ArrowLeft,
  AlertCircle,
  ExternalLink,
  CheckCircle2,
  Share2,
} from 'lucide-react';

interface DownloadsPageProps {
  savedItems: SavedDownloadItem[];
  activeTasks: ActiveDownloadTask[];
  autoSaveToGallery: boolean;
  recentCompletedId?: string | null;
  onDismissRecentCompleted?: () => void;
  onToggleAutoSaveGallery: () => void;
  onCancelTask: (taskId: string) => void;
  onDismissTask: (taskId: string) => void;
  onDeleteSaved: (id: string) => void;
  onClearAll: () => void;
  onGoHome: () => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info') => void;
}

export const DownloadsPage: React.FC<DownloadsPageProps> = ({
  savedItems,
  activeTasks,
  autoSaveToGallery,
  recentCompletedId,
  onDismissRecentCompleted,
  onToggleAutoSaveGallery,
  onCancelTask,
  onDismissTask,
  onDeleteSaved,
  onClearAll,
  onGoHome,
  onToast,
}) => {
  const [filter, setFilter] = useState<'all' | 'video' | 'audio' | 'cover'>('all');
  const [playingItem, setPlayingItem] = useState<SavedDownloadItem | null>(null);
  const [playingObjectUrl, setPlayingObjectUrl] = useState<string | null>(null);
  const [isOpeningMedia, setIsOpeningMedia] = useState<string | null>(null);
  const [blobUrls, setBlobUrls] = useState<Record<string, string>>({});

  const blobUrlsRef = useRef<Record<string, string>>({});

  const recentCompletedItem = recentCompletedId
    ? savedItems.find((s) => s.id === recentCompletedId) || null
    : null;

  // Preload local in-app blob URLs so Save to Gallery & Share stay 100% inside the app (never opens Chrome)
  useEffect(() => {
    let cancelled = false;
    const validIds = new Set(savedItems.map((i) => i.id));

    // Revoke any URLs for removed items
    let changed = false;
    for (const key of Object.keys(blobUrlsRef.current)) {
      if (!validIds.has(key)) {
        try {
          URL.revokeObjectURL(blobUrlsRef.current[key]);
        } catch {
          // ignore
        }
        delete blobUrlsRef.current[key];
        changed = true;
      }
    }
    if (changed) {
      setBlobUrls({ ...blobUrlsRef.current });
    }

    const loadMissing = async () => {
      for (const item of savedItems) {
        if (cancelled) break;
        if (blobUrlsRef.current[item.id]) continue;
        try {
          const blob = getCachedBlob(item.id) || (await getDownloadBlobFromDb(item.id));
          if (blob && !cancelled) {
            setCachedBlob(item.id, blob);
            const url = URL.createObjectURL(blob);
            blobUrlsRef.current[item.id] = url;
            setBlobUrls((prev) => ({ ...prev, [item.id]: url }));
          }
        } catch {
          // ignore per-item error
        }
      }
    };
    loadMissing();

    return () => {
      cancelled = true;
    };
  }, [savedItems]);

  useEffect(() => {
    return () => {
      Object.values(blobUrlsRef.current).forEach((u) => {
        try {
          URL.revokeObjectURL(u);
        } catch {
          // ignore
        }
      });
      blobUrlsRef.current = {};
    };
  }, []);

  useEffect(() => {
    return () => {
      if (playingObjectUrl) {
        URL.revokeObjectURL(playingObjectUrl);
      }
    };
  }, [playingObjectUrl]);

  const handleClosePlayer = () => {
    if (playingObjectUrl) {
      URL.revokeObjectURL(playingObjectUrl);
    }
    setPlayingObjectUrl(null);
    setPlayingItem(null);
  };

  const handlePlayInApp = async (item: SavedDownloadItem) => {
    setIsOpeningMedia(item.id);
    try {
      const blob = getCachedBlob(item.id) || (await getDownloadBlobFromDb(item.id));
      if (!blob) {
        onToast('Downloaded file could not be loaded from app storage.', 'error');
        return;
      }
      setCachedBlob(item.id, blob);
      if (playingObjectUrl) {
        URL.revokeObjectURL(playingObjectUrl);
      }
      const objectUrl = URL.createObjectURL(blob);
      setPlayingObjectUrl(objectUrl);
      setPlayingItem(item);
    } catch {
      onToast('Failed to open media inside app.', 'error');
    } finally {
      setIsOpeningMedia(null);
    }
  };

  // Pure in-app local Blob save (never redirects to Chrome or external URLs)
  const handleLocalBlobSave = async (item: SavedDownloadItem) => {
    const cached = getCachedBlob(item.id);
    if (cached) {
      exportBlobToDevice(cached, item.filename);
      onToast(`Saved from App to Gallery / Downloads: ${item.filename}`, 'success');
      return;
    }
    try {
      const blob = await getDownloadBlobFromDb(item.id);
      if (!blob) {
        onToast('File not found in app storage.', 'error');
        return;
      }
      setCachedBlob(item.id, blob);
      exportBlobToDevice(blob, item.filename);
      onToast(`Saved from App to Gallery / Downloads: ${item.filename}`, 'success');
    } catch {
      onToast('Could not save file from app storage.', 'error');
    }
  };

  const handleShareToGallery = async (item: SavedDownloadItem) => {
    const cached = getCachedBlob(item.id);
    if (cached) {
      const status = await shareSavedFileToDevice(cached, item.filename, item.title);
      if (status === 'shared') {
        onToast('Saved / shared directly from app!', 'success');
        return;
      }
      if (status === 'cancelled') return;
    }
    try {
      const blob = cached || (await getDownloadBlobFromDb(item.id));
      if (!blob) {
        onToast('File not found in app storage.', 'error');
        return;
      }
      setCachedBlob(item.id, blob);
      const status = await shareSavedFileToDevice(blob, item.filename, item.title);
      if (status === 'shared') {
        onToast('Saved / shared directly from app!', 'success');
        return;
      }
      if (status === 'cancelled') return;
      exportBlobToDevice(blob, item.filename);
      onToast(`Saved to Device / Gallery: ${item.filename}`, 'success');
    } catch {
      onToast('Tap "Save to Gallery" to save locally.', 'info');
    }
  };

  const totalStorageBytes = savedItems.reduce((sum, item) => sum + (item.fileSize || 0), 0);

  const filteredItems =
    filter === 'all' ? savedItems : savedItems.filter((item) => item.formatType === filter);

  const formatTime = (ts: number): string => {
    const diff = Date.now() - ts;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const renderGallerySaveControl = (item: SavedDownloadItem, variant: 'banner' | 'card' | 'modal') => {
    const readyBlobUrl = blobUrls[item.id];
    const className =
      variant === 'banner'
        ? 'px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-500 shadow-sm flex items-center gap-1.5 transition-colors'
        : variant === 'modal'
        ? 'px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 flex items-center gap-1.5 shrink-0'
        : 'py-2 px-3 rounded-xl text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 dark:text-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 flex items-center gap-1.5 transition-colors';

    if (readyBlobUrl) {
      return (
        <a
          href={readyBlobUrl}
          download={item.filename}
          onClick={() => onToast(`Saving to Gallery / Downloads: ${item.filename}`, 'success')}
          className={className}
          title="Save directly from app to Phone Gallery / Downloads"
        >
          <Download className="w-3.5 h-3.5" />
          <span className={variant === 'card' ? 'hidden sm:inline' : ''}>Save to Gallery</span>
        </a>
      );
    }

    return (
      <button
        onClick={() => handleLocalBlobSave(item)}
        className={className}
        title="Save directly from app to Phone Gallery / Downloads"
      >
        <Download className="w-3.5 h-3.5" />
        <span className={variant === 'card' ? 'hidden sm:inline' : ''}>Save to Gallery</span>
      </button>
    );
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8 animate-in fade-in">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
            <HardDrive className="w-4 h-4" />
            <span>In-App Offline Library</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            My Downloads
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {savedItems.length} {savedItems.length === 1 ? 'file' : 'files'} saved inside app ·{' '}
            <span className="font-mono font-medium text-slate-800 dark:text-slate-200">
              {formatBytes(totalStorageBytes)}
            </span>{' '}
            used
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-center">
          <button
            onClick={onToggleAutoSaveGallery}
            aria-pressed={autoSaveToGallery}
            className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border flex items-center gap-1.5 transition-colors ${
              autoSaveToGallery
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-700/60 dark:hover:bg-emerald-950/60'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100 dark:bg-slate-800/80 dark:text-slate-300 dark:border-slate-700 dark:hover:bg-slate-700'
            }`}
            title="Automatically save to Phone Gallery / Downloads folder when in-app download hits 100%"
          >
            <FolderDown className="w-4 h-4 shrink-0" />
            <span>Auto-Save to Gallery: {autoSaveToGallery ? 'ON' : 'OFF'}</span>
          </button>

          <button
            onClick={onGoHome}
            className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 hover:text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 dark:text-slate-200 dark:bg-slate-800/80 dark:hover:bg-slate-700 dark:border-slate-700 flex items-center gap-1.5 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Downloader</span>
          </button>

          {savedItems.length > 0 && (
            <button
              onClick={onClearAll}
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold text-rose-700 hover:text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-200 dark:text-rose-300 dark:bg-rose-950/40 dark:hover:bg-rose-950/70 dark:border-rose-900/50 flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </div>

      {/* Instant 100% Complete In-App Save Banner (100% local, never opens Chrome) */}
      {recentCompletedItem && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 dark:bg-emerald-950/35 dark:border-emerald-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-start gap-3 min-w-0">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-emerald-900 dark:text-emerald-200 truncate">
                100% Complete Inside App: {recentCompletedItem.title}
              </p>
              <p className="text-xs text-emerald-800 dark:text-emerald-300/85">
                Saved inside App ({formatBytes(recentCompletedItem.fileSize)}). Play offline right here or save locally to your Phone Gallery:
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {renderGallerySaveControl(recentCompletedItem, 'banner')}
            <button
              onClick={() => handleShareToGallery(recentCompletedItem)}
              className="px-3 py-2 rounded-xl text-xs font-semibold text-emerald-800 bg-white hover:bg-emerald-100 border border-emerald-200 dark:text-emerald-200 dark:bg-slate-900/70 dark:border-emerald-700/60 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors"
              title="Save / Share directly to Photos or Files"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Save / Share</span>
            </button>
            {onDismissRecentCompleted && (
              <button
                onClick={onDismissRecentCompleted}
                className="p-1.5 rounded-lg text-emerald-700 hover:bg-emerald-100 dark:text-emerald-300 dark:hover:bg-emerald-900/50 transition-colors"
                aria-label="Dismiss banner"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Active In-App Downloads Queue */}
      {activeTasks.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Active Downloads ({activeTasks.length})
          </h2>
          <div className="space-y-3">
            {activeTasks.map((task) => {
              const platformMeta = PLATFORM_META[task.platform || 'tiktok'];
              const isError = task.status === 'error';

              return (
                <div
                  key={task.id}
                  className={`p-4 rounded-2xl border transition-all ${
                    isError
                      ? 'bg-rose-50 border-rose-200 dark:bg-rose-950/30 dark:border-rose-500/40'
                      : 'bg-white dark:bg-[#111827]/90 border-purple-200 dark:border-purple-500/30 shadow-md'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shrink-0 flex items-center justify-center">
                        {task.thumbnail ? (
                          <img
                            src={task.thumbnail}
                            alt={task.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <PlatformIcon platform={task.platform} className={`w-5 h-5 ${platformMeta.accentText}`} />
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="font-semibold text-sm text-slate-900 dark:text-white truncate">
                          {task.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          <span className={platformMeta.accentText}>{platformMeta.label}</span>
                          <span>·</span>
                          <span>{task.formatLabel}</span>
                          <span>·</span>
                          <span className="font-mono">
                            {task.status === 'preparing'
                              ? task.progress >= 0
                                ? `Preparing stream (${task.progress}%) · starts automatically...`
                                : 'Preparing fast stream...'
                              : task.status === 'downloading'
                              ? `${
                                  task.totalBytes > 0
                                    ? `${formatBytes(task.loadedBytes)} / ${formatBytes(task.totalBytes)} (${task.progress}%)`
                                    : `${formatBytes(task.loadedBytes)} downloaded`
                                }${task.speedBps && task.speedBps > 0 ? ` · ${formatBytes(task.speedBps)}/s` : ''}`
                              : task.error || 'Download failed'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {isError ? (
                      <button
                        onClick={() => onDismissTask(task.id)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-100 dark:text-rose-400 dark:hover:bg-rose-950/50 transition-colors shrink-0"
                        title="Dismiss"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => onCancelTask(task.id)}
                        className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-rose-600 bg-slate-100 hover:bg-rose-50 dark:text-slate-300 dark:bg-slate-800 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 transition-colors shrink-0"
                      >
                        Cancel
                      </button>
                    )}
                  </div>

                  {!isError ? (
                    <div className="mt-3 w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      {task.progress >= 0 ? (
                        <div
                          className="h-full bg-gradient-to-r from-purple-600 via-indigo-500 to-blue-500 transition-all duration-200"
                          style={{ width: `${Math.max(5, task.progress)}%` }}
                        />
                      ) : (
                        <div className="h-full w-2/3 bg-gradient-to-r from-purple-600 via-indigo-500 to-blue-500 animate-pulse" />
                      )}
                    </div>
                  ) : (
                    <div className="mt-2 flex items-center gap-1.5 text-xs text-rose-700 dark:text-rose-300">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{task.error || 'Unable to complete download.'}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Filter Tabs */}
      {savedItems.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'all', label: `All (${savedItems.length})` },
              { id: 'video', label: `Videos (${savedItems.filter((i) => i.formatType === 'video').length})` },
              { id: 'audio', label: `Audio (${savedItems.filter((i) => i.formatType === 'audio').length})` },
              { id: 'cover', label: `Covers (${savedItems.filter((i) => i.formatType === 'cover').length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all border ${
                filter === tab.id
                  ? 'bg-purple-600 text-white border-transparent shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 dark:bg-slate-800/70 dark:text-slate-300 dark:border-slate-700/70 dark:hover:bg-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {/* Saved Items Grid */}
      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => {
            const platformMeta = PLATFORM_META[item.platform || 'tiktok'];
            const isOpening = isOpeningMedia === item.id;
            const typeIcon =
              item.formatType === 'audio' ? (
                <FileAudio className="w-4 h-4 text-blue-500 dark:text-blue-400" />
              ) : item.formatType === 'cover' ? (
                <ImageIcon className="w-4 h-4 text-emerald-500 dark:text-emerald-400" />
              ) : (
                <FileVideo className="w-4 h-4 text-purple-500 dark:text-purple-400" />
              );

            return (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-white dark:bg-[#111827]/85 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all shadow-sm dark:shadow-none flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <button
                    onClick={() => handlePlayInApp(item)}
                    className="relative w-20 h-24 rounded-xl bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shrink-0 group focus:outline-none"
                    title="Play inside app"
                  >
                    {item.thumbnail ? (
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-slate-800">
                        {typeIcon}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-90 group-hover:opacity-100 transition-opacity">
                      {isOpening ? (
                        <Loader2 className="w-6 h-6 text-white animate-spin" />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-purple-600/90 text-white flex items-center justify-center shadow-lg">
                          <Play className="w-4 h-4 ml-0.5 fill-current" />
                        </div>
                      )}
                    </div>
                  </button>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold">
                      <PlatformIcon platform={item.platform} className={`w-3.5 h-3.5 ${platformMeta.accentText}`} />
                      <span className={platformMeta.accentText}>{platformMeta.label}</span>
                      <span className="text-slate-400">·</span>
                      <span className="text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" />
                        {item.savedToGallery ? 'Saved in App & Gallery' : 'Saved in App'}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2 leading-snug">
                      {item.title}
                    </h3>

                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-slate-500 dark:text-slate-400">
                      <span>@{item.authorUsername}</span>
                      <span>·</span>
                      <span className="font-mono">{formatBytes(item.fileSize)}</span>
                      <span>·</span>
                      <span>{formatTime(item.createdAt)}</span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-slate-800/80">
                  <button
                    onClick={() => handlePlayInApp(item)}
                    disabled={isOpening}
                    className="flex-1 py-2 px-3 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 flex items-center justify-center gap-1.5 shadow-sm transition-all"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{item.formatType === 'cover' ? 'View' : 'Play in App'}</span>
                  </button>

                  {renderGallerySaveControl(item, 'card')}

                  <button
                    onClick={() => handleShareToGallery(item)}
                    className="p-2 rounded-xl text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 dark:text-slate-300 dark:hover:text-white dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
                    title="Save / Share to Phone Photos"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                  </button>

                  <a
                    href={item.originalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 dark:text-slate-400 dark:hover:text-white dark:bg-slate-800 dark:hover:bg-slate-700 transition-colors"
                    title="Open original link"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>

                  <button
                    onClick={() => onDeleteSaved(item.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 dark:hover:text-rose-400 transition-colors"
                    title="Delete from app"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        activeTasks.length === 0 && (
          <div className="py-16 px-6 rounded-3xl bg-white dark:bg-[#111827]/70 border border-slate-200 dark:border-slate-800 text-center space-y-4 shadow-sm dark:shadow-none">
            <div className="w-14 h-14 rounded-2xl bg-purple-100 text-purple-600 dark:bg-purple-600/20 dark:text-purple-400 mx-auto flex items-center justify-center">
              <FolderDown className="w-7 h-7" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                No Downloaded Videos Yet
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400">
                When you download a video, MP3, or cover from TikTok, YouTube, Instagram, or Facebook, it downloads 100% inside the app and saves locally without opening Chrome.
              </p>
            </div>
            <button
              onClick={onGoHome}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 shadow-lg shadow-purple-600/20 transition-all"
            >
              Download Your First Video
            </button>
          </div>
        )
      )}

      {/* In-App Media Player Modal */}
      {playingItem && playingObjectUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-4 animate-in fade-in"
          onClick={handleClosePlayer}
        >
          <div
            className="w-full max-w-3xl rounded-3xl bg-[#0f172a] border border-slate-700 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-slate-800 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-white truncate">{playingItem.title}</p>
                <p className="text-xs text-slate-400 truncate">
                  {PLATFORM_META[playingItem.platform].label} · @{playingItem.authorUsername} ·{' '}
                  {formatBytes(playingItem.fileSize)}
                </p>
              </div>
              <button
                onClick={handleClosePlayer}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0"
                aria-label="Close player"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-black flex items-center justify-center max-h-[70vh]">
              {playingItem.formatType === 'video' ? (
                <video
                  src={playingObjectUrl}
                  poster={playingItem.thumbnail}
                  controls
                  autoPlay
                  playsInline
                  className="w-full max-h-[70vh] object-contain"
                />
              ) : playingItem.formatType === 'audio' ? (
                <div className="w-full p-8 flex flex-col items-center gap-5 bg-slate-950">
                  {playingItem.thumbnail && (
                    <img
                      src={playingItem.thumbnail}
                      alt={playingItem.title}
                      className="w-40 h-40 rounded-2xl object-cover shadow-xl border border-slate-700"
                    />
                  )}
                  <audio src={playingObjectUrl} controls autoPlay className="w-full max-w-md" />
                </div>
              ) : (
                <img
                  src={playingObjectUrl}
                  alt={playingItem.title}
                  className="max-h-[70vh] w-auto object-contain"
                />
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-800 flex items-center justify-between gap-3">
              <span className="text-xs text-slate-400 truncate">{playingItem.filename}</span>
              <div className="flex items-center gap-2 shrink-0">
                {renderGallerySaveControl(playingItem, 'modal')}
                <button
                  onClick={() => handleShareToGallery(playingItem)}
                  className="px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-200 bg-slate-800 hover:bg-slate-700 flex items-center gap-1.5"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
