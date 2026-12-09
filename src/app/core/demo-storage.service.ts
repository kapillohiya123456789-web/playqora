import { Injectable, PLATFORM_ID, WritableSignal, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

/**
 * Every key this app writes to localStorage starts with this prefix.
 * The "v2" is the shape version: bump it if the saved data format ever
 * changes, and old data is simply ignored instead of breaking the app.
 * v1 held the old sample profile (a fictional player with a 3,250-coin
 * starting balance); v2 starts every visitor from zero, so v1 data is ignored.
 */
export const DEMO_STORAGE_PREFIX = 'playqora.demo.v2.';

// ---- Small reusable checks for validating saved data ----
export const isString = (value: unknown): value is string => typeof value === 'string';
export const isFiniteNumber = (value: unknown): value is number =>
  typeof value === 'number' && Number.isFinite(value);
export const isNonNegativeNumber = (value: unknown): value is number => isFiniteNumber(value) && value >= 0;
export const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** One signal that is kept in sync with localStorage. */
interface PersistedEntry<T> {
  key: string;
  state: WritableSignal<T>;
  isValid: (value: unknown) => value is T;
  defaults: () => T;
}

/**
 * Keeps the demo progress (coins, history, completed surveys, redeem requests)
 * in the visitor's own browser, so a page refresh does not throw it away.
 *
 * - Browser only: on the server (SSR/prerender) every call is a safe no-op.
 * - Failure safe: if localStorage is blocked, full or disabled, the app simply
 *   keeps working in memory for the current visit.
 * - Validated: saved data is checked before it is used, so a broken or
 *   hand-edited value falls back to the built-in sample data.
 * - Nothing leaves the browser. This is demo state, not a backend.
 */
@Injectable({ providedIn: 'root' })
export class DemoStorage {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly entries: PersistedEntry<any>[] = [];

  /**
   * Becomes true once `restoreAll()` has run. Saving only starts after that,
   * so the sample data can never overwrite a visitor's saved progress.
   */
  readonly restored = signal(false);

  /** Reads one value. Returns `null` when missing, unreadable or invalid. */
  load<T>(key: string, isValid: (value: unknown) => value is T): T | null {
    if (!this.isBrowser) return null;
    try {
      const raw = localStorage.getItem(DEMO_STORAGE_PREFIX + key);
      if (raw === null) return null;
      const parsed: unknown = JSON.parse(raw);
      return isValid(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }

  /** Writes one value. Returns `false` (and nothing else happens) when storage is unavailable. */
  save(key: string, value: unknown): boolean {
    if (!this.isBrowser) return false;
    try {
      localStorage.setItem(DEMO_STORAGE_PREFIX + key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  /** Removes every key this app wrote, and nothing else. */
  clear(): void {
    if (!this.isBrowser) return;
    try {
      const keys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key?.startsWith(DEMO_STORAGE_PREFIX)) keys.push(key);
      }
      for (const key of keys) localStorage.removeItem(key);
    } catch {
      // Storage is blocked; there is nothing to clear.
    }
  }

  /**
   * Keeps `state` in sync with storage. Call it from a service constructor.
   * Saved values are applied by `restoreAll()`; afterwards every change is saved.
   */
  persist<T>(key: string, state: WritableSignal<T>, isValid: (value: unknown) => value is T, defaults: () => T): void {
    this.entries.push({ key, state, isValid, defaults });
    effect(() => {
      const value = state();
      if (!this.restored()) return;
      this.save(key, value);
    });
  }

  /**
   * Applies the saved values to every persisted signal. Called once after the
   * page has hydrated (see app.ts), so restored values never clash with the
   * prerendered HTML. Entries with missing or invalid data keep their sample values.
   */
  restoreAll(): void {
    for (const entry of this.entries) {
      const saved = this.load(entry.key, entry.isValid);
      if (saved !== null) entry.state.set(saved);
    }
    this.restored.set(true);
  }

  /** Puts every persisted signal back to its original sample data and clears the saved copies. */
  resetAll(): void {
    this.clear();
    for (const entry of this.entries) entry.state.set(entry.defaults());
  }
}
