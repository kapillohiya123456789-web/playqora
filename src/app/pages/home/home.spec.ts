import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';
import { PlayerService } from '../../core/player.service';
import { MOCK_GAMES } from '../../core/mock-data';

describe('Home', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Home],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should show the featured games', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const cards = fixture.nativeElement.querySelectorAll('app-game-card');
    expect(cards.length).toBe(4);
  });

  it('should show the hero headline with both calls to action', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('h1')?.textContent).toContain('Play Games. Complete Surveys.');
    expect(el.querySelector('h1')?.textContent).toContain('Earn Demo Coins.');
    expect(el.querySelector('h1')?.textContent).not.toContain('Earn Rewards.');
    expect(el.querySelector('.hero-actions a[href="/games"]')).toBeTruthy();
    expect(el.querySelector('.hero-actions a[href="/surveys"]')).toBeTruthy();
  });

  it('should show survey cards, the balance card and the how-it-works steps', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const surveyLinks = el.querySelectorAll('a.survey-card');
    expect(surveyLinks.length).toBe(4);
    expect(surveyLinks[0].getAttribute('href')).toMatch(/^\/surveys\//);
    expect(el.querySelector('.balance-value')?.textContent?.trim()).toBe('0');
    expect(el.querySelectorAll('.step').length).toBe(4);
  });

  it('should show no invented players, only an honest community empty state', async () => {
    const fixture = TestBed.createComponent(Home);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    const text = el.textContent ?? '';
    expect(text).toContain('No registered players yet');
    expect(text).toContain('Be the first to join');
    expect(el.querySelector('.board')).toBeNull();
    expect(text).not.toContain('ShadowByte');
    expect(text).not.toContain('top players');
  });

  it('should show demo coins earned on this device in the balance card', async () => {
    const fixture = TestBed.createComponent(Home);
    TestBed.inject(PlayerService).playGame(MOCK_GAMES[0]);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.balance-value')?.textContent).toContain(String(MOCK_GAMES[0].coinsPerPlay));
    expect(el.textContent).toContain('on this device');
  });
});
