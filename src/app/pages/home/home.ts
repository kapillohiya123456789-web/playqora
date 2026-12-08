import { Component, computed, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { GameService } from '../../core/game.service';
import { PlayerService } from '../../core/player.service';
import { RewardService } from '../../core/reward.service';
import { SurveyService } from '../../core/survey.service';
import { Game } from '../../core/models';
import { GameCard } from '../../shared/game-card/game-card';
import { CoinIcon } from '../../shared/coin-icon/coin-icon';

/** Landing page: hero, featured games, surveys, rewards, how it works, leaderboard preview, call to action. */
@Component({
  selector: 'app-home',
  imports: [RouterLink, DecimalPipe, GameCard, CoinIcon],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {
  private readonly gameService = inject(GameService);
  private readonly playerService = inject(PlayerService);
  private readonly rewardService = inject(RewardService);
  private readonly surveyService = inject(SurveyService);

  readonly featuredGames = this.gameService.featuredGames;
  readonly totalGames = computed(() => this.gameService.games().length);

  /** Surveys shown on the home page (the first four). */
  readonly surveys = computed(() => this.surveyService.surveys().slice(0, 4));
  readonly totalSurveys = computed(() => this.surveyService.surveys().length);

  /** The signed-in player, used for the balance card. */
  readonly player = this.playerService.player;
  readonly level = this.playerService.level;
  readonly levelProgress = this.playerService.levelProgress;
  readonly currentTier = computed(() => this.rewardService.tierForXp(this.player().xp));

  /** Three rewards to tempt players, cheapest first. */
  readonly spotlightRewards = computed(() =>
    [...this.rewardService.rewards()].filter((r) => r.stock !== 0).sort((a, b) => a.cost - b.cost).slice(0, 3),
  );

  /** The top 5 players this week. */
  readonly topPlayers = computed(() => this.playerService.weeklyRanking().slice(0, 5));

  /**
   * Ways to earn coins. Only "Play a game" adds demo coins today (the biggest
   * sample game pays 50). The other three are planned and are labelled as such,
   * so the page does not promise coins the site does not give.
   */
  readonly earnWays = [
    { icon: '🎮', title: 'Play a game', text: 'Each demo session adds sample coins and XP.', amount: 'up to 50', coins: true, link: '/games' },
    { icon: '📋', title: 'Complete a survey', text: 'Sample surveys preview the flow. No coins are added yet.', amount: 'No coins yet', coins: false, link: '/surveys' },
    { icon: '📅', title: 'Daily login bonus', text: 'Planned feature. Not available in the demo.', amount: 'Planned', coins: false, link: '/profile' },
    { icon: '🏆', title: 'Weekly leaderboard', text: 'Planned feature. Sample scores only, no prizes yet.', amount: 'Planned', coins: false, link: '/leaderboard' },
  ];

  readonly steps = [
    { icon: '🎮', title: 'Play games', text: 'Pick a sample game from the catalog. Each demo session adds coins and XP.' },
    { icon: '📋', title: 'Complete surveys', text: 'Answer short sample surveys to see how the survey flow works.' },
    // 'coin' draws the shared coin icon instead of an emoji (see home.html).
    { icon: 'coin', title: 'Collect coins', text: 'Demo coins collect in your wallet. Tiers and bonuses are previews.' },
    { icon: '🎁', title: 'Redeem rewards', text: 'Preview how coins would be redeemed. Demo only, no real payouts yet.' },
  ];

  isSurveyCompleted(surveyId: string): boolean {
    return this.surveyService.isCompleted(surveyId);
  }

  onPlay(game: Game): void {
    this.playerService.playGame(game);
  }
}
