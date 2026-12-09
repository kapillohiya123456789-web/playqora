import { Injectable, signal } from '@angular/core';
import { Reward, RewardTier } from './models';
import { MOCK_REWARDS, MOCK_TIERS } from './mock-data';

/** Holds the concept-preview reward items and the membership tiers. */
@Injectable({ providedIn: 'root' })
export class RewardService {
  readonly rewards = signal<Reward[]>(MOCK_REWARDS);
  readonly tiers = signal<RewardTier[]>(MOCK_TIERS);

  /** Reduce the stock of a reward by one (if it has limited stock). */
  decreaseStock(rewardId: string): void {
    this.rewards.update((list) =>
      list.map((r) =>
        r.id === rewardId && r.stock !== null ? { ...r, stock: Math.max(0, r.stock - 1) } : r,
      ),
    );
  }

  /** Find the highest tier the given XP has unlocked. */
  tierForXp(xp: number): RewardTier {
    const tiers = this.tiers();
    let current = tiers[0];
    for (const tier of tiers) {
      if (xp >= tier.minXp) current = tier;
    }
    return current;
  }

  /** The next tier above the given XP, or `null` if already at the top. */
  nextTierForXp(xp: number): RewardTier | null {
    return this.tiers().find((t) => t.minXp > xp) ?? null;
  }
}
