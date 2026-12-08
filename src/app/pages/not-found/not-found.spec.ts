import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { NotFound } from './not-found';

describe('NotFound', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NotFound],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should explain the page is missing and link back to home', async () => {
    const fixture = TestBed.createComponent(NotFound);
    await fixture.whenStable();
    const el: HTMLElement = fixture.nativeElement;

    expect(el.querySelector('h1')?.textContent).toContain('Page not found');
    expect(el.querySelector('a.btn-primary')?.getAttribute('href')).toBe('/');
  });
});
