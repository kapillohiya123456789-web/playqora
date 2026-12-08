import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PlayerService } from '../../core/player.service';
import { Player } from '../../core/models';
import { CoinIcon } from '../../shared/coin-icon/coin-icon';

type Period = 'weekly' | 'alltime';

/** Ranked list of players with weekly and all-time tabs. */
@Component({
  selector: 'app-leaderboard',
  imports: [DecimalPipe, RouterLink, CoinIcon],
  templateUrl: './leaderboard.html',
  styleUrl: './leaderboard.css',
})
export class Leaderboard {
  private readonly playerService = inject(PlayerService);

  readonly period = signal<Period>('weekly');
  readonly me = this.playerService.player;

  /** The ranking for the selected tab. */
  readonly ranking = computed(() =>
    this.period() === 'weekly'
      ? this.playerService.weeklyRanking()
      : this.playerService.allTimeRanking(),
  );

  /** Top 3 shown on the podium. */
  readonly podium = computed(() => this.ranking().slice(0, 3));

  /** Your position in the selected ranking. */
  readonly myRank = computed(
    () => this.ranking().findIndex((p) => p.id === this.me().id) + 1,
  );

  /** Prizes for the top positions this week. */
  readonly prizes = [
    { place: '1st', coins: 5000, icon: '🥇' },
    { place: '2nd', coins: 3000, icon: '🥈' },
    { place: '3rd', coins: 1500, icon: '🥉' },
    { place: '4th – 10th', coins: 500, icon: '🎖️' },
  ];

  setPeriod(period: Period): void {
    this.period.set(period);
  }

  /** Returns the score that matches the selected tab. */
  scoreOf(player: Player): number {
    return this.period() === 'weekly' ? player.weeklyScore : player.allTimeScore;
  }

  /** Turns a two-letter country code into a flag emoji. */
  flag(countryCode: string): string {
    return countryCode
      .toUpperCase()
      .split('')
      .map((char) => String.fromCodePoint(0x1f1e6 + char.charCodeAt(0) - 65))
      .join('');
  }
}
