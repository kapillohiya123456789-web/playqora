import { Component, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { GUEST_NAME, NICKNAME_MAX_LENGTH, PlayerService, XP_PER_LEVEL } from '../../core/player.service';
import { RewardService } from '../../core/reward.service';
import { SurveyService } from '../../core/survey.service';
import { DemoStorage } from '../../core/demo-storage.service';
import { NotificationService } from '../../core/notification.service';
import { AVATAR_CHOICES } from '../../core/mock-data';
import { CoinIcon } from '../../shared/coin-icon/coin-icon';

/**
 * The visitor's device profile: optional nickname and avatar, level, demo
 * coins, stats and coin history. Every number is counted from what happened
 * in this browser; nothing is invented and nothing is an account.
 */
@Component({
  selector: 'app-profile',
  imports: [DatePipe, DecimalPipe, FormsModule, RouterLink, CoinIcon],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {
  private readonly playerService = inject(PlayerService);
  private readonly rewardService = inject(RewardService);
  private readonly surveyService = inject(SurveyService);
  private readonly storage = inject(DemoStorage);
  private readonly notifications = inject(NotificationService);

  readonly player = this.playerService.player;
  readonly displayName = this.playerService.displayName;
  readonly level = this.playerService.level;
  readonly xpIntoLevel = this.playerService.xpIntoLevel;
  readonly levelProgress = this.playerService.levelProgress;
  readonly transactions = this.playerService.transactions;
  readonly totalEarned = this.playerService.totalEarned;
  readonly totalSpent = this.playerService.totalSpent;
  readonly xpPerLevel = XP_PER_LEVEL;
  readonly guestName = GUEST_NAME;
  readonly nicknameMaxLength = NICKNAME_MAX_LENGTH;
  readonly avatars = AVATAR_CHOICES;

  readonly tier = computed(() => this.rewardService.tierForXp(this.player().xp));
  readonly surveysCompleted = computed(() => this.surveyService.completedIds().length);

  // ---- Nickname and avatar editor (device only) ----
  readonly editing = signal(false);
  readonly draftNickname = signal('');
  readonly draftAvatar = signal(this.player().avatar);

  /** Achievements are unlocked only by counts that really happened on this device. */
  readonly achievements = computed(() => {
    const p = this.player();
    const surveysDone = this.surveysCompleted();
    const totalSurveys = this.surveyService.surveys().length;
    return [
      { icon: '🎮', title: 'First Steps', text: 'Play your first demo game', done: p.gamesPlayed >= 1 },
      { icon: '🔥', title: 'On Fire', text: 'Play 100 demo games', done: p.gamesPlayed >= 100 },
      { icon: '💰', title: 'Coin Collector', text: 'Hold 5,000 demo coins', done: p.coins >= 5000 },
      { icon: '⭐', title: 'Rising Star', text: 'Reach level 10', done: this.level() >= 10 },
      { icon: '📋', title: 'Survey Starter', text: 'Complete your first demo survey', done: surveysDone >= 1 },
      { icon: '🗳️', title: 'Survey Fan', text: 'Complete every demo survey', done: totalSurveys > 0 && surveysDone >= totalSurveys },
    ];
  });

  startEditing(): void {
    this.draftNickname.set(this.player().nickname ?? '');
    this.draftAvatar.set(this.player().avatar);
    this.editing.set(true);
  }

  cancelEditing(): void {
    this.editing.set(false);
  }

  /** Saves the nickname and avatar in this browser. No account is created. */
  saveProfile(): void {
    const saved = this.playerService.setProfile(this.draftNickname(), this.draftAvatar());
    if (!saved) {
      this.notifications.show(`Please use a nickname of 1 to ${NICKNAME_MAX_LENGTH} characters.`, 'error');
      return;
    }
    this.editing.set(false);
    this.notifications.show('Saved on this device. This is a device profile, not a registered account.');
  }

  /** Asks for confirmation, then clears all demo progress on this device. */
  resetDemoData(): void {
    const confirmed =
      typeof window !== 'undefined' &&
      window.confirm(
        'Reset demo data?\n\nNickname, avatar, coins, coin history, game activity, completed surveys and redeem requests are cleared and start again from zero. Only this browser is affected.',
      );
    if (!confirmed) return;

    this.storage.resetAll();
    this.editing.set(false);
    this.notifications.show('Demo data reset. Everything starts from zero again on this device.');
  }
}
