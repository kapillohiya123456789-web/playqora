import { TestBed } from '@angular/core/testing';
import { DEMO_STORAGE_PREFIX, DemoStorage } from './demo-storage.service';
import { PlayerService } from './player.service';
import { SurveyService } from './survey.service';
import { PAYMENT_METHODS, RedeemService } from './redeem.service';
import { MOCK_CURRENT_PLAYER, MOCK_GAMES, MOCK_REDEEM_REQUESTS, MOCK_TRANSACTIONS } from './mock-data';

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

describe('Demo progress persistence', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('saves progress and restores it after a refresh', () => {
    const first = boot();
    const game = MOCK_GAMES[0];
    first.player.playGame(game);
    first.surveys.complete('s1');
    first.redeem.submit(PAYMENT_METHODS[1], 100, 'tester@upi');
    TestBed.tick();

    const coins = first.player.player().coins;
    const historyLength = first.player.transactions().length;
    expect(coins).toBe(MOCK_CURRENT_PLAYER.coins + game.coinsPerPlay - 100);
    expect(localStorage.getItem(DEMO_STORAGE_PREFIX + 'player')).toContain(`"coins":${coins}`);

    // Fresh services + the same localStorage = what happens on F5.
    const second = boot();
    expect(second.player.player().coins).toBe(coins);
    expect(second.player.transactions().length).toBe(historyLength);
    expect(second.player.transactions()[0].title).toContain('Redeem request');
    expect(second.surveys.isCompleted('s1')).toBe(true);
    expect(second.redeem.requests()[0].destination).toBe('te****@upi');
    expect(second.redeem.requests()[0].status).toBe('Pending');
  });

  it('ignores invalid or tampered saved data and keeps the sample data', () => {
    localStorage.setItem(DEMO_STORAGE_PREFIX + 'player', JSON.stringify({ ...MOCK_CURRENT_PLAYER, coins: 'lots' }));
    localStorage.setItem(DEMO_STORAGE_PREFIX + 'transactions', '[{"id":1}]');
    localStorage.setItem(DEMO_STORAGE_PREFIX + 'completedSurveys', '"s1"');
    // An unmasked destination must never be accepted from storage.
    localStorage.setItem(
      DEMO_STORAGE_PREFIX + 'redeemRequests',
      JSON.stringify([{ id: 'R-1', method: 'UPI', points: 100, value: '₹10.00', destination: 'full.address@upi', status: 'Pending', date: '2026-12-08T00:00:00Z' }]),
    );

    const { player, surveys, redeem } = boot();

    expect(player.player()).toEqual(MOCK_CURRENT_PLAYER);
    expect(player.transactions()).toEqual(MOCK_TRANSACTIONS);
    expect(surveys.completedIds()).toEqual([]);
    expect(redeem.requests()).toEqual(MOCK_REDEEM_REQUESTS);
  });

  it('keeps working in memory when localStorage is unavailable', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });

    const { player, surveys } = boot();
    const before = player.player().coins;

    expect(() => {
      player.playGame(MOCK_GAMES[0]);
      surveys.complete('s2');
      TestBed.tick();
    }).not.toThrow();
    expect(player.player().coins).toBe(before + MOCK_GAMES[0].coinsPerPlay);
    expect(surveys.isCompleted('s2')).toBe(true);
  });

  it('never stores the full payment destination', () => {
    const { redeem } = boot();
    redeem.submit(PAYMENT_METHODS[0], 100, '9876543210');
    TestBed.tick();

    const raw = localStorage.getItem(DEMO_STORAGE_PREFIX + 'redeemRequests') ?? '';
    expect(raw).not.toContain('9876543210');
    expect(raw).toContain('98******10');
  });

  it('resetAll restores the original sample data everywhere, also after a refresh', () => {
    const session = boot();
    session.player.playGame(MOCK_GAMES[0]);
    session.surveys.complete('s2');
    session.redeem.submit(PAYMENT_METHODS[2], 100, 'tester@example.com');
    TestBed.tick();

    session.storage.resetAll();
    TestBed.tick();

    expect(session.player.player()).toEqual(MOCK_CURRENT_PLAYER);
    expect(session.player.transactions()).toEqual(MOCK_TRANSACTIONS);
    expect(session.surveys.completedIds()).toEqual([]);
    expect(session.redeem.requests()).toEqual(MOCK_REDEEM_REQUESTS);

    const afterRefresh = boot();
    expect(afterRefresh.player.player().coins).toBe(MOCK_CURRENT_PLAYER.coins);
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
