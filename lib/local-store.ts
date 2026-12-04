import { emptyData, parseData, type FitTrackData } from "./domain";

const key = "fittrack.local.v1";
let saved: string | null = null;
let snapshot = emptyData;
const listeners = new Set<() => void>();

export function getLocalSnapshot() {
  try {
    const raw = localStorage.getItem(key);
    if (raw !== saved) {
      snapshot = raw === null ? emptyData : parseData(JSON.parse(raw));
      saved = raw;
    }
  } catch {
    // Keep the last readable snapshot. Updates check storage again before writing.
  }
  return snapshot;
}

export function subscribeLocal(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.storageArea === localStorage && (event.key === key || event.key === null)) {
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function updateLocalData(update: (previous: FitTrackData) => FitTrackData) {
  const raw = localStorage.getItem(key);
  const next = update(raw === null ? emptyData : parseData(JSON.parse(raw)));
  const serialized = JSON.stringify(next);
  localStorage.setItem(key, serialized);
  saved = serialized;
  snapshot = next;
  listeners.forEach((listener) => listener());
}

export function clearLocalData() {
  localStorage.removeItem(key);
  saved = null;
  snapshot = emptyData;
  listeners.forEach((listener) => listener());
}
