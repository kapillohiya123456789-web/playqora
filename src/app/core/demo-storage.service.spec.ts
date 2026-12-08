import { TestBed } from '@angular/core/testing';
import { signal } from '@angular/core';
import { DEMO_STORAGE_PREFIX, DemoStorage } from './demo-storage.service';

const isNumberValue = (value: unknown): value is number => typeof value === 'number';

describe('DemoStorage', () => {
  let storage: DemoStorage;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    storage = TestBed.inject(DemoStorage);
  });

  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('saves and loads JSON under a versioned key', () => {
    expect(storage.save('count', 5)).toBe(true);
    expect(localStorage.getItem(DEMO_STORAGE_PREFIX + 'count')).toBe('5');
    expect(storage.load('count', isNumberValue)).toBe(5);
  });

  it('returns null for missing, broken or invalid saved data', () => {
    expect(storage.load('count', isNumberValue)).toBeNull();

    localStorage.setItem(DEMO_STORAGE_PREFIX + 'count', '{not json');
    expect(storage.load('count', isNumberValue)).toBeNull();

    localStorage.setItem(DEMO_STORAGE_PREFIX + 'count', '"text instead of a number"');
    expect(storage.load('count', isNumberValue)).toBeNull();
  });

  it('does not throw when localStorage is blocked or full', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    expect(storage.save('count', 1)).toBe(false);
    expect(storage.load('count', isNumberValue)).toBeNull();
    expect(() => storage.clear()).not.toThrow();
  });

  it('clears only its own keys', () => {
    localStorage.setItem('someone-elses-key', 'keep me');
    storage.save('a', 1);
    storage.save('b', 2);

    storage.clear();

    expect(localStorage.getItem('someone-elses-key')).toBe('keep me');
    expect(localStorage.getItem(DEMO_STORAGE_PREFIX + 'a')).toBeNull();
    expect(localStorage.getItem(DEMO_STORAGE_PREFIX + 'b')).toBeNull();
  });

  it('persists a signal: saves only after restoreAll, restores saved values and resets to defaults', () => {
    const count = signal(0);
    TestBed.runInInjectionContext(() => storage.persist('count', count, isNumberValue, () => 0));

    // Before restoreAll nothing is saved, so sample data can never overwrite saved progress.
    count.set(1);
    TestBed.tick();
    expect(localStorage.getItem(DEMO_STORAGE_PREFIX + 'count')).toBeNull();

    // A saved value is applied by restoreAll.
    localStorage.setItem(DEMO_STORAGE_PREFIX + 'count', '7');
    storage.restoreAll();
    expect(count()).toBe(7);
    expect(storage.restored()).toBe(true);

    // From now on every change is saved.
    count.set(9);
    TestBed.tick();
    expect(localStorage.getItem(DEMO_STORAGE_PREFIX + 'count')).toBe('9');

    // Reset goes back to the default value.
    storage.resetAll();
    expect(count()).toBe(0);
  });

  it('keeps the in-memory value when saving fails', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    const count = signal(0);
    TestBed.runInInjectionContext(() => storage.persist('count', count, isNumberValue, () => 0));
    storage.restoreAll();

    expect(() => {
      count.set(3);
      TestBed.tick();
    }).not.toThrow();
    expect(count()).toBe(3);
  });
});
