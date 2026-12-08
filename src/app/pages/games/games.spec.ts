import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Games } from './games';

describe('Games', () => {
  beforeEach(async () => {
    localStorage.clear();
    await TestBed.configureTestingModule({
      imports: [Games],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should filter games by search text', () => {
    const fixture = TestBed.createComponent(Games);
    const component = fixture.componentInstance;
    const total = component.filteredGames().length;

    component.search.set('neon');
    expect(component.filteredGames().length).toBeLessThan(total);
    expect(component.filteredGames()[0].title).toBe('Neon Racer');
  });

  it('should filter games by category', () => {
    const fixture = TestBed.createComponent(Games);
    const component = fixture.componentInstance;

    component.selectCategory('Racing');
    expect(component.filteredGames().every((g) => g.category === 'Racing')).toBe(true);
  });
});
