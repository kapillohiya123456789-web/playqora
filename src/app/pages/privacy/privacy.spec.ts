import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Privacy } from './privacy';
import { CONTACT_EMAIL, OPERATOR_NAME, PAGES_UPDATED } from '../../core/site-info';
import { DEMO_STORAGE_PREFIX } from '../../core/demo-storage.service';

describe('Privacy', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [Privacy], providers: [provideRouter([])] }).compileComponents();
  });

  it('should describe what the site really does: no accounts, no cookies, browser-only demo data', async () => {
    const fixture = TestBed.createComponent(Privacy);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const text = el.textContent ?? '';
    expect(el.querySelector('h1')?.textContent).toContain('Privacy');
    expect(text).toContain('no accounts and no sign-up');
    expect(text).toContain('does not require your name, email, phone number or payment details');
    expect(text).toContain('demo payment detail is kept in masked form');
    expect(text).not.toContain('does not ask you for your name');
    expect(text).toContain('does not set cookies');
    expect(text).toContain('only in your own browser');
    expect(text).toContain(DEMO_STORAGE_PREFIX);
    expect(text).toContain('Netlify');
    expect(text).toContain('aged 18 and over');
    expect(text).toContain('this policy will be updated');
    expect(text).toContain('Grievance');
    expect(text).toContain(OPERATOR_NAME);
    expect(text).toContain(CONTACT_EMAIL);
    expect(text).toContain(PAGES_UPDATED);
    expect(el.querySelector('a[href="https://www.netlify.com/privacy/"]')?.getAttribute('rel')).toContain('noopener');
  });
});
