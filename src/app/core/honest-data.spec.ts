import * as data from './mock-data';
import { DEFAULT_PLAYER, MOCK_GAMES, MOCK_REWARDS } from './mock-data';

/**
 * Guard against invented user data creeping back in.
 * Playqora must never ship fictional players, fake activity, fake payments
 * or made-up popularity numbers. These tests fail the build's test run if
 * any of that reappears in the sample data.
 */
describe('Honest sample data', () => {
  it('exports no sample players, history or payments', () => {
    const exported = Object.keys(data);
    for (const forbidden of ['MOCK_PLAYERS', 'MOCK_CURRENT_PLAYER', 'MOCK_TRANSACTIONS', 'MOCK_REDEEM_REQUESTS']) {
      expect(exported).not.toContain(forbidden);
    }
  });

  it('starts every visitor from zero as a Guest with no activity', () => {
    expect(DEFAULT_PLAYER.nickname).toBeNull();
    expect(DEFAULT_PLAYER.coins).toBe(0);
    expect(DEFAULT_PLAYER.xp).toBe(0);
    expect(DEFAULT_PLAYER.gamesPlayed).toBe(0);
    expect(DEFAULT_PLAYER.firstPlayedAt).toBeNull();
  });

  it('gives games no invented ratings or online player counts', () => {
    for (const game of MOCK_GAMES) {
      expect(game).not.toHaveProperty('rating');
      expect(game).not.toHaveProperty('playersOnline');
    }
  });

  it('claims no invented reward stock', () => {
    expect(MOCK_REWARDS.every((r) => r.stock === null)).toBe(true);
  });

  it('contains none of the old fictional names or figures', () => {
    const all = JSON.stringify(data);
    for (const fake of ['NovaStrike', 'ShadowByte', 'PixelQueen', 'TurboTaka', 'LunaFrost', 'BlazeKing', 'ZenMaster', 'CyberNinja', 'IronWolf', 'MysticRay', 'StormChaser', 'GhostPixel', 'R-1001', '"Paid"', 'sample record']) {
      expect(all).not.toContain(fake);
    }
    expect(all).not.toMatch(/\b3250\b/);
  });
});
