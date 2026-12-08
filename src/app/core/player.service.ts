import { Injectable, computed, inject, signal } from '@angular/core';
import { Game, Player, Reward, Transaction } from './models';
import { MOCK_CURRENT_PLAYER, MOCK_PLAYERS, MOCK_TRANSACTIONS } from './mock-data';
import { NotificationService } from './notification.service';
import { RewardService } from './reward.service';
import { DemoStorage, isFiniteNumber, isNonNegativeNumber, isRecord, isString } from './demo-storage.service';

/** XP needed to go up one level. */
export const XP_PER_LEVEL = 1000;

// ---- Checks for data loaded from the browser's storage ----
function isPlayer(value: unknown): value is Player {
  return (
    isRecord(value) &&
    isString(value['id']) &&
    isString(value['username']) &&
    isString(value['avatar']) &&
    isString(value['country']) &&
    isString(value['joinedAt']) &&
    isNonNegativeNumber(value['xp']) &&
    isNonNegativeNumber(value['coins']) &&
    isNonNegativeNumber(value['gamesPlayed']) &&
    isNonNegativeNumber(value['wins']) &&
    isNonNegativeNumber(value['weeklyScore']) &&
    isNonNegativeNumber(value['allTimeScore'])
  );
}

function isTransactionList(value: unknown): value is Transaction[] {
  return (
    Array.isArray(value) &&
    value.every(
      (t) =>
        isRecord(t) &&
        isString(t['id']) &&
        (t['type'] === 'earn' || t['type'] === 'redeem') &&
        isString(t['title']) &&
        isFiniteNumber(t['amount']) &&
        isString(t['date']),
    )
  );
}

/**
 * Manages the logged-in player: coins, XP, transactions,
 * and the list of players for the leaderboard.
 */
@Injectable({ providedIn: 'root' })
export class PlayerService {
  private readonly notifications = inject(NotificationService);
  private readonly rewardService = inject(RewardService);
  private readonly storage = inject(DemoStorage);

  /** The demo user who is logged in. */
  readonly player = signal<Player>(MOCK_CURRENT_PLAYER);

  /** Coin history, newest first. */
  readonly transactions = signal<Transaction[]>(MOCK_TRANSACTIONS);

  constructor() {
    // Demo progress survives a page refresh: it is kept in this browser only.
    this.storage.persist('player', this.player, isPlayer, () => MOCK_CURRENT_PLAYER);
    this.storage.persist('transactions', this.transactions, isTransactionList, () => MOCK_TRANSACTIONS);
  }

  /** Other players (the leaderboard also includes the current player). */
  readonly otherPlayers = signal<Player[]>(MOCK_PLAYERS);

  // ---- Values calculated from the player's XP ----
  readonly level = computed(() => Math.floor(this.player().xp / XP_PER_LEVEL) + 1);
  readonly xpIntoLevel = computed(() => this.player().xp % XP_PER_LEVEL);
  readonly levelProgress = computed(() => Math.round((this.xpIntoLevel() / XP_PER_LEVEL) * 100));
  readonly winRate = computed(() => {
    const p = this.player();
    return p.gamesPlayed === 0 ? 0 : Math.round((p.wins / p.gamesPlayed) * 100);
  });

  /** Everyone on the leaderboard, including you. */
  readonly allPlayers = computed(() => [...this.otherPlayers(), this.player()]);

  /** Players sorted by weekly score, highest first. */
  readonly weeklyRanking = computed(() =>
    [...this.allPlayers()].sort((a, b) => b.weeklyScore - a.weeklyScore),
  );

  /** Players sorted by all-time score, highest first. */
  readonly allTimeRanking = computed(() =>
    [...this.allPlayers()].sort((a, b) => b.allTimeScore - a.allTimeScore),
  );

  /** Your position (1-based) in the weekly ranking. */
  readonly weeklyRank = computed(
    () => this.weeklyRanking().findIndex((p) => p.id === this.player().id) + 1,
  );

  /**
   * Simulates one play session: adds coins, XP and a score, and records it.
   * In a real app this would happen after the game reports a result.
   */
  playGame(game: Game): void {
    const xpGained = game.coinsPerPlay * 2;
    const scoreGained = game.coinsPerPlay * 10;
    // Pretend the player wins about half of the time.
    const won = Math.random() > 0.5;

    this.player.update((p) => ({
      ...p,
      coins: p.coins + game.coinsPerPlay,
      xp: p.xp + xpGained,
      gamesPlayed: p.gamesPlayed + 1,
      wins: won ? p.wins + 1 : p.wins,
      weeklyScore: p.weeklyScore + scoreGained,
      allTimeScore: p.allTimeScore + scoreGained,
    }));

    this.addTransaction('earn', `Played ${game.title}`, game.coinsPerPlay);
    this.notifications.show(
      `${won ? '🏆 You won' : '🎮 Nice try in'} ${game.title}! +${game.coinsPerPlay} coins, +${xpGained} XP`,
    );
  }

  /**
   * Tries to buy a reward. Returns `true` on success.
   * Shows a friendly message either way.
   */
  redeemReward(reward: Reward): boolean {
    const current = this.player();

    if (reward.stock === 0) {
      this.notifications.show(`😕 ${reward.title} is out of stock.`, 'error');
      return false;
    }

    if (current.coins < reward.cost) {
      const missing = reward.cost - current.coins;
      this.notifications.show(`Not enough coins. You need ${missing.toLocaleString()} more.`, 'error');
      return false;
    }

    this.player.update((p) => ({ ...p, coins: p.coins - reward.cost }));
    this.rewardService.decreaseStock(reward.id);
    this.addTransaction('redeem', reward.title, -reward.cost);
    this.notifications.show(`🎉 Redeemed ${reward.title}!`);
    return true;
  }

  /** Adds a new entry to the top of the transaction list. */
  private addTransaction(type: Transaction['type'], title: string, amount: number): void {
    const entry: Transaction = {
      id: `t${Date.now()}`,
      type,
      title,
      amount,
      date: new Date().toISOString(),
    };
    this.transactions.update((list) => [entry, ...list]);
  }
}
