import { TestBed } from '@angular/core/testing';
import { DEMO_STORAGE_PREFIX, DemoStorage } from './demo-storage.service';
import { PlayerService } from './player.service';
import { SurveyService } from './survey.service';
import { PAYMENT_METHODS, RedeemService } from './redeem.service';
import { DEFAULT_PLAYER, MOCK_GAMES } from './mock-data';

/**
 * Starts the app services from scratch, the way a page refresh does, and
 * applies whatever is in localStorage (as app.ts does after hydration).
 */
function boot() {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({});
  const storage = TestBed.inject(DemoStorage);
  const player = TestBed.inject(PlayerService);
  const surveys = TestBed.inject(SurveyService);
  const redeem = TestBed.inject(RedeemService);
  storage.restoreAll();
  return { storage, player, surveys, redeem };
}

/** Plays the first demo game `times` times, the only way to get demo coins. */
function earn(player: PlayerService, times: number): number {
  for (let i = 0; i < times; i++) player.playGame(MOCK_GAMES[0]);
  return MOCK_GAMES[0].coinsPerPlay * times;
}

describe('Demo progress persistence', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('starts every visitor from zero with no history', () => {
    const { player, redeem, surveys } = boot();
    expect(player.player()).toEqual(DEFAULT_PLAYER);
    expect(player.player().coins).toBe(0);
    expect(player.transactions()).toEqual([]);
    expect(player.activity()).toEqual([]);
    expect(redeem.requests()).toEqual([]);
    expect(surveys.completedIds()).toEqual([]);
  });

  it('saves progress and restores it after a refresh', () => {
    const first = boot();
    const earned = earn(first.player, 3);
    first.surveys.complete('s1');
    first.player.setProfile('Tester', '🦊');
    first.redeem.submit(PAYMENT_METHODS[1], 100, 'tester@upi');
    TestBed.tick();

    const coins = first.player.player().coins;
    const historyLength = first.player.transactions().length;
    expect(coins).toBe(earned - 100);
    expect(localStorage.getItem(DEMO_STORAGE_PREFIX + 'player')).toContain(`"coins":${coins}`);

    // Fresh services + the same localStorage = what happens on F5.
    const second = boot();
    expect(second.player.player().coins).toBe(coins);
    expect(second.player.player().nickname).toBe('Tester');
    expect(second.player.player().gamesPlayed).toBe(3);
    expect(second.player.activity()).toEqual([expect.objectContaining({ gameId: MOCK_GAMES[0].id, plays: 3, coinsEarned: earned })]);
    expect(second.player.transactions().length).toBe(historyLength);
    expect(second.player.transactions()[0].title).toContain('Redeem request');
    expect(second.surveys.isCompleted('s1')).toBe(true);
    expect(second.redeem.requests()[0].destination).toBe('te****@upi');
    expect(second.redeem.requests()[0].status).toBe('Pending');
  });

  it('ignores invalid or tampered saved data and starts from zero', () => {
    localStorage.setItem(DEMO_STORAGE_PREFIX + 'player', JSON.stringify({ ...DEFAULT_PLAYER, coins: 'lots' }));
    localStorage.setItem(DEMO_STORAGE_PREFIX + 'transactions', '[{"id":1}]');
    localStorage.setItem(DEMO_STORAGE_PREFIX + 'activity', '[{"gameId":"x","plays":-1}]');
    localStorage.setItem(DEMO_STORAGE_PREFIX + 'completedSurveys', '"s1"');
    // An unmasked destination must never be accepted from storage.
    localStorage.setItem(
      DEMO_STORAGE_PREFIX + 'redeemRequests',
      JSON.stringify([{ id: 'R-1', method: 'UPI', points: 100, value: '₹10.00', destination: 'full.address@upi', status: 'Pending', date: '2026-12-08T00:00:00Z' }]),
    );

    const { player, surveys, redeem } = boot();

    expect(player.player()).toEqual(DEFAULT_PLAYER);
    expect(player.transactions()).toEqual([]);
    expect(player.activity()).toEqual([]);
    expect(surveys.completedIds()).toEqual([]);
    expect(redeem.requests()).toEqual([]);
  });

  it('ignores the old v1 sample profile left behind by earlier versions', () => {
    localStorage.setItem(
      'playqora.demo.v1.player',
      JSON.stringify({ id: 'me', username: 'OldName', avatar: '🦊', country: 'IN', xp: 4320, coins: 3250, gamesPlayed: 187, wins: 94, weeklyScore: 8420, allTimeScore: 61200, joinedAt: '2025-02-11' }),
    );
    const { player } = boot();
    expect(player.player()).toEqual(DEFAULT_PLAYER);
    expect(DEMO_STORAGE_PREFIX).toBe('playqora.demo.v2.');
  });

  it('rejects a saved nickname that is too long or an avatar outside the list', () => {
    localStorage.setItem(DEMO_STORAGE_PREFIX + 'player', JSON.stringify({ ...DEFAULT_PLAYER, nickname: 'x'.repeat(21) }));
    expect(boot().player.player()).toEqual(DEFAULT_PLAYER);

    localStorage.setItem(DEMO_STORAGE_PREFIX + 'player', JSON.stringify({ ...DEFAULT_PLAYER, avatar: '<img>' }));
    expect(boot().player.player()).toEqual(DEFAULT_PLAYER);
  });

  it('keeps working in memory when localStorage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    const { player, surveys } = boot();

    expect(() => {
      player.playGame(MOCK_GAMES[0]);
      surveys.complete('s2');
      TestBed.tick();
    }).not.toThrow();
    expect(player.player().coins).toBe(MOCK_GAMES[0].coinsPerPlay);
    expect(surveys.isCompleted('s2')).toBe(true);
  });

  it('never stores the full payment destination', () => {
    const { player, redeem } = boot();
    earn(player, 3);
    redeem.submit(PAYMENT_METHODS[0], 100, '9876543210');
    TestBed.tick();

    const raw = localStorage.getItem(DEMO_STORAGE_PREFIX + 'redeemRequests') ?? '';
    expect(raw).not.toContain('9876543210');
    expect(raw).toContain('98******10');
  });

  it('resetAll clears everything on this device, also after a refresh', () => {
    const session = boot();
    earn(session.player, 3);
    session.surveys.complete('s2');
    session.player.setProfile('Tester', '🦊');
    session.redeem.submit(PAYMENT_METHODS[2], 100, 'tester@example.com');
    TestBed.tick();

    session.storage.resetAll();
    TestBed.tick();

    expect(session.player.player()).toEqual(DEFAULT_PLAYER);
    expect(session.player.transactions()).toEqual([]);
    expect(session.player.activity()).toEqual([]);
    expect(session.surveys.completedIds()).toEqual([]);
    expect(session.redeem.requests()).toEqual([]);

    const afterRefresh = boot();
    expect(afterRefresh.player.player()).toEqual(DEFAULT_PLAYER);
    expect(afterRefresh.surveys.completedIds()).toEqual([]);
  });

  it('does not save anything before the saved data has been restored', () => {
    TestBed.resetTestingModule();
    TestBed.configureTestingModule({});
    const player = TestBed.inject(PlayerService);

    player.playGame(MOCK_GAMES[0]);
    TestBed.tick();

    expect(localStorage.getItem(DEMO_STORAGE_PREFIX + 'player')).toBeNull();
  });
});
