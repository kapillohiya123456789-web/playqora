import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Leaderboard } from './leaderboard';

describe('Leaderboard', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Leaderboard],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should sort players by score, highest first', () => {
    const fixture = TestBed.createComponent(Leaderboard);
    const component = fixture.componentInstance;
    const list = component.ranking();

    for (let i = 1; i < list.length; i++) {
      expect(list[i - 1].weeklyScore).toBeGreaterThanOrEqual(list[i].weeklyScore);
    }
  });

  it('should switch to the all-time ranking', () => {
    const fixture = TestBed.createComponent(Leaderboard);
    const component = fixture.componentInstance;

    component.setPeriod('alltime');
    const list = component.ranking();
    expect(list[0].allTimeScore).toBeGreaterThanOrEqual(list[1].allTimeScore);
  });
});
