import React, { useState, useEffect, useRef } from 'react';
import {
  PageTab,
  PlatformFilter,
  PlatformType,
  ThemeMode,
  VideoData,
  FormatOption,
  DownloadHistoryItem,
  SavedDownloadItem,
  ActiveDownloadTask,
} from './types.ts';
import {
  clearAllDownloadsFromDb,
  deleteCachedBlob,
  deleteDownloadFromDb,
  exportBlobToDevice,
  getAllDownloadsFromDb,
  saveDownloadToDb,
  setCachedBlob,
} from './utils/downloadsDb.ts';
import { Navbar } from './components/Navbar.tsx';
import { HeroInput } from './components/HeroInput.tsx';
import { VideoResult } from './components/VideoResult.tsx';
import { DownloadHistory } from './components/DownloadHistory.tsx';
import { DownloadsPage } from './components/DownloadsPage.tsx';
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
const STORAGE_KEY_AUTO_SAVE_GALLERY = 'waqas_dl_auto_save_gallery';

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
  const [savedDownloads, setSavedDownloads] = useState<SavedDownloadItem[]>([]);
  const [activeTasks, setActiveTasks] = useState<ActiveDownloadTask[]>([]);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [recentCompletedId, setRecentCompletedId] = useState<string | null>(null);
  const [autoSaveToGallery, setAutoSaveToGallery] = useState<boolean>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_AUTO_SAVE_GALLERY);
      return raw === null ? true : raw === 'true';
    } catch {
      return true;
    }
  });

  const abortControllersRef = useRef<Map<string, AbortController>>(new Map());
  const autoSaveToGalleryRef = useRef<boolean>(autoSaveToGallery);

  useEffect(() => {
    autoSaveToGalleryRef.current = autoSaveToGallery;
  }, [autoSaveToGallery]);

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

    getAllDownloadsFromDb()
      .then((items) => setSavedDownloads(items))
      .catch((err) => console.warn('Failed to load in-app downloads:', err));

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

  const handleToggleAutoSaveGallery = () => {
    const next = !autoSaveToGallery;
    setAutoSaveToGallery(next);
    autoSaveToGalleryRef.current = next;
    try {
      localStorage.setItem(STORAGE_KEY_AUTO_SAVE_GALLERY, String(next));
    } catch {
      // ignore storage errors
    }
    addToast(
      next
        ? 'Auto-Save to Gallery ON: Videos automatically save to Phone Gallery at 100%.'
        : 'Auto-Save to Gallery OFF: Videos stay inside My Downloads until you tap Save to Phone.',
      'info'
    );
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

  // Core In-App Download Engine (downloads stream directly into app IndexedDB, never opens Chrome)
  const startInAppDownload = async (params: {
    downloadUrl: string;
    videoId: string;
    platform: PlatformType;
    title: string;
    authorName: string;
    authorUsername: string;
    thumbnail: string;
    formatType: 'video' | 'audio' | 'cover';
    formatLabel: string;
    filename: string;
    originalUrl: string;
  }) => {
    const taskId = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const controller = new AbortController();
    abortControllersRef.current.set(taskId, controller);

    const newTask: ActiveDownloadTask = {
      id: taskId,
      videoId: params.videoId,
      platform: params.platform,
      title: params.title,
      authorName: params.authorName,
      authorUsername: params.authorUsername,
      thumbnail: params.thumbnail,
      formatType: params.formatType,
      formatLabel: params.formatLabel,
      filename: params.filename,
      originalUrl: params.originalUrl,
      status: 'preparing',
      loadedBytes: 0,
      totalBytes: 0,
      progress: -1,
    };

    setActiveTasks((prev) => [newTask, ...prev]);

    // Update quick history metadata
    const historyItem: DownloadHistoryItem = {
      id: taskId,
      videoId: params.videoId,
      platform: params.platform,
      title: params.title,
      authorName: params.authorName,
      authorUsername: params.authorUsername,
      thumbnail: params.thumbnail,
      formatType: params.formatType,
      formatLabel: params.formatLabel,
      downloadUrl: params.downloadUrl,
      filename: params.filename,
      originalUrl: params.originalUrl,
      timestamp: Date.now(),
    };
    setHistory((prev) => {
      const updated = [
        historyItem,
        ...prev.filter((h) => !(h.videoId === params.videoId && h.formatLabel === params.formatLabel)),
      ];
      try {
        localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(updated));
      } catch {
        // ignore storage quota
      }
      return updated;
    });

    // Switch directly to dedicated Downloads page so user sees live progress inside the app
    setActiveTab('downloads');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    addToast(`Downloading inside app: ${params.filename}`, 'info');

    try {
      let effectiveDownloadUrl = params.downloadUrl;
      let knownTotalBytes = 0;
      let supportsRanges = false;

      const fallbackMime =
        params.formatType === 'audio'
          ? 'audio/mpeg'
          : params.formatType === 'cover'
          ? 'image/jpeg'
          : 'video/mp4';

      const readErrorMessage = async (res: Response): Promise<string> => {
        let errText = `Server returned HTTP ${res.status}`;
        try {
          const raw = await res.text();
          if (raw) {
            try {
              const j = JSON.parse(raw);
              if (j?.error) errText = j.error;
            } catch {
              if (raw.length < 180 && !raw.startsWith('<')) errText = raw;
            }
          }
        } catch {
          // ignore
        }
        return errText;
      };

      // Step 1: Fast short-polling preparation (never hits proxy idle timeouts, supports 5-min movie conversions)
      const keyMatch = params.downloadUrl.match(/[?&]key=([^&]+)/);
      if (keyMatch && keyMatch[1]) {
        const pollDeadline = Date.now() + 310000;
        while (true) {
          if (controller.signal.aborted) {
            throw new DOMException('Aborted', 'AbortError');
          }
          if (Date.now() > pollDeadline) {
            throw new Error('Video preparation timed out. Please try 480p or 360p quality.');
          }

          const pollUrl =
            `/api/prepare-status?key=${keyMatch[1]}` +
            `&fallbackUrl=${encodeURIComponent(params.originalUrl)}` +
            `&formatType=${encodeURIComponent(params.formatType)}` +
            `&formatLabel=${encodeURIComponent(params.formatLabel)}`;

          const prepRes = await fetch(pollUrl, { signal: controller.signal });
          if (!prepRes.ok) {
            throw new Error(await readErrorMessage(prepRes));
          }
          const prepData = await prepRes.json();

          if (prepData.key && prepData.key !== decodeURIComponent(keyMatch[1])) {
            effectiveDownloadUrl = `/api/download?key=${encodeURIComponent(prepData.key)}`;
          }

          if (prepData.status === 'error') {
            throw new Error(prepData.error || 'Failed to prepare video stream.');
          }

          if (prepData.status === 'ready') {
            knownTotalBytes = Number(prepData.totalBytes) || 0;
            supportsRanges = Boolean(prepData.acceptRanges);
            break;
          }

          const pct = typeof prepData.progress === 'number' ? prepData.progress : 5;
          setActiveTasks((prev) =>
            prev.map((t) =>
              t.id === taskId ? { ...t, status: 'preparing', progress: pct } : t
            )
          );

          await new Promise<void>((resolve, reject) => {
            const timer = setTimeout(resolve, 400);
            controller.signal.addEventListener(
              'abort',
              () => {
                clearTimeout(timer);
                reject(new DOMException('Aborted', 'AbortError'));
              },
              { once: true }
            );
          });
        }
      }

      // Step 2: Multi-connection Turbo Download (up to 6 parallel Range workers for super-fast songs, dramas & movies)
      const MIN_PARALLEL_BYTES = 1 * 1024 * 1024;
      let blob: Blob;
      let mimeType = fallbackMime;

      if (supportsRanges && knownTotalBytes > MIN_PARALLEL_BYTES) {
        const chunkSize =
          knownTotalBytes >= 40 * 1024 * 1024
            ? 4 * 1024 * 1024
            : knownTotalBytes >= 12 * 1024 * 1024
            ? 2 * 1024 * 1024
            : 1 * 1024 * 1024;
        const numChunks = Math.ceil(knownTotalBytes / chunkSize);
        const orderedBlobs: BlobPart[] = new Array(numChunks);
        const chunkBytes: number[] = new Array(numChunks).fill(0);

        setActiveTasks((prev) =>
          prev.map((t) =>
            t.id === taskId
              ? { ...t, status: 'downloading', totalBytes: knownTotalBytes, progress: 0, speedBps: 0 }
              : t
          )
        );

        let lastUiUpdate = 0;
        let speedSampleBytes = 0;
        let speedSampleTime = Date.now();
        let currentSpeedBps = 0;

        const updateProgressUi = (force = false) => {
          const now = Date.now();
          if (!force && now - lastUiUpdate < 120) return;
          lastUiUpdate = now;
          const totalLoaded = chunkBytes.reduce((sum, n) => sum + n, 0);
          const dt = (now - speedSampleTime) / 1000;
          if (dt >= 0.5) {
            const instantSpeed = (totalLoaded - speedSampleBytes) / dt;
            currentSpeedBps =
              currentSpeedBps > 0
                ? Math.round(currentSpeedBps * 0.4 + instantSpeed * 0.6)
                : Math.round(instantSpeed);
            speedSampleBytes = totalLoaded;
            speedSampleTime = now;
          }
          const pct = Math.min(99, Math.round((totalLoaded / knownTotalBytes) * 100));
          setActiveTasks((prev) =>
            prev.map((t) =>
              t.id === taskId
                ? { ...t, loadedBytes: totalLoaded, progress: pct, speedBps: currentSpeedBps }
                : t
            )
          );
        };

        const downloadChunk = async (idx: number): Promise<'206' | '200'> => {
          const start = idx * chunkSize;
          const end = Math.min(start + chunkSize - 1, knownTotalBytes - 1);

          let res: Response | null = null;
          let lastErr: Error | null = null;
          for (let retry = 0; retry < 3; retry++) {
            try {
              const r = await fetch(effectiveDownloadUrl, {
                headers: { Range: `bytes=${start}-${end}` },
                signal: controller.signal,
              });
              if (r.ok || r.status === 206) {
                res = r;
                break;
              }
              lastErr = new Error(await readErrorMessage(r));
            } catch (e: any) {
              if (e?.name === 'AbortError') throw e;
              lastErr = e;
            }
            await new Promise((r) => setTimeout(r, 600 * (retry + 1)));
          }

          if (!res) {
            throw lastErr || new Error('Chunk download failed. Please retry.');
          }

          if (idx === 0) {
            mimeType = res.headers.get('content-type') || fallbackMime;
          }

          const isFull200 = idx === 0 && res.status === 200;
          if (res.body) {
            const reader = res.body.getReader();
            const subParts: BlobPart[] = [];
            while (true) {
              const { done, value } = await reader.read();
              if (done) break;
              if (value) {
                subParts.push(value);
                chunkBytes[idx] += value.byteLength;
                updateProgressUi(false);
              }
            }
            orderedBlobs[idx] = new Blob(subParts);
            subParts.length = 0;
          } else {
            const buf = await res.arrayBuffer();
            orderedBlobs[idx] = buf;
            chunkBytes[idx] = buf.byteLength;
            updateProgressUi(true);
          }

          return isFull200 ? '200' : '206';
        };

        // Fetch chunk 0 first to confirm 206 partial support & mimeType
        const firstStatus = await downloadChunk(0);
        if (firstStatus === '200') {
          blob = new Blob([orderedBlobs[0]], { type: mimeType });
          orderedBlobs.length = 0;
        } else {
          let nextIdx = 1;
          const CONCURRENCY = Math.min(6, Math.max(1, numChunks - 1));
          const worker = async () => {
            while (true) {
              if (controller.signal.aborted) {
                throw new DOMException('Aborted', 'AbortError');
              }
              const idx = nextIdx++;
              if (idx >= numChunks) return;
              await downloadChunk(idx);
            }
          };
          await Promise.all(Array.from({ length: CONCURRENCY }, () => worker()));
          updateProgressUi(true);
          blob = new Blob(orderedBlobs, { type: mimeType });
          orderedBlobs.length = 0;
        }
      } else {
        const response = await fetch(effectiveDownloadUrl, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(await readErrorMessage(response));
        }

        const contentLengthHeader = response.headers.get('content-length');
        const totalBytes =
          (contentLengthHeader ? parseInt(contentLengthHeader, 10) || 0 : 0) || knownTotalBytes;
        mimeType = response.headers.get('content-type') || fallbackMime;

        setActiveTasks((prev) =>
          prev.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  status: 'downloading',
                  totalBytes,
                  progress: totalBytes > 0 ? 0 : -1,
                  speedBps: 0,
                }
              : t
          )
        );

        if (response.body) {
          const reader = response.body.getReader();
          const chunks: BlobPart[] = [];
          let loaded = 0;
          let lastUiUpdate = 0;
          let speedSampleBytes = 0;
          let speedSampleTime = Date.now();
          let currentSpeedBps = 0;

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value) {
              chunks.push(value);
              loaded += value.byteLength;
              const now = Date.now();
              if (now - lastUiUpdate > 120) {
                lastUiUpdate = now;
                const dt = (now - speedSampleTime) / 1000;
                if (dt >= 0.5) {
                  const instant = (loaded - speedSampleBytes) / dt;
                  currentSpeedBps =
                    currentSpeedBps > 0
                      ? Math.round(currentSpeedBps * 0.4 + instant * 0.6)
                      : Math.round(instant);
                  speedSampleBytes = loaded;
                  speedSampleTime = now;
                }
                const pct = totalBytes > 0 ? Math.min(99, Math.round((loaded / totalBytes) * 100)) : -1;
                setActiveTasks((prev) =>
                  prev.map((t) =>
                    t.id === taskId
                      ? { ...t, loadedBytes: loaded, progress: pct, speedBps: currentSpeedBps }
                      : t
                  )
                );
              }
            }
          }
          blob = new Blob(chunks, { type: mimeType });
          chunks.length = 0;
        } else {
          blob = await response.blob();
        }
      }

      // Show 100% completion inside the app before moving into saved library & auto-saving to Gallery
      setActiveTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: 'downloading',
                loadedBytes: blob.size,
                totalBytes: blob.size,
                progress: 100,
              }
            : t
        )
      );
      await new Promise((r) => setTimeout(r, 350));

      const shouldAutoExport = autoSaveToGalleryRef.current;

      const savedItem: SavedDownloadItem = {
        id: taskId,
        videoId: params.videoId,
        platform: params.platform,
        title: params.title,
        authorName: params.authorName,
        authorUsername: params.authorUsername,
        thumbnail: params.thumbnail,
        formatType: params.formatType,
        formatLabel: params.formatLabel,
        mimeType: blob.type || mimeType,
        fileSize: blob.size,
        filename: params.filename,
        originalUrl: params.originalUrl,
        downloadUrl: params.downloadUrl,
        createdAt: Date.now(),
        savedToGallery: shouldAutoExport,
      };

      try {
        await saveDownloadToDb(savedItem, blob);
        setCachedBlob(savedItem.id, blob);
        let exportedToGallery = false;
        if (shouldAutoExport) {
          exportedToGallery = exportBlobToDevice(blob, params.filename);
          if (!exportedToGallery) {
            savedItem.savedToGallery = false;
          }
        }
        setSavedDownloads((prev) => [
          savedItem,
          ...prev.filter(
            (item) => !(item.videoId === savedItem.videoId && item.formatLabel === savedItem.formatLabel)
          ),
        ]);
        setRecentCompletedId(savedItem.id);
        setActiveTasks((prev) => prev.filter((t) => t.id !== taskId));
        if (shouldAutoExport && exportedToGallery) {
          addToast(`100% Complete! Saved in App & Phone Gallery: ${params.filename}`, 'success');
        } else {
          addToast(`100% Complete! Saved inside app: ${params.filename}`, 'success');
        }
      } catch (storageErr: any) {
        // If giant movie/drama exceeds browser IndexedDB quota, export local in-memory blob to device storage cleanly
        exportBlobToDevice(blob, params.filename);
        setActiveTasks((prev) => prev.filter((t) => t.id !== taskId));
        addToast(
          `100% Complete! Saved directly to Phone Gallery / Files: ${params.filename}`,
          'success'
        );
        console.warn('IndexedDB quota fallback:', storageErr);
      }
    } catch (err: any) {
      if (err?.name === 'AbortError') {
        setActiveTasks((prev) => prev.filter((t) => t.id !== taskId));
        addToast('Download cancelled.', 'info');
      } else {
        const message = err?.message || 'Download failed.';
        setActiveTasks((prev) =>
          prev.map((t) => (t.id === taskId ? { ...t, status: 'error', error: message } : t))
        );
        addToast(message, 'error');
      }
    } finally {
      abortControllersRef.current.delete(taskId);
    }
  };

  const handleDownload = (fmt: FormatOption) => {
    if (!currentVideo) return;
    if (!currentVideo.downloadPermitted) {
      addToast('Download is disabled by the creator for this video.', 'error');
      return;
    }

    startInAppDownload({
      downloadUrl: fmt.url,
      videoId: currentVideo.id,
      platform: currentVideo.platform,
      title: currentVideo.title,
      authorName: currentVideo.author.name,
      authorUsername: currentVideo.author.username,
      thumbnail: currentVideo.thumbnail,
      formatType: fmt.type,
      formatLabel: fmt.quality,
      filename: fmt.filename,
      originalUrl: currentVideo.canonicalUrl || currentVideo.originalUrl,
    });
  };

  const handleReDownload = (item: DownloadHistoryItem) => {
    const existing = savedDownloads.find(
      (s) => s.videoId === item.videoId && s.formatLabel === item.formatLabel
    );
    if (existing) {
      setActiveTab('downloads');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      addToast('Already saved in My Downloads!', 'info');
      return;
    }

    startInAppDownload({
      downloadUrl: item.downloadUrl,
      videoId: item.videoId,
      platform: item.platform || 'tiktok',
      title: item.title,
      authorName: item.authorName,
      authorUsername: item.authorUsername,
      thumbnail: item.thumbnail,
      formatType: item.formatType,
      formatLabel: item.formatLabel,
      filename: item.filename,
      originalUrl: item.originalUrl,
    });
  };

  const handleCancelTask = (taskId: string) => {
    const ctrl = abortControllersRef.current.get(taskId);
    if (ctrl) ctrl.abort();
  };

  const handleDismissTask = (taskId: string) => {
    setActiveTasks((prev) => prev.filter((t) => t.id !== taskId));
  };

  const handleDeleteSavedDownload = async (id: string) => {
    try {
      await deleteDownloadFromDb(id);
      deleteCachedBlob(id);
      setSavedDownloads((prev) => prev.filter((item) => item.id !== id));
      addToast('Removed from in-app downloads.', 'info');
    } catch {
      addToast('Failed to delete saved download.', 'error');
    }
  };

  const handleClearAllSavedDownloads = async () => {
    try {
      await clearAllDownloadsFromDb();
      setSavedDownloads([]);
      addToast('All in-app downloads cleared.', 'info');
    } catch {
      addToast('Failed to clear downloads.', 'error');
    }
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

  const activeRunningCount = activeTasks.filter((t) => t.status !== 'error').length;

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
        downloadsCount={savedDownloads.length}
        activeDownloadsCount={activeRunningCount}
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
                  activeTasks={activeTasks}
                  savedItems={savedDownloads}
                  onOpenDownloads={() => {
                    setActiveTab('downloads');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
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
                  Download videos directly inside the app from TikTok, YouTube, Instagram, and Facebook with your own offline library.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <div className="p-6 rounded-2xl bg-white dark:bg-[#111827]/80 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all space-y-3 group shadow-sm dark:shadow-none">
                  <div className="w-10 h-10 rounded-xl bg-purple-100 text-purple-600 dark:bg-purple-600/20 dark:text-purple-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Zap className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">In-App Downloads</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Videos download directly inside the app with live progress — no external browser tabs required.
                  </p>
                </div>

                <div className="p-6 rounded-2xl bg-white dark:bg-[#111827]/80 border border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-all space-y-3 group shadow-sm dark:shadow-none">
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-600/20 dark:text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Music className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">MP3 Audio Extraction</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Save crisp MP3 audio tracks from YouTube videos and TikTok clips into your app library.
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
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">Offline Player Page</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Watch your saved videos anytime on the dedicated My Downloads page inside the app.
                  </p>
                </div>
              </div>
            </section>

            {/* How It Works Teaser Banner */}
            <section className="max-w-5xl mx-auto px-4 sm:px-6 my-14">
              <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-r from-purple-50 via-white to-blue-50 dark:from-purple-950/40 dark:via-[#111827] dark:to-blue-950/40 border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6 shadow-sm dark:shadow-none">
                <div className="space-y-2 text-center md:text-left">
                  <span className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                    Dedicated Offline Library
                  </span>
                  <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                    View and play your downloaded videos inside the app
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md">
                    All downloaded videos, MP3s, and covers stay organized on the My Downloads page for instant offline playback.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setActiveTab('downloads');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="px-5 py-3 rounded-xl font-semibold text-xs sm:text-sm text-white bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 border border-slate-700 flex items-center gap-2 shrink-0 transition-colors"
                >
                  <span>Open My Downloads ({savedDownloads.length})</span>
                  <ArrowRight className="w-4 h-4 text-purple-400" />
                </button>
              </div>
            </section>
          </div>
        )}

        {activeTab === 'downloads' && (
          <DownloadsPage
            savedItems={savedDownloads}
            activeTasks={activeTasks}
            autoSaveToGallery={autoSaveToGallery}
            recentCompletedId={recentCompletedId}
            onDismissRecentCompleted={() => setRecentCompletedId(null)}
            onToggleAutoSaveGallery={handleToggleAutoSaveGallery}
            onCancelTask={handleCancelTask}
            onDismissTask={handleDismissTask}
            onDeleteSaved={handleDeleteSavedDownload}
            onClearAll={handleClearAllSavedDownloads}
            onGoHome={() => {
              setActiveTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onToast={addToast}
          />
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
