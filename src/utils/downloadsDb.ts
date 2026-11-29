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
