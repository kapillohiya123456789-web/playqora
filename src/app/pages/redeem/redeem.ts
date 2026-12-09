import { Component, computed, inject, signal } from '@angular/core';
import { DecimalPipe, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PlayerService } from '../../core/player.service';
import { MIN_REDEEM_POINTS, PaymentMethod, REDEEM_AMOUNTS, REDEEM_STATUS_HELP, RedeemService, maskDestination } from '../../core/redeem.service';
import { RedeemRequest } from '../../core/models';
import { CoinIcon } from '../../shared/coin-icon/coin-icon';

/** The three screens: fill in the form, review it, see the result. */
type RedeemStep = 'form' | 'review' | 'done';

/** Redeem preview: demo requests through Paytm or UPI. No payment method is connected. */
@Component({
  selector: 'app-redeem',
  imports: [DecimalPipe, DatePipe, FormsModule, RouterLink, CoinIcon],
  templateUrl: './redeem.html',
  styleUrl: './redeem.css',
})
export class Redeem {
  private readonly playerService = inject(PlayerService);
  private readonly redeemService = inject(RedeemService);

  readonly player = this.playerService.player;
  readonly methods = this.redeemService.methods;
  readonly amounts = REDEEM_AMOUNTS;
  readonly minPoints = MIN_REDEEM_POINTS;
  readonly history = this.redeemService.requests;
  readonly statusHelp = Object.entries(REDEEM_STATUS_HELP);
  readonly mask = maskDestination;

  readonly step = signal<RedeemStep>('form');
  readonly selectedMethod = signal<PaymentMethod>(this.methods[0]);
  readonly selectedAmount = signal<number>(REDEEM_AMOUNTS[0]);
  readonly details = signal('');
  /** The request that was just accepted, shown on the confirmation card. */
  readonly submitted = signal<RedeemRequest | null>(null);

  /** Cash value of the whole balance for the selected method, e.g. "₹325.00". */
  readonly balanceValue = computed(() => this.redeemService.formatValue(this.selectedMethod(), this.player().coins));
  /** Money the player gets for the chosen amount, e.g. "₹50.00". */
  readonly payoutValue = computed(() => this.redeemService.formatValue(this.selectedMethod(), this.selectedAmount()));
  /** Conversion for the selected method, e.g. "100 points = ₹10.00". */
  readonly rateText = computed(() => `100 points = ${this.redeemService.formatValue(this.selectedMethod(), 100)}`);

  /** Cash value of the minimum, e.g. "₹10.00". */
  readonly minValue = computed(() => this.redeemService.formatValue(this.selectedMethod(), this.minPoints));
  readonly canRedeemAnything = computed(() => this.player().coins >= this.minPoints);
  readonly pointsToMinimum = computed(() => Math.max(0, this.minPoints - this.player().coins));
  readonly detailsValid = computed(() => this.selectedMethod().isValid(this.details()));
  readonly canAfford = computed(() => this.player().coins >= this.selectedAmount());
  readonly canSubmit = computed(() => this.detailsValid() && this.canAfford() && this.selectedAmount() >= this.minPoints);

  selectMethod(method: PaymentMethod): void {
    this.selectedMethod.set(method);
    this.details.set('');
  }

  selectAmount(points: number): void {
    if (this.isAffordable(points)) this.selectedAmount.set(points);
  }

  isAffordable(points: number): boolean {
    return this.player().coins >= points;
  }

  /** Step 1 → 2: show the request for a final check. */
  review(): void {
    if (this.canSubmit()) this.step.set('review');
  }

  edit(): void {
    this.step.set('form');
  }

  /** Step 2 → 3: only shows the success card when the request was accepted. */
  confirm(): void {
    if (!this.canSubmit()) {
      this.step.set('form');
      return;
    }
    const request = this.redeemService.submit(this.selectedMethod(), this.selectedAmount(), this.details());
    if (request) {
      this.submitted.set(request);
      this.step.set('done');
    } else {
      this.step.set('form');
    }
  }

  /** Back to an empty form, with an amount the player can still afford. */
  reset(): void {
    this.submitted.set(null);
    this.details.set('');
    const affordable = this.amounts.filter((a) => this.isAffordable(a));
    this.selectedAmount.set(affordable.length ? affordable[affordable.length - 1] : this.amounts[0]);
    this.step.set('form');
  }
}
