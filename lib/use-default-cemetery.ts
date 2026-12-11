'use client';

import { useSyncExternalStore } from 'react';

const storageKey = 'fs_default_cemetery';
const changeEvent = 'fs-default-cemetery-change';
let inMemoryDefault: string | undefined;

function readDefault() {
  try {
    return window.localStorage.getItem(storageKey) ?? '';
  } catch {
    return inMemoryDefault ?? '';
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener(changeEvent, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(changeEvent, onChange);
    window.removeEventListener('storage', onChange);
  };
}

export function useDefaultCemetery() {
  return useSyncExternalStore(subscribe, readDefault, () => '');
}

export function setDefaultCemetery(id: string) {
  inMemoryDefault = id;
  try {
    if (id) window.localStorage.setItem(storageKey, id);
    else window.localStorage.removeItem(storageKey);
  } catch {
    // Keep the preference available for this visit when storage is disabled.
  }
  window.dispatchEvent(new Event(changeEvent));
}
