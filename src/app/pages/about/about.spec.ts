import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { About } from './about';
import { CONTACT_EMAIL, OPERATOR_CITY, OPERATOR_NAME } from '../../core/site-info';
import { MOCK_GAMES, MOCK_SURVEYS } from '../../core/mock-data';

describe('About', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [About], providers: [provideRouter([])] }).compileComponents();
  });

  it('should state the operator, the pre-launch status and the honest zero figures', async () => {
    const fixture = TestBed.createComponent(About);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const text = el.textContent ?? '';
    expect(el.querySelector('h1')?.textContent).toContain('About');
    expect(text).toContain(OPERATOR_NAME);
    expect(text).toContain(OPERATOR_CITY);
    expect(text).toContain(CONTACT_EMAIL);
    expect(text).toContain('pre-launch demo');
    expect(text).toContain('Registered users');
    expect(text).toContain('No payment method is connected');
    expect(text).toContain('never show invented users');
    expect(text).toContain('No game provider has approved Playqora yet');
    expect(text).toContain('will not earn coins, XP or achievements until the provider, GameMonetize, has confirmed in writing');
    const facts = [...el.querySelectorAll('.fact strong')].map((s) => s.textContent?.trim());
    expect(facts).toEqual(['0', '0', String(MOCK_GAMES.length), String(MOCK_SURVEYS.length), '0']);
    expect(text).not.toMatch(/approved by GameMonetize|integration (is )?complete|GameMonetize games are live/i);
    expect(el.querySelector('a[href="/contact"]')).toBeTruthy();
    expect(el.querySelector('a[href="/privacy"]')).toBeTruthy();
    expect(el.querySelector('a[href="/terms"]')).toBeTruthy();
  });
});
