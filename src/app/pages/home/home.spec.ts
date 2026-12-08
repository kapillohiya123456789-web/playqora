import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Home } from './home';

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
    expect(el.querySelector('.balance-value')?.textContent).toContain('3,250');
    expect(el.querySelectorAll('.step').length).toBe(4);
  });
});
