import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Terms } from './terms';
import { CONTACT_EMAIL, OPERATOR_NAME, PAGES_UPDATED } from '../../core/site-info';

describe('Terms', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Terms], providers: [provideRouter([])] }).compileComponents();
  });

  it('should state no cash value, no payouts, the age rule, governing law and the grievance contact', async () => {
    const fixture = TestBed.createComponent(Terms);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const text = el.textContent ?? '';
    expect(el.querySelector('h1')?.textContent).toContain('Terms');
    expect(text).toContain('no cash value');
    expect(text).toContain('real payouts are not available');
    expect(text).toContain('No payment method is connected');
    expect(text).toContain('playing them will not earn coins, points, XP or achievements');
    expect(text).toContain('No such confirmation exists today, and no third-party game is on the site');
    expect(text).toContain('aged 18 and over');
    expect(text).toContain('laws of India');
    expect(text).toContain('Gurugram');
    expect(text).toContain('Grievance');
    expect(text).toContain(OPERATOR_NAME);
    expect(text).toContain(CONTACT_EMAIL);
    expect(text).toContain(PAGES_UPDATED);
    expect(text).toContain('Nothing on the site is an offer of earnings, income or prizes');
    expect(text).not.toMatch(/guarantee|earn money|get paid/i);
  });
});
