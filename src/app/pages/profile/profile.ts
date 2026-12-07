import { Component, computed, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PlayerService, XP_PER_LEVEL } from '../../core/player.service';
import { RewardService } from '../../core/reward.service';

/** The logged-in player's profile: level, coins, stats and coin history. */
@Component({
  selector: 'app-profile',
  imports: [DatePipe, DecimalPipe, RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {
  private readonly playerService = inject(PlayerService);
  private readonly rewardService = inject(RewardService);

  readonly player = this.playerService.player;
  readonly level = this.playerService.level;
  readonly xpIntoLevel = this.playerService.xpIntoLevel;
  readonly levelProgress = this.playerService.levelProgress;
  readonly winRate = this.playerService.winRate;
  readonly weeklyRank = this.playerService.weeklyRank;
  readonly transactions = this.playerService.transactions;
  readonly xpPerLevel = XP_PER_LEVEL;

  readonly tier = computed(() => this.rewardService.tierForXp(this.player().xp));

  /** Total coins earned and spent, calculated from the history. */
  readonly totalEarned = computed(() =>
    this.transactions().filter((t) => t.type === 'earn').reduce((sum, t) => sum + t.amount, 0),
  );
  readonly totalSpent = computed(() =>
    this.transactions().filter((t) => t.type === 'redeem').reduce((sum, t) => sum - t.amount, 0),
  );

  /** Achievements are unlocked based on the player's stats. */
  readonly achievements = computed(() => {
    const p = this.player();
    return [
      { icon: '🎮', title: 'First Steps', text: 'Play your first game', done: p.gamesPlayed >= 1 },
      { icon: '🔥', title: 'On Fire', text: 'Play 100 games', done: p.gamesPlayed >= 100 },
      { icon: '🏆', title: 'Champion', text: 'Win 50 games', done: p.wins >= 50 },
      { icon: '💰', title: 'Coin Collector', text: 'Hold 5,000 coins', done: p.coins >= 5000 },
      { icon: '⭐', title: 'Rising Star', text: 'Reach level 10', done: this.level() >= 10 },
      { icon: '👑', title: 'Legend', text: 'Reach 1,000 wins', done: p.wins >= 1000 },
    ];
  });
}
