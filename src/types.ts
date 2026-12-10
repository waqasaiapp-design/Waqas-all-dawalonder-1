export type PlatformType = 'tiktok' | 'youtube' | 'instagram' | 'facebook';
export type PlatformFilter = 'all' | PlatformType;

export interface AuthorInfo {
  name: string;
  username: string;
  avatar: string;
  profileUrl: string;
  verified?: boolean;
}

export interface FormatOption {
  id?: string;
  type: 'video' | 'audio' | 'cover';
  quality: string;
  format: string;
  sizeApprox: string;
  url: string;
  directUrl?: string;
  filename: string;
}

export interface VideoData {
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

export interface DownloadHistoryItem {
  id: string;
  videoId: string;
  platform?: PlatformType;
  title: string;
  authorName: string;
  authorUsername: string;
  thumbnail: string;
  formatType: 'video' | 'audio' | 'cover';
  formatLabel: string;
  downloadUrl: string;
  filename: string;
  originalUrl: string;
  timestamp: number;
}

export interface SavedDownloadItem {
  id: string;
  videoId: string;
  platform: PlatformType;
  title: string;
  authorName: string;
  authorUsername: string;
  thumbnail: string;
  formatType: 'video' | 'audio' | 'cover';
  formatLabel: string;
  mimeType: string;
  fileSize: number;
  filename: string;
  originalUrl: string;
  downloadUrl?: string;
  createdAt: number;
  savedToGallery?: boolean;
}

export interface ActiveDownloadTask {
  id: string;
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
  status: 'preparing' | 'downloading' | 'error';
  loadedBytes: number;
  totalBytes: number;
  progress: number; // 0..100 or -1 when total size unknown
  speedBps?: number;
  error?: string;
}

export type PageTab = 'home' | 'downloads' | 'how-to-use' | 'faq' | 'privacy' | 'contact';
export type ThemeMode = 'dark' | 'light';
