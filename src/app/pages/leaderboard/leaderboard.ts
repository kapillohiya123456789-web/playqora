import { Component, computed, inject } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PlayerService } from '../../core/player.service';
import { GameService } from '../../core/game.service';

/** One row of the device-activity table. */
interface ActivityRow {
  gameId: string;
  title: string;
  icon: string;
  plays: number;
  coinsEarned: number;
  lastPlayedAt: string;
}

/**
 * Leaderboard page. Playqora has no player accounts, so there is no ranking
 * to show. The page says so and lists only the visitor's own activity on
 * this device, which is the one thing the browser genuinely knows.
 */
@Component({
  selector: 'app-leaderboard',
  imports: [DatePipe, DecimalPipe, RouterLink],
  templateUrl: './leaderboard.html',
  styleUrl: './leaderboard.css',
})
export class Leaderboard {
  private readonly playerService = inject(PlayerService);
  private readonly gameService = inject(GameService);

  /** Per-game activity on this device, most played first. */
  readonly rows = computed<ActivityRow[]>(() =>
    this.playerService.activityByPlays().map((a) => {
      const game = this.gameService.getById(a.gameId);
      return {
        gameId: a.gameId,
        title: game?.title ?? a.gameId,
        icon: game?.icon ?? '🎮',
        plays: a.plays,
        coinsEarned: a.coinsEarned,
        lastPlayedAt: a.lastPlayedAt,
      };
    }),
  );
}
