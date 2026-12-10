import { SavedDownloadItem } from '../types.ts';

const DB_NAME = 'waqas_all_video_downloader_db';
const DB_VERSION = 1;
const STORE_NAME = 'downloads';

interface StoredDownloadRecord extends SavedDownloadItem {
  blob: Blob;
}

function openDownloadsDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }

    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        const store = db.createObjectStore(STORE_NAME, { keyPath: 'id' });
        store.createIndex('createdAt', 'createdAt', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open local downloads database.'));
  });
}

export async function saveDownloadToDb(item: SavedDownloadItem, blob: Blob): Promise<void> {
  const db = await openDownloadsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    const record: StoredDownloadRecord = { ...item, blob };
    store.put(record);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to save downloaded file inside the app.'));
    };
  });
}

export async function getAllDownloadsFromDb(): Promise<SavedDownloadItem[]> {
  const db = await openDownloadsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = () => {
      db.close();
      const records = (request.result || []) as StoredDownloadRecord[];
      const metadataOnly: SavedDownloadItem[] = records
        .map(({ blob: _blob, ...meta }) => meta)
        .sort((a, b) => b.createdAt - a.createdAt);
      resolve(metadataOnly);
    };

    request.onerror = () => {
      db.close();
      reject(request.error || new Error('Failed to load saved downloads.'));
    };
  });
}

export async function getDownloadBlobFromDb(id: string): Promise<Blob | null> {
  const db = await openDownloadsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readonly');
    const store = tx.objectStore(STORE_NAME);
    const request = store.get(id);

    request.onsuccess = () => {
      db.close();
      const record = request.result as StoredDownloadRecord | undefined;
      resolve(record?.blob || null);
    };

    request.onerror = () => {
      db.close();
      reject(request.error || new Error('Failed to read media file from app storage.'));
    };
  });
}

export async function deleteDownloadFromDb(id: string): Promise<void> {
  const db = await openDownloadsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.delete(id);
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to delete saved file.'));
    };
  });
}

export async function clearAllDownloadsFromDb(): Promise<void> {
  const db = await openDownloadsDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    const store = tx.objectStore(STORE_NAME);
    store.clear();
    tx.oncomplete = () => {
      db.close();
      resolve();
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error || new Error('Failed to clear downloads.'));
    };
  });
}

export function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / Math.pow(1024, i);
  return `${value.toFixed(i === 0 ? 0 : 1)} ${units[i]}`;
}

const IN_MEMORY_BLOB_CACHE = new Map<string, Blob>();

export function setCachedBlob(id: string, blob: Blob): void {
  // Keep memory usage bounded to latest 8 items
  if (IN_MEMORY_BLOB_CACHE.size >= 8) {
    const oldestKey = IN_MEMORY_BLOB_CACHE.keys().next().value;
    if (oldestKey) IN_MEMORY_BLOB_CACHE.delete(oldestKey);
  }
  IN_MEMORY_BLOB_CACHE.set(id, blob);
}

export function getCachedBlob(id: string): Blob | null {
  return IN_MEMORY_BLOB_CACHE.get(id) || null;
}

export function deleteCachedBlob(id: string): void {
  IN_MEMORY_BLOB_CACHE.delete(id);
}

export function isMobileDevice(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /android|iphone|ipad|ipod|mobile/i.test(navigator.userAgent);
}

export function buildDirectExportUrl(item: {
  downloadUrl?: string;
  originalUrl: string;
  formatType: string;
  formatLabel: string;
  filename: string;
}): string {
  const keyMatch = item.downloadUrl?.match(/[?&]key=([^&]+)/);
  const key = keyMatch?.[1] ? decodeURIComponent(keyMatch[1]) : '';
  const params = new URLSearchParams({
    url: item.originalUrl,
    formatType: item.formatType,
    formatLabel: item.formatLabel,
    filename: item.filename,
  });
  if (key) params.set('key', key);
  return `/api/direct-export?${params.toString()}`;
}

export function exportBlobToDevice(blob: Blob, filename: string): boolean {
  try {
    const href = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = href;
    link.download = filename;
    link.rel = 'noopener';
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => {
      try {
        URL.revokeObjectURL(href);
      } catch {
        // ignore revocation errors
      }
    }, 20000);
    return true;
  } catch {
    return false;
  }
}

export async function shareSavedFileToDevice(
  blob: Blob,
  filename: string,
  title?: string
): Promise<'shared' | 'unsupported' | 'cancelled' | 'failed'> {
  try {
    if (typeof navigator === 'undefined' || !navigator.share || !navigator.canShare) {
      return 'unsupported';
    }
    const file = new File([blob], filename, { type: blob.type || 'video/mp4' });
    if (!navigator.canShare({ files: [file] })) {
      return 'unsupported';
    }
    await navigator.share({
      title: title || filename,
      files: [file],
    });
    return 'shared';
  } catch (err: any) {
    if (err?.name === 'AbortError') return 'cancelled';
    return 'failed';
  }
}
