import { Component, computed, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { GameService } from '../../core/game.service';
import { PlayerService } from '../../core/player.service';
import { RewardService } from '../../core/reward.service';
import { SurveyService } from '../../core/survey.service';
import { Game } from '../../core/models';
import { GameCard } from '../../shared/game-card/game-card';

/** Landing page: hero, featured games, surveys, rewards, how it works, leaderboard preview, call to action. */
@Component({
  selector: 'app-home',
  imports: [RouterLink, DecimalPipe, GameCard],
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
  readonly playersOnline = this.gameService.totalPlayersOnline;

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

  /** Ways to earn coins. Amounts match the placeholder activity data. */
  readonly earnWays = [
    { icon: '🎮', title: 'Play a game', text: 'Every session pays out coins and XP.', amount: 'up to 60', link: '/games' },
    { icon: '📋', title: 'Complete a survey', text: 'Answer a few quick questions.', amount: '+50', link: '/surveys' },
    { icon: '📅', title: 'Daily login bonus', text: 'Come back every day to claim it.', amount: '+100', link: '/profile' },
    { icon: '🏆', title: 'Weekly leaderboard', text: 'Finish in the top ranks on Monday.', amount: '+500', link: '/leaderboard' },
  ];

  readonly steps = [
    { icon: '🎮', title: 'Play games', text: 'Pick any game from the catalog. Every session earns you coins and XP.' },
    { icon: '📋', title: 'Complete surveys', text: 'Share your opinion in short surveys and bank extra coins.' },
    { icon: '🪙', title: 'Collect coins', text: 'Coins stack up in your wallet. Climb tiers to unlock bigger bonuses.' },
    { icon: '🎁', title: 'Redeem rewards', text: 'Swap coins for gift cards, boosts, in-game items and merch.' },
  ];

  isSurveyCompleted(surveyId: string): boolean {
    return this.surveyService.isCompleted(surveyId);
  }

  onPlay(game: Game): void {
    this.playerService.playGame(game);
  }
}
