import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { Readable } from 'stream';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

type PlatformType = 'tiktok' | 'youtube' | 'instagram' | 'facebook';

interface AuthorInfo {
  name: string;
  username: string;
  avatar: string;
  profileUrl: string;
  verified?: boolean;
}

interface FormatOption {
  id?: string;
  type: 'video' | 'audio' | 'cover';
  quality: string;
  format: string;
  sizeApprox: string;
  url: string;
  directUrl?: string;
  filename: string;
}

interface VideoData {
  id: string;
  platform: PlatformType;
  originalUrl: string;
  canonicalUrl: string;
  title: string;
  author: AuthorInfo;
  thumbnail: string;
  duration: number;
  aspectRatio?: 'portrait' | 'landscape';
  stats: {
    likes: number;
    comments: number;
    shares: number;
    views: number;
  };
  music: {
    title: string;
    author: string;
    duration: number;
  };
  downloadPermitted: boolean;
  restrictionReason?: string | null;
  formats: FormatOption[];
  publishDate?: string;
  previewStreamUrl?: string;
}

const TIKTOK_USER_AGENT =
  'com.zhiliaoapp.musically/300904 (2018111632; U; Android 10; en_US; Pixel 4; Build/QQ3A.200805.001; Cronet/58.0.2991.0)';
const DESKTOP_USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

// Built-in curated sample videos across TikTok, YouTube, Instagram, and Facebook
const SAMPLE_VIDEOS: VideoData[] = [
  {
    id: '7412948201948192031',
    platform: 'tiktok',
    originalUrl: 'https://www.tiktok.com/@natureexplorers/video/7412948201948192031',
    canonicalUrl: 'https://www.tiktok.com/@natureexplorers/video/7412948201948192031',
    title: 'Majestic waterfalls and misty morning views in Hokkaido #nature #japan #travel',
    author: {
      name: 'Nature Explorers',
      username: 'natureexplorers',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      profileUrl: 'https://www.tiktok.com/@natureexplorers',
      verified: true,
    },
    thumbnail: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80',
    duration: 18,
    aspectRatio: 'portrait',
    stats: { likes: 248900, comments: 3120, shares: 14500, views: 1240000 },
    music: { title: 'Peaceful Ambient Sounds - Hokkaido Morning', author: 'Acoustic Journeys', duration: 18 },
    downloadPermitted: true,
    publishDate: '2026-10-14',
    previewStreamUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    formats: [
      {
        type: 'video',
        quality: 'Original High Definition (1080p)',
        format: 'mp4',
        sizeApprox: '1.1 MB',
        url: '/api/download?type=video&id=7412948201948192031&filename=Hokkaido_Waterfall_NatureExplorers.mp4',
        directUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
        filename: 'Hokkaido_Waterfall_NatureExplorers.mp4',
      },
      {
        type: 'audio',
        quality: 'Original Soundtrack Audio (MP3)',
        format: 'mp3',
        sizeApprox: '1.4 MB',
        url: '/api/download?type=audio&id=7412948201948192031&filename=Hokkaido_Waterfall_Audio.mp3',
        directUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        filename: 'Hokkaido_Waterfall_Audio.mp3',
      },
      {
        type: 'cover',
        quality: 'HD Poster Cover (Original)',
        format: 'jpg',
        sizeApprox: '380 KB',
        url: '/api/download?type=cover&id=7412948201948192031&filename=Hokkaido_Waterfall_Cover.jpg',
        directUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=1200&auto=format&fit=crop&q=90',
        filename: 'Hokkaido_Waterfall_Cover.jpg',
      },
    ],
  },
  {
    id: 'yt_sample_nature_4k',
    platform: 'youtube',
    originalUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    canonicalUrl: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ',
    title: 'Big Buck Bunny · Open Source Animation Showcase (Full HD)',
    author: {
      name: 'Blender Foundation',
      username: 'BlenderFoundation',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      profileUrl: 'https://www.youtube.com/@BlenderFoundation',
      verified: true,
    },
    thumbnail: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=900&auto=format&fit=crop&q=80',
    duration: 60,
    aspectRatio: 'landscape',
    stats: { likes: 412000, comments: 8900, shares: 24300, views: 5400000 },
    music: { title: 'YouTube Original Audio Track', author: 'Blender Foundation', duration: 60 },
    downloadPermitted: true,
    publishDate: '2026-09-20',
    previewStreamUrl: 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4',
    formats: [
      {
        type: 'video',
        quality: 'YouTube HD Video (720p MP4)',
        format: 'mp4',
        sizeApprox: '1.0 MB',
        url: '/api/download?type=video&id=yt_sample_nature_4k&filename=YouTube_Showcase_HD.mp4',
        directUrl: 'https://test-videos.co.uk/vids/bigbuckbunny/mp4/h264/360/Big_Buck_Bunny_360_10s_1MB.mp4',
        filename: 'YouTube_Showcase_HD.mp4',
      },
      {
        type: 'audio',
        quality: 'Audio Track (320kbps MP3)',
        format: 'mp3',
        sizeApprox: '2.4 MB',
        url: '/api/download?type=audio&id=yt_sample_nature_4k&filename=YouTube_Showcase_Audio.mp3',
        directUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
        filename: 'YouTube_Showcase_Audio.mp3',
      },
      {
        type: 'cover',
        quality: 'YouTube HD Thumbnail (JPG)',
        format: 'jpg',
        sizeApprox: '340 KB',
        url: '/api/download?type=cover&id=yt_sample_nature_4k&filename=YouTube_Showcase_Cover.jpg',
        directUrl: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=1200&auto=format&fit=crop&q=90',
        filename: 'YouTube_Showcase_Cover.jpg',
      },
    ],
  },
  {
    id: 'ig_sample_reel_01',
    platform: 'instagram',
    originalUrl: 'https://www.instagram.com/reel/C8sampleReel/',
    canonicalUrl: 'https://www.instagram.com/reel/C8sampleReel/',
    title: 'Golden hour street photography & urban reflections #reels #photography #cityscape',
    author: {
      name: 'Urban Frames Studio',
      username: 'urbanframes',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      profileUrl: 'https://www.instagram.com/urbanframes/',
      verified: true,
    },
    thumbnail: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=800&auto=format&fit=crop&q=80',
    duration: 24,
    aspectRatio: 'portrait',
    stats: { likes: 185400, comments: 2140, shares: 9400, views: 980000 },
    music: { title: 'Instagram Reel Audio - Urban Frames', author: 'Urban Frames', duration: 24 },
    downloadPermitted: true,
    publishDate: '2026-10-28',
    previewStreamUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
    formats: [
      {
        type: 'video',
        quality: 'Instagram Reel Video (HD MP4)',
        format: 'mp4',
        sizeApprox: '0.8 MB',
        url: '/api/download?type=video&id=ig_sample_reel_01&filename=Instagram_Reel_UrbanFrames.mp4',
        directUrl: 'https://www.w3schools.com/html/mov_bbb.mp4',
        filename: 'Instagram_Reel_UrbanFrames.mp4',
      },
      {
        type: 'cover',
        quality: 'Instagram Reel Cover (JPG)',
        format: 'jpg',
        sizeApprox: '320 KB',
        url: '/api/download?type=cover&id=ig_sample_reel_01&filename=Instagram_Reel_Cover.jpg',
        directUrl: 'https://images.unsplash.com/photo-1519501025264-65ba15a82390?w=1200&auto=format&fit=crop&q=90',
        filename: 'Instagram_Reel_Cover.jpg',
      },
    ],
  },
  {
    id: 'fb_sample_watch_01',
    platform: 'facebook',
    originalUrl: 'https://www.facebook.com/watch/?v=10153231379946729',
    canonicalUrl: 'https://www.facebook.com/watch/?v=10153231379946729',
    title: 'Artisan Espresso & Pour-Over Brewing Masterclass · Facebook Watch HD',
    author: {
      name: 'Roast & Craft Daily',
      username: 'roastandcraft',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      profileUrl: 'https://www.facebook.com/roastandcraft',
      verified: true,
    },
    thumbnail: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=900&auto=format&fit=crop&q=80',
    duration: 42,
    aspectRatio: 'landscape',
    stats: { likes: 96300, comments: 1420, shares: 8700, views: 620000 },
    music: { title: 'Facebook Watch Original Audio', author: 'Roast & Craft Daily', duration: 42 },
    downloadPermitted: true,
    publishDate: '2026-11-02',
    previewStreamUrl: 'https://test-videos.co.uk/vids/jellyfish/mp4/h264/360/Jellyfish_360_10s_1MB.mp4',
    formats: [
      {
        type: 'video',
        quality: 'Facebook 720p (HD MP4)',
        format: 'mp4',
        sizeApprox: '1.0 MB',
        url: '/api/download?type=video&id=fb_sample_watch_01&filename=Facebook_Watch_HD.mp4',
        directUrl: 'https://test-videos.co.uk/vids/jellyfish/mp4/h264/360/Jellyfish_360_10s_1MB.mp4',
        filename: 'Facebook_Watch_HD.mp4',
      },
      {
        type: 'cover',
        quality: 'Facebook Video Poster (JPG)',
        format: 'jpg',
        sizeApprox: '295 KB',
        url: '/api/download?type=cover&id=fb_sample_watch_01&filename=Facebook_Watch_Cover.jpg',
        directUrl: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1200&auto=format&fit=crop&q=90',
        filename: 'Facebook_Watch_Cover.jpg',
      },
    ],
  },
  {
    id: '7381290384729182390',
    platform: 'tiktok',
    originalUrl: 'https://www.tiktok.com/@soundstudio/video/7381290384729182390',
    canonicalUrl: 'https://www.tiktok.com/@soundstudio/video/7381290384729182390',
    title: 'Sound design breakdown: How Hollywood creates alien laser explosions (Downloads Restricted by Studio)',
    author: {
      name: 'Cinema Sound Lab',
      username: 'soundstudio',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      profileUrl: 'https://www.tiktok.com/@soundstudio',
      verified: true,
    },
    thumbnail: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&auto=format&fit=crop&q=80',
    duration: 45,
    aspectRatio: 'portrait',
    stats: { likes: 312000, comments: 4890, shares: 31000, views: 2900000 },
    music: { title: 'Cinematic Sound Design Elements', author: 'Cinema Sound Lab', duration: 45 },
    downloadPermitted: false,
    restrictionReason:
      'The creator and licensing studio have disabled video downloads for this post. We respect creator rights and copyright protections.',
    publishDate: '2026-08-19',
    formats: [],
  },
];

interface CachedFormatEntry {
  url: string;
  platform: PlatformType;
  filename: string;
  contentType: string;
  fallbackUrl?: string;
  timestamp: number;
}

// In-memory cache for resolved format URLs (prevents massive query strings & preserves Referer context)
const FORMAT_CACHE = new Map<string, CachedFormatEntry>();
const SSE_RESOLVED_CACHE = new Map<string, { url: string; timestamp: number }>();
const SSE_INFLIGHT = new Map<string, Promise<string>>();
const SSE_LISTENERS = new Map<string, Set<(progress: number) => void>>();
const SSE_LAST_PROGRESS = new Map<string, number>();
const SSE_ERRORS = new Map<string, string>();
const MEDIA_PROBE_CACHE = new Map<string, { acceptRanges: boolean; totalBytes: number; timestamp: number }>();

function normalizeInputUrl(inputUrl: string): string {
  let clean = inputUrl.trim();
  if (!clean.startsWith('http://') && !clean.startsWith('https://')) {
    clean = 'https://' + clean;
  }
  return clean;
}

function detectPlatform(inputUrl: string): PlatformType | null {
  try {
    const parsed = new URL(normalizeInputUrl(inputUrl));
    const host = parsed.hostname.toLowerCase();
    if (host.includes('tiktok.com') || host.includes('douyin.com') || host.includes('tiktokv.com')) {
      return 'tiktok';
    }
    if (host.includes('youtube.com') || host === 'youtu.be' || host.endsWith('.youtu.be')) {
      return 'youtube';
    }
    if (host.includes('instagram.com') || host.includes('instagr.am') || host.includes('ddinstagram.com')) {
      return 'instagram';
    }
    if (host.includes('facebook.com') || host.includes('fb.watch') || host === 'fb.com' || host.endsWith('.fb.com')) {
      return 'facebook';
    }
    return null;
  } catch {
    return null;
  }
}

function sanitizeFilename(raw: string): string {
  return (raw || 'video')
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 64) || 'video';
}

function parseDurationToSeconds(val: unknown): number {
  if (typeof val === 'number' && !Number.isNaN(val)) {
    return val > 10000 ? Math.round(val / 1000) : Math.round(val);
  }
  if (typeof val === 'string') {
    const parts = val.trim().split(':').map(Number);
    if (parts.every((n) => !Number.isNaN(n))) {
      if (parts.length === 2) return parts[0] * 60 + parts[1];
      if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
      if (parts.length === 1) return parts[0];
    }
  }
  return 0;
}

function getPlatformHeaders(platform: PlatformType, url: string): Record<string, string> {
  if (
    url.includes('mozilla.net') ||
    url.includes('test-videos.co.uk') ||
    url.includes('w3schools.com') ||
    url.includes('soundhelix.com') ||
    url.includes('unsplash.com')
  ) {
    return {
      'User-Agent': DESKTOP_USER_AGENT,
      Accept: '*/*',
    };
  }
  if (platform === 'tiktok') {
    return {
      'User-Agent': TIKTOK_USER_AGENT,
      Referer: 'https://www.tiktok.com/',
      Accept: '*/*',
    };
  }
  if (platform === 'facebook') {
    return {
      'User-Agent': DESKTOP_USER_AGENT,
      Referer: 'https://www.facebook.com/',
      Accept: '*/*',
    };
  }
  if (platform === 'instagram') {
    return {
      'User-Agent': DESKTOP_USER_AGENT,
      Referer: 'https://www.instagram.com/',
      Accept: '*/*',
    };
  }
  return {
    'User-Agent': DESKTOP_USER_AGENT,
    Referer: url.includes('youtube.com') ? 'https://www.youtube.com/' : 'https://j2download.com/',
    Accept: '*/*',
  };
}

function registerFormat(
  cacheKey: string,
  entry: Omit<CachedFormatEntry, 'timestamp'>
): string {
  FORMAT_CACHE.set(cacheKey, { ...entry, timestamp: Date.now() });
  return cacheKey;
}

// Resolve J2Download SSE progress URL into the final MP4/MP3 download URL
async function resolveSseDownloadUrl(
  sseUrl: string,
  onProgress?: (progress: number) => void
): Promise<string> {
  if (!sseUrl.includes('/sse-progress')) {
    onProgress?.(100);
    return sseUrl;
  }

  const cached = SSE_RESOLVED_CACHE.get(sseUrl);
  if (cached && Date.now() - cached.timestamp < 15 * 60 * 1000) {
    onProgress?.(100);
    return cached.url;
  }

  if (onProgress) {
    let set = SSE_LISTENERS.get(sseUrl);
    if (!set) {
      set = new Set();
      SSE_LISTENERS.set(sseUrl, set);
    }
    set.add(onProgress);
    const lastPct = SSE_LAST_PROGRESS.get(sseUrl);
    if (typeof lastPct === 'number') {
      try {
        onProgress(lastPct);
      } catch {
        // ignore listener error
      }
    }
  }

  const notifyProgress = (pct: number) => {
    SSE_LAST_PROGRESS.set(sseUrl, pct);
    const listeners = SSE_LISTENERS.get(sseUrl);
    if (listeners) {
      listeners.forEach((cb) => {
        try {
          cb(pct);
        } catch {
          // ignore
        }
      });
    }
  };

  const existingPromise = SSE_INFLIGHT.get(sseUrl);
  if (existingPromise) {
    try {
      return await existingPromise;
    } finally {
      if (onProgress) {
        SSE_LISTENERS.get(sseUrl)?.delete(onProgress);
      }
    }
  }

  SSE_ERRORS.delete(sseUrl);

  const promise = (async () => {
    const deadline = Date.now() + 300000; // Up to 5 minutes for full movies & dramas
    let lastError: any = null;

    for (let attempt = 1; attempt <= 8; attempt++) {
      if (Date.now() >= deadline) break;
      const attemptController = new AbortController();
      const remainingMs = Math.max(5000, Math.min(50000, deadline - Date.now()));
      const timer = setTimeout(() => attemptController.abort(), remainingMs);

      try {
        const res = await fetch(sseUrl, {
          headers: {
            'User-Agent': DESKTOP_USER_AGENT,
            Accept: 'text/event-stream',
          },
          signal: attemptController.signal,
        });

        if (!res.ok || !res.body) {
          throw new Error(`Stream preparation returned HTTP ${res.status}`);
        }

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        const processLine = async (rawLine: string): Promise<string | null> => {
          const trimmed = rawLine.trim();
          if (!trimmed.startsWith('data:')) return null;
          const payloadStr = trimmed.slice(5).trim();
          let payload: any;
          try {
            payload = JSON.parse(payloadStr);
          } catch {
            return null;
          }
          if (typeof payload?.progress === 'number') {
            notifyProgress(Math.min(99, Math.max(0, Math.round(payload.progress))));
          }
          if (payload?.download_url) {
            notifyProgress(100);
            SSE_RESOLVED_CACHE.set(sseUrl, {
              url: payload.download_url,
              timestamp: Date.now(),
            });
            try {
              await reader.cancel();
            } catch {
              // ignore
            }
            return String(payload.download_url);
          }
          if (payload?.status === 'error' || payload?.error) {
            const err: any = new Error(
              payload.error || payload.message || 'YouTube stream conversion failed'
            );
            err.fatal = true;
            throw err;
          }
          return null;
        };

        while (true) {
          const { done, value } = await reader.read();
          if (value) {
            buffer += decoder.decode(value, { stream: !done });
          }

          const lines = buffer.split('\n');
          buffer = done ? '' : lines.pop() || '';

          for (const line of lines) {
            const found = await processLine(line);
            if (found) return found;
          }

          if (done) {
            if (buffer.trim()) {
              const found = await processLine(buffer);
              if (found) return found;
            }
            break;
          }
        }

        lastError = new Error('Stream ended before completion');
      } catch (err: any) {
        if (err?.fatal) {
          SSE_ERRORS.set(sseUrl, err.message || 'YouTube stream conversion failed');
          throw err;
        }
        lastError = err;
      } finally {
        clearTimeout(timer);
      }

      if (attempt < 8 && Date.now() < deadline) {
        await new Promise((r) => setTimeout(r, 1500));
      }
    }

    const finalMsg =
      lastError?.name === 'AbortError'
        ? 'YouTube conversion timed out for this quality. Please try 480p or 360p.'
        : lastError?.message ||
          'YouTube stream conversion could not complete. Please try 480p or 360p.';
    SSE_ERRORS.set(sseUrl, finalMsg);
    throw new Error(finalMsg);
  })().finally(() => {
    SSE_INFLIGHT.delete(sseUrl);
    SSE_LISTENERS.delete(sseUrl);
  });

  SSE_INFLIGHT.set(sseUrl, promise);
  try {
    return await promise;
  } finally {
    if (onProgress) {
      SSE_LISTENERS.get(sseUrl)?.delete(onProgress);
    }
  }
}

async function fetchPrexzyAio(targetUrl: string): Promise<any | null> {
  try {
    const res = await fetch(
      `https://prexzyapis.com/download/aio?url=${encodeURIComponent(targetUrl)}`,
      {
        headers: { 'User-Agent': DESKTOP_USER_AGENT },
        signal: AbortSignal.timeout(18000),
      }
    );
    if (!res.ok) return null;
    const json = await res.json();
    if (json?.status && json?.data) return json.data;
    return null;
  } catch (err) {
    console.warn('Prexzy AIO warning:', err);
    return null;
  }
}

async function resolveRedirectUrl(inputUrl: string): Promise<string> {
  try {
    const res = await fetch(inputUrl, {
      method: 'GET',
      redirect: 'follow',
      headers: { 'User-Agent': DESKTOP_USER_AGENT },
      signal: AbortSignal.timeout(10000),
    });
    return res.url || inputUrl;
  } catch {
    return inputUrl;
  }
}

// ---------------- TIKTOK EXTRACTOR ----------------
async function resolveTikTokCanonicalUrl(
  inputUrl: string
): Promise<{ canonicalUrl: string; videoId: string | null }> {
  const currentUrl = normalizeInputUrl(inputUrl);
  let match =
    currentUrl.match(/\/video\/(\d+)/) ||
    currentUrl.match(/item_id=(\d+)/) ||
    currentUrl.match(/\/v\/(\d+)/) ||
    currentUrl.match(/(\d{17,21})/);

  if (match && currentUrl.includes('/video/')) {
    return { canonicalUrl: currentUrl, videoId: match[1] };
  }

  const finalUrl = await resolveRedirectUrl(currentUrl);
  match =
    finalUrl.match(/\/video\/(\d+)/) ||
    finalUrl.match(/item_id=(\d+)/) ||
    finalUrl.match(/\/v\/(\d+)/) ||
    finalUrl.match(/(\d{17,21})/);

  return {
    canonicalUrl: finalUrl,
    videoId: match ? match[1] : null,
  };
}

async function fetchTikTokAwemeData(videoId: string) {
  const randomDeviceId = '7' + Math.floor(Math.random() * 89999999999999999 + 10000000000000000);
  const randomIid = '7' + Math.floor(Math.random() * 89999999999999999 + 10000000000000000);

  const params = new URLSearchParams({
    aweme_id: videoId,
    version_name: '1.1.9',
    version_code: '2018111632',
    build_number: '1.1.9',
    device_id: randomDeviceId,
    iid: randomIid,
    manifest_version_code: '2018111632',
    update_version_code: '2018111632',
    openudid: '0123456789abcdef',
    uuid: '1234567890123456',
    _rticket: String(Date.now() * 1000),
    ts: String(Math.floor(Date.now() / 1000)),
    device_brand: 'Google',
    device_type: 'Pixel 4',
    device_platform: 'android',
    resolution: '1080*1920',
    dpi: '420',
    os_version: '10',
    os_api: '29',
    carrier_region: 'US',
    sys_region: 'US',
    region: 'US',
    timezone_name: 'America/New_York',
    timezone_offset: '-14400',
    channel: 'googleplay',
    ac: 'wifi',
    mcc_mnc: '310260',
    is_my_cn: '0',
    ssmix: 'a',
    as: 'a1qwert123',
    cp: 'cbfhckdckkde1',
  });

  const endpoints = [
    `https://api16-normal-useast5.tiktokv.us/aweme/v1/feed/?${params.toString()}`,
    `https://api16-normal-c-useast1a.tiktokv.com/aweme/v1/feed/?${params.toString()}`,
    `https://api16-va.tiktokv.com/aweme/v1/feed/?${params.toString()}`,
  ];

  for (const ep of endpoints) {
    try {
      const res = await fetch(ep, {
        method: 'OPTIONS',
        headers: { 'User-Agent': TIKTOK_USER_AGENT },
        signal: AbortSignal.timeout(10000),
      });
      if (!res.ok) continue;
      const json = await res.json();
      if (json && json.status_code === 0 && json.aweme_list && json.aweme_list.length > 0) {
        const found =
          json.aweme_list.find((item: any) => String(item.aweme_id) === String(videoId)) ||
          json.aweme_list[0];
        if (found) return found;
      }
    } catch {
      // continue to next endpoint
    }
  }
  return null;
}

async function analyzeTikTok(trimmedUrl: string): Promise<VideoData> {
  const { canonicalUrl, videoId } = await resolveTikTokCanonicalUrl(trimmedUrl);
  const oembedUrl = `https://www.tiktok.com/oembed?url=${encodeURIComponent(canonicalUrl)}`;
  let oembedData: any = null;

  try {
    const oembedRes = await fetch(oembedUrl, {
      headers: { 'User-Agent': DESKTOP_USER_AGENT },
      signal: AbortSignal.timeout(8000),
    });
    if (oembedRes.ok) oembedData = await oembedRes.json();
  } catch {
    // ignore
  }

  let awemeItem: any = null;
  if (videoId) {
    awemeItem = await fetchTikTokAwemeData(videoId);
  }

  let aioFallback: any = null;
  if (!awemeItem) {
    aioFallback = await fetchPrexzyAio(canonicalUrl);
  }

  if (!awemeItem && !oembedData && !aioFallback) {
    const err: any = new Error(
      'Could not find or inspect this TikTok video. It might be private, deleted, or region-locked.'
    );
    err.status = 404;
    throw err;
  }

  const rawPlayUrls: string[] = awemeItem?.video?.play_addr?.url_list || [];
  const rawDownloadUrls: string[] = awemeItem?.video?.download_addr?.url_list || [];
  const aioVideo = aioFallback?.medias?.find((m: any) => m.type === 'video')?.url || '';
  const realVideoUrl = rawPlayUrls[0] || rawDownloadUrls[0] || aioVideo || '';

  const rawAudioUrls: string[] = awemeItem?.music?.play_url?.url_list || [];
  const aioAudio = aioFallback?.medias?.find((m: any) => m.type === 'audio')?.url || '';
  const realAudioUrl = rawAudioUrls[0] || aioAudio || realVideoUrl;

  const rawCoverUrl =
    awemeItem?.video?.origin_cover?.url_list?.[0] ||
    awemeItem?.video?.cover?.url_list?.[0] ||
    oembedData?.thumbnail_url ||
    aioFallback?.thumbnail ||
    '';

  const authorUniqueId =
    awemeItem?.author?.unique_id ||
    (canonicalUrl.match(/@([^/]+)/) ? canonicalUrl.match(/@([^/]+)/)![1] : 'creator');
  const authorNickname =
    awemeItem?.author?.nickname || oembedData?.author_name || aioFallback?.author || authorUniqueId;
  const rawAvatarUrl =
    awemeItem?.author?.avatar_medium?.url_list?.[0] ||
    awemeItem?.author?.avatar_thumb?.url_list?.[0] ||
    `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(authorUniqueId)}`;

  const title =
    awemeItem?.desc || oembedData?.title || aioFallback?.title || `TikTok Video by @${authorUniqueId}`;
  const durationSeconds = awemeItem?.video?.duration
    ? Math.round(awemeItem.video.duration / 1000)
    : parseDurationToSeconds(aioFallback?.duration) || 15;

  const resolvedId = videoId || `tt_${Date.now()}`;
  const safeFilename = sanitizeFilename(`${authorUniqueId}_${resolvedId}`);
  const isRestricted = awemeItem?.item_comment_settings === 3 || awemeItem?.is_restricted;
  const downloadPermitted = !isRestricted && Boolean(realVideoUrl);

  const proxyThumbnail = rawCoverUrl ? `/api/proxy-image?url=${encodeURIComponent(rawCoverUrl)}` : '';
  const proxyAvatar = rawAvatarUrl.startsWith('http')
    ? `/api/proxy-image?url=${encodeURIComponent(rawAvatarUrl)}`
    : rawAvatarUrl;

  const formats: FormatOption[] = [];
  let previewStreamUrl = '';

  if (downloadPermitted) {
    const vidKey = registerFormat(`${resolvedId}_video`, {
      url: realVideoUrl,
      platform: 'tiktok',
      filename: `${safeFilename}.mp4`,
      contentType: 'video/mp4',
    });
    previewStreamUrl = `/api/stream?key=${encodeURIComponent(vidKey)}`;

    formats.push({
      id: 'video_hd',
      type: 'video',
      quality: 'Original TikTok Video (HD MP4)',
      format: 'mp4',
      sizeApprox: '15–30 MB',
      url: `/api/download?key=${encodeURIComponent(vidKey)}`,
      directUrl: previewStreamUrl,
      filename: `${safeFilename}.mp4`,
    });

    if (realAudioUrl) {
      const audKey = registerFormat(`${resolvedId}_audio`, {
        url: realAudioUrl,
        platform: 'tiktok',
        filename: `${safeFilename}_audio.mp3`,
        contentType: 'audio/mpeg',
      });
      formats.push({
        id: 'audio_mp3',
        type: 'audio',
        quality: 'Original Soundtrack Audio (MP3)',
        format: 'mp3',
        sizeApprox: '1–3 MB',
        url: `/api/download?key=${encodeURIComponent(audKey)}`,
        filename: `${safeFilename}_audio.mp3`,
      });
    }

    if (rawCoverUrl) {
      const covKey = registerFormat(`${resolvedId}_cover`, {
        url: rawCoverUrl,
        platform: 'tiktok',
        filename: `${safeFilename}_cover.jpg`,
        contentType: 'image/jpeg',
      });
      formats.push({
        id: 'cover_jpg',
        type: 'cover',
        quality: 'HD Poster Cover (Original)',
        format: 'jpg',
        sizeApprox: '350 KB',
        url: `/api/download?key=${encodeURIComponent(covKey)}`,
        directUrl: proxyThumbnail,
        filename: `${safeFilename}_cover.jpg`,
      });
    }
  }

  return {
    id: resolvedId,
    platform: 'tiktok',
    originalUrl: trimmedUrl,
    canonicalUrl,
    title,
    author: {
      name: authorNickname,
      username: authorUniqueId,
      avatar: proxyAvatar,
      profileUrl: oembedData?.author_url || `https://www.tiktok.com/@${authorUniqueId}`,
      verified: Boolean(awemeItem?.author?.verification_type || awemeItem?.author?.is_verified),
    },
    thumbnail: proxyThumbnail,
    duration: durationSeconds,
    aspectRatio: 'portrait',
    stats: {
      likes: awemeItem?.statistics?.digg_count || 0,
      comments: awemeItem?.statistics?.comment_count || 0,
      shares: awemeItem?.statistics?.share_count || 0,
      views: awemeItem?.statistics?.play_count || parseInt(aioFallback?.view_count || '0', 10) || 0,
    },
    music: {
      title: awemeItem?.music?.title || `Original Sound - ${authorNickname}`,
      author: awemeItem?.music?.author || authorNickname,
      duration: awemeItem?.music?.duration || durationSeconds,
    },
    downloadPermitted,
    restrictionReason: downloadPermitted
      ? null
      : 'The creator has restricted downloads on this video. To respect copyright and creator preferences, downloading is disabled.',
    previewStreamUrl,
    formats,
  };
}

// ---------------- FACEBOOK EXTRACTOR ----------------
async function analyzeFacebook(trimmedUrl: string): Promise<VideoData> {
  const normalized = normalizeInputUrl(trimmedUrl);
  const canonicalUrl =
    normalized.includes('fb.watch') || normalized.includes('/share/')
      ? await resolveRedirectUrl(normalized)
      : normalized;

  const [aioData, fbV1, fbV2] = await Promise.all([
    fetchPrexzyAio(canonicalUrl),
    fetch(`https://prexzyapis.com/download/facebook?url=${encodeURIComponent(canonicalUrl)}`, {
      headers: { 'User-Agent': DESKTOP_USER_AGENT },
      signal: AbortSignal.timeout(15000),
    })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
    fetch(`https://prexzyapis.com/download/facebookv2?url=${encodeURIComponent(canonicalUrl)}`, {
      headers: { 'User-Agent': DESKTOP_USER_AGENT },
      signal: AbortSignal.timeout(15000),
    })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
  ]);

  const fbIdMatch =
    canonicalUrl.match(/[?&]v=(\d+)/) ||
    canonicalUrl.match(/\/(?:videos|reel)\/(\d+)/) ||
    canonicalUrl.match(/\/(\d{8,})/);
  const videoId = fbIdMatch?.[1] || `fb_${Date.now()}`;

  const videoCandidates: { quality: string; url: string }[] = [];
  const seenUrls = new Set<string>();
  const pushVideo = (quality: string, url?: string | null) => {
    if (!url || typeof url !== 'string' || !url.startsWith('http') || seenUrls.has(url)) return;
    seenUrls.add(url);
    videoCandidates.push({ quality, url });
  };

  if (fbV1?.status && fbV1?.data) {
    pushVideo('Facebook HD (720p/1080p MP4)', fbV1.data.hd);
    pushVideo('Facebook SD (360p MP4)', fbV1.data.sd);
  }
  if (Array.isArray(aioData?.medias)) {
    for (const m of aioData.medias) {
      if (m?.url && (!m.type || m.type === 'video')) {
        pushVideo(m.quality ? `Facebook ${m.quality} (MP4)` : 'Facebook Video (HD MP4)', m.url);
      }
    }
  }
  if (fbV2?.status && Array.isArray(fbV2?.data?.download_links)) {
    for (const item of fbV2.data.download_links) {
      pushVideo(`Facebook ${item.quality || 'Video'} (MP4)`, item.url);
    }
  }

  if (videoCandidates.length === 0) {
    const err: any = new Error(
      'Could not extract this Facebook video. It may be private, friends-only, a story, or require a Facebook login.'
    );
    err.status = 404;
    throw err;
  }

  const rawTitle =
    (aioData?.title && aioData.title !== '<3' ? aioData.title : '') ||
    fbV1?.data?.title ||
    fbV2?.data?.title ||
    'Facebook Public Video';
  const authorName = aioData?.author || 'Facebook Creator';
  const rawThumb =
    aioData?.thumbnail ||
    (fbV2?.data?.thumbnail && !fbV2.data.thumbnail.includes('AAqMW82PqGg.gif')
      ? fbV2.data.thumbnail
      : '') ||
    '';
  const durationSeconds = parseDurationToSeconds(aioData?.duration || fbV2?.data?.duration);
  const isPortrait = canonicalUrl.includes('/reel/') || canonicalUrl.includes('/share/r/');
  const safeFilename = sanitizeFilename(`facebook_${videoId}`);

  const proxyThumbnail = rawThumb ? `/api/proxy-image?url=${encodeURIComponent(rawThumb)}` : '';

  const formats: FormatOption[] = [];
  videoCandidates.slice(0, 3).forEach((cand, idx) => {
    const key = registerFormat(`${videoId}_fb_v_${idx}`, {
      url: cand.url,
      platform: 'facebook',
      filename: `${safeFilename}_${idx === 0 ? 'HD' : 'SD'}.mp4`,
      contentType: 'video/mp4',
    });
    formats.push({
      id: `fb_video_${idx}`,
      type: 'video',
      quality: cand.quality,
      format: 'mp4',
      sizeApprox: idx === 0 ? 'HD Stream' : 'Standard',
      url: `/api/download?key=${encodeURIComponent(key)}`,
      directUrl: `/api/stream?key=${encodeURIComponent(key)}`,
      filename: `${safeFilename}_${idx === 0 ? 'HD' : 'SD'}.mp4`,
    });
  });

  if (rawThumb) {
    const covKey = registerFormat(`${videoId}_fb_cover`, {
      url: rawThumb,
      platform: 'facebook',
      filename: `${safeFilename}_cover.jpg`,
      contentType: 'image/jpeg',
    });
    formats.push({
      id: 'fb_cover',
      type: 'cover',
      quality: 'Video Poster Thumbnail (JPG)',
      format: 'jpg',
      sizeApprox: '250 KB',
      url: `/api/download?key=${encodeURIComponent(covKey)}`,
      directUrl: proxyThumbnail,
      filename: `${safeFilename}_cover.jpg`,
    });
  }

  return {
    id: videoId,
    platform: 'facebook',
    originalUrl: trimmedUrl,
    canonicalUrl,
    title: rawTitle,
    author: {
      name: authorName,
      username: authorName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'facebook',
      avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(videoId)}`,
      profileUrl: canonicalUrl,
      verified: false,
    },
    thumbnail: proxyThumbnail,
    duration: durationSeconds,
    aspectRatio: isPortrait ? 'portrait' : 'landscape',
    stats: {
      likes: 0,
      comments: 0,
      shares: 0,
      views: parseInt(aioData?.view_count || '0', 10) || 0,
    },
    music: {
      title: 'Facebook Original Video Audio',
      author: authorName,
      duration: durationSeconds,
    },
    downloadPermitted: true,
    restrictionReason: null,
    previewStreamUrl: formats[0]?.directUrl || '',
    formats,
  };
}

// ---------------- INSTAGRAM EXTRACTOR ----------------
async function fetchSnapinstaFallback(igUrl: string): Promise<{ videoUrl?: string; thumbUrl?: string } | null> {
  try {
    const res = await fetch('https://snapinsta.lc/process', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Origin: 'https://snapinsta.lc',
        Referer: 'https://snapinsta.lc/',
        'User-Agent': DESKTOP_USER_AGENT,
      },
      body: new URLSearchParams({ q: igUrl, scope: 'home', lang: 'en' }),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return null;
    const html = await res.text();
    const vidMatch = html.match(/data-media-type="video"\s+data-media-src="([^"]+)"/i);
    const thumbMatch = html.match(/data-media-poster="([^"]+)"/i);
    const videoUrl = vidMatch?.[1]?.replace(/&amp;/g, '&');
    const thumbUrl = thumbMatch?.[1]?.replace(/&amp;/g, '&');
    if (videoUrl) return { videoUrl, thumbUrl };
    return null;
  } catch {
    return null;
  }
}

async function analyzeInstagram(trimmedUrl: string): Promise<VideoData> {
  const canonicalUrl = normalizeInputUrl(trimmedUrl);
  const codeMatch = canonicalUrl.match(/\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/);
  const shortcode = codeMatch?.[1] || `ig_${Date.now()}`;

  const [aioData, igV2] = await Promise.all([
    fetchPrexzyAio(canonicalUrl),
    fetch(`https://prexzyapis.com/download/igv2?url=${encodeURIComponent(canonicalUrl)}`, {
      headers: { 'User-Agent': DESKTOP_USER_AGENT },
      signal: AbortSignal.timeout(15000),
    })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
  ]);

  let videoUrl = '';
  let thumbUrl = '';

  if (Array.isArray(aioData?.medias)) {
    const vid = aioData.medias.find((m: any) => !m.type || m.type === 'video' || m.url?.includes('.mp4'));
    if (vid?.url) videoUrl = vid.url;
  }
  if (!videoUrl && igV2?.status && Array.isArray(igV2?.results)) {
    const first = igV2.results.find((r: any) => r?.url);
    if (first?.url) videoUrl = first.url;
    if (first?.thumb) thumbUrl = first.thumb;
  }

  if (!videoUrl) {
    const snap = await fetchSnapinstaFallback(canonicalUrl);
    if (snap?.videoUrl) {
      videoUrl = snap.videoUrl;
      if (!thumbUrl && snap.thumbUrl) thumbUrl = snap.thumbUrl;
    }
  }

  if (!videoUrl) {
    const err: any = new Error(
      'No downloadable video found for this Instagram link. Please make sure it is a public Reel or Video post (private accounts and photo-only posts are not supported for MP4).'
    );
    err.status = 404;
    throw err;
  }

  const rawThumb = aioData?.thumbnail || thumbUrl || '';
  const authorUsername = aioData?.author || 'instagram_creator';
  const title = aioData?.title || `Instagram Reel (${shortcode})`;
  const durationSeconds = parseDurationToSeconds(aioData?.duration);
  const safeFilename = sanitizeFilename(`instagram_${authorUsername}_${shortcode}`);

  const proxyThumbnail = rawThumb ? `/api/proxy-image?url=${encodeURIComponent(rawThumb)}` : '';

  const vidKey = registerFormat(`${shortcode}_ig_video`, {
    url: videoUrl,
    platform: 'instagram',
    filename: `${safeFilename}.mp4`,
    contentType: 'video/mp4',
  });
  const previewStreamUrl = `/api/stream?key=${encodeURIComponent(vidKey)}`;

  const formats: FormatOption[] = [
    {
      id: 'ig_video',
      type: 'video',
      quality: 'Instagram Reel Video (HD MP4)',
      format: 'mp4',
      sizeApprox: '10–25 MB',
      url: `/api/download?key=${encodeURIComponent(vidKey)}`,
      directUrl: previewStreamUrl,
      filename: `${safeFilename}.mp4`,
    },
  ];

  if (rawThumb) {
    const covKey = registerFormat(`${shortcode}_ig_cover`, {
      url: rawThumb,
      platform: 'instagram',
      filename: `${safeFilename}_cover.jpg`,
      contentType: 'image/jpeg',
    });
    formats.push({
      id: 'ig_cover',
      type: 'cover',
      quality: 'HD Reel Cover Poster (JPG)',
      format: 'jpg',
      sizeApprox: '300 KB',
      url: `/api/download?key=${encodeURIComponent(covKey)}`,
      directUrl: proxyThumbnail,
      filename: `${safeFilename}_cover.jpg`,
    });
  }

  return {
    id: shortcode,
    platform: 'instagram',
    originalUrl: trimmedUrl,
    canonicalUrl,
    title,
    author: {
      name: authorUsername,
      username: authorUsername,
      avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(authorUsername)}`,
      profileUrl: `https://www.instagram.com/${authorUsername}/`,
      verified: false,
    },
    thumbnail: proxyThumbnail,
    duration: durationSeconds,
    aspectRatio: 'portrait',
    stats: {
      likes: 0,
      comments: 0,
      shares: 0,
      views: parseInt(aioData?.view_count || '0', 10) || 0,
    },
    music: {
      title: `Instagram Audio · @${authorUsername}`,
      author: authorUsername,
      duration: durationSeconds,
    },
    downloadPermitted: true,
    restrictionReason: null,
    previewStreamUrl,
    formats,
  };
}

// ---------------- YOUTUBE EXTRACTOR ----------------
function extractYouTubeId(inputUrl: string): string | null {
  const m = inputUrl.match(
    /(?:youtube\.com\/(?:watch\?[^#]*v=|shorts\/|embed\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return m ? m[1] : null;
}

async function analyzeYouTube(trimmedUrl: string): Promise<VideoData> {
  const normalized = normalizeInputUrl(trimmedUrl);
  const videoId = extractYouTubeId(normalized);
  if (!videoId) {
    const err: any = new Error(
      'Invalid YouTube link. Please paste a valid youtube.com/watch?v=..., youtu.be/..., or youtube.com/shorts/... URL.'
    );
    err.status = 400;
    throw err;
  }

  const isShorts = normalized.includes('/shorts/');
  const canonicalUrl = isShorts
    ? `https://www.youtube.com/shorts/${videoId}`
    : `https://www.youtube.com/watch?v=${videoId}`;

  const [oembedData, aioData] = await Promise.all([
    fetch(`https://www.youtube.com/oembed?url=${encodeURIComponent(canonicalUrl)}&format=json`, {
      headers: { 'User-Agent': DESKTOP_USER_AGENT },
      signal: AbortSignal.timeout(8000),
    })
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null),
    fetchPrexzyAio(canonicalUrl),
  ]);

  if (!oembedData && !aioData) {
    const err: any = new Error(
      'Could not find or access this YouTube video. It may be private, deleted, or age-restricted.'
    );
    err.status = 404;
    throw err;
  }

  const title = aioData?.title || oembedData?.title || `YouTube Video (${videoId})`;
  const authorName = aioData?.author || oembedData?.author_name || 'YouTube Creator';
  const rawThumb =
    aioData?.thumbnail ||
    oembedData?.thumbnail_url ||
    `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;
  const durationSeconds = parseDurationToSeconds(aioData?.duration);
  const safeFilename = sanitizeFilename(`${authorName}_${title.slice(0, 32)}_${videoId}`);

  const medias: any[] = Array.isArray(aioData?.medias) ? aioData.medias : [];
  const videoMedias = medias.filter((m) => m.type === 'video' && m.url);
  const audioMedias = medias.filter((m) => m.type === 'audio' && m.url);

  // Order preferred video qualities: 720p, 1080p, 480p, 360p first (fast & reliable); 1440p/2160p lower
  const qualityRank = (q: string) => {
    const num = parseInt(q, 10) || 0;
    if (num === 720) return 1000;
    if (num === 1080) return 950;
    if (num === 480) return 850;
    if (num === 360) return 800;
    if (num === 240) return 600;
    if (num === 1440) return 500;
    if (num === 2160) return 450;
    if (num === 144) return 300;
    return num;
  };
  videoMedias.sort((a, b) => qualityRank(b.quality || '') - qualityRank(a.quality || ''));

  const formats: FormatOption[] = [];
  let previewSourceUrl = '';

  // Keep up to top 4 video qualities (prioritizing fast reliable 720p, 1080p, 480p, 360p)
  const chosenVideos = videoMedias.filter((_, i) => i < 4);
  chosenVideos.forEach((vm, idx) => {
    const qLabel = vm.quality || 'HD';
    const key = registerFormat(`${videoId}_yt_v_${qLabel}`, {
      url: vm.url,
      platform: 'youtube',
      filename: `${safeFilename}_${qLabel}.mp4`,
      contentType: 'video/mp4',
    });
    const streamUrl = `/api/stream?key=${encodeURIComponent(key)}`;
    if (!previewSourceUrl || qLabel === '360p' || qLabel === '240p') {
      previewSourceUrl = streamUrl;
      // Non-blocking background pre-warm for instant/faster preview
      if (vm.url.includes('/sse-progress')) {
        resolveSseDownloadUrl(vm.url).catch(() => {});
      }
    }
    if (idx === 0 && vm.url.includes('/sse-progress')) {
      // Pre-warm primary download quality immediately in background
      resolveSseDownloadUrl(vm.url).catch(() => {});
    }

    formats.push({
      id: `yt_v_${qLabel}`,
      type: 'video',
      quality: `YouTube ${qLabel} (MP4 Video)`,
      format: 'mp4',
      sizeApprox: idx === 0 ? 'Best Quality' : qLabel,
      url: `/api/download?key=${encodeURIComponent(key)}`,
      directUrl: streamUrl,
      filename: `${safeFilename}_${qLabel}.mp4`,
    });
  });

  // Pick best MP3 audio (320kbps or 128kbps)
  const bestMp3 =
    audioMedias.find((m) => String(m.extension).toLowerCase() === 'mp3' && String(m.quality).includes('320')) ||
    audioMedias.find((m) => String(m.extension).toLowerCase() === 'mp3') ||
    audioMedias[0];

  if (bestMp3?.url) {
    const audKey = registerFormat(`${videoId}_yt_audio`, {
      url: bestMp3.url,
      platform: 'youtube',
      filename: `${safeFilename}.mp3`,
      contentType: 'audio/mpeg',
    });
    formats.push({
      id: 'yt_audio',
      type: 'audio',
      quality: `YouTube Audio (${bestMp3.quality || 'HQ'} MP3)`,
      format: 'mp3',
      sizeApprox: bestMp3.quality || 'HQ MP3',
      url: `/api/download?key=${encodeURIComponent(audKey)}`,
      filename: `${safeFilename}.mp3`,
    });
  } else {
    // Fallback instant MP3 via codyai worker if AIO omitted audio
    const fallbackAudioKey = registerFormat(`${videoId}_yt_audio_fb`, {
      url: `codyai:${canonicalUrl}`,
      platform: 'youtube',
      filename: `${safeFilename}.mp3`,
      contentType: 'audio/mpeg',
    });
    formats.push({
      id: 'yt_audio_fb',
      type: 'audio',
      quality: 'YouTube Audio Soundtrack (MP3)',
      format: 'mp3',
      sizeApprox: 'HQ MP3',
      url: `/api/download?key=${encodeURIComponent(fallbackAudioKey)}`,
      filename: `${safeFilename}.mp3`,
    });
  }

  // Cover thumbnail
  const proxyThumbnail = rawThumb ? `/api/proxy-image?url=${encodeURIComponent(rawThumb)}` : '';
  if (rawThumb) {
    const covKey = registerFormat(`${videoId}_yt_cover`, {
      url: rawThumb,
      platform: 'youtube',
      filename: `${safeFilename}_thumbnail.jpg`,
      contentType: 'image/jpeg',
    });
    formats.push({
      id: 'yt_cover',
      type: 'cover',
      quality: 'YouTube HD Thumbnail (JPG)',
      format: 'jpg',
      sizeApprox: '300 KB',
      url: `/api/download?key=${encodeURIComponent(covKey)}`,
      directUrl: proxyThumbnail,
      filename: `${safeFilename}_thumbnail.jpg`,
    });
  }

  return {
    id: videoId,
    platform: 'youtube',
    originalUrl: trimmedUrl,
    canonicalUrl,
    title,
    author: {
      name: authorName,
      username: authorName.toLowerCase().replace(/[^a-z0-9]/g, '') || 'youtube',
      avatar: `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(authorName)}`,
      profileUrl: oembedData?.author_url || `https://www.youtube.com/watch?v=${videoId}`,
      verified: true,
    },
    thumbnail: proxyThumbnail,
    duration: durationSeconds,
    aspectRatio: isShorts ? 'portrait' : 'landscape',
    stats: {
      likes: 0,
      comments: 0,
      shares: 0,
      views: parseInt(aioData?.view_count || '0', 10) || 0,
    },
    music: {
      title: `${title} · Audio Track`,
      author: authorName,
      duration: durationSeconds,
    },
    downloadPermitted: formats.some((f) => f.type === 'video' || f.type === 'audio'),
    restrictionReason: formats.some((f) => f.type === 'video')
      ? null
      : 'Video streams for this YouTube URL are temporarily unavailable. Please try another public link.',
    previewStreamUrl: previewSourceUrl,
    formats,
  };
}

// Resolve special internal target schemes (SSE or codyai worker) to a real direct HTTP URL
async function materializeDownloadUrl(rawTarget: string): Promise<string> {
  if (rawTarget.startsWith('codyai:')) {
    const ytUrl = rawTarget.slice(7);
    const r = await fetch('https://sd.codyai.workers.dev/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: ytUrl, format: 'mp3' }),
      signal: AbortSignal.timeout(15000),
    });
    const j = await r.json();
    if (!j?.downloadUrl) throw new Error('Audio conversion failed');
    return j.downloadUrl;
  }
  if (rawTarget.includes('/sse-progress')) {
    return await resolveSseDownloadUrl(rawTarget);
  }
  return rawTarget;
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // Serve static public assets (Manifest, Service Worker, PWA Icons) with correct MIME types
  app.use(
    express.static(path.resolve(__dirname, 'public'), {
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.webmanifest')) {
          res.setHeader('Content-Type', 'application/manifest+json');
        } else if (filePath.endsWith('sw.js')) {
          res.setHeader('Content-Type', 'application/javascript');
          res.setHeader('Service-Worker-Allowed', '/');
        }
      },
    })
  );

  // API Route: List sample videos across platforms
  app.get('/api/samples', (_req: Request, res: Response) => {
    res.json({
      success: true,
      samples: SAMPLE_VIDEOS,
    });
  });

  // API Route: Analyze URL across TikTok, YouTube, Instagram, and Facebook
  app.post('/api/analyze', async (req: Request, res: Response) => {
    try {
      const { url } = req.body;
      if (!url || typeof url !== 'string') {
        res.status(400).json({
          success: false,
          error: 'Please provide a valid video URL from TikTok, YouTube, Instagram, or Facebook.',
        });
        return;
      }

      const trimmedUrl = url.trim();

      // Check built-in curated sample match only on exact sample IDs or sample dummy URLs
      const matchedSample = SAMPLE_VIDEOS.find(
        (s) =>
          (s.id === trimmedUrl ||
            (s.originalUrl.toLowerCase() === trimmedUrl.toLowerCase() &&
              !trimmedUrl.includes('10153231379946729')))
      );

      if (matchedSample) {
        res.json({ success: true, data: matchedSample });
        return;
      }

      const platform = detectPlatform(trimmedUrl);
      if (!platform) {
        res.status(400).json({
          success: false,
          error:
            'Unsupported or invalid URL. Please paste a public video link from TikTok, YouTube, Instagram, or Facebook.',
        });
        return;
      }

      let videoData: VideoData;
      if (platform === 'tiktok') {
        videoData = await analyzeTikTok(trimmedUrl);
      } else if (platform === 'facebook') {
        videoData = await analyzeFacebook(trimmedUrl);
      } else if (platform === 'instagram') {
        videoData = await analyzeInstagram(trimmedUrl);
      } else {
        videoData = await analyzeYouTube(trimmedUrl);
      }

      res.json({
        success: true,
        data: videoData,
      });
    } catch (err: any) {
      console.error('Error analyzing video:', err);
      const statusCode = err?.status || 500;
      res.status(statusCode).json({
        success: false,
        error:
          err?.message ||
          'Unable to analyze this video link. Please make sure the post is public and accessible.',
      });
    }
  });

  // API Route: Video Streaming Proxy (Supports HTTP Range + SSE lazy resolution)
  app.get('/api/stream', async (req: Request, res: Response) => {
    try {
      const cacheKey = req.query.key as string;
      let targetUrl = '';
      let platform: PlatformType = 'tiktok';

      if (cacheKey && FORMAT_CACHE.has(cacheKey)) {
        const entry = FORMAT_CACHE.get(cacheKey)!;
        targetUrl = entry.url;
        platform = entry.platform;
      } else {
        targetUrl = (req.query.url as string) || '';
        if (!targetUrl && req.originalUrl.includes('url=')) {
          targetUrl = decodeURIComponent(req.originalUrl.split('url=')[1].split('&')[0]);
        }
      }

      if (!targetUrl) {
        res.status(400).send('Missing video stream key or URL');
        return;
      }

      const finalStreamUrl = await materializeDownloadUrl(targetUrl);
      const headers = getPlatformHeaders(platform, finalStreamUrl);
      if (req.headers.range) {
        headers['Range'] = req.headers.range;
      }

      const remoteRes = await fetch(finalStreamUrl, {
        method: 'GET',
        headers,
      });

      if (!remoteRes.ok && remoteRes.status !== 206) {
        res.status(remoteRes.status).send('Upstream media stream unavailable');
        return;
      }

      res.status(remoteRes.status);
      res.setHeader('Content-Type', remoteRes.headers.get('content-type') || 'video/mp4');
      res.setHeader('Accept-Ranges', 'bytes');

      const contentRange = remoteRes.headers.get('content-range');
      if (contentRange) res.setHeader('Content-Range', contentRange);

      const contentLength = remoteRes.headers.get('content-length');
      if (contentLength) res.setHeader('Content-Length', contentLength);

      if (remoteRes.body) {
        const nodeStream = Readable.fromWeb(remoteRes.body as any);
        nodeStream.on('error', () => {
          if (!res.headersSent) res.status(502).end();
        });
        nodeStream.pipe(res);
      } else {
        const arrayBuffer = await remoteRes.arrayBuffer();
        res.send(Buffer.from(arrayBuffer));
      }
    } catch (err: any) {
      console.error('Stream proxy error:', err);
      if (!res.headersSent) {
        res.status(502).send('Failed to stream video');
      }
    }
  });

  // API Route: Image Proxy for social platform CDNs (avoids cross-origin referrer blocks)
  app.get('/api/proxy-image', async (req: Request, res: Response) => {
    try {
      let imgUrl = (req.query.url as string) || '';
      if (req.originalUrl.includes('?url=')) {
        imgUrl = decodeURIComponent(req.originalUrl.split('?url=')[1]);
      }
      if (!imgUrl) {
        res.status(400).send('Missing image URL');
        return;
      }

      const referer = imgUrl.includes('fbcdn') || imgUrl.includes('instagram')
        ? 'https://www.instagram.com/'
        : imgUrl.includes('ytimg')
        ? 'https://www.youtube.com/'
        : 'https://www.tiktok.com/';

      const remoteRes = await fetch(imgUrl, {
        headers: {
          'User-Agent': DESKTOP_USER_AGENT,
          Referer: referer,
        },
        signal: AbortSignal.timeout(10000),
      });

      if (!remoteRes.ok) {
        res.status(remoteRes.status).send('Image fetch failed');
        return;
      }

      res.setHeader('Content-Type', remoteRes.headers.get('content-type') || 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');

      const arrayBuffer = await remoteRes.arrayBuffer();
      res.send(Buffer.from(arrayBuffer));
    } catch (err: any) {
      console.error('Image proxy error:', err);
      res.status(502).send('Failed to proxy image');
    }
  });

  // Fast non-blocking status poll endpoint (avoids proxy timeouts on long movies & dramas)
  const probeMediaMetadata = async (
    finalUrl: string,
    platform: PlatformType
  ): Promise<{ acceptRanges: boolean; totalBytes: number }> => {
    const cached = MEDIA_PROBE_CACHE.get(finalUrl);
    if (cached && Date.now() - cached.timestamp < 10 * 60 * 1000) {
      return { acceptRanges: cached.acceptRanges, totalBytes: cached.totalBytes };
    }
    try {
      const headers = getPlatformHeaders(platform, finalUrl);
      headers['Range'] = 'bytes=0-0';
      const r = await fetch(finalUrl, { headers, signal: AbortSignal.timeout(7000) });
      await r.body?.cancel().catch(() => {});
      let totalBytes = 0;
      let acceptRanges = false;
      const cr = r.headers.get('content-range');
      if (r.status === 206 && cr) {
        acceptRanges = true;
        const m = cr.match(/\/(\d+)/);
        if (m) totalBytes = parseInt(m[1], 10) || 0;
      } else {
        const cl = r.headers.get('content-length');
        if (cl) totalBytes = parseInt(cl, 10) || 0;
        acceptRanges = (r.headers.get('accept-ranges') || '').toLowerCase() === 'bytes';
      }
      const meta = { acceptRanges, totalBytes };
      MEDIA_PROBE_CACHE.set(finalUrl, { ...meta, timestamp: Date.now() });
      return meta;
    } catch {
      return { acceptRanges: false, totalBytes: 0 };
    }
  };

  app.get('/api/prepare-status', async (req: Request, res: Response) => {
    try {
      let cacheKey = (req.query.key as string) || '';
      const fallbackUrl = (req.query.fallbackUrl as string) || '';
      const formatType = (req.query.formatType as string) || 'video';
      const formatLabel = (req.query.formatLabel as string) || '';

      // If cacheKey was lost across restart, transparently re-analyze fallbackUrl
      if ((!cacheKey || !FORMAT_CACHE.has(cacheKey)) && fallbackUrl) {
        const platform = detectPlatform(fallbackUrl);
        if (platform) {
          let videoData: VideoData;
          if (platform === 'tiktok') videoData = await analyzeTikTok(fallbackUrl);
          else if (platform === 'facebook') videoData = await analyzeFacebook(fallbackUrl);
          else if (platform === 'instagram') videoData = await analyzeInstagram(fallbackUrl);
          else videoData = await analyzeYouTube(fallbackUrl);

          const matchedFmt =
            videoData.formats.find((f) => f.quality === formatLabel) ||
            videoData.formats.find((f) => f.type === formatType) ||
            videoData.formats[0];
          const recoveredKey = matchedFmt?.url.match(/[?&]key=([^&]+)/)?.[1];
          if (recoveredKey) {
            cacheKey = recoveredKey;
          }
        }
      }

      if (!cacheKey || !FORMAT_CACHE.has(cacheKey)) {
        res.status(404).json({
          status: 'error',
          error: 'Download session expired. Please analyze the video link again.',
        });
        return;
      }

      const entry = FORMAT_CACHE.get(cacheKey)!;

      // SSE-backed YouTube conversion
      if (entry.url.includes('/sse-progress')) {
        const resolved = SSE_RESOLVED_CACHE.get(entry.url);
        if (resolved && Date.now() - resolved.timestamp < 15 * 60 * 1000) {
          const meta = await probeMediaMetadata(resolved.url, entry.platform);
          res.json({
            status: 'ready',
            progress: 100,
            key: cacheKey,
            acceptRanges: meta.acceptRanges,
            totalBytes: meta.totalBytes,
          });
          return;
        }

        const errMsg = SSE_ERRORS.get(entry.url);
        if (errMsg && !SSE_INFLIGHT.has(entry.url)) {
          res.json({ status: 'error', error: errMsg, key: cacheKey });
          return;
        }

        if (!SSE_INFLIGHT.has(entry.url)) {
          resolveSseDownloadUrl(entry.url).catch(() => {});
        }

        const pct = SSE_LAST_PROGRESS.get(entry.url);
        res.json({
          status: 'preparing',
          progress: typeof pct === 'number' ? pct : 5,
          key: cacheKey,
        });
        return;
      }

      // Direct URL or codyai worker
      const finalUrl = await materializeDownloadUrl(entry.url);
      if (finalUrl !== entry.url) {
        entry.url = finalUrl;
      }
      const meta = await probeMediaMetadata(finalUrl, entry.platform);
      res.json({
        status: 'ready',
        progress: 100,
        key: cacheKey,
        acceptRanges: meta.acceptRanges,
        totalBytes: meta.totalBytes,
      });
    } catch (err: any) {
      res.status(500).json({
        status: 'error',
        error: err?.message || 'Failed to prepare media stream.',
      });
    }
  });

  // API Route: Live SSE Prepare Stream (legacy keep-alive endpoint)
  app.get('/api/prepare-stream', async (req: Request, res: Response) => {
    const cacheKey = req.query.key as string;
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    const sendEvent = (data: Record<string, unknown>) => {
      if (!res.writableEnded) {
        res.write(`data: ${JSON.stringify(data)}\n\n`);
      }
    };

    if (!cacheKey || !FORMAT_CACHE.has(cacheKey)) {
      sendEvent({ status: 'error', error: 'Download session expired. Please analyze the video link again.' });
      res.end();
      return;
    }

    const entry = FORMAT_CACHE.get(cacheKey)!;
    if (!entry.url.includes('/sse-progress')) {
      sendEvent({ status: 'ready', progress: 100 });
      res.end();
      return;
    }

    const heartbeat = setInterval(() => {
      if (!res.writableEnded) {
        res.write(': ping\n\n');
      }
    }, 5000);

    try {
      sendEvent({ status: 'preparing', progress: 5 });
      await resolveSseDownloadUrl(entry.url, (pct) => {
        sendEvent({ status: 'preparing', progress: pct });
      });
      sendEvent({ status: 'ready', progress: 100 });
    } catch (err: any) {
      sendEvent({
        status: 'error',
        error: err?.message || 'Failed to prepare video stream.',
      });
    } finally {
      clearInterval(heartbeat);
      if (!res.writableEnded) {
        res.end();
      }
    }
  });

  // API Route: Attachment Download Stream Proxy
  app.get('/api/download', async (req: Request, res: Response) => {
    try {
      const cacheKey = req.query.key as string;
      const type = (req.query.type as string) || 'video';
      const id = req.query.id as string;
      const customFilename = req.query.filename as string;

      let targetUrl = '';
      let platform: PlatformType = 'tiktok';
      let defaultFilename = `waqas_video_${Date.now()}.${type === 'audio' ? 'mp3' : type === 'cover' ? 'jpg' : 'mp4'}`;
      let defaultContentType =
        type === 'audio' ? 'audio/mpeg' : type === 'cover' ? 'image/jpeg' : 'video/mp4';

      if (cacheKey && FORMAT_CACHE.has(cacheKey)) {
        const cached = FORMAT_CACHE.get(cacheKey)!;
        targetUrl = cached.url;
        platform = cached.platform;
        defaultFilename = cached.filename;
        defaultContentType = cached.contentType;
      } else {
        const sample = SAMPLE_VIDEOS.find((s) => s.id === id);
        if (sample) {
          const fmt = sample.formats.find((f) => f.type === type);
          if (fmt?.directUrl) {
            targetUrl = fmt.directUrl;
            platform = sample.platform;
            defaultFilename = fmt.filename;
          }
        } else if (req.query.realUrl) {
          targetUrl = req.query.realUrl as string;
        }
      }

      if (!targetUrl) {
        res.status(404).json({
          success: false,
          error: 'Download link expired or not found. Please analyze the video link again.',
        });
        return;
      }

      const finalUrl = await materializeDownloadUrl(targetUrl);
      const filename = customFilename || defaultFilename;
      const headers = getPlatformHeaders(platform, finalUrl);
      if (req.headers.range) {
        headers['Range'] = req.headers.range;
      }

      const mediaResponse = await fetch(finalUrl, { headers });
      if (!mediaResponse.ok && mediaResponse.status !== 206) {
        SSE_RESOLVED_CACHE.delete(targetUrl);
        MEDIA_PROBE_CACHE.delete(finalUrl);
        console.error('Remote media fetch failed with status:', mediaResponse.status);
        res.status(502).json({
          success: false,
          error: 'Failed to retrieve media stream from source CDN.',
        });
        return;
      }

      res.status(mediaResponse.status === 206 ? 206 : 200);
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="${filename.replace(/"/g, '')}"`
      );
      res.setHeader(
        'Content-Type',
        mediaResponse.headers.get('content-type') || defaultContentType
      );

      const acceptRanges = mediaResponse.headers.get('accept-ranges');
      if (acceptRanges || mediaResponse.status === 206) {
        res.setHeader('Accept-Ranges', acceptRanges || 'bytes');
      }

      const contentRange = mediaResponse.headers.get('content-range');
      if (contentRange) {
        res.setHeader('Content-Range', contentRange);
      }

      const contentLength = mediaResponse.headers.get('content-length');
      if (contentLength) {
        res.setHeader('Content-Length', contentLength);
      }

      if (mediaResponse.body) {
        const nodeStream = Readable.fromWeb(mediaResponse.body as any);
        nodeStream.on('error', () => {
          if (!res.headersSent) res.status(502).end();
        });
        nodeStream.pipe(res);
      } else {
        const arrayBuffer = await mediaResponse.arrayBuffer();
        res.send(Buffer.from(arrayBuffer));
      }
    } catch (err: any) {
      console.error('Download error:', err);
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          error: err?.message || 'Failed to process download request.',
        });
      }
    }
  });

  // API Route: Export latest project source ZIP
  app.get('/api/export-zip', (_req: Request, res: Response) => {
    const zipPath = path.resolve(__dirname, 'public', 'waqas-all-video-downloader-latest.zip');
    res.download(zipPath, 'waqas-all-video-downloader-latest.zip', (err) => {
      if (err && !res.headersSent) {
        res.status(404).json({
          success: false,
          error: 'Project ZIP archive has not been generated yet.',
        });
      }
    });
  });

  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Waqas All Video Downloader server ready on http://0.0.0.0:${PORT}`);
  });
}

startServer();
