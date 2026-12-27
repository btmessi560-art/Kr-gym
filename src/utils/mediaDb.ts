import type { CustomMediaRecord } from '../types';

const DB_NAME = 'kr-gym-media-db';
const STORE_NAME = 'uploads';
const DB_VERSION = 1;

export const MAX_UPLOAD_BYTES = 25 * 1024 * 1024; // 25 MB limit
export const ALLOWED_MEDIA_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
]);

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error || new Error('Failed to open media store.'));
  });
}

export async function saveCustomMedia(key: string, file: File): Promise<CustomMediaRecord> {
  if (!ALLOWED_MEDIA_TYPES.has(file.type)) {
    throw new Error('UNSUPPORTED_TYPE');
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error('FILE_TOO_LARGE');
  }
  const db = await openDb();
  const record: CustomMediaRecord = {
    key,
    mimeType: file.type,
    kind: file.type.startsWith('video/') ? 'video' : 'image',
    fileName: file.name,
    blob: file,
    updatedAt: Date.now(),
  };
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to save media.'));
  });
  db.close();
  return record;
}

export async function getCustomMedia(key: string): Promise<CustomMediaRecord | null> {
  try {
    const db = await openDb();
    const record = await new Promise<CustomMediaRecord | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve((req.result as CustomMediaRecord) || null);
      req.onerror = () => reject(req.error || new Error('Failed to read media.'));
    });
    db.close();
    return record;
  } catch {
    return null;
  }
}

export async function deleteCustomMedia(key: string): Promise<void> {
  const db = await openDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite');
    tx.objectStore(STORE_NAME).delete(key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error || new Error('Failed to delete media.'));
  });
  db.close();
}

export async function listCustomMediaKeys(): Promise<Set<string>> {
  try {
    const db = await openDb();
    const keys = await new Promise<string[]>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAllKeys();
      req.onsuccess = () => resolve((req.result as string[]) || []);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return new Set(keys);
  } catch {
    return new Set();
  }
}
