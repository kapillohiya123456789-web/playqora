import { Injectable, computed, inject, signal } from '@angular/core';
import { Game, GameActivity, Player, Reward, Transaction } from './models';
import { AVATAR_CHOICES, DEFAULT_PLAYER } from './mock-data';
import { NotificationService } from './notification.service';
import { RewardService } from './reward.service';
import { DemoStorage, isFiniteNumber, isNonNegativeNumber, isRecord, isString } from './demo-storage.service';

/** XP needed to go up one level. */
export const XP_PER_LEVEL = 1000;

/** Longest nickname a visitor can choose for the device profile. */
export const NICKNAME_MAX_LENGTH = 20;

/** Shown when no nickname has been chosen yet. */
export const GUEST_NAME = 'Guest';

// ---- Checks for data loaded from the browser's storage ----
const isStringOrNull = (value: unknown): value is string | null => value === null || isString(value);

function isPlayer(value: unknown): value is Player {
  return (
    isRecord(value) &&
    isStringOrNull(value['nickname']) &&
    (value['nickname'] === null || isValidNickname(value['nickname'])) &&
    isString(value['avatar']) &&
    AVATAR_CHOICES.includes(value['avatar']) &&
    isNonNegativeNumber(value['xp']) &&
    isNonNegativeNumber(value['coins']) &&
    isNonNegativeNumber(value['gamesPlayed']) &&
    isStringOrNull(value['firstPlayedAt'])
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

function isActivityList(value: unknown): value is GameActivity[] {
  return (
    Array.isArray(value) &&
    value.every(
      (a) =>
        isRecord(a) &&
        isString(a['gameId']) &&
        isNonNegativeNumber(a['plays']) &&
        isNonNegativeNumber(a['coinsEarned']) &&
        isString(a['lastPlayedAt']),
    )
  );
}

/** Cleans a nickname the visitor typed: trims it and removes control characters. */
export function normalizeNickname(value: string): string {
  return value.replace(/[\u0000-\u001f\u007f]/g, '').trim();
}

/** A nickname is valid when it is 1 to 20 visible characters. */
export function isValidNickname(value: string): boolean {
  const clean = normalizeNickname(value);
  return clean.length > 0 && clean.length <= NICKNAME_MAX_LENGTH && clean === value;
}

/**
 * Manages the visitor's device profile: nickname, avatar, demo coins, XP,
 * coin history and per-game activity.
 *
 * Everything here describes ONE browser. There are no other players, no
 * accounts and no shared data, so nothing in this service can say anything
 * about other people.
 */
@Injectable({ providedIn: 'root' })
export class PlayerService {
  private readonly notifications = inject(NotificationService);
  private readonly rewardService = inject(RewardService);
  private readonly storage = inject(DemoStorage);

  /** The device profile. Starts from zero for every new visitor. */
  readonly player = signal<Player>(DEFAULT_PLAYER);

  /** Coin history, newest first. Starts empty. */
  readonly transactions = signal<Transaction[]>([]);

  /** How often each game was played on this device. Starts empty. */
  readonly activity = signal<GameActivity[]>([]);

  constructor() {
    // Demo progress survives a page refresh: it is kept in this browser only.
    this.storage.persist('player', this.player, isPlayer, () => DEFAULT_PLAYER);
    this.storage.persist('transactions', this.transactions, isTransactionList, () => []);
    this.storage.persist('activity', this.activity, isActivityList, () => []);
  }

  // ---- Values calculated from the profile ----
  readonly displayName = computed(() => this.player().nickname ?? GUEST_NAME);
  readonly level = computed(() => Math.floor(this.player().xp / XP_PER_LEVEL) + 1);
  readonly xpIntoLevel = computed(() => this.player().xp % XP_PER_LEVEL);
  readonly levelProgress = computed(() => Math.round((this.xpIntoLevel() / XP_PER_LEVEL) * 100));

  /** Total demo coins earned and spent on this device, from the history. */
  readonly totalEarned = computed(() =>
    this.transactions().filter((t) => t.type === 'earn').reduce((sum, t) => sum + t.amount, 0),
  );
  readonly totalSpent = computed(() =>
    this.transactions().filter((t) => t.type === 'redeem').reduce((sum, t) => sum - t.amount, 0),
  );

  /** Per-game activity on this device, most played first. */
  readonly activityByPlays = computed(() =>
    [...this.activity()].sort((a, b) => b.plays - a.plays || a.gameId.localeCompare(b.gameId)),
  );

  /** How many demo sessions of one game were started on this device. */
  playsOf(gameId: string): number {
    return this.activity().find((a) => a.gameId === gameId)?.plays ?? 0;
  }

  /**
   * Records one demo play session: adds demo coins and XP and updates the
   * history and per-game activity. Nothing is simulated beyond that: there is
   * no random "win", because no game result exists to report.
   */
  playGame(game: Game): void {
    const xpGained = game.coinsPerPlay * 2;
    const now = new Date().toISOString();

    this.player.update((p) => ({
      ...p,
      coins: p.coins + game.coinsPerPlay,
      xp: p.xp + xpGained,
      gamesPlayed: p.gamesPlayed + 1,
      firstPlayedAt: p.firstPlayedAt ?? now,
    }));

    this.activity.update((list) => {
      const existing = list.find((a) => a.gameId === game.id);
      if (!existing) {
        return [...list, { gameId: game.id, plays: 1, coinsEarned: game.coinsPerPlay, lastPlayedAt: now }];
      }
      return list.map((a) =>
        a.gameId === game.id
          ? { ...a, plays: a.plays + 1, coinsEarned: a.coinsEarned + game.coinsPerPlay, lastPlayedAt: now }
          : a,
      );
    });

    this.addTransaction('earn', `Played ${game.title}`, game.coinsPerPlay);
    this.notifications.show(`🎮 Demo session in ${game.title} finished. +${game.coinsPerPlay} demo coins, +${xpGained} XP`);
  }

  /**
   * Saves the nickname and avatar chosen for this device. Returns `false`
   * (and changes nothing) when the nickname or avatar is not acceptable.
   * This is a device profile only; no account is created anywhere.
   */
  setProfile(nickname: string, avatar: string): boolean {
    const clean = normalizeNickname(nickname);
    const validName = clean === '' || isValidNickname(clean);
    if (!validName || !AVATAR_CHOICES.includes(avatar)) return false;

    this.player.update((p) => ({ ...p, nickname: clean === '' ? null : clean, avatar }));
    return true;
  }

  /**
   * Tries to spend coins on a reward. Returns `true` on success.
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
      id: `t${Date.now()}-${this.transactions().length}`,
      type,
      title,
      amount,
      date: new Date().toISOString(),
    };
    this.transactions.update((list) => [entry, ...list]);
  }
}
