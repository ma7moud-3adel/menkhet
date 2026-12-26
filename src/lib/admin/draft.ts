import type { Content } from "@/lib/types";
import type { NewFiles } from "./content";

/** Unpublished work, kept in this browser. New photos are stored apart so typing never rewrites them. */
export type Draft = { base: Content; content: Content };

const DRAFT = "draft";
const PHOTOS = "photos";

let connection: Promise<IDBDatabase> | undefined;

/** One connection for the life of the page, so a write starts at once and beats a quick reload. */
function open() {
  return (connection ??= new Promise((resolve, reject) => {
    const request = indexedDB.open("menkhet-admin", 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(DRAFT);
      request.result.createObjectStore(PHOTOS);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      connection = undefined;
      reject(request.error);
    };
  }));
}

async function write(change: (draft: IDBObjectStore, photos: IDBObjectStore) => void) {
  const db = await open();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction([DRAFT, PHOTOS], "readwrite");
    transaction.oncomplete = () => resolve();
    transaction.onerror = transaction.onabort = () => reject(transaction.error);
    change(transaction.objectStore(DRAFT), transaction.objectStore(PHOTOS));
    transaction.commit();
  });
}

export const saveDraft = (draft: Draft) => write((store) => void store.put(draft, DRAFT));
export const savePhotos = (files: NewFiles) => write((_, photos) => Object.entries(files).forEach(([path, blob]) => photos.put(blob, path)));
export const clearDraft = () =>
  write((draft, photos) => {
    draft.clear();
    photos.clear();
  });

export async function loadDraft(): Promise<(Draft & { files: NewFiles }) | null> {
  const db = await open();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([DRAFT, PHOTOS]);
    const draft: IDBRequest<Draft | undefined> = transaction.objectStore(DRAFT).get(DRAFT);
    const paths = transaction.objectStore(PHOTOS).getAllKeys();
    const blobs: IDBRequest<Blob[]> = transaction.objectStore(PHOTOS).getAll();
    transaction.oncomplete = () =>
      resolve(draft.result ? { ...draft.result, files: Object.fromEntries(paths.result.map((path, i) => [String(path), blobs.result[i]!])) } : null);
    transaction.onerror = () => reject(transaction.error);
  });
}
