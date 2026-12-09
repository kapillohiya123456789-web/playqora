import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Redeem } from './redeem';
import { PlayerService } from '../../core/player.service';
import { RedeemService, maskDestination } from '../../core/redeem.service';
import { MOCK_GAMES } from '../../core/mock-data';

/** Visitors start with 0 coins; the only way to get demo coins is to play. */
function earn(playerService: PlayerService, times: number): void {
  for (let i = 0; i < times; i++) playerService.playGame(MOCK_GAMES[0]);
}

describe('Redeem', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Redeem],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should review, then submit a demo request, deduct the points and add it to the history', () => {
    const fixture = TestBed.createComponent(Redeem);
    const component = fixture.componentInstance;
    const playerService = TestBed.inject(PlayerService);
    const redeemService = TestBed.inject(RedeemService);
    earn(playerService, 15); // 600 demo coins
    const before = playerService.player().coins;
    const historyBefore = redeemService.requests().length;
    expect(historyBefore).toBe(0); // no sample history

    component.selectMethod(component.methods[1]); // UPI
    component.selectAmount(500);
    component.details.set('neon.gamer@upi');
    expect(component.canSubmit()).toBe(true);

    component.review();
    expect(component.step()).toBe('review');
    expect(playerService.player().coins).toBe(before); // nothing deducted yet

    component.confirm();
    expect(component.step()).toBe('done');
    expect(playerService.player().coins).toBe(before - 500);
    expect(component.submitted()?.status).toBe('Pending');
    expect(component.submitted()?.value).toBe('₹50.00');
    expect(component.submitted()?.id).toMatch(/^R-\d+$/);
    expect(redeemService.requests().length).toBe(historyBefore + 1);
  });

  it('should block invalid payment details and unaffordable amounts', () => {
    const fixture = TestBed.createComponent(Redeem);
    const component = fixture.componentInstance;
    const playerService = TestBed.inject(PlayerService);
    earn(playerService, 3);
    const before = playerService.player().coins;

    component.selectMethod(component.methods[0]); // Paytm
    component.details.set('12345');
    expect(component.detailsValid()).toBe(false);
    component.review();
    expect(component.step()).toBe('form');

    component.selectAmount(before + 1000); // more than the balance: ignored
    expect(component.selectedAmount()).not.toBe(before + 1000);
    expect(playerService.player().coins).toBe(before);
  });

  it('should show the cash value of the balance and the rate for the selected method', () => {
    const fixture = TestBed.createComponent(Redeem);
    const component = fixture.componentInstance;
    const playerService = TestBed.inject(PlayerService);
    earn(playerService, 25); // 1,000 demo coins, enough for the 1,000-point amount
    const coins = playerService.player().coins;
    expect(coins).toBeGreaterThan(0);

    component.selectMethod(component.methods[2]); // PayPal
    component.selectAmount(1000);
    expect(component.payoutValue()).toBe('$1.00');
    expect(component.rateText()).toBe('100 points = $0.10');
    expect(component.balanceValue()).toBe('$' + (coins / 1000).toFixed(2));
  });

  it('should mask payment details in the history', () => {
    expect(maskDestination('9876543210')).toBe('98******10');
    expect(maskDestination('neon.gamer@upi')).toBe('ne********@upi');
    expect(maskDestination('me@example.com')).toBe('me*@example.com');
    expect(maskDestination('98******10')).toBe('98******10'); // masking twice changes nothing
  });

  it('should keep only the masked payment details in the history', () => {
    const fixture = TestBed.createComponent(Redeem);
    const component = fixture.componentInstance;
    const redeemService = TestBed.inject(RedeemService);
    earn(TestBed.inject(PlayerService), 3);

    component.selectMethod(component.methods[0]); // Paytm
    component.selectAmount(100);
    component.details.set('9876543210');
    component.review();
    component.confirm();

    expect(component.step()).toBe('done');
    expect(component.submitted()?.destination).toBe('98******10');
    expect(redeemService.requests().some((r) => r.destination.includes('9876543210'))).toBe(false);
    expect(component.minValue()).toBe('₹10.00');
  });
});
